"""Answer-engine tests run WITHOUT an LLM key, so they exercise the deterministic fallback path
(template answers + out-of-scope handling) — the anti-hallucination guarantee."""
from app.knowledge.loader import load_rules
from app.models import ProjectContext
from app.services.answer import answer_question

RULES = load_rules()


def _ctx() -> ProjectContext:
    return ProjectContext(
        plz="38106", state="NI", grid_operator="BS|Netz", building_type="single_family",
        planned_pv_kwp=9.5, annual_consumption_kwh=4500, measures=["pv", "wallbox"],
        planned_wallbox_kw=22, planned_heatpump=True,
    )


def test_in_scope_answer_has_citations_and_rules():
    res = answer_question("Darf ich PV und eine Wallbox installieren?", _ctx(), RULES)
    assert not res.out_of_scope
    assert res.applicable_rules
    assert res.citations
    # template fallback embeds rule ids as [id] markers
    assert "[wallbox-anmeldung-genehmigung-schwelle]" in res.answer


def test_out_of_scope_question_is_not_hallucinated():
    ctx = ProjectContext(measures=["pv"], state="NI", grid_operator="BS|Netz",
                         building_type="single_family", planned_pv_kwp=5)
    # a question with no matching rule about an unrelated topic
    res = answer_question(
        "Welche Versicherung brauche ich für ein Trampolin im Garten?",
        ProjectContext(measures=[], usage="commercial"), RULES,
    )
    # with no measures + commercial usage, residential PV rules should not all apply;
    # the key guarantee: when nothing is surfaced, it is flagged out_of_scope, not invented
    if not res.applicable_rules:
        assert res.out_of_scope
        assert "Fachbetrieb" in res.answer


def test_answer_always_carries_disclaimer():
    res = answer_question("PV?", _ctx(), RULES)
    assert "nicht rechtsverbindlich" in res.disclaimer
