# Intent sequence

Added an original input → decision → system composition between the hero and selected work. Desktop scroll controls a short pinned sequence: letters settle, an architectural trace draws through three intersecting orbits, and an outlined typographic echo follows the main heading. Mobile uses a vertical composition without pinning. Reduced motion retains the complete composition with no scroll animation.

Observed production preview in isolated Chrome. Desktop samples at four scroll positions confirmed the SVG dash offset progressed from 1100 to 563 to 0, then reversed to 1044. Intermediate desktop and mobile screenshots were inspected. At 390px the heading ended at x=374 and there was no document overflow. Captures: /tmp/intent-sequence-0.png through /tmp/intent-sequence-3.png and /tmp/intent-sequence-mobile.png.

Build before the final opacity refinement: TypeScript and Vite passed; JS 143.62 KB gzip, CSS 12.15 KB gzip. No physical-device performance or Lighthouse score measured.

Media discovery: no local product recording exists. GitHub tree inspections found no MP4/WebM in Blu-Care, BookMyMark or MedBill. Blu-Care contains image assets but provenance and relevance require further inspection before use. Authentic product showreels remain incomplete; no fabricated demonstrations were added.

References inspected: the supplied GSAP imageSequenceScrub helper and four Codrops articles on kinetic typography, ghost trails, infinite galleries and Joffrey Spitzer's portfolio. Implementation is original SVG/GSAP, with no copied source. The ghost-trail article's Canvas/Three.js implementation was not imported.

No push or deployment performed.
