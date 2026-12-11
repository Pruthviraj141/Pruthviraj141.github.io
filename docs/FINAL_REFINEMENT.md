# Scroll, content and visual refinement — 2026-12-11

Fixed numeric scrub catch-up (350–550ms), transformed project visuals competing with inner timelines, and stale trigger coordinates caused by the asynchronously loaded hero pin. The hero now has refresh priority and refreshes downstream triggers after mounting. GSAP drives desktop Lenis (wheelMultiplier 0.8, lerp 0.2) and on-demand Three.js rendering through one ticker. Mobile uses native scrolling. Reduced motion bypasses spatial scroll scenes.

Four original isometric workflow sequences have 24 WebP frames each, plus GIF previews in public/workflows. Scroll controls the displayed frame; GIFs are preview files only. These are architecture illustrations, not product recordings. Earlier SignVision recognition remains a separate chapter. Source audit and local implementation evidence are preserved in prior research documents.

Added Project Archive with Website to APK first, native snapping, mouse dragging and previous/next controls. Removed category/search controls. Added five Medium RSS articles, exact feed dates and locally optimised covers. Added public GitHub GraphQL and LeetCode calendar snapshots, dated 2026-12-11. GitHub reports 982 contributions; LeetCode reports 548 submissions (not solved problems). Tokens are never stored in these files.

Browser checks in Chromium at 1440px and 390px show workflow frames 1 → 6 → 11 → 6 → 1, matching forward/reverse scroll. Stopping leaves the frame unchanged. Archive controls move to the next project. Five blog covers and two calendars render; no horizontal overflow or page exceptions. Reduced-motion content remains accessible. Screenshots were inspected in /tmp/refined-*.png. Physical-device, Firefox/WebKit and Lighthouse measurements were not performed in this change.

Production build and dependency audit are rerun before publishing. Initial JS is approximately 145 KB gzip; the optional Three.js chunk adds about 132 KB gzip, so combined loaded JavaScript remains above the 200 KB target. Frame sequences are loaded near the viewport. No claim of measured device refresh-rate performance is made.

References: https://gsap.com/docs/v3/Plugins/ScrollTrigger/ ; https://gsap.com/docs/v3/HelperFunctions/helpers/imageSequenceScrub/ ; https://github.com/darkroomengineering/lenis ; https://threejs.org/manual/pages/rendering-on-demand.html . Public content: https://medium.com/feed/@pruthvigavhane ; https://github.com/Pruthviraj141 ; https://leetcode.com/u/pruthvigavhane/ . Logo sources and licensing: public/marks/SOURCES.md.
