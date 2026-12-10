import { useEffect, useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import type { Project } from '../content/portfolio';

gsap.registerPlugin(useGSAP, ScrollTrigger, DrawSVGPlugin, MotionPathPlugin);

export function ArchitectureDemo({ projects }: { projects: Project[] }) {
  const [projectId, setProjectId] = useState(projects[0].id);
  const [activeStage, setActiveStage] = useState(0);
  const stageRef = useRef(0);
  const root = useRef<HTMLDivElement>(null);
  const project = projects.find((item) => item.id === projectId) ?? projects[0];
  const count = project.stages.length;
  const shapeY: Record<string, number[]> = {
    blucare: [112, 168, 112, 168, 112],
    signvision: [166, 110, 168, 110, 166],
    bookmymark: [150, 150, 95, 150, 150],
    medbill: [115, 115, 170, 170, 115],
  };
  const points = project.stages.map((_, i) => ({ x: 70 + i * 560 / Math.max(count - 1, 1), y: shapeY[project.id]?.[i] ?? 140 }));
  const route = points.map((p, i) => i ? `C ${(points[i - 1].x + p.x) / 2} ${points[i - 1].y}, ${(points[i - 1].x + p.x) / 2} ${p.y}, ${p.x} ${p.y}` : `M ${p.x} ${p.y}`).join(' ');
  const branches: Record<string, { path: string; label: string; x: number; y: number }> = {
    blucare: { path: 'M 350 112 C 385 42, 475 42, 490 168', label: 'CACHE PATH', x: 426, y: 45 },
    signvision: { path: 'M 490 110 C 510 48, 615 48, 630 166', label: 'EARLIER PIPELINE', x: 545, y: 40 },
    bookmymark: { path: 'M 210 150 C 270 238, 405 238, 490 150', label: 'BACKGROUND WORK', x: 318, y: 252 },
    medbill: { path: 'M 350 170 C 378 237, 489 237, 490 170', label: 'OFFLINE QUEUE', x: 410, y: 249 },
  };
  const branch = branches[project.id];

  useEffect(() => { setActiveStage(0); stageRef.current = 0; }, [projectId]);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const path = root.current?.querySelector<SVGPathElement>('.architecture-route');
      const packet = root.current?.querySelector<SVGCircleElement>('.architecture-packet');
      if (!path || !packet) return;
      const scene = gsap.timeline({ scrollTrigger: {
        trigger: root.current, start: 'top 76%', end: 'bottom 23%', scrub: 0.45,
        onUpdate: (trigger) => {
          const next = Math.min(count - 1, Math.floor(trigger.progress * count));
          if (next !== stageRef.current) { stageRef.current = next; setActiveStage(next); }
        },
      } });
      scene.fromTo(path, { drawSVG: '0%' }, { drawSVG: '100%', duration: 1, ease: 'none' }, 0);
      scene.fromTo('.architecture-node', { scale: 0.55, opacity: 0.25, transformOrigin: 'center center' }, { scale: 1, opacity: 1, stagger: 1 / count, duration: 1 / count, ease: 'power2.out' }, 0);
      scene.to(packet, { motionPath: { path, align: path, alignOrigin: [0.5, 0.5] }, opacity: 1, duration: 1, ease: 'none' }, 0);
      if (branch) scene.fromTo('.architecture-branch', { drawSVG: '0%', opacity: 0 }, { drawSVG: '100%', opacity: 0.7, duration: 0.3 }, 0.55);
      return () => scene.kill();
    });
    mm.add('(prefers-reduced-motion: no-preference) and (max-width: 680px)', () => {
      gsap.utils.toArray<HTMLElement>('.architecture-stage-list li').forEach((item) => {
        gsap.fromTo(item, { x: 9, opacity: 0.55 }, { x: 0, opacity: 1, ease: 'none', scrollTrigger: { trigger: item, start: 'top 88%', end: 'top 55%', scrub: 0.2 } });
      });
    });
    return () => mm.revert();
  }, { scope: root, dependencies: [projectId], revertOnUpdate: true });

  const selectStage = (index: number) => { stageRef.current = index; setActiveStage(index); };
  return <div className="architecture-demo" ref={root}>
    <div className="architecture-toolbar">
      <div><p className="mono-label">Illustrative system view</p><p className="architecture-note">Synthetic interaction · not connected to production services</p></div>
      <div className="architecture-projects" role="tablist" aria-label="Choose a project architecture">
        {projects.map((item, index) => <button key={item.id} id={`architecture-tab-${item.id}`} className={item.id === project.id ? 'architecture-project is-active' : 'architecture-project'} role="tab" aria-selected={item.id === project.id} aria-controls="architecture-panel" tabIndex={item.id === project.id ? 0 : -1} type="button" onClick={() => setProjectId(item.id)} onKeyDown={(event) => {
          if (!['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(event.key)) return;
          event.preventDefault();
          const direction = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : -1;
          const next = projects[(index + direction + projects.length) % projects.length];
          setProjectId(next.id);
          requestAnimationFrame(() => document.getElementById(`architecture-tab-${next.id}`)?.focus());
        }}>{item.name}</button>)}
      </div>
    </div>
    <div className="architecture-body">
      <div className="architecture-visual">
        <svg viewBox="0 0 700 290" role="img" aria-label={`${project.name} architecture illustration with ${count} stages`}>
          <path className="architecture-route-ghost" d={route} />
          <path className="architecture-route" d={route} />
          {branch && <><path className="architecture-branch" d={branch.path} /><text className="architecture-branch-label" x={branch.x} y={branch.y} textAnchor="middle">{branch.label}</text></>}
          <circle className="architecture-packet" r="6" cx="0" cy="0" />
          {points.map((p, index) => <g key={project.stages[index].label} className={index === activeStage ? 'architecture-node is-active' : 'architecture-node'}>
            <circle cx={p.x} cy={p.y} r="24" /><circle className="architecture-node-core" cx={p.x} cy={p.y} r="5" />
            <text x={p.x} y={p.y + (index % 2 ? -42 : 48)} textAnchor="middle">{String(index + 1).padStart(2, '0')} / {project.stages[index].label}</text>
          </g>)}
        </svg>
        <ol className="architecture-stage-list" aria-label={`${project.name} stages`}>
          {project.stages.map((stage, index) => <li key={stage.label}><button type="button" className={index === activeStage ? 'is-active' : ''} aria-pressed={index === activeStage} onClick={() => selectStage(index)}><span>{String(index + 1).padStart(2, '0')}</span><span><strong>{stage.label}</strong><small>{stage.detail}</small></span></button></li>)}
        </ol>
      </div>
      <div id="architecture-panel" className="architecture-detail" role="tabpanel" tabIndex={0} aria-labelledby={`architecture-tab-${project.id}`} aria-live="polite">
        <p className="mono-label">{project.name} / {String(activeStage + 1).padStart(2, '0')}</p><h3>{project.stages[activeStage].label}</h3><p>{project.stages[activeStage].detail}</p>
        <div className="architecture-controls"><button type="button" onClick={() => selectStage(Math.max(0, activeStage - 1))} disabled={activeStage === 0}>Previous</button><button type="button" onClick={() => selectStage(Math.min(count - 1, activeStage + 1))} disabled={activeStage === count - 1}>Next stage</button></div>
      </div>
    </div>
  </div>;
}
