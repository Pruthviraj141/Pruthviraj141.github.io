# Animation research catalogue

This catalogue is research only. Nothing here is enabled in the scaffold unless a later design decision selects it.

| Technique | Purpose | Suitable implementation | Performance/mobile fallback | Source |
| --- | --- | --- | --- | --- |
| Masked typography reveal | Establish hierarchy and reveal a headline | CSS clip-path or GSAP timeline scoped with `@gsap/react` | One short transform/opacity reveal; static text for reduced motion | [GSAP docs](https://gsap.com/docs/v3/) |
| Scroll-driven storytelling | Tie narrative beats to reading progress | ScrollTrigger with scrub and `matchMedia()` | Shorter sections; no scrub on reduced motion | [ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/) |
| Scroll-linked image reveal | Direct attention to project media | CSS clip-path or ScrollTrigger | Fade only; responsive WebP/AVIF | [GSAP showcase](https://gsap.com/showcase/) |
| Sticky project sections | Compare project story and media | CSS `position: sticky`, progressive enhancement | Normal document flow when viewport/interaction is constrained | [Codrops](https://tympanus.net/codrops/) |
| Stacking cards | Create ordered depth for case studies | CSS stacking contexts and small translate/scale | Flat list with spacing on small screens | [React Bits](https://reactbits.dev/) |
| SVG path animation | Explain a flow or system | CSS `stroke-dashoffset`; GSAP for orchestration | Static SVG with labels | [GSAP docs](https://gsap.com/docs/v3/) |
| Interactive architecture diagram | Make technical systems legible | Semantic SVG with keyboard-focusable nodes | Static diagram and text list | [Aceternity UI](https://ui.aceternity.com/) |
| Magnetic hover | Add subtle desktop affordance | Pointer-position transform, touch-disabled | No-op on coarse pointers | [Emil Kowalski skills](https://github.com/emilkowalski/skills) |
| Animated navigation transition | Preserve spatial continuity | CSS View Transitions or small GSAP state timeline | Instant accessible navigation | [Magic UI](https://magicui.design/) |
| Limited parallax | Add depth without disorientation | Small transform range with ScrollTrigger | Static placement on mobile | [Awwwards](https://www.awwwards.com/) |
| Responsive micro-interactions | Confirm actions and state | CSS transitions and `aria-live` where needed | Same state change without motion | [React Bits](https://reactbits.dev/) |
| Touch-friendly interactions | Make controls usable on phones | Pointer events, min 44px targets, no hover dependency | Native controls and simple tap states | [web.dev](https://web.dev/articles/accessible-tap-targets) |
| Progressive enhancement | Keep content useful without JS/motion | Semantic HTML first, enhancement second | Full static content remains available | [GSAP docs](https://gsap.com/docs/v3/) |

Licensing rule: inspect each component's license before reuse, keep required attribution, and never copy a proprietary page wholesale.
