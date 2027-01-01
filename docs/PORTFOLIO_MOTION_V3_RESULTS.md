# Portfolio motion v3: verification and rollback

Starting revision: `6e5006de6fbc2b4a3dab7c9c9a1acadc56daf040`. The work is on `improvement/portfolio-motion-v3` for review; the deployed `main` branch has not been changed.

## Delivered

- Coordinated desktop wheel scrolling with GSAP's clock, retained native touch scrolling, and refreshed scroll geometry when responsive and lazy content changes.
- Rebuilt Achievements as a vertical-scroll-driven horizontal sequence. The travel is measured from the rendered track, cards have centered reading intervals, reverse travel works, and reduced-motion and short-height viewports use a static layout.
- Paced architecture and workflow SVG progression, including stage holds and manual selection. Refined skill and project arena gestures, focus behavior and visibility-aware autoplay.
- Preserved the boxer and its opt-in audio while reducing idle rendering. The hero poster paints before Three.js initialization. Supporting typography and Education motion retain the Ivory and Midnight design.
- Added a production-build Playwright smoke suite and a pull-request verification workflow.

## Browser verification

Run `npm run lint`, `npm run build`, `npm run audit`, then the command in [browser-tests/README.md](../browser-tests/README.md). The Chromium suite covers 360×800, 390×844, 768×1024, 1366×768, and 1920×1080; reduced motion at 390×844 and 1366×768; and a short 844×390 viewport. It checks all six Achievement cards, reverse scrolling and Education release, mobile menu focus, theme and case-study controls, touch-emulated arena drag and vertical pan, console errors, failed asset responses, and document overflow. The workflow uploads final Achievements screenshots as an artifact.

Additional focused Chromium checks covered boxer forward and reverse scrolling, opt-in sound, workflow progression, all eight architecture scenarios, arena drag and keyboard focus, calendar navigation, and native-style touch-emulated vertical swipes. Screenshots and raw local results were retained outside the repository at `/workspace/shared/qa-artifacts/`.

A separate theme check found no overflow and accessible static recognition in both themes at ten sizes from 320px through 1920px, including short landscape. An intermediate Liquid Ink frame was captured. Its pinned-section scroll-preservation assertion did not complete: keyboard focus itself moved the page, followed by a 12px change during the theme transition and layout refresh. The fallback transition check was not reached.

These are local Chromium tests. The public Pages URL returned `ERR_TUNNEL_CONNECTION_FAILED` from this environment, and Firefox installation returned HTTP 403, so neither the live deployment nor a second engine was verified here. Touch tests used Chromium device emulation, not a physical Android phone.

## Diagnostic performance comparison

Two alternating pairs used the original production build and the first-paint candidate (through `03578a6`; the later pointer-capture fix was outside this measurement), each in a fresh Chromium context on local HTTP, with no network or CPU throttling. LCP observation continued for six seconds after load so the hero poster could become the final candidate. Times vary materially between samples and are not real-user Core Web Vitals.

| Viewport | Original LCP, two runs | Updated LCP, two runs | Original CLS | Updated CLS |
| --- | ---: | ---: | ---: | ---: |
| 390×844 | 3.784 s / 2.004 s | 2.168 s / 3.348 s | .00038 / .00038 | .00039 / .00039 |
| 1366×768 | 2.708 s / 2.364 s | 1.916 s / 2.236 s | .0591 / .0591 | .0591 / .0430 |

The desktop LCP improved in both pairs. The mobile LCP result is inconclusive. The selected LCP element was the hero poster in all four paired builds. Initial resource transfer remained about 3.58–3.59 MB across the original and updated builds. No claim about field INP or steady 60 FPS is possible from these lab runs.

## Rollback

Close the unmerged PR and leave `main` unchanged. To inspect or restore the previous portfolio state locally, check out `6e5006de6fbc2b4a3dab7c9c9a1acadc56daf040` in a separate worktree. Do not force-push or rewrite the feature branch to roll back a review-only change.
