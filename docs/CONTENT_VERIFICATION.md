# Content verification ledger

Date: 2026-12-11

## Evidence classes

- **Directly verified implementation**: supported by inspected source files, trees, manifests, tests or configuration.
- **Repository-documented claim**: stated in a README or project document but not independently tested in this audit.
- **Resume-reported**: supplied by the resume/user brief; suitable for display only as a reported fact unless another source confirms it.
- **Unverified**: source exists but the claim needs runtime, release, ownership or asset confirmation.
- **Requires confirmation**: a factual conflict or attribution boundary that must be resolved by Pruthviraj before publication.

## Verified and supported

| Claim | Status | Evidence / wording rule |
| --- | --- | --- |
| Pruthviraj Gavhane is the account owner/name | Directly verified + user confirmed | GitHub profile and resume; use the confirmed name. |
| 71 public repositories in current inventory | Directly verified | Authenticated paginated inventory on 2026-12-11; do not use the stale profile-page count of 69. |
| Blu-Care contains LangGraph/RAG/Qdrant/reranking/citation/evaluation paths | Directly verified implementation | Source-tree and selected source inspection. |
| Blu-Care project benchmark reports exist | Directly verified as reports | Quote only as “project-reported benchmark”; do not imply external validation. |
| Signvision contains SiGML/NLP/search/hand-tracking related source | Directly verified implementation | Selected services and tests inspected. |
| `Sign_to_english` contains 23 classes and 344 clips in its training artifact | Directly verified artifact | Use as an experiment snapshot, not a general SignVision claim. |
| BookMyMark contains share/browser/SQLite/Supabase/worker/test paths | Directly verified implementation | Source and tree inspection. |
| MedBill contains SQLite/sync/D1/ESC-POS paths | Directly verified implementation | Source and tree inspection. |
| WriterFlow contains Yjs/Hocuspocus/Supabase persistence paths | Directly verified implementation | Source and tree inspection. |
| Medium profile exposes four named article candidates | Directly verified profile content | Capture canonical post URLs/dates before rendering. |

## Medium URLs verified for the journal

- `Turned YouTube, Spotify and YT Music into My Own Android Apps` — canonical post URL verified from the public profile; the profile currently presents it with a relative “recent” timestamp, so the portfolio labels it `Recent` rather than inventing a calendar date.
- `How to Install BookMyMark: Chrome Extension & Android App` — canonical post URL verified; published Nov 2, 2026.
- `Anyone Can Build an App. Building App Which People Actually Use Is Different.` — canonical post URL verified; published Nov 1, 2026.
- `Gesture-Controlled Fruit Ninja` — canonical post URL verified; published Aug 26, 2025.

## Reported, but safe only with labels

| Claim | Source | Safe wording |
| --- | --- | --- |
| 1,500+ sign dictionary | README/resume | “Repository-documented 1,500+ sign dictionary” after checking current source size. |
| 0.2 ms emergency screening | Resume/project claim | “Project-reported benchmark” only if the benchmark implementation is located. |
| 1,898 ms to 450 ms retrieval improvement | Resume/project claim | “Project-reported comparison”; add methodology/date. |
| ANN Recall@10 99.4% | Resume/project claim | “Project-reported evaluation result”; do not call it independently verified. |
| 3.2 s to 35 ms repeat-query latency | Project benchmark/resume | “Project-reported warm-cache result”; the inspected cache report directly supports a 35 ms p50 in one run. |
| 300+ DSA problems | Resume/user brief | “Resume-reported 300+ across LeetCode and GeeksforGeeks”; no runtime API dependency. |
| First-place hackathon awards | Resume/user brief | Display as resume-reported until certificate/event evidence is provided. |
| BookMyMark release/download and production behaviour | README | Verify release asset, URL and runtime before presenting as shipped. |
| MedBill Android/tablet/desktop support and commercial usability | README | Keep as unverified product scope until tested. |

## Conflicts and unresolved attribution

1. The GitHub profile page showed 69 repositories while the authenticated inventory returned 72 total / 71 public.
2. Signvision is explicitly shown as forked from Inn0vision/Signvision. Personal contributions and upstream code need a commit-level attribution pass.
3. Signvision README describes a newer multimodal pipeline while Sign_to_english describes an older CPU recognition pipeline. Present as evolution, not one merged metric set.
4. Collaborative-Editor and LIveEditor overlap heavily. Treat as one WriterFlow lineage unless history proves distinct work.
5. WariMitra and Visavaa overlap as a product lineage. Consolidate before display.
6. TrackMyClass and One_click_Attandance overlap heavily. Use one canonical project.
7. BuildMyapk is empty in the audit while website-to-apk contains the meaningful implementation.
8. LinkedIn could not be read by the browser research tool, and LeetCode profile statistics could not be independently verified. Link the profiles without fabricating current statistics.

## Private-input handling

Resume PDFs were found in local Downloads/Documents directories. They were used only to reconcile the user-supplied identity, education, skills and project context. Do not copy the raw PDFs, phone number or private repository information into the repository during Phase 2.

