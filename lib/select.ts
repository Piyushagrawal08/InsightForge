import type { Column, Dataset } from "./types";

// Helpers to auto-select the most meaningful metric / dimension / date columns.

const METRIC_HINTS =
  /(revenue|sales|amount|total|profit|price|cost|spend|qty|quantity|units|value|income|gmv|count)/i;
const DIM_HINTS =
  /(category|region|product|segment|type|channel|country|state|city|name|department|team|brand|store|customer|month|quarter|year|date)/i;

export function numericColumns(ds: Dataset): Column[] {
  return ds.columns.filter((c) => c.type === "number");
}
export function categoricalColumns(ds: Dataset): Column[] {
  return ds.columns.filter(
    (c) =>
      (c.type === "string" || c.type === "boolean") &&
      c.distinct > 1 &&
      c.distinct <= Math.max(50, ds.rowCount * 0.6)
  );
}
export function dateColumns(ds: Dataset): Column[] {
  return ds.columns.filter((c) => c.type === "date");
}

/** Looks like an identifier column (sequential / all-unique integers). */
function looksLikeId(c: Column): boolean {
  if (c.type !== "number") return false;
  if (/\bid\b|code|number|no\.?$/i.test(c.name)) return true;
  return c.distinct === c.values.filter((v) => v !== null).length && c.distinct > 1;
}

export function pickMetric(ds: Dataset): Column | null {
  const nums = numericColumns(ds).filter((c) => c.numericStats);
  if (nums.length === 0) return null;
  const named = nums.find((c) => METRIC_HINTS.test(c.name) && !looksLikeId(c));
  if (named) return named;
  const nonId = nums.filter((c) => !looksLikeId(c));
  const pool = nonId.length ? nonId : nums;
  // Prefer the column with the largest spread (max-min) → most "measure-like".
  return [...pool].sort(
    (a, b) =>
      (b.numericStats!.max - b.numericStats!.min) -
      (a.numericStats!.max - a.numericStats!.min)
  )[0];
}

export function pickDimension(ds: Dataset): Column | null {
  const cats = categoricalColumns(ds);
  if (cats.length === 0) return null;
  const named = cats.find((c) => DIM_HINTS.test(c.name));
  if (named) return named;
  // Otherwise the categorical with the fewest (but >1) distinct values.
  return [...cats].sort((a, b) => a.distinct - b.distinct)[0];
}

export function pickDateColumn(ds: Dataset): Column | null {
  const dates = dateColumns(ds);
  return dates[0] ?? null;
}

/** Convert a 0-based column index to an Excel column letter (A, B, …, AA). */
export function colLetter(index: number): string {
  let n = index;
  let s = "";
  do {
    s = String.fromCharCode(65 + (n % 26)) + s;
    n = Math.floor(n / 26) - 1;
  } while (n >= 0);
  return s;
}
