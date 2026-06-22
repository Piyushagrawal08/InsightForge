import type { Column, Dataset, FormulaSuggestion } from "./types";
import { colLetter, pickDimension, pickMetric } from "./select";

function firstValue(col: Column): string {
  const v = col.values.find((x) => x !== null);
  return v === undefined || v === null ? "Value" : String(v);
}

export function suggestFormulas(ds: Dataset): FormulaSuggestion[] {
  const last = ds.rowCount + 1; // header on row 1, data rows 2..last
  const metric = pickMetric(ds);
  const dimension = pickDimension(ds);
  const keyCol = ds.columns.find((c) => c.type === "string") ?? ds.columns[0];

  const out: FormulaSuggestion[] = [];

  const mL = metric ? colLetter(metric.index) : "B";
  const mRange = `${mL}2:${mL}${last}`;
  const dL = dimension ? colLetter(dimension.index) : "A";
  const dRange = `${dL}2:${dL}${last}`;
  const kL = keyCol ? colLetter(keyCol.index) : "A";
  const kRange = `${kL}2:${kL}${last}`;

  const crit = dimension ? firstValue(dimension) : "Category";
  const lookupVal = keyCol ? firstValue(keyCol) : "Key";

  if (metric) {
    out.push({
      name: "SUM",
      purpose: `Total of ${metric.name}`,
      formula: `=SUM(${mRange})`,
    });
  }
  if (metric && dimension) {
    out.push({
      name: "SUMIFS",
      purpose: `Total ${metric.name} where ${dimension.name} = "${crit}"`,
      formula: `=SUMIFS(${mRange}, ${dRange}, "${crit}")`,
    });
    out.push({
      name: "AVERAGEIFS",
      purpose: `Average ${metric.name} for "${crit}"`,
      formula: `=AVERAGEIFS(${mRange}, ${dRange}, "${crit}")`,
    });
  }
  if (dimension) {
    out.push({
      name: "COUNTIFS",
      purpose: `Count rows where ${dimension.name} = "${crit}"`,
      formula: `=COUNTIFS(${dRange}, "${crit}")`,
    });
    out.push({
      name: "UNIQUE",
      purpose: `List of distinct ${dimension.name} values`,
      formula: `=UNIQUE(${dRange})`,
    });
  }
  if (metric && keyCol) {
    const tableStart = Math.min(keyCol.index, metric.index);
    const tableEnd = Math.max(keyCol.index, metric.index);
    const tableRange = `${colLetter(tableStart)}2:${colLetter(tableEnd)}${last}`;
    const colIndex = metric.index - tableStart + 1;
    out.push({
      name: "VLOOKUP",
      purpose: `Find ${metric.name} for a given ${keyCol.name}`,
      formula: `=VLOOKUP("${lookupVal}", ${tableRange}, ${colIndex}, FALSE)`,
    });
    out.push({
      name: "XLOOKUP",
      purpose: `Modern lookup of ${metric.name} by ${keyCol.name}`,
      formula: `=XLOOKUP("${lookupVal}", ${kRange}, ${mRange})`,
    });
    out.push({
      name: "INDEX + MATCH",
      purpose: `Flexible lookup of ${metric.name} by ${keyCol.name}`,
      formula: `=INDEX(${mRange}, MATCH("${lookupVal}", ${kRange}, 0))`,
    });
    out.push({
      name: "IFERROR",
      purpose: "Return a friendly message when a lookup fails",
      formula: `=IFERROR(XLOOKUP("${lookupVal}", ${kRange}, ${mRange}), "Not found")`,
    });
  }
  if (metric) {
    const avgCell = `AVERAGE(${mRange})`;
    out.push({
      name: "IF",
      purpose: `Flag ${metric.name} as High / Low vs. the average`,
      formula: `=IF(${mL}2>${avgCell}, "High", "Low")`,
    });
  }

  if (out.length === 0) {
    out.push({
      name: "UNIQUE",
      purpose: "List distinct values in column A",
      formula: `=UNIQUE(A2:A${last})`,
    });
  }

  return out;
}
