import { useEffect, useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, Database, Network, Search, ShieldCheck, Bookmark, Languages, CloudUpload, ScanLine, Layers } from 'lucide-react';
import type { Project } from '../content/portfolio';
import './WorkflowExhibit.css';
import { markSrc, marks } from './EngineeringMap';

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

export function WorkflowExhibit({ project, expanded = false }: { project: Project; expanded?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const [step, setStep] = useState(0);
  const [frame, setFrame] = useState(0);
  const [earlier, setEarlier] = useState(false);
  const [near, setNear] = useState(false);
  const loadedFrames = useRef(new Set<number>());
  const stages = earlier ? recognition : project.id === 'signvision' ? project.stages.slice(0, 4) : project.stages;
  const identity = identities[project.id as keyof typeof identities];
  const Icon = identity.icon;
  const symbols = [ScanLine, Network, Search, Layers, CloudUpload];
  useEffect(()=>{
    const observer=new IntersectionObserver(([entry])=>{if(entry.isIntersecting){setNear(true);observer.disconnect();}},{rootMargin:'200px'});
    if(root.current)observer.observe(root.current);return()=>observer.disconnect();
  },[]);
  useEffect(()=>{
    if(!near||document.hidden||matchMedia('(prefers-reduced-motion: reduce)').matches||(navigator as Navigator & {connection?:{saveData?:boolean}}).connection?.saveData)return;
    for(const offset of [-1,1,2]){const next=frame+offset;if(next<0||next>23||loadedFrames.current.has(next))continue;loadedFrames.current.add(next);const image=new Image();image.fetchPriority='low';image.src=`${import.meta.env.BASE_URL}workflows/${project.id}/${String(next).padStart(2,'0')}.webp`;}
  },[near,frame,project.id]);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add({motion:'(prefers-reduced-motion: no-preference)',tall:'(min-height: 800px)',desktop:'(min-width: 681px)'}, (context) => {
      if(!context.conditions?.motion)return;
      const exhibit = root.current?.closest<HTMLElement>('[data-project-feature]');
      const pinTogether = Boolean(context.conditions.desktop && context.conditions.tall && !expanded);
      const scene = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: {
        trigger: pinTogether ? exhibit : root.current,
        start: pinTogether ? 'top 88px' : 'top 65%',
        end: pinTogether ? '+=650' : 'bottom 55%',
        pin: pinTogether ? exhibit : false,
        pinSpacing: true,
        scrub: true,
        invalidateOnRefresh: true,
        refreshPriority: 4 - Number(project.number),
        onRefresh: self => {if(root.current){root.current.dataset.scrollStart=String(self.start);root.current.dataset.scrollEnd=String(self.end);}},
        onUpdate: self => {if(root.current){root.current.dataset.scrollStart=String(self.start);root.current.dataset.scrollEnd=String(self.end);root.current.dataset.progress=String(self.progress);}setStep(Math.min(stages.length - 1, Math.floor(self.progress * stages.length)));setFrame(Math.round(self.progress*23));},
      } });
      timeline.current = scene;
      scene.fromTo('.workflow-route', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1 }, 0);
      scene.fromTo('.workflow-packet', { y: 0 }, { y: 240, duration: 1 }, 0);
      scene.fromTo('.workflow-node', { x: -8, opacity: 0.45 }, { x: 0, opacity: 1, stagger: 0.15, duration: 0.35 }, 0);
      ScrollTrigger.refresh();
      return () => { timeline.current = null; };
    });
    return () => mm.revert();
  }, { scope: root, dependencies: [earlier, expanded], revertOnUpdate: true });
  const choose = (index: number) => { timeline.current?.progress(index / Math.max(1, stages.length - 1)); setStep(index);setFrame(Math.round(index/Math.max(1,stages.length-1)*23)); };
  return <div className={`workflow-exhibit workflow-${project.id}`} ref={root}>
    <div className="workflow-heading"><Icon size={25} strokeWidth={1.3} /><span>Workflow illustration</span><span>{project.number}</span></div>
    <h4>{identity.title}</h4>
    <p className="workflow-thesis">{identity.line}</p>
    {!earlier && <img className="workflow-frame" src={near?`${import.meta.env.BASE_URL}workflows/${project.id}/${String(frame).padStart(2,'0')}.webp`:undefined} alt={`${project.name}: conceptual illustration of processing stages, not a product screenshot`} width="600" height="250" loading="lazy" onError={event=>{const image=event.currentTarget;if(image.dataset.fallback){image.style.visibility='hidden';return;}image.dataset.fallback='true';image.src=`${import.meta.env.BASE_URL}project-art/${project.id}.svg`;}} />}
    {project.id === 'signvision' && <div className="workflow-editions" aria-label="SignVision implementation"><button type="button" aria-pressed={!earlier} onClick={() => { setEarlier(false); setStep(0); }}>Translation</button><button type="button" aria-pressed={earlier} onClick={() => { setEarlier(true); setStep(0); }}>Original recognition</button></div>}
    <div className="workflow-construction">
      <svg viewBox="0 0 40 280" preserveAspectRatio="none" className="workflow-spine" aria-hidden="true"><path d="M20 20 V260" className="workflow-track" /><path d="M20 20 V260" className="workflow-route" pathLength="1" strokeDasharray="1" /><circle className="workflow-packet" cx="20" cy="20" r="4" /></svg>
      <ol className="workflow-stages">{stages.map((stage, index) => {
        const Symbol = symbols[index];
        return <li key={stage.label} className="workflow-node" data-active={step === index} data-complete={index < step}><button type="button" aria-label={stage.label} title={stage.label} aria-pressed={step === index} onClick={() => choose(index)}><span className="workflow-order">0{index + 1}</span><Symbol size={18} strokeWidth={1.4} /><span>{stage.label}</span><ArrowRight size={16} /></button></li>;
      })}</ol>
    </div>
    <div className="workflow-explanation"><span>0{step + 1} / {stages[step].label}</span><p>{stages[step].detail}</p></div>
    <div className="workflow-technologies">{identity.marks.map(mark => <span key={mark}>{marks[mark]&&<img src={markSrc(marks[mark])} width="22" height="22" alt="" loading="lazy"/>}{mark}</span>)}</div>
    {project.id==='blucare'&&<p className="workflow-disclaimer">Cache figures are from a separate repository benchmark. The illustrated evidence path shows retrieval and reranking.</p>}
    <small className="workflow-disclaimer">Illustrated sequence · explore each stage · no live services</small>
  </div>;
}
