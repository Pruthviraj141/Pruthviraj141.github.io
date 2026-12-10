# Pruthviraj portfolio

Editorial portfolio for Pruthviraj Gavhane — AI & Software Engineer. The site is a static React + TypeScript application designed for GitHub Pages, with code-native SVG architecture illustrations and scoped GSAP motion.

## Local setup

```bash
npm install
npm run dev
```

Build and validate with:

```bash
npm run lint
npm run build
npm audit --audit-level=high
```

Read [AGENTS.md](./AGENTS.md) and the research documents in `docs/` before changing content, adding motion or introducing dependencies.

## Project map

- `src/content/portfolio.ts` — evidence-labelled content snapshots and source links.
- `src/sections/PortfolioPage.tsx` — page composition and accessible interactions.
- `src/components/` — geometric signal, architecture playground and toolkit map.
- `src/styles/globals.css` — editorial tokens, responsive layout and motion-safe states.
- `public/` — approved resume asset, favicon and static SEO files.
- `docs/IMPLEMENTATION_REPORT.md` — Phase 3 implementation and verification report.
- `docs/PHASE4_REPORT.md` — theme system, liquid transition, browser verification and release checks.
- `docs/PHASE5_REPORT.md` — information architecture, accessibility refinements and final design review.
- `docs/PHASE6_REPORT.md` — final hardening, production preview verification and launch readiness.

Lenis is installed but intentionally not enabled. Native scrolling is the default.
