import { useRef, useState } from 'react';
import { ArrowDownRight } from 'lucide-react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { projects } from '../content/portfolio';

const plates = [
  { layers: ['Safety screen', 'Retrieval', 'Response'], line: 'Route a question through evidence.' },
  { layers: ['Language', 'Sign lookup', 'Avatar'], line: 'Compile language into a sign sequence.' },
  { layers: ['Capture', 'Enrichment', 'Sync'], line: 'Save the link. Enrich it later.' },
  { layers: ['Transaction', 'Local queue', 'Cloud sync'], line: 'Keep billing when the network drops.' },
];

// Orthographic projection keeps every trace registered across the three sheets.
function sheetPoint(u: number, v: number, height = 0) {
  return [222 + (u - v) * 112, 78 + (u + v) * 43 - height];
}
function crossSection(row: number, variant: number) {
  return Array.from({ length: 49 }, (_, step) => {
    const u = step / 48 * 2 - 1;
    const v = row / 24 * 2 - 1;
    const x = u - 0.18 * Math.cos(v * 2 + variant);
    const wave = 62 * Math.exp(-5 * x * x - 2.8 * v * v) * (1 + 0.15 * Math.sin(4 * v + variant));
    return (step ? 'L' : 'M') + sheetPoint(u, v, wave).map(n => n.toFixed(1)).join(' ');
  }).join(' ');
}
export function SystemPlate() {
  const [selected, setSelected] = useState(0);
  const root = useRef<HTMLElement>(null);
  const project = projects[selected];
  const plate = plates[selected];
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add({ desktop: '(min-width: 681px)', mobile: '(max-width: 680px)', motion: '(prefers-reduced-motion: no-preference)' }, context => {
      if (!context.conditions?.motion) return;
      const end = context.conditions.desktop ? 42 : 25;
      const scene = gsap.timeline({ scrollTrigger: { trigger: root.current, start: 'center center', end: 'bottom top', scrub: 0.35 }, defaults: { ease: 'none' } });
      scene.to('.sheet-top', { y: -end }, 0).to('.sheet-base', { y: end }, 0);
      scene.fromTo('.sheet-wire', { strokeDashoffset: 1 }, { strokeDashoffset: 0 }, 0);
    });
    return () => mm.revert();
  }, { scope: root });
  return <figure className="system-plate" ref={root}>
    <figcaption><span>System studies</span><span>{project.number} / 04</span></figcaption>
    <svg className="plate-drawing" viewBox="-25 -42 540 368" aria-label={project.name + ' conceptual system cutaway'} role="img">
      <defs><pattern id="plate-grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="currentColor" opacity=".09"/></pattern></defs>
      <rect x="-25" y="-42" width="540" height="368" fill="url(#plate-grid)"/>
      <g fill="none" stroke="currentColor" strokeWidth=".8">
        <path d="M-2 80V214 M222 164V298 M446 80V214" strokeDasharray="3 5" opacity=".42"/>
        {[2, 1, 0].map(layer => <g key={layer} transform={'translate(0 '+ layer * 62 +')'}>
          <g className={['sheet-top','sheet-middle','sheet-base'][layer]}>
            <path d="M-2 78 222 -8 446 78 222 164Z" className="sheet-fill"/>
            {layer === 0 ? Array.from({length:25}, (_, i) => <path key={i} d={crossSection(i, selected)} className="contour"/>) :
             Array.from({length:9}, (_, i) => <path key={i} opacity=".45" d={'M'+sheetPoint(-1, i/4-1)+'L'+sheetPoint(1, i/4-1)+'M'+sheetPoint(i/4-1,-1)+'L'+sheetPoint(i/4-1,1)}/>)}
            <path d="M-2 78 222 164 446 78v6l-224 86L-2 84Z" className="sheet-edge"/>
            <path className="sheet-wire" d="M54 99 110 78 166 99 278 56 334 78 390 57" strokeWidth="2" pathLength="1" strokeDasharray="1"/>
            <text x="455" y="82" className="sheet-number">0{layer+1}</text>
          </g></g>)}
      </g>
    </svg>
    <div className="plate-caption"><a href={'#exhibit-'+project.id}>{project.name}<ArrowDownRight size={22}/></a>
      <p className="plate-phrase" key={project.id}><span>{plate.line}</span></p></div>
    <ol className="plate-legend">{plate.layers.map((label,i)=><li key={label}><small>0{i+1}</small>{label}</li>)}</ol>
    <div className="plate-picker" aria-label="Choose a system study">{projects.map((p,i)=><button key={p.id} type="button" aria-pressed={selected===i} onClick={()=>setSelected(i)}>{p.name}</button>)}</div>
  </figure>;
}
