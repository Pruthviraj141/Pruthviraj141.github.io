# Portfolio engineering instructions

## Scope

This repository is a static, GitHub Pages-compatible React application. Keep portfolio content in `src/content/` and presentation in components and sections. Do not fabricate personal information, achievements, employers, metrics, testimonials, or project claims.

## Design and accessibility

- Design mobile-first for 320, 360, 390, 430, 768, 1024, 1440, and 1920px viewports.
- Support touch, mouse, keyboard navigation, visible focus, semantic HTML, readable contrast, comfortable touch targets, and no horizontal overflow.
- Use `clamp()` for responsive type where appropriate and never make meaningful content hover-dependent.
- Do not create generic AI-generated UI, unnecessary gradients, glowing cards, or repetitive sections.
- Inspect the actual website in a browser before claiming visual success.

## Motion and performance

- Every animation needs a visual, functional, or storytelling purpose.
- Prefer CSS for simple interactions and transform/opacity for motion; avoid layout thrashing, large blur filters, expensive shadows, permanent loops, and overlapping animation engines.
- Use GSAP `matchMedia()` for responsive strategies and `@gsap/react` for lifecycle cleanup. Use ScrollTrigger only where scroll linkage adds meaning.
- Keep native scrolling on mobile. Lenis is optional and must be evaluated independently before enabling; never hijack touch scrolling.
- Disable cursor-specific effects on touch devices, pause unnecessary off-screen work, lazy-load expensive visuals, and use responsive AVIF/WebP images.
- Respect `prefers-reduced-motion` and keep all meaningful content available without animation.
- Targets: Lighthouse mobile performance/accessibility 95+, LCP <= 2.5s, INP <= 200ms, CLS <= 0.1, and approximately <= 200KB initial JS gzip. These are targets to measure, not assumed achievements.

## Approved dependencies and sources

Approved foundation: React, TypeScript, Vite, Tailwind CSS, GSAP, `@gsap/react`, ScrollTrigger, Lucide React, and optional Lenis. Do not add Next.js, backend/database/server infrastructure, Three.js, React Three Fiber, Motion, shader libraries, or another animation engine without a documented future requirement.

Use official documentation, public registries, and verified repositories. Preserve source licenses and attribution. Install individual components only when needed. Do not store secrets in the repository.

## MCP and skills

Use Context7 for current library documentation, shadcn MCP and configured public registries for component discovery, and Playwright MCP for browser inspection when available. Verify runtime connectivity separately from configuration. Project-scoped skills are preferred; do not duplicate an already-installed skill.

## GitHub Pages

Keep the app static and configure `VITE_BASE_PATH` for root-site or repository-subpath deployment. Use the included Actions workflow. Do not introduce refresh-breaking client routing or put secrets in the production bundle. Never push to a remote without explicit user authorization.

## Workflow

Run type validation, production build, dependency audit, and responsive browser smoke tests before claiming completion. Select the simplest implementation that achieves the intended quality. Do not redesign the final portfolio during environment setup.
