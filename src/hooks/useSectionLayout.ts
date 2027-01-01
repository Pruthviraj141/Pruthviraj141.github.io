import { useEffect, type RefObject } from 'react';
import { requestScrollRefresh } from '../animations/scroll';
/** Lazy content changes downstream trigger coordinates. Batch layout refreshes. */
export function useSectionLayout(root: RefObject<HTMLElement | null>) {
  useEffect(()=>{
    let height=0;
    const observer=new ResizeObserver(([entry])=>{
      const next=entry.contentRect.height;
      if(Math.abs(next-height)<1)return;
      height=next;
      requestScrollRefresh();
    });
    if(root.current)observer.observe(root.current);
    return()=>observer.disconnect();
  },[root]);
}
