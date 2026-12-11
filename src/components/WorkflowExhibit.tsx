import { useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, Database, Network, Search, ShieldCheck, Bookmark, Languages, CloudUpload, ScanLine, Layers } from 'lucide-react';
import type { Project } from '../content/portfolio';
import './WorkflowExhibit.css';

gsap.registerPlugin(useGSAP, ScrollTrigger);
const recognition = [
  { label: 'Landmarks', detail: 'The original CPU recognition approach collects hand landmarks with MediaPipe.' },
  { label: '16 frames', detail: 'Landmark sequences form a temporal input for the classifier.' },
  { label: '23 classes', detail: 'The training artifact contains 344 clips across 23 recognition classes.' },
];
const identities = {
  blucare: { title: 'Evidence before answers.', icon: ShieldCheck, marks: ['LangGraph', 'Qdrant', 'Redis'], line: 'Screen → retrieve → ground the response' },
  signvision: { title: 'Meaning into movement.', icon: Languages, marks: ['Python', 'MediaPipe', 'SiGML'], line: 'Two engineering chapters. One accessibility goal.' },
  bookmymark: { title: 'Save now. Enrich later.', icon: Bookmark, marks: ['React', 'SQLite', 'Supabase'], line: 'Immediate capture / asynchronous intelligence' },
  medbill: { title: 'Local first. Sync when ready.', icon: Database, marks: ['SQLite', 'Workers', 'D1'], line: 'A transaction should never wait for the network.' },
};

export function WorkflowExhibit({ project }: { project: Project }) {
  const root = useRef<HTMLDivElement>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const [step, setStep] = useState(0);
  const [earlier, setEarlier] = useState(false);
  const stages = earlier ? recognition : project.id === 'signvision' ? project.stages.slice(0, 4) : project.stages;
  const identity = identities[project.id as keyof typeof identities];
  const Icon = identity.icon;
  const symbols = [ScanLine, Network, Search, Layers, CloudUpload];
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const scene = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: {
        trigger: root.current?.closest('[data-project-feature]') ?? root.current, start: 'top 80%', end: 'bottom 25%', scrub: 0.35,
        onUpdate: self => setStep(Math.min(stages.length - 1, Math.floor(self.progress * stages.length))),
      } });
      timeline.current = scene;
      scene.fromTo('.workflow-route', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1 }, 0);
      scene.fromTo('.workflow-packet', { y: 0 }, { y: 240, duration: 1 }, 0);
      scene.fromTo('.workflow-node', { x: -8, opacity: 0.45 }, { x: 0, opacity: 1, stagger: 0.15, duration: 0.35 }, 0);
      return () => { timeline.current = null; };
    });
    return () => mm.revert();
  }, { scope: root, dependencies: [earlier], revertOnUpdate: true });
  const choose = (index: number) => { timeline.current?.progress(index / Math.max(1, stages.length - 1)); setStep(index); };
  return <div className={`workflow-exhibit workflow-${project.id}`} ref={root}>
    <div className="workflow-heading"><Icon size={25} strokeWidth={1.3} /><span>Workflow illustration</span><span>{project.number}</span></div>
    <h4>{identity.title}</h4>
    <p className="workflow-thesis">{identity.line}</p>
    {project.id === 'signvision' && <div className="workflow-editions" aria-label="SignVision implementation"><button type="button" aria-pressed={!earlier} onClick={() => { setEarlier(false); setStep(0); }}>Translation</button><button type="button" aria-pressed={earlier} onClick={() => { setEarlier(true); setStep(0); }}>Original recognition</button></div>}
    <div className="workflow-construction">
      <svg viewBox="0 0 40 280" preserveAspectRatio="none" className="workflow-spine" aria-hidden="true"><path d="M20 20 V260" className="workflow-track" /><path d="M20 20 V260" className="workflow-route" pathLength="1" strokeDasharray="1" /><circle className="workflow-packet" cx="20" cy="20" r="4" /></svg>
      <ol className="workflow-stages">{stages.map((stage, index) => {
        const Symbol = symbols[index];
        return <li key={stage.label} className="workflow-node" data-active={step === index} data-complete={index < step}><button type="button" aria-pressed={step === index} onClick={() => choose(index)}><span className="workflow-order">0{index + 1}</span><Symbol size={18} strokeWidth={1.4} /><span>{stage.label}</span><ArrowRight size={16} /></button></li>;
      })}</ol>
    </div>
    <div className="workflow-explanation"><span>0{step + 1} / {stages[step].label}</span><p>{stages[step].detail}</p></div>
    <div className="workflow-technologies">{identity.marks.map(mark => <span key={mark}>{mark}</span>)}</div>
    <small className="workflow-disclaimer">Illustrated sequence · explore each stage · no live services</small>
  </div>;
}
