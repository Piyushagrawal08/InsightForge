import type { RcaResult } from "@/lib/types";
import { fmtNum, fmtPct } from "@/lib/format";

export default function RootCausePanel({ rca }: { rca: RcaResult }) {
  if (!rca.available) {
    return (
      <div className="card">
        <h2 className="section-title mb-2">Root Cause Analysis</h2>
        <p className="muted text-sm">{rca.reason}</p>
      </div>
    );
  }

  const dirColor =
    rca.direction === "up"
      ? "text-emerald-500"
      : rca.direction === "down"
      ? "text-rose-500"
      : "text-slate-500";

  return (
    <div className="card">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="section-title">Root Cause Analysis</h2>
        <span className="muted text-xs">{rca.periodLabel}</span>
      </div>

      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-800/40">
          <div className="muted text-xs">Previous</div>
          <div className="text-lg font-bold text-slate-900 dark:text-white">{fmtNum(rca.prevTotal)}</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-800/40">
          <div className="muted text-xs">Current</div>
          <div className="text-lg font-bold text-slate-900 dark:text-white">{fmtNum(rca.currTotal)}</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-800/40">
          <div className="muted text-xs">Change</div>
          <div className={`text-lg font-bold ${dirColor}`}>{fmtNum(rca.totalDelta)}</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-800/40">
          <div className="muted text-xs">Change %</div>
          <div className={`text-lg font-bold ${dirColor}`}>{fmtPct(rca.totalDeltaPct)}</div>
        </div>
      </div>

      <p className="mb-4 rounded-xl bg-brand-50 p-4 text-sm leading-relaxed text-slate-700 dark:bg-brand-600/10 dark:text-slate-200">
        {rca.narrative}
      </p>

      <div className="overflow-x-auto scroll-thin">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-left muted dark:border-slate-800">
              <th className="py-2 pr-4 font-medium">{rca.dimension}</th>
              <th className="py-2 pr-4 text-right font-medium">Previous</th>
              <th className="py-2 pr-4 text-right font-medium">Current</th>
              <th className="py-2 pr-4 text-right font-medium">Δ</th>
              <th className="py-2 text-right font-medium">% of change</th>
            </tr>
          </thead>
          <tbody>
            {rca.contributors.map((c) => (
              <tr key={c.label} className="border-b border-slate-100 dark:border-slate-800/60">
                <td className="py-2 pr-4 font-medium text-slate-800 dark:text-slate-100">{c.label}</td>
                <td className="py-2 pr-4 text-right text-slate-600 dark:text-slate-300">{fmtNum(c.prev)}</td>
                <td className="py-2 pr-4 text-right text-slate-600 dark:text-slate-300">{fmtNum(c.curr)}</td>
                <td className={`py-2 pr-4 text-right font-semibold ${c.delta >= 0 ? "text-emerald-500" : "text-rose-500"}`}>
                  {fmtNum(c.delta)}
                </td>
                <td className="py-2 text-right text-slate-600 dark:text-slate-300">{c.contributionPct.toFixed(0)}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
