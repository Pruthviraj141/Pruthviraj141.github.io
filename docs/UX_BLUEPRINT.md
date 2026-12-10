# UX blueprint

## Visitor journeys

### 15-second visitor

See: name, “AI & Software Engineer”, one-line thesis, Explore work, View resume, GitHub/LinkedIn/Medium/LeetCode.

Success condition: the visitor can identify the person and open the strongest evidence without scrolling through a gimmick.

### 60-second visitor

See: selected work overview, two national-level first-place achievements as resume-reported, engineering toolkit relationship, education and contact.

Success condition: the visitor understands range and focus without reading every case study.

### Technical visitor

See: project case studies, architecture playgrounds, trade-offs, source links, implementation notes and Engineering Lab filters.

Success condition: the visitor can inspect how a system works and distinguish implemented evidence from project-reported claims.

## Desktop hierarchy

```
[Skip link]
[Global nav: Work | Systems | Lab | Writing | About] ........ [Resume]

[Hero]
  eyebrow: AI & SOFTWARE ENGINEER
  thesis headline
  short proof-oriented paragraph
  [Explore work] [View resume] [social links]
  right/under: restrained “system signal” visual, no photo

[Selected work]
  section intro + evidence legend
  flagship project 01: BluCare+ — problem / proof / architecture signal / links
  flagship project 02: SignVision — current system vs recognition experiment
  flagship project 03: BookMyMark — product flow / extension + mobile proof
  flagship project 04: MedBill — offline-first flow / sync proof
  [case study details progressively disclosed]

[Architecture playground]
  selected project
  interactive diagram + plain-language step list
  “illustration, not live application” label

[Engineering toolkit]
  layered relationship map
  select technology -> real projects and usage note
  accessible list fallback

[Education + achievements]
  academic timeline
  recognition ledger, certificates/photos only when supplied

[Engineering Lab]
  search + filter controls
  compact project rows, lazy media

[Writing]
  Medium article ledger with verified title/date/link only

[About + contact]
  concise narrative, verified links, approved contact
[Footer]
```

## Mobile hierarchy

```
[Skip link]
[Compact header] [menu]
[Hero]
  name
  role
  thesis
  primary CTA
  resume CTA
  links

[Selected work]
  one project at a time
  media or diagram
  problem
  proof tags
  details disclosure
  source/demo links

[Architecture playground]
  project selector
  vertical numbered steps
  optional SVG view
  static explanation always visible

[Engineering toolkit]
  expandable layers
  technology -> project list

[Education]
[Achievements]
[Engineering Lab filters + rows]
[Writing]
[About + contact]
[Footer]
```

## Navigation behaviour

- Use anchor navigation with visible focus and a skip link.
- Keep the desktop nav compact; on mobile use a clearly labelled menu button and a focus-managed disclosure.
- Do not use client-side routing for the single-page portfolio; this preserves GitHub Pages refresh behaviour.
- On section entry, update no more than the active visual state; do not hide content behind scroll choreography.
- Resume opens a static approved PDF or download URL only after the asset is intentionally selected.
- Every hover affordance has an equivalent tap and keyboard state.

## Content density and type hierarchy

- Hero: one thesis, one supporting sentence, two primary actions.
- Project intro: one plain-language sentence before technical vocabulary.
- Technical details: short labelled groups; avoid wall-of-text cards.
- Use `clamp()` for display type; keep body text at comfortable reading width.
- Captions and evidence labels may be compact, but never below an accessible size.
- Use tables or lists for exact metrics and status; never encode skill levels as bars.

## Accessibility acceptance criteria

- Landmarks: header, nav, main, labelled sections, footer.
- Keyboard order follows visual order.
- Focus indicators are visible on dark and light surfaces.
- Touch targets are at least approximately 44px.
- Contrast is checked for every accent state.
- Reduced motion keeps content, hierarchy and interaction available.
- Architecture diagrams have a text equivalent and keyboard access.
- Filters announce the result count without requiring visual hover.
- No content is available only on hover or only after animation.

