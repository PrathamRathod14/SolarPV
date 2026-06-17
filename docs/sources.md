# Quellen-Nachweis (Provenance Log)

Alle in der Wissensbasis (`backend/app/knowledge/rules/*.yaml`) hinterlegten Regeln wurden gegen die
unten genannten Quellen geprüft. **Stand der Recherche: 2026-06-17.** Sekundärquellen wurden zur
Wertermittlung herangezogen; maßgeblich sind die jeweiligen Primärquellen. Der Assistent ist
**nicht rechtsverbindlich**.

| Regel-ID | Aussage (kurz) | Status | Quelle / Rechtsstand | Stand |
|---|---|---|---|---|
| `eeg-feedin-teileinspeisung-2026h1` | Einspeisevergütung Überschuss (7,78 ct ≤10 kWp) | gilt | Bundesnetzagentur / EEG 2023 §§48,49 | 2026-02-01 |
| `eeg-feedin-volleinspeisung-2026h1` | Einspeisevergütung Volleinspeisung (12,34 ct ≤10 kWp) | gilt | Bundesnetzagentur / EEG 2023 §§48,49 | 2026-02-01 |
| `eeg-feedin-degression-2026h2` | Absenkung ab 08/2026 | angekündigt | Bundesnetzagentur (Degression) | 2026-06-01 |
| `solarspitzen-negative-preise-2025` | Keine Vergütung bei negativen Preisen | gilt | Solarspitzengesetz / EnWG-Novelle 2025 | 2025-02-25 |
| `solarspitzen-60-prozent-cap-2025` | 60 %-Einspeisebegrenzung ohne Smart Meter | gilt | Solarspitzengesetz 2025 | 2025-02-25 |
| `eeg-70-prozent-regel-abgeschafft` | 70 %-Regel aufgehoben | veraltet | EEG 2023 (Wegfall §9 Abs.2 EEG 2021) | 2023-01-01 |
| `mastr-registrierung-pflicht` | MaStR-Registrierung binnen 1 Monat | gilt | MaStRV / Bundesnetzagentur | 2026-01-01 |
| `eeg-reform-2027-feedin-angekuendigt` | Reform Förderung kleiner PV | angekündigt | Berichterstattung / Referentenentwurf | 2026-05-01 |
| `direktvermarktung-ab-25kw-angekuendigt` | Direktvermarktung schrittweise ab 25 kW | angekündigt | Solarspitzengesetz / EnWG-Novelle | 2025-02-25 |
| `bsnetz-pv-anmeldung-vde4105` | PV-Anmeldung + VDE-AR-N 4105 (Braunschweig) | gilt | BS\|NETZ TAB NS Nord 2023 | 2024-03-01 |
| `enwg-14a-steuerbare-verbrauchseinrichtungen` | §14a EnWG (>4,2 kW, red. Netzentgelt) | gilt | §14a EnWG / BNetzA BK6-22-300/301 | 2024-01-01 |
| `wallbox-anmeldung-genehmigung-schwelle` | ≤11 kW Anmeldung / >11 kW Genehmigung | gilt | NAV §19 / VDE-AR-N 4100 | 2026-01-01 |
| `nbauo-pv-verfahrensfrei` | Dach-PV verfahrensfrei (NI) | gilt | NBauO §32a / Anhang §60 | 2025-01-01 |
| `nbauo-pv-pflicht-neubau` | PV-Pflicht Neubau (NI, seit 2025) | gilt | NBauO §32a | 2025-01-01 |
| `msbg-smartmeter-pflicht` | Smart Meter ab 7 kWp | gilt | MsbG / Solarspitzengesetz | 2025-02-25 |
| `kfw-270-foerderkredit` | KfW 270 Förderkredit | läuft | KfW Programm 270 | 2026-05-01 |
| `battery-sizing-faustregel` | Speicher ~1 kWh/kWp | Orientierung | Branchenüblich / Verbraucherzentrale | 2026-01-01 |
| `wallbox-pv-ueberschussladen` | Wallbox + PV-Überschussladen | Orientierung | abgeleitet (§14a, BS\|NETZ) | 2026-01-01 |
| `heatpump-pv-kombination` | WP + PV, begrenzte solare Deckung | Orientierung | abgeleitet (§14a) | 2026-01-01 |
| `beg-heizungsfoerderung-waermepumpe` | BEG-Heizungsförderung bis 70 % | läuft | BEG / KfW Zuschuss 458 | 2026-05-01 |

## Primärquellen-Links
- Gesetze im Internet — EEG, EnWG (§14a), NAV, MsbG: https://www.gesetze-im-internet.de/
- Bundesnetzagentur (EEG-Fördersätze/Degression): https://www.bundesnetzagentur.de/
- Marktstammdatenregister: https://www.marktstammdatenregister.de/
- NBauO §32a (NI-VORIS): https://voris.wolterskluwer-online.de/
- BS|NETZ Photovoltaik / TAB: https://www.bs-netz.de/privatkunden/bau-anschluss/photovoltaikanlagen/
- KfW 270 / BEG 458: https://www.kfw.de/

> Hinweis: Die hinterlegten Zahlenwerte (z. B. Vergütungssätze) sind degressiv und stichtagsabhängig.
> Vor einer Entscheidung ist der zum geplanten Inbetriebnahmedatum gültige Wert zu verifizieren.
