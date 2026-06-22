// Core data model + analysis result types shared across all engines.

export type ColumnType = "number" | "date" | "string" | "boolean";

export type CellValue = string | number | boolean | Date | null;

export interface NumericStats {
  count: number;
  sum: number;
  mean: number;
  median: number;
  min: number;
  max: number;
  q1: number;
  q3: number;
  iqr: number;
  outliers: number;
  /** first / last value along row order (used for growth %) */
  first: number;
  last: number;
  growthPct: number | null;
}

export interface Column {
  name: string;
  index: number;
  type: ColumnType;
  /** typed values, null where missing/unparseable (aligned to rows) */
  values: CellValue[];
  missing: number;
  /** non-missing cells that don't match the inferred type */
  inconsistent: number;
  /** distinct non-missing values count */
  distinct: number;
  numericStats?: NumericStats;
}

export interface Dataset {
  fileName: string;
  rowCount: number;
  colCount: number;
  columns: Column[];
  /** raw string rows aligned to columns */
  rows: (string | null)[][];
}

/* ---------- Quality ---------- */
export interface QualityIssue {
  label: string;
  detail: string;
  severity: "good" | "warn" | "bad";
}
export interface QualityResult {
  rows: number;
  cols: number;
  missingCells: number;
  missingPct: number;
  duplicateRows: number;
  duplicatePct: number;
  inconsistentCells: number;
  outlierCells: number;
  score: number; // 0-100
  issues: QualityIssue[];
}

/* ---------- KPI ---------- */
export interface Kpi {
  column: string;
  sum: number;
  mean: number;
  median: number;
  min: number;
  max: number;
  growthPct: number | null;
}
export interface RankedItem {
  label: string;
  value: number;
  pct: number;
}
export interface KpiResult {
  kpis: Kpi[];
  primaryMetric: string | null;
  primaryDimension: string | null;
  topCategories: RankedItem[]; // grouped by dimension, summed metric
  topPerformers: RankedItem[]; // individual rows ranked by metric
}

/* ---------- Charts ---------- */
export type ChartKind = "bar" | "line" | "pie";
export interface ChartSpec {
  kind: ChartKind;
  title: string;
  xKey: string;
  yKey: string;
  data: Record<string, string | number>[];
}

/* ---------- Insights ---------- */
export interface Insight {
  title: string;
  body: string;
  kind: "highlight" | "trend" | "anomaly" | "contributor";
}

/* ---------- Root Cause ---------- */
export interface RcaContributor {
  label: string;
  prev: number;
  curr: number;
  delta: number;
  contributionPct: number; // share of total change
}
export interface RcaResult {
  available: boolean;
  reason?: string;
  metric: string;
  dimension: string;
  periodLabel: string;
  prevTotal: number;
  currTotal: number;
  totalDelta: number;
  totalDeltaPct: number | null;
  direction: "up" | "down" | "flat";
  contributors: RcaContributor[];
  narrative: string;
}

/* ---------- Formulas ---------- */
export interface FormulaSuggestion {
  name: string;
  purpose: string;
  formula: string;
}

/* ---------- Aggregate ---------- */
export interface AnalysisResult {
  dataset: Dataset;
  quality: QualityResult;
  kpi: KpiResult;
  charts: ChartSpec[];
  insights: Insight[];
  rca: RcaResult;
  formulas: FormulaSuggestion[];
}
