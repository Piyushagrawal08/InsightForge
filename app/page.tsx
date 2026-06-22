"use client";

import { useRef, useState } from "react";
import { analyzeFile } from "@/lib/analyze";
import type { AnalysisResult } from "@/lib/types";
import { exportReport } from "@/lib/report";
import { APP } from "@/lib/config";
import Dropzone from "@/components/Dropzone";
import ThemeToggle from "@/components/ThemeToggle";
import Footer from "@/components/Footer";
import QualityPanel from "@/components/QualityPanel";
import KpiCards from "@/components/KpiCards";
import ChartsPanel from "@/components/ChartsPanel";
import InsightsPanel from "@/components/InsightsPanel";
import RootCausePanel from "@/components/RootCausePanel";
import FormulaPanel from "@/components/FormulaPanel";

const FEATURES = [
  ["🩺", "Data Quality", "Missing values, duplicates, type issues, outliers + a 0–100 score"],
  ["📊", "KPIs & Charts", "Auto KPIs and bar / line / pie charts from your columns"],
  ["🧠", "Insights & RCA", "Analyst-style insights and root-cause attribution"],
  ["🔣", "Excel Formulas", "Ready-to-copy SUMIFS, XLOOKUP, INDEX/MATCH & more"],
];

export default function Page() {
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);
  const chartsRef = useRef<HTMLDivElement>(null);

  const handleFile = async (file: File) => {
    const ok = /\.(csv|xlsx|xls)$/i.test(file.name);
    if (!ok) {
      setError("Unsupported file type. Please upload a .csv or .xlsx file.");
      return;
    }
    setError(null);
    setLoading(true);
    setResult(null);
    try {
      // Yield so the loading state paints before heavy parsing.
      await new Promise((r) => setTimeout(r, 30));
      const res = await analyzeFile(file);
      setResult(res);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to analyze the file.");
    } finally {
      setLoading(false);
    }
  };

  const handleSample = async () => {
    try {
      setLoading(true);
      setError(null);
      const resp = await fetch("/sample-data.csv");
      const blob = await resp.blob();
      const file = new File([blob], "sample-data.csv", { type: "text/csv" });
      await handleFile(file);
    } catch {
      setError("Could not load the sample dataset.");
      setLoading(false);
    }
  };

  const handleExport = async () => {
    if (!result) return;
    setExporting(true);
    try {
      await exportReport(result, chartsRef.current);
    } catch {
      setError("Failed to generate the PDF report.");
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/80 backdrop-blur dark:border-slate-800 dark:bg-slate-950/70">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-5 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-lg">
              ⚡
            </div>
            <div>
              <div className="text-base font-extrabold tracking-tight text-slate-900 dark:text-white">
                {APP.name}
              </div>
              <div className="muted -mt-0.5 hidden text-xs sm:block">{APP.tagline}</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {result && (
              <>
                <button onClick={() => setResult(null)} className="btn-ghost py-2">
                  New file
                </button>
                <button onClick={handleExport} disabled={exporting} className="btn-primary py-2">
                  {exporting ? "Exporting…" : "⬇ Export PDF"}
                </button>
              </>
            )}
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-8">
        {error && (
          <div className="mb-6 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-500/40 dark:bg-rose-500/10 dark:text-rose-300">
            {error}
          </div>
        )}

        {!result ? (
          <section className="animate-fade-in">
            <div className="mx-auto mb-10 max-w-2xl text-center">
              <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                Your Data Analyst Copilot
              </h1>
              <p className="muted mt-3 text-base">
                Drop a CSV or Excel file and instantly get data-quality checks, KPIs,
                charts, business insights, root-cause analysis and Excel formulas —
                all in your browser.
              </p>
            </div>

            <Dropzone onFile={handleFile} onSample={handleSample} loading={loading} />

            <div className="mx-auto mt-12 grid max-w-4xl grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {FEATURES.map(([icon, title, desc]) => (
                <div key={title} className="card">
                  <div className="mb-2 text-2xl">{icon}</div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">{title}</h3>
                  <p className="muted mt-1 text-xs leading-relaxed">{desc}</p>
                </div>
              ))}
            </div>
          </section>
        ) : (
          <div className="animate-fade-in space-y-6">
            {/* File summary */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
              <span className="font-semibold text-slate-900 dark:text-white">
                📄 {result.dataset.fileName}
              </span>
              <span className="muted">
                {result.dataset.rowCount.toLocaleString()} rows × {result.dataset.colCount} columns
              </span>
            </div>

            <QualityPanel quality={result.quality} />
            <KpiCards kpi={result.kpi} />

            <div>
              <h2 className="section-title mb-3">Charts</h2>
              <div ref={chartsRef} className="rounded-2xl">
                <ChartsPanel charts={result.charts} />
              </div>
            </div>

            <InsightsPanel insights={result.insights} />
            <RootCausePanel rca={result.rca} />
            <FormulaPanel formulas={result.formulas} />
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
