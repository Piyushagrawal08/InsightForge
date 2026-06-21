import type { OgSettings } from "./render";

export type Preset = {
  name: string;
  patch: Partial<OgSettings>;
};

// Visual style presets (do not touch text content).
export const PRESETS: Preset[] = [
  {
    name: "Indigo",
    patch: {
      bgType: "gradient",
      bgColor1: "#4f46e5",
      bgColor2: "#0ea5e9",
      gradientAngle: 135,
      textColor: "#ffffff",
      accentColor: "#c7d2fe",
      fontFamily: "Poppins",
      align: "left",
      showGlow: true,
      showAccentBar: true,
    },
  },
  {
    name: "Midnight",
    patch: {
      bgType: "solid",
      bgColor1: "#0b1020",
      bgColor2: "#0b1020",
      textColor: "#ffffff",
      accentColor: "#6d8bff",
      fontFamily: "Inter",
      align: "left",
      showGlow: true,
      showAccentBar: true,
    },
  },
  {
    name: "Sunset",
    patch: {
      bgType: "gradient",
      bgColor1: "#f97316",
      bgColor2: "#db2777",
      gradientAngle: 120,
      textColor: "#ffffff",
      accentColor: "#fde68a",
      fontFamily: "Montserrat",
      align: "left",
      showGlow: false,
      showAccentBar: true,
    },
  },
  {
    name: "Clean Light",
    patch: {
      bgType: "solid",
      bgColor1: "#ffffff",
      bgColor2: "#ffffff",
      textColor: "#0b1020",
      accentColor: "#4f46e5",
      fontFamily: "Inter",
      align: "left",
      showGlow: false,
      showAccentBar: true,
    },
  },
  {
    name: "Forest",
    patch: {
      bgType: "gradient",
      bgColor1: "#065f46",
      bgColor2: "#10b981",
      gradientAngle: 140,
      textColor: "#ffffff",
      accentColor: "#a7f3d0",
      fontFamily: "Poppins",
      align: "left",
      showGlow: true,
      showAccentBar: true,
    },
  },
  {
    name: "Editorial",
    patch: {
      bgType: "solid",
      bgColor1: "#faf7f2",
      bgColor2: "#faf7f2",
      textColor: "#1c1917",
      accentColor: "#b91c1c",
      fontFamily: "Playfair Display",
      align: "center",
      showGlow: false,
      showAccentBar: false,
    },
  },
  {
    name: "Mono",
    patch: {
      bgType: "solid",
      bgColor1: "#111111",
      bgColor2: "#111111",
      textColor: "#f5f5f5",
      accentColor: "#22d3ee",
      fontFamily: "Roboto Mono",
      align: "left",
      showGlow: false,
      showAccentBar: true,
    },
  },
];

export type SizePreset = {
  name: string;
  width: number;
  height: number;
};

export const SIZES: SizePreset[] = [
  { name: "OG · Facebook · LinkedIn (1200×630)", width: 1200, height: 630 },
  { name: "X / Twitter (1200×675)", width: 1200, height: 675 },
  { name: "Square (1080×1080)", width: 1080, height: 1080 },
  { name: "Story / Reel (1080×1920)", width: 1080, height: 1920 },
];

export const FONTS = [
  "Inter",
  "Poppins",
  "Montserrat",
  "Playfair Display",
  "Roboto Mono",
];
