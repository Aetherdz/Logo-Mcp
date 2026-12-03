export interface FaqItem {
  question: string;
  answer: string;
}

export const SITE_NAME = 'Logos MCP';
export const SITE_TITLE = 'Logos MCP — Token-Optimized MCP Server for 15,019 SVG Logos';
export const SITE_DESCRIPTION =
  'Connect 15,019 clean SVG logos to Claude Code, OpenCode, and Cursor via a zero-dependency npx MCP server with up to 94% lower token usage.';

const GITHUB_REPO_PATTERN = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;

export function resolveProjectRepo(raw?: string | null): string | null {
  const candidate = (
    raw ??
    process.env.NEXT_PUBLIC_GITHUB_REPO ??
    process.env.GITHUB_REPO ??
    ''
  )
    .trim()
    .replace(/^https?:\/\/github\.com\//i, '')
    .replace(/\.git$/i, '')
    .replace(/\/+$/, '');

  return GITHUB_REPO_PATTERN.test(candidate) ? candidate : null;
}

export function resolveProjectRepoUrl(raw?: string | null): string | null {
  const repo = resolveProjectRepo(raw);
  return repo ? `https://github.com/${repo}` : null;
}

export const GEO_FAQ_ITEMS: FaqItem[] = [
  {
    question: 'How does logos-mcp reduce MCP token usage by up to 94%?',
    answer:
      'It eliminates all four sources of MCP context bloat: 5 terse tool schemas (~330 tokens total instead of ~2,380), pipe-delimited TSV search rows instead of pretty-printed JSON, URL-first delivery by default (~38 tokens), zero-context workspace disk writes via mode="save" (~18 tokens with 0 SVG XML in prompt), and 25-logo batch resolution in a single tool call.',
  },
  {
    question: 'How do I install logos-mcp in Claude Code and OpenCode?',
    answer:
      'For Claude Code, run `claude mcp add logos -- npx -y logos-mcp` (or add `--scope user` globally). For OpenCode, add a local MCP entry to `opencode.json` with `command: ["npx", "-y", "logos-mcp"]`, or point either client directly to the hosted Streamable HTTP endpoint at `/api/mcp`.',
  },
  {
    question: 'What is the difference between mode="url", mode="save", mode="component", and mode="svg"?',
    answer:
      'mode="url" (default) returns the canonical jsDelivr CDN URL and an <img> tag (~38 tokens). mode="save" downloads, minifies, and writes the .svg file directly to your local project workspace (~18 tokens, keeping raw SVG XML out of LLM context). mode="component" emits a lightweight React/TSX component, and mode="svg" returns minified inline XML guarded by a maxBytes cap.',
  },
  {
    question: 'Does the npx MCP server require API keys or external npm dependencies?',
    answer:
      'No. The standalone `logos-mcp` package has 0 runtime dependencies, requires only Node.js >= 18, starts in under 40ms, and bundles a 191.6 KB local index of all 15,019 SVG logos for sub-2ms offline search.',
  },
  {
    question: 'How many SVG logos and categories are indexed in logos-mcp?',
    answer:
      'Every logo in the bundled index is searchable locally: 15,019 SVG logos in total — 13,073 icon marks and 1,946 wordmarks — organized across 20 verified categories including AI & Machine Learning, Dev Tools, Cloud, Frameworks, Databases, Payments, Design, and Languages.',
  },
  {
    question: 'Is writing SVG files directly with mode="save" safe for my repository?',
    answer:
      'Yes. Every logo slug is validated against a strict regex and verified against the 15,019-logo allowlist index before any cache read or asset fetch, and target file paths in mode="save" are normalized via path.resolve and confined strictly inside your active project working directory with an enforced .svg extension.',
  },
];

export function resolveSiteUrl(): string {
  const explicit = process.env.APP_URL?.trim();
  if (explicit && /^https?:\/\//i.test(explicit)) {
    return explicit.replace(/\/+$/, '');
  }
  // On Vercel the canonical domain is exposed automatically; without this the
  // deployed pages would advertise http://localhost:3000 to crawlers.
  const vercel =
    process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim() ||
    process.env.VERCEL_URL?.trim();
  if (vercel) {
    return `https://${vercel.replace(/^https?:\/\//i, '').replace(/\/+$/, '')}`;
  }
  return 'http://localhost:3000';
}

export function formatStarCount(count: number): string {
  if (!Number.isFinite(count) || count < 0) return '0';
  return Math.floor(count).toLocaleString('en-US');
}

export function buildStructuredDataGraph(stats: {
  total: number;
  icons: number;
  wordmarks: number;
  categoryCount: number;
}) {
  const siteUrl = resolveSiteUrl();
  const projectRepoUrl = resolveProjectRepoUrl();

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${siteUrl}/#website`,
        url: siteUrl,
        name: SITE_NAME,
        description: SITE_DESCRIPTION,
        inLanguage: 'en',
        potentialAction: {
          '@type': 'SearchAction',
          target: {
            '@type': 'EntryPoint',
            urlTemplate: `${siteUrl}/api/logos?q={search_term_string}`,
          },
          'query-input': 'required name=search_term_string',
        },
      },
      {
        '@type': 'SoftwareApplication',
        '@id': `${siteUrl}/#software`,
        name: 'logos-mcp',
        alternateName: 'Logos MCP Server',
        applicationCategory: 'DeveloperApplication',
        applicationSubCategory: 'Model Context Protocol Server',
        operatingSystem: 'macOS, Linux, Windows (Node.js >= 18)',
        softwareVersion: '1.1.0',
        url: siteUrl,
        downloadUrl: `${siteUrl}/api/package`,
        ...(projectRepoUrl ? { codeRepository: projectRepoUrl } : {}),
        license: 'https://opensource.org/licenses/MIT',
        description: SITE_DESCRIPTION,
        featureList: [
          `Pre-indexed local catalog of ${stats.total.toLocaleString('en-US')} SVG logos (${stats.icons.toLocaleString('en-US')} icons, ${stats.wordmarks.toLocaleString('en-US')} wordmarks) across ${stats.categoryCount} categories`,
          'Zero external runtime dependencies (Node.js >= 18 ESM, <40ms npx startup)',
          'Up to 94% token reduction via 5 terse tool schemas, pipe-delimited TSV search, URL-first delivery, and zero-context disk saves',
          'Supports stdio MCP transport for Claude Code, OpenCode, Cursor, Windsurf, and Streamable HTTP JSON-RPC 2.0 at /api/mcp',
          'Batch resolution of up to 25 logos in a single MCP tool call',
        ],
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
      },
      {
        '@type': 'Dataset',
        '@id': `${siteUrl}/#dataset`,
        name: 'Logos MCP Pre-Indexed SVG Catalog',
        description: `Compact 191.6 KB searchable index of ${stats.total.toLocaleString('en-US')} brand and application SVG logos across ${stats.categoryCount} categories.`,
        url: `${siteUrl}/api/logos`,
        license: 'https://opensource.org/licenses/MIT',
        isAccessibleForFree: true,
        variableMeasured: ['slug', 'category', 'variant', 'cdnUrl'],
      },
      {
        '@type': 'HowTo',
        '@id': `${siteUrl}/#howto-install`,
        name: 'How to install Logos MCP in Claude Code or OpenCode',
        description:
          'Install the zero-dependency logos-mcp server in one command to give your AI coding agent access to 15,019 SVG logos without bloating context tokens.',
        step: [
          {
            '@type': 'HowToStep',
            position: 1,
            name: 'Register with Claude Code CLI',
            text: 'Run `claude mcp add logos -- npx -y logos-mcp` inside your project or with `--scope user` globally.',
          },
          {
            '@type': 'HowToStep',
            position: 2,
            name: 'Or configure OpenCode',
            text: 'Add a local MCP entry in `opencode.json` with `command: ["npx", "-y", "logos-mcp"]` and `enabled: true`.',
          },
          {
            '@type': 'HowToStep',
            position: 3,
            name: 'Search and save logos with zero XML bloat',
            text: 'Call `search_logos` for compact TSV matches, then `get_logo(mode="save")` or `get_logos_batch(mode="save")` to write minified SVGs directly into your workspace.',
          },
        ],
      },
      {
        '@type': 'FAQPage',
        '@id': `${siteUrl}/#faq`,
        mainEntity: GEO_FAQ_ITEMS.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.answer,
          },
        })),
      },
    ],
  };
}

export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
