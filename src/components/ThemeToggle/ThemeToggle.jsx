import { useEffect, useState } from 'react';

import './theme-toggle.styles.css';

const STORAGE_KEY = 'tsb-theme';

const readTheme = () =>
  document.documentElement.getAttribute('data-theme') === 'dark'
    ? 'dark'
    : 'light';

// Outlined, drawn in currentColor so the CSS controls the colour.
const SunIcon = () => (
  <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.6'
    strokeLinecap='round' aria-hidden='true'>
    <circle cx='12' cy='12' r='4.4' />
    <path d='M12 1.8v2.4M12 19.8v2.4M4.8 4.8l1.7 1.7M17.5 17.5l1.7 1.7M1.8 12h2.4M19.8 12h2.4M4.8 19.2l1.7-1.7M17.5 6.5l1.7-1.7' />
  </svg>
);

const MoonIcon = () => (
  <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.6'
    strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
    <path d='M20.5 14.3A8.6 8.6 0 1 1 9.7 3.5a6.7 6.7 0 0 0 10.8 10.8z' />
  </svg>
);

export const ThemeToggle = () => {
  // The inline script in index.html has already set this by the time we mount.
  const [theme, setTheme] = useState(readTheme);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);

    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
    } catch (error) {
      // Private browsing — the theme still applies for this session.
    }
  }, [theme]);

  const next = theme === 'dark' ? 'light' : 'dark';

  return (
    <button
      type='button'
      className='theme-toggle'
      onClick={() => setTheme(next)}
      aria-label={`Switch to ${next} mode`}
      title={`Switch to ${next} mode`}
    >
      {/* Shows the mode you'd be switching to. */}
      {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
    </button>
  );
};
