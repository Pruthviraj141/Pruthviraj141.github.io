import { useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import type { Project } from '../content/portfolio';

type LabProject = { name: string; repo: string };
type Props = { toolkit: { id: string; label: string; description: string; technologies: string[]; projects: string[] }[]; projects: Project[]; labProjects: LabProject[] };

export function EngineeringMap({ toolkit, projects, labProjects }: Props) {
  const [selected, setSelected] = useState(toolkit[0].id);
  const [technology, setTechnology] = useState<string | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const layer = toolkit.find((item) => item.id === selected) ?? toolkit[0];

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo('.toolkit-detail', { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.28, ease: 'power2.out' });
      gsap.fromTo('.technology-control', { y: 12, opacity: .6 }, { y: 0, opacity: 1, stagger: .06, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top 85%', end: 'top 35%', scrub: true } });
    });
    return () => mm.revert();
  }, { scope: root, dependencies: [selected], revertOnUpdate: true });

  return (
    <div className="toolkit-map" ref={root}>
      <div className="toolkit-layers" role="tablist" aria-label="Engineering toolkit layers">
        {toolkit.map((item, index) => (
          <button
            id={`toolkit-tab-${item.id}`}
            type="button"
            role="tab"
            aria-selected={item.id === selected}
            aria-controls="toolkit-panel"
            tabIndex={item.id === selected ? 0 : -1}
            className={item.id === selected ? 'toolkit-layer is-active' : 'toolkit-layer'}
            key={item.id}
            onClick={() => { setSelected(item.id); setTechnology(null); }}
            onKeyDown={(event) => {
              if (event.key !== 'ArrowRight' && event.key !== 'ArrowDown' && event.key !== 'ArrowLeft' && event.key !== 'ArrowUp') return;
              event.preventDefault();
              const direction = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : -1;
              const next = toolkit[(index + direction + toolkit.length) % toolkit.length];
              setSelected(next.id); setTechnology(null);
              requestAnimationFrame(() => document.getElementById(`toolkit-tab-${next.id}`)?.focus());
            }}
          >
            <span className="toolkit-layer-index">{String(index + 1).padStart(2, '0')}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </div>
      <div id="toolkit-panel" className="toolkit-detail" role="tabpanel" tabIndex={0} aria-labelledby={`toolkit-tab-${layer.id}`} aria-live="polite">
        <p className="mono-label">Selected layer</p>
        <h3>{layer.label}</h3>
        <p className="toolkit-description">{layer.description}</p>
        <div className="toolkit-tech-list">
          {layer.technologies.map((name) => {
            const mark = marks[name];
            const image = mark && markSrc(mark);
            const isWideMark = name === 'ChromaDB';
            return <button className="technology-control" type="button" aria-pressed={technology === name} onClick={() => setTechnology(technology === name ? null : name)} key={name}>{image && <img className={isWideMark ? 'technology-mark-wide' : undefined} src={image} width={isWideMark ? 34 : 23} height={23} alt="" loading="lazy" />}<span>{name}</span></button>;
          })}
        </div>
        <div className="toolkit-projects">
          <p className="mono-label">{technology ? technology + ' / project evidence' : 'Seen in these projects'}</p>
          {technology && !projects.some(item => item.stack.includes(technology) || technology === 'Python' && item.stack.includes('FastAPI') || technology === 'SQLite' && item.stack.some(s => s.includes('SQLite'))) && <p className="technology-note">Included in my resume toolkit. Explore the source repositories for individual implementations.</p>}
          <div className="toolkit-project-links">
            {(technology ? projects.filter(item => item.stack.some(stack => stack === technology || (technology === 'SQLite' && stack.includes('SQLite')) || (technology === 'LangChain' && stack === 'LangChain') || (technology === 'Python' && stack === 'FastAPI'))).map(item => item.name) : layer.projects).map((name) => {
              const project = projects.find((item) => item.name === name || item.id === name.toLowerCase());
              const labProject = labProjects.find((item) => item.name === name);
              return <a href={project?.repo ?? labProject?.repo ?? '#lab'} target={project || labProject ? '_blank' : undefined} rel={project || labProject ? 'noreferrer' : undefined} key={name}>{name}</a>;
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export const marks: Record<string, string> = {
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
