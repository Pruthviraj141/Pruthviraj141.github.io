import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** A scroll-operated architectural illustration, never a product demo. */
export function IntentSequence() {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add({ motion: '(prefers-reduced-motion: no-preference)', desktop: '(min-width: 900px)' }, (context) => {
      if (!context.conditions?.motion) return;
      const desktop = Boolean(context.conditions.desktop);
      const timeline = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: {
        trigger: root.current, start: desktop ? 'top 100px' : 'top 75%',
        end: desktop ? '+=800' : 'bottom 35%', scrub: .45,
        pin: desktop ? '.intent-canvas' : false, invalidateOnRefresh: true,
      } });
      timeline.fromTo('.intent-letter', { yPercent: 26, rotate: -5 }, { yPercent: 0, rotate: 0, stagger: .045, duration: .6 }, 0)
        .fromTo('.intent-trace', { strokeDashoffset: 1100 }, { strokeDashoffset: 0, duration: 1.2 }, .1)
        .fromTo('.intent-geometry', { rotate: -32, scale: .65, transformOrigin: 'center' }, { rotate: 0, scale: 1, duration: 1 }, .1)
        .fromTo('.intent-phase', { opacity: .78 }, { opacity: 1, stagger: .35, duration: .25 }, .2)
        .fromTo('.intent-echo', { xPercent: -5, opacity: .02 }, { xPercent: 5, opacity: .16, duration: 1.4 }, 0);
    });
    return () => mm.revert();
  }, { scope: root });
  return <section ref={root} className="intent-sequence" aria-labelledby="intent-title">
    <div className="intent-canvas">
      <div className="intent-meta"><span>Engineering with intent</span><span>Scroll to trace the idea ↓</span></div>
      <div className="intent-composition">
        <span className="intent-echo" aria-hidden="true">intent.</span>
        <h2 id="intent-title" aria-label="From intent to impact."><span className="intent-prelude">From intent</span><span className="intent-word" aria-hidden="true">{'to impact.'.split('').map((letter, i) => <span className="intent-letter" key={i}>{letter === ' ' ? '\u00a0' : letter}</span>)}</span></h2>
        <svg className="intent-geometry" viewBox="0 0 500 350" aria-hidden="true">
          <ellipse cx="250" cy="175" rx="185" ry="105" />
          <ellipse cx="250" cy="175" rx="105" ry="155" transform="rotate(35 250 175)" />
          <ellipse cx="250" cy="175" rx="105" ry="155" transform="rotate(-35 250 175)" />
          <path className="intent-trace" d="M 25 175 C 125 175 120 55 250 55 S 390 295 250 295 S 120 175 475 175" />
          <circle cx="250" cy="175" r="9" />
        </svg>
      </div>
      <ol className="intent-phases"><li className="intent-phase"><span>Input</span><p>Start with a useful problem.</p></li><li className="intent-phase"><span>Decision</span><p>Make the trade-offs explicit.</p></li><li className="intent-phase"><span>System</span><p>Connect the parts with purpose.</p></li></ol>
      <a className="text-link" href="#work">Explore the systems <span aria-hidden="true">↗</span></a>
    </div>
  </section>;
}
