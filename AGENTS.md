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

Approved foundation: React, TypeScript, Vite, Tailwind CSS, GSAP, `@gsap/react`, ScrollTrigger, Lucide React, optional Lenis, and a focused lazy-loaded Three.js developer workspace. Cap pixel ratio and render on demand. Do not add backend infrastructure or additional animation engines without a demonstrated requirement.

Use official documentation, public registries, and verified repositories. Preserve source licenses and attribution. Install individual components only when needed. Do not store secrets in the repository.

## MCP and skills

Use Context7 for current library documentation, shadcn MCP and configured public registries for component discovery, and Playwright MCP for browser inspection when available. Verify runtime connectivity separately from configuration. Project-scoped skills are preferred; do not duplicate an already-installed skill.

## GitHub Pages

Keep the app static and configure `VITE_BASE_PATH` for root-site or repository-subpath deployment. Use the included Actions workflow. Do not introduce refresh-breaking client routing or put secrets in the production bundle. Never push to a remote without explicit user authorization.

## Workflow

Run type validation, production build, dependency audit, and responsive browser smoke tests before claiming completion. Select the simplest implementation that achieves the intended quality. Do not redesign the final portfolio during environment setup.

<!-- context7 -->
Use Context7 MCP to fetch current documentation whenever the user asks about a library, framework, SDK, API, CLI tool, or cloud service — even well-known ones like React, Next.js, Prisma, Express, Tailwind, Django, or Spring Boot. This includes API syntax, configuration, version migration, porting code between libraries, platforms, or SQL dialects, library-specific debugging, setup instructions, and CLI tool usage. Use even when you think you know the answer — your training data may not reflect recent changes. Prefer this over web search for library docs.

Do not use for: refactoring, debugging, or reviewing code that does not depend on a library or platform API, or general programming concepts.

## Steps

1. Always start with `resolve-library-id` using the library name and what to look up in the library's documentation, unless the user provides an exact library ID in `/org/project` format
2. Pick the best match (ID format: `/org/project`) by: exact name match, description relevance, code snippet count, source reputation (High/Medium preferred), and benchmark score (higher is better). If results don't look right, try alternate names or queries (e.g., "next.js" not "nextjs", or rephrase the question). Use version-specific IDs when the user mentions a version
3. `query-docs` with the selected library ID and what to look up in the library's documentation (not single words), scoped to a single concept. If the question spans multiple distinct concepts (e.g. routing and auth and caching), make a separate `query-docs` call per concept with the same library ID, unless the question is about how the concepts interact — combined queries dilute ranking and return shallow results for each topic
4. Answer using the fetched docs
<!-- context7 -->

## Theme and signature motion

- Maintain the Ivory and Midnight semantic token systems; never implement dark mode with CSS inversion or scattered one-off overrides.
- The theme controller must preserve scroll position, focus, open details, filters and interactive demo state.
- Prefer the native View Transition API for the Liquid Ink transition, with a tested non-View-Transition fallback and an immediate reduced-motion path.
- The Liquid Ink transition must remain a restrained, curved boundary from the actual theme control; do not replace it with a generic full-page fade or an unbounded fluid simulation.
- Theme persistence must use the approved localStorage key and respect system preference only when no user choice exists.
- Test both themes at every required viewport and inspect at least one meaningful intermediate transition frame before claiming visual success.
- Keep the theme control keyboard accessible, touch-friendly and understandable without motion.
- Keep closed mobile navigation inert and outside the accessibility tree; restore focus to the menu control on Escape.
- Gate every interactive GSAP demo with `prefers-reduced-motion`; reduced motion must leave the selected content fully visible.
- Give mobile controls approximately 44px touch height and use safe-area insets for sticky or edge-adjacent surfaces.

## Information architecture and UX

- Keep the primary navigation to visitor goals: Work, Toolkit, Writing, About and Contact; keep Recognition and Lab discoverable in the reading flow without competing with the primary path.
- The hero must identify Pruthviraj Gavhane as an AI & Software Engineer before the editorial thesis becomes decorative emphasis.
- Flagship project previews need a plain-language summary and a factual evidence cue before progressive case-study detail.
- Keep technical depth available through case studies and architecture illustrations, but never make recruiters parse implementation jargon to understand the product.
- Preserve visible active navigation state, keyboard-operable tab patterns, Escape handling for mobile navigation and live feedback for Lab filtering.
- Treat 320px–430px as authored mobile compositions: no clipped headings, no transform-only content outside the rail and no pointer-only affordances.
