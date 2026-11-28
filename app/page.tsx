import McpHubClient from '@/components/McpHubClient';
import { getCatalogSummary, getLogoEntry } from '@/lib/catalog';
import {
  buildStructuredDataGraph,
  resolveProjectRepo,
  resolveProjectRepoUrl,
  serializeJsonLd,
} from '@/lib/seo';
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

async function fetchInitialGithubStars(projectRepo: string | null): Promise<number | null> {
  if (!projectRepo) return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 1800);
  try {
    const res = await fetch(`https://api.github.com/repos/${projectRepo}`, {
      signal: controller.signal,
      headers: {
        Accept: 'application/vnd.github+json',
        'User-Agent': 'logos-apps-mcp-ssr/1.0',
      },
      next: { revalidate: 120 },
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { stargazers_count?: unknown };
    return typeof json.stargazers_count === 'number' ? json.stargazers_count : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export default async function HomePage() {
  const summary = getCatalogSummary();
  const projectRepo = resolveProjectRepo();
  const projectRepoUrl = resolveProjectRepoUrl();
  const initialStars = await fetchInitialGithubStars(projectRepo);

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

  const jsonLdGraph = buildStructuredDataGraph({
    total: summary.total,
    icons: summary.icons,
    wordmarks: summary.wordmarks,
    categoryCount: summary.categoryCount,
  });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLdGraph) }}
      />
      <McpHubClient
        total={summary.total}
        icons={summary.icons}
        wordmarks={summary.wordmarks}
        categoryCount={summary.categoryCount}
        categories={summary.categories}
        specimens={specimens}
        initialCatalogItems={initialCatalogItems}
        initialStars={initialStars}
        projectRepo={projectRepo}
        projectRepoUrl={projectRepoUrl}
      />
    </>
  );
}
