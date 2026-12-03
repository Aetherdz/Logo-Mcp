'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Check, Copy, Loader2, Search, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { SHOWCASE_MARQUEE_LOGOS, getCategoryTheme } from '@/lib/category-theme';
import { beginLoadingTask } from '@/lib/loading-progress';

interface QuickResultItem {
  slug: string;
  category: string;
  variant: 'icon' | 'wordmark';
  localPreview?: boolean;
}

interface LogoQuickSearchModalProps {
  open: boolean;
  onClose: () => void;
  onSelectSlug: (slug: string) => void;
}

const LOCAL_SLUG_SET = new Set(SHOWCASE_MARQUEE_LOGOS.map((b) => b.slug));

const DEFAULT_ITEMS: QuickResultItem[] = SHOWCASE_MARQUEE_LOGOS.slice(0, 10).map((b) => ({
  slug: b.slug,
  category: b.category,
  variant: 'icon',
  localPreview: true,
}));

function QuickSearchDialogContent({
  onClose,
  onSelectSlug,
}: {
  onClose: () => void;
  onSelectSlug: (slug: string) => void;
}) {
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [fetched, setFetched] = useState<{
    query: string;
    items: QuickResultItem[];
  } | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    const timer = setTimeout(() => {
      setDebouncedQuery(trimmed);
      setActiveIndex(0);
    }, trimmed ? 150 : 0);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    if (!debouncedQuery) return;
    const controller = new AbortController();
    let active = true;
    const finishLoading = beginLoadingTask();
    const params = new URLSearchParams({
      q: debouncedQuery,
      limit: '10',
      page: '1',
    });

    fetch(`/api/logos?${params.toString()}`, { signal: controller.signal })
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        const next: QuickResultItem[] = Array.isArray(data.items)
          ? data.items.map(
              (item: { slug: string; category: string; variant: 'icon' | 'wordmark' }) => ({
                slug: item.slug,
                category: item.category,
                variant: item.variant,
                localPreview: LOCAL_SLUG_SET.has(item.slug),
              })
            )
          : [];
        setFetched({ query: debouncedQuery, items: next });
        setActiveIndex(0);
      })
      .catch((err) => {
        if (!active || err?.name === 'AbortError') return;
        setFetched({ query: debouncedQuery, items: [] });
      })
      .finally(() => {
        finishLoading();
      });

    return () => {
      active = false;
      controller.abort();
      finishLoading();
    };
  }, [debouncedQuery]);

  const trimmedQuery = query.trim();
  const loading =
    trimmedQuery !== '' &&
    (trimmedQuery !== debouncedQuery || fetched?.query !== debouncedQuery);
  const items =
    trimmedQuery === ''
      ? DEFAULT_ITEMS
      : fetched?.query === debouncedQuery
        ? fetched.items
        : [];
  const safeActiveIndex = items.length > 0 ? Math.min(activeIndex, items.length - 1) : 0;

  const handleCopyCdn = async (slug: string) => {
    const cdn = `https://cdn.jsdelivr.net/gh/ln-dev7/logos-apps@master/logos/${slug}.svg`;
    try {
      await navigator.clipboard.writeText(cdn);
      setCopiedSlug(slug);
      setTimeout(() => setCopiedSlug((prev) => (prev === slug ? null : prev)), 1400);
    } catch {
      setCopiedSlug(null);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
      return;
    }
    if (items.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((idx) => (idx + 1) % items.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((idx) => (idx - 1 + items.length) % items.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = items[safeActiveIndex];
      if (target) {
        onClose();
        onSelectSlug(target.slug);
      }
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96, y: -8 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97, y: -6 }}
      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
      onClick={(e) => e.stopPropagation()}
      onKeyDown={handleKeyDown}
      className="w-full max-w-xl bg-[var(--surface)] border border-[var(--line)] rounded-xl shadow-2xl overflow-hidden"
    >
      {/* Search input header */}
      <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[var(--line)]">
        {loading ? (
          <Loader2 className="w-4 h-4 text-indigo-600 animate-spin shrink-0" aria-hidden="true" />
        ) : (
          <Search className="w-4 h-4 text-indigo-600 shrink-0" aria-hidden="true" />
        )}
        <label htmlFor="quick-palette-input" className="sr-only">
          Quick search 15,019 SVG logos
        </label>
        <input
          ref={inputRef}
          id="quick-palette-input"
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Jump to any of 15,019 SVG logos (e.g. stripe, claude, rust)…"
          className="flex-1 text-sm text-[var(--ink)] placeholder:text-zinc-400 bg-transparent focus:outline-none"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Clear quick search"
            className="p-1 text-zinc-400 hover:text-[var(--ink)] rounded"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close quick search"
          className="px-2 py-1 text-[11px] font-mono text-[var(--muted2)] hover:text-[var(--ink)] bg-[var(--subtle2)] border border-[var(--line)] rounded"
        >
          ESC
        </button>
      </div>

      {/* Results list */}
      <div className="max-h-[380px] overflow-y-auto divide-y divide-zinc-100">
        {items.length === 0 && !loading ? (
          <div className="py-12 px-6 text-center">
            <p className="text-sm font-medium text-[var(--ink)]">
              No logos matched &quot;{query}&quot;
            </p>
            <p className="text-xs text-[var(--muted2)] mt-1">
              Try a shorter brand slug like github, vercel, openai, or postgres.
            </p>
          </div>
        ) : (
          items.map((item, idx) => {
            const isActive = idx === safeActiveIndex;
            const theme = getCategoryTheme(item.category);
            const imgSrc = item.localPreview
              ? `/sample-logos/${item.slug}.svg`
              : `/api/logo/${encodeURIComponent(item.slug)}`;
            const isCopied = copiedSlug === item.slug;

            return (
              <div
                key={item.slug}
                onMouseEnter={() => setActiveIndex(idx)}
                className={`flex items-center justify-between gap-3 px-4 py-2.5 transition-colors ${
                  isActive ? 'bg-indigo-50/70' : 'bg-[var(--surface)]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onSelectSlug(item.slug);
                  }}
                  className="flex items-center gap-3 min-w-0 flex-1 text-left focus-visible:outline-2 focus-visible:outline-indigo-600 rounded"
                >
                  <span className="w-9 h-9 rounded-md border border-[var(--line)] bg-[var(--surface)] flex items-center justify-center p-1.5 shrink-0">
                    <img
                      src={imgSrc}
                      alt={item.slug}
                      width={24}
                      height={24}
                      referrerPolicy="no-referrer"
                      className="logo-plate max-w-full max-h-full object-contain"
                    />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-mono text-sm font-medium text-[var(--ink)] truncate">
                      {item.slug}.svg
                    </span>
                    <span className="flex items-center gap-1.5 text-xs text-[var(--muted2)]">
                      <span className={`font-medium ${theme.accentText}`}>{item.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.variant}</span>
                    </span>
                  </span>
                </button>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleCopyCdn(item.slug)}
                    aria-label={`Copy CDN URL for ${item.slug}`}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded border border-[var(--line)] bg-[var(--surface)] text-[var(--ink-soft)] hover:border-zinc-400 hover:text-[var(--ink)] transition-colors whitespace-nowrap"
                  >
                    {isCopied ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-600" aria-hidden="true" />
                        <span className="text-emerald-700">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" aria-hidden="true" />
                        <span>CDN</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onSelectSlug(item.slug);
                    }}
                    aria-label={`Inspect ${item.slug}`}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded bg-indigo-600 text-white hover:bg-indigo-700 transition-colors whitespace-nowrap"
                  >
                    <span>Inspect</span>
                    <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Footer hints */}
      <div className="px-4 py-2.5 border-t border-[var(--line)] bg-[var(--subtle)] flex items-center justify-between text-[11px] font-mono text-[var(--muted2)]">
        <span>{trimmedQuery ? `Matches for "${trimmedQuery}"` : 'Featured local specimens'}</span>
        <span>↑↓ navigate · Enter inspect · Esc close</span>
      </div>
    </motion.div>
  );
}

export default function LogoQuickSearchModal({
  open,
  onClose,
  onSelectSlug,
}: LogoQuickSearchModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 bg-[var(--inverse)]/55 backdrop-blur-[3px] flex items-start justify-center pt-[10vh] px-4"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Quick search 15,019 SVG logos"
          data-testid="quick-search-modal"
        >
          <QuickSearchDialogContent onClose={onClose} onSelectSlug={onSelectSlug} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
