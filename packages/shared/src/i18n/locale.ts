import { useSyncExternalStore } from 'react';

export const LOCALES = ['vi', 'en'] as const;
export type Locale = (typeof LOCALES)[number];

const DEFAULT_LOCALE: Locale = 'vi';
const STORAGE_KEY = 'shoplite-locale';
const listeners = new Set<() => void>();

function readSaved(): Locale {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return LOCALES.find((locale) => locale === saved) ?? DEFAULT_LOCALE;
  } catch {
    // No storage: the page is being built, or the browser blocks it.
    return DEFAULT_LOCALE;
  }
}

let current = readSaved();

function applyToDocument(): void {
  // Screen readers and translators rely on this attribute.
  if (typeof document !== 'undefined') {
    document.documentElement.lang = current;
  }
}
applyToDocument();

export const getLocale = (): Locale => current;

export function subscribeLocale(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Switches at once, without loading the page again, and remembers the choice. */
export function changeLocale(locale: Locale): void {
  current = locale;
  try {
    localStorage.setItem(STORAGE_KEY, locale);
  } catch {
    // The choice then lasts until the page is closed.
  }
  applyToDocument();
  listeners.forEach((listener) => listener());
}

/**
 * Renders the component again when the language changes. Every layout and route component calls it: React Router
 * does not pass a render from a layout down to its page. The components they render follow by themselves.
 */
export function useLocale(): Locale {
  return useSyncExternalStore(subscribeLocale, getLocale, () => DEFAULT_LOCALE);
}
