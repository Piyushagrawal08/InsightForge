import * as XLSX from "xlsx";

export interface RawTable {
  fileName: string;
  headers: string[];
  rows: (string | null)[][];
}

/** Read a CSV or XLSX file into a raw header + string-rows table using SheetJS. */
export async function parseFile(file: File): Promise<RawTable> {
  const buf = await file.arrayBuffer();
  const wb = XLSX.read(buf, { type: "array", cellDates: true });
  const sheetName = wb.SheetNames[0];
  if (!sheetName) throw new Error("The file has no sheets.");
  const sheet = wb.Sheets[sheetName];

  // header:1 → array of arrays. raw:false → formatted strings (dates rendered).
  const matrix = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
    header: 1,
    raw: false,
    defval: null,
    blankrows: false,
  });

  if (matrix.length === 0) throw new Error("The file appears to be empty.");

  const rawHeaders = matrix[0].map((h, i) =>
    h === null || h === undefined || String(h).trim() === ""
      ? `Column ${i + 1}`
      : String(h).trim()
  );

  const bodyRows = matrix.slice(1);
  const colCount = rawHeaders.length;

  const rows: (string | null)[][] = bodyRows
    .map((r) => {
      const row: (string | null)[] = [];
      for (let i = 0; i < colCount; i++) {
        const cell = r[i];
        if (cell === null || cell === undefined) {
          row.push(null);
        } else {
          const s = String(cell).trim();
          row.push(s === "" ? null : s);
        }
      }
      return row;
    })
    // drop fully-empty rows
    .filter((row) => row.some((c) => c !== null));

  if (rows.length === 0) throw new Error("No data rows found in the file.");

  return { fileName: file.name, headers: rawHeaders, rows };
}
