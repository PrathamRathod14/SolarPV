"""Grounded, source-cited answer generation.

Design: retrieval is deterministic; the LLM only *phrases* an answer over the rules we already
selected, and is forbidden from using outside knowledge. If the LLM is unavailable, a deterministic
template answer (built from the same rules) is returned — so the output is always source-based and
the demo never hard-fails. Questions with no matching rule are reported as out-of-scope, never
answered from the model's own memory (anti-hallucination guarantee).
"""
from __future__ import annotations

import json
from pathlib import Path

from app.models import AnswerResponse, Citation, KBRule, ProjectContext
from app.services.llm import LLMUnavailable, chat
from app.services.retrieval import generate_clarifying_questions, retrieve

_CACHE_PATH = Path(__file__).resolve().parent.parent / "demo" / "cached_answers.json"

SYSTEM_PROMPT = (
    "Du bist ein quellenbasierter Assistent für dezentrale Energieprojekte (PV, Speicher, Wallbox, "
    "Wärmepumpe) in Deutschland. Du beantwortest die Frage AUSSCHLIESSLICH auf Basis der unten "
    "bereitgestellten Regeln (REGELN). Erfinde keine Fakten und nutze KEIN externes Wissen. "
    "Wenn die Regeln die Frage nicht abdecken, sage das klar und empfehle die Prüfung durch einen "
    "Fachbetrieb (setze out_of_scope=true). Zitiere jede zentrale Aussage mit der Regel-ID in eckigen "
    "Klammern, z. B. [eeg-feedin-teileinspeisung-2026h1]. Unterscheide klar zwischen aktuell geltenden, "
    "angekündigten und veralteten Regeln. Schreibe verständlich auf Deutsch, auch für Laien. "
    "Antworte als JSON: {\"answer\": str, \"used_rule_ids\": [str], \"out_of_scope\": bool}."
)


def _summarize_context(ctx: ProjectContext) -> str:
    bits = []
    if ctx.address or ctx.plz:
        bits.append(f"Standort: {ctx.address or ''} {ctx.plz or ''}".strip())
    if ctx.state:
        bits.append(f"Bundesland: {ctx.state}")
    if ctx.grid_operator:
        bits.append(f"Netzbetreiber: {ctx.grid_operator}")
    if ctx.building_type:
        bits.append(f"Gebäude: {ctx.building_type}")
    if ctx.planned_pv_kwp:
        bits.append(f"geplante PV: {ctx.planned_pv_kwp} kWp")
    if ctx.planned_wallbox_kw:
        bits.append(f"geplante Wallbox: {ctx.planned_wallbox_kw} kW")
    if ctx.planned_heatpump:
        bits.append("Wärmepumpe geplant")
    if ctx.annual_consumption_kwh:
        bits.append(f"Verbrauch: {ctx.annual_consumption_kwh} kWh/a")
    if ctx.existing_pv:
        bits.append(f"Bestand-PV vorhanden (IBN {ctx.existing_pv_commissioning or 'unbekannt'})")
    return "; ".join(bits) or "keine Angaben"


def _serialize_rules(buckets: dict[str, list[KBRule]]) -> str:
    label = {"applicable": "AKTUELL GELTEND", "announced": "ANGEKÜNDIGT", "outdated": "VERALTET"}
    lines: list[str] = []
    for key in ("applicable", "announced", "outdated"):
        for r in buckets[key]:
            lines.append(
                f"[{r.id}] ({label[key]}) {r.title}\n  {r.statement}\n"
                f"  Quelle: {r.source.name} (Stand {r.source.as_of}); Status: {r.status}"
            )
    return "\n".join(lines) if lines else "(keine passenden Regeln gefunden)"


def _all_surfaced(buckets: dict[str, list[KBRule]]) -> list[KBRule]:
    return [r for key in ("applicable", "announced", "outdated") for r in buckets[key]]


def _citations(rules: list[KBRule]) -> list[Citation]:
    return [
        Citation(rule_id=r.id, source_name=r.source.name, url=r.source.url,
                 status=r.status, as_of=r.source.as_of)
        for r in rules
    ]


def _template_answer(question: str, ctx: ProjectContext, buckets: dict[str, list[KBRule]]) -> str:
    out: list[str] = []
    if buckets["applicable"]:
        out.append("**Aktuell geltend für Ihr Projekt:**")
        for r in buckets["applicable"]:
            out.append(f"- {r.statement} [{r.id}]")
    if buckets["announced"]:
        out.append("\n**Angekündigt / in Vorbereitung (noch nicht maßgeblich):**")
        for r in buckets["announced"]:
            out.append(f"- {r.statement} [{r.id}]")
    if buckets["outdated"]:
        out.append("\n**Veraltet (häufiges Missverständnis):**")
        for r in buckets["outdated"]:
            out.append(f"- {r.statement} [{r.id}]")
    if not any(buckets.values()):
        return ("Zu dieser Frage liegen in der Wissensbasis keine passenden Regeln vor. "
                "Bitte lassen Sie den Punkt von einem Fachbetrieb prüfen.")
    return "\n".join(out)


def answer_question(question: str, ctx: ProjectContext, rules: list[KBRule]) -> AnswerResponse:
    buckets = retrieve(rules, ctx)
    surfaced = _all_surfaced(buckets)
    clarifying = generate_clarifying_questions(ctx)
    out_of_scope = not surfaced

    answer_text = ""
    cached = False
    if surfaced:
        try:
            user = (
                f"FRAGE: {question}\n\n"
                f"PROJEKTKONTEXT: {_summarize_context(ctx)}\n\n"
                f"REGELN:\n{_serialize_rules(buckets)}"
            )
            raw = chat(SYSTEM_PROMPT, user, json_mode=True)
            parsed = json.loads(raw)
            answer_text = parsed.get("answer", "").strip()
            out_of_scope = bool(parsed.get("out_of_scope", False))
        except (LLMUnavailable, json.JSONDecodeError, KeyError):
            cached_hit = _load_cached(question)
            if cached_hit:
                answer_text, cached = cached_hit, True
            else:
                answer_text = _template_answer(question, ctx, buckets)
    else:
        answer_text = _template_answer(question, ctx, buckets)

    return AnswerResponse(
        answer=answer_text or _template_answer(question, ctx, buckets),
        citations=_citations(surfaced),
        applicable_rules=surfaced,
        clarifying_questions=clarifying,
        out_of_scope=out_of_scope,
        cached=cached,
    )


def _load_cached(question: str) -> str | None:
    try:
        cache = json.loads(_CACHE_PATH.read_text(encoding="utf-8"))
    except (FileNotFoundError, json.JSONDecodeError):
        return None
    key = question.strip().lower()
    for entry in cache.get("answers", []):
        if entry.get("match", "").lower() in key or key in entry.get("match", "").lower():
            return entry.get("answer")
    return None
