import { useEffect, useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Database, Network, Search, ShieldCheck, Bookmark, Languages, CloudUpload, ScanLine, Layers } from 'lucide-react';
import type { Project } from '../content/portfolio';
import './WorkflowExhibit.css';
import { markSrc, marks } from './EngineeringMap';
import { createSvgFlow } from '../animations/svgFlow';
import { createFlowScroll } from '../animations/flowScroll';
import { matrixPoints,roundedConnection,labelLines } from '../animations/flowGeometry';
import { motion } from '../config/motion';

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

export function WorkflowExhibit({ project }: { project: Project; expanded?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const selectProgress = useRef<((progress:number)=>void)|null>(null);
  const flow = useRef<ReturnType<typeof createSvgFlow> | null>(null);
  const [vertical,setVertical]=useState(()=>matchMedia(motion.mobile).matches);
  const [step, setStep] = useState(0);
  const [frame, setFrame] = useState(0);
  const [earlier, setEarlier] = useState(false);
  const [near, setNear] = useState(false);
  const loadedFrames = useRef(new Set<number>());
  const quantized = useRef({step:0,frame:0});
  const manualStep = useRef<number | null>(null);
  const stages = earlier ? recognition : project.id === 'signvision' ? project.stages.slice(0, 4) : project.stages;
  const identity = identities[project.id as keyof typeof identities];
  const Icon = identity.icon;
  const symbols = [ScanLine, Network, Search, Layers, CloudUpload];
  const points=vertical?matrixPoints(stages.length):stages.map((_,i)=>({x:40+i*520/(stages.length-1),y:29}));
  const edge=(i:number)=>roundedConnection(points[i],points[i+1]);
  useEffect(()=>{const media=matchMedia(motion.mobile);const update=()=>setVertical(media.matches);media.addEventListener('change',update);return()=>media.removeEventListener('change',update);},[]);
  useEffect(()=>{
    const observer=new IntersectionObserver(([entry])=>{if(entry.isIntersecting){setNear(true);observer.disconnect();}},{rootMargin:'200px'});
    if(root.current)observer.observe(root.current);return()=>observer.disconnect();
  },[]);
  useEffect(()=>{
    if(!near||earlier||document.hidden||matchMedia(motion.reduced).matches||(navigator as Navigator & {connection?:{saveData?:boolean}}).connection?.saveData)return;
    for(const offset of [-1,1,2]){const next=frame+offset;if(next<0||next>23||loadedFrames.current.has(next))continue;loadedFrames.current.add(next);const image=new Image();image.fetchPriority='low';image.src=`${import.meta.env.BASE_URL}workflows/${project.id}/${String(next).padStart(2,'0')}.webp`;}
  },[near,earlier,frame,project.id]);
  useGSAP(() => {
    const packet=root.current?.querySelector<SVGCircleElement>('.workflow-flow-packet');
    if(!near||!root.current||!packet)return;
    const driver=createSvgFlow(root.current,packet);flow.current=driver;
    const update=(progress:number)=>{
      const nextStep=driver.render(progress),nextFrame=Math.round(progress*23);
      if(root.current)root.current.dataset.progress=String(progress);
      if(quantized.current.step!==nextStep){quantized.current.step=nextStep;setStep(nextStep);}
      if(!earlier&&quantized.current.frame!==nextFrame){quantized.current.frame=nextFrame;setFrame(nextFrame);}
    };
    if(manualStep.current!==null)driver.hold();
    update(driver.stageProgress(manualStep.current??0));
    const mm = gsap.matchMedia();
    mm.add({motion:'(prefers-reduced-motion: no-preference)',reduced:motion.reduced}, (context) => {
      selectProgress.current=value=>{driver.hold();update(value);};
      const exhibit = root.current?.closest<HTMLElement>('[data-project-feature]');
      if(context.conditions?.motion&&root.current){
        const scroll=createFlowScroll({root:root.current,driver,mobile:vertical,stages:stages.length,
          visual:root.current.querySelector('.workflow-flow')!,trigger:exhibit??root.current,
          start:'top 65%',end:'bottom 50%',priority:4-Number(project.number),
          render:value=>{manualStep.current=null;update(value);}});
        selectProgress.current=scroll.select;
        return()=>scroll.destroy();
      }
      // Keep every stage readable while only the packet and route are scrubbed.
    });
    return () => {mm.revert();flow.current=null;selectProgress.current=null;};
  }, { scope: root, dependencies: [earlier,vertical,near], revertOnUpdate: true });
  const choose = (index: number) => {
    selectProgress.current?.(flow.current?.stageProgress(index)??0);
    manualStep.current=index;
    if(!near)setNear(true);
  };
  const switchEdition = (recognition: boolean) => {
    if(earlier===recognition)return;
    manualStep.current=null;
    quantized.current.step=0;
    setStep(0);
    setEarlier(recognition);
  };
  return <div className={`workflow-exhibit workflow-${project.id}`} ref={root} onFocusCapture={()=>{if(!near)setNear(true);}}>
    <div className="workflow-heading"><Icon size={25} strokeWidth={1.3} /><span>Workflow illustration</span><span>{project.number}</span></div>
    <h4>{identity.title}</h4>
    <p className="workflow-thesis">{identity.line}</p>
    {!earlier && <img className="workflow-frame" src={near?`${import.meta.env.BASE_URL}workflows/${project.id}/${String(frame).padStart(2,'0')}.webp`:undefined} alt={`${project.name}: conceptual illustration of processing stages, not a product screenshot`} width="600" height="250" loading="lazy" onError={event=>{const image=event.currentTarget;if(image.dataset.fallback){image.style.visibility='hidden';return;}image.dataset.fallback='true';image.src=`${import.meta.env.BASE_URL}project-art/${project.id}.svg`;}} />}
    {project.id === 'signvision' && <div className="workflow-editions" aria-label="SignVision implementation"><button type="button" aria-pressed={!earlier} onClick={() => switchEdition(false)}>Translation</button><button type="button" aria-pressed={earlier} onClick={() => switchEdition(true)}>Original recognition</button></div>}
    <div className={`workflow-flow${vertical?' workflow-matrix':''}`}>
      <svg viewBox={vertical?`0 0 320 ${Math.ceil(stages.length/2)*96-8}`:'0 0 600 60'} role="group" aria-label={`${project.name} workflow stages`}>
      {points.slice(1).map((_,i)=><g key={i}><path d={edge(i)} className="workflow-flow-track"/><path d={edge(i)} className="workflow-flow-trace" data-flow-edge pathLength="1" strokeDasharray="1"/>{vertical&&<path data-flow-direction className="flow-direction" d="M-4 -4 L0 0 L-4 4"/>}</g>)}
      {vertical&&<circle className="workflow-flow-packet" r="4" cx="0" cy="0" transform={`translate(${points[0].x} ${points[0].y})`} />}
      {stages.map((stage, index) => {
        const Symbol = symbols[index];
        return <g key={stage.label} transform={`translate(${points[index].x} ${points[index].y})`} className="workflow-flow-node" role="button" tabIndex={0} aria-label={`${index+1}. ${stage.label}`} aria-pressed={step===index} onClick={()=>choose(index)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();choose(index);}}}>{vertical?<><rect className="workflow-matrix-card" x="-66" y="-33" width="132" height="66" rx="8"/><text className="workflow-matrix-order" x="-54" y="-17">0{index+1}</text><Symbol x="43" y="-24" size={16} strokeWidth={1.4}/><text textAnchor="middle" y="6">{labelLines(stage.label,17).map((line,j)=><tspan key={j} x="0" dy={j?16:0}>{line}</tspan>)}</text></>:<><rect x="-22" y="-22" width="44" height="44" fill="transparent"/><circle r="18"/><Symbol x="-9" y="-9" size={18} strokeWidth={1.4}/></>}</g>;
      })}
      {!vertical&&<circle className="workflow-flow-packet" r="4" cx="0" cy="0" transform={`translate(${points[0].x} ${points[0].y})`} />}
      </svg>
      {!vertical&&<div className="workflow-flow-labels">{stages.map((stage,i)=><button type="button" key={stage.label} style={{left:`${points[i].x/6}%`}} aria-pressed={step===i} onClick={()=>choose(i)}>{stage.label}</button>)}</div>}
    </div>
    <div className="workflow-explanation"><span>0{step + 1} / {stages[step].label}</span><p>{stages[step].detail}</p></div>
    <div className="workflow-technologies">{identity.marks.map(mark => <span key={mark}>{marks[mark]&&<img src={markSrc(marks[mark])} width="22" height="22" alt="" loading="lazy"/>}{mark}</span>)}</div>
    {project.id==='blucare'&&<p className="workflow-disclaimer">Cache figures are from a separate repository benchmark. The illustrated evidence path shows retrieval and reranking.</p>}
    <small className="workflow-disclaimer">Illustrated sequence · explore each stage · no live services</small>
  </div>;
}
