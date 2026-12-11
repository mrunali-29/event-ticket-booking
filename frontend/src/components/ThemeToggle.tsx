import { Moon, Sun } from 'lucide-react';
import { useEffect, useState } from 'react';

const STORAGE_KEY = 'theme';

/** The saved choice, else the device's setting. */
function startsDark(): boolean {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) return saved === 'dark';
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
}

export function ThemeToggle({ className = '' }: { className?: string }) {
  const [dark, setDark] = useState(startsDark);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
  }, [dark]);

  function toggle() {
    setDark(!dark);
    localStorage.setItem(STORAGE_KEY, dark ? 'light' : 'dark');
  }

  const label = dark ? 'Switch to light mode' : 'Switch to dark mode';
  const Icon = dark ? Sun : Moon;

  return (
    <button type="button" aria-label={label} title={label} onClick={toggle} className={`btn-secondary size-10 rounded-full p-0 ${className}`}>
      <Icon className="size-4" aria-hidden="true" />
    </button>
  );
}
