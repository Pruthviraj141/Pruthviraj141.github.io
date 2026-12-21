import { useEffect } from 'react';
import { createFracturePattern } from '../animations/impactGlass';
import { boxingCursorConfig as config } from '../config/boxingCursor';
import './BoxingCursor.css';

const NS = 'http://www.w3.org/2000/svg';
const svgNode = (name: string, attributes: Record<string, string>) => {
  const node = document.createElementNS(NS, name);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
  return node;
};
const patterns = Array.from({ length: 4 }, (_, index) =>
  createFracturePattern(index * 47 + 7, 'power', config.impactRadius, 0));

export function BoxingCursor() {
  useEffect(() => {
    if (!config.enabled) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const fine = matchMedia('(hover: hover) and (pointer: fine)');
    const layer = document.createElement('div');
    layer.className = 'cursor-impact-layer';
    layer.setAttribute('aria-hidden', 'true');
    document.body.append(layer);
    const glove = document.createElement('div');
    glove.className = 'boxing-cursor';
    glove.innerHTML = `<img src="${import.meta.env.BASE_URL}boxing/glove-cursor.svg" width="${config.size}" height="${config.size}" alt="" />`;
    document.body.append(glove);
    const image = glove.firstElementChild as HTMLElement;
    const active: HTMLElement[] = [];
    const starts = new Map<number, { x: number; y: number; moved: boolean; type: string }>();
    let lastPointer: { x: number; y: number; moved: boolean; type: string } | null = null;
    let variation = 0;
    const special = 'input, textarea, select, [contenteditable="true"], [role="textbox"], [role="slider"], canvas, .arena-stage, .skill-arena, .activity-scroll, .pipeline-map';

    const move = (event: PointerEvent) => {
      const start = starts.get(event.pointerId);
      if (start && Math.hypot(event.clientX - start.x, event.clientY - start.y) > config.tapMovementLimit) start.moved = true;
      if (!fine.matches || event.pointerType === 'touch') return;
      const native = (event.target as Element)?.closest?.(special);
      document.body.classList.toggle('boxing-cursor-visible', !native);
      glove.style.transform = `translate3d(${event.clientX - config.size * .42}px,${event.clientY - config.size * .42}px,0)`;
    };
    const down = (event: PointerEvent) => { starts.set(event.pointerId, { x: event.clientX, y: event.clientY, moved: false, type: event.pointerType }); };
    const up = (event: PointerEvent) => { lastPointer = starts.get(event.pointerId) || null; starts.delete(event.pointerId); };
    const cancel = (event: PointerEvent) => { starts.delete(event.pointerId); lastPointer = null; };
    const leave = () => document.body.classList.remove('boxing-cursor-visible');

    const impact = (x: number, y: number, touch: boolean) => {
      if (active.length >= config.maxEffects) active.shift()?.remove();
      const radius = config.impactRadius * (touch ? .7 : 1);
      const diameter = radius * 2;
      const root = document.createElement('div');
      root.className = 'cursor-impact';
      root.style.cssText = `left:${x}px;top:${y}px;width:${diameter}px;height:${diameter}px`;
      const svg = svgNode('svg', { viewBox: `${-config.impactRadius} ${-config.impactRadius} ${config.impactRadius * 2} ${config.impactRadius * 2}`, 'aria-hidden': 'true' });
      const fractures = svgNode('g', { class: 'cursor-fractures' });
      const fragments = svgNode('g', { class: 'cursor-fragments' });
      const shape = patterns[variation++ % patterns.length];
      for (const d of shape.paths) fractures.append(svgNode('path', { d }));
      shape.fragments.slice(0, config.fragmentCount).forEach(shard => {
        const polygon = svgNode('polygon', { points: shard.points });
        fragments.append(polygon);
        polygon.animate([
          { transform: 'translate(0px, 0px) rotate(0deg)', opacity: .45, offset: 0 },
          { transform: `translate(${shard.dx * .75}px, ${shard.dy * .75}px) rotate(${shard.rotate * .7}deg)`, opacity: .32, offset: .55 },
          { transform: `translate(${shard.dx}px, ${shard.dy}px) rotate(${shard.rotate}deg)`, opacity: 0, offset: 1 },
        ], { duration: config.duration, easing: 'cubic-bezier(.16,.75,.25,1)', fill: 'forwards' });
      });
      const shock = svgNode('circle', { r: '9', class: 'cursor-shock' });
      const lines = svgNode('g', { class: 'cursor-impact-lines' });
      for (let i = 0; i < 3; i++) {
        const angle = (i * 2 * Math.PI / 3) + variation * .31;
        const x1 = Math.cos(angle) * 35, y1 = Math.sin(angle) * 35;
        lines.append(svgNode('path', { d: `M${x1} ${y1}l${Math.cos(angle) * 8} ${Math.sin(angle) * 8}` }));
      }
      svg.append(shock, fractures, fragments, lines);
      root.append(svg); layer.append(root); active.push(root);
      fractures.animate([
        { transform: 'scale(.9)', opacity: .95, offset: 0 },
        { transform: 'scale(1)', opacity: .95, offset: .12 },
        { transform: 'scale(1.01)', opacity: .72, offset: .48 },
        { transform: 'scale(1.02)', opacity: 0, offset: 1 },
      ], { duration: config.duration, easing: 'ease-out', fill: 'forwards' });
      shock.animate([{ transform: 'scale(.5)', opacity: .32 }, { transform: 'scale(2.2)', opacity: 0 }], { duration: 300, easing: 'ease-out', fill: 'forwards' });
      lines.animate([{ opacity: .55, transform: 'scale(.85)' }, { opacity: 0, transform: 'scale(1.08)' }], { duration: 260, easing: 'ease-out', fill: 'forwards' });
      setTimeout(() => { root.remove(); const index = active.indexOf(root); if (index >= 0) active.splice(index, 1); }, config.duration + 30);
      window.dispatchEvent(new CustomEvent('boxing-cursor-impact', { detail: { x: x / innerWidth, volume: config.soundVolume } }));
    };
    const click = (event: MouseEvent) => {
      if (!fine.matches || (event.target as Element)?.closest?.(special)) return;
      if (event.detail === 0 || event.button !== 0 || !lastPointer || lastPointer.moved || reduced.matches) return;
      if (Math.hypot(event.clientX - lastPointer.x, event.clientY - lastPointer.y) > config.tapMovementLimit) return;
      const touch = lastPointer.type === 'touch';
      if (fine.matches && !touch) image.animate([
        { transform: 'translate3d(0,0,0) scale(1) rotate(0deg)' },
        { transform: 'translate3d(4px,-7px,0) scale(1.23) rotate(-17deg)', offset: .22 },
        { transform: 'translate3d(-2px,2px,0) scale(.9) rotate(8deg)', offset: .65 },
        { transform: 'translate3d(0,0,0) scale(1) rotate(0deg)' },
      ], { duration: 340, easing: 'cubic-bezier(.2,.8,.2,1)' });
      impact(event.clientX, event.clientY, touch);
      lastPointer = null;
    };
    document.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerdown', down, { passive: true });
    document.addEventListener('pointerup', up, { passive: true });
    document.addEventListener('pointercancel', cancel, { passive: true });
    document.addEventListener('pointerleave', leave);
    document.addEventListener('click', click, true);
    return () => {
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerdown', down);
      document.removeEventListener('pointerup', up);
      document.removeEventListener('pointercancel', cancel);
      document.removeEventListener('pointerleave', leave);
      document.removeEventListener('click', click, true);
      document.body.classList.remove('boxing-cursor-visible');
      glove.remove(); layer.remove();
    };
  }, []);
  return null;
}
