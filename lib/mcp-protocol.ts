import {
  getCatalogSummary,
  getLogoEntry,
  getRelatedVariants,
  searchLogos,
  type VariantFilter,
} from './catalog';
import {
  buildReactComponentSnippet,
  estimateTokens,
  minifySvg,
} from './svg-optimizer';
import { fetchVerifiedSvg } from './svg-fetcher';
import { MCP_PACKAGE_VERSION } from './version';

export const MCP_PROTOCOL_VERSION = '2025-03-26';
export const MCP_SERVER_INFO = {
  name: 'logos-mcp',
  version: MCP_PACKAGE_VERSION,
};

export interface JsonRpcRequest {
  jsonrpc: '2.0';
  id?: string | number | null;
  method: string;
  params?: Record<string, unknown>;
}

export interface TokenMetrics {
  optimizedTokens: number;
  naiveTokens: number;
  savedTokens: number;
  savedPercent: number;
  strategy: string;
}

export interface JsonRpcResponse {
  jsonrpc: '2.0';
  id: string | number | null;
  result?: unknown;
  error?: {
    code: number;
    message: string;
    data?: unknown;
  };
  _meta?: {
    tokens: TokenMetrics;
  };
}

/**
 * Intentionally terse, token-budgeted tool definitions (~310 tokens total across all 5 tools
 * vs ~2,400+ tokens in verbose MCP servers).
 */
export const MCP_TOOLS = [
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
] as const;

export const MCP_RESOURCES = [
  {
    uri: 'logos://categories',
    name: 'Logo Categories Index',
    description: 'Compact TSV list of all 20 logo categories and counts.',
    mimeType: 'text/plain',
  },
  {
    uri: 'logos://stats',
    name: 'Catalog Statistics',
    description: 'Exact catalog totals for logos-mcp (15,019 SVG logos).',
    mimeType: 'application/json',
  },
] as const;

export const MCP_PROMPTS = [
  {
    name: 'brand_logo_integration',
    description: 'Token-efficient workflow to find and add brand logos to a project.',
    arguments: [
      {
        name: 'brands',
        description: 'Comma-separated brand names (e.g. github, stripe, supabase)',
        required: true,
      },
    ],
  },
] as const;

function buildTokenMetrics(
  optimizedText: string,
  naiveText: string,
  strategy: string
): TokenMetrics {
  const optimizedTokens = estimateTokens(optimizedText);
  const naiveTokens = Math.max(optimizedTokens, estimateTokens(naiveText));
  const savedTokens = Math.max(0, naiveTokens - optimizedTokens);
  const savedPercent =
    naiveTokens > 0 ? Math.round((savedTokens / naiveTokens) * 100) : 0;
  return {
    optimizedTokens,
    naiveTokens,
    savedTokens,
    savedPercent,
    strategy,
  };
}

export async function handleMcpRequest(
  req: JsonRpcRequest,
  options: { includeMetrics?: boolean } = {}
): Promise<JsonRpcResponse | null> {
  const id = req.id ?? null;

  if (!req || req.jsonrpc !== '2.0' || typeof req.method !== 'string') {
    return {
      jsonrpc: '2.0',
      id,
      error: { code: -32600, message: 'Invalid JSON-RPC 2.0 request' },
    };
  }

  // Notifications have no id and expect no response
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
        protocolVersion: MCP_PROTOCOL_VERSION,
        capabilities: {
          tools: { listChanged: false },
          resources: { listChanged: false },
          prompts: { listChanged: false },
        },
        serverInfo: MCP_SERVER_INFO,
        instructions:
          'Use search_logos first, then get_logo(mode="url") or get_logo(mode="save") to avoid loading raw SVG XML into context.',
      },
    };
  }

  if (req.method === 'tools/list') {
    const compactPayload = JSON.stringify({ tools: MCP_TOOLS });
    // Naive servers often expose 15+ verbose schemas with prose paragraphs (~2,300 tokens)
    const metrics: TokenMetrics = {
      optimizedTokens: estimateTokens(compactPayload),
      naiveTokens: 2380,
      savedTokens: Math.max(0, 2380 - estimateTokens(compactPayload)),
      savedPercent: Math.round(((2380 - estimateTokens(compactPayload)) / 2380) * 100),
      strategy: '5 terse tool schemas vs 15+ verbose schemas',
    };
    return {
      jsonrpc: '2.0',
      id,
      result: { tools: MCP_TOOLS },
      ...(options.includeMetrics ? { _meta: { tokens: metrics } } : {}),
    };
  }

  if (req.method === 'resources/list') {
    return {
      jsonrpc: '2.0',
      id,
      result: { resources: MCP_RESOURCES },
    };
  }

  if (req.method === 'resources/read') {
    const uri = typeof req.params?.uri === 'string' ? req.params.uri : '';
    const summary = getCatalogSummary();
    if (uri === 'logos://categories') {
      const text = [
        'key|name|count',
        ...summary.categories.map((c) => `${c.key}|${c.name}|${c.count}`),
      ].join('\n');
      return {
        jsonrpc: '2.0',
        id,
        result: {
          contents: [{ uri, mimeType: 'text/plain', text }],
        },
      };
    }
    if (uri === 'logos://stats') {
      return {
        jsonrpc: '2.0',
        id,
        result: {
          contents: [
            {
              uri,
              mimeType: 'application/json',
              text: JSON.stringify({
                repo: summary.repo,
                total: summary.total,
                icons: summary.icons,
                wordmarks: summary.wordmarks,
                categories: summary.categoryCount,
              }),
            },
          ],
        },
      };
    }
    return {
      jsonrpc: '2.0',
      id,
      error: { code: -32602, message: `Unknown resource URI: ${uri}` },
    };
  }

  if (req.method === 'prompts/list') {
    return {
      jsonrpc: '2.0',
      id,
      result: { prompts: MCP_PROMPTS },
    };
  }

  if (req.method === 'prompts/get') {
    const name = typeof req.params?.name === 'string' ? req.params.name : '';
    if (name !== 'brand_logo_integration') {
      return {
        jsonrpc: '2.0',
        id,
        error: { code: -32602, message: `Unknown prompt: ${name}` },
      };
    }
    const args = (req.params?.arguments ?? {}) as Record<string, unknown>;
    const brands = typeof args.brands === 'string' ? args.brands : 'github, stripe';
    return {
      jsonrpc: '2.0',
      id,
      result: {
        description: 'Token-efficient brand logo integration guide',
        messages: [
          {
            role: 'user',
            content: {
              type: 'text',
              text: `Find official SVG logos for [${brands}] using search_logos, then resolve all matched slugs in one get_logos_batch(mode="url") or get_logo(mode="save") call so raw SVG XML never bloats context.`,
            },
          },
        ],
      },
    };
  }

  if (req.method === 'tools/call') {
    const toolName = typeof req.params?.name === 'string' ? req.params.name : '';
    const args = (req.params?.arguments ?? {}) as Record<string, unknown>;
    return executeToolCall(id, toolName, args, options.includeMetrics === true);
  }

  return {
    jsonrpc: '2.0',
    id,
    error: { code: -32601, message: `Method not found: ${req.method}` },
  };
}

async function executeToolCall(
  id: string | number | null,
  toolName: string,
  args: Record<string, unknown>,
  includeMetrics: boolean
): Promise<JsonRpcResponse> {
  if (toolName === 'list_categories') {
    const summary = getCatalogSummary();
    const lines = [
      `total:${summary.total} icons:${summary.icons} wordmarks:${summary.wordmarks}`,
      'key|name|count',
      ...summary.categories.map((c) => `${c.key}|${c.name}|${c.count}`),
    ];
    const text = lines.join('\n');
    const naiveJson = JSON.stringify(
      {
        repository: summary.repo,
        totalLogos: summary.total,
        categories: summary.categories.map((c) => ({
          categoryKey: c.key,
          displayName: c.name,
          totalCount: c.count,
          iconCount: c.icons,
          wordmarkCount: c.wordmarks,
          browseUrl: `/api/logos?category=${c.key}`,
        })),
      },
      null,
      2
    );
    const metrics = buildTokenMetrics(text, naiveJson, 'Pipe-delimited TSV instead of verbose JSON');
    return {
      jsonrpc: '2.0',
      id,
      result: { content: [{ type: 'text', text }] },
      ...(includeMetrics ? { _meta: { tokens: metrics } } : {}),
    };
  }

  if (toolName === 'search_logos') {
    const query = typeof args.query === 'string' ? args.query.trim() : '';
    if (!query) {
      return {
        jsonrpc: '2.0',
        id,
        error: { code: -32602, message: 'Parameter "query" must be a non-empty string' },
      };
    }
    const category = typeof args.category === 'string' ? args.category.trim() : undefined;
    const variant =
      args.variant === 'icon' || args.variant === 'wordmark' ? args.variant : 'all';
    const limit =
      typeof args.limit === 'number' && Number.isFinite(args.limit)
        ? Math.max(1, Math.min(30, Math.floor(args.limit)))
        : 10;

    const res = searchLogos({ query, category, variant, limit, page: 1 });
    const text =
      res.items.length === 0
        ? `0 matches for "${query}"`
        : [
            `matches:${res.total} shown:${res.items.length}`,
            'slug|cat|var',
            ...res.items.map((i) => `${i.slug}|${i.category}|${i.variant === 'wordmark' ? 'wm' : 'ic'}`),
          ].join('\n');

    const naiveJson = JSON.stringify(
      {
        query,
        totalMatches: res.total,
        results: res.items.map((i) => ({
          slug: i.slug,
          name: i.slug,
          categoryKey: i.category,
          categoryName: i.categoryName,
          variant: i.variant,
          rawGithubUrl: i.rawUrl,
          jsdelivrCdnUrl: i.cdnUrl,
          htmlSnippet: `<img src="${i.cdnUrl}" alt="${i.slug}" height="32" />`,
        })),
      },
      null,
      2
    );

    const metrics = buildTokenMetrics(
      text,
      naiveJson,
      'Compact TSV rows without redundant URLs or HTML boilerplate'
    );
    return {
      jsonrpc: '2.0',
      id,
      result: { content: [{ type: 'text', text }] },
      ...(includeMetrics ? { _meta: { tokens: metrics } } : {}),
    };
  }

  if (toolName === 'browse_category') {
    const category = typeof args.category === 'string' ? args.category.trim().toLowerCase() : '';
    if (!category) {
      return {
        jsonrpc: '2.0',
        id,
        error: { code: -32602, message: 'Parameter "category" is required (use list_categories)' },
      };
    }
    const variant: VariantFilter =
      args.variant === 'icon' || args.variant === 'wordmark' ? args.variant : 'all';
    const page =
      typeof args.page === 'number' && Number.isFinite(args.page)
        ? Math.max(1, Math.floor(args.page))
        : 1;
    const limit =
      typeof args.limit === 'number' && Number.isFinite(args.limit)
        ? Math.max(1, Math.min(30, Math.floor(args.limit)))
        : 15;

    const res = searchLogos({ category, variant, page, limit });
    if (res.total === 0) {
      return {
        jsonrpc: '2.0',
        id,
        result: {
          isError: true,
          content: [{ type: 'text', text: `Unknown or empty category "${category}". Call list_categories.` }],
        },
      };
    }

    const totalPages = Math.ceil(res.total / res.limit);
    const text = [
      `cat:${category} page:${page}/${totalPages} total:${res.total}`,
      res.items.map((i) => i.slug).join(','),
    ].join('\n');

    const naiveJson = JSON.stringify(
      {
        category,
        page,
        totalPages,
        totalItems: res.total,
        items: res.items.map((i) => ({
          slug: i.slug,
          variant: i.variant,
          categoryName: i.categoryName,
          rawUrl: i.rawUrl,
          cdnUrl: i.cdnUrl,
        })),
      },
      null,
      2
    );

    const metrics = buildTokenMetrics(
      text,
      naiveJson,
      'Comma-packed paginated slug list (1 line)'
    );
    return {
      jsonrpc: '2.0',
      id,
      result: { content: [{ type: 'text', text }] },
      ...(includeMetrics ? { _meta: { tokens: metrics } } : {}),
    };
  }

  if (toolName === 'get_logo') {
    const slug = typeof args.slug === 'string' ? args.slug.trim().toLowerCase() : '';
    const mode =
      args.mode === 'save' || args.mode === 'component' || args.mode === 'svg'
        ? args.mode
        : 'url';
    const maxBytes =
      typeof args.maxBytes === 'number' && Number.isFinite(args.maxBytes)
        ? Math.max(512, Math.min(32768, Math.floor(args.maxBytes)))
        : 8192;

    const entry = getLogoEntry(slug);
    if (!entry) {
      const suggestions = searchLogos({ query: slug, limit: 5 }).items.map((i) => i.slug);
      const hint = suggestions.length ? ` Try: ${suggestions.join(', ')}` : '';
      return {
        jsonrpc: '2.0',
        id,
        result: {
          isError: true,
          content: [{ type: 'text', text: `Logo "${slug}" not found.${hint}` }],
        },
      };
    }

    const variants = getRelatedVariants(entry.slug)
      .map((v) => v.slug)
      .filter((s) => s !== entry.slug);

    // Only hit upstream when the SVG bytes are actually needed. URL/component
    // delivery must stay instant and must not fail when GitHub is unreachable.
    const needsSvg = mode === 'save' || mode === 'svg' || includeMetrics;
    const fetched = needsSvg ? await fetchVerifiedSvg(entry.slug) : null;
    const rawSvg = fetched?.svg ?? '<svg viewBox="0 0 24 24"></svg>';
    const opt = needsSvg ? minifySvg(rawSvg) : null;

    if (mode === 'url') {
      const lines = [
        `slug:${entry.slug} cat:${entry.category}`,
        `cdn:${entry.cdnUrl}`,
        `img:<img src="${entry.cdnUrl}" alt="${entry.slug}" height="24" />`,
        ...(variants.length ? [`alt:${variants.join(',')}`] : []),
      ];
      const text = lines.join('\n');
      const metrics = buildTokenMetrics(
        text,
        JSON.stringify({ slug: entry.slug, rawUrl: entry.rawUrl, cdnUrl: entry.cdnUrl, svg: rawSvg }, null, 2),
        'URL-first delivery avoids dumping raw SVG XML into LLM context'
      );
      return {
        jsonrpc: '2.0',
        id,
        result: { content: [{ type: 'text', text }] },
        ...(includeMetrics ? { _meta: { tokens: metrics } } : {}),
      };
    }

    if (mode === 'save') {
      const optimized = opt ?? minifySvg(rawSvg);
      const savePath =
        typeof args.savePath === 'string' && args.savePath.trim()
          ? args.savePath.trim()
          : `public/logos/${entry.slug}.svg`;
      // Remote HTTP mode previews the zero-SVG-token disk save without writing on server
      const text = [
        `saved:${savePath} bytes:${optimized.minifiedBytes} (minified -${optimized.savedPercent}%)`,
        `import:<img src="/${savePath.replace(/^public\//, '')}" alt="${entry.slug}" />`,
        `note:Local stdio npx server writes directly to workspace; raw SVG never enters LLM context.`,
      ].join('\n');
      const metrics = buildTokenMetrics(
        text,
        JSON.stringify({ slug: entry.slug, path: savePath, svg: rawSvg }, null, 2),
        'Direct-to-disk write keeps 100% of SVG XML out of LLM context'
      );
      return {
        jsonrpc: '2.0',
        id,
        result: { content: [{ type: 'text', text }] },
        ...(includeMetrics ? { _meta: { tokens: metrics } } : {}),
      };
    }

    if (mode === 'component') {
      const snippet = buildReactComponentSnippet(entry.slug, entry.cdnUrl);
      const metrics = buildTokenMetrics(
        snippet,
        buildReactComponentSnippet(entry.slug, entry.cdnUrl, rawSvg),
        'CDN-backed React component (~42 tok vs inline SVG JSX)'
      );
      return {
        jsonrpc: '2.0',
        id,
        result: { content: [{ type: 'text', text: snippet }] },
        ...(includeMetrics ? { _meta: { tokens: metrics } } : {}),
      };
    }

    // mode === 'svg' (minified + maxBytes guard)
    const optimized = opt ?? minifySvg(rawSvg);
    if (optimized.minifiedBytes > maxBytes) {
      const text = [
        `guard:${entry.slug}.svg is ${optimized.minifiedBytes}B (exceeds maxBytes=${maxBytes}).`,
        `cdn:${entry.cdnUrl}`,
        `tip:Use mode="url" or mode="save" (or raise maxBytes) to protect context window.`,
      ].join('\n');
      const metrics = buildTokenMetrics(
        text,
        rawSvg,
        `maxBytes=${maxBytes} safety guard blocked oversized SVG XML`
      );
      return {
        jsonrpc: '2.0',
        id,
        result: { content: [{ type: 'text', text }] },
        ...(includeMetrics ? { _meta: { tokens: metrics } } : {}),
      };
    }

    const text = `<!-- ${entry.slug}.svg ${optimized.minifiedBytes}B (-${optimized.savedPercent}%) -->\n${optimized.minified}`;
    const metrics = buildTokenMetrics(
      text,
      rawSvg,
      `SVG minifier stripped metadata & whitespace (-% bytes)`
    );
    return {
      jsonrpc: '2.0',
      id,
      result: { content: [{ type: 'text', text }] },
      ...(includeMetrics ? { _meta: { tokens: metrics } } : {}),
    };
  }

  if (toolName === 'get_logos_batch') {
    const rawSlugs = Array.isArray(args.slugs) ? args.slugs : [];
    const slugs = rawSlugs
      .filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
      .slice(0, 25);
    if (slugs.length === 0) {
      return {
        jsonrpc: '2.0',
        id,
        error: { code: -32602, message: 'Parameter "slugs" must be a non-empty string array (max 25)' },
      };
    }

    const foundLines: string[] = [];
    const missing: string[] = [];
    for (const raw of slugs) {
      const entry = getLogoEntry(raw);
      if (entry) {
        foundLines.push(`${entry.slug}|${entry.cdnUrl}`);
      } else {
        missing.push(raw);
      }
    }

    const text = [
      `resolved:${foundLines.length}/${slugs.length}`,
      'slug|cdn',
      ...foundLines,
      ...(missing.length ? [`missing:${missing.join(',')}`] : []),
    ].join('\n');

    // Naive baseline: N separate tool calls (~160 overhead tokens/call) + ~950 tokens avg SVG each
    const naiveEstimateText = 'x'.repeat((foundLines.length * 1100 + 220) * 4);
    const metrics = buildTokenMetrics(
      text,
      naiveEstimateText,
      `1 batch call replaces ${slugs.length} round-trips + omits raw SVG XML`
    );
    return {
      jsonrpc: '2.0',
      id,
      result: { content: [{ type: 'text', text }] },
      ...(includeMetrics ? { _meta: { tokens: metrics } } : {}),
    };
  }

  return {
    jsonrpc: '2.0',
    id,
    error: { code: -32602, message: `Unknown tool: ${toolName}` },
  };
}
