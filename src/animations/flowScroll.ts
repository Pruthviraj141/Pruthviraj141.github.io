import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { createSvgFlow } from './svgFlow';

/** Equal mobile stage windows, with a readable pause at each node. Desktop stays linear. */
export function stagePacing(value:number,stages:number,stageProgress:(index:number)=>number){
  const position=Math.max(0,Math.min(stages-1,value*stages-.5));
  const index=Math.min(stages-2,Math.floor(position));
  const travel=Math.max(0,Math.min(1,(position-index-.2)/.6));
  const eased=travel*travel*(3-2*travel);
  return stageProgress(index)+(stageProgress(index+1)-stageProgress(index))*eased;
}

export function createFlowScroll({root,driver,mobile,stages,visual,trigger,start,end,priority=0,render}:{
  root:HTMLElement;driver:ReturnType<typeof createSvgFlow>;mobile:boolean;stages:number;
  visual:Element;trigger:Element;start:string;end:string;priority?:number;render:(progress:number)=>void;
}){
  const clock={value:0};
  let disposed=false;
  const draw=(value:number)=>{if(!disposed)render(value);};
  const paint=(value:number)=>{if(driver.canScroll())draw(mobile?stagePacing(value,stages,driver.stageProgress):value);};
  const tween=mobile?gsap.to(clock,{value:1,duration:1,paused:true,ease:'none',onUpdate:()=>paint(clock.value)}):null;
  const settle=(progress:number)=>{if(!driver.canScroll())return;tween?.progress(progress,true);paint(progress);};
  const scroll=ScrollTrigger.create({
    trigger:mobile?visual:trigger,start:mobile?'top 88%':start,end:mobile?'bottom 16%':end,
    animation:tween??undefined,scrub:mobile?0.22:false,invalidateOnRefresh:true,refreshPriority:priority,
    onUpdate:self=>{if(!mobile)paint(self.progress);},
    onRefresh:self=>{root.dataset.scrollStart=String(self.start);root.dataset.scrollEnd=String(self.end);settle(self.progress);},
    onLeave:self=>settle(self.progress),onLeaveBack:self=>settle(self.progress),
  });
  return {
    select(value:number){
      scroll.getTween()?.pause();
      // Put the playhead at the chosen stage before the next native scroll resumes it.
      let raw=value;
      if(mobile){let closest=0;for(let i=1;i<stages;i++)if(Math.abs(driver.stageProgress(i)-value)<Math.abs(driver.stageProgress(closest)-value))closest=i;raw=(closest+.5)/stages;}
      tween?.progress(raw,true);driver.hold();draw(value);
    },
    destroy(){disposed=true;scroll.kill();tween?.kill();},
  };
}
