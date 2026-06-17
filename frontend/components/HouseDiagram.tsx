"use client";
import type { Topic } from "@/lib/types";

type Comp = { icon: string; label: string; activeFor: Topic[] | "core" };

// Object-centered components (icons provided by Plankton PV).
const COMPONENTS: Comp[] = [
  { icon: "solararray", label: "PV-Module", activeFor: ["pv"] },
  { icon: "inverter", label: "Wechselrichter", activeFor: ["pv"] },
  { icon: "battery", label: "Speicher", activeFor: ["battery"] },
  { icon: "meterbox", label: "Zählerschrank", activeFor: "core" },
  { icon: "surgeprotector", label: "Überspannungsschutz", activeFor: ["pv"] },
  { icon: "grounding", label: "Erdung", activeFor: ["pv"] },
  { icon: "wallbox", label: "Wallbox", activeFor: ["wallbox"] },
  { icon: "heatpump", label: "Wärmepumpe", activeFor: ["heatpump"] },
  { icon: "router", label: "Smart Meter / Gateway", activeFor: "core" },
];

export function HouseDiagram({ measures }: { measures: Topic[] }) {
  const isActive = (c: Comp) =>
    c.activeFor === "core" ? measures.includes("pv") : c.activeFor.some((m) => measures.includes(m));
  return (
    <div className="grid grid-cols-3 gap-3 sm:grid-cols-3">
      {COMPONENTS.map((c) => {
        const active = isActive(c);
        return (
          <div
            key={c.icon}
            className={`flex flex-col items-center gap-1 rounded-lg border p-3 text-center transition ${
              active ? "border-teal-300 bg-teal-50/60" : "border-slate-100 bg-slate-50 opacity-45"
            }`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/icons/${c.icon}.png`} alt={c.label} className="h-12 w-12 object-contain" />
            <span className="text-[11px] font-medium leading-tight text-slate-600">{c.label}</span>
          </div>
        );
      })}
    </div>
  );
}
