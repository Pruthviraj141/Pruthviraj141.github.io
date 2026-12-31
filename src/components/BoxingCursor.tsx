import { useEffect } from 'react';
import { motion } from '../config/motion';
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
    const pointer = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    let dispose = pointer.matches ? activateCursor() : undefined;
    const sync = () => {
      dispose?.();
      dispose = pointer.matches ? activateCursor() : undefined;
    };
    pointer.addEventListener('change', sync);
    return () => { pointer.removeEventListener('change', sync); dispose?.(); };
  }, []);
  return null;
}

function activateCursor() {
  const layer = document.createElement('div');
  layer.className = 'cursor-impact-layer';
  layer.setAttribute('aria-hidden', 'true');
  document.body.append(layer);
  const glove = document.createElement('div');
  glove.className = 'boxing-cursor';
  glove.innerHTML = `<img src="${import.meta.env.BASE_URL}boxing/glove-cursor.svg" width="${config.size}" height="${config.size}" alt="" />`;
  document.body.append(glove);
  const image = glove.firstElementChild as HTMLElement;
  const active = new Map<HTMLElement, ReturnType<typeof setTimeout>>();
  type Gesture = { x: number; y: number; moved: boolean };
  let start: Gesture | null = null;
  let lastPointer: Gesture | null = null;
  let variation = 0;
  let frame = 0;
  let x = 0;
  let y = 0;
  let previousTarget: EventTarget | null = null;
  let usesNativeCursor = false;
  let punch: Animation | undefined;
  const threshold = config.tapMovementLimit ** 2;
  const special = 'input, textarea, select, [contenteditable="true"], [role="textbox"], [role="slider"], canvas, .arena-stage, .skill-arena, .activity-scroll, .pipeline-map';

  const leave = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    previousTarget = null;
    document.body.classList.remove('boxing-cursor-visible');
  };
  const move = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') { leave(); return; }
    if (start && (event.clientX - start.x) ** 2 + (event.clientY - start.y) ** 2 > threshold) start.moved = true;
    if (previousTarget !== event.target) {
      previousTarget = event.target;
      usesNativeCursor = event.target instanceof Element && Boolean(event.target.closest(special));
    }
    x = event.clientX - config.size * .42;
    y = event.clientY - config.size * .42;
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      glove.style.transform = `translate3d(${x}px,${y}px,0)`;
      document.body.classList.toggle('boxing-cursor-visible', !usesNativeCursor);
    });
  };
  const down = (event: PointerEvent) => {
    if (event.pointerType === 'mouse' && event.button === 0) start = { x: event.clientX, y: event.clientY, moved: false };
  };
  const up = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    lastPointer = start;
    start = null;
  };
  const cancel = () => { start = null; lastPointer = null; leave(); };
  const remove = (effect: HTMLElement) => {
    clearTimeout(active.get(effect));
    active.delete(effect);
    effect.remove();
  };
  const impact = (x: number, y: number) => {
    const oldest = active.keys().next().value;
    if (active.size >= config.maxEffects && oldest) remove(oldest);
    const radius = config.impactRadius;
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
    root.append(svg); layer.append(root);
    fractures.animate([
      { transform: 'scale(.9)', opacity: .95, offset: 0 },
      { transform: 'scale(1)', opacity: .95, offset: .12 },
      { transform: 'scale(1.01)', opacity: .72, offset: .48 },
      { transform: 'scale(1.02)', opacity: 0, offset: 1 },
    ], { duration: config.duration, easing: 'ease-out', fill: 'forwards' });
    shock.animate([{ transform: 'scale(.5)', opacity: .32 }, { transform: 'scale(2.2)', opacity: 0 }], { duration: 300, easing: 'ease-out', fill: 'forwards' });
    lines.animate([{ opacity: .55, transform: 'scale(.85)' }, { opacity: 0, transform: 'scale(1.08)' }], { duration: 260, easing: 'ease-out', fill: 'forwards' });
    active.set(root, setTimeout(() => remove(root), config.duration + 30));
    window.dispatchEvent(new CustomEvent('boxing-cursor-impact', { detail: { x: x / innerWidth, volume: config.soundVolume } }));
  };
  const click = (event: MouseEvent) => {
    const gesture = lastPointer;
    lastPointer = null;
    if (event.detail === 0 || event.button !== 0 || !gesture || gesture.moved) return;
    if ((event.target as Element)?.closest?.(special)) return;
    if ((event.clientX - gesture.x) ** 2 + (event.clientY - gesture.y) ** 2 > threshold) return;
    punch?.cancel();
    punch = image.animate([
      { transform: 'translate3d(0,0,0) scale(1) rotate(0deg)' },
      { transform: 'translate3d(4px,-7px,0) scale(1.23) rotate(-17deg)', offset: .22 },
      { transform: 'translate3d(-2px,2px,0) scale(.9) rotate(8deg)', offset: .65 },
      { transform: 'translate3d(0,0,0) scale(1) rotate(0deg)' },
    ], { duration: motion.duration.reveal * 1000, easing: 'cubic-bezier(.2,.8,.2,1)' });
    impact(event.clientX, event.clientY);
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
    leave();
    punch?.cancel();
    for (const effect of active.keys()) remove(effect);
    glove.remove();
    layer.remove();
  };
}
