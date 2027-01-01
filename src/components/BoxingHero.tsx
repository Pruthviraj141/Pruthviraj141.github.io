import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { requestScrollRefresh, ScrollTrigger } from '../animations/scroll';
import { Volume2, VolumeX } from 'lucide-react';
import { createBoxingSound, type BoxingSound } from '../animations/boxingSound';
import type { BoxingScene } from '../animations/boxingScene';
import './BoxingHero.css';
import fighterUrl from '../assets/fighter.glb?url';
import { stickyHeaderBottom } from '../config/scroll';
import { motion } from '../config/motion';
const phrases=['Building AI tools.','Making useful apps.','Learning by building.','Trying ideas in code.'];
// Viewport lengths from the original choreography, including its slow-motion impacts.
const boxingScroll = { desktop: 7.6, mobile: 2.2 };
export default function BoxingHero(){
 const host=useRef<HTMLDivElement>(null),label=useRef<HTMLSpanElement>(null),bar=useRef<HTMLSpanElement>(null);
 const sceneRef=useRef<BoxingScene|null>(null),soundRef=useRef<BoxingSound|null>(null);
 const [soundOn,setSoundOn]=useState(false);
 const [fullMotion,setFullMotion]=useState(false);
 const [reduced,setReduced]=useState(()=>matchMedia(motion.reduced).matches);
 const connection=(navigator as Navigator & {connection?:{saveData?:boolean;effectiveType?:string;downlink?:number};deviceMemory?:number});
 const constrained=!!connection.connection?.saveData||/^(slow-)?2g$|^3g$/.test(connection.connection?.effectiveType||'')||(connection.deviceMemory!==undefined&&connection.deviceMemory<=2)||navigator.hardwareConcurrency<=2;
 useEffect(()=>{
  const impact=(event:Event)=>{
   const detail=(event as CustomEvent<{x:number;volume:number}>).detail;
   soundRef.current?.cursorImpact(detail.x,detail.volume);
  };
  window.addEventListener('boxing-cursor-impact',impact);
  const preference=matchMedia(motion.reduced);
  const change=()=>setReduced(preference.matches);
  preference.addEventListener('change',change);
  return()=>{
   window.removeEventListener('boxing-cursor-impact',impact);
   preference.removeEventListener('change',change);
   soundRef.current?.dispose();
   soundRef.current=null;
  };
 },[]);
 const toggleSound=async()=>{
  if(soundOn){soundRef.current?.mute();setSoundOn(false);return;}
  try{
   const sound=soundRef.current||createBoxingSound(`${import.meta.env.BASE_URL}boxing/audio/`);
   soundRef.current=sound;sceneRef.current?.setSound(sound);
   if(await sound.enable())setSoundOn(true);
  }catch(error){if(host.current)host.current.dataset.soundError=String(error);soundRef.current?.mute();setSoundOn(false);}
 };
 useEffect(()=>{
  const element=host.current;if(!element)return;
  const hero=element.closest<HTMLElement>('.hero');if(!hero)return;
  let disposed=false,scene:BoxingScene|undefined;const media=gsap.matchMedia();
  // Reduced motion keeps a real rendered pose and does not download the model.
  if(reduced||constrained&&!fullMotion){
   if(label.current)label.current.textContent='Boxer illustration';
   window.dispatchEvent(new CustomEvent('portfolio:loading',{detail:'fallback'}));
   return;
  }
  if(label.current)label.current.textContent='Scroll to explore';
  const phrase=hero.querySelector<HTMLElement>('[data-boxing-phrase]');
  let caption='';
  const update=(p:number,name:string)=>{
   if(name!==caption&&label.current){label.current.textContent=name;caption=name;}
   if(bar.current)bar.current.style.transform=`scaleX(${p})`;
   const text=phrases[Math.min(phrases.length-1,Math.floor(p*phrases.length))];
   if(phrase&&phrase.textContent!==text)phrase.textContent=text;
  };
  // Reserve the authored scroll distance before any network or GPU work.
  let latestProgress=0;
  // ScrollTrigger already batches updates; a second rAF added a frame of latency.
  const sync=(p:number)=>{
   if(p===latestProgress)return;
   latestProgress=p;
   if(scene)scene.setProgress(p);
   else update(p,'Scroll to explore');
  };
  media.add({
   desktop:'(min-width: 681px)',
   tall:'(min-height: 560px)',
   all:'all',
  },context=>{
   const exhibit=element.parentElement??element;
   const desktop=Boolean(context.conditions?.desktop);
   const pinned=Boolean(context.conditions?.tall);
   const target=pinned&&desktop?hero:exhibit;
   const header=document.querySelector<HTMLElement>('.site-header');
   const pinTop=()=>{
    const phoneInset=pinned&&!desktop
     ?gsap.utils.clamp(0,72,(document.documentElement.clientHeight-560)/3):0;
    const top=pinned&&desktop?(header?.offsetHeight??0):Math.ceil(stickyHeaderBottom()+12+phoneInset);
    if(pinned)hero.style.setProperty('--boxing-pin-top',`${top}px`);
    return top;
   };
   if(pinned){
    hero.dataset.boxingPin=desktop?'hero':'exhibit';
    pinTop();
   }
   const trigger=ScrollTrigger.create({
    id:'boxing-performance',refreshPriority:20,trigger:target,pin:pinned,
    // GSAP defaults to zero pin spacing inside the mobile flex hero.
    pinSpacing:true,anticipatePin:pinned?1:0,
    start:()=>pinned?`clamp(top ${pinTop()}px)`:'clamp(top 90%)',
    // The pinned panel spans a stable large viewport, even when mobile browser chrome moves.
    end:()=>pinned
     ?`+=${Math.round((target.offsetHeight+pinTop())*(desktop?boxingScroll.desktop:boxingScroll.mobile))}`
     :`bottom ${pinTop()}px`,
    onUpdate:self=>sync(self.progress),
    onRefresh:self=>{
     element.dataset.scrollStart=String(self.start);
     element.dataset.scrollEnd=String(self.end);
     sync(self.progress);
    },
   });
   requestScrollRefresh();
   return()=>{
    trigger.kill();
    delete hero.dataset.boxingPin;
    hero.style.removeProperty('--boxing-pin-top');
    delete element.dataset.scrollStart;
    delete element.dataset.scrollEnd;
   };
  });
  const controller=new AbortController();
  const prepare=async()=>{
   // Download the model and renderer together when the stage approaches the viewport.
   try{
    const model=fetch(fighterUrl,{signal:controller.signal,priority:'low'} as RequestInit & {priority:string})
      .then(response=>{if(!response.ok)throw Error('Boxer unavailable');return response.arrayBuffer();})
      .then(data=>{if(!disposed)window.dispatchEvent(new CustomEvent('portfolio:loading',{detail:'model'}));return data;});
    const poster=element.querySelector('img');
    const painted=async()=>{
     await poster?.decode().catch(()=>{});
     await new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())));
     controller.signal.throwIfAborted();
    };
    const renderer=painted().then(()=>import('../animations/boxingScene.js'))
      .then(module=>{if(!disposed)window.dispatchEvent(new CustomEvent('portfolio:loading',{detail:'renderer'}));return module;});
    const [{createCinematic},modelData]=await Promise.all([renderer,model]);
    if(disposed)return;
    const instance=await createCinematic(element,fighterUrl,{onProgress:update,modelData,signal:controller.signal});
    if(disposed){instance.dispose();return;}
    scene=instance;sceneRef.current=instance;
    instance.setProgress(latestProgress);
    if(soundRef.current)instance.setSound(soundRef.current);
    window.dispatchEvent(new CustomEvent('portfolio:loading',{detail:'ready'}));
   }catch{
    if(disposed)return;
    window.dispatchEvent(new CustomEvent('portfolio:loading',{detail:'fallback'}));
    element.dataset.failed='true';
    media.revert();
    requestScrollRefresh();
    if(label.current)label.current.textContent='Discipline. Focus. Growth.';
   }
  };
  const near=new IntersectionObserver(([entry])=>{
   if(!entry.isIntersecting)return;
   near.disconnect();
   if(!disposed)void prepare();
  },{rootMargin:'160px 0px'});
  near.observe(element);
  return()=>{
   disposed=true;
   near.disconnect();
   controller.abort();
   media.revert();
   scene?.dispose();
   sceneRef.current=null;
   delete element.dataset.ready;
   delete element.dataset.failed;
   delete element.dataset.progress;
   if(bar.current)bar.current.style.transform='';
   if(phrase)phrase.textContent=phrases[0];
   requestScrollRefresh();
  };
 },[constrained,fullMotion,reduced]);
 return <div className="boxing-exhibit">
  <div ref={host} className="boxing-stage" role="img" aria-label="Kickboxer performing a scroll-controlled sequence of punches, defence and kicks">
   <img className="boxing-poster" fetchPriority="high" src={`${import.meta.env.BASE_URL}boxing/poster.webp`} width="945" height="715" alt="Athletic boxer wearing red gloves and burgundy trunks" />
  </div>
  <div className="boxing-caption"><span>Discipline in motion</span><span ref={label}>Scroll to explore</span></div>
  <div className="boxing-progress" aria-hidden="true"><span ref={bar}/></div>
  {constrained&&!fullMotion&&!reduced&&<button className="boxing-sound" type="button" onClick={()=>setFullMotion(true)}>Enable full boxing animation</button>}
  <div className="boxing-actions"><a href="#work" onClick={()=>sceneRef.current?.skipSound()}>Skip to projects ↓</a><button className="boxing-sound" type="button" aria-label={soundOn?'Sound On — mute boxing effects':'Sound Off — enable boxing effects'} aria-pressed={soundOn} onClick={toggleSound}>{soundOn?<Volume2 size={14} aria-hidden="true"/>:<VolumeX size={14} aria-hidden="true"/>}<span>Sound {soundOn?'On':'Off'}</span></button><a href={`${import.meta.env.BASE_URL}boxing/ATTRIBUTION.txt`}>Asset credits</a></div>
 </div>;
}
