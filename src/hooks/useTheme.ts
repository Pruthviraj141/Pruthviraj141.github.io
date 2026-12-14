import { flushSync } from 'react-dom';
import { useCallback, useState } from 'react';

export type Theme = 'light' | 'dark';

type ViewTransitionLike = { finished: Promise<void> };
type ViewTransitionDocument = Document & {
  startViewTransition?: (update: () => void) => ViewTransitionLike;
};

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function getThemeColor(theme: Theme) {
  return theme === 'dark' ? '#101010' : '#F7F5EF';
}

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.style.colorScheme = theme;
  document.querySelector<HTMLMetaElement>('[data-theme-color]')?.setAttribute('content', getThemeColor(theme));
  document.querySelectorAll<HTMLLinkElement>('link[rel="icon"]:not([data-theme-favicon])').forEach((link) => { link.media = 'not all'; });
  const favicon = document.querySelector<HTMLLinkElement>('[data-theme-favicon]');
  if (favicon) {
    favicon.href = `${import.meta.env.BASE_URL}pg_logo_${theme}.gif`;
    favicon.remove();
    document.head.append(favicon);
  }
  try {
    window.localStorage.setItem('portfolio-theme', theme);
  } catch {
    // Storage can be unavailable in privacy-restricted browsing contexts.
  }
}

function polygonAroundPoint(x: number, y: number, width: number, height: number) {
  const scale = Math.max(width, height) * 0.018;
  const count = 32;
  return Array.from({ length: count }, (_, index) => {
    const angle = -Math.PI * 0.75 + (Math.PI * 2 * index) / (count - 1);
    const organic = 1 + Math.sin(index * 1.7) * 0.1 + Math.cos(index * 0.8) * 0.06;
    const px = Math.cos(angle) * scale * organic;
    const py = Math.sin(angle) * scale * organic;
    return `${((x + px) / width) * 100}% ${((y + py) / height) * 100}%`;
  }).join(', ');
}

function organicPathAroundPoint(x: number, y: number, width: number, height: number) {
  const radius = Math.max(width, height) * 0.02;
  const path = `M ${x} ${y - radius} C ${x + radius * 0.62} ${y - radius * 1.2}, ${x + radius * 1.25} ${y - radius * 0.52}, ${x + radius} ${y} C ${x + radius * 1.2} ${y + radius * 0.62}, ${x + radius * 0.52} ${y + radius * 1.25}, ${x} ${y + radius} C ${x - radius * 0.62} ${y + radius * 1.2}, ${x - radius * 1.25} ${y + radius * 0.52}, ${x - radius} ${y} C ${x - radius * 1.2} ${y - radius * 0.62}, ${x - radius * 0.52} ${y - radius * 1.25}, ${x} ${y - radius} Z`;
  return `path("${path}")`;
}

function fullViewportPath(width: number, height: number) {
  return `path("M 0 0 C ${width * 0.28} ${height * 0.015}, ${width * 0.7} ${height * -0.015}, ${width} 0 C ${width * 1.015} ${height * 0.3}, ${width * 0.985} ${height * 0.7}, ${width} ${height} C ${width * 0.7} ${height * 1.015}, ${width * 0.3} ${height * 0.985}, 0 ${height} C ${width * -0.015} ${height * 0.7}, ${width * 0.015} ${height * 0.3}, 0 0 Z")`;
}

const viewportPolygon = Array.from({ length: 32 }, (_, index) => {
  const position = (index / 31) * 4;
  if (position <= 1) return `${position * 100}% 0%`;
  if (position <= 2) return `100% ${(position - 1) * 100}%`;
  if (position <= 3) return `${(3 - position) * 100}% 100%`;
  return `0% ${(4 - position) * 100}%`;
}).join(', ');

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() => document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');

  const toggleTheme = useCallback((origin?: HTMLElement | null) => {
    const nextTheme: Theme = theme === 'light' ? 'dark' : 'light';
    const root = document.documentElement;
    if (root.dataset.themeTransitioning === 'true') return;

    const rect = origin?.getBoundingClientRect();
    const x = rect ? rect.left + rect.width / 2 : window.innerWidth - 32;
    const y = rect ? rect.top + rect.height / 2 : 32;
    const scrollTop = window.scrollY;
    const restoreScroll = () => {
      window.scrollTo({ top: scrollTop, left: 0, behavior: 'auto' });
    };
    root.style.setProperty('--ink-from', polygonAroundPoint(x, y, window.innerWidth, window.innerHeight));
    root.style.setProperty('--ink-to', viewportPolygon);
    root.style.setProperty('--ink-from-path', organicPathAroundPoint(x, y, window.innerWidth, window.innerHeight));
    root.style.setProperty('--ink-to-path', fullViewportPath(window.innerWidth, window.innerHeight));
    root.dataset.themeTransitioning = 'true';

    const commit = () => flushSync(() => {
      applyTheme(nextTheme);
      setTheme(nextTheme);
    });

    const transition = !reducedMotion() ? (document as ViewTransitionDocument).startViewTransition : undefined;
    if (transition) {
      try {
        const viewTransition = transition.call(document, commit);
        void viewTransition.finished.then(() => {
          restoreScroll();
          root.dataset.themeTransitioning = 'false';
          root.style.removeProperty('--ink-from');
          root.style.removeProperty('--ink-to');
          root.style.removeProperty('--ink-from-path');
          root.style.removeProperty('--ink-to-path');
        }, () => {
          restoreScroll();
          root.dataset.themeTransitioning = 'false';
          root.style.removeProperty('--ink-from');
          root.style.removeProperty('--ink-to');
          root.style.removeProperty('--ink-from-path');
          root.style.removeProperty('--ink-to-path');
        });
        void (viewTransition as ViewTransitionLike & { ready?: Promise<void> }).ready?.then(restoreScroll);
        return;
      } catch {
        // A browser can expose the API but still reject an update. Use the safe fallback.
      }
    }

    commit();
    restoreScroll();
    window.setTimeout(() => {
      root.dataset.themeTransitioning = 'false';
      root.style.removeProperty('--ink-from');
      root.style.removeProperty('--ink-to');
      root.style.removeProperty('--ink-from-path');
      root.style.removeProperty('--ink-to-path');
    }, reducedMotion() ? 0 : 360);
  }, [theme]);

  return { theme, toggleTheme };
}
