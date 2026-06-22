import type { KpiResult } from "@/lib/types";
import { fmtNum, fmtPct } from "@/lib/format";

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="muted text-[11px] uppercase tracking-wide">{label}</div>
      <div className="text-sm font-semibold text-slate-900 dark:text-white">{value}</div>
    </div>
  );
}

function RankedList({
  title,
  items,
}: {
  title: string;
  items: { label: string; value: number; pct: number }[];
}) {
  const max = items[0]?.value || 1;
  return (
    <div className="card">
      <h3 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">{title}</h3>
      <ul className="space-y-2.5">
        {items.map((it) => (
          <li key={it.label}>
            <div className="mb-1 flex items-center justify-between text-sm">
              <span className="truncate pr-2 text-slate-700 dark:text-slate-200">{it.label}</span>
              <span className="shrink-0 font-semibold text-slate-900 dark:text-white">
                {fmtNum(it.value)}{" "}
                <span className="muted font-normal">({it.pct.toFixed(1)}%)</span>
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800">
              <div
                className="h-1.5 rounded-full bg-brand-600"
                style={{ width: `${Math.max(3, (it.value / max) * 100)}%` }}
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function KpiCards({ kpi }: { kpi: KpiResult }) {
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {kpi.kpis.map((k) => (
          <div key={k.column} className="card">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="truncate text-sm font-bold text-slate-900 dark:text-white">{k.column}</h3>
              {k.growthPct !== null && (
                <span
                  className={`pill ${
                    k.growthPct >= 0
                      ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400"
                      : "bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-400"
                  }`}
                >
                  {fmtPct(k.growthPct)}
                </span>
              )}
            </div>
            <div className="grid grid-cols-3 gap-3">
              <Stat label="Sum" value={fmtNum(k.sum)} />
              <Stat label="Average" value={fmtNum(k.mean)} />
              <Stat label="Median" value={fmtNum(k.median)} />
              <Stat label="Min" value={fmtNum(k.min)} />
              <Stat label="Max" value={fmtNum(k.max)} />
            </div>
          </div>
        ))}
      </div>

      {(kpi.topCategories.length > 0 || kpi.topPerformers.length > 0) && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {kpi.topCategories.length > 0 && (
            <RankedList
              title={`Top categories${kpi.primaryDimension ? ` by ${kpi.primaryDimension}` : ""}`}
              items={kpi.topCategories}
            />
          )}
          {kpi.topPerformers.length > 0 && (
            <RankedList title="Top performers" items={kpi.topPerformers} />
          )}
        </div>
      )}
    </div>
  );
}
