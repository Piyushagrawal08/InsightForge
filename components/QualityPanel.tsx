import type { QualityResult } from "@/lib/types";

function scoreColor(score: number) {
  if (score >= 85) return "text-emerald-500";
  if (score >= 60) return "text-amber-500";
  return "text-rose-500";
}
function ring(score: number) {
  if (score >= 85) return "#10b981";
  if (score >= 60) return "#f59e0b";
  return "#f43f5e";
}
const sevDot: Record<string, string> = {
  good: "bg-emerald-500",
  warn: "bg-amber-500",
  bad: "bg-rose-500",
};

function Tile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-800/40">
      <div className="text-xl font-bold text-slate-900 dark:text-white">{value}</div>
      <div className="muted text-xs">{label}</div>
    </div>
  );
}

export default function QualityPanel({ quality }: { quality: QualityResult }) {
  const circ = 2 * Math.PI * 52;
  const offset = circ * (1 - quality.score / 100);

  return (
    <div className="card">
      <h2 className="section-title mb-4">Data Quality</h2>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-[160px_1fr]">
        {/* Score ring */}
        <div className="flex flex-col items-center justify-center">
          <div className="relative h-32 w-32">
            <svg className="h-32 w-32 -rotate-90" viewBox="0 0 120 120">
              <circle cx="60" cy="60" r="52" fill="none" stroke="currentColor" strokeWidth="10" className="text-slate-200 dark:text-slate-800" />
              <circle
                cx="60"
                cy="60"
                r="52"
                fill="none"
                stroke={ring(quality.score)}
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={circ}
                strokeDashoffset={offset}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className={`text-3xl font-extrabold ${scoreColor(quality.score)}`}>
                {quality.score}
              </span>
              <span className="muted text-xs">/ 100</span>
            </div>
          </div>
          <span className="muted mt-2 text-xs">Quality score</span>
        </div>

        {/* Stats + issues */}
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <Tile label="Rows" value={quality.rows.toLocaleString()} />
            <Tile label="Columns" value={String(quality.cols)} />
            <Tile label="Missing cells" value={`${quality.missingPct.toFixed(1)}%`} />
            <Tile label="Duplicate rows" value={quality.duplicateRows.toLocaleString()} />
            <Tile label="Type issues" value={quality.inconsistentCells.toLocaleString()} />
            <Tile label="Outliers" value={quality.outlierCells.toLocaleString()} />
          </div>
          <ul className="space-y-2">
            {quality.issues.map((i) => (
              <li key={i.label} className="flex items-start gap-2 text-sm">
                <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${sevDot[i.severity]}`} />
                <span>
                  <span className="font-semibold text-slate-800 dark:text-slate-100">{i.label}:</span>{" "}
                  <span className="muted">{i.detail}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
