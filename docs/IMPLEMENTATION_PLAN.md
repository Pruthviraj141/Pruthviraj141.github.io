# Implementation plan

This is the handoff from Phase 2 to the later build phase. No final portfolio implementation is included here.

## Phase 3A — Content lock

1. Resolve the conflicts in `CONTENT_VERIFICATION.md`.
2. Confirm canonical project lineages and personal contribution.
3. Select four flagship projects and six to eight secondary projects.
4. Approve the resume asset, public contact fields, project links and achievement evidence.
5. Convert verified facts into typed snapshots under `src/content/` with source URL and verification date metadata.

Exit gate: every visible claim has an evidence class and no factual conflict is silently resolved.

## Phase 3B — Visual system

1. Implement Direction A: Field Notes, with Systems Atlas behaviour limited to the Architecture Playground.
2. Establish tokens for surfaces, ink, signal colour, spacing, type scale, focus ring and motion.
3. Build semantic layout primitives only where repetition is real.
4. Keep content separate from presentation and avoid premature component abstraction.

Exit gate: a static, readable single-page structure exists before animation.

## Phase 3C — Content-first sections

Implement in this order:

1. Header/skip link and hero.
2. Selected work with four flagship entries.
3. One accessible Architecture Playground illustration.
4. Engineering toolkit relationship view with list fallback.
5. Education and achievements.
6. Engineering Lab filters.
7. Writing snapshot.
8. About/contact/footer.

Exit gate: all meaningful content works with JavaScript motion disabled.

## Phase 3D — Purposeful motion

1. Add the hero reveal with `@gsap/react`.
2. Add one-time media reveals.
3. Add the selected architecture diagram using SVG and scoped GSAP.
4. Add CSS-only micro-interactions.
5. Add reduced-motion and coarse-pointer branches.
6. Evaluate Lenis independently; default to native scrolling unless a measured benefit outweighs complexity.

Exit gate: no animation is decorative-only, and no persistent loop remains without a documented purpose.

## Phase 3E — Asset and performance pass

1. Optimise approved screenshots and reserve dimensions.
2. Subset fonts and verify no layout shift.
3. Lazy-load non-critical media and heavier interactive sections.
4. Measure initial gzip JavaScript against the approximately 200 KB target.
5. Run `npm run lint`, `npm run build`, `npm audit --audit-level=high`.
6. Use production preview for browser inspection.

Exit gate: performance targets are measured and exceptions documented.

## Phase 3F — Browser and accessibility verification

Test:

- 320, 360, 390, 430, 768, 1024, 1440 and 1920px widths.
- Keyboard navigation and focus visibility.
- `prefers-reduced-motion`.
- Coarse-pointer/touch behaviour.
- No horizontal overflow.
- Browser console.
- Anchor navigation and GitHub Pages base path.
- Lighthouse mobile and accessibility targets.

Exit gate: screenshots and findings are recorded; visual claims are made only after actual browser inspection.

## Deployment boundary

Do not push, publish or deploy until the user explicitly requests it after reviewing the implemented portfolio. Keep the application static and compatible with both root-site and repository-subpath GitHub Pages deployments.

