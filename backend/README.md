# KI-PV-Assistent — Backend (FastAPI)

Quellenbasierter PV-Assistent. Siehe das [Root-README](../README.md) für Gesamtüberblick, Setup und
Architektur.

```bash
uv venv && uv pip install -e .
cp .env.example .env            # OPENROUTER_API_KEY
uv run uvicorn app.main:app --reload --port 8000
uv run pytest
```

Endpoints: `/health` `/rules` `/context` `/assess` `/answer` `/vision/roof`.
