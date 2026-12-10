import { useRef } from 'react';
import { useTheme } from '../hooks/useTheme';

export function ThemeToggle() {
  const button = useRef<HTMLButtonElement>(null);
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      ref={button}
      className="theme-toggle"
      type="button"
      aria-label={`Switch to ${isDark ? 'light' : 'dark'} theme`}
      aria-pressed={isDark}
      data-theme-toggle
      onClick={() => toggleTheme(button.current)}
    >
      <span className="theme-toggle-icon" aria-hidden="true">
        <svg className={isDark ? 'theme-glyph theme-glyph-sun is-hidden' : 'theme-glyph theme-glyph-sun'} viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="4.2" />
          <path d="M12 2v2.3M12 19.7V22M2 12h2.3M19.7 12H22M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M19.1 4.9l-1.6 1.6M6.5 17.5l-1.6 1.6" />
        </svg>
        <svg className={isDark ? 'theme-glyph theme-glyph-moon' : 'theme-glyph theme-glyph-moon is-hidden'} viewBox="0 0 24 24">
          <path d="M20.2 15.4A8.2 8.2 0 0 1 8.6 3.8 8.7 8.7 0 1 0 20.2 15.4Z" />
          <path d="M16.7 4.7v2.6M15.4 6h2.6" />
        </svg>
      </span>
      <span className="theme-toggle-label">{isDark ? 'Midnight' : 'Ivory'}</span>
    </button>
  );
}
