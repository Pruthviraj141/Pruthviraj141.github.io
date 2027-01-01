import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import type { Project } from '../content/portfolio';
import { EnhancementBoundary } from './EnhancementBoundary';
import { useSectionLayout } from '../hooks/useSectionLayout';
const Exhibition = lazy(() => import('./ArchitectureDemo').then(module => ({ default: module.ArchitectureDemo })));
export function ArchitectureExhibition({ projects }: { projects: Project[] }) {
  const root = useRef<HTMLDivElement>(null);
  useSectionLayout(root);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { setNear(true); observer.disconnect(); } }, { rootMargin: '750px 0px' });
    if (root.current) observer.observe(root.current);
    return () => observer.disconnect();
  }, []);
  const fallback = <div className="exhibition-placeholder"><p>Explore the engineering behind the projects.</p><p>Choose a system, follow a scenario, inspect its source.</p>{projects.map(p => <a key={p.id} href={p.repo} target="_blank" rel="noreferrer">{p.name} source ↗ </a>)}</div>;
  return <div className="exhibition-shell" ref={root}><EnhancementBoundary fallback={fallback}>{near ? <Suspense fallback={fallback}><Exhibition projects={projects} /></Suspense> : fallback}</EnhancementBoundary></div>;
}
