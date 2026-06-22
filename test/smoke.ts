import * as fs from "fs";
import * as XLSX from "xlsx";
import { buildDataset } from "../lib/infer";
import { analyzeDataset } from "../lib/analyze";
import type { RawTable } from "../lib/parse";

function readCsvAsRaw(path: string): RawTable {
  const buf = fs.readFileSync(path);
  const wb = XLSX.read(buf, { type: "buffer", cellDates: true });
  const sheet = wb.Sheets[wb.SheetNames[0]];
  const matrix = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
    header: 1,
    raw: false,
    defval: null,
    blankrows: false,
  });
  const headers = matrix[0].map((h, i) =>
    h == null || String(h).trim() === "" ? `Column ${i + 1}` : String(h).trim()
  );
  const rows = matrix.slice(1).map((r) =>
    headers.map((_, i) => {
      const c = r[i];
      if (c == null) return null;
      const s = String(c).trim();
      return s === "" ? null : s;
    })
  );
  return { fileName: path, headers, rows };
}

const raw = readCsvAsRaw("public/sample-data.csv");
const ds = buildDataset(raw);
const res = analyzeDataset(ds);

console.log("=== DATASET ===");
console.log("rows:", ds.rowCount, "cols:", ds.colCount);
console.log("column types:", ds.columns.map((c) => `${c.name}:${c.type}`).join(", "));

console.log("\n=== QUALITY ===");
console.log("score:", res.quality.score);
console.log("missing:", res.quality.missingCells, "duplicates:", res.quality.duplicateRows, "outliers:", res.quality.outlierCells);

console.log("\n=== KPI ===");
console.log("primary metric:", res.kpi.primaryMetric, "| dimension:", res.kpi.primaryDimension);
console.log("KPIs:", res.kpi.kpis.map((k) => `${k.column}(sum=${k.sum})`).join(", "));
console.log("top categories:", res.kpi.topCategories.map((c) => `${c.label}=${c.value}`).join(", "));

console.log("\n=== CHARTS ===");
console.log(res.charts.map((c) => `${c.kind}: ${c.title} (${c.data.length} pts)`).join("\n"));

console.log("\n=== INSIGHTS ===");
res.insights.forEach((i) => console.log(`- ${i.title}: ${i.body.slice(0, 90)}...`));

console.log("\n=== RCA ===");
console.log("available:", res.rca.available);
console.log(res.rca.narrative);
console.log("contributors:", res.rca.contributors.map((c) => `${c.label}(${c.contributionPct.toFixed(0)}%)`).join(", "));

console.log("\n=== FORMULAS ===");
res.formulas.forEach((f) => console.log(`- ${f.name}: ${f.formula}`));

console.log("\nALL ENGINES RAN OK ✔");
