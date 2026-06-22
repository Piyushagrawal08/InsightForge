import type { AnalysisResult, Dataset } from "./types";
import { parseFile } from "./parse";
import { buildDataset } from "./infer";
import { analyzeQuality } from "./quality";
import { analyzeKpi } from "./kpi";
import { buildCharts } from "./charts";
import { analyzeRootCause } from "./rca";
import { generateInsights } from "./insights";
import { suggestFormulas } from "./formulas";

/** Run every engine on a typed dataset → a complete AnalysisResult. */
export function analyzeDataset(ds: Dataset): AnalysisResult {
  const quality = analyzeQuality(ds);
  const kpi = analyzeKpi(ds);
  const charts = buildCharts(ds);
  const rca = analyzeRootCause(ds);
  const insights = generateInsights(ds, quality, kpi, rca);
  const formulas = suggestFormulas(ds);
  return { dataset: ds, quality, kpi, charts, insights, rca, formulas };
}

/** Full pipeline: File → parse → type → analyze. */
export async function analyzeFile(file: File): Promise<AnalysisResult> {
  const raw = await parseFile(file);
  const ds = buildDataset(raw);
  return analyzeDataset(ds);
}
