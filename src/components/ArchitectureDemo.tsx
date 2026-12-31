import { useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { Project } from '../content/portfolio';
import { walkthroughs, type Walkthrough } from '../content/walkthroughs';
import { motion } from '../config/motion';
import { createSvgFlow } from '../animations/svgFlow';
import { createFlowScroll } from '../animations/flowScroll';
import { systemPoints,roundedConnection,labelLines } from '../animations/flowGeometry';
import { walkthroughMark } from '../content/walkthroughMarks';
import { marks,markSrc } from './EngineeringMap';
import './ArchitectureDemo.css';
gsap.registerPlugin(useGSAP, ScrollTrigger);

function Pipeline({ project, scenario }: { project: Project; scenario: Walkthrough }) {
  const root = useRef<HTMLDivElement>(null), packet = useRef<SVGCircleElement>(null);
  const selectProgress=useRef<((progress:number)=>void)|null>(null);
  const flow=useRef<ReturnType<typeof createSvgFlow>|null>(null);
  const [step, setStep] = useState(0);
  const activeStep = useRef(0);
  const manualStep = useRef<number | null>(null);
  const [vertical, setVertical] = useState(() => matchMedia(motion.mobile).matches);
  const stages = scenario.stages;
  const width = vertical ? 320 : 900, height = vertical ? Math.ceil(stages.length/2)*96-8 : 330;
  const points = systemPoints(project.id,stages.length,vertical);
  const edge = (i:number) => roundedConnection(points[i],points[i+1]);
  useGSAP(() => {
    const media=gsap.matchMedia();
    media.add({mobile:motion.mobile,desktop:'(min-width: 681px)',reduced:motion.reduced},context=>{
      setVertical(Boolean(context.conditions?.mobile));
    });
    return ()=>media.revert();
  },{scope:root});
  useGSAP(() => {
    const media=gsap.matchMedia();
    media.add({motion:'(prefers-reduced-motion: no-preference)',reduced:motion.reduced},context=>{
      if(!root.current||!packet.current)return;
      const driver=createSvgFlow(root.current,packet.current);flow.current=driver;
      const update=(progress:number)=>{
        if(root.current)root.current.dataset.progress=String(progress);
        const next=driver.render(progress);
        if(next!==activeStep.current){activeStep.current=next;setStep(next);}
      };
      selectProgress.current=value=>{driver.hold();update(value);};
      if(manualStep.current!==null)driver.hold();
      update(driver.stageProgress(manualStep.current??0));
      const scroll=context.conditions?.motion?createFlowScroll({root:root.current,driver,mobile:vertical,stages:stages.length,
        visual:root.current.querySelector('.system-map')!,trigger:root.current,start:'top 65%',end:'bottom 40%',
        render:value=>{manualStep.current=null;update(value);}}):null;
      if(scroll)selectProgress.current=scroll.select;
      return()=>{scroll?.destroy();selectProgress.current=null;flow.current=null;};
    });
    return()=>media.revert();
  },{scope:root,dependencies:[vertical,scenario],revertOnUpdate:true});
  const choose=(next:number)=>{
    selectProgress.current?.(flow.current?.stageProgress(next)??0);
    manualStep.current=next;
  };
  return <div ref={root} className={`exhibition-pipeline exhibition-${project.id}`}>
    <p className="simulation-example">Illustrative input: {scenario.example}</p>
    <div className="architecture-body"><div className="architecture-visual system-map"><div className="system-map-caption"><span>{project.name} / system map</span><span>{scenario.stages.some(s=>s.kind==='async')?'Capture → background work → result':'Input → processing → result'}</span></div><svg className="pipeline-map" viewBox={`0 0 ${width} ${height}`} role="group" aria-label={`${project.name} illustrative processing stages`}>
      {points.slice(1).map((_,i)=><g key={i}><path className="pipeline-edge" d={edge(i)}/><path className="pipeline-edge flow-trace" data-flow-edge pathLength="1" strokeDasharray="1" d={edge(i)}/><path className="system-direction" data-flow-direction d="M-4 -4 L0 0 L-4 4"/></g>)}
      <circle ref={packet} className="pipeline-packet" r="4.5" cx="0" cy="0" transform={`translate(${points[0].x} ${points[0].y})`}/>
      {points.map(({x,y},i)=><g key={i} transform={`translate(${x} ${y})`} className="pipeline-stop" role="button" tabIndex={0} aria-label={`${i+1}. ${stages[i].label}`} aria-pressed={i===step} onClick={()=>choose(i)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();choose(i);}}}>
        <rect className="system-card" x={vertical?-66:-86} y={vertical?-33:-50} width={vertical?132:172} height={vertical?66:100} rx="9"/>
        <text className="system-kind" x={vertical?-55:-72} y={vertical?-18:-30}>{String(i+1).padStart(2,'0')} / {stages[i].kind==='async'?'ASYNC':i===0?'INPUT':i===stages.length-1?'RESULT':'PROCESS'}</text>
        <rect className="system-logo-plate" x={vertical?43:49} y={vertical?-25:-39} width={vertical?16:24} height={vertical?16:24} rx="3"/>
        <image href={markSrc(marks[walkthroughMark(project.id,stages[i].label)])} x={vertical?45:52} y={vertical?-23:-36} width={vertical?12:18} height={vertical?12:18} aria-hidden="true"/>
        <text className="system-label" y={vertical?6:4} textAnchor="middle">{labelLines(stages[i].label,vertical?17:19).map((line,j)=><tspan x="0" dy={j?(vertical?16:20):0} key={j}>{line}</tspan>)}</text>
        {!vertical&&<path className="system-card-rule" d="M-72 38 H72"/>}
      </g>)}
    </svg></div>
    <div className="architecture-detail"><div aria-live="polite" aria-atomic="true"><p className="mono-label">{String(step+1).padStart(2,'0')} / {stages.length} · follow the flow</p><h3>{stages[step].label}</h3><p>{stages[step].detail}</p></div><div className="architecture-controls"><button type="button" disabled={step===0} onClick={()=>choose(step-1)}>← Previous</button><button type="button" disabled={step===stages.length-1} onClick={()=>choose(step+1)}>Next stage →</button></div></div></div>
    <div className="simulation-playback scroll-walkthrough-note"><span>Scroll forward or back to follow the data · select any stage to inspect it · illustrative, local-only walkthrough</span><a href={scenario.evidence} target="_blank" rel="noreferrer">Inspect implementation ↗</a></div>
    {scenario.note&&<p className="simulation-note">{scenario.note}</p>}
  </div>;
}
function ProjectPanel({project}:{project:Project}){
  const [choice,setChoice]=useState(0);const scenarios=walkthroughs[project.id];
  return <div id="architecture-panel" role="tabpanel" aria-labelledby={`architecture-tab-${project.id}`}><div className="pipeline-choices" role="group" aria-label={`${project.name} scenario`}>{scenarios.map((item,i)=><button type="button" key={item.name} aria-pressed={choice===i} onClick={()=>setChoice(i)}>{item.name}</button>)}</div><Pipeline key={choice} project={project} scenario={scenarios[choice]}/></div>;
}
export function ArchitectureDemo({projects}:{projects:Project[]}){
  const [projectId,setProjectId]=useState(projects[0].id);const project=projects.find(p=>p.id===projectId)??projects[0];
  return <div className="architecture-demo"><div className="architecture-toolbar"><div><p className="mono-label">Inside the system</p><p className="architecture-note">Choose a scenario. Follow the data. Inspect the source.</p></div><div className="architecture-projects" role="tablist" aria-label="Choose a project architecture">{projects.map((p,i)=><button key={p.id} type="button" id={`architecture-tab-${p.id}`} className={`architecture-project${projectId===p.id?' is-active':''}`} role="tab" aria-selected={projectId===p.id} tabIndex={projectId===p.id?0:-1} aria-controls="architecture-panel" onClick={()=>setProjectId(p.id)} onKeyDown={e=>{if(!['ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();const next=projects[(i+(['ArrowRight','ArrowDown'].includes(e.key)?1:-1)+projects.length)%projects.length];setProjectId(next.id);document.getElementById(`architecture-tab-${next.id}`)?.focus();}}>{p.name}</button>)}</div></div><ProjectPanel key={projectId} project={project}/></div>;
}
