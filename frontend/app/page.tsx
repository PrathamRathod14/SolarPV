"use client";
import { useState } from "react";
import { api } from "@/lib/api";
import type {
  AnswerResponse, AssessmentResponse, ClarifyingQuestion, ProjectContext, Topic,
} from "@/lib/types";
import { Card, ScoreGauge, StatusBadge, Tooltip } from "@/components/ui";
import { HouseDiagram } from "@/components/HouseDiagram";
import { MapView } from "@/components/MapView";
import { AnswerView } from "@/components/AnswerView";
import { SourcePanel } from "@/components/SourcePanel";
import { RoofVisionPanel } from "@/components/RoofVisionPanel";

const MEASURES: { key: Topic; label: string; icon: string }[] = [
  { key: "pv", label: "PV-Anlage", icon: "solararray" },
  { key: "battery", label: "Speicher", icon: "battery" },
  { key: "wallbox", label: "Wallbox", icon: "wallbox" },
  { key: "heatpump", label: "Wärmepumpe", icon: "heatpump" },
];

const BRAUNSCHWEIG: ProjectContext = {
  address: "38106 Braunschweig", building_type: "single_family", usage: "residential",
  roof_area_m2: 55, roof_azimuth_deg: 180, roof_tilt_deg: 30, shading: "low",
  annual_consumption_kwh: 4500, ev_annual_kwh: 2500,
  measures: ["pv", "wallbox", "heatpump"], planned_pv_kwp: 9.5, planned_wallbox_kw: 22,
  planned_heatpump: true, existing_pv: false,
};

type Result = {
  context: ProjectContext;
  clarifying: ClarifyingQuestion[];
  assessment: AssessmentResponse;
  answer: AnswerResponse;
};

export default function Home() {
  const [form, setForm] = useState<ProjectContext>({ measures: ["pv"], usage: "residential", existing_pv: false });
  const [result, setResult] = useState<Result | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [highlight, setHighlight] = useState<string | null>(null);

  function set<K extends keyof ProjectContext>(k: K, v: ProjectContext[K]) {
    setForm((f) => ({ ...f, [k]: v }));
  }
  function num(v: string): number | null { return v === "" ? null : Number(v); }
  function toggleMeasure(m: Topic) {
    setForm((f) => ({ ...f, measures: f.measures.includes(m) ? f.measures.filter((x) => x !== m) : [...f.measures, m] }));
  }

  async function analyze() {
    setLoading(true); setError(null);
    try {
      const ctxRes = await api.buildContext(form);
      const context = ctxRes.context;
      const question =
        `Welche Regeln, Pflichten und nächsten Schritte gelten für mein Vorhaben ` +
        `(${context.measures.join(", ") || "PV"}) an diesem Standort?`;
      const [assessment, answer] = await Promise.all([api.assess(context), api.answer(question, context)]);
      setResult({ context, clarifying: ctxRes.clarifying_questions, assessment, answer });
    } catch (e) {
      setError(`Backend nicht erreichbar (${e}). Läuft das Backend auf :8000?`);
    } finally {
      setLoading(false);
    }
  }

  function onChip(id: string) {
    setHighlight(id);
    document.getElementById(`src-${id}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function exportOnePager() {
    if (!result) return;
    sessionStorage.setItem("kipv_result", JSON.stringify(result));
    window.open("/onepager", "_blank");
  }

  return (
    <div className="flex flex-1 flex-col">
      <Header />
      <main className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 gap-5 p-4 lg:grid-cols-[380px_1fr]">
        {/* ---- Intake form ---- */}
        <div className="space-y-4">
          <Card title="Projekt erfassen">
            <div className="space-y-3 text-sm">
              <Field label="Adresse oder PLZ" hint="Bestimmt Bundesland (Baurecht) und Netzbetreiber.">
                <input className="inp" placeholder="z. B. 38106 Braunschweig"
                  value={form.address ?? ""} onChange={(e) => set("address", e.target.value)} />
              </Field>

              <div>
                <p className="mb-1 font-medium text-slate-600">Vorhaben</p>
                <div className="grid grid-cols-2 gap-2">
                  {MEASURES.map((m) => {
                    const on = form.measures.includes(m.key);
                    return (
                      <button key={m.key} onClick={() => toggleMeasure(m.key)}
                        className={`flex items-center gap-2 rounded-lg border px-2 py-2 text-left text-xs font-medium transition ${
                          on ? "border-teal-400 bg-teal-50 text-teal-800" : "border-slate-200 bg-white text-slate-500"}`}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={`/icons/${m.icon}.png`} alt="" className="h-6 w-6 object-contain" />
                        {m.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <Field label="Gebäudetyp">
                  <select className="inp" value={form.building_type ?? ""} onChange={(e) => set("building_type", (e.target.value || null) as ProjectContext["building_type"])}>
                    <option value="">—</option>
                    <option value="single_family">Einfamilienhaus</option>
                    <option value="two_family">Zweifamilienhaus</option>
                    <option value="multi_family">Mehrfamilienhaus</option>
                  </select>
                </Field>
                <Field label="Verbrauch (kWh/a)">
                  <input className="inp" type="number" value={form.annual_consumption_kwh ?? ""} onChange={(e) => set("annual_consumption_kwh", num(e.target.value))} />
                </Field>
                <Field label="Dachfläche (m²)" hint="Alternativ direkt die geplante kWp angeben.">
                  <input className="inp" type="number" value={form.roof_area_m2 ?? ""} onChange={(e) => set("roof_area_m2", num(e.target.value))} />
                </Field>
                <Field label="geplante PV (kWp)">
                  <input className="inp" type="number" value={form.planned_pv_kwp ?? ""} onChange={(e) => set("planned_pv_kwp", num(e.target.value))} />
                </Field>
                <Field label="Ausrichtung (° Azimut)" hint="180 = Süd, 90 = Ost, 270 = West.">
                  <input className="inp" type="number" value={form.roof_azimuth_deg ?? ""} onChange={(e) => set("roof_azimuth_deg", num(e.target.value))} />
                </Field>
                <Field label="Dachneigung (°)">
                  <input className="inp" type="number" value={form.roof_tilt_deg ?? ""} onChange={(e) => set("roof_tilt_deg", num(e.target.value))} />
                </Field>
                {form.measures.includes("wallbox") && (
                  <Field label="Wallbox (kW)" hint="Über 11 kW ist eine Genehmigung des Netzbetreibers nötig.">
                    <input className="inp" type="number" value={form.planned_wallbox_kw ?? ""} onChange={(e) => set("planned_wallbox_kw", num(e.target.value))} />
                  </Field>
                )}
                <Field label="Verschattung">
                  <select className="inp" value={form.shading ?? ""} onChange={(e) => set("shading", (e.target.value || null) as ProjectContext["shading"])}>
                    <option value="">—</option>
                    <option value="none">keine</option>
                    <option value="low">gering</option>
                    <option value="medium">mittel</option>
                    <option value="high">hoch</option>
                  </select>
                </Field>
              </div>

              <label className="flex items-center gap-2 text-xs text-slate-600">
                <input type="checkbox" checked={form.existing_pv ?? false} onChange={(e) => set("existing_pv", e.target.checked)} />
                Bestehende PV-Anlage erweitern
              </label>
              {form.existing_pv && (
                <Field label="Inbetriebnahme Bestandsanlage" hint="Entscheidet, welche Vergütungs-/Steuerungsregeln gelten.">
                  <input className="inp" type="date" value={form.existing_pv_commissioning ?? ""} onChange={(e) => set("existing_pv_commissioning", e.target.value || null)} />
                </Field>
              )}

              <div className="flex gap-2 pt-1">
                <button onClick={analyze} disabled={loading}
                  className="flex-1 rounded-lg bg-teal-600 py-2.5 font-semibold text-white hover:bg-teal-700 disabled:opacity-50">
                  {loading ? "Analysiere…" : "Analysieren"}
                </button>
                <button onClick={() => setForm(BRAUNSCHWEIG)} className="rounded-lg border border-slate-300 px-3 text-sm hover:bg-slate-50">
                  Beispiel
                </button>
              </div>
              {error && <p className="text-xs text-rose-600">{error}</p>}
            </div>
          </Card>
          <p className="px-1 text-[11px] leading-snug text-slate-400">
            Prototyp · Quellenbasierte Orientierung, <strong>nicht rechtsverbindlich</strong>.
            Keine vollständige Fachplanung. Datenbasis Braunschweig / BS|Netz / Niedersachsen.
          </p>
        </div>

        {/* ---- Results ---- */}
        <div className="space-y-4">
          {!result && <EmptyState />}
          {result && (
            <Results result={result} highlight={highlight} onChip={onChip} onExport={exportOnePager} />
          )}
        </div>
      </main>
    </div>
  );
}

function Header() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3">
        <div className="flex h-9 w-9 rotate-45 items-center justify-center rounded bg-teal-600" />
        <div>
          <h1 className="text-lg font-bold leading-none text-slate-800">KI-PV-Assistent</h1>
          <p className="text-xs text-slate-500">Quellenbasierte Orientierung für PV, Speicher, Wallbox & Wärmepumpe</p>
        </div>
        <span className="ml-auto rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700">
          nicht rechtsverbindlich
        </span>
      </div>
    </header>
  );
}

function EmptyState() {
  return (
    <Card>
      <div className="flex flex-col items-center gap-3 py-12 text-center text-slate-400">
        <div className="text-4xl">☀️</div>
        <p className="max-w-md text-sm">
          Erfassen Sie Ihr Projekt links und klicken Sie <strong>Analysieren</strong>.
          Sie erhalten eine quellenbasierte Einschätzung mit aktuellen Regeln,
          einer technischen Ersteinschätzung und nächsten Schritten.
        </p>
        <p className="text-xs">Tipp: „Beispiel" lädt ein Einfamilienhaus in Braunschweig.</p>
      </div>
    </Card>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 flex items-center text-xs font-medium text-slate-600">
        {label}{hint && <Tooltip text={hint} />}
      </span>
      {children}
    </label>
  );
}

function Results({ result, highlight, onChip, onExport }: {
  result: Result; highlight: string | null; onChip: (id: string) => void; onExport: () => void;
}) {
  const { context, clarifying, assessment, answer } = result;
  const byStatus = (s: string) => answer.applicable_rules.filter((r) => r.status === s);
  return (
    <>
      {/* metrics */}
      <Card title="Technische Ersteinschätzung" right={
        <button onClick={onExport} className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-700">
          PDF-Onepager
        </button>}>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="sm:col-span-1"><ScoreGauge score={assessment.score} suitability={assessment.suitability} /></div>
          <Metric label="Leistung" value={assessment.pv_kwp ? `${assessment.pv_kwp} kWp` : "—"} />
          <Metric label="Jahresertrag (grob)" value={assessment.annual_yield_kwh ? `${assessment.annual_yield_kwh.toLocaleString("de-DE")} kWh` : "—"} hint="Erste Orientierung, keine Ertragsprognose." />
          <Metric label="Autarkie (grob)" value={assessment.autarky_share != null ? `${Math.round(assessment.autarky_share * 100)} %` : "—"} hint="Anteil des Verbrauchs, der rechnerisch selbst gedeckt wird." />
        </div>
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
          <span>📍 {context.address || context.plz || "—"}</span>
          {context.state && <span>· {context.state}</span>}
          {context.grid_operator && <span>· Netzbetreiber: <strong className="text-slate-700">{context.grid_operator}</strong></span>}
        </div>
        {assessment.notes.length > 0 && (
          <ul className="mt-2 space-y-1 text-xs text-slate-500">{assessment.notes.map((n, i) => <li key={i}>• {n}</li>)}</ul>
        )}
      </Card>

      {/* clarifying questions */}
      {clarifying.length > 0 && (
        <Card title="Rückfragen für eine genauere Einschätzung">
          <ul className="space-y-2">
            {clarifying.map((q) => (
              <li key={q.field} className="rounded-lg bg-amber-50 p-2.5 text-sm">
                <p className="font-medium text-amber-900">{q.question}</p>
                <p className="text-xs text-amber-700">{q.why}</p>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {/* answer */}
      <Card title="Quellenbasierte Einschätzung" right={answer.cached ? <span className="text-xs text-slate-400">aus Cache</span> : null}>
        <AnswerView answer={answer.answer} citations={answer.citations} onChip={onChip} />
        <p className="mt-3 border-t border-slate-100 pt-2 text-[11px] italic text-slate-400">{answer.disclaimer}</p>
      </Card>

      {/* rules checklist */}
      <Card title="Regeln auf einen Blick">
        <div className="space-y-3">
          {(["valid", "announced", "expired"] as const).map((s) => {
            const items = byStatus(s);
            if (!items.length) return null;
            return (
              <div key={s}>
                <div className="mb-1.5"><StatusBadge status={s} /></div>
                <ul className="space-y-1">
                  {items.map((r) => (
                    <li key={r.id} className="flex gap-2 text-sm text-slate-700">
                      <span className="text-teal-500">›</span>
                      <button className="text-left hover:underline" onClick={() => onChip(r.id)}>{r.title}</button>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card title="Anlagenüberblick (objektzentriert)"><HouseDiagram measures={context.measures} /></Card>
        <Card title="Standort"><MapView lat={context.lat} lon={context.lon} label={context.grid_operator ?? undefined} /></Card>
      </div>

      <Card title="Quellen & Rechtsstand">
        <SourcePanel rules={answer.applicable_rules} highlight={highlight} />
      </Card>

      <Card title="KI-Potenzialanalyse Dach (Plausibilisierung)"><RoofVisionPanel /></Card>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card title="Nächste Schritte">
          <ol className="list-inside list-decimal space-y-1 text-sm text-slate-700">
            {assessment.next_steps.map((s, i) => <li key={i}>{s}</li>)}
          </ol>
          {assessment.open_points.length > 0 && (
            <div className="mt-3 border-t border-slate-100 pt-2">
              <p className="mb-1 text-xs font-semibold text-slate-500">Offene Punkte zur Klärung</p>
              <ul className="space-y-1 text-sm text-slate-600">{assessment.open_points.map((p, i) => <li key={i}>• {p}</li>)}</ul>
            </div>
          )}
        </Card>
        <Card title="Fragen an den Fachbetrieb">
          <ul className="space-y-1.5 text-sm text-slate-700">
            {assessment.installer_questions.map((q, i) => <li key={i} className="flex gap-2"><span className="text-teal-500">?</span>{q}</li>)}
          </ul>
        </Card>
      </div>
    </>
  );
}

function Metric({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-lg bg-slate-50 p-3">
      <div className="flex items-center text-xs text-slate-500">{label}{hint && <Tooltip text={hint} />}</div>
      <div className="mt-1 text-lg font-bold text-slate-800">{value}</div>
    </div>
  );
}
