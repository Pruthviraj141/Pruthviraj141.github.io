# Animation storyboard

This document is a selection guide, not an instruction to enable every effect.

## Global motion rules

- CSS handles simple hover, focus, disclosure and pressed states.
- GSAP is reserved for coordinated reveals, meaningful scroll linkage and the Architecture Playground.
- Use `@gsap/react` contexts for cleanup and `gsap.matchMedia()` for breakpoint/pointer strategies.
- Animate transform and opacity where possible; avoid layout properties, large blur and permanent loops.
- Native scrolling remains the default, especially on mobile. Lenis stays disabled until independently evaluated.
- Respect `prefers-reduced-motion`; the static reading order is the complete experience.
- Use IntersectionObserver or ScrollTrigger to pause/unmount expensive work outside the viewport.

## Section storyboard

| Section | Purpose | Trigger | Desktop motion | Touch/mobile | Reduced-motion fallback | Cost |
| --- | --- | --- | --- | --- | --- | --- |
| Hero headline | Establish hierarchy and reveal the thesis | On mount after fonts/layout are stable | 450–650ms masked line reveal; translateY + opacity; ease out quint | Same short reveal, or immediate if connection/device is constrained | Immediate visible headline | Low |
| Hero signal | Give the identity a lightweight signature | Pointer move only on fine pointer | Small 2–4px parallax of a static SVG/line system | Static signal; no pointer tracking | Static SVG | Low |
| Section headers | Help scanning and create rhythm | Section enters viewport once | 300ms clip/opacity reveal | 250ms fade/translate | Visible at first paint | Low |
| Flagship media | Direct attention to project proof | Media enters viewport | Mask/crop reveal; no image scaling beyond small range | Fade or short crop reveal; no pinned media | Image is already visible | Low |
| Project progression | Explain problem → system → outcome | Scroll position in a bounded section | Optional ScrollTrigger progress for one selected flagship; pin only on wide screens | Normal document flow with numbered steps | All steps rendered as ordinary content | Medium |
| Architecture paths | Show data/system flow | User selects a project or reaches diagram | SVG stroke-dashoffset plus node state; 500–900ms coordinated timeline | Tap step activates path and explanatory text; no continuous scrub | Static arrows and labels | Medium |
| Toolkit relation | Connect technologies to actual work | Keyboard/tap selection | CSS state transition; optional short path highlight | Expandable groups and list | Selected list shown without motion | Low |
| Lab filtering | Confirm state change | Filter/search input | CSS opacity/height only if no layout instability | Native controls, immediate result update | Same content/state change | Low |
| Navigation disclosure | Maintain spatial continuity | Menu button click | 200–280ms opacity/translate; focus managed | Same or instant based on reduced motion | Instant open/close | Low |
| Achievement evidence | Give recognition a measured reveal | Section enters viewport | Sequential list reveal, 80ms stagger maximum | Single short reveal | Static list | Low |
| Footer/contact | Close with a clear invitation | Section enters viewport | Small line/path reveal once | Fade only | Static content | Low |

## Recommended initial selection

Use only:

1. Hero masked typography.
2. One-time project media reveal.
3. One Architecture Playground diagram with tap/keyboard states.
4. Small CSS transitions for navigation, filters and buttons.
5. A restrained desktop-only pointer signal if it remains useful in testing.

Do not add global cursor trails, perpetual particles, long pinned sections, scroll hijacking, animated counters without verified baseline data, or multiple competing animation systems.

## Performance and QA gates

- Test at 320, 360, 390, 430, 768, 1024, 1440 and 1920px.
- Test keyboard and `prefers-reduced-motion: reduce`.
- Test a coarse-pointer/mobile path where cursor effects are absent.
- Confirm no layout shift when fonts/images load.
- Confirm ScrollTrigger instances are killed during route/unmount changes.
- Confirm no off-screen animation loop continues when the section is not visible.
- Capture browser screenshots only after the actual implementation exists; this phase makes no visual-success claim.

