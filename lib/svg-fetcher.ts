import fs from 'node:fs/promises';
import path from 'node:path';
import { getLogoEntry, getLogoRawUrl } from './catalog';

const svgCache = new Map<string, string>();
const MAX_CACHE_ENTRIES = 500;

function putCache(slug: string, svg: string) {
  if (svgCache.size >= MAX_CACHE_ENTRIES) {
    const firstKey = svgCache.keys().next().value;
    if (firstKey) svgCache.delete(firstKey);
  }
  svgCache.set(slug, svg);
}

/**
 * Fetches an SVG by verified catalog slug.
 * Order: in-memory LRU -> local public/sample-logos -> local cloned repo (/tmp/logos-apps/logos) -> GitHub raw allowlisted URL.
 */
export async function fetchVerifiedSvg(slug: string): Promise<{ slug: string; svg: string; source: 'cache' | 'sample' | 'repo' | 'github' } | null> {
  const entry = getLogoEntry(slug);
  if (!entry) return null;

  const cached = svgCache.get(entry.slug);
  if (cached) {
    return { slug: entry.slug, svg: cached, source: 'cache' };
  }

  // 1. Check bundled sample logos (strictly confined path)
  const sampleDir = path.resolve(process.cwd(), 'public', 'sample-logos');
  const samplePath = path.resolve(sampleDir, `${entry.slug}.svg`);
  if (samplePath.startsWith(sampleDir + path.sep)) {
    try {
      const content = await fs.readFile(samplePath, 'utf8');
      if (content.includes('<svg')) {
        putCache(entry.slug, content);
        return { slug: entry.slug, svg: content, source: 'sample' };
      }
    } catch {
      // Fall through
    }
  }

  // 2. Check cloned repository in /tmp/logos-apps/logos if available
  const repoDir = path.resolve('/tmp/logos-apps/logos');
  const repoPath = path.resolve(repoDir, `${entry.slug}.svg`);
  if (repoPath.startsWith(repoDir + path.sep)) {
    try {
      const content = await fs.readFile(repoPath, 'utf8');
      if (content.includes('<svg')) {
        putCache(entry.slug, content);
        return { slug: entry.slug, svg: content, source: 'repo' };
      }
    } catch {
      // Fall through
    }
  }

  // 3. Fetch from hardcoded allowlisted raw GitHub repository URL
  const url = getLogoRawUrl(entry.slug);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': 'logos-apps-mcp/1.0.0' },
    });
    if (!res.ok) return null;
    const text = await res.text();
    if (!text.includes('<svg')) return null;
    putCache(entry.slug, text);
    return { slug: entry.slug, svg: text, source: 'github' };
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}
