import type { Dataset, Kpi, KpiResult, RankedItem } from "./types";
import { numericColumns, pickDimension, pickMetric } from "./select";

/** Sum a metric column grouped by the values of a dimension column. */
function groupSum(
  ds: Dataset,
  metricIdx: number,
  dimIdx: number
): Map<string, number> {
  const map = new Map<string, number>();
  const metric = ds.columns[metricIdx].values;
  const dim = ds.columns[dimIdx].values;
  for (let i = 0; i < ds.rowCount; i++) {
    const v = metric[i];
    if (typeof v !== "number") continue;
    const key = dim[i] === null ? "(blank)" : String(dim[i]);
    map.set(key, (map.get(key) ?? 0) + v);
  }
  return map;
}

function rank(map: Map<string, number>, topN: number): RankedItem[] {
  const total = [...map.values()].reduce((a, b) => a + b, 0) || 1;
  return [...map.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, topN)
    .map(([label, value]) => ({ label, value, pct: (value / total) * 100 }));
}

export function analyzeKpi(ds: Dataset): KpiResult {
  const kpis: Kpi[] = numericColumns(ds)
    .filter((c) => c.numericStats)
    .map((c) => ({
      column: c.name,
      sum: c.numericStats!.sum,
      mean: c.numericStats!.mean,
      median: c.numericStats!.median,
      min: c.numericStats!.min,
      max: c.numericStats!.max,
      growthPct: c.numericStats!.growthPct,
    }));

  const metric = pickMetric(ds);
  const dimension = pickDimension(ds);

  let topCategories: RankedItem[] = [];
  let topPerformers: RankedItem[] = [];

  if (metric && dimension) {
    topCategories = rank(groupSum(ds, metric.index, dimension.index), 6);

    // Top performers = individual rows ranked by the metric value.
    const total =
      (metric.numericStats?.sum ?? 0) || 1;
    const rowsRanked = ds.rows
      .map((_, i) => {
        const v = metric.values[i];
        const labelVal = dimension.values[i];
        return {
          label: labelVal === null ? `Row ${i + 2}` : String(labelVal),
          value: typeof v === "number" ? v : null,
        };
      })
      .filter((r): r is { label: string; value: number } => r.value !== null)
      .sort((a, b) => b.value - a.value)
      .slice(0, 6)
      .map((r) => ({ label: r.label, value: r.value, pct: (r.value / total) * 100 }));
    topPerformers = rowsRanked;
  }

  return {
    kpis,
    primaryMetric: metric?.name ?? null,
    primaryDimension: dimension?.name ?? null,
    topCategories,
    topPerformers,
  };
}
