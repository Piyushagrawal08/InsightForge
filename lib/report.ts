import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";
import type { AnalysisResult } from "./types";
import { AUTHOR, APP, DIGITAL_HEROES } from "./config";
import { fmtFull, fmtPct } from "./format";

const MARGIN = 40;
const BRAND: [number, number, number] = [79, 70, 229];

export async function exportReport(
  result: AnalysisResult,
  chartsEl: HTMLElement | null
): Promise<void> {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const contentW = pageW - MARGIN * 2;
  let y = MARGIN;

  const ensureSpace = (need: number) => {
    if (y + need > pageH - MARGIN) {
      doc.addPage();
      y = MARGIN;
    }
  };

  const heading = (text: string) => {
    ensureSpace(34);
    doc.setFillColor(...BRAND);
    doc.rect(MARGIN, y, 4, 16, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.setTextColor(20, 20, 30);
    doc.text(text, MARGIN + 12, y + 13);
    y += 28;
  };

  const para = (text: string, size = 10, color: [number, number, number] = [60, 60, 70]) => {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(size);
    doc.setTextColor(...color);
    const lines = doc.splitTextToSize(text, contentW) as string[];
    for (const line of lines) {
      ensureSpace(size + 4);
      doc.text(line, MARGIN, y);
      y += size + 4;
    }
  };

  const bullet = (text: string) => {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(60, 60, 70);
    const lines = doc.splitTextToSize(text, contentW - 14) as string[];
    lines.forEach((line, i) => {
      ensureSpace(14);
      if (i === 0) {
        doc.setFillColor(...BRAND);
        doc.circle(MARGIN + 3, y - 3, 1.8, "F");
      }
      doc.text(line, MARGIN + 14, y);
      y += 14;
    });
  };

  // ---------- Title ----------
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.setTextColor(20, 20, 30);
  doc.text(`${APP.name} — Analysis Report`, MARGIN, y + 8);
  y += 30;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(110, 110, 120);
  doc.text(
    `File: ${result.dataset.fileName}  •  ${result.dataset.rowCount.toLocaleString()} rows × ${result.dataset.colCount} columns  •  Generated ${new Date().toLocaleString()}`,
    MARGIN,
    y
  );
  y += 22;

  // ---------- Data Quality ----------
  heading("1. Data Quality Summary");
  para(`Overall data quality score: ${result.quality.score}/100`, 12, BRAND);
  result.quality.issues.forEach((i) => bullet(`${i.label}: ${i.detail}`));
  y += 8;

  // ---------- KPI ----------
  heading("2. KPI Summary");
  if (result.kpi.primaryMetric) {
    para(
      `Primary metric: ${result.kpi.primaryMetric}${
        result.kpi.primaryDimension ? `  •  Primary dimension: ${result.kpi.primaryDimension}` : ""
      }`
    );
  }
  result.kpi.kpis.slice(0, 8).forEach((k) =>
    bullet(
      `${k.column} — Sum ${fmtFull(k.sum)}, Avg ${fmtFull(k.mean)}, Median ${fmtFull(
        k.median
      )}, Min ${fmtFull(k.min)}, Max ${fmtFull(k.max)}, Growth ${fmtPct(k.growthPct)}`
    )
  );
  if (result.kpi.topCategories.length) {
    y += 4;
    para("Top categories:", 10, [30, 30, 40]);
    result.kpi.topCategories.slice(0, 5).forEach((c) =>
      bullet(`${c.label}: ${fmtFull(c.value)} (${c.pct.toFixed(1)}%)`)
    );
  }
  y += 8;

  // ---------- Charts ----------
  heading("3. Charts");
  if (chartsEl) {
    try {
      const canvas = await html2canvas(chartsEl, {
        scale: 2,
        backgroundColor: "#ffffff",
        logging: false,
        useCORS: true,
      });
      const imgW = contentW;
      const imgH = (canvas.height / canvas.width) * imgW;
      const img = canvas.toDataURL("image/png");
      // Split tall image across pages if needed.
      ensureSpace(Math.min(imgH, pageH - MARGIN * 2));
      if (imgH <= pageH - MARGIN - y) {
        doc.addImage(img, "PNG", MARGIN, y, imgW, imgH);
        y += imgH + 10;
      } else {
        doc.addPage();
        y = MARGIN;
        const fitH = Math.min(imgH, pageH - MARGIN * 2);
        const fitW = (canvas.width / canvas.height) * fitH;
        doc.addImage(img, "PNG", MARGIN, y, fitW, fitH);
        y += fitH + 10;
      }
    } catch {
      para("(Charts could not be captured into the PDF.)");
    }
  } else {
    para("(No charts available for this dataset.)");
  }

  // ---------- Insights ----------
  heading("4. Business Insights");
  result.insights.forEach((i) => {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(30, 30, 40);
    ensureSpace(14);
    doc.text(i.title, MARGIN, y);
    y += 14;
    para(i.body);
    y += 4;
  });

  // ---------- Root Cause ----------
  heading("5. Root Cause Findings");
  if (result.rca.available) {
    para(result.rca.narrative);
    y += 4;
    para("Top contributors to the change:", 10, [30, 30, 40]);
    result.rca.contributors.forEach((c) =>
      bullet(
        `${c.label}: ${fmtFull(c.prev)} → ${fmtFull(c.curr)} (Δ ${fmtFull(
          c.delta
        )}, ${c.contributionPct.toFixed(0)}% of change)`
      )
    );
  } else {
    para(result.rca.reason ?? "Root cause analysis not available for this dataset.");
  }
  y += 8;

  // ---------- Formulas ----------
  heading("6. Recommended Excel Formulas");
  result.formulas.forEach((f) => {
    bullet(`${f.name} — ${f.purpose}`);
    doc.setFont("courier", "normal");
    doc.setFontSize(9);
    doc.setTextColor(40, 40, 60);
    const lines = doc.splitTextToSize(f.formula, contentW - 14) as string[];
    lines.forEach((line) => {
      ensureSpace(12);
      doc.text(line, MARGIN + 14, y);
      y += 12;
    });
    y += 4;
  });

  // ---------- Footer on every page ----------
  const pages = doc.getNumberOfPages();
  for (let p = 1; p <= pages; p++) {
    doc.setPage(p);
    doc.setDrawColor(220, 220, 225);
    doc.line(MARGIN, pageH - 28, pageW - MARGIN, pageH - 28);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(130, 130, 140);
    doc.text(
      `${APP.name} • Built by ${AUTHOR.name} (${AUTHOR.email}) • ${DIGITAL_HEROES.label} — ${DIGITAL_HEROES.url}`,
      MARGIN,
      pageH - 16
    );
    doc.text(`Page ${p} / ${pages}`, pageW - MARGIN - 50, pageH - 16);
  }

  doc.save(`InsightForge-Report-${result.dataset.fileName.replace(/\.[^.]+$/, "")}.pdf`);
}
