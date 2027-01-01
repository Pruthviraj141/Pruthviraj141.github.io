import gsap from 'gsap';
import { motion } from '../config/motion';

export const wrapArena = (value: number, length: number) => ((value % length) + length) % length;
export const arenaOffset = (index: number, position: number, length: number) =>
  wrapArena(index - position + length / 2, length) - length / 2;

type Press = {
  id: number;
  x: number;
  y: number;
  position: number;
  lastX: number;
  time: number;
  velocity: number;
  dragging: boolean;
};

/** The pointer drives transforms directly. GSAP settles only after release. */
export function createArenaMotion(host: HTMLElement, onSelect: (index: number) => void) {
  const cards = Array.from(host.querySelectorAll<HTMLElement>('[data-arena-card]'));
  const state = { position: 0, arrangement: 0 };
  const reduced = matchMedia(motion.reduced);
  const device = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  const skill = host.dataset.kind === 'skills';
  let width = host.clientWidth;
  let selected = -1;
  let target = 0;
  let visible = false;
  let introduced = false;
  let tween: gsap.core.Tween | undefined;
  let intro: gsap.core.Tween | undefined;
  let press: Press | null = null;
  let suppressClickUntil = 0;
  let automatic = false;
  const simple = () => reduced.matches || device.connection?.saveData ||
    (device.deviceMemory !== undefined && device.deviceMemory <= 2);

  const render = () => {
    const next = wrapArena(Math.round(state.position), cards.length);
    const changed = next !== selected;
    selected = next;
    const flat = simple();
    const narrow = width < 650;
    const spacing = skill ? Math.min(width * .28, 130) : narrow ? Math.min(width * .77, 330) : Math.min(width * .32, 390);
    const limit = flat ? .51 : skill ? Math.min(2.7, cards.length / 2) : 2.7;
    cards.forEach((card, index) => {
      if (changed) {
        card.tabIndex = index === selected ? 0 : -1;
        card.setAttribute('aria-pressed', String(index === selected));
      }

      const offset = arenaOffset(index, state.position, cards.length);
      const distance = Math.abs(offset);
      if (distance >= limit) {
        if (card.style.visibility !== 'hidden') card.style.visibility = 'hidden';
        return;
      }

      const angle = offset * .51;
      const x = flat ? 0 : Math.sin(angle) * spacing * 1.9;
      const z = flat ? 0 : (Math.cos(angle) - 1) * (skill ? 120 : narrow ? 220 : 540);
      const y = flat ? 0 : distance * distance * (skill ? 12 : narrow ? 10 : 20);
      const yaw = flat ? 0 : -offset * (narrow ? 9 : 19);
      const roll = flat ? 0 : offset * 2;
      card.style.transform = `translate(-50%, -50%) translate3d(${x * state.arrangement}px,${y + (1 - state.arrangement) * 25}px,${z}px) rotateY(${yaw}deg) rotateZ(${roll}deg)`;
      card.style.zIndex = String(20 - Math.round(distance * 3));
      card.style.opacity = skill && !flat ? String(Math.min(1, (limit - distance) / .35)) : '1';
      if (card.style.visibility !== 'visible') card.style.visibility = 'visible';
    });
    if (changed) onSelect(selected);
  };

  const go = (position: number, immediate = false, auto = false) => {
    tween?.kill();
    automatic = auto;
    target = Math.round(position);
    if (simple() || immediate || !visible || document.hidden || Math.abs(state.position - target) < .005) {
      state.position = target;
      render();
      return;
    }
    tween = gsap.to(state, {
      position: target,
      duration: auto ? motion.duration.introduction : motion.duration.settle,
      ease: motion.ease.settle,
      onUpdate: render,
      onComplete: () => { automatic = false; },
    });
  };

  const down = (event: PointerEvent) => {
    if (!event.isPrimary || event.button !== 0 || simple()) return;
    tween?.kill();
    automatic = false;
    suppressClickUntil = 0;
    target = Math.round(state.position);
    press = {
      id: event.pointerId, x: event.clientX, y: event.clientY, position: state.position,
      lastX: event.clientX, time: performance.now(), velocity: 0, dragging: false,
    };
  };

  const move = (event: PointerEvent) => {
    if (!press || press.id !== event.pointerId) return;
    const dx = event.clientX - press.x;
    const dy = event.clientY - press.y;
    if (!press.dragging) {
      if (Math.abs(dy) > 8 && Math.abs(dy) >= Math.abs(dx)) {
        press = null;
        suppressClickUntil = performance.now() + 350;
        go(state.position);
        return;
      }
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy) * 1.15) return;
      press.dragging = true;
      host.setPointerCapture(event.pointerId);
    }
    const now = performance.now();
    const speed = (event.clientX - press.lastX) / Math.max(8, now - press.time);
    press.velocity += (speed - press.velocity) * .55;
    press.time = now;
    press.lastX = event.clientX;
    const stride = skill ? Math.min(width * .58, 240) : Math.min(width * .65, 340);
    state.position = press.position - dx / Math.max(1, stride);
    render();
  };

  const release = (event: PointerEvent) => {
    const gesture = press;
    if (!gesture || gesture.id !== event.pointerId) return;
    press = null;
    if (host.hasPointerCapture(event.pointerId)) host.releasePointerCapture(event.pointerId);
    const flick = event.type === 'pointerup' && gesture.dragging && performance.now() - gesture.time < 90;
    const coast = flick ? gsap.utils.clamp(-1.2, 1.2, gesture.velocity * .5) : 0;
    if (gesture.dragging) suppressClickUntil = performance.now() + 350;
    go(state.position - coast);
  };
  const lostCapture = (event: PointerEvent) => {
    // Touch transfers implicit capture from the card to the host.
    if (event.target === host) release(event);
  };

  const click = (event: MouseEvent) => {
    if (!event.detail || performance.now() > suppressClickUntil) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    suppressClickUntil = 0;
  };

  const settle = () => {
    tween?.kill();
    intro?.kill();
    automatic = false;
    const gesture = press;
    press = null;
    if (gesture && host.hasPointerCapture(gesture.id)) host.releasePointerCapture(gesture.id);
    state.position = target;
    state.arrangement = 1;
    render();
  };

  const visibility = () => { if (document.hidden) settle(); };
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible) {
      if (introduced) settle();
      return;
    }
    if (introduced) return;
    introduced = true;
    if (simple()) {
      state.arrangement = 1;
      render();
    } else {
      intro = gsap.to(state, { arrangement: 1, duration: motion.duration.introduction, ease: motion.ease.settle, onUpdate: render });
    }
  }, { threshold: .15 });
  const resize = new ResizeObserver(() => {
    if (width === host.clientWidth) return;
    width = host.clientWidth;
    render();
  });
  resize.observe(host);
  observer.observe(host);
  host.addEventListener('pointerdown', down);
  host.addEventListener('pointermove', move);
  host.addEventListener('lostpointercapture', lostCapture);
  host.addEventListener('click', click, true);
  window.addEventListener('pointerup', release);
  window.addEventListener('pointercancel', release);
  document.addEventListener('visibilitychange', visibility);
  reduced.addEventListener('change', settle);
  render();

  return {
    pauseAutoplay: () => { if (automatic) go(state.position, true); },
    advance: () => go(target + 1, false, true),
    step: (direction: number, immediate = false) => go(target + direction, immediate),
    select: (index: number, immediate = false) => go(state.position + arenaOffset(index, state.position, cards.length), immediate),
    focusActive: () => cards[selected]?.focus({ preventScroll: true }),
    destroy() {
      tween?.kill();
      intro?.kill();
      observer.disconnect();
      resize.disconnect();
      host.removeEventListener('pointerdown', down);
      host.removeEventListener('pointermove', move);
      host.removeEventListener('lostpointercapture', lostCapture);
      host.removeEventListener('click', click, true);
      window.removeEventListener('pointerup', release);
      window.removeEventListener('pointercancel', release);
      document.removeEventListener('visibilitychange', visibility);
      reduced.removeEventListener('change', settle);
    },
  };
}
