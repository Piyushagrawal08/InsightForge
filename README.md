# OG Image Studio — Open Graph / Social Image Generator

A free, no-sign-up tool to **design link-preview images** (the card that shows up
when you share a link on WhatsApp, LinkedIn, X/Twitter, Facebook or Slack) and
**copy the matching Open Graph meta tags** to paste into any website.

Built for the **Digital Heroes — Custom Software Developer Trial**.

## Why this tool

Every page that gets shared needs a good preview card, but most people have no
quick way to (1) create the 1200×630 image and (2) write the correct
`og:` / `twitter:` meta tags. Links then show up blank or with an awkward crop and
lose clicks. This tool does both in one place — entirely in the browser.

## Features

- **Live canvas preview** that updates as you type
- **Style presets** (Indigo, Midnight, Sunset, Clean Light, Forest, Editorial, Mono)
- **Platform sizes** — OG/FB/LinkedIn (1200×630), X (1200×675), Square, Story
- Custom **title, subtitle, eyebrow, footer**, logo upload, fonts, colors, gradients
- **Download PNG** at full resolution
- **Copy ready-to-paste meta tags** (Open Graph + Twitter Card), HTML-escaped

Everything runs **client-side** — no backend, no API keys, no cost.

## Tech

- [Next.js 14](https://nextjs.org/) (App Router) + TypeScript
- Tailwind CSS
- HTML5 `<canvas>` for image rendering
- Deployed on **Vercel** (free Hobby plan)

## Run locally

```bash
npm install
npm run dev
# open http://localhost:3000
```

## Build

```bash
npm run build
npm start
```

## Deploy

Push to a public GitHub repo and import it into Vercel — zero configuration
needed (framework auto-detected as Next.js).

## Author

**Piyush Agrawal** · piyushagrawal0804@gmail.com

[Built for Digital Heroes](https://digitalheroesco.com)
