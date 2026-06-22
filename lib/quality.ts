import type { Dataset, QualityIssue, QualityResult } from "./types";

function clamp(n: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, n));
}

export function analyzeQuality(ds: Dataset): QualityResult {
  const rows = ds.rowCount;
  const cols = ds.colCount;
  const totalCells = rows * cols || 1;

  const missingCells = ds.columns.reduce((a, c) => a + c.missing, 0);
  const inconsistentCells = ds.columns.reduce((a, c) => a + c.inconsistent, 0);
  const outlierCells = ds.columns.reduce(
    (a, c) => a + (c.numericStats?.outliers ?? 0),
    0
  );

  // Duplicate rows via row hashing.
  const seen = new Set<string>();
  let duplicateRows = 0;
  for (const r of ds.rows) {
    const key = r.map((c) => (c ?? "")).join("");
    if (seen.has(key)) duplicateRows++;
    else seen.add(key);
  }

  const missingPct = (missingCells / totalCells) * 100;
  const duplicatePct = rows ? (duplicateRows / rows) * 100 : 0;
  const inconsistentPct = (inconsistentCells / totalCells) * 100;
  const outlierPct = (outlierCells / totalCells) * 100;

  const penalty =
    missingPct * 0.5 +
    duplicatePct * 0.3 +
    inconsistentPct * 0.15 +
    outlierPct * 0.05;
  const score = clamp(Math.round(100 - penalty), 0, 100);

  const issues: QualityIssue[] = [];
  const sev = (pct: number, warn: number, bad: number): QualityIssue["severity"] =>
    pct >= bad ? "bad" : pct >= warn ? "warn" : "good";

  issues.push({
    label: "Missing values",
    detail: `${missingCells.toLocaleString()} cells (${missingPct.toFixed(1)}%) are empty.`,
    severity: sev(missingPct, 5, 20),
  });
  issues.push({
    label: "Duplicate rows",
    detail: duplicateRows
      ? `${duplicateRows.toLocaleString()} duplicate row(s) (${duplicatePct.toFixed(1)}%).`
      : "No duplicate rows detected.",
    severity: sev(duplicatePct, 1, 10),
  });
  issues.push({
    label: "Type inconsistencies",
    detail: inconsistentCells
      ? `${inconsistentCells.toLocaleString()} cell(s) don't match their column type.`
      : "All values match their detected column types.",
    severity: sev(inconsistentPct, 1, 5),
  });
  issues.push({
    label: "Potential outliers",
    detail: outlierCells
      ? `${outlierCells.toLocaleString()} numeric value(s) fall outside the IQR range.`
      : "No statistical outliers detected.",
    severity: sev(outlierPct, 2, 8),
  });

  return {
    rows,
    cols,
    missingCells,
    missingPct,
    duplicateRows,
    duplicatePct,
    inconsistentCells,
    outlierCells,
    score,
    issues,
  };
}
