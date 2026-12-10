# Performance budget

These are acceptance targets for the finished portfolio, not current achievements.

| Metric | Target | Enforcement direction |
| --- | ---: | --- |
| Lighthouse mobile performance | >= 95 | Run against production build on representative mid-range Android profile |
| Lighthouse accessibility | >= 95 | Keyboard, contrast, semantics, reduced motion |
| LCP | <= 2.5s | Optimize hero content and responsive images |
| INP | <= 200ms | Keep handlers small; avoid long main-thread animation work |
| CLS | <= 0.1 | Reserve media space; avoid late font/layout shifts |
| Initial JavaScript | <= 200KB gzip target | Lazy-load expensive sections and measure build output |
| Animation | Device refresh-rate smoothness | Transform/opacity, scoped GSAP contexts, no layout thrash |

Rules: native scrolling on mobile, no global Lenis until independently evaluated, no touch hijacking, no cursor effects on touch, pause off-screen loops, prefer CSS for simple interactions, use responsive AVIF/WebP, and honor `prefers-reduced-motion`.
