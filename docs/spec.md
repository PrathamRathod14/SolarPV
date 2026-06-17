# Design / Spec (Kurzfassung)

Vollständige Doku: siehe [`../README.md`](../README.md). Pitch: [`demo-script.md`](demo-script.md).
Quellen: [`sources.md`](sources.md).

## Kernentscheidungen
- **Strukturierte Wissensbasis statt Roh-RAG:** `KBRule` = Aussage + `applies_if` + Quelle +
  Gültigkeits-Flag (`valid`/`announced`/`expired`/`unclear`). YAML in `backend/app/knowledge/rules/`.
- **Deterministisches Retrieval:** `applies_if` wird gegen `ProjectContext` gematcht und in
  `applicable` / `announced` / `outdated` partitioniert → nachvollziehbar, testbar (Req 3).
- **LLM nur zum Formulieren:** Grounded Generation ausschließlich über die ausgewählten Regeln,
  mit Zitaten; out-of-scope wird offen markiert (Anti-Halluzination). Fallback: deterministische
  Template-Antwort + Demo-Cache.
- **Vision = Plausibilisierung**, nie die maßgebliche kWp-Zahl (die kommt aus Dachfläche).
- **Kostenbewusst:** OpenRouter mit DeepSeek (Text) / Qwen-VL (Vision).
- **Keyless Geo:** Nominatim + PLZ→Netzbetreiber (BS|Netz), Leaflet/OpenStreetMap.

## Datenfluss
`/context` (Geocoding + Netzbetreiber + Rückfragen) → `/assess` (Technik) + `/answer` (zitierte
Einschätzung) → Dashboard → `/vision/roof` (optional) → PDF-Onepager (`/onepager`).

## Komponenten-Verantwortlichkeiten (Backend)
- `geo.py` – Adresse → lat/lon/PLZ/Bundesland/Netzbetreiber
- `retrieval.py` – `applies_if`-Filter + Rückfragen-Generierung
- `answer.py` – grounded, zitierte Antwort (+ Fallbacks)
- `assessment.py` – reine, getestete Technik-Berechnung
- `vision.py` – Dach-Schätzung mit Unsicherheiten
- `ingest.py` – Rohtext → Regel-Entwürfe (Human-Review)
