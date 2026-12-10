import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function GeometricSignal() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo('.signal-line', { strokeDashoffset: 600 }, { strokeDashoffset: 0, duration: 1.4, stagger: 0.12, ease: 'power3.out' });
      gsap.fromTo('.signal-node', { scale: 0, opacity: 0, transformOrigin: 'center' }, { scale: 1, opacity: 1, duration: 0.5, stagger: 0.1, delay: 0.65, ease: 'back.out(1.6)' });
    });

    mm.add('(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)', () => {
      const stage = root.current;
      if (!stage) return;

      const onPointerMove = (event: PointerEvent) => {
        const bounds = stage.getBoundingClientRect();
        const x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 2;
        const y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 2;
        gsap.to('.signal-assembly', { x: x * 7, y: y * 7, duration: 0.7, ease: 'power2.out', overwrite: true });
      };
      const reset = () => gsap.to('.signal-assembly', { x: 0, y: 0, duration: 0.8, ease: 'power3.out', overwrite: true });
      stage.addEventListener('pointermove', onPointerMove);
      stage.addEventListener('pointerleave', reset);

      return () => {
        stage.removeEventListener('pointermove', onPointerMove);
        stage.removeEventListener('pointerleave', reset);
      };
    });

    mm.add('(prefers-reduced-motion: no-preference) and (min-width: 768px)', () => {
      gsap.to('.signal-orbit', {
        rotate: 10,
        transformOrigin: 'center',
        ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: 1.2 },
      });
    });

    return () => mm.revert();
  }, { scope: root });

  return (
    <div className="signal-stage" ref={root} aria-label="Abstract geometric diagram representing systems in motion" role="img">
      <svg className="signal-svg" viewBox="0 0 520 520" aria-hidden="true">
        <g className="signal-assembly">
          <circle className="signal-orbit" cx="260" cy="260" r="188" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="2 10" opacity=".52" />
          <circle cx="260" cy="260" r="120" fill="none" stroke="currentColor" strokeWidth="1" opacity=".25" />
          <path className="signal-line" d="M65 260 H195 M325 260 H455 M260 65 V195 M260 325 V455" fill="none" stroke="currentColor" strokeWidth="1.4" strokeDasharray="600" />
          <path className="signal-line" d="M122 122 L214 214 M306 306 L398 398 M398 122 L306 214 M214 306 L122 398" fill="none" stroke="currentColor" strokeWidth="1.2" strokeDasharray="600" opacity=".66" />
          <path className="signal-line" d="M96 346 C152 292 178 292 225 326 C270 359 312 326 424 210" fill="none" stroke="var(--burgundy)" strokeWidth="2" strokeDasharray="600" />
          <path className="signal-line" d="M88 190 C144 234 181 228 236 178 C284 135 333 148 432 282" fill="none" stroke="var(--brass)" strokeWidth="1.8" strokeDasharray="600" />
          <g className="signal-node" fill="var(--ivory)" stroke="var(--ink)" strokeWidth="1.4">
            <circle cx="65" cy="260" r="7" /><circle cx="455" cy="260" r="7" />
            <circle cx="260" cy="65" r="7" /><circle cx="260" cy="455" r="7" />
            <circle cx="122" cy="122" r="5" /><circle cx="398" cy="398" r="5" />
            <circle cx="398" cy="122" r="5" /><circle cx="122" cy="398" r="5" />
          </g>
          <circle className="signal-core" cx="260" cy="260" r="38" fill="var(--blue)" />
          <path d="M246 260h28M260 246v28" stroke="var(--ivory)" strokeWidth="1.5" />
        </g>
      </svg>
      <span className="signal-caption signal-caption-top">inputs / decisions</span>
      <span className="signal-caption signal-caption-bottom">systems in motion</span>
    </div>
  );
}
