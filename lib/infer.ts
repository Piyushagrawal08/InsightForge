import type { Column, ColumnType, Dataset, NumericStats } from "./types";
import type { RawTable } from "./parse";

const BOOL_TRUE = new Set(["true", "yes", "y"]);
const BOOL_FALSE = new Set(["false", "no", "n"]);
const TYPE_THRESHOLD = 0.8; // share of non-missing cells that must match a type

/** Parse a numeric value, tolerating currency symbols, commas, %, spaces. */
export function parseNumber(s: string): number | null {
  const cleaned = s.replace(/[$₹€£,\s]/g, "").replace(/%$/, "");
  if (cleaned === "" || cleaned === "-" || cleaned === ".") return null;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
}

function isBool(s: string): boolean {
  const t = s.toLowerCase();
  return BOOL_TRUE.has(t) || BOOL_FALSE.has(t);
}

/** Only treat as date when it has date-like separators/words (not a bare number). */
function parseDate(s: string): Date | null {
  if (/^-?\d+(\.\d+)?$/.test(s.trim())) return null; // bare number, not a date
  if (!/[-/:]|\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)/i.test(s))
    return null;
  const t = Date.parse(s);
  return Number.isNaN(t) ? null : new Date(t);
}

function quantile(sorted: number[], q: number): number {
  if (sorted.length === 0) return 0;
  const pos = (sorted.length - 1) * q;
  const base = Math.floor(pos);
  const rest = pos - base;
  if (sorted[base + 1] !== undefined) {
    return sorted[base] + rest * (sorted[base + 1] - sorted[base]);
  }
  return sorted[base];
}

function computeNumericStats(values: (number | null)[]): NumericStats {
  const nums = values.filter((v): v is number => v !== null);
  const sorted = [...nums].sort((a, b) => a - b);
  const count = nums.length;
  const sum = nums.reduce((a, b) => a + b, 0);
  const mean = count ? sum / count : 0;
  const median = quantile(sorted, 0.5);
  const min = sorted[0] ?? 0;
  const max = sorted[sorted.length - 1] ?? 0;
  const q1 = quantile(sorted, 0.25);
  const q3 = quantile(sorted, 0.75);
  const iqr = q3 - q1;
  const lo = q1 - 1.5 * iqr;
  const hi = q3 + 1.5 * iqr;
  const outliers = iqr > 0 ? nums.filter((v) => v < lo || v > hi).length : 0;

  const firstIdx = values.findIndex((v) => v !== null);
  let lastIdx = -1;
  for (let i = values.length - 1; i >= 0; i--) {
    if (values[i] !== null) {
      lastIdx = i;
      break;
    }
  }
  const first = firstIdx >= 0 ? (values[firstIdx] as number) : 0;
  const last = lastIdx >= 0 ? (values[lastIdx] as number) : 0;
  const growthPct = first !== 0 ? ((last - first) / Math.abs(first)) * 100 : null;

  return { count, sum, mean, median, min, max, q1, q3, iqr, outliers, first, last, growthPct };
}

function classify(rawCol: (string | null)[]): ColumnType {
  const present = rawCol.filter((v): v is string => v !== null);
  if (present.length === 0) return "string";

  let nums = 0;
  let dates = 0;
  let bools = 0;
  for (const v of present) {
    if (isBool(v)) bools++;
    if (parseNumber(v) !== null) nums++;
    else if (parseDate(v)) dates++;
  }
  const n = present.length;
  if (bools / n >= TYPE_THRESHOLD) return "boolean";
  if (nums / n >= TYPE_THRESHOLD) return "number";
  if (dates / n >= TYPE_THRESHOLD) return "date";
  return "string";
}

/** Build a fully typed Dataset (columns + stats) from a raw parsed table. */
export function buildDataset(raw: RawTable): Dataset {
  const colCount = raw.headers.length;
  const columns: Column[] = [];

  for (let c = 0; c < colCount; c++) {
    const rawCol = raw.rows.map((r) => r[c] ?? null);
    const type = classify(rawCol);

    let missing = 0;
    let inconsistent = 0;
    const distinctSet = new Set<string>();
    const values = rawCol.map((cell) => {
      if (cell === null) {
        missing++;
        return null;
      }
      distinctSet.add(cell);
      switch (type) {
        case "number": {
          const n = parseNumber(cell);
          if (n === null) inconsistent++;
          return n;
        }
        case "date": {
          const d = parseDate(cell);
          if (!d) inconsistent++;
          return d;
        }
        case "boolean": {
          if (!isBool(cell)) {
            inconsistent++;
            return null;
          }
          return BOOL_TRUE.has(cell.toLowerCase());
        }
        default:
          return cell;
      }
    });

    const column: Column = {
      name: raw.headers[c],
      index: c,
      type,
      values,
      missing,
      inconsistent,
      distinct: distinctSet.size,
    };

    if (type === "number") {
      column.numericStats = computeNumericStats(values as (number | null)[]);
    }

    columns.push(column);
  }

  return {
    fileName: raw.fileName,
    rowCount: raw.rows.length,
    colCount,
    columns,
    rows: raw.rows,
  };
}
