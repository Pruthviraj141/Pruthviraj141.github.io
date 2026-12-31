import { useEffect, useRef, useState, type RefObject } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { createArenaMotion } from '../animations/arenaMotion';
import { useAutoBrowse } from '../hooks/useAutoBrowse';
import { marks, markSrc, type SkillsProps } from './EngineeringMap';
import './SkillArena.css';
import { skillDetails } from '../content/skillDetails';

export default function SkillArena({toolkit,projects,labProjects}:SkillsProps){
  const scope=useRef<HTMLDivElement>(null);
  const controller=useRef<ReturnType<typeof createArenaMotion>|null>(null);
  const autoplay=useAutoBrowse(scope,()=>controller.current?.advance(),7000,()=>controller.current?.pauseAutoplay());
  const [category,setCategory]=useState(0);
  const layer=toolkit[category];
  return <div className="skill-arena" ref={scope}>
    <div className="skill-categories" role="tablist" aria-label="Skill categories">{toolkit.map((group,index)=><button type="button" role="tab" id={`skill-tab-${group.id}`} aria-controls="skill-panel" aria-selected={index===category} tabIndex={index===category?0:-1} key={group.id} onClick={()=>setCategory(index)} onKeyDown={e=>{if(!['ArrowRight','ArrowLeft','Home','End'].includes(e.key))return;e.preventDefault();const next=e.key==='Home'?0:e.key==='End'?toolkit.length-1:(category+(e.key==='ArrowRight'?1:-1)+toolkit.length)%toolkit.length;setCategory(next);document.getElementById(`skill-tab-${toolkit[next].id}`)?.focus();}}><span>{String(index+1).padStart(2,'0')}</span>{group.label}</button>)}</div>
    <SkillOrbit key={layer.id} controller={controller} autoplay={autoplay} layer={layer} projects={projects} labProjects={labProjects}/>
  </div>;
}
function SkillOrbit({controller,autoplay,layer,projects,labProjects}:{
  controller:RefObject<ReturnType<typeof createArenaMotion>|null>;
  autoplay:ReturnType<typeof useAutoBrowse>;
  layer:SkillsProps['toolkit'][number];
  projects:SkillsProps['projects'];
  labProjects:SkillsProps['labProjects'];
}){
  const root=useRef<HTMLDivElement>(null),host=useRef<HTMLDivElement>(null);
  const [active,setActive]=useState(0);
  const skill=layer.technologies[active];
  useEffect(()=>{if(host.current)controller.current=createArenaMotion(host.current,setActive);return()=>{controller.current?.destroy();controller.current=null;};},[controller]);
  useGSAP(()=>{const media=gsap.matchMedia();media.add('(prefers-reduced-motion: no-preference)',()=>{gsap.fromTo(root.current,{opacity:.6},{opacity:1,duration:.28,clearProps:'opacity'});});return()=>media.revert();},{scope:root});
  // Match only recorded stack usage; category links remain available for broader toolkit claims.
  const detail=skillDetails[skill];
  const related=[...projects.filter(p=>p.stack.some(t=>t===skill||(skill==='SQLite'&&t.includes('SQLite')))||detail?.projects.includes(p.name)),...labProjects.filter(p=>detail?.projects.includes(p.name))];
  const categoryProjects=layer.projects.map(name=>projects.find(p=>p.name===name)??labProjects.find(p=>p.name===name)).filter((p):p is {name:string;repo:string}=>!!p);
  return <div className="skill-panel" id="skill-panel" role="tabpanel" aria-labelledby={`skill-tab-${layer.id}`} ref={root}>
    <div className="skill-panel-heading"><div><p className="mono-label">Skill Arena</p><h3>{layer.label}</h3><p>{layer.description}</p></div><span className="skill-counter">{String(active+1).padStart(2,'0')} / {layer.technologies.length}</span></div>
    <div className="skill-orbit" data-kind="skills" ref={host} tabIndex={0} role="group" aria-label={`${layer.label} technology orbit`} onKeyDown={event=>{
      const { key, target } = event;
      if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(key)) return;
      event.preventDefault();
      if (key === 'Home') controller.current?.select(0, true);
      else if (key === 'End') controller.current?.select(layer.technologies.length - 1, true);
      else controller.current?.step(key === 'ArrowRight' ? 1 : -1, true);
      if (target instanceof HTMLElement && target.hasAttribute('data-arena-card')) controller.current?.focusActive();
    }}>
      <div className="skill-orbit-line" aria-hidden="true"/>
      {layer.technologies.map((name,index)=><button type="button" className="skill-token" data-arena-card key={name} aria-pressed={index===active} tabIndex={index===active?0:-1} aria-label={`Select ${name}`} onClick={()=>controller.current?.select(index)}>{marks[name]?<img src={markSrc(marks[name])} alt="" width="48" height="48" draggable={false} loading="lazy"/>:<span className="skill-initial" aria-hidden="true">{name.slice(0,2)}</span>}<span>{name}</span></button>)}
    </div>
    <div className="skill-controls"><button type="button" aria-label="Previous skill" onClick={()=>controller.current?.step(-1)}>←</button><div><strong>{skill}</strong></div><button type="button" aria-label="Next skill" onClick={()=>controller.current?.step(1)}>→</button></div>
    <p className="skill-description">{detail?.description??`${skill} · ${layer.description}`}</p>
    <div className="skill-connections"><p className="mono-label">{related.length?'Recorded stack connections':'Projects in this category'}</p><div>{(related.length?related:categoryProjects).map(p=><a href={p.repo} key={p.name} target="_blank" rel="noreferrer">{p.name} ↗</a>)}</div>{!related.length&&<p className="skill-qualification">Category connections; individual use of {skill} is not asserted by these links.</p>}</div>
    <details className="skill-directory"><summary>Browse every technology in this category</summary><div>{layer.technologies.map((name,index)=><button type="button" key={name} aria-pressed={index===active} onClick={()=>controller.current?.select(index,true)}>{name}</button>)}</div></details>
    <details className="skill-directory motion-options"><summary>Automatic browsing preferences</summary><button type="button" disabled={autoplay.reduced} aria-pressed={!autoplay.paused} onClick={autoplay.toggle}>{autoplay.reduced?'Reduced motion enabled':autoplay.paused?'Enable automatic browsing':'Stop automatic browsing'}</button></details>
  </div>;
}
