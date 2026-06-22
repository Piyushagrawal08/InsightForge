# InsightForge — Data Analyst Copilot

A **100% browser-based** Data Analyst Copilot. Drop a **CSV or Excel** file and
instantly get data-quality analysis, KPIs, charts, business insights, root-cause
analysis, and ready-to-copy Excel formulas — then export it all as a PDF report.

No backend. No AI APIs. No sign-up. Your data never leaves your browser.

Built for the **Digital Heroes — Custom Software Developer Trial**.

🔗 **Live demo:** _add your Vercel URL here_
📦 **Repo:** https://github.com/Piyushagrawal08/InsightForge

---

## Features

| Module | What it does |
|---|---|
| 🩺 **Data Quality** | Rows, columns, missing values, duplicate rows, type inconsistencies, IQR-based outliers, and a 0–100 quality score |
| 📈 **KPI Generator** | Auto-detects numeric columns → Sum, Average, Median, Min, Max, Growth %, plus Top Categories & Top Performers |
| 📊 **Chart Generator** | Auto bar / line / pie charts from the detected metric, category and date columns |
| 🧠 **Insight Engine** | Rule-based, analyst-style insights (largest contributor, fastest-growing segment, trends, anomalies) |
| 🔍 **Root Cause Analysis** | Variance decomposition — attributes a metric's change to the categories driving it |
| 🔣 **Excel Formula Assistant** | Generates SUMIFS, COUNTIFS, AVERAGEIFS, VLOOKUP, XLOOKUP, INDEX/MATCH, IF, IFERROR, UNIQUE with your real column ranges |
| 📄 **PDF Report** | One-click export of quality + KPIs + charts + insights + root cause + formulas |

Plus: modern SaaS UI, responsive layout, light/dark mode, drag-and-drop upload.

## How it works

```
File (CSV/XLSX) → SheetJS parse → type inference → analysis engines → dashboard → PDF
```

All analysis is **deterministic and rule-based** (no AI), implemented as pure
functions in `lib/` so the output is predictable and verifiable.

## Tech stack

- **Next.js 14** (App Router) + **TypeScript** + **Tailwind CSS**
- **SheetJS (xlsx)** — CSV / Excel parsing
- **Recharts** — charts
- **jsPDF** + **html2canvas** — PDF export
- Deploys on **Vercel** free Hobby tier

## Project structure

```
app/          # Next.js pages, layout, global styles
components/    # UI: dropzone, theme toggle, footer, dashboard panels
lib/           # engines: parse, infer, quality, kpi, charts, insights, rca, formulas, report
public/        # sample-data.csv
test/          # smoke test for the analysis engines
```

## Run locally

```bash
npm install
npm run dev      # http://localhost:3000
```

## Build / verify

```bash
npm run build
npx tsx test/smoke.ts   # runs every engine against the sample dataset
```

## Deploy on Vercel

1. Push to a public GitHub repo.
2. Import the repo at [vercel.com](https://vercel.com) — it auto-detects Next.js.
3. Deploy (free Hobby plan, no configuration needed).

## Author

**Piyush Agrawal** · piyushagrawal0804@gmail.com

[Built for Digital Heroes](https://digitalheroesco.com)
