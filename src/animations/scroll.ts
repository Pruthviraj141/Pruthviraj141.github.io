import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export { ScrollTrigger };

let refreshFrame: number | undefined;
export function requestScrollRefresh() {
  if (refreshFrame !== undefined) return;
  refreshFrame = requestAnimationFrame(() => {
    refreshFrame = undefined;
    ScrollTrigger.refresh(true);
  });
}
