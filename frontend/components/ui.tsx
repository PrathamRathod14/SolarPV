"use client";
import { ReactNode, useState } from "react";
import type { Status } from "@/lib/types";

export const STATUS_META: Record<Status, { label: string; cls: string; dot: string }> = {
  valid: { label: "Currently valid", cls: "bg-emerald-50 text-emerald-700 border-emerald-200", dot: "bg-emerald-500" },
  announced: { label: "Announced", cls: "bg-amber-50 text-amber-700 border-amber-200", dot: "bg-amber-500" },
  expired: { label: "Outdated", cls: "bg-rose-50 text-rose-700 border-rose-200", dot: "bg-rose-500" },
  unclear: { label: "Unclear", cls: "bg-slate-100 text-slate-600 border-slate-200", dot: "bg-slate-400" },
};

export function StatusBadge({ status }: { status: Status }) {
  const m = STATUS_META[status];
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-semibold ${m.cls}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${m.dot}`} />
      {m.label}
    </span>
  );
}

export function Card({ title, children, right, className = "" }: { title?: ReactNode; children: ReactNode; right?: ReactNode; className?: string }) {
  return (
    <section className={`rounded-xl border border-slate-200 bg-white shadow-sm ${className}`}>
      {title && (
        <header className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
          <h3 className="text-sm font-semibold text-slate-700">{title}</h3>
          {right}
        </header>
      )}
      <div className="p-4">{children}</div>
    </section>
  );
}

export function Tooltip({ children, text }: { children?: ReactNode; text: string }) {
  const [open, setOpen] = useState(false);
  return (
    <span className="relative inline-block">
      {children}
      <button
        type="button"
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onClick={() => setOpen((v) => !v)}
        className="ml-1 inline-flex h-4 w-4 items-center justify-center rounded-full bg-slate-200 text-[10px] font-bold text-slate-600"
        aria-label="Explanation"
      >
        ?
      </button>
      {open && (
        <span className="absolute z-20 left-5 top-0 w-56 rounded-lg bg-slate-800 px-3 py-2 text-xs leading-snug text-white shadow-lg">
          {text}
        </span>
      )}
    </span>
  );
}

export function ScoreGauge({ score, suitability }: { score: number; suitability: string }) {
  const color = score >= 80 ? "text-emerald-600" : score >= 60 ? "text-amber-500" : "text-rose-500";
  const ring = score >= 80 ? "stroke-emerald-500" : score >= 60 ? "stroke-amber-400" : "stroke-rose-400";
  const label = { good: "well suited", moderate: "moderately suited", limited: "limited", unknown: "unknown" }[suitability] || suitability;
  const c = 2 * Math.PI * 36;
  return (
    <div className="flex items-center gap-4">
      <svg viewBox="0 0 88 88" className="h-20 w-20 -rotate-90">
        <circle cx="44" cy="44" r="36" className="fill-none stroke-slate-100" strokeWidth="8" />
        <circle cx="44" cy="44" r="36" className={`fill-none ${ring}`} strokeWidth="8" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - score / 100)} />
      </svg>
      <div>
        <div className={`text-2xl font-bold ${color}`}>{score}<span className="text-sm text-slate-400">/100</span></div>
        <div className="text-xs text-slate-500">PV suitability: {label}</div>
      </div>
    </div>
  );
}
