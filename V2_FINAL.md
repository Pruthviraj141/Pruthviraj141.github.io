# Portfolio V2 — finalization

## Delivered

- Existing boxing clips, choreography, glass, audio, compressed model, scroll distances and poster/opt-in paths preserved. Startup presentation now releases on usable app initialization rather than waiting for the model. A restrained scroll-linked heading reveal connects the hero to selected work.
- Inline flagship case studies retain their actual visual/title elements through lazy-loaded GSAP Flip transitions. Content is readable immediately; closing restores the originating scroll position and control focus. Escape closes from within the case study. Mobile retains a full-width inline reading flow.
- Architecture exhibition is independently lazy-loaded. Eight selectable scenarios across BluCare+, SignVision, BookMyMark and MedBill support packet playback with MotionPathPlugin, pause/resume, replay/reset and direct keyboard-operable stage selection. Scroll no longer changes the selected simulation stage. Offscreen/hidden simulations pause. Reduced motion resolves playback immediately, with all stages still selectable.
- Arena retains all projects and adds source-evidence details without changing selection. Pointer cancellation settles safely; native cursor remains available over dragging/diagram surfaces and cursor impact decorations are disabled on touch.
- Shared motion settings, restrained divider/underline motifs, mobile controls and case-study typography connect the existing sections. Lazy enhancement failures retain readable project/source links.
- Workflow sequences now fetch nearby frames as needed instead of preloading all 24. Missing frames use the original Phase 1 conceptual SVGs. No dependencies, extra animation runtimes, services or assets were added.

## Evidence and accuracy

Phase 1's `src/content/project-artwork.json` remains the reusable asset/evidence ledger. `src/content/walkthroughs.ts` adds scenario explanations and implementation links.

Source reviewed: Blu-Care `app/graph/build_graph.py`, `app/core/session_service.py`, `app/services/safety_engine.py`, `app/rag/retrieval_service.py`; Signvision `Application/src/services/sigmlCompiler.ts` and `backend/app/core/nlp_engine.py`; BookMyMark `backend/src/worker.ts` and `frontend/src/services/enrichment.service.ts`; MedBill `frontend/src/services/syncService.ts` and `backend/src/routes/sync.ts`. GitHub MCP independently fetched MedBill sync and the earlier Sign_to_english README, confirming its 16-frame training representation.

BluCare's cache figures are explicitly attributed to a separate repository benchmark; no unsupported cache-hit branch was added to its current graph. BookMyMark's 202 response is shown as acceptance of background work, and MedBill's INSERT OR IGNORE is described narrowly as duplicate-insertion protection. All walkthroughs are illustrative and make no requests to project services. No product behavior or personal contributions were fabricated.

Official GSAP Flip and MotionPath documentation was fetched using Context7 and web documentation. Both plugins come from the existing GSAP package. No third-party component source was copied in Phase 2; Phase 1 attribution is retained. Browser MCP was unavailable; local Playwright/Chromium provided inspection and interaction checks.

## Local production measurements

Same local static server, Chromium software WebGL, 390×844, 40ms network latency, 10 Mbit/s download and 2× CPU slowdown. One cold and one warm sample per version; these are lab observations, not statistical improvement claims or real-user data.

| Measure | Phase 1 | Final V2 |
|---|---:|---:|
| Initial JS gzip | 151.68 KB | 151.24 KB |
| Initial CSS gzip | 19.27 KB | 20.16 KB |
| Cold LCP | 2.460 s | 2.312 s |
| Cold boxer readiness | 5.856 s | 5.504 s |
| Warm LCP | 1.808 s | 1.584 s |
| Warm boxer readiness | 3.662 s | 3.413 s |
| Initial CLS | 0.00039 | 0.00039 |
| Cold encoded resource bytes | 3,571,357 | 3,569,578 |

Boxing scene remains 173.77 KB gzip; fighter remains 1,660.56 KB with the same content hash. Architecture, case-study and Arena chunks are deferred; no Arena/artwork/architecture requests occurred during initial hero readiness. No measured 60 FPS, field INP, Lighthouse 95+ or universal loading guarantee is claimed.

## Validation and release

TypeScript/build, dependency audit (zero vulnerabilities), whitespace checks, eight scenario controls, case-study open/close/focus, Arena drag/snap/wrap/keyboard, touch swipe and vertical scrolling were checked in Chromium. Both themes were checked for overflow at 320, 360, 390, 430, 768, 1024, 1440 and 1920px. Screenshots of desktop/mobile exhibitions and expanded case studies were inspected. Focused resilience checks cover delayed/failed boxer assets, early skip, orientation, reduced motion and theme state preservation.

Physical iOS/Android, real Safari/WebKit, field metrics and statistically repeated hardware FPS profiling remain unverified. Existing daily activity/blog automation and deployment configuration are preserved. The upstream activity-snapshot commit is merged before release, preserving its content. GitHub main and existing Cloudflare deployment are the authorized release paths; live verification status is reported in the final handoff.
