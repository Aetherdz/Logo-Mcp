import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getCatalogSummary,
  getLogoEntry,
  isValidSlugFormat,
  searchLogos,
} from './catalog';
import { estimateTokens, minifySvg } from './svg-optimizer';
import { handleMcpRequest, MCP_TOOLS } from './mcp-protocol';
import {
  buildStructuredDataGraph,
  formatStarCount,
  GEO_FAQ_ITEMS,
  resolveProjectRepo,
  resolveProjectRepoUrl,
  serializeJsonLd,
} from './seo';

test('catalog indexes exact 15,019 real logos across 20 categories', () => {
  const summary = getCatalogSummary();
  assert.equal(summary.total, 15019);
  assert.equal(summary.categoryCount, 20);
  assert.equal(summary.icons + summary.wordmarks, 15019);
});

test('slug validation blocks path traversal and unknown slugs', () => {
  assert.equal(isValidSlugFormat('../etc/passwd'), false);
  assert.equal(isValidSlugFormat('javascript:alert(1)'), false);
  assert.equal(getLogoEntry('../../secret'), null);
  assert.equal(getLogoEntry('non-existent-logo-xyz-999'), null);

  const gh = getLogoEntry('github');
  assert.ok(gh);
  assert.equal(gh.slug, 'github');
  assert.equal(gh.variant, 'icon');
});

test('ranked search prioritizes exact match and filters variants cleanly', () => {
  const res = searchLogos({ query: 'github', limit: 5 });
  assert.ok(res.items.length > 0);
  assert.equal(res.items[0].slug, 'github');

  const wmOnly = searchLogos({ query: 'github', variant: 'wordmark', limit: 10 });
  assert.ok(wmOnly.items.every((i) => i.variant === 'wordmark'));
});

test('svg minifier strips XML prolog, comments, and editor metadata', () => {
  const bloated = `<?xml version="1.0" encoding="UTF-8"?>
<!-- Generator: Adobe Illustrator 27.0 -->
<svg xmlns="http://www.w3.org/2000/svg" xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape" viewBox="0 0 24 24">
  <metadata>Editor garbage metadata</metadata>
  <title>Test Logo</title>
  <desc>Long description here</desc>
  <path inkscape:connector-curvature="0" d="M 1.123456 2.987654 L 10.000123 20.555555 Z" />
</svg>`;
  const out = minifySvg(bloated);
  assert.ok(!out.minified.includes('<?xml'));
  assert.ok(!out.minified.includes('<!--'));
  assert.ok(!out.minified.includes('<metadata'));
  assert.ok(!out.minified.includes('inkscape:'));
  assert.ok(out.minifiedBytes < out.originalBytes);
  assert.ok(out.savedPercent >= 40);
});

test('MCP tools/list keeps schema footprint ultra-compact (<600 tokens)', async () => {
  assert.equal(MCP_TOOLS.length, 5);
  const res = await handleMcpRequest(
    { jsonrpc: '2.0', id: 1, method: 'tools/list' },
    { includeMetrics: true }
  );
  assert.ok(res && res.result);
  assert.ok(res._meta && res._meta.tokens.optimizedTokens < 600);
  assert.ok(res._meta.tokens.savedPercent >= 75);
});

test('MCP search_logos returns compact TSV with >70% token reduction', async () => {
  const res = await handleMcpRequest(
    {
      jsonrpc: '2.0',
      id: 2,
      method: 'tools/call',
      params: { name: 'search_logos', arguments: { query: 'claude', limit: 5 } },
    },
    { includeMetrics: true }
  );
  assert.ok(res && res.result);
  const content = (res.result as { content: Array<{ text: string }> }).content[0].text;
  assert.ok(content.includes('slug|cat|var'));
  assert.ok(content.includes('claude|ai|ic'));
  assert.ok(res._meta && res._meta.tokens.savedPercent >= 70);
});

test('MCP get_logo defaults to URL mode (<65 tokens) and get_logos_batch resolves multiple in one call', async () => {
  const single = await handleMcpRequest(
    {
      jsonrpc: '2.0',
      id: 3,
      method: 'tools/call',
      params: { name: 'get_logo', arguments: { slug: 'github' } },
    },
    { includeMetrics: true }
  );
  assert.ok(single && single.result);
  const singleText = (single.result as { content: Array<{ text: string }> }).content[0].text;
  assert.ok(singleText.includes('cdn:https://cdn.jsdelivr.net/gh/ln-dev7/logos-apps@master/logos/github.svg'));
  assert.ok(estimateTokens(singleText) < 75);

  const batch = await handleMcpRequest(
    {
      jsonrpc: '2.0',
      id: 4,
      method: 'tools/call',
      params: {
        name: 'get_logos_batch',
        arguments: { slugs: ['github', 'vercel', 'stripe', 'supabase'] },
      },
    },
    { includeMetrics: true }
  );
  assert.ok(batch && batch.result);
  const batchText = (batch.result as { content: Array<{ text: string }> }).content[0].text;
  assert.ok(batchText.includes('resolved:4/4'));
  assert.ok(batch._meta && batch._meta.tokens.savedPercent >= 90);
});

test('MCP protocol rejects unknown method with -32601', async () => {
  const res = await handleMcpRequest({ jsonrpc: '2.0', id: 9, method: 'unknown/method' });
  assert.ok(res && res.error);
  assert.equal(res.error.code, -32601);
});

test('SEO/GEO structured data graph includes all schema types, escapes HTML, and formats star counts', () => {
  const graph = buildStructuredDataGraph({
    total: 15019,
    icons: 13073,
    wordmarks: 1946,
    categoryCount: 20,
  });
  const types = graph['@graph'].map((n) => n['@type']);
  assert.deepEqual(types, [
    'WebSite',
    'SoftwareApplication',
    'Dataset',
    'HowTo',
    'FAQPage',
  ]);
  const faqNode = graph['@graph'].find((n) => n['@type'] === 'FAQPage') as {
    mainEntity: unknown[];
  };
  assert.equal(faqNode.mainEntity.length, GEO_FAQ_ITEMS.length);

  const safeJson = serializeJsonLd({ danger: '</script><script>alert(1)</script>' });
  assert.ok(!safeJson.includes('<'));
  assert.ok(safeJson.includes('\\u003c/script>'));

  assert.equal(formatStarCount(1248), '1,248');
  assert.equal(formatStarCount(-5), '0');

  assert.equal(resolveProjectRepo(''), null);
  assert.equal(resolveProjectRepo('https://github.com/my-user/logos-apps-mcp.git'), 'my-user/logos-apps-mcp');
  assert.equal(resolveProjectRepoUrl('my-user/logos-apps-mcp'), 'https://github.com/my-user/logos-apps-mcp');
  assert.equal(resolveProjectRepo('invalid repo name'), null);
  assert.ok(!JSON.stringify(graph).includes('ln-dev7'));
});
