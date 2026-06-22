"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { ChartSpec } from "@/lib/types";
import { fmtNum } from "@/lib/format";

const COLORS = ["#6366f1", "#06b6d4", "#10b981", "#f59e0b", "#ef4444", "#a855f7"];
const AXIS = { fill: "#94a3b8", fontSize: 11 };

function shorten(s: string) {
  return s.length > 14 ? s.slice(0, 12) + "…" : s;
}

function ChartCard({ spec }: { spec: ChartSpec }) {
  return (
    <div className="card">
      <h3 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">{spec.title}</h3>
      <ResponsiveContainer width="100%" height={260}>
        {spec.kind === "bar" ? (
          <BarChart data={spec.data} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#94a3b833" />
            <XAxis dataKey={spec.xKey} tick={AXIS} tickFormatter={shorten} interval={0} angle={-15} textAnchor="end" height={50} />
            <YAxis tick={AXIS} tickFormatter={(v) => fmtNum(Number(v))} width={56} />
            <Tooltip formatter={(v) => fmtNum(Number(v))} contentStyle={{ borderRadius: 12, fontSize: 12 }} />
            <Bar dataKey={spec.yKey} radius={[6, 6, 0, 0]}>
              {spec.data.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        ) : spec.kind === "line" ? (
          <LineChart data={spec.data} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#94a3b833" />
            <XAxis dataKey={spec.xKey} tick={AXIS} interval="preserveStartEnd" height={40} />
            <YAxis tick={AXIS} tickFormatter={(v) => fmtNum(Number(v))} width={56} />
            <Tooltip formatter={(v) => fmtNum(Number(v))} contentStyle={{ borderRadius: 12, fontSize: 12 }} />
            <Line type="monotone" dataKey={spec.yKey} stroke="#6366f1" strokeWidth={2.5} dot={false} />
          </LineChart>
        ) : (
          <PieChart>
            <Pie
              data={spec.data}
              dataKey={spec.yKey}
              nameKey={spec.xKey}
              cx="50%"
              cy="50%"
              outerRadius={90}
              label={(e) => `${(e.percent * 100).toFixed(0)}%`}
              labelLine={false}
            >
              {spec.data.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip formatter={(v) => fmtNum(Number(v))} contentStyle={{ borderRadius: 12, fontSize: 12 }} />
            <Legend wrapperStyle={{ fontSize: 11 }} />
          </PieChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}

export default function ChartsPanel({ charts }: { charts: ChartSpec[] }) {
  if (charts.length === 0) {
    return (
      <div className="card">
        <h2 className="section-title mb-2">Charts</h2>
        <p className="muted text-sm">
          No chartable combination of columns was detected (charts need a numeric
          metric plus a category or date column).
        </p>
      </div>
    );
  }
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      {charts.map((spec, i) => (
        <ChartCard key={i} spec={spec} />
      ))}
    </div>
  );
}
