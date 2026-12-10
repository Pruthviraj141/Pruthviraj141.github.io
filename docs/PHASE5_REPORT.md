# Phase 5 implementation report

Date: 2026-12-11  
Scope: information architecture, recruiter scanning, interaction semantics and final visual refinement. No remote push or deployment performed.

## Structural changes

- The hero now uses `Pruthviraj Gavhane` as the semantic `h1`; “Engineering with intent.” remains the visual thesis beneath it. This makes identity immediately scannable without removing the existing editorial voice.
- Primary navigation is now limited to Work, Toolkit, Writing, About and Contact. Recognition and Lab remain in the page sequence rather than competing as top-level destinations.
- The header is sticky with a theme-aware surface, so Resume, theme switching and navigation remain available during long-form exploration.
- Active navigation state is updated with a lightweight `IntersectionObserver` and exposed with `aria-current="location"`.
- Mobile menu opening moves focus to the first link; Escape closes it and restores focus to the menu control.
- Flagship previews now include an “Evidence at a glance” line using existing project-reported metrics or implementation-status wording. No new claims were added.
- The About section now combines the verified engineering-interest statement with the resume-reported DSA snapshot, giving the navigation a meaningful destination without inventing personal history.
- Lab filtering now announces the number of visible projects through a live status region.
- Architecture and toolkit controls now expose `aria-controls`, tab panels, roving tab focus and arrow-key selection.

## Visual and motion refinement

- Dark SignVision and BookMyMark diagrams now use dark-theme project surfaces with readable linework; their light-mode identities remain unchanged.
- Mobile project reveal travel was reduced from 18px to 12px so artwork never begins outside the content rail.
- No new animation dependency was added. Existing GSAP motion remains scoped through `@gsap/react`, while simple interaction feedback stays in CSS.
- The Liquid Ink transition, theme persistence and reduced-motion behaviour from Phase 4 were preserved.

## Independent review findings resolved

| Review perspective | Concrete finding | Resolution |
| --- | --- | --- |
| Creative director | The thesis dominated the first screen while the person was only in the wordmark. | Name promoted to the semantic hero heading. |
| UX architect | Navigation exposed secondary chapters but omitted Writing and About. | Primary nav reduced to five visitor goals with active state. |
| Motion designer | Mobile project reveals travelled far enough to touch the shell edge before entering. | Transform distance reduced to 12px. |
| Mobile product designer | Menu focus and dark mobile menu surface needed explicit behaviour. | Focus handoff, Escape restoration and semantic dark surface added. |
| Engineering manager | Project previews required opening a case study to see the first proof cue. | Existing metrics/status now appear at a glance. |
| Performance engineer | Additional motion or dependencies would not improve comprehension proportionally. | Refinement stayed within existing CSS/GSAP stack; no new runtime package. |

## Browser verification

Testing used isolated Chrome through the Chrome DevTools Protocol fallback because Playwright MCP is not exposed in this environment.

- Desktop light and dark full-page screenshots were captured and inspected.
- Mobile dark top and systems-area screenshots were captured and inspected at 390px.
- Theme toggle, persistence, mobile menu focus, Escape handling, Lab filtering and keyboard arrow navigation were exercised.
- Console and missing-request checks remained clean during the interaction pass.
- Layout matrix checks covered 320, 360, 390, 430, 768, 1024, 1440 and 1920px in both light and dark token states. All reported no page-level horizontal overflow and no clipped h1/h2 bounds.
- Actual theme switching was exercised in Chromium at desktop and mobile sizes; Firefox rendering was verified in the previous phase. WebKit automation remains unavailable.

Screenshots captured outside the repository:

- `/tmp/portfolio-phase5-light-full.png`
- `/tmp/portfolio-phase5-dark-full.png`
- `/tmp/portfolio-phase5-mobile-top-dark.png`
- `/tmp/portfolio-phase5-mobile-dark.png`

## Production verification

| Check | Result |
| --- | --- |
| TypeScript strict validation | Passed: `npm run lint` |
| Production build | Passed: `npm run build` |
| Dependency audit | Passed: 0 vulnerabilities at the high-severity threshold |
| Browser console/network smoke test | Passed; no runtime errors or missing local requests |
| Production JavaScript | 389.03 KB raw / 130.55 KB gzip |
| Production CSS | 47.56 KB raw / 10.45 KB gzip |
| Lighthouse | Not available; no Lighthouse score claimed |
| Physical Moto G45 | Not available; emulation is not a physical-device result |

The JavaScript bundle remains below the approximate 200 KB gzip target. The main remaining performance opportunity is self-hosting/subsetting the existing Google Fonts and running Lighthouse against a production preview.

## Remaining release blockers

- Obtain approved real project screenshots, certificates and verified demo/release URLs where they materially improve the case studies.
- Run Lighthouse and a physical mid-range Android pass before publishing.
- Complete automated WebKit interaction testing when a headless WebKit runtime is available.
- Confirm whether the existing `CNAME` (`kisanseva.me`) should remain alongside the GitHub Pages URL.
- Do not push or deploy until explicitly authorised.
