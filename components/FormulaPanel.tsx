"use client";

import { useState } from "react";
import type { FormulaSuggestion } from "@/lib/types";

function FormulaRow({ f }: { f: FormulaSuggestion }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(f.formula);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* ignore */
    }
  };
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/40">
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="pill bg-brand-100 text-brand-700 dark:bg-brand-600/20 dark:text-brand-500">
          {f.name}
        </span>
        <button
          onClick={copy}
          className="text-xs font-semibold text-brand-600 hover:underline dark:text-brand-500"
        >
          {copied ? "Copied ✓" : "Copy"}
        </button>
      </div>
      <p className="muted mb-2 text-xs">{f.purpose}</p>
      <code className="block overflow-x-auto scroll-thin rounded-lg bg-slate-900 px-3 py-2 font-mono text-xs text-emerald-300">
        {f.formula}
      </code>
    </div>
  );
}

export default function FormulaPanel({ formulas }: { formulas: FormulaSuggestion[] }) {
  return (
    <div className="card">
      <h2 className="section-title mb-1">Excel Formula Assistant</h2>
      <p className="muted mb-4 text-sm">
        Ready-to-copy formulas built from your detected columns (ranges assume a
        header row).
      </p>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {formulas.map((f, i) => (
          <FormulaRow key={i} f={f} />
        ))}
      </div>
    </div>
  );
}
