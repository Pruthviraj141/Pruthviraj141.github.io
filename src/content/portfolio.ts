export type Project = {
  id: string;
  number: string;
  name: string;
  type: string;
  summary: string;
  problem: string;
  contribution: string;
  approach: string;
  tradeoff: string;
  status: string;
  stack: string[];
  categories: string[];
  repo: string;
  metrics?: { label: string; value: string; note: string }[];
  stages: { label: string; detail: string }[];
};

export const profile = {
  name: 'Pruthviraj Gavhane',
  role: 'AI & Software Engineer',
  statement:
    'I build intelligent systems and useful digital products with a bias toward clarity, evidence and thoughtful engineering.',
  email: 'pruthviraj.22420262@gmail.com',
  phone: '+91 9834529872',
  links: {
    github: 'https://github.com/Pruthviraj141',
    linkedin: 'https://www.linkedin.com/in/pruthviraj-gavhane/',
    medium: 'https://medium.com/@pruthvigavhane',
    leetcode: 'https://leetcode.com/u/pruthvigavhane/',
    resume: './Pruthviraj_Resume.pdf',
  },
};

export const projects: Project[] = [
  {
    id: 'blucare',
    number: '01',
    name: 'BluCare+',
    type: 'Agentic healthcare triage',
    summary: 'A safety-aware RAG system that turns a health question into an evidence-grounded triage conversation.',
    problem: 'A conversational health interface needs to route risk before it tries to be helpful, then keep retrieval, synthesis and sources traceable.',
    contribution: 'The repository shows work across the LangGraph workflow, retrieval services, safety routing, citation validation, persistence and evaluation paths.',
    approach: 'The system routes a message through safety and intent logic, retrieves from Qdrant, optionally reranks with a CrossEncoder, assembles evidence and validates citations before synthesis.',
    tradeoff: 'The design prioritises traceability and graceful degradation over a single fast but opaque model call.',
    status: 'Flagship · project-reported benchmarks',
    stack: ['LangGraph', 'FastAPI', 'Qdrant', 'CrossEncoder', 'Redis', 'React'],
    categories: ['AI & machine learning', 'Backend & APIs'],
    repo: 'https://github.com/Pruthviraj141/Blu-Care',
    metrics: [
      { label: 'Warm-cache p50', value: '35 ms', note: 'Project-reported benchmark' },
      { label: 'Warm-cache mean', value: '0.239 s', note: 'Project-reported benchmark' },
      { label: 'Evaluation run', value: '12 cases', note: 'One dated repository experiment' },
    ],
    stages: [
      { label: 'Safety screen', detail: 'Risk and emergency routing happen before retrieval.' },
      { label: 'Workflow graph', detail: 'LangGraph coordinates intake, intent, facilities and assessment states.' },
      { label: 'Retrieve', detail: 'Qdrant returns candidate evidence above a configured threshold.' },
      { label: 'Rerank', detail: 'A CrossEncoder can reorder the candidate context for the query.' },
      { label: 'Cite & respond', detail: 'Evidence is assembled and citations are validated before synthesis.' },
    ],
  },
  {
    id: 'signvision',
    number: '02',
    name: 'SignVision',
    type: 'Bidirectional sign-language systems',
    summary: 'A project lineage exploring language processing, sign lookup, SiGML and recognition as two distinct engineering chapters.',
    problem: 'Translation is not just a word lookup: meaning, sequence, sign assets and output form all have to stay connected.',
    contribution: 'The current repository contains a React Native client, backend NLP/search services, sign data and tests; the earlier experiment contains an inspectable training pipeline.',
    approach: 'The newer direction frames language into semantic structures and sign output. The earlier CPU experiment collects 16-frame landmark sequences and trains a 23-class model.',
    tradeoff: 'The portfolio keeps the implementations separate so a newer multimodal direction is not confused with the older recognition benchmark.',
    status: 'Flagship · evolution shown explicitly',
    stack: ['React Native', 'SiGML', 'MediaPipe', 'Python', 'NLP', 'SVM'],
    categories: ['AI & machine learning', 'Frontend & mobile'],
    repo: 'https://github.com/Pruthviraj141/Signvision',
    metrics: [
      { label: 'Recognition classes', value: '23', note: 'Training artifact snapshot' },
      { label: 'Training clips', value: '344', note: 'Training artifact snapshot' },
      { label: 'Dictionary', value: '1,500+', note: 'Repository-documented claim' },
    ],
    stages: [
      { label: 'Language input', detail: 'Text or speech enters the selected translation direction.' },
      { label: 'Semantic frame', detail: 'The current NLP path models subject, tense, negation and sentence type.' },
      { label: 'Sign lookup', detail: 'Sign data and a SiGML compiler turn meaning into a sequence.' },
      { label: 'Avatar output', detail: 'The newer direction compiles a sign sequence for an avatar renderer.' },
      { label: 'Recognition chapter', detail: 'The original experiment is kept separate: landmarks → 23-class model.' },
    ],
  },
  {
    id: 'bookmymark',
    number: '03',
    name: 'BookMyMark',
    type: 'Cross-device bookmark system',
    summary: 'Save a link wherever it appears, then let enrichment and synchronisation happen behind the scenes.',
    problem: 'A bookmark is captured in a moment, but its useful context often arrives later and across different devices.',
    contribution: 'The source spans browser clients, an Android share receiver, React/Capacitor UI, SQLite persistence, Supabase migrations, a worker and structured AI enrichment.',
    approach: 'A shared URL is normalised and saved first; metadata and categorisation are separate services, with realtime and full-text search represented in the database layer.',
    tradeoff: 'Immediate local capture is treated as more important than making the first save wait for AI enrichment.',
    status: 'Flagship · implementation evidence available',
    stack: ['React', 'Capacitor', 'SQLite', 'Supabase', 'Cloudflare Workers', 'Zod'],
    categories: ['Backend & APIs', 'Frontend & mobile', 'Developer tools'],
    repo: 'https://github.com/Pruthviraj141/BookMyMark',
    stages: [
      { label: 'Share URL', detail: 'A browser or Android share surface hands the link to the app.' },
      { label: 'Save now', detail: 'Normalisation and local persistence keep capture immediate.' },
      { label: 'Enrich later', detail: 'Metadata and structured AI classification run as a separate step.' },
      { label: 'Synchronise', detail: 'Supabase realtime and the worker architecture connect devices.' },
      { label: 'Search', detail: 'Weighted full-text search makes the saved collection useful again.' },
    ],
  },
  {
    id: 'medbill',
    number: '04',
    name: 'MedBill',
    type: 'Offline-first billing workflow',
    summary: 'A billing interface designed around the reality that a shop still needs to work when the network does not.',
    problem: 'A point-of-sale workflow cannot make the operator wait for connectivity before a transaction is safely recorded.',
    contribution: 'The repository contains native SQLite persistence, sync queues, D1 routes, idempotent order handling and an ESC/POS printer encoder.',
    approach: 'The frontend writes to a local database, tracks pending work in a sync queue and sends idempotent requests to a Cloudflare D1-backed API when connectivity returns.',
    tradeoff: 'The system accepts eventual synchronisation complexity to keep the primary billing action available offline.',
    status: 'Flagship · implementation evidence available',
    stack: ['React', 'Capacitor SQLite', 'Cloudflare Workers', 'D1', 'Hono', 'ESC/POS'],
    categories: ['Backend & APIs', 'Frontend & mobile', 'Data & storage'],
    repo: 'https://github.com/Pruthviraj141/MedBill',
    stages: [
      { label: 'Create bill', detail: 'A fictional sale is committed through the local application layer.' },
      { label: 'Persist locally', detail: 'Native SQLite keeps the transaction available without a network.' },
      { label: 'Queue sync', detail: 'The sync queue records pending work for a later attempt.' },
      { label: 'Reconnect', detail: 'A background sync pass sends pending records to the API.' },
      { label: 'Idempotent write', detail: 'The server avoids duplicate order insertion during retries.' },
    ],
  },
];

export const toolkit = [
  {
    id: 'foundations',
    label: 'Programming foundations',
    description: 'The languages and fundamentals used to reason about systems.',
    technologies: ['Python', 'Java', 'SQL', 'TypeScript', 'DSA', 'OOP', 'DBMS'],
    projects: ['SignVision', 'BookMyMark', 'MedBill', 'TrackMyClass'],
  },
  {
    id: 'intelligence',
    label: 'Intelligence & machine learning',
    description: 'Models, retrieval and language systems used to make software more capable.',
    technologies: ['LangGraph', 'LangChain', 'RAG', 'PyTorch', 'scikit-learn', 'Hugging Face', 'Sentence Transformers'],
    projects: ['BluCare+', 'SignVision', 'Mindora', 'Cyber AI Fusion'],
  },
  {
    id: 'backend',
    label: 'Backend & APIs',
    description: 'Service boundaries, integrations and durable workflows.',
    technologies: ['FastAPI', 'REST APIs', 'Hono', 'Cloudflare Workers', 'Telegram bots'],
    projects: ['BluCare+', 'BookMyMark', 'MedBill', 'BhashaTalk'],
  },
  {
    id: 'data',
    label: 'Data & storage',
    description: 'Storage decisions that support retrieval, offline work and synchronisation.',
    technologies: ['MySQL', 'SQLite', 'Firestore', 'Supabase', 'Qdrant', 'ChromaDB'],
    projects: ['BluCare+', 'BookMyMark', 'MedBill', 'MarkYourDay'],
  },
  {
    id: 'client',
    label: 'Frontend & mobile',
    description: 'Interfaces that make complex systems approachable and useful.',
    technologies: ['React', 'React Native', 'Capacitor', 'TypeScript', 'WebSockets'],
    projects: ['SignVision', 'BookMyMark', 'WriterFlow', 'BhashaTalk'],
  },
  {
    id: 'cloud',
    label: 'Cloud & infrastructure',
    description: 'The practical layer around shipping, operating and learning from software.',
    technologies: ['Git', 'GitHub', 'Docker', 'AWS EC2', 'AWS S3', 'Linux'],
    projects: ['BluCare+', 'BookMyMark', 'MedBill', 'WriterFlow'],
  },
];

export const labProjects = [
  { name: 'WriterFlow', type: 'Real-time collaboration', note: 'Yjs, Hocuspocus, Tiptap and Supabase persistence.', categories: ['Full-stack & backend'], repo: 'https://github.com/Pruthviraj141/Collaborative-Editor' },
  { name: 'Telegram Interview Prep Bot', type: 'Adaptive learning', note: 'Project defence prompts, spaced repetition and encrypted key handling.', categories: ['AI & machine learning', 'Automation'], repo: 'https://github.com/Pruthviraj141/Telegram-Interview-prep-bot' },
  { name: 'MarkYourDay', type: 'Offline task companion', note: 'Voice capture, local SQLite and a worker parser.', categories: ['Mobile applications', 'Automation'], repo: 'https://github.com/Pruthviraj141/Tasks' },
  { name: 'WariMitra / Visavaa', type: 'Pilgrimage assistance lineage', note: 'Related service and frontend repositories grouped as one product line.', categories: ['Full-stack & backend', 'AI & machine learning'], repo: 'https://github.com/Pruthviraj141/WariMitra' },
  { name: 'ReplyPilot', type: 'Browser extension', note: 'Human-reviewed AI reply assistance with extension and backend surfaces.', categories: ['Developer tools', 'AI & machine learning'], repo: 'https://github.com/Pruthviraj141/ReplyPilot' },
  { name: 'TrackMyClass', type: 'Attendance system', note: 'Face-recognition attendance implementation; privacy-sensitive claims kept narrow.', categories: ['AI & machine learning', 'Full-stack & backend'], repo: 'https://github.com/Pruthviraj141/TrackMyClass' },
  { name: 'Cyber AI Fusion', type: 'Security analytics experiment', note: 'ML, frontend and backend material using synthetic access-log data.', categories: ['AI & machine learning', 'Experiments'], repo: 'https://github.com/Pruthviraj141/HoneyWell-Hackathon-' },
  { name: 'BhashaTalk', type: 'Multilingual chat', note: 'FastAPI, React, WebSockets and translation service architecture.', categories: ['Full-stack & backend', 'AI & machine learning'], repo: 'https://github.com/Pruthviraj141/bhashatalk' },
  { name: 'OCR-engine', type: 'Focused API experiment', note: 'Small FastAPI OCR service with tests.', categories: ['Experiments', 'Full-stack & backend'], repo: 'https://github.com/Pruthviraj141/OCR-engine' },
  { name: 'Website to APK', type: 'Developer workflow', note: 'Static WebView/APK generation direction; release details need confirmation.', categories: ['Developer tools', 'Automation'], repo: 'https://github.com/Pruthviraj141/website-to-apk' },
  { name: 'Python FruitSlice', type: 'Interactive learning project', note: 'A demonstrable game-like experiment pinned on the public profile.', categories: ['Experiments'], repo: 'https://github.com/Pruthviraj141/Python-FruitSlice' },
  { name: 'Mock Interview Platform', type: 'Interview practice', note: 'Broad frontend/backend/model structure; feature scope remains under verification.', categories: ['AI & machine learning', 'Full-stack & backend'], repo: 'https://github.com/Pruthviraj141/Mock-Interview-Platform' },
  { name: 'Mindora', type: 'AI experiment', note: 'Repository-audited experiment; maturity and demonstrable scope remain under verification.', categories: ['AI & machine learning', 'Experiments'], repo: 'https://github.com/Pruthviraj141/Mindora-project' },
];

export const education = [
  { period: '2024 — 2027', title: 'B.Tech in Artificial Intelligence & Data Science', institution: 'Vishwakarma Institute of Information Technology, Pune', result: 'CGPA 8.85 / 10', detail: 'Expected · current programme' },
  { period: '2021 — 2024', title: 'Diploma in Computer Engineering', institution: 'Vidya Vikas Pratishthan Polytechnic, Solapur', result: '91.94%', detail: 'Completed' },
];

export const achievements = [
  { title: 'First Place', detail: 'Open Innovation Track · MIT Kurukshetra national-level hackathon · 2026', tone: 'burgundy' },
  { title: 'First Place', detail: 'Healthcare Domain · national hackathon organised by SIT Lonavala · 2026', tone: 'blue' },
  { title: 'Runner-Up', detail: 'Samarthya Project Competition · SKN College of Engineering', tone: 'brass' },
  { title: 'Top 5 Teams', detail: 'Socioathon · VIT Pune', tone: 'ink' },
  { title: 'Selected among top teams', detail: 'IEEE Synapse Hackathon · AISSMS College of Engineering, Pune', tone: 'brass' },
  { title: '300+ DSA problems', detail: 'Resume-reported across LeetCode and GeeksforGeeks', tone: 'blue' },
];

export const articles = [
  { title: 'Turned YouTube, Spotify and YT Music into My Own Android Apps', note: 'Medium profile listing', date: 'Recent', kind: 'Build log', url: 'https://medium.com/@pruthvigavhane/turned-youtube-spotify-and-yt-music-into-my-own-android-apps-8e7bb3b930ee' },
  { title: 'How to Install BookMyMark: Chrome Extension & Android App', note: 'Medium · Nov 2, 2026', date: 'Nov 2, 2026', kind: 'Product guide', url: 'https://medium.com/@pruthvigavhane/how-to-install-bookmymark-chrome-extension-android-app-25d3dbf34991' },
  { title: 'Anyone Can Build an App. Building App Which People Actually Use Is Different.', note: 'Medium · Nov 1, 2026', date: 'Nov 1, 2026', kind: 'Engineering reflection', url: 'https://medium.com/@pruthvigavhane/anyone-can-build-an-app-building-one-people-actually-use-is-different-745d247964bd' },
  { title: 'Gesture-Controlled Fruit Ninja', note: 'Medium · Aug 26, 2025', date: 'Aug 26, 2025', kind: 'Experiment', url: 'https://medium.com/@pruthvigavhane/gesture-controlled-fruit-ninja-36f2806790bd' },
];
