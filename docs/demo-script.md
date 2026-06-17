# Demo-Skript (Pitch-Walkthrough, ~3–4 Min)

**Story: vom Problem zum Prototyp.**

## 0. Problem (20 s)
"Wer PV, Speicher, Wallbox oder Wärmepumpe plant, ertrinkt in widersprüchlichen Infos:
unverständliche Gesetze, veraltete Presse, halluzinierende Chatbots, Werbe-Plattformen. Ergebnis:
Anlagen werden nicht gebaut – oder zu klein. Wir bauen **Empowerment statt Verunsicherung**."

## 1. Projekt erfassen (30 s)
- Auf **„Beispiel"** klicken → Einfamilienhaus **38106 Braunschweig**, PV 9,5 kWp, 22-kW-Wallbox,
  Wärmepumpe, 4.500 kWh/a.
- **„Analysieren"**.
- Zeigen: Adresse → automatisch **Niedersachsen + Netzbetreiber BS|Netz** erkannt (Geocoding,
  ohne Google-Key, nur OpenStreetMap).

## 2. Quellenbasierte Antwort (60 s) — Kern der Lösung
- Die KI antwortet **nur auf Basis der strukturierten Wissensbasis** und **zitiert jede Aussage**
  (Chips `§ regel-id`). Klick auf einen Chip → springt zur Quelle mit **Rechtsstand + „Stand"-Datum**.
- **Requirement 3 zeigen:** „Regeln auf einen Blick" trennt
  🟢 **Gilt aktuell** / 🟡 **Angekündigt** / 🔴 **Veraltet**.
  - Gilt: NBauO verfahrensfrei, MaStR-Pflicht, §14a, Einspeisevergütung 7,78 ct.
  - Angekündigt: Absenkung ab 08/2026, EEG-Reform 2027.
  - Veraltet: die berühmte **70 %-Regel** – Mythos, gilt nicht mehr.
- **Anti-Halluzination:** Frage außerhalb der Wissensbasis → „nicht abgedeckt, bitte Fachbetrieb".

## 3. Projektspezifik + Rückfragen (30 s)
- **22-kW-Wallbox** → Hinweis: **genehmigungspflichtig** (>11 kW) + §14a. Bei 11 kW nur Anmeldung.
- PV 9,5 kWp > 7 kWp → **Smart-Meter-Pflicht**, sonst 60 %-Kappung.
- Fehlt eine Angabe (z. B. IBN-Datum bei Bestandsanlage), **fragt der Assistent gezielt nach**.

## 4. Technische Ersteinschätzung (20 s)
- Eignungs-Score, ~kWp, grober Jahresertrag (~9.200 kWh), Autarkie. Klar als **Orientierung,
  keine Prognose** gekennzeichnet.

## 5. KI-Potenzialanalyse Dach (20 s) — „Wow"
- **„Beispiel-Dach analysieren"** → Vision-Modell schätzt grobe Modulzahl aus dem Luftbild,
  **ehrlich mit Unsicherheiten** (kein Ersatz für Vor-Ort-Planung). Bewusst nur Plausibilisierung.

## 6. Export (15 s)
- **„PDF-Onepager"** → Adresse, Maßnahmen, Einschätzung, regulatorische Anforderungen mit Quellen,
  offene Punkte, nächste Schritte. Drucken/als PDF speichern.

## 7. Technik & Skalierung (30 s)
- **Strukturierte, quellenbasierte Wissensbasis** + **deterministisches Matching** + LLM nur fürs
  Formulieren → nachvollziehbar, nicht halluziniert.
- **KI-Ingestion** (`ingest.py`): aus Rohtext werden automatisch **Regel-Entwürfe** → so skaliert die
  Wissensbasis (Demo: Balkonkraftwerk-Regeln). Kosten-optimiert über **OpenRouter mit
  DeepSeek/Qwen** statt teurer Modelle.
- Offline-fähiger **Demo-Cache**, falls das Netz im Pitch streikt.

## Fallbacks
- Backend aus? → Onepager/Antworten aus Cache; Hinweis im UI.
- LLM aus? → deterministische Template-Antwort (trotzdem quellenbasiert).
