import { useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import type { Project } from '../content/portfolio';
import { walkthroughs, type Walkthrough } from '../content/walkthroughs';
import { motion, reduceMotion } from '../config/motion';
import './ArchitectureDemo.css';
gsap.registerPlugin(useGSAP, MotionPathPlugin, ScrollTrigger);

function Pipeline({ project, scenario }: { project: Project; scenario: Walkthrough }) {
  const root = useRef<HTMLDivElement>(null), packet = useRef<SVGCircleElement>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const [step, setStep] = useState(0);
  const activeStep = useRef(0);
  const [vertical, setVertical] = useState(() => matchMedia(motion.mobile).matches);
  const stages = scenario.stages;
  const width = vertical ? 300 : 800, height = vertical ? stages.length * 66 : 255;
  const points = stages.map((_,i) => vertical ? {x:32,y:34+i*66} : {x:65+i*670/(stages.length-1), y:project.id==='bookmymark' && i>=2 && i<4 ? 105 : project.id==='signvision' ? 95+Math.sin(i*.9)*42 : 155});
  const edge = (i:number) => {const a=points[i],b=points[i+1];return vertical?`M${a.x} ${a.y} C${a.x} ${(a.y+b.y)/2},${b.x} ${(a.y+b.y)/2},${b.x} ${b.y}`:`M${a.x} ${a.y} C${(a.x+b.x)/2} ${a.y},${(a.x+b.x)/2} ${b.y},${b.x} ${b.y}`;};
  useGSAP(() => {
    const media=gsap.matchMedia();
    media.add({mobile:motion.mobile,desktop:'(min-width: 681px)',reduced:motion.reduced},context=>{
      setVertical(Boolean(context.conditions?.mobile));
    });
    return ()=>{media.revert();timeline.current?.kill();};
  },{scope:root});
  useGSAP(() => {
    const media=gsap.matchMedia();
    media.add({motion:'(prefers-reduced-motion: no-preference)',reduced:motion.reduced},context=>{
      const tl=gsap.timeline({paused:true,onUpdate:()=>{
        if(root.current)root.current.dataset.progress=String(tl.progress());
        const next=Math.round(tl.progress()*(stages.length-1));
        if(next!==activeStep.current){activeStep.current=next;setStep(next);}
      }});
      timeline.current=tl;
      activeStep.current=0;setStep(0);
      gsap.set(packet.current,{x:points[0].x,y:points[0].y});
      const traces=root.current?.querySelectorAll<SVGPathElement>('[data-flow-edge]');
      points.slice(1).forEach((_,i)=>{
        tl.to(packet.current,{duration:1,ease:'none',motionPath:{path:edge(i),autoRotate:false}},i);
        if(traces?.[i])tl.fromTo(traces[i],{strokeDashoffset:1},{strokeDashoffset:0,duration:1,ease:'none'},i);
      });
      if(context.conditions?.motion)ScrollTrigger.create({
        trigger:root.current,start:'top 65%',end:'bottom 40%',scrub:true,animation:tl,invalidateOnRefresh:true,
        onRefresh:self=>{if(root.current){root.current.dataset.scrollStart=String(self.start);root.current.dataset.scrollEnd=String(self.end);}},
      });
      return()=>{timeline.current=null;};
    });
    return()=>media.revert();
  },{scope:root,dependencies:[vertical,scenario],revertOnUpdate:true});
  const choose=(next:number)=>{timeline.current?.progress(next/(stages.length-1));activeStep.current=next;setStep(next);};
  return <div ref={root} className={`exhibition-pipeline exhibition-${project.id}`}>
    <p className="simulation-example">Illustrative input: {scenario.example}</p>
    <div className="architecture-body"><div className="architecture-visual"><svg className="pipeline-map" viewBox={`0 0 ${width} ${height}`} role="group" aria-label={`${project.name} illustrative processing stages`}>
      {points.slice(1).map((_,i)=><g key={i}><path className="pipeline-edge" d={edge(i)}/><path className="pipeline-edge flow-trace" data-flow-edge pathLength="1" strokeDasharray="1" d={edge(i)}/></g>)}
      {points.map(({x,y},i)=><g key={i} transform={`translate(${x} ${y})`} className="pipeline-stop" role="button" tabIndex={0} aria-label={`${i+1}. ${stages[i].label}`} aria-pressed={i===step} onClick={()=>choose(i)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();choose(i);}}}>
        <rect x={vertical?-25:-60} y="-26" width={vertical?285:120} height={vertical?53:90} fill="transparent"/>
        <circle className="pipeline-ring" r={i===step?17:12}/><text className="pipeline-number" y="4" textAnchor="middle">{i+1}</text><text x={vertical?30:0} y={vertical?5:43} textAnchor={vertical?'start':'middle'}>{stages[i].label}</text>
        {stages[i].kind==='async'&&<text className="pipeline-async" x={vertical?30:0} y={vertical?23:63} textAnchor={vertical?'start':'middle'}>BACKGROUND</text>}
      </g>)}
      <circle ref={packet} className="pipeline-packet" r="5" cx="0" cy="0"/>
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
