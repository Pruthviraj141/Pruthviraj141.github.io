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
  stackUsage?: { label: string; detail: string }[];
  categories: string[];
  repo: string;
  metrics?: { label: string; value: string; note: string }[];
  stages: { label: string; detail: string }[];
};

export const profile = {
  name: 'Pruthviraj Gavhane',
  role: 'AI & Software Engineer',
  statement:
    'I build useful software, from AI tools to everyday apps.',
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
    type: 'AI healthcare assistant',
    summary: 'A RAG system that checks risk, finds relevant health information and shows its sources.',
    problem: 'Health questions need careful handling. The system must spot urgent cases and make its sources clear.',
    contribution: 'I worked on the LangGraph flow, search, safety checks, citations, storage and evaluation.',
    approach: 'It checks risk first, searches Qdrant, reranks results when needed, then validates citations before answering.',
    tradeoff: 'Clear sources and safe fallback matter more here than one fast, hard-to-check model call.',
    status: 'Flagship · reported benchmarks',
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
    type: 'Sign language tools',
    summary: 'Two related experiments: translating text into sign output and recognising signs from video.',
    problem: 'Sign translation needs more than word lookup. Meaning, sign order and output must work together.',
    contribution: 'The newer project has a React Native app and NLP/search services. The earlier one has a sign recognition training pipeline.',
    approach: 'The translation work builds meaning from text before creating sign output. The earlier model uses 16-frame landmark sequences across 23 classes.',
    tradeoff: 'I show the two versions separately because they solve different parts of the problem.',
    status: 'Flagship · two project stages',
    stack: ['React Native', 'SiGML', 'MediaPipe', 'Python', 'NLP', 'SVM'],
    stackUsage: [
      { label: 'Translation', detail: 'React Native app · NLP interprets input · SiGML drives avatar signs' },
      { label: 'Recognition', detail: 'Python training · MediaPipe hand landmarks · SVM sign classifier' },
    ],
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
    type: 'Bookmarks across devices',
    summary: 'Save links from your browser or phone and find them later on any device.',
    problem: 'Saved links often lose their context and are hard to find on another device.',
    contribution: 'I built browser and Android sharing, the app UI, SQLite storage, Supabase sync and AI-based link details.',
    approach: 'The app saves a link first, then adds details and categories in the background. Search helps find it later.',
    tradeoff: 'Saving works right away; AI enrichment can finish later.',
    status: 'Flagship · implementation in repository',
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
    type: 'Offline billing app',
    summary: 'Create bills and keep working even when the internet is down.',
    problem: 'Billing should not stop just because the shop has lost its connection.',
    contribution: 'I worked on local SQLite storage, sync queues, the API and receipt printer support.',
    approach: 'Bills are saved on the device first. Pending changes sync to the API when the connection returns.',
    tradeoff: 'Offline use makes syncing more complex, but keeps billing available.',
    status: 'Flagship · implementation in repository',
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
    description: 'Languages and core programming concepts.',
    technologies: ['Python', 'Java', 'SQL', 'TypeScript', 'JavaScript', 'DSA', 'OOP', 'DBMS'],
    projects: ['SignVision', 'BookMyMark', 'MedBill', 'TrackMyClass'],
  },
  {
    id: 'intelligence',
    label: 'AI, ML & GenAI',
    description: 'Models, search and language tools for AI features.',
    technologies: ['LangGraph', 'LangChain', 'RAG', 'PyTorch', 'scikit-learn', 'Hugging Face', 'Sentence Transformers', 'MediaPipe', 'NLP'],
    projects: ['BluCare+', 'SignVision', 'Mindora', 'Cyber AI Fusion'],
  },
  {
    id: 'backend',
    label: 'Backend & APIs',
    description: 'Services, APIs and integrations.',
    technologies: ['FastAPI', 'REST APIs', 'Hono', 'Cloudflare Workers', 'Telegram bots', 'Express', 'Zod'],
    projects: ['BluCare+', 'BookMyMark', 'MedBill', 'BhashaTalk'],
  },
  {
    id: 'data',
    label: 'Data & storage',
    description: 'Databases for search, offline use and sync.',
    technologies: ['MySQL', 'SQLite', 'Firestore', 'Supabase', 'Qdrant', 'ChromaDB'],
    projects: ['BluCare+', 'BookMyMark', 'MedBill', 'MarkYourDay'],
  },
  {
    id: 'client',
    label: 'Frontend & mobile',
    description: 'Web and mobile interfaces.',
    technologies: ['React', 'React Native', 'Capacitor', 'TypeScript', 'WebSockets', 'Next.js', 'Tailwind CSS'],
    projects: ['SignVision', 'BookMyMark', 'WriterFlow', 'BhashaTalk'],
  },
  {
    id: 'cloud',
    label: 'Cloud & infrastructure',
    description: 'Tools for building and running software.',
    technologies: ['Git', 'GitHub', 'Docker', 'AWS EC2', 'AWS S3', 'Linux', 'GitHub Actions'],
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
  { title: 'My YouTube and Spotify Android apps', note: 'Build notes', date: 'Recent', kind: 'Build log', url: 'https://medium.com/@pruthvigavhane/turned-youtube-spotify-and-yt-music-into-my-own-android-apps-8e7bb3b930ee' },
  { title: 'Getting started with BookMyMark', note: 'Product guide', date: 'Nov 2, 2026', kind: 'Guide', url: 'https://medium.com/@pruthvigavhane/how-to-install-bookmymark-chrome-extension-android-app-25d3dbf34991' },
  { title: 'Building an app people use', note: 'Notes on product building', date: 'Nov 1, 2026', kind: 'Reflection', url: 'https://medium.com/@pruthvigavhane/anyone-can-build-an-app-building-one-people-actually-use-is-different-745d247964bd' },
  { title: 'Gesture-Controlled Fruit Ninja', note: 'Medium · Aug 26, 2025', date: 'Aug 26, 2025', kind: 'Experiment', url: 'https://medium.com/@pruthvigavhane/gesture-controlled-fruit-ninja-36f2806790bd' },
];
