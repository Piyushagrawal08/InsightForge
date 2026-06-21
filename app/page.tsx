"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { drawOg, ensureFonts, type OgSettings } from "@/lib/render";
import { PRESETS, SIZES, FONTS } from "@/lib/templates";
import { AUTHOR, DIGITAL_HEROES, APP } from "@/lib/config";

const DEFAULTS: OgSettings = {
  width: 1200,
  height: 630,
  bgType: "gradient",
  bgColor1: "#4f46e5",
  bgColor2: "#0ea5e9",
  gradientAngle: 135,
  eyebrow: "Blog",
  title: "5 Shopify Mistakes Killing Your Sales",
  subtitle: "And the quick fixes that recover lost revenue this week.",
  footer: "digitalheroesco.com",
  textColor: "#ffffff",
  accentColor: "#c7d2fe",
  align: "left",
  fontFamily: "Poppins",
  titleScale: 1,
  showAccentBar: true,
  showGlow: true,
};

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export default function Page() {
  const [s, setS] = useState<OgSettings>(DEFAULTS);
  const [logo, setLogo] = useState<HTMLImageElement | null>(null);
  const [pageUrl, setPageUrl] = useState("https://yourdomain.com/article");
  const [imageUrl, setImageUrl] = useState("https://yourdomain.com/og-image.png");
  const [description, setDescription] = useState(
    "And the quick fixes that recover lost revenue this week."
  );
  const [copied, setCopied] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);

  const set = useCallback(<K extends keyof OgSettings>(key: K, value: OgSettings[K]) => {
    setS((prev) => ({ ...prev, [key]: value }));
  }, []);

  // Redraw whenever settings or logo change.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      await ensureFonts(s.fontFamily);
      if (cancelled) return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      canvas.width = s.width;
      canvas.height = s.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      drawOg(ctx, s, logo);
    })();
    return () => {
      cancelled = true;
    };
  }, [s, logo]);

  const onLogo = (file: File | null) => {
    if (!file) {
      setLogo(null);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => setLogo(img);
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  };

  const download = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "og-image.png";
      a.click();
      URL.revokeObjectURL(url);
    }, "image/png");
  };

  const metaTags = useMemo(() => {
    const t = escapeHtml(s.title);
    const d = escapeHtml(description);
    const u = escapeHtml(pageUrl);
    const img = escapeHtml(imageUrl);
    return `<!-- Primary Meta Tags -->
<title>${t}</title>
<meta name="title" content="${t}" />
<meta name="description" content="${d}" />

<!-- Open Graph / Facebook / LinkedIn -->
<meta property="og:type" content="website" />
<meta property="og:url" content="${u}" />
<meta property="og:title" content="${t}" />
<meta property="og:description" content="${d}" />
<meta property="og:image" content="${img}" />

<!-- X / Twitter -->
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:url" content="${u}" />
<meta name="twitter:title" content="${t}" />
<meta name="twitter:description" content="${d}" />
<meta name="twitter:image" content="${img}" />`;
  }, [s.title, description, pageUrl, imageUrl]);

  const copyMeta = async () => {
    try {
      await navigator.clipboard.writeText(metaTags);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const applyPreset = (patch: Partial<OgSettings>) => {
    setS((prev) => ({ ...prev, ...patch }));
  };

  return (
    <main className="min-h-screen">
      {/* Header */}
      <header className="border-b border-edge/70 bg-panel/40">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4">
          <div>
            <h1 className="text-xl font-extrabold tracking-tight">
              {APP.name}
            </h1>
            <p className="text-sm text-white/60">{APP.tagline}</p>
          </div>
          <a
            href={DIGITAL_HEROES.url}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg bg-[#6d8bff] px-4 py-2 text-sm font-semibold text-[#0b1020] transition hover:bg-[#8aa2ff]"
          >
            {DIGITAL_HEROES.label}
          </a>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-5 py-6 lg:grid-cols-[380px_1fr]">
        {/* Controls */}
        <section className="space-y-5">
          {/* Presets */}
          <Card title="Style presets">
            <div className="flex flex-wrap gap-2">
              {PRESETS.map((p) => (
                <button
                  key={p.name}
                  onClick={() => applyPreset(p.patch)}
                  className="rounded-md border border-edge bg-ink px-3 py-1.5 text-xs font-semibold text-white/80 transition hover:border-[#6d8bff] hover:text-white"
                >
                  {p.name}
                </button>
              ))}
            </div>
          </Card>

          {/* Content */}
          <Card title="Content">
            <Field label="Eyebrow / category">
              <input
                className="inp"
                value={s.eyebrow}
                onChange={(e) => set("eyebrow", e.target.value)}
                placeholder="BLOG"
              />
            </Field>
            <Field label="Title">
              <textarea
                className="inp min-h-[72px] resize-y"
                value={s.title}
                onChange={(e) => set("title", e.target.value)}
              />
            </Field>
            <Field label="Subtitle">
              <textarea
                className="inp min-h-[56px] resize-y"
                value={s.subtitle}
                onChange={(e) => set("subtitle", e.target.value)}
              />
            </Field>
            <Field label="Footer (website / handle)">
              <input
                className="inp"
                value={s.footer}
                onChange={(e) => set("footer", e.target.value)}
              />
            </Field>
            <Field label="Logo (optional, PNG with transparency works best)">
              <input
                type="file"
                accept="image/*"
                className="text-xs text-white/70 file:mr-3 file:rounded-md file:border-0 file:bg-edge file:px-3 file:py-1.5 file:text-white"
                onChange={(e) => onLogo(e.target.files?.[0] ?? null)}
              />
              {logo && (
                <button
                  onClick={() => setLogo(null)}
                  className="mt-2 text-xs text-white/50 underline hover:text-white"
                >
                  Remove logo
                </button>
              )}
            </Field>
          </Card>

          {/* Layout */}
          <Card title="Layout & size">
            <Field label="Canvas size">
              <select
                className="inp"
                value={`${s.width}x${s.height}`}
                onChange={(e) => {
                  const found = SIZES.find(
                    (z) => `${z.width}x${z.height}` === e.target.value
                  );
                  if (found) {
                    set("width", found.width);
                    set("height", found.height);
                  }
                }}
              >
                {SIZES.map((z) => (
                  <option key={z.name} value={`${z.width}x${z.height}`}>
                    {z.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Font">
              <select
                className="inp"
                value={s.fontFamily}
                onChange={(e) => set("fontFamily", e.target.value)}
              >
                {FONTS.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Alignment">
              <div className="flex gap-2">
                {(["left", "center"] as const).map((a) => (
                  <button
                    key={a}
                    onClick={() => set("align", a)}
                    className={`flex-1 rounded-md border px-3 py-1.5 text-xs font-semibold capitalize transition ${
                      s.align === a
                        ? "border-[#6d8bff] bg-[#6d8bff]/15 text-white"
                        : "border-edge bg-ink text-white/70"
                    }`}
                  >
                    {a}
                  </button>
                ))}
              </div>
            </Field>
            <Field label={`Title size (${s.titleScale.toFixed(2)}×)`}>
              <input
                type="range"
                min={0.6}
                max={1.4}
                step={0.02}
                value={s.titleScale}
                onChange={(e) => set("titleScale", Number(e.target.value))}
                className="w-full"
              />
            </Field>
            <div className="flex gap-4">
              <Toggle
                label="Accent bar"
                checked={s.showAccentBar}
                onChange={(v) => set("showAccentBar", v)}
              />
              <Toggle
                label="Glow"
                checked={s.showGlow}
                onChange={(v) => set("showGlow", v)}
              />
            </div>
          </Card>

          {/* Colors */}
          <Card title="Colors">
            <Field label="Background type">
              <div className="flex gap-2">
                {(["solid", "gradient"] as const).map((b) => (
                  <button
                    key={b}
                    onClick={() => set("bgType", b)}
                    className={`flex-1 rounded-md border px-3 py-1.5 text-xs font-semibold capitalize transition ${
                      s.bgType === b
                        ? "border-[#6d8bff] bg-[#6d8bff]/15 text-white"
                        : "border-edge bg-ink text-white/70"
                    }`}
                  >
                    {b}
                  </button>
                ))}
              </div>
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <ColorField
                label={s.bgType === "gradient" ? "BG color 1" : "Background"}
                value={s.bgColor1}
                onChange={(v) => set("bgColor1", v)}
              />
              {s.bgType === "gradient" && (
                <ColorField
                  label="BG color 2"
                  value={s.bgColor2}
                  onChange={(v) => set("bgColor2", v)}
                />
              )}
              <ColorField
                label="Text"
                value={s.textColor}
                onChange={(v) => set("textColor", v)}
              />
              <ColorField
                label="Accent"
                value={s.accentColor}
                onChange={(v) => set("accentColor", v)}
              />
            </div>
            {s.bgType === "gradient" && (
              <Field label={`Gradient angle (${s.gradientAngle}°)`}>
                <input
                  type="range"
                  min={0}
                  max={360}
                  step={5}
                  value={s.gradientAngle}
                  onChange={(e) => set("gradientAngle", Number(e.target.value))}
                  className="w-full"
                />
              </Field>
            )}
          </Card>
        </section>

        {/* Preview + output */}
        <section className="space-y-6">
          <Card title="Live preview">
            <div className="overflow-hidden rounded-lg border border-edge bg-[repeating-conic-gradient(#1a2036_0%_25%,#141a2e_0%_50%)] bg-[length:24px_24px] p-3">
              <canvas
                ref={canvasRef}
                className="h-auto w-full rounded-md shadow-2xl"
              />
            </div>
            <div className="mt-4 flex flex-wrap gap-3">
              <button
                onClick={download}
                className="rounded-lg bg-[#6d8bff] px-5 py-2.5 text-sm font-bold text-[#0b1020] transition hover:bg-[#8aa2ff]"
              >
                ⬇ Download PNG
              </button>
              <span className="self-center text-xs text-white/50">
                Exports at full {s.width}×{s.height}px.
              </span>
            </div>
          </Card>

          <Card title="Meta tags — paste into your page's <head>">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label="Page URL">
                <input
                  className="inp"
                  value={pageUrl}
                  onChange={(e) => setPageUrl(e.target.value)}
                />
              </Field>
              <Field label="Hosted image URL (after you upload the PNG)">
                <input
                  className="inp"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                />
              </Field>
            </div>
            <Field label="Description">
              <textarea
                className="inp min-h-[56px] resize-y"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </Field>
            <div className="relative">
              <pre className="max-h-72 overflow-auto rounded-lg border border-edge bg-ink p-4 text-xs leading-relaxed text-white/80">
                {metaTags}
              </pre>
              <button
                onClick={copyMeta}
                className="absolute right-3 top-3 rounded-md bg-edge px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#6d8bff] hover:text-[#0b1020]"
              >
                {copied ? "Copied ✓" : "Copy"}
              </button>
            </div>
            <p className="mt-3 text-xs text-white/50">
              Tip: download the PNG, upload it to your site (or any host), then
              replace the image URL above with its public link.
            </p>
          </Card>
        </section>
      </div>

      {/* Footer with required author details */}
      <footer className="mt-6 border-t border-edge/70 bg-panel/40">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-6 text-sm">
          <div className="text-white/70">
            Built by{" "}
            <span className="font-semibold text-white">{AUTHOR.name}</span> ·{" "}
            <a
              href={`mailto:${AUTHOR.email}`}
              className="font-medium text-[#8aa2ff] underline"
            >
              {AUTHOR.email}
            </a>
          </div>
          <a
            href={DIGITAL_HEROES.url}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg border border-[#6d8bff] px-4 py-2 text-sm font-semibold text-[#8aa2ff] transition hover:bg-[#6d8bff] hover:text-[#0b1020]"
          >
            {DIGITAL_HEROES.label}
          </a>
        </div>
      </footer>
    </main>
  );
}

/* ---------- small UI helpers ---------- */

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-edge bg-panel/50 p-4">
      <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-white/60">
        {title}
      </h2>
      <div className="space-y-3">{children}</div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-white/60">
        {label}
      </span>
      {children}
    </label>
  );
}

function ColorField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-white/60">
        {label}
      </span>
      <div className="flex items-center gap-2 rounded-md border border-edge bg-ink px-2 py-1.5">
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-7 w-9"
        />
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full bg-transparent text-xs text-white/80 outline-none"
        />
      </div>
    </label>
  );
}

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className="flex items-center gap-2 text-xs font-medium text-white/70"
    >
      <span
        className={`flex h-5 w-9 items-center rounded-full p-0.5 transition ${
          checked ? "bg-[#6d8bff]" : "bg-edge"
        }`}
      >
        <span
          className={`h-4 w-4 rounded-full bg-white transition ${
            checked ? "translate-x-4" : ""
          }`}
        />
      </span>
      {label}
    </button>
  );
}
