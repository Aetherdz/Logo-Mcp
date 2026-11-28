'use client';

import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Search, X } from 'lucide-react';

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
  onInspectSlug: (slug: string) => void;
}

export default function CatalogExplorer({
  categories,
  initialItems,
  totalLogos,
  onInspectSlug,
}: CatalogExplorerProps) {
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [variant, setVariant] = useState<'all' | 'icon' | 'wordmark'>('all');
  const [page, setPage] = useState(1);

  const [fetched, setFetched] = useState<{
    key: string;
    items: CatalogLogoTile[];
    total: number;
    totalPages: number;
  } | null>(null);

  const isDefaultView =
    debouncedQuery === '' && category === 'all' && variant === 'all' && page === 1;
  const queryKey = `${debouncedQuery}|${category}|${variant}|${page}`;

  // Debounce search query
  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedQuery(query);
      setPage(1);
    }, 180);
    return () => clearTimeout(t);
  }, [query]);

  // Fetch matching logos from /api/logos whenever filters differ from initial SSR view
  useEffect(() => {
    if (isDefaultView) return;

    let active = true;
    const params = new URLSearchParams({
      q: debouncedQuery,
      category,
      variant,
      page: String(page),
      limit: '24',
    });

    fetch(`/api/logos?${params.toString()}`)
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
      .catch(() => {
        if (!active) return;
        setFetched({ key: queryKey, items: [], total: 0, totalPages: 1 });
      });

    return () => {
      active = false;
    };
  }, [isDefaultView, queryKey, debouncedQuery, category, variant, page]);

  const loading = !isDefaultView && fetched?.key !== queryKey;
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

  return (
    <section id="catalog" className="scroll-mt-16 border-b border-zinc-200 bg-white">
      <div className="max-w-[1280px] mx-auto border-x border-zinc-200/80 px-6 sm:px-10 py-14 lg:py-20">
        <div className="pb-8 border-b border-zinc-200 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-mono text-zinc-500 mb-2">04. Complete Catalog</p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-950 text-balance">
              Search all {totalLogos.toLocaleString()} indexed SVG logos
            </h2>
            <p className="mt-2 text-sm text-zinc-600 max-w-2xl">
              Every brand mark from <code className="font-mono text-xs bg-zinc-100 px-1.5 py-0.5 rounded">ln-dev7/logos-apps</code> is indexed locally. Click any logo to inspect its minified byte count, CDN URL, and MCP snippet.
            </p>
          </div>
          <p className="font-mono text-xs text-zinc-500 tabular-nums shrink-0">
            Showing {items.length} of {totalMatches.toLocaleString()} matches
          </p>
        </div>

        {/* Search + Category + Variant Controls */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <div className="md:col-span-5 relative">
            <Search
              className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <label htmlFor="catalog-search" className="sr-only">
              Search 15,019 logos
            </label>
            <input
              id="catalog-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search brands (e.g. claude, stripe, rust, notion)…"
              className="w-full pl-10 pr-9 py-2.5 text-sm border border-zinc-200 rounded-md bg-[#FAFAFA] focus:bg-white focus:outline-none focus:border-indigo-600 transition-colors"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear logo search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-zinc-900"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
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
              className="w-full px-3.5 py-2.5 text-sm border border-zinc-200 rounded-md bg-white text-zinc-900 focus:outline-none focus:border-indigo-600"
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
              className="inline-flex items-center gap-1 p-1 bg-zinc-100 rounded-md border border-zinc-200/80 w-full md:w-auto"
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
                      ? 'bg-white text-zinc-950 shadow-xs'
                      : 'text-zinc-600 hover:text-zinc-950'
                  }`}
                >
                  {v.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Specimen Grid */}
        <div className="mt-6">
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 border border-zinc-200 rounded-lg overflow-hidden divide-x divide-y divide-zinc-200">
              {Array.from({ length: 12 }).map((_, idx) => (
                <div key={idx} className="p-6 h-32 bg-zinc-50 animate-pulse" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="border border-zinc-200 rounded-lg py-16 px-6 text-center bg-[#FAFAFA]">
              <p className="text-sm font-medium text-zinc-900">
                No logos matched &quot;{query}&quot;
              </p>
              <p className="text-xs text-zinc-500 mt-1">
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
                className="mt-4 px-4 py-2 text-xs font-medium text-white bg-zinc-950 hover:bg-indigo-600 rounded-md transition-colors"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 border-t border-l border-zinc-200 rounded-lg overflow-hidden">
              {items.map((item) => (
                <button
                  key={item.slug}
                  type="button"
                  onClick={() => onInspectSlug(item.slug)}
                  aria-label={`Inspect ${item.slug} logo`}
                  className="group p-5 border-r border-b border-zinc-200 bg-white hover:bg-[#FAFAFA] transition-colors flex flex-col items-center justify-between gap-3 text-center focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-indigo-600"
                >
                  <div className="h-12 w-full flex items-center justify-center">
                    <img
                      src={`/api/logo/${encodeURIComponent(item.slug)}`}
                      alt={item.slug}
                      width={36}
                      height={36}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="max-h-9 max-w-[90%] object-contain transition-transform duration-150 group-hover:scale-110"
                    />
                  </div>
                  <div className="w-full min-w-0">
                    <p className="font-mono text-xs font-medium text-zinc-900 truncate">
                      {item.slug}
                    </p>
                    <p className="text-[11px] text-zinc-500 mt-0.5 truncate">
                      {item.category} · {item.variant === 'wordmark' ? 'wordmark' : 'icon'}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-6 flex items-center justify-between gap-4">
            <p className="text-xs font-mono text-zinc-500 tabular-nums">
              Page {page} of {totalPages.toLocaleString()}
            </p>
            <div className="inline-flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium border border-zinc-200 rounded-md bg-white text-zinc-700 hover:border-zinc-400 disabled:opacity-40 transition-colors"
              >
                <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Previous</span>
              </button>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium border border-zinc-200 rounded-md bg-white text-zinc-700 hover:border-zinc-400 disabled:opacity-40 transition-colors"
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
