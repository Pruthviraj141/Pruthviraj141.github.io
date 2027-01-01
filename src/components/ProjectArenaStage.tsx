import { useEffect, useRef, useState } from 'react';
import { arenaProjects } from './ProjectArena';
import { createArenaMotion } from '../animations/arenaMotion';
import artwork from '../content/project-artwork.json';
import { useAutoBrowse } from '../hooks/useAutoBrowse';

export default function ProjectArenaStage() {
  const host = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const motion = useRef<ReturnType<typeof createArenaMotion> | null>(null);
  const [active, setActive] = useState(0);
  const [loaded, setLoaded] = useState<number[]>([0, 1, 2, arenaProjects.length - 1, arenaProjects.length - 2]);
  const selected = arenaProjects[active];
  const autoplay = useAutoBrowse(root, () => motion.current?.advance(), 8000, () => motion.current?.pauseAutoplay());
  useEffect(() => {
    if (!host.current) return;
    motion.current = createArenaMotion(host.current, index => {
      setActive(index);
      setLoaded(previous => [...new Set([...previous, ...[-2,-1,0,1,2].map(offset => (index + offset + arenaProjects.length) % arenaProjects.length)])]);
    });
    return () => { motion.current?.destroy(); motion.current = null; };
  }, []);
  const art = (repo: string) => artwork.find(a => a.repo === repo)!;
  return <div className="project-arena" ref={root}>
    <div className="arena-topline"><span>THE PROJECT COLLECTION</span><a href="#arena-all" onClick={() => { const directory = document.getElementById('arena-all'); if (directory instanceof HTMLDetailsElement) directory.open = true; }}>Browse all {arenaProjects.length} projects ↓</a></div>
    <div className="arena-stage" ref={host} role="group" aria-roledescription="carousel" aria-label="Project Arena" tabIndex={0}
      onKeyDown={event => {
        const { key, target } = event;
        if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(key)) return;
        event.preventDefault();
        if (key === 'Home') motion.current?.select(0, true);
        else if (key === 'End') motion.current?.select(arenaProjects.length - 1, true);
        else motion.current?.step(key === 'ArrowRight' ? 1 : -1, true);
        if (target instanceof HTMLElement && target.hasAttribute('data-arena-card')) motion.current?.focusActive();
      }}>
      <div className="arena-orbit" aria-hidden="true" />
      {arenaProjects.map((p, index) => <button type="button" data-arena-card className="arena-card" key={p.repo} aria-label={`Select ${p.name}`} aria-pressed={index === active} tabIndex={index === active ? 0 : -1} onClick={() => motion.current?.select(index)}>
        <div className="arena-card-art">{loaded.includes(index) && <img src={`${import.meta.env.BASE_URL}project-art/${art(p.repo).id}.svg`} alt="" width="800" height="560" decoding="async" fetchPriority={index===active?'high':'low'} draggable={false} onError={event=>{event.currentTarget.style.visibility='hidden';}} />}</div>
        <div className="arena-card-caption"><span>{p.type}</span><strong>{p.name}</strong><span className="arena-card-number">{String(index + 1).padStart(2, '0')}</span></div>
      </button>)}
    </div>
    <div className="arena-bottom"><div className="arena-description" aria-live={autoplay.paused?'polite':'off'} aria-atomic="true"><span className="mono-label">{String(active + 1).padStart(2, '0')} / SELECTED PROJECT</span><h3>{selected.name}</h3><p>{selected.note}</p><div className="arena-stack">{art(selected.repo).technologies.map(t => <span key={t}>{t}</span>)}</div><a href={selected.repo} target="_blank" rel="noreferrer">Explore repository ↗</a></div>
      <div className="arena-navigation"><div><button type="button" aria-label="Previous arena project" onClick={() => motion.current?.step(-1)}>←</button><span>{String(active + 1).padStart(2, '0')} / {arenaProjects.length}</span><button type="button" aria-label="Next arena project" onClick={() => motion.current?.step(1)}>→</button></div><small>Drag to explore · ← → to navigate</small></div></div>
    <p className="arena-art-note">Original conceptual artwork derived from repository source. Illustrations, not product screenshots.</p>
    <button type="button" className="autobrowse-control" aria-label={autoplay.paused?'Play automatic projects':'Pause automatic projects'} aria-pressed={!autoplay.paused} disabled={autoplay.reduced} onClick={autoplay.toggle}>{autoplay.reduced?'Automatic browsing off — reduced motion':autoplay.paused?'Play automatic browsing ▷':'Pause automatic browsing Ⅱ'}</button>
    <details className="arena-build-details"><summary>Inside this project</summary><p>{art(selected.repo).headline} — {selected.note}</p><span className="mono-label">Implementation evidence</span><div>{art(selected.repo).evidence.map(source=><a href={source.url} target="_blank" rel="noreferrer" key={source.path}>{source.path} ↗</a>)}</div></details>
    <details id="arena-all" className="arena-directory"><summary>All projects <span>{arenaProjects.length} experiments & builds</span></summary><div>{arenaProjects.map((p,index) => <div key={p.repo}><button type="button" aria-pressed={index === active} onClick={() => { motion.current?.select(index); host.current?.focus({ preventScroll: true }); }}>{String(index+1).padStart(2,'0')}<span>{p.name}</span></button><a href={p.repo} target="_blank" rel="noreferrer" aria-label={`${p.name} repository`}>GitHub ↗</a></div>)}</div></details>
  </div>;
}
