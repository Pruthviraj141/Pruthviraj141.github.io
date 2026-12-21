import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { labProjects } from '../content/portfolio';
import './ProjectArena.css';
import { EnhancementBoundary } from './EnhancementBoundary';
import { useSectionLayout } from '../hooks/useSectionLayout';

const Arena = lazy(() => import('./ProjectArenaStage'));
export const arenaProjects = [...labProjects].sort((a, b) => Number(b.name === 'Website to APK') - Number(a.name === 'Website to APK'));

export function ProjectArena() {
  const root = useRef<HTMLDivElement>(null);
  useSectionLayout(root);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setNear(true); observer.disconnect(); }
    }, { rootMargin: '450px' });
    if (root.current) observer.observe(root.current);
    return () => observer.disconnect();
  }, []);
  return <div ref={root} className="project-arena-shell">
    <EnhancementBoundary fallback={<ArenaFallback />}>{near ? <Suspense fallback={<ArenaFallback />}><Arena /></Suspense> : <ArenaFallback />}</EnhancementBoundary>
  </div>;
}
function ArenaFallback() {
  return <div className="arena-fallback"><p>Explore the project collection</p><a href="#arena-directory">Browse all projects ↓</a><div id="arena-directory">{arenaProjects.map(p => <a key={p.repo} href={p.repo} target="_blank" rel="noreferrer">{p.name} ↗</a>)}</div></div>;
}
