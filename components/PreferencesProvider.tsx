'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { translate, type Locale, type MessageKey } from '@/lib/i18n';

type Theme = 'light' | 'dark';

interface PreferencesValue {
  locale: Locale;
  dir: 'ltr' | 'rtl';
  theme: Theme;
  setLocale: (locale: Locale) => void;
  toggleLocale: () => void;
  toggleTheme: () => void;
  t: (key: MessageKey) => string;
}

const PreferencesContext = createContext<PreferencesValue | null>(null);

const STORAGE_LOCALE = 'logos-mcp-locale';
const STORAGE_THEME = 'logos-mcp-theme';

export default function PreferencesProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>('en');
  const [theme, setTheme] = useState<Theme>('light');

  // Sync React state with the values the inline bootstrap script already
  // applied to <html>, so the first paint and the toggle state agree.
  useEffect(() => {
    const storedLocale = window.localStorage.getItem(STORAGE_LOCALE);
    if (storedLocale === 'ar' || storedLocale === 'en') {
      setLocaleState(storedLocale);
    }
    setTheme(document.documentElement.classList.contains('dark') ? 'dark' : 'light');
  }, []);

  const applyLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    window.localStorage.setItem(STORAGE_LOCALE, next);
    document.documentElement.lang = next;
    document.documentElement.dir = next === 'ar' ? 'rtl' : 'ltr';
  }, []);

  const toggleLocale = useCallback(() => {
    applyLocale(locale === 'en' ? 'ar' : 'en');
  }, [applyLocale, locale]);

  const toggleTheme = useCallback(() => {
    setTheme((current) => {
      const next: Theme = current === 'dark' ? 'light' : 'dark';
      document.documentElement.classList.toggle('dark', next === 'dark');
      window.localStorage.setItem(STORAGE_THEME, next);
      return next;
    });
  }, []);

  const value = useMemo<PreferencesValue>(
    () => ({
      locale,
      dir: locale === 'ar' ? 'rtl' : 'ltr',
      theme,
      setLocale: applyLocale,
      toggleLocale,
      toggleTheme,
      t: (key: MessageKey) => translate(locale, key),
    }),
    [applyLocale, locale, theme, toggleLocale, toggleTheme]
  );

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function usePreferences(): PreferencesValue {
  const value = useContext(PreferencesContext);
  if (!value) {
    throw new Error('usePreferences must be used inside PreferencesProvider');
  }
  return value;
}
