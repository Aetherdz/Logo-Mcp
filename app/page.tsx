import McpHubClient from '@/components/McpHubClient';
import { getCatalogSummary, getLogoEntry } from '@/lib/catalog';
import type { FeaturedSpecimen } from '@/components/HeroSection';
import type { CatalogLogoTile } from '@/components/CatalogExplorer';

const HERO_SLUGS = [
  'claude',
  'anthropic',
  'openai',
  'gemini',
  'github',
  'vercel',
  'nextjs',
  'react',
  'typescript',
  'python',
  'rust',
  'docker',
  'kubernetes',
  'supabase',
  'firebase',
  'stripe',
  'figma',
  'linear',
  'notion',
  'slack',
  'discord',
  'cloudflare',
  'cursor',
  'tailwindcss',
  'postgresql',
];

const INITIAL_CATALOG_SLUGS = [
  'claude',
  'anthropic',
  'openai',
  'gemini',
  'github',
  'vercel',
  'nextjs',
  'react',
  'typescript',
  'python',
  'rust',
  'docker',
  'supabase',
  'firebase',
  'stripe',
  'figma',
  'linear',
  'notion',
  'slack',
  'discord',
  'cursor',
  'tailwindcss',
  'postgresql',
  'cloudflare',
];

export default function HomePage() {
  const summary = getCatalogSummary();

  const specimens: FeaturedSpecimen[] = HERO_SLUGS.map((slug) => {
    const entry = getLogoEntry(slug);
    return {
      slug: entry?.slug ?? slug,
      category: entry?.category ?? 'dev',
      categoryName: entry?.categoryName ?? 'Dev Tools',
    };
  });

  const initialCatalogItems: CatalogLogoTile[] = INITIAL_CATALOG_SLUGS.map((slug) =>
    getLogoEntry(slug)
  )
    .filter((e): e is NonNullable<typeof e> => e !== null)
    .map((e) => ({
      slug: e.slug,
      category: e.category,
      categoryName: e.categoryName,
      variant: e.variant,
      cdnUrl: e.cdnUrl,
    }));

  return (
    <McpHubClient
      total={summary.total}
      icons={summary.icons}
      wordmarks={summary.wordmarks}
      categoryCount={summary.categoryCount}
      categories={summary.categories}
      specimens={specimens}
      initialCatalogItems={initialCatalogItems}
    />
  );
}
