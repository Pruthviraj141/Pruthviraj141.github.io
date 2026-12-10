import { useEffect, useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import type { Project } from '../content/portfolio';

type Props = { projects: Project[] };

export function ArchitectureDemo({ projects }: Props) {
  const [projectId, setProjectId] = useState(projects[0].id);
  const [activeStage, setActiveStage] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const project = projects.find((item) => item.id === projectId) ?? projects[0];

  useEffect(() => setActiveStage(0), [projectId]);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo('.architecture-detail', { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.28, ease: 'power2.out' });
      gsap.fromTo('.architecture-path', { strokeDashoffset: 240 }, { strokeDashoffset: 0, duration: 0.55, ease: 'power2.out' });
    });
    return () => mm.revert();
  }, { scope: root, dependencies: [projectId, activeStage], revertOnUpdate: true });

  return (
    <div className="architecture-demo" ref={root}>
      <div className="architecture-toolbar">
        <div>
          <p className="mono-label">Illustrative system view</p>
          <p className="architecture-note">Synthetic interaction · not connected to production services</p>
        </div>
        <div className="architecture-projects" role="tablist" aria-label="Choose a project architecture">
          {projects.map((item, index) => (
            <button
              id={`architecture-tab-${item.id}`}
              className={item.id === project.id ? 'architecture-project is-active' : 'architecture-project'}
              key={item.id}
              onClick={() => setProjectId(item.id)}
              onKeyDown={(event) => {
                if (event.key !== 'ArrowRight' && event.key !== 'ArrowDown' && event.key !== 'ArrowLeft' && event.key !== 'ArrowUp') return;
                event.preventDefault();
                const direction = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : -1;
                const next = projects[(index + direction + projects.length) % projects.length];
                setProjectId(next.id);
                requestAnimationFrame(() => document.getElementById(`architecture-tab-${next.id}`)?.focus());
              }}
              role="tab"
              aria-selected={item.id === project.id}
              aria-controls="architecture-panel"
              tabIndex={item.id === project.id ? 0 : -1}
              type="button"
            >
              {item.name}
            </button>
          ))}
        </div>
      </div>
      <div className="architecture-body">
        <div className="architecture-visual" aria-label={`${project.name} architecture illustration`} role="img">
          <svg viewBox="0 0 700 300" aria-hidden="true">
            <path className="architecture-path" d="M54 150 H646" fill="none" stroke="var(--brass)" strokeWidth="1.5" strokeDasharray="240" />
            {project.stages.map((stage, index) => {
              const x = 54 + index * (592 / Math.max(project.stages.length - 1, 1));
              const active = index <= activeStage;
              return (
                  <g
                    key={stage.label}
                    className={active ? 'architecture-node is-active' : 'architecture-node'}
                    onClick={() => setActiveStage(index)}
                  >
                  <circle cx={x} cy="150" r={active ? 16 : 12} />
                  <text x={x} y="194" textAnchor="middle">{String(index + 1).padStart(2, '0')}</text>
                  <text className="architecture-node-label" x={x} y="112" textAnchor="middle">{stage.label}</text>
                </g>
              );
            })}
          </svg>
          <ol className="architecture-stage-list" aria-label={`${project.name} stages`}>
            {project.stages.map((stage, index) => (
              <li key={stage.label}>
                <button type="button" className={index === activeStage ? 'is-active' : ''} aria-pressed={index === activeStage} onClick={() => setActiveStage(index)}>
                  <span>{String(index + 1).padStart(2, '0')}</span>
                  <span><strong>{stage.label}</strong><small>{stage.detail}</small></span>
                </button>
              </li>
            ))}
          </ol>
        </div>
        <div id="architecture-panel" className="architecture-detail" role="tabpanel" tabIndex={0} aria-labelledby={`architecture-tab-${project.id}`} aria-live="polite">
          <p className="mono-label">{project.name} / {String(activeStage + 1).padStart(2, '0')}</p>
          <h3>{project.stages[activeStage].label}</h3>
          <p>{project.stages[activeStage].detail}</p>
          <div className="architecture-controls">
            <button type="button" onClick={() => setActiveStage(Math.max(0, activeStage - 1))} disabled={activeStage === 0}>Previous</button>
            <button type="button" onClick={() => setActiveStage(Math.min(project.stages.length - 1, activeStage + 1))} disabled={activeStage === project.stages.length - 1}>Next stage</button>
          </div>
        </div>
      </div>
    </div>
  );
}
