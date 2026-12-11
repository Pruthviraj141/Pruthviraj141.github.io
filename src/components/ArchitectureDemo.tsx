import { useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { Project } from '../content/portfolio';
import './ArchitectureDemo.css';

gsap.registerPlugin(useGSAP, ScrollTrigger);

const recognitionStages = [
  { label: 'Collect landmarks', detail: 'The earlier recognition experiment collects landmark sequences.' },
  { label: 'Sequence frames', detail: 'Each training example contains 16 frames.' },
  { label: 'Train classifier', detail: 'The CPU training pipeline fits a model across 23 recognition classes.' },
];

function scenario(project: Project, alternate: boolean) {
  const stages = project.stages;
  const all = stages.map((_, index) => index);
  switch (project.id) {
    case 'signvision': {
      const chapter = alternate ? recognitionStages : stages.slice(0, 4);
      return { stages: chapter, path: chapter.map((_, i) => i), choices: ['Current translation', 'Earlier recognition'] };
    }
    case 'blucare':
      return { stages, path: alternate ? [0, 1, 2, 4] : all, fork: 3, choices: ['Rerank evidence', 'Use retrieved order'] };
    case 'bookmymark':
      return { stages, path: alternate ? [0, 1, 3, 4] : all, fork: 2, choices: ['Include enrichment', 'Skip enrichment'] };
    case 'medbill':
      return { stages, path: alternate ? [0, 1, 2] : all, choices: ['Reconnect and sync', 'Stay offline'] };
    default:
      return { stages, path: all, choices: [] };
  }
}

function Pipeline({ project, alternate }: { project: Project; alternate: boolean }) {
  const { stages, path, fork } = scenario(project, alternate);
  const [step, setStep] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const [vertical, setVertical] = useState(() => window.matchMedia('(max-width: 680px)').matches);
  const count = path.length;
  const active = path[step];

  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add({ mobile: '(max-width: 680px)', desktop: '(min-width: 681px)', motion: '(prefers-reduced-motion: no-preference)' }, (context) => {
      setVertical(Boolean(context.conditions?.mobile));
      if (!context.conditions?.motion) return;
      let previousScroll = window.scrollY;
      ScrollTrigger.create({
        trigger: root.current, start: 'top 70%', end: 'bottom 35%',
        onUpdate: ({ progress }) => {
          if (window.scrollY === previousScroll) return;
          previousScroll = window.scrollY;
          setStep(Math.round(progress * (count - 1)));
        },
      });
    });
    return () => media.revert();
  }, { scope: root, dependencies: [count], revertOnUpdate: true });

  const width = vertical ? 270 : 760;
  const height = vertical ? stages.length * 56 : 192;
  const points = stages.map((_, i) => vertical
    ? { x: i === fork ? 74 : 32, y: 28 + i * 56 }
    : { x: 76 + i * 608 / Math.max(stages.length - 1, 1), y: i === fork ? 54 : 116 });
  const edge = (from: number, to: number) => {
    const a = points[from], b = points[to];
    const x = (a.x + b.x) / 2, y = (a.y + b.y) / 2;
    return vertical
      ? `M ${a.x} ${a.y} C ${a.x} ${y}, ${b.x} ${y}, ${b.x} ${b.y}`
      : `M ${a.x} ${a.y} C ${x} ${a.y}, ${x} ${b.y}, ${b.x} ${b.y}`;
  };
  const edges = stages.slice(1).map((_, i) => [i, i + 1]);
  if (fork !== undefined) edges.push([fork - 1, fork + 1]);

  return <div ref={root} className="architecture-body">
    <div className="architecture-visual">
      <svg className="pipeline-map" viewBox={`0 0 ${width} ${height}`} role="group" aria-label={`${project.name} stages`}>
        {edges.map(([from, to]) => {
          const index = path.indexOf(from);
          const included = index >= 0 && path[index + 1] === to;
          return <path key={`${from}-${to}`} className={included ? 'pipeline-edge' : 'pipeline-edge bypassed'} d={edge(from, to)} />;
        })}
        {points.map(({ x, y }, i) => {
          const index = path.indexOf(i);
          const label = stages[i].label;
          return <g key={label} transform={`translate(${x} ${y})`} className="pipeline-stop" role="button"
            aria-label={label} aria-pressed={active === i} aria-disabled={index < 0} tabIndex={index < 0 ? -1 : 0}
            onClick={() => index >= 0 && setStep(index)} onKeyDown={event => {
              if (index >= 0 && (event.key === 'Enter' || event.key === ' ')) {
                event.preventDefault();
                setStep(index);
              }
            }}>
            <rect x={vertical ? -24 : -72} y="-24" width={vertical ? width - x + 24 : 144} height={vertical ? 48 : 68} fill="transparent" />
            <circle className="pipeline-ring" r="12" />
            <text x={vertical ? 24 : 0} y={vertical ? 5 : 37} textAnchor={vertical ? 'start' : 'middle'}>{label}</text>
          </g>;
        })}
        <circle className="pipeline-packet" cx={points[active].x} cy={points[active].y} r="6" />
      </svg>
    </div>
    <div className="architecture-detail">
      <div aria-live="polite" aria-atomic="true"><p className="mono-label">{project.name} / {step + 1} of {count}</p>
        <h3>{stages[active].label}</h3><p>{stages[active].detail}</p></div>
      <div className="architecture-controls">
        <button type="button" disabled={step === 0} onClick={() => setStep(step - 1)}>Previous</button>
        <button type="button" disabled={step === count - 1} onClick={() => setStep(step + 1)}>Next stage</button>
      </div>
    </div>
  </div>;
}

function ProjectPanel({ project }: { project: Project }) {
  const [alternate, setAlternate] = useState(false);
  const { choices } = scenario(project, alternate);
  return <div id="architecture-panel" role="tabpanel" aria-labelledby={`architecture-tab-${project.id}`}>
    {choices.length > 0 && <div className="pipeline-choices" role="group" aria-label={`${project.name} workflow`}>
      {choices.map((label, i) => <button key={label} type="button" aria-pressed={alternate === Boolean(i)} onClick={() => setAlternate(Boolean(i))}>{label}</button>)}
    </div>}
    <Pipeline key={String(alternate)} project={project} alternate={alternate} />
  </div>;
}

export function ArchitectureDemo({ projects }: { projects: Project[] }) {
  const [projectId, setProjectId] = useState(projects[0].id);
  const project = projects.find(item => item.id === projectId) ?? projects[0];
  return <div className="architecture-demo">
    <div className="architecture-toolbar">
      <div><p className="mono-label">Illustrative system view</p><p className="architecture-note">Synthetic interaction · not connected to production services</p></div>
      <div className="architecture-projects" role="tablist" aria-label="Choose a project architecture">
        {projects.map((item, index) => <button key={item.id} id={`architecture-tab-${item.id}`} className={item.id === project.id ? 'architecture-project is-active' : 'architecture-project'} role="tab" aria-selected={item.id === project.id} aria-controls="architecture-panel" tabIndex={item.id === project.id ? 0 : -1} type="button" onClick={() => setProjectId(item.id)} onKeyDown={(event) => {
          if (!['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(event.key)) return;
          event.preventDefault();
          const direction = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : -1;
          const next = projects[(index + direction + projects.length) % projects.length];
          setProjectId(next.id);
          document.getElementById(`architecture-tab-${next.id}`)?.focus();
        }}>{item.name}</button>)}
      </div>
    </div>
    <ProjectPanel key={project.id} project={project} />
  </div>;
}
