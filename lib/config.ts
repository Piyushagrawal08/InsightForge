// Single source of truth for personal + brand details shown on the page.
// Requirement #3 (Digital Heroes trial): real, reachable name + email on the page.

export const AUTHOR = {
  name: "Piyush Agrawal",
  email: "piyushagrawal0804@gmail.com",
} as const;

// Requirement #2: a button labelled EXACTLY "Built for Digital Heroes"
// linking to https://digitalheroesco.com
export const DIGITAL_HEROES = {
  label: "Built for Digital Heroes",
  url: "https://digitalheroesco.com",
} as const;

export const APP = {
  name: "OG Image Studio",
  tagline: "Design link-preview images and copy the meta tags — free, no sign-up.",
} as const;
