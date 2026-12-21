# Portfolio V2 — Phase 1

Implemented Project Arena in place of the horizontal archive: original DOM perspective composition, one entry arrangement, horizontal pointer/touch gestures, bounded velocity projection and snap, shortest-path circular selection, previous/next, arrow keys, Home/End, project counter and a complete accessible repository directory. All 13 archive entries and four flagship entries retain their original links. Light/dark semantic tokens and a dedicated shallow mobile arc are supported. Reduced motion, Save-Data and low-memory devices use immediate single-card selection with the same controls/directory.

The stage and evidence metadata are independently lazy-loaded 450px before the section. Initially only the five visible/neighbor artworks load; further artwork loads on selection. No perpetual ticker, autoplay, additional renderer, dependencies or runtime service was added. GSAP drives a numeric position and imperative transforms; React updates only as the selected index changes. Observers, tweens and events are cleaned up. Hidden/offscreen motion settles and stops. Existing boxer, loader, model, clips, theme transition, flagship sequences and Lenis integration remain intact.

## Source evidence and assets

`src/content/project-artwork.json` records full commit SHAs, inspected file paths, permanent source links, technology labels and conceptual scope for all 17 projects. READMEs, source trees and selected implementation files were inspected from shallow public checkouts; project applications were not executed. GitHub MCP verified Website to APK's README; local Git was used for efficient multi-repository source inspection.

Repositories: Blu-Care, Signvision, BookMyMark, MedBill, Collaborative-Editor, Telegram-Interview-prep-bot, Tasks, WariMitra, ReplyPilot, TrackMyClass, HoneyWell-Hackathon-, bhashatalk, OCR-engine, website-to-apk, Python-FruitSlice, Mock-Interview-Platform and Mindora-project.

Evidence includes Blu-Care's retrieval service, Signvision's SiGML compiler, BookMyMark's schema/edge responsibilities, MedBill's orders and synchronization routes, WriterFlow's persisted Yjs route, interview bot handlers/adaptive service, Tasks' component/dependencies, WariMitra's camps query, ReplyPilot's generation controller, attendance routes, Cyber Fusion scoring API, BhashaTalk service wiring, OCR conversion endpoint, Android build workflow, MediaPipe/Pygame game, interview analytics, and Mindora notebooks. Existing personal-ownership and benchmark qualifications remain unchanged. These are source observations, not production or accuracy guarantees.

17 original static SVGs in `public/project-art/` total 20,508 bytes. Motifs include a hand landmark silhouette, bookmark layers, receipt, collaborative document, task list, assistance map, reply bubble, face framing, signal radar, multilingual conversation, OCR scan, Android build, fruit trajectory and notebook conversation metaphor. They contain no fake product screenshots or statistics. Thirteen are used by Arena; four flagship concepts are ready for Phase 2, with existing flagship visuals preserved.

Regenerate with `node scripts/generate-project-art.mjs` after shallow-cloning the named public repositories into `/tmp/v2-research/`. The script validates and reads the selected evidence, pins current SHAs and generates assets locally. No repository code runs. Use the checked-in metadata/art directly in Phase 2 to avoid repeating research.

## References and licenses

Inspected official public registry TypeScript source for `CircularCarousel-TS-TW` and `CircularGallery-TS-TW` at https://reactbits.dev/r/ and https://github.com/DavidHDev/react-bits. Carousel informed trigonometric placement, gesture intent, snapping and idle lifecycle decisions. Gallery uses WebGL; no WebGL implementation was incorporated. Arena is an original, smaller implementation using the existing GSAP dependency. React Bits' current license is MIT plus Commons Clause; full reference license retained in `docs/licenses/react-bits-reference.txt`. No paid assets/components or copied application source shipped.

Also reviewed GSAP Draggable, InertiaPlugin and seamlessLoop docs, MDN scroll snap, shadcn MCP docs and the RingGalleryFX reference. Native pointer handling plus GSAP was sufficient; no plugin/framework installation needed. shadcn and browser MCP tools were not exposed in this session; official public registries and local Playwright Chromium were the fallbacks. Context7 supplied current GSAP documentation. Image generation services were not used: the brief explicitly requested free, locally generated vector assets.

## Validation and measurements

- TypeScript and production build passed; dependency audit: zero vulnerabilities. Diff whitespace checks passed.
- Production initial JS: **151.94 → 151.68 KB gzip**. CSS: **18.33 → 19.27 KB gzip**. Arena lazy chunk: **5.10 KB gzip** including source metadata. Boxing scene remains **173.77 KB gzip**; fighter model remains **1,660.56 KB**, with unchanged content hash.
- Chromium production checks confirmed **zero Arena chunk/artwork requests before scrolling**, and successful existing boxer readiness. One unthrottled local baseline sample reached readiness at 4.13s; after samples were 3.53s, 4.81s and 6.83s (the last run overlapped a production build). These noisy single-machine samples do not establish a statistically meaningful timing improvement or regression. Initial transfer is effectively unchanged; bundle isolation is the stronger evidence. A controlled timing comparison remains required in Phase 2.
- Passed desktop drag, snap, neighbor click, previous/next, circular wrap, arrows, Home/End and all 13 directory links. Repository URLs come directly from preserved content and were successfully fetched as public Git repositories.
- Passed no-horizontal-overflow checks in both themes at 320, 360, 390, 430, 768, 1024, 1440 and 1920px. Desktop/light and mobile/dark screenshots visually inspected; theme transition exercised.
- CDP touch emulation passed horizontal swipe and normal vertical page scrolling. Reduced-motion selection and existing boxer poster path passed. No uncaught browser exceptions in the smoke run.
- No claim of measured 60 FPS, field INP/LCP, Lighthouse 95+, physical-device behavior or Firefox/WebKit coverage. Those remain Phase 2 gates. Chrome was run with software WebGL for the existing boxer, so its timings are not device benchmarks.

## Continue Phase 2

Reuse the metadata, SVGs and `arenaMotion.ts`; keep boxer priority and startup resource isolation. Review arena feel on physical iOS/Android, run Firefox/WebKit, measure throttled production Lighthouse/CLS and interaction frames, and inspect an intermediate Liquid Ink transition frame. Consider applying the four prepared flagship concepts only where they improve the existing walkthroughs. Reconfirm content attribution before release. Preserve the current deployment configuration. Phase 1 is committed locally only; final push/deployment belongs to Phase 2.
