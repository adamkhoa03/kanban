import { useSyncExternalStore } from 'react';

export type Theme = 'light' | 'dark' | 'system';

// The key the inline script in index.html reads before first paint; no key
// means "follow the OS", so the two never disagree about what dark means
const STORAGE_KEY = 'theme';

const listeners = new Set<() => void>();

function read(): Theme {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored === 'light' || stored === 'dark' ? stored : 'system';
  } catch {
    return 'system';
  }
}

let theme = read();

// Created on first use so importing this module has no side effects
let osScheme: MediaQueryList | null = null;

function prefersDark() {
  osScheme ??= matchMedia('(prefers-color-scheme: dark)');
  return osScheme;
}

function apply() {
  const dark =
    theme === 'dark' || (theme === 'system' && prefersDark().matches);
  document.documentElement.classList.toggle('dark', dark);
}

function emit() {
  for (const listener of listeners) listener();
}

// While on "system" the page follows the OS as it changes
function onOsChange() {
  if (theme === 'system') apply();
}

export function getTheme() {
  return theme;
}

export function setTheme(next: Theme) {
  theme = next;
  try {
    if (next === 'system') localStorage.removeItem(STORAGE_KEY);
    else localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Storage blocked: the choice lasts until the next load
  }
  apply();
  emit();
}

function subscribe(listener: () => void) {
  if (listeners.size === 0)
    prefersDark().addEventListener('change', onOsChange);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      prefersDark().removeEventListener('change', onOsChange);
    }
  };
}

export function useTheme() {
  return useSyncExternalStore(subscribe, getTheme, getTheme);
}
