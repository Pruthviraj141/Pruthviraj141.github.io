import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion, reduceMotion } from '../config/motion';
import { jumpToPosition } from '../config/scroll';
gsap.registerPlugin(Flip);

/** Keep the same visual and title nodes while their editorial layout expands. */
export function transitionCaseStudy(root: HTMLElement, commit: () => void, closing: boolean, scroll: number) {
  if (reduceMotion()) {
    commit();
    ScrollTrigger.refresh();
    if (closing) jumpToPosition(scroll);
    return () => {};
  }
  const targets = root.querySelectorAll('.project-visual, .project-copy h3');
  Flip.killFlipsOf(targets, true);
  const state = Flip.getState(targets);
  commit();
  ScrollTrigger.refresh();
  if (closing) jumpToPosition(scroll);
  const flip = Flip.from(state, { duration: motion.duration.settle, ease: motion.ease.settle, scale: true, nested: true });
  const reveal = closing ? null : gsap.fromTo(root.querySelectorAll('.case-study > *'), {opacity:0,y:motion.reveal.distance}, {opacity:1,y:0,duration:motion.duration.reveal,stagger:motion.reveal.stagger,ease:motion.ease.settle,clearProps:'opacity,transform'});
  return () => { flip.progress(1).kill(); reveal?.progress(1).kill(); gsap.set(targets,{clearProps:'transform,width,height'}); gsap.set(root.querySelectorAll('.case-study > *'),{clearProps:'opacity,transform'}); };
}
