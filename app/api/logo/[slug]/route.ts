import { NextRequest, NextResponse } from 'next/server';
import { getLogoEntry, getRelatedVariants } from '@/lib/catalog';
import { fetchVerifiedSvg } from '@/lib/svg-fetcher';
import {
  buildReactComponentSnippet,
  estimateTokens,
  minifySvg,
} from '@/lib/svg-optimizer';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const entry = getLogoEntry(slug);

  if (!entry) {
    return NextResponse.json({ error: 'Logo not found in catalog' }, { status: 404 });
  }

  const format = req.nextUrl.searchParams.get('format');
  const shouldMinify = req.nextUrl.searchParams.get('minify') === '1';

  const fetched = await fetchVerifiedSvg(entry.slug);
  if (!fetched) {
    return NextResponse.json(
      { error: 'Unable to fetch SVG from upstream repository' },
      { status: 502 }
    );
  }

  if (format === 'json') {
    const opt = minifySvg(fetched.svg);
    const variants = getRelatedVariants(entry.slug).map((v) => ({
      slug: v.slug,
      variant: v.variant,
      cdnUrl: v.cdnUrl,
    }));
    const urlPayload = `slug:${entry.slug} cat:${entry.category}\ncdn:${entry.cdnUrl}\nimg:<img src="${entry.cdnUrl}" alt="${entry.slug}" height="24" />`;
    return NextResponse.json({
      slug: entry.slug,
      category: entry.category,
      categoryName: entry.categoryName,
      variant: entry.variant,
      cdnUrl: entry.cdnUrl,
      rawUrl: entry.rawUrl,
      variants,
      source: fetched.source,
      metrics: {
        originalBytes: opt.originalBytes,
        minifiedBytes: opt.minifiedBytes,
        savedBytes: opt.savedBytes,
        savedPercent: opt.savedPercent,
        originalTokens: opt.originalTokens,
        minifiedTokens: opt.minifiedTokens,
        urlModeTokens: estimateTokens(urlPayload),
      },
      snippets: {
        html: `<img src="${entry.cdnUrl}" alt="${entry.slug}" height="32" />`,
        react: buildReactComponentSnippet(entry.slug, entry.cdnUrl),
        mcpUrl: JSON.stringify(
          { tool: 'get_logo', arguments: { slug: entry.slug, mode: 'url' } },
          null,
          2
        ),
        mcpSave: JSON.stringify(
          {
            tool: 'get_logo',
            arguments: {
              slug: entry.slug,
              mode: 'save',
              savePath: `public/logos/${entry.slug}.svg`,
            },
          },
          null,
          2
        ),
      },
      minifiedSvg: opt.minified,
    });
  }

  const body = shouldMinify ? minifySvg(fetched.svg).minified : fetched.svg;

  return new NextResponse(body, {
    status: 200,
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=86400, stale-while-revalidate=604800',
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy': "default-src 'none'; sandbox",
    },
  });
}
