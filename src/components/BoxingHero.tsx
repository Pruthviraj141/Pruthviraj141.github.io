import { useEffect, useRef, useState, type MouseEvent } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Volume2, VolumeX } from 'lucide-react';
import { createBoxingSound, type BoxingSound } from '../animations/boxingSound';
import type { BoxingScene } from '../animations/boxingScene';
import './BoxingHero.css';
import fighterUrl from '../assets/fighter.glb?url';
import { jumpToPosition } from '../config/scroll';
gsap.registerPlugin(ScrollTrigger);
const phrases=['Building AI tools.','Making useful apps.','Learning by building.','Trying ideas in code.'];
export default function BoxingHero(){
 const host=useRef<HTMLDivElement>(null),label=useRef<HTMLSpanElement>(null),bar=useRef<HTMLSpanElement>(null);
 const sceneRef=useRef<BoxingScene|null>(null),soundRef=useRef<BoxingSound|null>(null);
 const [soundOn,setSoundOn]=useState(false);
 const [fullMotion,setFullMotion]=useState(false);
 const connection=(navigator as Navigator & {connection?:{saveData?:boolean;effectiveType?:string;downlink?:number};deviceMemory?:number});
 const constrained=!!connection.connection?.saveData||/^(slow-)?2g$|^3g$/.test(connection.connection?.effectiveType||'')||(connection.deviceMemory!==undefined&&connection.deviceMemory<=2)||navigator.hardwareConcurrency<=2;
 useEffect(()=>{
  const impact=(event:Event)=>{
   const detail=(event as CustomEvent<{x:number;volume:number}>).detail;
   soundRef.current?.cursorImpact(detail.x,detail.volume);
  };
  window.addEventListener('boxing-cursor-impact',impact);
  return()=>window.removeEventListener('boxing-cursor-impact',impact);
 },[]);
 const toggleSound=async()=>{
  if(soundOn){soundRef.current?.mute();setSoundOn(false);return;}
  try{
   const sound=soundRef.current||createBoxingSound(`${import.meta.env.BASE_URL}boxing/audio/`);
   soundRef.current=sound;sceneRef.current?.setSound(sound);
   if(await sound.enable())setSoundOn(true);
  }catch(error){if(host.current)host.current.dataset.soundError=String(error);soundRef.current?.mute();setSoundOn(false);}
 };
 const skipToProjects=(event:MouseEvent<HTMLAnchorElement>)=>{
  event.preventDefault();
  sceneRef.current?.skipSound();
  const work=document.getElementById('work');if(!work)return;
  const header=document.querySelector<HTMLElement>('.site-header');
  const offset=(header?.getBoundingClientRect().height||0)+16;
  const top=work.getBoundingClientRect().top+window.scrollY-offset;
  jumpToPosition(top);
 };
 useEffect(()=>{
  const element=host.current;if(!element)return;
  const hero=element.closest<HTMLElement>('.hero');if(!hero)return;
  let disposed=false,scene:BoxingScene|undefined;const media=gsap.matchMedia();
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  // Reduced motion keeps a real rendered pose and does not download the model.
  if(reduced.matches||constrained&&!fullMotion){window.dispatchEvent(new CustomEvent('portfolio:loading',{detail:'fallback'}));return;}
  const update=(p:number,name:string)=>{
   if(label.current)label.current.textContent=name;
   if(bar.current)bar.current.style.transform=`scaleX(${p})`;
   const phrase=hero.querySelector<HTMLElement>('[data-boxing-phrase]');
   if(phrase){const phase=p*(phrases.length-1),index=Math.floor(phase),text=phrases[index];phrase.textContent=text.slice(0,Math.max(1,Math.ceil((phase-index)*text.length*2)))||text; if(p<.02||p===1)phrase.textContent=phrases[p===1?phrases.length-1:0];}
  };
  // Reserve the authored scroll distance before any network or GPU work.
  let latestProgress=0;
  // ScrollTrigger already batches updates; a second rAF added a frame of latency.
  const sync=(p:number)=>{if(scene&&p===latestProgress)return;latestProgress=p;update(p,'Scroll to explore');scene?.setProgress(p);};
  media.add({desktop:'(min-width: 681px)',mobile:'(max-width: 680px)',motion:'(prefers-reduced-motion: no-preference)'},context=>{
   if(!context.conditions?.motion)return;
   const desktop=!!context.conditions.desktop;
   const target=desktop?hero:element.parentElement||element;
   const trigger=ScrollTrigger.create({id:'boxing-performance',refreshPriority:20,pinSpacing:true,trigger:target,pin:target,start:desktop?'top 82px':'top 76px',end:()=>`+=${document.documentElement.clientHeight*(desktop?7.6:2.2)}`,invalidateOnRefresh:true,anticipatePin:1,
    onUpdate:self=>sync(self.progress),onRefresh:self=>{element.dataset.scrollStart=String(self.start);element.dataset.scrollEnd=String(self.end);sync(self.progress);}});
   return()=>trigger.kill();
  });
  const controller=new AbortController();
  // Fetch bytes concurrently with the renderer chunk; never request a second copy.
  const model=fetch(fighterUrl,{signal:controller.signal,priority:'low'} as RequestInit & {priority:string}).then(response=>{if(!response.ok)throw Error('Boxer unavailable');return response.arrayBuffer();}).then(data=>{if(!disposed)window.dispatchEvent(new CustomEvent('portfolio:loading',{detail:'model'}));return data;});
  void Promise.all([import('../animations/boxingScene.js').then(module=>{if(!disposed)window.dispatchEvent(new CustomEvent('portfolio:loading',{detail:'renderer'}));return module;}),model]).then(async([{createCinematic},modelData])=>{
   if(disposed)return;
   const instance=await createCinematic(element,fighterUrl,{onProgress:update,modelData});
   if(disposed){instance.dispose();return;}
   scene=instance;sceneRef.current=instance;
   instance.setProgress(latestProgress);
   window.dispatchEvent(new CustomEvent('portfolio:loading',{detail:'ready'}));
   if(soundRef.current)instance.setSound(soundRef.current);
  }).catch(()=>{if(disposed)return;window.dispatchEvent(new CustomEvent('portfolio:loading',{detail:'fallback'}));element.dataset.failed='true';if(label.current)label.current.textContent='Discipline. Focus. Growth.';});
  return()=>{disposed=true;controller.abort();media.revert();scene?.dispose();sceneRef.current=null;soundRef.current?.dispose();soundRef.current=null;};
 },[constrained,fullMotion]);
 return <div className="boxing-exhibit">
  <div ref={host} className="boxing-stage" role="img" aria-label="Kickboxer performing a scroll-controlled sequence of punches, defence and kicks">
   <img className="boxing-poster" fetchPriority="high" src={`${import.meta.env.BASE_URL}boxing/poster.webp`} width="945" height="715" alt="Athletic boxer wearing red gloves and burgundy trunks" />
  </div>
  <div className="boxing-caption"><span>Discipline in motion</span><span ref={label}>Scroll to explore</span></div>
  <div className="boxing-progress" aria-hidden="true"><span ref={bar}/></div>
  {constrained&&!fullMotion&&<button className="boxing-sound" type="button" onClick={()=>setFullMotion(true)}>Enable full boxing animation</button>}
  <div className="boxing-actions"><a href="#work" onClick={skipToProjects}>Skip to projects ↓</a><button className="boxing-sound" type="button" aria-label={soundOn?'Sound On — mute boxing effects':'Sound Off — enable boxing effects'} aria-pressed={soundOn} onClick={toggleSound}>{soundOn?<Volume2 size={14} aria-hidden="true"/>:<VolumeX size={14} aria-hidden="true"/>}<span>Sound {soundOn?'On':'Off'}</span></button><a href={`${import.meta.env.BASE_URL}boxing/ATTRIBUTION.txt`}>Asset credits</a></div>
 </div>;
}
