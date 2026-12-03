'use client';

import { usePreferences } from '@/components/PreferencesProvider';

import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Search,
  X,
} from 'lucide-react';
import { motion, type Variants } from 'motion/react';
import { getCategoryTheme } from '@/lib/category-theme';
import { beginLoadingTask } from '@/lib/loading-progress';

export interface CategorySummaryItem {
  key: string;
  name: string;
  count: number;
  icons: number;
  wordmarks: number;
}

export interface CatalogLogoTile {
  slug: string;
  category: string;
  categoryName: string;
  variant: 'icon' | 'wordmark';
  cdnUrl: string;
}

interface CatalogExplorerProps {
  categories: CategorySummaryItem[];
  initialItems: CatalogLogoTile[];
  totalLogos: number;
  selectedCategory?: string;
  onSelectCategory?: (categoryKey: string) => void;
  onInspectSlug: (slug: string) => void;
  onOpenQuickSearch?: () => void;
}

const QUICK_FILTER_BRANDS = [
  'claude',
  'github',
  'stripe',
  'vercel',
  'supabase',
  'figma',
  'docker',
  'openai',
];

const catalogGridVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.022,
      delayChildren: 0.02,
    },
  },
};

const catalogTileVariants: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.28,
      ease: [0.16, 1, 0.3, 1],
    },
  },
};

function CatalogSkeletonGrid() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading matching logos"
      data-testid="catalog-skeleton-grid"
      className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 border-t border-l border-[var(--line)] rounded-lg overflow-hidden bg-[var(--surface)]"
    >
      <span className="sr-only">Searching 15,019 logos…</span>
      {Array.from({ length: 24 }).map((_, idx) => (
        <div
          key={idx}
          aria-hidden="true"
          className="p-5 border-r border-b border-[var(--line)] bg-[var(--surface)] flex flex-col items-center justify-between gap-3 h-[126px]"
        >
          <div className="h-12 w-full flex items-center justify-center">
            <div className="w-9 h-9 rounded-md skeleton-shimmer" />
          </div>
          <div className="w-full flex flex-col items-center gap-1.5">
            <div className="h-3.5 w-20 rounded skeleton-shimmer" />
            <div className="h-2.5 w-14 rounded skeleton-shimmer" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function CatalogExplorer({
  categories,
  initialItems,
  totalLogos,
  selectedCategory,
  onSelectCategory,
  onInspectSlug,
  onOpenQuickSearch,
}: CatalogExplorerProps) {
  const { t } = usePreferences();
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [internalCategory, setInternalCategory] = useState('all');
  const [variant, setVariant] = useState<'all' | 'icon' | 'wordmark'>('all');
  const [pageState, setPageState] = useState({ page: 1, forCategory: selectedCategory ?? 'all' });

  const category = selectedCategory ?? internalCategory;
  const page = pageState.forCategory === category ? pageState.page : 1;

  const setCategory = (nextCategory: string) => {
    setPageState({ page: 1, forCategory: nextCategory });
    if (onSelectCategory) {
      onSelectCategory(nextCategory);
    } else {
      setInternalCategory(nextCategory);
    }
  };

  const setPage = (updater: number | ((prev: number) => number)) => {
    setPageState((prev) => {
      const current = prev.forCategory === category ? prev.page : 1;
      const next = typeof updater === 'function' ? updater(current) : updater;
      return { page: next, forCategory: category };
    });
  };

  const [fetched, setFetched] = useState<{
    key: string;
    items: CatalogLogoTile[];
    total: number;
    totalPages: number;
  } | null>(null);

  const isDefaultView =
    debouncedQuery === '' && category === 'all' && variant === 'all' && page === 1;
  const queryKey = `${debouncedQuery}|${category}|${variant}|${page}`;
  const isDebouncing = query !== debouncedQuery;

  // Debounce search query smoothly
  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedQuery(query);
      setPageState((prev) => ({ ...prev, page: 1 }));
    }, 180);
    return () => clearTimeout(t);
  }, [query]);

  // Fetch matching logos from /api/logos whenever filters differ from initial SSR view
  useEffect(() => {
    if (isDefaultView) return;

    const controller = new AbortController();
    let active = true;
    const finishLoading = beginLoadingTask();
    const params = new URLSearchParams({
      q: debouncedQuery,
      category,
      variant,
      page: String(page),
      limit: '24',
    });

    fetch(`/api/logos?${params.toString()}`, { signal: controller.signal })
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        setFetched({
          key: queryKey,
          items: Array.isArray(data.items) ? data.items : [],
          total: typeof data.total === 'number' ? data.total : 0,
          totalPages: typeof data.totalPages === 'number' ? data.totalPages : 1,
        });
      })
      .catch((err) => {
        if (!active || err?.name === 'AbortError') return;
        setFetched({ key: queryKey, items: [], total: 0, totalPages: 1 });
      })
      .finally(() => {
        finishLoading();
      });

    return () => {
      active = false;
      controller.abort();
      finishLoading();
    };
  }, [isDefaultView, queryKey, debouncedQuery, category, variant, page]);

  const loading = isDebouncing || (!isDefaultView && fetched?.key !== queryKey);
  const items = isDefaultView ? initialItems : fetched?.key === queryKey ? fetched.items : [];
  const totalMatches = isDefaultView
    ? totalLogos
    : fetched?.key === queryKey
      ? fetched.total
      : totalLogos;
  const totalPages = isDefaultView
    ? Math.ceil(totalLogos / 24)
    : fetched?.key === queryKey
      ? fetched.totalPages
      : 1;

  const hasActiveFilters = query !== '' || category !== 'all' || variant !== 'all';

  return (
    <section id="catalog" className="scroll-mt-16 border-b border-[var(--line)] bg-[var(--surface)]">
      <div className="relative max-w-[1280px] mx-auto border-x border-[var(--line-soft)] px-6 sm:px-10 py-14 lg:py-20">
        {/* Architectural corner crosshairs */}
        <span
          aria-hidden="true"
          className="hidden sm:block pointer-events-none select-none absolute -bottom-2.5 -left-[5px] font-mono text-xs text-zinc-300 leading-none"
        >
          +
        </span>
        <span
          aria-hidden="true"
          className="hidden sm:block pointer-events-none select-none absolute -bottom-2.5 -right-[5px] font-mono text-xs text-zinc-300 leading-none"
        >
          +
        </span>

        <div className="pb-8 border-b border-[var(--line)] flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="angle-tag text-xs font-mono font-medium text-indigo-600 mb-2">{t('catalog.tag')}</p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--ink)] text-balance">{t('catalog.title')}</h2>
            <p className="mt-2 text-sm text-[var(--muted)] max-w-2xl">{t('catalog.lead')}</p>
          </div>
          <p className="font-mono text-xs text-[var(--muted2)] tabular-nums shrink-0">
            {loading
              ? 'Filtering catalog…'
              : `Showing ${items.length} of ${totalMatches.toLocaleString()} matches`}
          </p>
        </div>

        {/* Search + Category + Variant Controls */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <div className="md:col-span-5 relative">
            {loading ? (
              <Loader2
                className="w-4 h-4 text-indigo-600 animate-spin absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
            ) : (
              <Search
                className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
            )}
            <label htmlFor="catalog-search" className="sr-only">
              Search 15,019 logos
            </label>
            <input
              id="catalog-search"
              type="text"
              role="searchbox"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search brands (e.g. claude, stripe, rust, notion)…"
              className="w-full pl-10 pr-16 py-2.5 text-sm border border-[var(--line)] rounded-md bg-[var(--canvas)] focus:bg-[var(--surface)] focus:outline-none focus:border-indigo-600 transition-colors"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear logo search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-[var(--ink)]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            ) : onOpenQuickSearch ? (
              <button
                type="button"
                onClick={onOpenQuickSearch}
                aria-label="Open quick search command palette"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 px-1.5 py-0.5 font-mono text-[11px] text-[var(--muted2)] hover:text-indigo-700 bg-[var(--surface)] border border-[var(--line)] hover:border-indigo-300 rounded transition-colors"
              >
                ⌘K
              </button>
            ) : null}
          </div>

          <div className="md:col-span-4">
            <label htmlFor="catalog-category" className="sr-only">
              Filter by category
            </label>
            <select
              id="catalog-category"
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
              className="w-full px-3.5 py-2.5 text-sm border border-[var(--line)] rounded-md bg-[var(--surface)] text-[var(--ink)] focus:outline-none focus:border-indigo-600"
            >
              <option value="all">All 20 Categories ({totalLogos.toLocaleString()})</option>
              {categories.map((c) => (
                <option key={c.key} value={c.key}>
                  {c.name} ({c.count.toLocaleString()})
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3 flex justify-start md:justify-end">
            <div
              className="inline-flex items-center gap-1 p-1 bg-[var(--subtle2)] rounded-md border border-[var(--line-soft)] w-full md:w-auto"
              role="group"
              aria-label="Logo variant filter"
            >
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'icon', label: 'Icons' },
                  { id: 'wordmark', label: 'Wordmarks' },
                ] as const
              ).map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => {
                    setVariant(v.id);
                    setPage(1);
                  }}
                  aria-pressed={variant === v.id}
                  className={`flex-1 md:flex-none px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                    variant === v.id
                      ? 'bg-[var(--surface)] text-[var(--ink)] shadow-[0_1px_2px_rgba(9,9,11,0.08)]'
                      : 'text-[var(--muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {v.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Interactive Quick Brand Filter Row */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Quick brand searches">
            <span className="text-xs text-[var(--muted2)] mr-1">Quick filter:</span>
            {QUICK_FILTER_BRANDS.map((brand) => {
              const active = query.toLowerCase() === brand;
              return (
                <button
                  key={brand}
                  type="button"
                  onClick={() => setQuery(active ? '' : brand)}
                  aria-pressed={active}
                  className={`px-2.5 py-1 text-xs font-mono rounded-md border transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[var(--inverse)] text-white border-zinc-950'
                      : 'bg-[var(--canvas)] text-[var(--muted)] border-[var(--line)] hover:border-zinc-400 hover:text-[var(--ink)]'
                  }`}
                >
                  {brand}
                </button>
              );
            })}
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setCategory('all');
                setVariant('all');
                setPage(1);
              }}
              className="text-xs font-medium text-indigo-600 hover:text-indigo-800 underline underline-offset-4 whitespace-nowrap"
            >
              Clear filters
            </button>
          )}
        </div>

        {/* Specimen Grid or Structured Skeleton Loading Screen */}
        <div className="mt-5">
          {loading ? (
            <CatalogSkeletonGrid />
          ) : items.length === 0 ? (
            <div className="border border-[var(--line)] rounded-lg py-16 px-6 text-center bg-[var(--canvas)]">
              <p className="text-sm font-medium text-[var(--ink)]">
                No logos matched &quot;{query}&quot;
              </p>
              <p className="text-xs text-[var(--muted2)] mt-1">
                Try a shorter brand slug or clear the active category filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setCategory('all');
                  setVariant('all');
                  setPage(1);
                }}
                className="mt-4 px-4 py-2 text-xs font-medium text-white bg-[var(--inverse)] hover:bg-indigo-600 rounded-md shadow-[inset_0_1px_0_rgba(255,255,255,0.16)] transition-colors"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <motion.div
              key={queryKey}
              variants={catalogGridVariants}
              initial="hidden"
              animate="visible"
              data-testid="catalog-logo-grid"
              className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 border-t border-l border-[var(--line)] rounded-lg overflow-visible bg-[var(--surface)]"
            >
              {items.map((item) => {
                const tileTheme = getCategoryTheme(item.category);
                return (
                  <motion.button
                    key={item.slug}
                    type="button"
                    variants={catalogTileVariants}
                    whileHover={{
                      scale: 1.035,
                      y: -3,
                      transition: { duration: 0.16, ease: [0.16, 1, 0.3, 1] },
                    }}
                    whileTap={{
                      scale: 0.985,
                      transition: { duration: 0.1 },
                    }}
                    onClick={() => onInspectSlug(item.slug)}
                    aria-label={`Inspect ${item.slug} logo`}
                    data-testid="catalog-logo-tile"
                    className="group relative p-5 border-r border-b border-[var(--line)] bg-[var(--surface)] hover:z-20 hover:rounded-md hover:border-indigo-300/90 hover:bg-[var(--surface)] hover:shadow-[0_12px_28px_-8px_rgba(79,70,229,0.22),0_4px_12px_-4px_rgba(9,9,11,0.08)] transition-[background-color,border-color,box-shadow,border-radius] duration-150 flex flex-col items-center justify-between gap-3 text-center h-[126px] focus-visible:z-20 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-indigo-600"
                  >
                    <ArrowUpRight
                      className="w-3.5 h-3.5 text-indigo-500 opacity-0 group-hover:opacity-100 transition-all duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 absolute top-2.5 right-2.5"
                      aria-hidden="true"
                    />
                    <div className="h-12 w-full flex items-center justify-center">
                      <img
                        src={`/api/logo/${encodeURIComponent(item.slug)}`}
                        alt={item.slug}
                        width={36}
                        height={36}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="logo-plate max-h-9 max-w-[90%] object-contain transition-transform duration-150 group-hover:scale-110"
                      />
                    </div>
                    <div className="w-full min-w-0">
                      <p className="font-mono text-xs font-medium text-[var(--ink)] group-hover:text-indigo-950 truncate">
                        {item.slug}
                      </p>
                      <p className="text-[11px] text-[var(--muted2)] mt-0.5 truncate">
                        <span className={tileTheme.accentText}>{item.category}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{item.variant === 'wordmark' ? 'wordmark' : 'icon'}</span>
                      </p>
                    </div>
                  </motion.button>
                );
              })}
            </motion.div>
          )}
        </div>

        {/* Pagination */}
        {!loading && totalPages > 1 && (
          <div className="mt-6 flex items-center justify-between gap-4">
            <p className="text-xs font-mono text-[var(--muted2)] tabular-nums">
              Page {page} of {totalPages.toLocaleString()}
            </p>
            <div className="inline-flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium border border-[var(--line)] rounded-md bg-[var(--surface)] text-[var(--ink-soft)] hover:border-zinc-400 hover:text-[var(--ink)] shadow-[0_1px_2px_rgba(9,9,11,0.03)] disabled:opacity-40 transition-all active:scale-[0.98]"
              >
                <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Previous</span>
              </button>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium border border-[var(--line)] rounded-md bg-[var(--surface)] text-[var(--ink-soft)] hover:border-zinc-400 hover:text-[var(--ink)] shadow-[0_1px_2px_rgba(9,9,11,0.03)] disabled:opacity-40 transition-all active:scale-[0.98]"
              >
                <span>Next</span>
                <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
