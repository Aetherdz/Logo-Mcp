'use client';

import { Languages, Moon, Sun } from 'lucide-react';
import { usePreferences } from '@/components/PreferencesProvider';

const buttonClass =
  'inline-flex items-center justify-center w-9 h-9 rounded-md border border-[var(--line)] bg-[var(--surface)] text-[var(--ink-soft)] hover:text-[var(--ink)] hover:border-indigo-300 transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600';

export default function PreferencesToggles({ className = '' }: { className?: string }) {
  const { theme, toggleTheme, locale, toggleLocale, t } = usePreferences();

  return (
    <div className={`flex items-center gap-1.5 ${className}`}>
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={t('header.theme')}
        title={t('header.theme')}
        aria-pressed={theme === 'dark'}
        data-testid="theme-toggle"
        className={buttonClass}
      >
        {theme === 'dark' ? (
          <Sun className="w-4 h-4" aria-hidden="true" />
        ) : (
          <Moon className="w-4 h-4" aria-hidden="true" />
        )}
      </button>

      <button
        type="button"
        onClick={toggleLocale}
        aria-label={t('header.language')}
        title={t('header.language')}
        data-testid="locale-toggle"
        className={`${buttonClass} w-auto px-2 gap-1 font-mono text-[11px] font-semibold`}
      >
        <Languages className="w-3.5 h-3.5" aria-hidden="true" />
        <span aria-hidden="true">{locale === 'en' ? 'AR' : 'EN'}</span>
      </button>
    </div>
  );
}
