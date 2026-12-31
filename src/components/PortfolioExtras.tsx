import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import Lenis from 'lenis';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import activity from '../content/activity.json';
import 'lenis/dist/lenis.css';
import { HERO_VARIANT } from '../content/hero';
import { attachScrollControl, getScrollSettings } from '../config/scroll';
import { ProjectArena } from './ProjectArena';

export function ScrollCoordinator(){
  useEffect(() => {
    ScrollTrigger.config({ ignoreMobileResize: true });
    const media = gsap.matchMedia();
    media.add('(min-width: 1024px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
      let ticking = false;
      let disposed = false;
      let wheelDirection = 0;
      let previousWheel = -Infinity;
      let discreteWheel = false;
      const lenis = new Lenis({
        autoRaf: false,
        smoothWheel: true,
        syncTouch: false,
        virtualScroll: input => {
          const { event, deltaX, deltaY: delta } = input;
          if (!(event instanceof WheelEvent)) return true;
          if (event.ctrlKey || !event.cancelable ||
              Math.abs(deltaX) >= Math.abs(delta)) return false;

          const units = Math.abs(event.deltaY);
          const time = performance.now();
          const tickSize = (units >= 100 && units % 100 === 0) || (units >= 120 && units % 120 === 0);
          // Pixel deltas are only a heuristic. Keep the tuning stable within a gesture.
          if (time - previousWheel > 140) discreteWheel = event.deltaMode !== 0 || (!deltaX && tickSize);
          previousWheel = time;
          const { speed, smoothness } = getScrollSettings();
          lenis.options.lerp = discreteWheel ? smoothness : Math.min(.75, smoothness * 2.75);
          input.deltaY *= speed;
          const direction = Math.sign(delta);
          if (ticking && wheelDirection !== direction) lenis.reset();
          wheelDirection = direction;
          if (!ticking) {
            lenis.raf(time);
            // Lenis starts the tween after the virtual-input callback returns.
            queueMicrotask(() => {
              if (disposed || ticking || lenis.isScrolling !== 'smooth') return;
              ticking = true;
              gsap.ticker.add(tick, false, true);
            });
          }
          return true;
        },
      });
      function tick() {
        lenis.raf(performance.now());
        if (lenis.isScrolling !== 'smooth') {
          ticking = false;
          gsap.ticker.remove(tick);
        }
      }
      const interrupt = () => {
        if (lenis.isScrolling === 'smooth') lenis.reset();
      };
      const anchor = (event: MouseEvent) => {
        const link = (event.target as Element)?.closest?.('a[href^="#"]');
        if (link) interrupt();
      };
      const keyboard = (event: KeyboardEvent) => {
        if ([' ', 'ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End'].includes(event.key)) interrupt();
      };
      const detach = attachScrollControl(lenis);
      lenis.on('scroll', ScrollTrigger.update);
      window.addEventListener('click', anchor, true);
      window.addEventListener('keydown', keyboard, true);
      window.addEventListener('hashchange', interrupt);
      document.addEventListener('visibilitychange', interrupt);
      return () => {
        disposed = true;
        gsap.ticker.remove(tick);
        window.removeEventListener('click', anchor, true);
        window.removeEventListener('keydown', keyboard, true);
        window.removeEventListener('hashchange', interrupt);
        document.removeEventListener('visibilitychange', interrupt);
        detach();
        lenis.destroy();
      };
    });
    return () => media.revert();
  }, []);
  return null;
}
const phrases=['Building useful software.','Making apps people can use.','Creating AI tools.','Learning by building.','Solving everyday problems.'];
export function TypingIntro(){
 const span=useRef<HTMLSpanElement>(null);
 useEffect(()=>{if(HERO_VARIANT==='boxing'||matchMedia('(prefers-reduced-motion: reduce)').matches)return;let phrase=0,count=0,deleting=false,timer:ReturnType<typeof setTimeout>;const run=()=>{if(!span.current)return;if(document.hidden){timer=setTimeout(run,500);return;}const text=phrases[phrase];count+=deleting?-1:1;span.current.textContent=text.slice(0,count);let delay=deleting?32:62;if(count===text.length){deleting=true;delay=1800;}if(count===0){deleting=false;phrase=(phrase+1)%phrases.length;delay=300;}timer=setTimeout(run,delay);};timer=setTimeout(run,300);return()=>clearTimeout(timer);},[]);
 return <p className="typing-intro" aria-label={phrases[0]}><span ref={span} data-boxing-phrase={HERO_VARIANT==='boxing'?'':undefined} aria-hidden="true">{phrases[0]}</span><i aria-hidden="true" /></p>;
}
export function ProjectArchive(){ return <ProjectArena />; }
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
