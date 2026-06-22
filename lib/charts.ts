import type { ChartSpec, Dataset } from "./types";
import { pickDateColumn, pickDimension, pickMetric } from "./select";
import { dateKey } from "./format";

type Row = Record<string, string | number>;

function groupSumByKey(
  ds: Dataset,
  metricIdx: number,
  keyOf: (rowIndex: number) => string | null
): Map<string, number> {
  const map = new Map<string, number>();
  const metric = ds.columns[metricIdx].values;
  for (let i = 0; i < ds.rowCount; i++) {
    const v = metric[i];
    if (typeof v !== "number") continue;
    const k = keyOf(i);
    if (k === null) continue;
    map.set(k, (map.get(k) ?? 0) + v);
  }
  return map;
}

export function buildCharts(ds: Dataset): ChartSpec[] {
  const charts: ChartSpec[] = [];
  const metric = pickMetric(ds);
  if (!metric) return charts;

  const dimension = pickDimension(ds);
  const dateCol = pickDateColumn(ds);

  // ---- Line: metric over time ----
  if (dateCol) {
    const dates = dateCol.values;
    const distinctDays = new Set(
      dates.filter((d): d is Date => d instanceof Date).map((d) => dateKey(d, false))
    ).size;
    const byMonth = distinctDays > 60;
    const map = groupSumByKey(ds, metric.index, (i) => {
      const d = dates[i];
      if (!(d instanceof Date)) return null;
      return dateKey(d, byMonth);
    });
    const data: Row[] = [...map.entries()]
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([label, value]) => ({ label, value: round(value) }));
    if (data.length >= 2) {
      charts.push({
        kind: "line",
        title: `${metric.name} over ${dateCol.name}`,
        xKey: "label",
        yKey: "value",
        data,
      });
    }
  }

  // ---- Bar + Pie: metric by dimension ----
  if (dimension) {
    const map = groupSumByKey(ds, metric.index, (i) => {
      const v = ds.columns[dimension.index].values[i];
      return v === null ? "(blank)" : String(v);
    });
    const sorted = [...map.entries()].sort((a, b) => b[1] - a[1]);

    const barData: Row[] = sorted
      .slice(0, 8)
      .map(([label, value]) => ({ label, value: round(value) }));
    if (barData.length >= 1) {
      charts.push({
        kind: "bar",
        title: `${metric.name} by ${dimension.name}`,
        xKey: "label",
        yKey: "value",
        data: barData,
      });
    }

    // Pie: top 5 + "Other"
    const top = sorted.slice(0, 5);
    const otherTotal = sorted.slice(5).reduce((a, [, v]) => a + v, 0);
    const pieData: Row[] = top.map(([label, value]) => ({ label, value: round(value) }));
    if (otherTotal > 0) pieData.push({ label: "Other", value: round(otherTotal) });
    if (pieData.length >= 2) {
      charts.push({
        kind: "pie",
        title: `${metric.name} share by ${dimension.name}`,
        xKey: "label",
        yKey: "value",
        data: pieData,
      });
    }
  }

  return charts;
}

function round(n: number): number {
  return Math.round(n * 100) / 100;
}
