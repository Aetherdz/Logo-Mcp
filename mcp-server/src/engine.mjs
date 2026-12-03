import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const pkg = require('../package.json');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CATALOG_PATH = path.resolve(__dirname, '../data/catalog.json');
const RAW_BASE = 'https://raw.githubusercontent.com/ln-dev7/logos-apps/master/logos';
const CDN_BASE = 'https://cdn.jsdelivr.net/gh/ln-dev7/logos-apps@master/logos';
const CACHE_DIR = path.join(os.homedir(), '.cache', 'logos-mcp');
const SLUG_PATTERN = /^[a-z0-9][a-z0-9._-]{0,120}$/;

export const PROTOCOL_VERSION = '2025-03-26';
export const SERVER_INFO = { name: pkg.name, version: pkg.version };

export const TOOLS = [
  {
    name: 'search_logos',
    description: 'Search 15,019 SVG logos. Compact TSV output.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string' },
        category: { type: 'string' },
        variant: { type: 'string', enum: ['all', 'icon', 'wordmark'] },
        limit: { type: 'integer', minimum: 1, maximum: 30 },
      },
      required: ['query'],
      additionalProperties: false,
    },
  },
  {
    name: 'list_categories',
    description: 'List 20 logo categories and counts (TSV).',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
  },
  {
    name: 'browse_category',
    description: 'Paginated category slugs (CSV).',
    inputSchema: {
      type: 'object',
      properties: {
        category: { type: 'string' },
        variant: { type: 'string', enum: ['all', 'icon', 'wordmark'] },
        page: { type: 'integer', minimum: 1 },
        limit: { type: 'integer', minimum: 1, maximum: 30 },
      },
      required: ['category'],
      additionalProperties: false,
    },
  },
  {
    name: 'get_logo',
    description: 'Get logo. Prefer mode="url" or "save" (0 SVG tokens).',
    inputSchema: {
      type: 'object',
      properties: {
        slug: { type: 'string' },
        mode: { type: 'string', enum: ['url', 'save', 'component', 'svg'] },
        savePath: { type: 'string' },
        maxBytes: { type: 'integer', minimum: 512, maximum: 32768 },
      },
      required: ['slug'],
      additionalProperties: false,
    },
  },
  {
    name: 'get_logos_batch',
    description: 'Resolve/save up to 25 slugs in 1 call.',
    inputSchema: {
      type: 'object',
      properties: {
        slugs: { type: 'array', items: { type: 'string' }, minItems: 1, maxItems: 25 },
        mode: { type: 'string', enum: ['url', 'save'] },
        saveDir: { type: 'string' },
      },
      required: ['slugs'],
      additionalProperties: false,
    },
  },
];

let indexPromise = null;

export async function loadIndex() {
  if (!indexPromise) indexPromise = buildIndex();
  return indexPromise;
}

async function buildIndex() {
  const raw = await fs.readFile(CATALOG_PATH, 'utf8');
  const catalog = JSON.parse(raw);
  const slugMap = new Map();
  const catMap = new Map();
  const all = [];

  for (const cat of catalog.categories) {
    const entries = [];
    for (const slug of cat.items) {
      const isWm = slug.endsWith('-wordmark');
      const entry = {
        slug,
        cat: cat.k,
        catName: cat.n,
        variant: isWm ? 'wordmark' : 'icon',
        baseSlug: isWm ? slug.slice(0, -'-wordmark'.length) : slug,
        cdnUrl: `${CDN_BASE}/${slug}.svg`,
        rawUrl: `${RAW_BASE}/${slug}.svg`,
      };
      slugMap.set(slug, entry);
      all.push(entry);
      entries.push(entry);
    }
    catMap.set(cat.k, { meta: cat, entries });
  }

  return { catalog, slugMap, catMap, all };
}

export function minifySvg(rawSvg) {
  const originalBytes = Buffer.byteLength(rawSvg, 'utf8');
  let out = rawSvg
    .replace(/<\?xml[\s\S]*?\?>/gi, '')
    .replace(/<!DOCTYPE[\s\S]*?>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<metadata[\s\S]*?<\/metadata>/gi, '')
    .replace(/<sodipodi:namedview[\s\S]*?(?:\/>|<\/sodipodi:namedview>)/gi, '')
    .replace(/<title[\s\S]*?<\/title>/gi, '')
    .replace(/<desc[\s\S]*?<\/desc>/gi, '')
    .replace(/\s+(?:(?:inkscape|sodipodi|dc|cc|rdf):[a-z0-9_-]+|xmlns:(?:inkscape|sodipodi|dc|cc|rdf)|xml:space|enable-background)="[^"]*"/gi, '')
    .replace(/\r?\n|\t/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .replace(/>\s+</g, '><')
    .replace(/\s+\/>/g, '/>')
    .trim()
    .replace(/(\d+\.\d{2})\d+/g, '$1');

  const minifiedBytes = Buffer.byteLength(out, 'utf8');
  const savedPercent =
    originalBytes > 0 ? Math.round(((originalBytes - minifiedBytes) / originalBytes) * 100) : 0;
  return { minified: out, originalBytes, minifiedBytes, savedPercent };
}

function scoreMatch(slug, q, tokens) {
  if (slug === q) return 1000;
  if (slug === `${q}-wordmark`) return 920;
  if (slug.startsWith(`${q}-`)) return 850;
  if (slug.startsWith(q)) return 800 - Math.min(slug.length - q.length, 60);

  const norm = slug.replace(/[-_.]/g, '');
  const qNorm = q.replace(/[-_.\s]/g, '');
  if (norm === qNorm) return 760;
  if (norm.startsWith(qNorm)) return 700 - Math.min(norm.length - qNorm.length, 60);
  if (slug.includes(q)) return 600 - Math.min(slug.indexOf(q) * 2, 100);

  if (tokens.length > 1 && tokens.every((t) => slug.includes(t))) {
    return 520 - Math.min(slug.length, 60);
  }
  return 0;
}

async function fetchSvgFrom(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': `${SERVER_INFO.name}/${SERVER_INFO.version}`,
        Accept: 'image/svg+xml,text/plain;q=0.9,*/*;q=0.8',
      },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const text = await res.text();
    if (!text.includes('<svg')) throw new Error('Invalid SVG response');
    return text;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchSvg(entry) {
  const cachedFile = path.join(CACHE_DIR, `${entry.slug}.svg`);
  try {
    const cached = await fs.readFile(cachedFile, 'utf8');
    if (cached.includes('<svg')) return cached;
  } catch {
    // Cache miss
  }

  let lastError;
  // GitHub raw is canonical; jsDelivr is a fast mirror when GitHub rate-limits
  // or is unreachable. Both are pinned to the same upstream repository.
  for (const url of [entry.rawUrl, entry.cdnUrl]) {
    try {
      const text = await fetchSvgFrom(url);
      await fs.mkdir(CACHE_DIR, { recursive: true });
      await fs.writeFile(cachedFile, text, 'utf8').catch(() => {});
      return text;
    } catch (error) {
      lastError = error;
    }
  }

  throw new Error(`Unable to fetch ${entry.slug}.svg (${lastError?.message ?? 'unknown error'})`);
}

function resolveSafeWorkspacePath(workspaceRoot, relativeTarget) {
  const root = path.resolve(workspaceRoot);
  const resolved = path.resolve(root, relativeTarget);
  if (resolved !== root && !resolved.startsWith(root + path.sep)) {
    throw new Error('savePath must stay inside the current workspace directory');
  }
  return resolved;
}

export async function handleRpc(req, workspaceRoot = process.cwd()) {
  const id = req?.id ?? null;
  if (!req || req.jsonrpc !== '2.0' || typeof req.method !== 'string') {
    return { jsonrpc: '2.0', id, error: { code: -32600, message: 'Invalid JSON-RPC 2.0 request' } };
  }

  if (req.method === 'notifications/initialized' || req.method === 'notifications/cancelled') {
    return null;
  }
  if (req.method === 'ping') {
    return { jsonrpc: '2.0', id, result: {} };
  }
  if (req.method === 'initialize') {
    return {
      jsonrpc: '2.0',
      id,
      result: {
        protocolVersion: PROTOCOL_VERSION,
        capabilities: { tools: { listChanged: false }, resources: { listChanged: false } },
        serverInfo: SERVER_INFO,
        instructions:
          'Use search_logos first, then get_logo(mode="url") or get_logo(mode="save") to keep raw SVG XML out of context.',
      },
    };
  }
  if (req.method === 'tools/list') {
    return { jsonrpc: '2.0', id, result: { tools: TOOLS } };
  }

  const idx = await loadIndex();

  if (req.method === 'resources/list') {
    return {
      jsonrpc: '2.0',
      id,
      result: {
        resources: [
          {
            uri: 'logos://categories',
            name: 'Logo Categories Index',
            description: 'Compact TSV list of all 20 logo categories and counts.',
            mimeType: 'text/plain',
          },
        ],
      },
    };
  }

  if (req.method === 'resources/read') {
    const uri = req.params?.uri;
    if (uri === 'logos://categories') {
      const text = [
        'key|name|count',
        ...idx.catalog.categories.map((c) => `${c.k}|${c.n}|${c.c}`),
      ].join('\n');
      return {
        jsonrpc: '2.0',
        id,
        result: { contents: [{ uri, mimeType: 'text/plain', text }] },
      };
    }
    return { jsonrpc: '2.0', id, error: { code: -32602, message: `Unknown resource: ${uri}` } };
  }

  if (req.method !== 'tools/call') {
    return { jsonrpc: '2.0', id, error: { code: -32601, message: `Method not found: ${req.method}` } };
  }

  const name = req.params?.name;
  const args = req.params?.arguments ?? {};

  if (name === 'list_categories') {
    const text = [
      `total:${idx.catalog.total} icons:${idx.catalog.icons} wordmarks:${idx.catalog.wordmarks}`,
      'key|name|count',
      ...idx.catalog.categories.map((c) => `${c.k}|${c.n}|${c.c}`),
    ].join('\n');
    return { jsonrpc: '2.0', id, result: { content: [{ type: 'text', text }] } };
  }

  if (name === 'search_logos') {
    const q = typeof args.query === 'string' ? args.query.trim().toLowerCase() : '';
    if (!q) {
      return { jsonrpc: '2.0', id, error: { code: -32602, message: 'query is required' } };
    }
    const cat = typeof args.category === 'string' ? args.category.trim().toLowerCase() : '';
    const variant = args.variant === 'icon' || args.variant === 'wordmark' ? args.variant : 'all';
    const limit = Math.max(1, Math.min(30, Number(args.limit) || 10));
    const pool = cat ? idx.catMap.get(cat)?.entries ?? [] : idx.all;
    const tokens = q.split(/[\s,]+/).filter(Boolean);

    const scored = [];
    for (const item of pool) {
      if (variant !== 'all' && item.variant !== variant) continue;
      const s = scoreMatch(item.slug, q, tokens);
      if (s > 0) scored.push({ item, score: s * 10 + (item.variant === 'icon' ? 1 : 0) });
    }
    scored.sort((a, b) => b.score - a.score || a.item.slug.localeCompare(b.item.slug));
    const slice = scored.slice(0, limit).map((x) => x.item);
    const text = slice.length
      ? [
          `matches:${scored.length} shown:${slice.length}`,
          'slug|cat|var',
          ...slice.map((i) => `${i.slug}|${i.cat}|${i.variant === 'wordmark' ? 'wm' : 'ic'}`),
        ].join('\n')
      : `0 matches for "${q}"`;
    return { jsonrpc: '2.0', id, result: { content: [{ type: 'text', text }] } };
  }

  if (name === 'browse_category') {
    const cat = typeof args.category === 'string' ? args.category.trim().toLowerCase() : '';
    const bucket = idx.catMap.get(cat);
    if (!bucket) {
      return {
        jsonrpc: '2.0',
        id,
        result: { isError: true, content: [{ type: 'text', text: `Unknown category "${cat}". Call list_categories.` }] },
      };
    }
    const variant = args.variant === 'icon' || args.variant === 'wordmark' ? args.variant : 'all';
    const page = Math.max(1, Number(args.page) || 1);
    const limit = Math.max(1, Math.min(30, Number(args.limit) || 15));
    const filtered = variant === 'all' ? bucket.entries : bucket.entries.filter((e) => e.variant === variant);
    const start = (page - 1) * limit;
    const slice = filtered.slice(start, start + limit);
    const totalPages = Math.max(1, Math.ceil(filtered.length / limit));
    const text = [
      `cat:${cat} page:${page}/${totalPages} total:${filtered.length}`,
      slice.map((i) => i.slug).join(','),
    ].join('\n');
    return { jsonrpc: '2.0', id, result: { content: [{ type: 'text', text }] } };
  }

  if (name === 'get_logo') {
    const rawSlug = typeof args.slug === 'string' ? args.slug.trim().toLowerCase().replace(/\.svg$/i, '') : '';
    if (!SLUG_PATTERN.test(rawSlug) || !idx.slugMap.has(rawSlug)) {
      return {
        jsonrpc: '2.0',
        id,
        result: { isError: true, content: [{ type: 'text', text: `Logo "${rawSlug}" not found. Call search_logos.` }] },
      };
    }
    const entry = idx.slugMap.get(rawSlug);
    const mode = ['url', 'save', 'component', 'svg'].includes(args.mode) ? args.mode : 'url';

    if (mode === 'url') {
      const text = [
        `slug:${entry.slug} cat:${entry.cat}`,
        `cdn:${entry.cdnUrl}`,
        `img:<img src="${entry.cdnUrl}" alt="${entry.slug}" height="24" />`,
      ].join('\n');
      return { jsonrpc: '2.0', id, result: { content: [{ type: 'text', text }] } };
    }

    if (mode === 'component') {
      const pascal = entry.slug
        .replace(/[^a-zA-Z0-9]+/g, ' ')
        .trim()
        .split(/\s+/)
        .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
        .join('');
      const compName = /^[0-9]/.test(pascal) ? `Logo${pascal}` : `${pascal}Logo`;
      const text = `export function ${compName}({ size = 24, className = "" }: { size?: number; className?: string }) {\n  return <img src="${entry.cdnUrl}" alt="${entry.slug}" width={size} height={size} loading="lazy" className={className} />;\n}`;
      return { jsonrpc: '2.0', id, result: { content: [{ type: 'text', text }] } };
    }

    const rawSvg = await fetchSvg(entry);
    const opt = minifySvg(rawSvg);

    if (mode === 'save') {
      const rel = typeof args.savePath === 'string' && args.savePath.trim()
        ? args.savePath.trim()
        : `public/logos/${entry.slug}.svg`;
      if (!rel.toLowerCase().endsWith('.svg')) {
        return { jsonrpc: '2.0', id, error: { code: -32602, message: 'savePath must end with .svg' } };
      }
      const abs = resolveSafeWorkspacePath(workspaceRoot, rel);
      await fs.mkdir(path.dirname(abs), { recursive: true });
      await fs.writeFile(abs, opt.minified, 'utf8');
      const text = `saved:${rel} bytes:${opt.minifiedBytes} (-${opt.savedPercent}%)`;
      return { jsonrpc: '2.0', id, result: { content: [{ type: 'text', text }] } };
    }

    const maxBytes = Math.max(512, Math.min(32768, Number(args.maxBytes) || 8192));
    if (opt.minifiedBytes > maxBytes) {
      const text = `guard:${entry.slug}.svg is ${opt.minifiedBytes}B (> maxBytes=${maxBytes}). Use mode="url" or mode="save".\ncdn:${entry.cdnUrl}`;
      return { jsonrpc: '2.0', id, result: { content: [{ type: 'text', text }] } };
    }
    return {
      jsonrpc: '2.0',
      id,
      result: { content: [{ type: 'text', text: opt.minified }] },
    };
  }

  if (name === 'get_logos_batch') {
    const slugs = Array.isArray(args.slugs)
      ? args.slugs.filter((s) => typeof s === 'string' && s.trim()).slice(0, 25)
      : [];
    if (!slugs.length) {
      return { jsonrpc: '2.0', id, error: { code: -32602, message: 'slugs array (1..25) is required' } };
    }
    const mode = args.mode === 'save' ? 'save' : 'url';
    const saveDir = typeof args.saveDir === 'string' && args.saveDir.trim() ? args.saveDir.trim() : 'public/logos';
    const rows = [];
    const missing = [];

    for (const raw of slugs) {
      const clean = raw.trim().toLowerCase().replace(/\.svg$/i, '');
      const entry = SLUG_PATTERN.test(clean) ? idx.slugMap.get(clean) : null;
      if (!entry) {
        missing.push(raw);
        continue;
      }
      if (mode === 'save') {
        const rawSvg = await fetchSvg(entry);
        const opt = minifySvg(rawSvg);
        const rel = path.join(saveDir, `${entry.slug}.svg`);
        const abs = resolveSafeWorkspacePath(workspaceRoot, rel);
        await fs.mkdir(path.dirname(abs), { recursive: true });
        await fs.writeFile(abs, opt.minified, 'utf8');
        rows.push(`${entry.slug}|${rel}|${opt.minifiedBytes}B`);
      } else {
        rows.push(`${entry.slug}|${entry.cdnUrl}`);
      }
    }

    const header = mode === 'save' ? 'slug|saved|bytes' : 'slug|cdn';
    const text = [
      `resolved:${rows.length}/${slugs.length}`,
      header,
      ...rows,
      ...(missing.length ? [`missing:${missing.join(',')}`] : []),
    ].join('\n');
    return { jsonrpc: '2.0', id, result: { content: [{ type: 'text', text }] } };
  }

  return { jsonrpc: '2.0', id, error: { code: -32602, message: `Unknown tool: ${name}` } };
}
