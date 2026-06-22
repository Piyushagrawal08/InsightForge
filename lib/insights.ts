import type {
  Dataset,
  Insight,
  KpiResult,
  QualityResult,
  RcaResult,
} from "./types";
import { fmtFull, fmtPct } from "./format";

export function generateInsights(
  ds: Dataset,
  quality: QualityResult,
  kpi: KpiResult,
  rca: RcaResult
): Insight[] {
  const insights: Insight[] = [];
  const metric = kpi.primaryMetric;

  // Largest contributor
  if (metric && kpi.topCategories.length) {
    const top = kpi.topCategories[0];
    insights.push({
      kind: "contributor",
      title: "Largest contributor",
      body: `"${top.label}" is the single largest contributor to ${metric}, accounting for ${top.pct.toFixed(
        1
      )}% of the total (${fmtFull(top.value)}). The top ${Math.min(
        3,
        kpi.topCategories.length
      )} segments make up ${kpi.topCategories
        .slice(0, 3)
        .reduce((a, c) => a + c.pct, 0)
        .toFixed(1)}% combined — indicating ${
        top.pct > 50 ? "high concentration risk" : "a reasonably diversified base"
      }.`,
    });
  }

  // Top performer
  if (metric && kpi.topPerformers.length) {
    const tp = kpi.topPerformers[0];
    insights.push({
      kind: "highlight",
      title: "Top performer",
      body: `The highest single ${metric} value is ${fmtFull(tp.value)} ("${tp.label}"), ${tp.pct.toFixed(
        1
      )}% of the total. ${
        tp.pct > 25
          ? "This outsized record is worth verifying — it may be a key account or a data entry to confirm."
          : "Performance is spread across records rather than dominated by one."
      }`,
    });
  }

  // Trend / growth
  if (rca.available && metric) {
    const word =
      rca.direction === "up" ? "an upward" : rca.direction === "down" ? "a downward" : "a flat";
    insights.push({
      kind: "trend",
      title: "Trend observation",
      body: `${metric} shows ${word} movement (${fmtPct(
        rca.totalDeltaPct
      )}) across the most recent periods, going from ${fmtFull(rca.prevTotal)} to ${fmtFull(
        rca.currTotal
      )}. ${
        rca.direction === "down"
          ? "This warrants a root-cause review (see below)."
          : rca.direction === "up"
          ? "Momentum is positive — identify what is working and double down."
          : "The metric is stable period-over-period."
      }`,
    });
  }

  // Fastest growing / declining segment
  if (rca.available && rca.contributors.length) {
    const growing = [...rca.contributors].sort((a, b) => b.delta - a.delta)[0];
    if (growing && growing.delta > 0) {
      insights.push({
        kind: "highlight",
        title: "Fastest growing segment",
        body: `Within ${rca.dimension}, "${growing.label}" grew the most (${fmtFull(
          growing.prev
        )} → ${fmtFull(growing.curr)}), contributing ${growing.contributionPct.toFixed(
          0
        )}% of the net change in ${rca.metric}.`,
      });
    }
  }

  // Anomalies / outliers
  const outlierCols = ds.columns
    .filter((c) => (c.numericStats?.outliers ?? 0) > 0)
    .sort((a, b) => (b.numericStats!.outliers - a.numericStats!.outliers));
  if (outlierCols.length) {
    const c = outlierCols[0];
    insights.push({
      kind: "anomaly",
      title: "Anomaly observation",
      body: `"${c.name}" contains ${c.numericStats!.outliers} statistical outlier(s) (values outside the typical IQR range, ${fmtFull(
        c.numericStats!.min
      )}–${fmtFull(
        c.numericStats!.max
      )}). Review these for genuine extremes vs. data-entry errors before reporting averages.`,
    });
  }

  // Data quality summary
  insights.push({
    kind: "anomaly",
    title: "Data readiness",
    body: `Overall data quality scores ${quality.score}/100. ${
      quality.missingPct > 0
        ? `${quality.missingPct.toFixed(1)}% of cells are missing`
        : "No missing values"
    }${
      quality.duplicateRows > 0 ? ` and ${quality.duplicateRows} duplicate row(s) were found` : ""
    }. ${
      quality.score >= 85
        ? "The dataset is analysis-ready."
        : quality.score >= 60
        ? "Address the flagged issues for more reliable conclusions."
        : "Significant cleanup is recommended before relying on these figures."
    }`,
  });

  return insights;
}
