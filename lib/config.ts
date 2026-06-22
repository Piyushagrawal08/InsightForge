// Single source of truth for footer / brand details.
// Mandatory: real name + email + exact "Built for Digital Heroes" button.

export const AUTHOR = {
  name: "Piyush Agrawal",
  email: "piyushagrawal0804@gmail.com",
} as const;

export const DIGITAL_HEROES = {
  label: "Built for Digital Heroes",
  url: "https://digitalheroesco.com",
} as const;

export const APP = {
  name: "InsightForge",
  tagline: "Your browser-based Data Analyst Copilot for CSV & Excel.",
} as const;
