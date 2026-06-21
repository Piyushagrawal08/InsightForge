// Pure canvas rendering for Open Graph / social images.
// Given a settings object + canvas, draws a 1200x630-style preview card.

export type BgType = "solid" | "gradient";
export type Align = "left" | "center";

export type OgSettings = {
  width: number;
  height: number;

  bgType: BgType;
  bgColor1: string;
  bgColor2: string;
  gradientAngle: number; // degrees

  eyebrow: string; // small label above title (e.g. "BLOG", category)
  title: string;
  subtitle: string;
  footer: string; // bottom line, e.g. website / handle

  textColor: string;
  accentColor: string;
  align: Align;

  fontFamily: string; // must be a loaded family name
  titleScale: number; // 0.6 - 1.4 multiplier on the auto-fit size

  showAccentBar: boolean;
  showGlow: boolean;
};

const FONT_WEIGHTS = ["400", "600", "700", "800"];

/** Ensure the chosen font family (all weights we use) is loaded before drawing. */
export async function ensureFonts(family: string): Promise<void> {
  if (typeof document === "undefined" || !document.fonts) return;
  try {
    await Promise.all(
      FONT_WEIGHTS.map((w) => document.fonts.load(`${w} 64px "${family}"`))
    );
    await document.fonts.ready;
  } catch {
    // Non-fatal: canvas will fall back to a system font.
  }
}

function gradientFromAngle(
  ctx: CanvasRenderingContext2D,
  angleDeg: number,
  w: number,
  h: number,
  c1: string,
  c2: string
): CanvasGradient {
  const angle = (angleDeg % 360) * (Math.PI / 180);
  const x = Math.cos(angle);
  const y = Math.sin(angle);
  // Project the gradient line across the box.
  const cx = w / 2;
  const cy = h / 2;
  const half = (Math.abs(x) * w + Math.abs(y) * h) / 2;
  const g = ctx.createLinearGradient(
    cx - x * half,
    cy - y * half,
    cx + x * half,
    cy + y * half
  );
  g.addColorStop(0, c1);
  g.addColorStop(1, c2);
  return g;
}

/** Word-wrap text to fit a max width at a given font; returns the lines. */
function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = words[0];
  for (let i = 1; i < words.length; i++) {
    const test = current + " " + words[i];
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      lines.push(current);
      current = words[i];
    }
  }
  lines.push(current);
  return lines;
}

export function drawOg(
  ctx: CanvasRenderingContext2D,
  s: OgSettings,
  logo: HTMLImageElement | null
): void {
  const { width: W, height: H } = s;
  ctx.clearRect(0, 0, W, H);

  // ---- Background ----
  if (s.bgType === "gradient") {
    ctx.fillStyle = gradientFromAngle(
      ctx,
      s.gradientAngle,
      W,
      H,
      s.bgColor1,
      s.bgColor2
    );
  } else {
    ctx.fillStyle = s.bgColor1;
  }
  ctx.fillRect(0, 0, W, H);

  // ---- Optional soft glow accent (top-right) ----
  if (s.showGlow) {
    const r = Math.max(W, H) * 0.5;
    const glow = ctx.createRadialGradient(W * 0.85, H * 0.15, 0, W * 0.85, H * 0.15, r);
    glow.addColorStop(0, hexWithAlpha(s.accentColor, 0.35));
    glow.addColorStop(1, hexWithAlpha(s.accentColor, 0));
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);
  }

  const pad = Math.round(W * 0.075);
  const contentW = W - pad * 2;
  const centered = s.align === "center";
  const anchorX = centered ? W / 2 : pad;
  ctx.textAlign = centered ? "center" : "left";
  ctx.textBaseline = "top";

  // ---- Accent bar ----
  let topCursor = pad;
  if (s.showAccentBar && !centered) {
    ctx.fillStyle = s.accentColor;
    ctx.fillRect(pad, pad, Math.round(W * 0.06), 8);
    topCursor = pad + 26;
  }

  // ---- Logo (top) ----
  if (logo) {
    const logoH = Math.round(H * 0.11);
    const ratio = logo.width / logo.height || 1;
    const logoW = Math.round(logoH * ratio);
    const lx = centered ? (W - logoW) / 2 : pad;
    ctx.drawImage(logo, lx, topCursor, logoW, logoH);
    topCursor += logoH + Math.round(H * 0.04);
  }

  // ---- Eyebrow ----
  if (s.eyebrow.trim()) {
    const eSize = Math.round(H * 0.038);
    ctx.font = `700 ${eSize}px "${s.fontFamily}", system-ui, sans-serif`;
    ctx.fillStyle = s.accentColor;
    const label = s.eyebrow.toUpperCase();
    ctx.save();
    ctx.globalAlpha = 1;
    drawTracked(ctx, label, anchorX, topCursor, eSize * 0.12, centered);
    ctx.restore();
    topCursor += eSize + Math.round(H * 0.03);
  }

  // ---- Title (auto-fit) ----
  const footerH = s.footer.trim() ? Math.round(H * 0.09) : 0;
  const available = H - pad - footerH - topCursor;

  // Auto-fit: shrink until title + subtitle fit the available height.
  let titleSize = Math.round(H * 0.13 * s.titleScale);
  const minSize = Math.round(H * 0.05);
  let titleLines: string[] = [];
  let subLines: string[] = [];
  let lineH = 0;
  let subSize = 0;
  let subLineH = 0;

  for (;;) {
    ctx.font = `800 ${titleSize}px "${s.fontFamily}", system-ui, sans-serif`;
    titleLines = wrapLines(ctx, s.title || " ", contentW);
    lineH = Math.round(titleSize * 1.12);

    subSize = Math.round(titleSize * 0.5);
    subLineH = Math.round(subSize * 1.25);
    ctx.font = `600 ${subSize}px "${s.fontFamily}", system-ui, sans-serif`;
    subLines = s.subtitle.trim() ? wrapLines(ctx, s.subtitle, contentW) : [];

    const blockH =
      titleLines.length * lineH +
      (subLines.length ? Math.round(H * 0.03) + subLines.length * subLineH : 0);

    if (blockH <= available || titleSize <= minSize) break;
    titleSize -= 4;
  }

  const blockH =
    titleLines.length * lineH +
    (subLines.length ? Math.round(H * 0.03) + subLines.length * subLineH : 0);
  let y = topCursor + Math.max(0, (available - blockH) / 2);

  // Title
  ctx.font = `800 ${titleSize}px "${s.fontFamily}", system-ui, sans-serif`;
  ctx.fillStyle = s.textColor;
  for (const line of titleLines) {
    ctx.fillText(line, anchorX, y);
    y += lineH;
  }

  // Subtitle
  if (subLines.length) {
    y += Math.round(H * 0.03);
    ctx.font = `600 ${subSize}px "${s.fontFamily}", system-ui, sans-serif`;
    ctx.fillStyle = hexWithAlpha(s.textColor, 0.82);
    for (const line of subLines) {
      ctx.fillText(line, anchorX, y);
      y += subLineH;
    }
  }

  // ---- Footer ----
  if (s.footer.trim()) {
    const fSize = Math.round(H * 0.04);
    ctx.font = `600 ${fSize}px "${s.fontFamily}", system-ui, sans-serif`;
    ctx.fillStyle = hexWithAlpha(s.textColor, 0.85);
    ctx.textBaseline = "alphabetic";
    const fy = H - pad;
    if (!centered) {
      ctx.fillStyle = s.accentColor;
      ctx.beginPath();
      ctx.arc(pad + 7, fy - fSize * 0.32, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = hexWithAlpha(s.textColor, 0.85);
      ctx.fillText(s.footer, pad + 26, fy);
    } else {
      ctx.fillText(s.footer, W / 2, fy);
    }
  }
}

/** Draw text with manual letter-spacing (for the eyebrow label). */
function drawTracked(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  tracking: number,
  centered: boolean
) {
  if (!centered) {
    let cx = x;
    const prev = ctx.textAlign;
    ctx.textAlign = "left";
    for (const ch of text) {
      ctx.fillText(ch, cx, y);
      cx += ctx.measureText(ch).width + tracking;
    }
    ctx.textAlign = prev;
    return;
  }
  // Centered: measure total width including tracking, then draw left-aligned.
  const widths = [...text].map((ch) => ctx.measureText(ch).width);
  const total =
    widths.reduce((a, b) => a + b, 0) + tracking * (text.length - 1);
  let cx = x - total / 2;
  const prev = ctx.textAlign;
  ctx.textAlign = "left";
  [...text].forEach((ch, i) => {
    ctx.fillText(ch, cx, y);
    cx += widths[i] + tracking;
  });
  ctx.textAlign = prev;
}

/** Accepts #rgb / #rrggbb and returns rgba() with the given alpha. */
export function hexWithAlpha(hex: string, alpha: number): string {
  let h = hex.replace("#", "").trim();
  if (h.length === 3) {
    h = h
      .split("")
      .map((c) => c + c)
      .join("");
  }
  if (h.length !== 6) return hex;
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
