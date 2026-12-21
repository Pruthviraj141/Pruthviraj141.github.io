import gsap from 'gsap';
import { motion } from '../config/motion';

export const wrapArena = (value: number, length: number) => ((value % length) + length) % length;
export const arenaOffset = (index: number, position: number, length: number) => wrapArena(index - position + length / 2, length) - length / 2;

/** Imperative gesture controller: no React work in the drag/animation frame. */
export function createArenaMotion(host: HTMLElement, onSelect: (index: number) => void) {
  const cards = Array.from(host.querySelectorAll<HTMLElement>('[data-arena-card]'));
  const state = { position: 0, arrangement: 0 };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const constrained = (navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } });
  let tween: gsap.core.Tween | undefined, intro: gsap.core.Tween | undefined, visible = false, introduced = false;
  let width = host.clientWidth, lastSelected = -1, target = 0;
  let press: { id: number; x: number; y: number; position: number; lastX: number; time: number; velocity: number; moved: boolean } | null = null;
  let suppressClick = false;
  let automatic = false;
  const simple = () => reduced.matches || constrained.connection?.saveData || (constrained.deviceMemory !== undefined && constrained.deviceMemory <= 2);
  const render = () => {
    const selected = wrapArena(Math.round(state.position), cards.length);
    const changed=selected!==lastSelected;
    if (changed) { lastSelected = selected; onSelect(selected); }
    const skill = host.dataset.kind === 'skills';
    const mobile = width < 650, spacing = skill ? Math.min(width * .28, 130) : mobile ? Math.min(width * .77, 330) : Math.min(width * .32, 390);
    cards.forEach((card, index) => {
      const offset = arenaOffset(index, state.position, cards.length), distance = Math.abs(offset);
      const limit=skill?Math.min(2.7,cards.length/2):2.7;
      const show = distance < (simple() ? .51 : limit);
      const angle = offset * .51;
      const x = simple() ? 0 : Math.sin(angle) * spacing * 1.9;
      const z = simple() ? 0 : (Math.cos(angle) - 1) * (skill ? 120 : mobile ? 220 : 540);
      const y = simple() ? 0 : distance * distance * (skill ? 12 : mobile ? 10 : 20);
      card.style.transform = `translate(-50%, -50%) translate3d(${x * state.arrangement}px,${y + (1 - state.arrangement) * 25}px,${z}px) rotateY(${simple() ? 0 : -offset * (mobile ? 9 : 19)}deg) rotateZ(${simple() ? 0 : offset * 2}deg)`;
      card.style.opacity = show ? skill&&!simple()?String(Math.min(1,(limit-distance)/.35)):'1' : '0';
      card.style.visibility = show ? 'visible' : 'hidden';
      card.style.zIndex = String(20 - Math.round(distance * 3));
      card.style.pointerEvents = show ? 'auto' : 'none';
      if(changed){card.tabIndex = index === selected ? 0 : -1;card.setAttribute('aria-pressed', String(index === selected));}
    });
  };
  const go = (position: number, immediate = false, duration: number = motion.duration.settle) => {
    automatic = duration > motion.duration.settle;
    tween?.kill(); target = Math.round(position);
    if (simple() || immediate || !visible || document.hidden) { state.position = target; render(); return; }
    tween = gsap.to(state, { position: target, duration, ease: motion.ease.settle, onUpdate: render });
  };
  const down = (e: PointerEvent) => {
    if (e.button !== 0 || simple()) return;
    tween?.kill(); automatic = false; target = Math.round(state.position); suppressClick = false;
    press = { id: e.pointerId, x: e.clientX, y: e.clientY, position: state.position, lastX: e.clientX, time: performance.now(), velocity: 0, moved: false };
  };
  const move = (e: PointerEvent) => {
    if (!press || press.id !== e.pointerId) return;
    const dx = e.clientX - press.x, dy = e.clientY - press.y;
    if (!press.moved && Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 8) { press = null; go(Math.round(state.position)); return; }
    if (!press.moved && Math.abs(dx) < 7) return;
    press.moved = true; host.setPointerCapture(e.pointerId);
    const now = performance.now();
    press.velocity = (e.clientX - press.lastX) / Math.max(8, now - press.time);
    press.time = now; press.lastX = e.clientX;
    state.position = press.position - dx / (width < 650 ? width * .65 : 340); render();
  };
  const up = (e: PointerEvent) => {
    if (!press || press.id !== e.pointerId) return;
    const moved = press.moved;
    const velocity = e.type !== 'pointercancel' && performance.now() - press.time < 100 ? press.velocity : 0;
    press = null;
    if (host.hasPointerCapture(e.pointerId)) host.releasePointerCapture(e.pointerId);
    if (moved) { suppressClick = true; go(state.position - Math.max(-1.8, Math.min(1.8, velocity * .65))); }
    else go(state.position);
  };
  const click = (e: MouseEvent) => { if (suppressClick) { e.preventDefault(); e.stopImmediatePropagation(); suppressClick = false; } };
  const settle = () => { tween?.kill(); intro?.kill(); state.position = target; state.arrangement = 1; press = null; render(); };
  const visibility = () => { if (document.hidden) settle(); };
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible) { if (introduced) settle(); return; }
    if (!introduced) { introduced = true; if (simple()) { state.arrangement = 1; render(); } else intro = gsap.to(state, { arrangement: 1, duration: motion.duration.introduction, ease: motion.ease.settle, onUpdate: render }); }
  }, { threshold: .15 });
  const resize = new ResizeObserver(() => { width = host.clientWidth; render(); });
  resize.observe(host); observer.observe(host);
  host.addEventListener('pointerdown', down); host.addEventListener('pointermove', move);
  host.addEventListener('pointerup', up); host.addEventListener('pointercancel', up); host.addEventListener('click', click, true);
  document.addEventListener('visibilitychange', visibility); reduced.addEventListener('change', settle); render();
  return {
    pauseAutoplay: () => {if(automatic)go(Math.round(state.position));},
    step: (direction: number, immediate = false, duration?: number) => go(target + direction, immediate, duration),
    select: (index: number, immediate = false) => go(state.position + arenaOffset(index, state.position, cards.length), immediate),
    destroy: () => { tween?.kill(); intro?.kill(); observer.disconnect(); resize.disconnect(); host.removeEventListener('pointerdown', down); host.removeEventListener('pointermove', move); host.removeEventListener('pointerup', up); host.removeEventListener('pointercancel', up); host.removeEventListener('click', click, true); document.removeEventListener('visibilitychange', visibility); reduced.removeEventListener('change', settle); },
  };
}
