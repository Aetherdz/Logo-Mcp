import catalogData from '../data/catalog.json';

export type LogoVariant = 'icon' | 'wordmark';
export type VariantFilter = 'all' | 'icon' | 'wordmark';

export interface CategoryRecord {
  k: string;
  n: string;
  c: number;
  w: number;
  items: string[];
}

export interface CatalogData {
  repo: string;
  branch: string;
  total: number;
  wordmarks: number;
  icons: number;
  categories: CategoryRecord[];
}

export interface LogoEntry {
  slug: string;
  category: string;
  categoryName: string;
  variant: LogoVariant;
  baseSlug: string;
  rawUrl: string;
  cdnUrl: string;
}

export interface SearchOptions {
  query?: string;
  category?: string;
  variant?: VariantFilter;
  limit?: number;
  page?: number;
}

export interface SearchResult {
  items: LogoEntry[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

const RAW_BASE = 'https://raw.githubusercontent.com/ln-dev7/logos-apps/master/logos';
const CDN_BASE = 'https://cdn.jsdelivr.net/gh/ln-dev7/logos-apps@master/logos';
const SLUG_PATTERN = /^[a-z0-9][a-z0-9._-]{0,120}$/;

const catalog = catalogData as CatalogData;

const slugMap = new Map<string, LogoEntry>();
const allEntries: LogoEntry[] = [];
const categoryMap = new Map<string, CategoryRecord>();
const categoryEntriesMap = new Map<string, LogoEntry[]>();

for (const cat of catalog.categories) {
  categoryMap.set(cat.k, cat);
  const entries: LogoEntry[] = [];
  for (const slug of cat.items) {
    const isWordmark = slug.endsWith('-wordmark');
    const entry: LogoEntry = {
      slug,
      category: cat.k,
      categoryName: cat.n,
      variant: isWordmark ? 'wordmark' : 'icon',
      baseSlug: isWordmark ? slug.slice(0, -'-wordmark'.length) : slug,
      rawUrl: `${RAW_BASE}/${slug}.svg`,
      cdnUrl: `${CDN_BASE}/${slug}.svg`,
    };
    slugMap.set(slug, entry);
    allEntries.push(entry);
    entries.push(entry);
  }
  categoryEntriesMap.set(cat.k, entries);
}

export function getCatalogSummary() {
  return {
    repo: catalog.repo,
    branch: catalog.branch,
    total: catalog.total,
    icons: catalog.icons,
    wordmarks: catalog.wordmarks,
    categoryCount: catalog.categories.length,
    categories: catalog.categories.map((c) => ({
      key: c.k,
      name: c.n,
      count: c.c,
      wordmarks: c.w,
      icons: c.c - c.w,
    })),
  };
}

export function isValidSlugFormat(slug: string): boolean {
  return SLUG_PATTERN.test(slug);
}

export function getLogoEntry(slug: string): LogoEntry | null {
  const normalized = slug.trim().toLowerCase().replace(/\.svg$/i, '');
  if (!isValidSlugFormat(normalized)) return null;
  return slugMap.get(normalized) ?? null;
}

export function getRelatedVariants(slug: string): LogoEntry[] {
  const entry = getLogoEntry(slug);
  if (!entry) return [];
  const base = entry.baseSlug;
  const candidates = [base, `${base}-wordmark`, `${base}-alt`, `${base}-dark`, `${base}-light`];
  const results: LogoEntry[] = [];
  const seen = new Set<string>();
  for (const c of candidates) {
    const found = slugMap.get(c);
    if (found && !seen.has(found.slug)) {
      seen.add(found.slug);
      results.push(found);
    }
  }
  return results;
}

function scoreMatch(slug: string, q: string, tokens: string[]): number {
  if (slug === q) return 1000;
  if (slug === `${q}-wordmark`) return 920;
  if (slug.startsWith(`${q}-`)) return 850;
  if (slug.startsWith(q)) return 800 - Math.min(slug.length - q.length, 60);

  const normalized = slug.replace(/[-_.]/g, '');
  const qCompact = q.replace(/[-_.\s]/g, '');
  if (normalized === qCompact) return 760;
  if (normalized.startsWith(qCompact)) return 700 - Math.min(normalized.length - qCompact.length, 60);

  if (slug.includes(q)) return 600 - Math.min(slug.indexOf(q) * 2, 100);

  if (tokens.length > 1) {
    let matched = 0;
    for (const t of tokens) {
      if (slug.includes(t)) matched++;
    }
    if (matched === tokens.length) return 520 - Math.min(slug.length, 60);
  }

  // Lightweight subsequence match for short typos/abbreviations (e.g. "gh" -> "github" only when >=3 chars)
  if (qCompact.length >= 3) {
    let qi = 0;
    for (let i = 0; i < normalized.length && qi < qCompact.length; i++) {
      if (normalized[i] === qCompact[qi]) qi++;
    }
    if (qi === qCompact.length) {
      return 300 - Math.min(normalized.length - qCompact.length, 150);
    }
  }

  return 0;
}

export function searchLogos(options: SearchOptions = {}): SearchResult {
  const rawQuery = (options.query ?? '').trim().toLowerCase();
  const category = options.category && options.category !== 'all' ? options.category.trim().toLowerCase() : undefined;
  const variant: VariantFilter = options.variant ?? 'all';
  const limit = Math.max(1, Math.min(options.limit ?? 12, 60));
  const page = Math.max(1, options.page ?? 1);

  let pool: LogoEntry[];
  if (category) {
    pool = categoryEntriesMap.get(category) ?? [];
  } else {
    pool = allEntries;
  }

  if (variant !== 'all') {
    pool = pool.filter((e) => e.variant === variant);
  }

  if (!rawQuery) {
    const start = (page - 1) * limit;
    const slice = pool.slice(start, start + limit);
    return {
      items: slice,
      total: pool.length,
      page,
      limit,
      hasMore: start + limit < pool.length,
    };
  }

  const tokens = rawQuery.split(/[\s,]+/).filter(Boolean);
  const scored: Array<{ entry: LogoEntry; score: number }> = [];

  for (let i = 0; i < pool.length; i++) {
    const entry = pool[i];
    const s = scoreMatch(entry.slug, rawQuery, tokens);
    if (s > 0) {
      // Slight boost for icon over wordmark when scores tie
      const boost = entry.variant === 'icon' ? 1 : 0;
      scored.push({ entry, score: s * 10 + boost });
    }
  }

  scored.sort((a, b) => b.score - a.score || a.entry.slug.localeCompare(b.entry.slug));

  const start = (page - 1) * limit;
  const items = scored.slice(start, start + limit).map((s) => s.entry);

  return {
    items,
    total: scored.length,
    page,
    limit,
    hasMore: start + limit < scored.length,
  };
}

export function getLogoRawUrl(slug: string): string {
  return `${RAW_BASE}/${slug}.svg`;
}

export function getLogoCdnUrl(slug: string): string {
  return `${CDN_BASE}/${slug}.svg`;
}
