import { useEffect, useRef, useState, type RefObject } from 'react';

/** A timeout only while visible and unoccupied; never a permanent animation loop. */
export function useAutoBrowse(root: RefObject<HTMLElement | null>, advance: () => void, interval = 6000, suspend?: () => void) {
  const callback = useRef({advance,suspend});
  callback.current = {advance,suspend};
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    let timer: ReturnType<typeof setTimeout> | undefined, visible = false, hover = false, pressing = false, disposed = false;
    const schedule = () => {
      if(disposed)return;
      clearTimeout(timer);
      const focused = element.contains(document.activeElement);
      const blocked = paused || media.matches || !visible || document.hidden || hover || pressing || focused || !!element.querySelector('details[open]');
      if(blocked&&element.dataset.autoplay==='playing')callback.current.suspend?.();
      element.dataset.autoplay = blocked ? 'paused' : 'playing';
      if (!blocked) timer = setTimeout(() => { callback.current.advance(); schedule(); }, interval);
    };
    const enter = (e: PointerEvent) => { if(e.pointerType==='mouse'){hover=true;schedule();} };
    const leave = () => {hover=false;schedule();};
    const down = () => {pressing=true;schedule();};
    const up = () => {pressing=false;schedule();};
    const blur = () => {queueMicrotask(schedule);};
    const preference = () => {setReduced(media.matches);schedule();};
    const observer = new IntersectionObserver(([entry])=>{visible=entry.intersectionRatio>=.25;schedule();},{threshold:[0,.25]});
    observer.observe(element);
    element.addEventListener('pointerenter',enter); element.addEventListener('pointerleave',leave);
    element.addEventListener('pointerdown',down); window.addEventListener('pointerup',up); window.addEventListener('pointercancel',up);
    element.addEventListener('focusin',schedule); element.addEventListener('focusout',blur);element.addEventListener('toggle',schedule,true);
    document.addEventListener('visibilitychange',schedule);media.addEventListener('change',preference);schedule();
    return()=>{disposed=true;clearTimeout(timer);observer.disconnect();element.removeEventListener('pointerenter',enter);element.removeEventListener('pointerleave',leave);element.removeEventListener('pointerdown',down);window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',up);element.removeEventListener('focusin',schedule);element.removeEventListener('focusout',blur);element.removeEventListener('toggle',schedule,true);document.removeEventListener('visibilitychange',schedule);media.removeEventListener('change',preference);};
  },[paused,interval,root]);
  return {paused:paused||reduced,reduced,toggle:()=>setPaused(value=>!value)};
}
