# 🌱 KI-PV-Assistent — *Empowerment statt Verunsicherung*

> **KI-Hackathon Energie '26 · Challenge 3 (Plankton PV — „Energiewende von unten")**
>
> Ein **unabhängiger, quellenbasierter** KI-Assistent, der aktuelle Regelwerke, Förderung sowie
> Gebäude- und Standortdaten zu einer **verständlichen, nachvollziehbaren Ersteinschätzung** für
> dezentrale Energieprojekte (PV, Speicher, Wallbox, Wärmepumpe) zusammenführt — **besser als eine
> (möglicherweise halluzinierte) KI-Antwort**.

---

## Das Problem

Wer eine PV-Anlage, einen Speicher, eine Wallbox oder Wärmepumpe plant, steht vor widersprüchlichen
Informationen: unverständliche Gesetzestexte, veraltete oder spekulative Presse, halluzinierende
Chatbots und werbegetriebene Plattformen. Die Folge (laut Plankton PV): **Anlagen werden gar nicht
gebaut – oder profitoptimiert zu klein.** Belastbare Informationen sind schwer zu finden.

## Die Idee

**Belastbare, quellenbasierte Wissensbasis  ➕  Projektkontext  ➡️  tiefgründig, aber nicht
überfordernd informierte Nutzer\*innen.**

Der Clou ist eine **strukturierte Wissensbasis**: Jede Regel ist ein Datensatz mit **Quelle,
Rechts-/Versionsstand und Gültigkeits-Flag** (`gilt aktuell` / `angekündigt` / `veraltet` /
`unklar`). Ein deterministischer Abgleich gegen den Projektkontext entscheidet, **welche** Regeln
gelten; das LLM **formuliert** die Antwort ausschließlich aus diesen Regeln und **zitiert jede
Aussage**. Fragen außerhalb der Wissensbasis werden offen als „nicht abgedeckt" markiert statt
erfunden.

---

## Features (und wie sie die Challenge erfüllen)

| Feature | Challenge | Jury-Kriterium |
|---|---|---|
| Strukturierte, quellenbasierte Wissensbasis mit Gültigkeits-Flags | §1, **Req 3** | Technik / Validierung |
| Quellenbasierte Antworten mit Zitaten + Quellen-Panel + „Stand"-Datum | §2, **Req 1** | Technik / Problemverständnis |
| Projektkontext erfassen + **proaktive Rückfragen** + projektspezifischer Abgleich | §3, **Req 2** | Nutzerzentrierung |
| Deterministische technische Ersteinschätzung (getestet) | §4 | Validierung |
| Dashboard: Formular, Maßnahmen, **objektzentrierte Hausgrafik**, Karte, Checkliste, Score, nächste Schritte | §7 | Reife / Präsentation |
| **KI-Ingestion** (Rohtext → Regel-Entwürfe) | §1 | Technik / Skalierung |
| **„Fragen an den Fachbetrieb"** | Task | Nutzerzentrierung |
| KI-Potenzialanalyse Dach (Vision, als Plausibilisierung) | Erweiterung | Technik (Wow) |
| PDF-Onepager-Export | §8 | Reife |
| Tooltips + dauerhafter „nicht rechtsverbindlich"-Hinweis | §6 | Nutzerzentrierung |

**Konkreter Beispielkontext:** Einfamilienhaus in **Braunschweig**, Netzbetreiber **BS|Netz**,
Baurecht **Niedersachsen (NBauO)**.

---

## Architektur

```
                    ┌─────────────────────────────┐
   Nutzer\*in  ───▶ │   Next.js Dashboard (DE)     │   Karte: Leaflet + OpenStreetMap (kein Key)
                    │  Formular · Antwort · Quellen │
                    └───────────────┬─────────────┘
                                    │ REST (JSON)
                    ┌───────────────▼─────────────┐
                    │      FastAPI Backend         │
                    │                              │
   Adresse ───────▶ │  geo  (Nominatim → NI/BS|Netz)│
                    │  retrieval (applies_if-Filter)│◀── Wissensbasis: rules/*.yaml
   Frage  ────────▶ │  answer  (LLM, nur Quellen)   │     (Quelle, Stand, gilt/angekündigt/veraltet)
   Gebäudedaten ──▶ │  assessment (deterministisch) │
   Dachfoto ──────▶ │  vision  (Plausibilisierung)  │── LLM via OpenRouter (DeepSeek / Qwen-VL)
                    │  ingest  (Text → Regel-Entwürfe)│
                    └─────────────────────────────┘
```

**Prinzip:** Retrieval ist **deterministisch** (nachvollziehbar, testbar). Das LLM **formuliert nur**
über bereits ausgewählte Regeln und darf kein Außenwissen verwenden → keine Halluzination. Ohne
LLM-Key liefert das Backend deterministische Template-Antworten; bei Netzfehlern greift ein Demo-Cache.

---

## Tech-Stack

- **Frontend:** Next.js 16 (App Router, TypeScript, Tailwind v4), Leaflet/OpenStreetMap.
- **Backend:** Python FastAPI, verwaltet mit **uv**; Pydantic-Schemas; YAML-Wissensbasis.
- **LLM:** **OpenRouter** (OpenAI-kompatibel). Kosten-optimiert mit **Chinese Models**:
  - Text/Antworten + Ingestion: `deepseek/deepseek-v4-flash`
  - Vision (Dachanalyse): `qwen/qwen3-vl-32b-instruct`
- **Geodaten:** Nominatim (Geocoding) + PLZ→Netzbetreiber-Tabelle — **ohne Google-Key**.

---

## Repo-Struktur

```
backend/   FastAPI: app/knowledge (rules/*.yaml + loader), app/services
           (geo, retrieval, answer, assessment, vision, ingest, llm), tests/ (pytest)
frontend/  Next.js Dashboard + /onepager Druckseite, components/, lib/
docs/      challenge/ (Aufgabe), spec.md, sources.md (Quellen-Nachweis), demo-script.md
```

---

## Setup & Start

### 1) Backend (Port 8000)
```bash
cd backend
uv venv && uv pip install -e .          # Python-Umgebung + Abhängigkeiten
cp .env.example .env                    # OPENROUTER_API_KEY eintragen (oder aus ~/.bashrc)
uv run uvicorn app.main:app --reload --port 8000
```
> Ohne `OPENROUTER_API_KEY` läuft alles weiter (deterministische Antworten + Demo-Cache).

### 2) Frontend (Port 3000)
```bash
cd frontend
npm install
echo "NEXT_PUBLIC_API_URL=http://localhost:8000" > .env.local
npm run dev      # http://localhost:3000
```

### Tests
```bash
cd backend && uv run pytest          # 20 Tests: Retrieval, Geo, Assessment, Antwort/Anti-Halluzination
```

### KI-Ingestion (Wissensbasis erweitern)
```bash
cd backend
uv run python -m app.services.ingest ../docs/ingestion_sample.txt \
  --topic pv --source-name "Solarpaket I (2024)" --url "https://..." --as-of 2024-05-16
# → Regel-Entwürfe (DRAFT) zur fachlichen Prüfung, bevor sie in rules/*.yaml übernommen werden
```

---

## So werden die Pflicht-Anforderungen erfüllt

- **Req 1 – quellenbasierte Antwort:** Beispiel Braunschweig/BS|Netz → jede Aussage mit Regel-ID +
  Quelle + Rechtsstand (Quellen-Panel, „Stand"-Datum).
- **Req 2 – Nutzereingaben → projektspezifisch:** Intake-Formular speist `ProjectContext`; der
  `applies_if`-Filter + die technische Berechnung leiten projektspezifische Aussagen ab.
- **Req 3 – gültig vs. angekündigt vs. veraltet:** Gültigkeits-Flag je Regel; Ampel-Anzeige
  (z. B. Einspeisevergütung *gilt*, Absenkung 08/2026 *angekündigt*, 70 %-Regel *veraltet*).

## Sinnvoller KI-Einsatz (Jury-Kriterium 3)
1. **Grounded Generation** – LLM formuliert nur aus geprüften Quellen, mit Zitaten, ohne Außenwissen.
2. **Vision** – grobe Dach-Potenzialanalyse aus Foto (bewusst als Plausibilisierung, mit Unsicherheiten).
3. **Ingestion** – LLM strukturiert Rohtexte in Regel-Entwürfe (Skalierung der Wissensbasis).

---

## Grenzen / „Not part of the challenge"
Keine Rechtsberatung, keine vollständige Fachplanung, keine verbindliche Wirtschaftlichkeit, keine
Live-Netzanschlussprozesse, keine echten Installationsangebote, keine flächendeckende
Netzbetreiber-Abdeckung. Zahlenwerte (z. B. Vergütungssätze) sind stichtagsabhängig und vor einer
Entscheidung zu verifizieren (siehe [`docs/sources.md`](docs/sources.md)).

## Ausblick
Mehr Netzbetreiber & Bundesländer, automatischer Ingestion-Crawler mit Diff/Review-Workflow,
Anbindung Google Solar API / Solarkataster, strukturierte Ausschreibung (Tender) an Fachbetriebe,
lernende Detailtiefe je Nutzer\*in.

---

*Prototyp für den KI-Hackathon Energie '26. Quellenbasierte Orientierung, **nicht rechtsverbindlich**.*
