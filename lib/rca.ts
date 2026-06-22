import type { Dataset, RcaContributor, RcaResult } from "./types";
import { pickDateColumn, pickDimension, pickMetric } from "./select";
import { fmtFull, fmtPct, dateKey } from "./format";

function emptyResult(reason: string): RcaResult {
  return {
    available: false,
    reason,
    metric: "",
    dimension: "",
    periodLabel: "",
    prevTotal: 0,
    currTotal: 0,
    totalDelta: 0,
    totalDeltaPct: null,
    direction: "flat",
    contributors: [],
    narrative: "",
  };
}

/** Assign each row to a period key + return the two periods to compare (prev, curr). */
function buildPeriods(ds: Dataset): {
  keyOf: (i: number) => string | null;
  prev: string;
  curr: string;
  label: string;
} | null {
  const dateCol = pickDateColumn(ds);
  if (dateCol) {
    const dates = dateCol.values;
    const distinctDays = new Set(
      dates.filter((d): d is Date => d instanceof Date).map((d) => dateKey(d, false))
    ).size;
    const byMonth = distinctDays > 60;
    const keyOf = (i: number) => {
      const d = dates[i];
      return d instanceof Date ? dateKey(d, byMonth) : null;
    };
    const periods = [...new Set(
      ds.rows.map((_, i) => keyOf(i)).filter((k): k is string => k !== null)
    )].sort((a, b) => a.localeCompare(b));
    if (periods.length < 2) return null;
    return {
      keyOf,
      prev: periods[periods.length - 2],
      curr: periods[periods.length - 1],
      label: `${dateCol.name}: ${periods[periods.length - 2]} → ${periods[periods.length - 1]}`,
    };
  }
  // No date column → split row order into two halves as pseudo-periods.
  if (ds.rowCount < 4) return null;
  const mid = Math.floor(ds.rowCount / 2);
  return {
    keyOf: (i) => (i < mid ? "Earlier half" : "Recent half"),
    prev: "Earlier half",
    curr: "Recent half",
    label: "Earlier half → Recent half (by row order)",
  };
}

export function analyzeRootCause(ds: Dataset): RcaResult {
  const metric = pickMetric(ds);
  const dimension = pickDimension(ds);
  if (!metric) return emptyResult("No numeric metric column was detected for analysis.");
  if (!dimension) return emptyResult("No categorical dimension was detected to attribute change to.");

  const periods = buildPeriods(ds);
  if (!periods)
    return emptyResult("Not enough periods (or rows) to compare a change over time.");

  const mVals = metric.values;
  const dVals = dimension.values;
  const prevMap = new Map<string, number>();
  const currMap = new Map<string, number>();

  for (let i = 0; i < ds.rowCount; i++) {
    const v = mVals[i];
    if (typeof v !== "number") continue;
    const pk = periods.keyOf(i);
    if (pk !== periods.prev && pk !== periods.curr) continue;
    const cat = dVals[i] === null ? "(blank)" : String(dVals[i]);
    const target = pk === periods.prev ? prevMap : currMap;
    target.set(cat, (target.get(cat) ?? 0) + v);
  }

  const cats = new Set<string>([...prevMap.keys(), ...currMap.keys()]);
  const prevTotal = [...prevMap.values()].reduce((a, b) => a + b, 0);
  const currTotal = [...currMap.values()].reduce((a, b) => a + b, 0);
  const totalDelta = currTotal - prevTotal;
  const totalDeltaPct = prevTotal !== 0 ? (totalDelta / Math.abs(prevTotal)) * 100 : null;
  const direction =
    Math.abs(totalDeltaPct ?? 0) < 1 || totalDelta === 0
      ? "flat"
      : totalDelta > 0
      ? "up"
      : "down";

  const contributors: RcaContributor[] = [...cats]
    .map((label) => {
      const prev = prevMap.get(label) ?? 0;
      const curr = currMap.get(label) ?? 0;
      const delta = curr - prev;
      return {
        label,
        prev,
        curr,
        delta,
        contributionPct: totalDelta !== 0 ? (delta / totalDelta) * 100 : 0,
      };
    })
    .filter((c) => c.delta !== 0)
    .sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta))
    .slice(0, 5);

  const verb = direction === "up" ? "increased" : direction === "down" ? "decreased" : "stayed roughly flat";
  const top = contributors[0];
  let narrative = `${metric.name} ${verb} from ${fmtFull(prevTotal)} to ${fmtFull(
    currTotal
  )} (${fmtPct(totalDeltaPct)}) between the compared periods (${periods.label}).`;

  if (top) {
    const role =
      Math.sign(top.delta) === Math.sign(totalDelta) ? "the largest driver" : "a partial offset";
    narrative += ` The biggest mover was ${dimension.name} = "${top.label}", ${role}, moving ${fmtFull(
      top.prev
    )} → ${fmtFull(top.curr)} and accounting for ${top.contributionPct.toFixed(
      0
    )}% of the net change.`;
    if (contributors[1]) {
      narrative += ` "${contributors[1].label}" followed (${contributors[1].contributionPct.toFixed(
        0
      )}% of the change).`;
    }
    narrative +=
      direction === "down"
        ? ` Recovering the decline in "${top.label}" is the highest-leverage action.`
        : direction === "up"
        ? ` Sustaining momentum in "${top.label}" should protect the gain.`
        : ` No single category dominated the (minimal) movement.`;
  }

  return {
    available: true,
    metric: metric.name,
    dimension: dimension.name,
    periodLabel: periods.label,
    prevTotal,
    currTotal,
    totalDelta,
    totalDeltaPct,
    direction,
    contributors,
    narrative,
  };
}
