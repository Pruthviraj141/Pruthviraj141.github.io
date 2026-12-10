# Evidence-based project ranking

Date: 2026-12-11  
Scoring model: engineering depth 25, product usefulness 20, originality/identifiable contribution 15, completeness 15, role relevance 10, demonstrability 10, documentation/maintainability 5.

Scores are prioritization aids, not objective quality measurements. The evidence column explains the score. Any metric not present in source code or a dated project report remains labelled as reported or unverified.

## Ranked substantial candidates

| Rank | Project lineage | Score | Why it ranks here | Evidence limits |
| ---: | --- | ---: | --- | --- |
| 1 | BluCare+ / Blu-Care | 89 | Deep LangGraph workflow, safety routing, Qdrant retrieval, CrossEncoder reranking, Redis benchmark, citations/provenance, evaluation and tests. | Benchmark results are project-reported; medical effectiveness and clinical claims are unsupported. |
| 2 | SignVision lineage | 86 | React Native + backend NLP/search + SiGML/avatar direction, tests and large sign-data implementation; separate 23-class/344-clip recognition experiment. | Current repo is marked as forked upstream; contribution boundary and README/source discrepancy need owner confirmation. |
| 3 | BookMyMark | 86 | Cross-platform share capture, browser extensions, React/Capacitor, SQLite, Supabase migration work, Cloudflare worker, structured AI enrichment and tests. | Release, offline queue and realtime production behaviour need runtime/release verification. |
| 4 | MedBill | 84 | Offline/native SQLite, sync queue, D1 routes, idempotency, ESC/POS printer path, docs and tests. | Security hygiene issue in tree; commercial usage and device coverage unverified. |
| 5 | WriterFlow lineage | 82 | Real-time collaboration with Yjs/Hocuspocus, persistence migrations, rich editor/diagram surface and AI route. | Collaborative-Editor and LIveEditor overlap; personal contribution needs history review. |
| 6 | Telegram Interview Prep Bot | 80 | Telegram/FastAPI/Next product, adaptive learning, project-defence service, security helpers and tests. | Current usage, deployment and outcome metrics unverified. |
| 7 | MarkYourDay / Tasks | 78 | Offline-first task model, Capacitor SQLite, speech adapter, worker parsing, APK and tests. | AI parsing and shipped-app usage need runtime/release confirmation. |
| 8 | WariMitra / Visavaa | 76 | Multi-service pilgrimage/safety product direction with frontend, geo and voice areas. | Duplicate lineage and safety/real-world claims require consolidation and confirmation. |
| 9 | ReplyPilot | 74 | Browser-extension product with backend, screenshots and explicit human-review positioning. | Limited test evidence and live deployment status. |
| 10 | TrackMyClass | 73 | Face-recognition attendance implementation with API/dashboard/data paths and tests. | Related duplicate repo; privacy, consent and biometric reliability must be scoped carefully. |
| 11 | Cyber AI Fusion / HoneyWell-Hackathon- | 71 | Frontend/backend plus ML/report structure provides a credible security-analytics lab case study. | Synthetic data and benchmark provenance need verification; avoid broad cyber claims. |
| 12 | Sign_to_english recognition experiment | 69 | Inspectable data-collection and training scripts, 23 classes, 344 clips and generated training report. | Narrow experiment; distinguish from the newer Signvision fork and verify authorship. |
| 13 | bhashatalk | 68 | Clear real-time multilingual chat architecture with WebSockets, translation and Firestore. | Documentation/deployment proof is lighter than the top group. |
| 14 | website-to-apk | 67 | Useful developer workflow with static WebView/APK generation and GitHub Actions direction. | Production output, security model and user adoption unverified. |
| 15 | Mock-Interview-Platform | 66 | Broad product structure with frontend/backend/models/migrations. | Needs source-level feature verification and a narrower story. |
| 16 | OCR-engine | 65 | Focused FastAPI OCR service with tests and small, understandable scope. | Smaller feature surface; live demo and model provenance unverified. |
| 17 | ChromeExtensionForPdfs | 63 | Practical browser tooling direction with clear user problem. | Source completeness and maintained behaviour need a deeper pass. |
| 18 | EasyShopi | 61 | Product UI/source and a README-reported live URL. | Current deployment and stack claims are not yet independently verified. |
| 19 | ObjectDetectionGamefy | 58 | Interesting YOLO/game feedback experiment and leaderboard/test surface. | Committed certificate/key files and oversized model material are release blockers. |
| 20 | Python-FruitSlice | 56 | Demonstrable interactive learning project and profile-pinned work. | Primarily a learning/demo project, not a flagship engineering case study. |

## Showcase tiers

### Flagships

Use four case-study slots initially:

1. BluCare+.
2. SignVision, with an explicit “current system” versus “recognition experiment” evolution split.
3. BookMyMark.
4. MedBill.

WriterFlow is the first reserve flagship if one of those four lacks approved visuals or contribution evidence.

### Secondary showcases

Select six to eight after confirming ownership and assets:

- WriterFlow.
- Telegram Interview Prep Bot.
- MarkYourDay.
- WariMitra/Visavaa lineage.
- ReplyPilot.
- TrackMyClass.
- Cyber AI Fusion.
- BhashaTalk or website-to-apk.

### Engineering Lab

Place the remaining meaningful work in a searchable, filterable archive. Start with OCR-engine, Sign_to_english as an experiment, Mock Interview Platform, ChromeExtensionForPdfs, EasyShopi, ObjectDetectionGamefy after security cleanup, Python-FruitSlice, WebRTC, TicketXchange, DSA-Daily, Mindora and the RAG/medical experiments.

## Deliberate exclusions

Empty repositories, unchanged/duplicate lineages, tiny boilerplate/template repositories, private work, and projects with unresolved credentials are not primary showcase items. Exclusion is not deletion; the audit retains them so the final portfolio can honestly explain the selection filter.

