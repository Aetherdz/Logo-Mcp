'use client';

import { useEffect, useState } from 'react';
import { Download, Menu, Star, X } from 'lucide-react';
import { AnimatePresence, motion, useScroll, useSpring } from 'motion/react';
import PreferencesToggles from '@/components/PreferencesToggles';
import { usePreferences } from '@/components/PreferencesProvider';
import { formatStarCount } from '@/lib/seo';
import type { MessageKey } from '@/lib/i18n';

interface HeaderProps {
  stars: number | null;
  projectRepo: string | null;
  projectRepoUrl: string | null;
}

const NAV_LINKS: { href: string; id: string; key: MessageKey }[] = [
  { href: '#setup', id: 'setup', key: 'nav.setup' },
  { href: '#tokens', id: 'tokens', key: 'nav.tokens' },
  { href: '#playground', id: 'playground', key: 'nav.playground' },
  { href: '#catalog', id: 'catalog', key: 'nav.catalog' },
  { href: '#faq', id: 'faq', key: 'nav.faq' },
];

export default function Header({ stars, projectRepo, projectRepoUrl }: HeaderProps) {
  const { t } = usePreferences();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 34,
    restDelta: 0.001,
  });

  useEffect(() => {
    const sections = NAV_LINKS.map((link) => document.getElementById(link.id)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      {
        rootMargin: '-22% 0px -58% 0px',
        threshold: [0.1, 0.3, 0.6],
      }
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  const starText = stars !== null ? formatStarCount(stars) : null;

  return (
    <header className="sticky top-0 z-40 bg-[var(--canvas)] backdrop-blur-md border-b border-[var(--line)]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-2 sm:gap-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          className="font-display text-[15px] sm:text-lg font-semibold tracking-tight text-[var(--ink)] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-600 rounded-xs"
        >
          logos <span className="text-indigo-600">MCP</span>
        </a>

        {/* Zone 2: 5 concise single-line text links with active-section scroll indicator */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[var(--muted)]"
        >
          {NAV_LINKS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.href}
                href={item.href}
                className={`relative py-1 transition-colors whitespace-nowrap shrink-0 ${
                  isActive ? 'text-indigo-700' : 'hover:text-[var(--ink)]'
                }`}
              >
                {t(item.key)}
                {isActive && (
                  <motion.span
                    layoutId="headerActiveNav"
                    transition={{ type: 'spring', stiffness: 520, damping: 38 }}
                    className="absolute left-0 right-0 -bottom-0.5 h-[2px] rounded-full bg-indigo-600"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Live GitHub Stars split button (your repo) + Primary Download CTA */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <PreferencesToggles className="hidden sm:flex" />

          <a
            href={projectRepoUrl ?? '#setup'}
            target={projectRepoUrl ? '_blank' : undefined}
            rel={projectRepoUrl ? 'noreferrer' : undefined}
            title={
              projectRepo
                ? `View ${projectRepo} on GitHub`
                : 'Set NEXT_PUBLIC_GITHUB_REPO to connect your GitHub repository'
            }
            aria-label={
              projectRepo
                ? starText
                  ? `View ${projectRepo} on GitHub (${starText} stars)`
                  : `View ${projectRepo} on GitHub`
                : 'Configure your GitHub repository in NEXT_PUBLIC_GITHUB_REPO'
            }
            className="group inline-flex items-center h-9 rounded-md border border-[var(--line)] bg-[var(--surface)] hover:border-amber-400 text-[var(--ink-soft)] hover:text-[var(--ink)] shadow-[0_1px_2px_rgba(9,9,11,0.04),inset_0_-1px_0_rgba(9,9,11,0.04)] transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            <span className="inline-flex items-center gap-1.5 px-2 sm:px-3 text-xs font-medium">
              <Star
                className="w-3.5 h-3.5 text-amber-500 fill-amber-400/30 transition-transform duration-150 group-hover:scale-110 group-hover:fill-amber-400"
                aria-hidden="true"
              />
              <span className="hidden sm:inline">{t('header.star')}</span>
            </span>
            <span
              className="h-full inline-flex items-center px-2 sm:px-2.5 border-l border-[var(--line)] bg-amber-50/50 group-hover:bg-amber-50 font-mono text-xs font-semibold text-[var(--ink)] tabular-nums transition-colors"
              data-testid="github-stars-count"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={starText ?? 'unconfigured'}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                >
                  {starText ?? '—'}
                </motion.span>
              </AnimatePresence>
            </span>
          </a>

          <a
            href="/api/package"
            download="logos-mcp-1.1.0.tar.gz"
            aria-label="Download npx package"
            className="group inline-flex items-center gap-1.5 sm:gap-2 h-9 px-2.5 sm:px-4 text-xs sm:text-sm font-medium text-white bg-[var(--inverse)] hover:bg-indigo-600 rounded-md shadow-[inset_0_1px_0_0_rgba(255,255,255,0.18),0_1px_2px_0_rgba(9,9,11,0.22)] transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            <Download
              className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-y-0.5"
              aria-hidden="true"
            />
            <span className="hidden sm:inline">{t('header.download')}</span>
            <span className="sm:hidden">npx</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? t('header.menuClose') : t('header.menuOpen')}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-md border border-[var(--line)] bg-[var(--surface)] text-[var(--ink-soft)] hover:bg-[var(--subtle2)] transition-colors shrink-0"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Compositor-only reading scroll progress bar */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: smoothProgress }}
        className="h-[2px] w-full origin-left bg-gradient-to-r from-indigo-600 via-sky-500 to-emerald-500"
      />

      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            aria-label={t('header.menuOpen')}
            className="md:hidden border-t border-[var(--line)] bg-[var(--surface)] px-5 py-3 flex flex-col gap-1"
          >
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`py-2.5 text-sm font-medium border-b border-[var(--line)] last:border-b-0 ${
                  activeSection === item.id
                    ? 'text-indigo-700'
                    : 'text-[var(--ink-soft)] hover:text-[var(--ink)]'
                }`}
              >
                {t(item.key)}
              </a>
            ))}
            <div className="pt-3 mt-1 border-t border-[var(--line)] flex items-center justify-between gap-3">
              <span className="text-xs font-medium text-[var(--muted)]">{t('header.language')}</span>
              <PreferencesToggles />
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
