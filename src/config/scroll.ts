import type Lenis from 'lenis';

export const scrollPresets = {
  'very-slow': { speed: 0.5, smoothness: 0.07 },
  cinematic: { speed: 0.75, smoothness: 0.085 },
  balanced: { speed: 1, smoothness: 0.19 },
  fast: { speed: 1.25, smoothness: 0.22 },
  'very-fast': { speed: 1.5, smoothness: 0.25 },
} as const;

type Preset = keyof typeof scrollPresets;
type Settings = { preset: Preset | 'custom'; speed: number; smoothness: number };
const storageKey = 'portfolio-scroll-settings';
const defaults: Settings = { preset: 'balanced', ...scrollPresets.balanced };
const valid = (value: unknown, min: number, max: number): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max;

function load(): Settings {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || 'null');
    if (saved && valid(saved.speed, 0.35, 1.5) && valid(saved.smoothness, 0.05, 0.25)) {
      return { preset: saved.preset in scrollPresets ? saved.preset : 'custom', speed: saved.speed, smoothness: saved.smoothness };
    }
  } catch { /* Storage can be unavailable. */ }
  return { ...defaults };
}

let settings = load();
let activeLenis: Lenis | null = null;
export function jumpToPosition(top: number) {
  if (!Number.isFinite(top)) return;
  activeLenis?.reset();
  window.scrollTo({ top, behavior: 'instant' });
  activeLenis?.reset();
}
export function stickyHeaderBottom() {
  const header = document.querySelector<HTMLElement>('.site-header');
  if (!header) return 0;
  return header.offsetHeight + (Number.parseFloat(getComputedStyle(header).top) || 0);
}
const status = () => ({ ...settings, active: activeLenis !== null, touch: 'native', reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches });
function apply(next: Settings) {
  settings = next;
  if (activeLenis) activeLenis.options.lerp = next.smoothness;
  try { localStorage.setItem(storageKey, JSON.stringify(next)); } catch { /* Storage can be unavailable. */ }
  return status();
}

export const scrollControl = {
  scrollTo: jumpToPosition,
  preset(name: Preset) {
    if (!(name in scrollPresets)) throw new RangeError(`Unknown scroll preset: ${name}`);
    return apply({ preset: name, ...scrollPresets[name] });
  },
  setSpeed(value: number) {
    if (!valid(value, 0.35, 1.5)) throw new RangeError('Speed must be between 0.35 and 1.5');
    return apply({ ...settings, preset: 'custom', speed: value });
  },
  setSmoothness(value: number) {
    if (!valid(value, 0.05, 0.25)) throw new RangeError('Smoothness must be between 0.05 and 0.25');
    return apply({ ...settings, preset: 'custom', smoothness: value });
  },
  status,
  reset() { return apply({ ...defaults }); },
};

export function attachScrollControl(lenis: Lenis) {
  activeLenis = lenis;
  lenis.options.lerp = settings.smoothness;
  return () => { if (activeLenis === lenis) activeLenis = null; };
}

export function getScrollSettings() { return settings; }

declare global { interface Window { scrollControl: typeof scrollControl } }
if (typeof window !== 'undefined') window.scrollControl = scrollControl;
