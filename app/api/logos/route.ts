import { NextRequest, NextResponse } from 'next/server';
import { getCatalogSummary, searchLogos, type VariantFilter } from '@/lib/catalog';

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;

  if (sp.get('summary') === '1') {
    return NextResponse.json(getCatalogSummary());
  }

  const query = sp.get('q') ?? '';
  const category = sp.get('category') ?? 'all';
  const rawVariant = sp.get('variant') ?? 'all';
  const variant: VariantFilter =
    rawVariant === 'icon' || rawVariant === 'wordmark' ? rawVariant : 'all';

  const page = Math.max(1, Number.parseInt(sp.get('page') ?? '1', 10) || 1);
  const limit = Math.max(1, Math.min(60, Number.parseInt(sp.get('limit') ?? '24', 10) || 24));

  const res = searchLogos({ query, category, variant, page, limit });
  return NextResponse.json({
    ...res,
    totalPages: Math.max(1, Math.ceil(res.total / res.limit)),
  });
}
