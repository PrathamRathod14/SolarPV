"""AI roof analysis (vision) — an explicitly *uncertain cross-check*, never the authoritative
capacity number. Mirrors the honesty of the Plankton ideas deck (a flat-angle photo can't give a
reliable module count). The deterministic area-based assessment remains the headline figure.
"""
from __future__ import annotations

import json
import re
from pathlib import Path

from app.models import RoofVisionResponse
from app.services.llm import LLMUnavailable, vision

SYSTEM = (
    "Du bist ein PV-Planungsassistent. Schätze grob, wie viele Standard-PV-Module (~1,75 m x 1,13 m, "
    "ca. 430 Wp) auf die SICHTBARE Dachfläche im Bild passen. Berücksichtige Abstände zu First, Traufe, "
    "Ortgang, sowie Dachfenster/Schornsteine/Gauben. Sei ehrlich über Unsicherheiten (Perspektive, "
    "nicht sichtbare Dachseiten, flacher Aufnahmewinkel). Antworte NUR als JSON: "
    '{"estimated_modules": int, "estimated_kwp": float, "usable_area_note": str, '
    '"assumptions": [str], "uncertainties": [str]}.'
)
USER = "Wie viele PV-Module passen etwa auf dieses Dach? Gib eine grobe, ehrliche Schätzung mit Unsicherheiten."


def _extract_json(text: str) -> dict | None:
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        m = re.search(r"\{.*\}", text, re.DOTALL)
        if m:
            try:
                return json.loads(m.group(0))
            except json.JSONDecodeError:
                return None
    return None


def analyze_roof(image_path: str | Path) -> RoofVisionResponse:
    try:
        raw = vision(SYSTEM, USER, image_path)
    except LLMUnavailable as exc:
        return RoofVisionResponse(
            uncertainties=[f"Vision-Analyse nicht verfügbar ({exc}). Bitte Dachfläche manuell angeben."],
            raw=None,
        )
    data = _extract_json(raw)
    if not data:
        return RoofVisionResponse(raw=raw, uncertainties=["Antwort konnte nicht strukturiert ausgewertet werden."])
    return RoofVisionResponse(
        estimated_modules=data.get("estimated_modules"),
        estimated_kwp=data.get("estimated_kwp"),
        usable_area_note=data.get("usable_area_note"),
        assumptions=data.get("assumptions", []),
        uncertainties=(data.get("uncertainties", []) or []) + [
            "Nur grobe KI-Schätzung aus einem Foto — ersetzt keine Vor-Ort-Planung (Statik, Verschattung, Maße)."
        ],
        raw=raw,
    )
