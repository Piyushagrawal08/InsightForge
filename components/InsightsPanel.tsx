import type { Insight } from "@/lib/types";

const ICON: Record<Insight["kind"], string> = {
  highlight: "⭐",
  trend: "📈",
  anomaly: "⚠️",
  contributor: "🏆",
};

export default function InsightsPanel({ insights }: { insights: Insight[] }) {
  return (
    <div className="card">
      <h2 className="section-title mb-1">Business Insights</h2>
      <p className="muted mb-4 text-sm">Rule-based analyst findings — generated locally, no AI.</p>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {insights.map((i, idx) => (
          <div
            key={idx}
            className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/40"
          >
            <h3 className="mb-1 flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
              <span>{ICON[i.kind]}</span>
              {i.title}
            </h3>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">{i.body}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
