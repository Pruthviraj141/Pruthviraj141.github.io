# Portfolio V2 scrolling and arenas

## Changes and causes

- Removed four empty project ScrollTriggers and the four whole-article workflow pins. The pins competed with the existing sticky visuals and Flip layout changes. Flagships now scrub across their natural article extent, with readable nodes throughout. Expanding a case no longer destroys/recreates its workflow timeline.
- Lenis uses one GSAP ticker, documented lagSmoothing(0), native mobile scrolling and a balanced default without overwriting saved preferences. CSS smooth scrolling is disabled while Lenis owns desktop scrolling. A shared immediate-jump helper synchronizes Lenis for navigation, hero skipping, case closing and theme scroll restoration.
- Removed the extra requestAnimationFrame between ScrollTrigger and boxer rendering and skip duplicate progress renders. Mobile impact trails evaluate six poses instead of twelve, retaining every clip and effect. Model bytes, camera choreography and audio are preserved.
- Quantized workflow React updates to changed stage/frame indices. All workflow nodes remain visible. Interrupted case animations finish/clear their inline styles, preventing stuck opacity. Lazy section height changes trigger batched coordinate refreshes.
- Restored bidirectional, scroll-scrubbed packet/path/explanation timelines for all eight existing source-backed architecture scenarios. Removed Run/Pause/Replay/Reset controls; direct stage inspection and source links remain. No project services are called.
- Project Arena keeps its design and now advances every six seconds with a slow settling transition. The new DOM Skill Arena uses the same gesture engine, existing logos/categories and conservative project connections; it advances every five seconds. Both pause for hover, focus, touch interaction, open details, hidden tabs and offscreen state. Explicit pause/play and immediate reduced-motion alternatives are included. There is no permanent autoplay frame loop.
- Skills and their styles are lazy-loaded. Dark logos have a neutral semantic logo plate; custom cursor fracture effects are excluded from the interactive skill region. Previous toolkit desktop CSS was removed.

## Research

Current Lenis documentation was fetched through Context7 for GSAP ticker synchronization and immediate scrollTo. GSAP documentation covered direct scrub synchronization and seamless looping. React Bits CircularCarousel's official free TypeScript registry source was inspected for autoplay/hover/focus/visibility behavior. No component source, packages, paid resources, new backend or additional renderer was installed. Existing reference-license attribution remains in docs/licenses/.

## Measurements

The previous committed V2 was built in an isolated temporary checkout. Both production builds used the same local static-server setup and Chromium, 390×844, 40ms latency, 10 Mbit/s download and 2× CPU slowdown. Single samples are diagnostic observations, not statistically significant benchmarks.

| Metric | Previous V2 | Refinement |
|---|---:|---:|
| Main JavaScript gzip | 151.23 KB | approximately 150.38 KB |
| Main CSS gzip | 20.16 KB | 20.14 KB |
| Cold encoded resource bytes | 3,569,642 | 3,566,455 |
| Cold LCP | 1.980 s | 2.456 s |
| Cold boxer readiness | 4.877 s | 5.127 s |
| Warm LCP | 0.728 s | 1.268 s |
| Warm boxer readiness | 2.000 s | 2.457 s |
| Initial CLS | 0.00039 | 0.00039 |

These timing samples varied; no loading-time improvement is claimed. Transfer/bundle sizes remained comparable or smaller. The actual optimizations remove conflicting ownership and work: four article pins, four empty triggers, unconditional state-update requests, one deferred render frame, and half the mobile trail pose evaluations. No physical-device 60 FPS guarantee or field INP result is claimed.

## Verification and release

TypeScript/build, dependency audit, flagship forward/reverse scrubbing, interrupted expansion, all eight architecture scenarios, skill categories/manual/automatic selection, project autoplay/pause, keyboard behavior, reduced motion, mobile touch/vertical scrolling and both themes at 320, 360, 390, 430, 768, 1024, 1440 and 1920px are covered by focused Chromium checks. Desktop/mobile Skill Arena screenshots were inspected. Hover/focus/offscreen pause and leave/resume have separate checks. Hardware frame profiling and physical Safari/iOS/Android remain unverified.

Deployment targets remain GitHub Pages via the existing main-branch workflow and the existing Cloudflare Pages project `pruthviraj141` for pruthvi.tech. The separate Worker can still be deployed using the existing npm deploy script. Daily activity/blog automation and unrelated portfolio content are unchanged. Release status and verified URLs are reported in the final handoff.
