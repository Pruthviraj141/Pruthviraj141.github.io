import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import type { Project } from '../content/portfolio';
import { EnhancementBoundary } from './EnhancementBoundary';
import { useSectionLayout } from '../hooks/useSectionLayout';

export type SkillsProps = { toolkit: { id: string; label: string; description: string; technologies: string[]; projects: string[] }[]; projects: Project[]; labProjects: { name: string; repo: string }[] };
const SkillArena = lazy(() => import('./SkillArena'));
export function EngineeringMap(props: SkillsProps) {
  const root = useRef<HTMLDivElement>(null);
  useSectionLayout(root);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => { if(entry.isIntersecting){setNear(true);observer.disconnect();} },{rootMargin:'750px 0px'});
    if(root.current)observer.observe(root.current);
    return()=>observer.disconnect();
  },[]);
  const fallback = <div className="skills-fallback">{props.toolkit.map(group=><div key={group.id}><h3>{group.label}</h3><p>{group.technologies.join(' · ')}</p></div>)}</div>;
  return <div ref={root} className="skills-shell"><EnhancementBoundary fallback={fallback}>{near?<Suspense fallback={fallback}><SkillArena {...props}/></Suspense>:fallback}</EnhancementBoundary></div>;
}

export const marks: Record<string, string> = {
  JavaScript:'javascript',Express:'express',Zod:'zod','Next.js':'nextdotjs','Tailwind CSS':'tailwindcss','GitHub Actions':'githubactions',
  Java:'java','AWS EC2':'amazonwebservices','AWS S3':'amazonwebservices',Firestore:'firebase',
  Python: 'python', React: 'react', 'React Native': 'react', TypeScript: 'typescript',
  LangChain: 'langchain', LangGraph: 'langgraph', Qdrant:'qdrant', Redis:'redis', PyTorch: 'pytorch', FastAPI: 'fastapi',
  Hono: 'hono', Supabase: 'supabase', SQLite: 'sqlite', Docker: 'docker',
  Git: 'git', GitHub: 'github', Linux: 'linux', MySQL: 'mysql', Capacitor: 'capacitor',
  'Hugging Face': 'huggingface', 'scikit-learn': 'scikitlearn', 'Cloudflare Workers': 'cloudflare',
  SQL: 'sql', DSA: 'dsa', OOP: 'oop', DBMS: 'dbms', RAG: 'rag',
  'Sentence Transformers': 'sentence-transformers', 'REST APIs': 'rest-api',
  'Telegram bots': 'telegram', ChromaDB: 'chroma', WebSockets: 'websockets',
  SiGML: 'sigml', MediaPipe: 'mediapipe', NLP: 'nlp', SVM: 'svm',
};

export const markSrc = (mark: string) => `./marks/${mark}${mark === 'chroma' ? '.png' : '.svg'}`;
