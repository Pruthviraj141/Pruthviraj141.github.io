import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import Lenis from 'lenis';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import activity from '../content/activity.json';
import { labProjects } from '../content/portfolio';
import 'lenis/dist/lenis.css';
import { HERO_VARIANT } from '../content/hero';
import { attachScrollControl, getScrollSettings } from '../config/scroll';

export function ScrollCoordinator(){
  useEffect(()=>{
    const mm=gsap.matchMedia();
    mm.add('(min-width: 1024px) and (pointer: fine) and (prefers-reduced-motion: no-preference)',()=>{
      const lenis=new Lenis({
        autoRaf:false, smoothWheel:true, wheelMultiplier:0.75,
        lerp:getScrollSettings().smoothness, syncTouch:false, anchors:true,
        virtualScroll:(data)=>{
          if(data.event instanceof WheelEvent){
            if(Math.abs(data.deltaX)>Math.abs(data.deltaY))return false;
            data.deltaY*=getScrollSettings().speed/0.75;
          }
          return true;
        },
      });
      const detach=attachScrollControl(lenis);
      lenis.on('scroll',ScrollTrigger.update);
      const tick=(time:number)=>lenis.raf(time*1000);
      gsap.ticker.add(tick);
      return()=>{gsap.ticker.remove(tick);detach();lenis.destroy();};
    });
    return()=>mm.revert();
  },[]);
  return null;
}
const phrases=['Building useful software.','Making apps people can use.','Creating AI tools.','Learning by building.','Solving everyday problems.'];
export function TypingIntro(){
 const span=useRef<HTMLSpanElement>(null);
 useEffect(()=>{if(HERO_VARIANT==='boxing'||matchMedia('(prefers-reduced-motion: reduce)').matches)return;let phrase=0,count=0,deleting=false,timer:ReturnType<typeof setTimeout>;const run=()=>{if(!span.current)return;if(document.hidden){timer=setTimeout(run,500);return;}const text=phrases[phrase];count+=deleting?-1:1;span.current.textContent=text.slice(0,count);let delay=deleting?32:62;if(count===text.length){deleting=true;delay=1800;}if(count===0){deleting=false;phrase=(phrase+1)%phrases.length;delay=300;}timer=setTimeout(run,delay);};timer=setTimeout(run,300);return()=>clearTimeout(timer);},[]);
 return <p className="typing-intro" aria-label={phrases[0]}><span ref={span} data-boxing-phrase={HERO_VARIANT==='boxing'?'':undefined} aria-hidden="true">{phrases[0]}</span><i aria-hidden="true" /></p>;
}
export function ProjectArchive(){
 const track=useRef<HTMLDivElement>(null);const [index,setIndex]=useState(0);const ordered=[...labProjects].sort((a,b)=>Number(b.name==='Website to APK')-Number(a.name==='Website to APK'));const drag=useRef<{x:number;left:number}|null>(null);
 const go=(n:number)=>{const el=track.current;if(!el)return;el.children[Math.max(0,Math.min(n,ordered.length-1))]?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'nearest',inline:'start'});};
 return <div className="archive-carousel"><div className="archive-track" ref={track} tabIndex={0} aria-label="Project Archive" onKeyDown={e=>{if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();go(index+(e.key==='ArrowRight'?1:-1));}}} onPointerDown={e=>{if(e.pointerType==='mouse'){drag.current={x:e.clientX,left:e.currentTarget.scrollLeft};}}} onPointerMove={e=>{if(drag.current&&e.buttons===1)e.currentTarget.scrollLeft=drag.current.left+drag.current.x-e.clientX;}} onPointerUp={()=>{drag.current=null;}} onPointerLeave={()=>{drag.current=null;}} onScroll={e=>{const el=e.currentTarget;setIndex(Math.round(el.scrollLeft/((el.children[0] as HTMLElement).offsetWidth+24)));}}>{ordered.map((p,i)=><article className="archive-card" key={p.name}><span className="mono-label">{String(i+1).padStart(2,'0')} / {p.type}</span><h3>{p.name}</h3><p>{p.note}</p><a href={p.repo} target="_blank" rel="noreferrer" draggable={false}>View repository ↗</a></article>)}</div><div className="archive-controls"><button onClick={()=>go(index-1)} disabled={index===0} aria-label="Previous project">←</button><span>{String(index+1).padStart(2,'0')} / {ordered.length}</span><progress value={index+1} max={ordered.length} aria-label="Archive position"/><button onClick={()=>go(index+1)} disabled={index>=ordered.length-1} aria-label="Next project">→</button></div></div>;
}
function calendarMonths(days: {date:string;count:number}[]){
 const labels:{label:string;column:number}[]=[];
 let previous='';
 days.forEach((day,index)=>{
  const month=day.date.slice(0,7);
  if(month!==previous){
   const column=Math.floor(index/7)+1;
   if(labels.at(-1)?.column!==column)labels.push({label:new Date(day.date+'T12:00:00Z').toLocaleString('en',{month:'short',timeZone:'UTC'}),column});
   previous=month;
  }
 });
 return labels;
}
export function ActivityCalendars(){
 const root=useRef<HTMLDivElement>(null);const [detail,setDetail]=useState('');
 useGSAP(()=>{const mm=gsap.matchMedia();mm.add('(prefers-reduced-motion: no-preference)',()=>{gsap.fromTo('.activity-grid',{opacity:.72,y:7},{opacity:1,y:0,ease:'none',scrollTrigger:{trigger:root.current,start:'top 90%',end:'top 55%',scrub:true}});});return()=>mm.revert();},{scope:root});
 return <div className="activity-section" ref={root}>
  <h2>Problem Solving</h2>
  <div className="activity-calendars">{Object.entries(activity).map(([name,data])=><article className={`activity-calendar ${name}`} key={name}>
   <header><a href={data.source} target="_blank" rel="noreferrer">{name==='github'?'GitHub':'LeetCode'} ↗</a><span>{data.days.length?`${data.total} ${name==='github'?'contributions':'submissions'}`:'Calendar unavailable'}</span></header>
   {data.days.length>0?<div className="activity-scroll" role="region" aria-label={`${name==='github'?'GitHub':'LeetCode'} activity calendar`} tabIndex={0}><div className="activity-months">{calendarMonths(data.days).map(m=><span key={m.column} style={{left:`calc(${m.column-1} * (var(--activity-cell) + var(--activity-gap)))`}}>{m.label}</span>)}</div><div className="activity-grid">{data.days.map(d=><button type="button" key={d.date} data-level={d.count===0?0:d.count<3?1:d.count<6?2:d.count<10?3:4} title={`${d.date}: ${d.count}`} aria-label={`${d.date}: ${d.count} activities`} onClick={()=>setDetail(`${name==='github'?'GitHub':'LeetCode'} · ${d.date}: ${d.count} activities`)} />)}</div></div>:<p>Public calendar data could not be retrieved. Visit the profile for current activity.</p>}
   <div className="activity-footer"><small>Updated {data.updated} · public data snapshot</small>{data.days.length>0&&<div className="activity-legend"><span>Less</span>{[0,1,2,3,4].map(i=><i data-level={i} key={i}/>)}<span>More</span></div>}</div>
  </article>)}</div>
  <p role="status" className="activity-detail">{detail}</p>
 </div>;
}
