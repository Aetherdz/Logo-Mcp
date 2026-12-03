'use client';

import { usePreferences } from '@/components/PreferencesProvider';

import { useCallback, useEffect, useState } from 'react';
import { Check, Copy, Play, Terminal } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { beginLoadingTask } from '@/lib/loading-progress';

type PlaygroundTool =
  | 'search_logos'
  | 'get_logo'
  | 'get_logos_batch'
  | 'list_categories'
  | 'browse_category'
  | 'tools_list';

interface TokenMeta {
  optimizedTokens: number;
  naiveTokens: number;
  savedTokens: number;
  savedPercent: number;
  strategy: string;
}

interface McpCallResult {
  request: Record<string, unknown>;
  response: Record<string, unknown>;
  outputText: string;
  tokens: TokenMeta | null;
  latencyMs: number;
}

const TOOL_TABS: Array<{ id: PlaygroundTool; label: string; summary: string }> = [
  { id: 'search_logos', label: 'search_logos', summary: 'Compact TSV search across 15,019 logos' },
  { id: 'get_logo', label: 'get_logo', summary: 'URL, disk save, React component, or minified SVG' },
  { id: 'get_logos_batch', label: 'get_logos_batch', summary: 'Resolve up to 25 logos in 1 round-trip' },
  { id: 'list_categories', label: 'list_categories', summary: 'All 20 category keys and counts' },
  { id: 'browse_category', label: 'browse_category', summary: 'Paginated comma-packed category listing' },
  { id: 'tools_list', label: 'tools/list', summary: 'Inspect compact MCP schema overhead' },
];

export default function McpPlayground() {
  const { t } = usePreferences();
  const [tool, setTool] = useState<PlaygroundTool>('search_logos');

  const [query, setQuery] = useState('claude');
  const [searchCat, setSearchCat] = useState('');
  const [searchLimit, setSearchLimit] = useState(8);
  const [slug, setSlug] = useState('github');
  const [logoMode, setLogoMode] = useState<'url' | 'save' | 'component' | 'svg'>('url');
  const [savePath, setSavePath] = useState('public/logos/github.svg');
  const [batchSlugs, setBatchSlugs] = useState('claude, github, vercel, stripe, supabase, nextjs');
  const [browseCat, setBrowseCat] = useState('ai');
  const [browsePage, setBrowsePage] = useState(1);

  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<McpCallResult | null>(null);
  const [copiedRes, setCopiedRes] = useState(false);
  const [copiedCurl, setCopiedCurl] = useState(false);

  const buildPayload = useCallback((): Record<string, unknown> => {
    if (tool === 'tools_list') {
      return { jsonrpc: '2.0', id: 1, method: 'tools/list' };
    }
    if (tool === 'list_categories') {
      return {
        jsonrpc: '2.0',
        id: 1,
        method: 'tools/call',
        params: { name: 'list_categories', arguments: {} },
      };
    }
    if (tool === 'search_logos') {
      const args: Record<string, unknown> = { query: query.trim() || 'claude', limit: searchLimit };
      if (searchCat.trim()) args.category = searchCat.trim();
      return {
        jsonrpc: '2.0',
        id: 1,
        method: 'tools/call',
        params: { name: 'search_logos', arguments: args },
      };
    }
    if (tool === 'get_logo') {
      const args: Record<string, unknown> = {
        slug: slug.trim() || 'github',
        mode: logoMode,
      };
      if (logoMode === 'save') {
        args.savePath = savePath.trim() || `public/logos/${slug.trim() || 'github'}.svg`;
      }
      return {
        jsonrpc: '2.0',
        id: 1,
        method: 'tools/call',
        params: { name: 'get_logo', arguments: args },
      };
    }
    if (tool === 'get_logos_batch') {
      const list = batchSlugs
        .split(/[,\n]+/)
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 25);
      return {
        jsonrpc: '2.0',
        id: 1,
        method: 'tools/call',
        params: {
          name: 'get_logos_batch',
          arguments: { slugs: list.length ? list : ['github', 'vercel'], mode: 'url' },
        },
      };
    }
    return {
      jsonrpc: '2.0',
      id: 1,
      method: 'tools/call',
      params: {
        name: 'browse_category',
        arguments: { category: browseCat, page: browsePage, limit: 15 },
      },
    };
  }, [tool, query, searchCat, searchLimit, slug, logoMode, savePath, batchSlugs, browseCat, browsePage]);

  const runCall = useCallback(
    async (payloadOverride?: Record<string, unknown>) => {
      const payload = payloadOverride ?? buildPayload();
      setRunning(true);
      setError(null);
      const started = performance.now();
      const finishLoading = beginLoadingTask();
      try {
        const res = await fetch('/api/mcp?metrics=1', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        const elapsed = Math.max(1, Math.round(performance.now() - started));

        const contentArr = data?.result?.content;
        const outputText =
          Array.isArray(contentArr) && contentArr[0]?.text
            ? String(contentArr[0].text)
            : JSON.stringify(data.result ?? data.error ?? data, null, 2);

        setResult({
          request: payload,
          response: data,
          outputText,
          tokens: data?._meta?.tokens ?? null,
          latencyMs: elapsed,
        });
      } catch {
        setError('Could not reach /api/mcp. Check that the server is running.');
      } finally {
        finishLoading();
        setRunning(false);
      }
    },
    [buildPayload]
  );

  useEffect(() => {
    let active = true;
    const finishLoading = beginLoadingTask();
    const initialPayload = {
      jsonrpc: '2.0',
      id: 1,
      method: 'tools/call',
      params: { name: 'search_logos', arguments: { query: 'claude', limit: 8 } },
    };
    const started = performance.now();
    fetch('/api/mcp?metrics=1', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(initialPayload),
    })
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        const contentArr = data?.result?.content;
        const outputText =
          Array.isArray(contentArr) && contentArr[0]?.text
            ? String(contentArr[0].text)
            : JSON.stringify(data.result ?? data.error ?? data, null, 2);
        setResult({
          request: initialPayload,
          response: data,
          outputText,
          tokens: data?._meta?.tokens ?? null,
          latencyMs: Math.max(1, Math.round(performance.now() - started)),
        });
      })
      .catch(() => {})
      .finally(() => {
        finishLoading();
      });
    return () => {
      active = false;
      finishLoading();
    };
  }, []);

  const handleCopyOutput = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.outputText);
      setCopiedRes(true);
      setTimeout(() => setCopiedRes(false), 1600);
    } catch {
      setCopiedRes(false);
    }
  };

  const handleCopyCurl = async () => {
    try {
      const origin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';
      const body = JSON.stringify(buildPayload());
      const curl = `curl -s -X POST "${origin}/api/mcp?metrics=1" -H "Content-Type: application/json" -d '${body}'`;
      await navigator.clipboard.writeText(curl);
      setCopiedCurl(true);
      setTimeout(() => setCopiedCurl(false), 1600);
    } catch {
      setCopiedCurl(false);
    }
  };

  return (
    <section id="playground" className="scroll-mt-16 border-b border-[var(--line)] bg-[var(--canvas)]">
      <div className="relative max-w-[1280px] mx-auto border-x border-[var(--line-soft)] px-6 sm:px-10 py-14 lg:py-20">
        {/* Architectural corner crosshairs */}
        <span
          aria-hidden="true"
          className="hidden sm:block pointer-events-none select-none absolute -bottom-2.5 -left-[5px] font-mono text-xs text-zinc-300 leading-none"
        >
          +
        </span>
        <span
          aria-hidden="true"
          className="hidden sm:block pointer-events-none select-none absolute -bottom-2.5 -right-[5px] font-mono text-xs text-zinc-300 leading-none"
        >
          +
        </span>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-[var(--line)]">
          <div>
            <p className="angle-tag text-xs font-mono font-medium text-indigo-600 mb-2">{t('playground.tag')}</p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--ink)] text-balance">{t('playground.title')}</h2>
            <p className="mt-2 text-sm text-[var(--muted)] max-w-2xl">{t('playground.lead')}</p>
          </div>
          <a
            href="/api/mcp"
            target="_blank"
            rel="noreferrer"
            className="text-xs font-mono text-indigo-700 hover:text-indigo-900 underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            GET /api/mcp metadata
          </a>
        </div>

        {/* Tool Selector Bar with Spring Active Indicator */}
        <div className="mt-8 flex flex-wrap gap-1.5" role="tablist" aria-label="MCP tools">
          {TOOL_TABS.map((t) => {
            const active = tool === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTool(t.id)}
                className={`relative px-3.5 py-2 text-xs font-mono font-medium rounded-md border transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 ${
                  active
                    ? 'text-white border-indigo-600 shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_2px_6px_rgba(79,70,229,0.22)]'
                    : 'bg-[var(--surface)] text-[var(--ink-soft)] border-[var(--line)] hover:border-indigo-300 hover:text-[var(--ink)] shadow-[0_1px_2px_rgba(9,9,11,0.03)]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="playgroundToolTab"
                    transition={{ type: 'spring', stiffness: 520, damping: 38 }}
                    className="absolute inset-0 bg-indigo-600 rounded-[5px]"
                  />
                )}
                <span className="relative z-10">{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Console Split Grid */}
        <div className="chamfer-corner mt-5 grid grid-cols-1 lg:grid-cols-12 border border-[var(--line)] rounded-lg overflow-hidden bg-[var(--surface)] shadow-[0_2px_10px_rgba(9,9,11,0.04)]">
          {/* Left 5 cols: Parameter Form + Request Preview */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              runCall();
            }}
            className="lg:col-span-5 p-6 border-b lg:border-b-0 lg:border-r border-[var(--line)] flex flex-col justify-between gap-6"
          >
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-sm font-semibold text-[var(--ink)]">{tool}</p>
                  <p className="text-xs text-[var(--muted2)] mt-0.5">
                    {TOOL_TABS.find((t) => t.id === tool)?.summary}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCopyCurl}
                  aria-label="Copy curl command for this MCP call"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md border border-[var(--line)] bg-[var(--surface)] text-[var(--ink-soft)] hover:text-[var(--ink)] hover:border-zinc-400 shadow-[0_1px_2px_rgba(9,9,11,0.03)] transition-all duration-150 active:scale-[0.97] whitespace-nowrap shrink-0"
                >
                  {copiedCurl ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-600" aria-hidden="true" />
                      <span className="text-emerald-700">cURL</span>
                    </>
                  ) : (
                    <>
                      <Terminal className="w-3 h-3" aria-hidden="true" />
                      <span>Copy cURL</span>
                    </>
                  )}
                </button>
              </div>

              {tool === 'search_logos' && (
                <div className="space-y-3">
                  <div>
                    <label htmlFor="pg-query" className="block text-xs font-medium text-[var(--ink-soft)] mb-1">
                      query
                    </label>
                    <input
                      id="pg-query"
                      type="text"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="e.g. claude, stripe, postgres"
                      className="w-full px-3 py-2 text-sm font-mono border border-[var(--line)] rounded-md focus:outline-none focus:border-indigo-600 transition-colors"
                    />
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] text-[var(--muted2)]">Try:</span>
                      {['claude', 'stripe', 'postgres', 'vercel'].map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => {
                            setQuery(preset);
                            runCall({
                              jsonrpc: '2.0',
                              id: 1,
                              method: 'tools/call',
                              params: {
                                name: 'search_logos',
                                arguments: {
                                  query: preset,
                                  limit: searchLimit,
                                  ...(searchCat.trim() ? { category: searchCat.trim() } : {}),
                                },
                              },
                            });
                          }}
                          className={`px-2 py-0.5 text-[11px] font-mono rounded border transition-colors ${
                            query === preset
                              ? 'border-indigo-300 bg-indigo-50 text-indigo-700 font-medium'
                              : 'border-[var(--line)] bg-[var(--subtle)] text-[var(--muted)] hover:border-indigo-300 hover:text-indigo-700'
                          }`}
                        >
                          {preset}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="pg-cat" className="block text-xs font-medium text-[var(--ink-soft)] mb-1">
                        category (optional)
                      </label>
                      <select
                        id="pg-cat"
                        value={searchCat}
                        onChange={(e) => setSearchCat(e.target.value)}
                        className="w-full px-3 py-2 text-xs font-mono border border-[var(--line)] rounded-md bg-[var(--surface)] focus:outline-none focus:border-indigo-600"
                      >
                        <option value="">All categories</option>
                        <option value="ai">ai · AI &amp; ML</option>
                        <option value="dev">dev · Dev Tools</option>
                        <option value="fw">fw · Frameworks</option>
                        <option value="cloud">cloud · Cloud</option>
                        <option value="db">db · Databases</option>
                        <option value="pay">pay · Payments</option>
                        <option value="lang">lang · Languages</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="pg-limit" className="block text-xs font-medium text-[var(--ink-soft)] mb-1">
                        limit (1–30)
                      </label>
                      <input
                        id="pg-limit"
                        type="number"
                        min={1}
                        max={30}
                        value={searchLimit}
                        onChange={(e) => setSearchLimit(Number(e.target.value))}
                        className="w-full px-3 py-2 text-sm font-mono border border-[var(--line)] rounded-md focus:outline-none focus:border-indigo-600 tabular-nums"
                      />
                    </div>
                  </div>
                </div>
              )}

              {tool === 'get_logo' && (
                <div className="space-y-3">
                  <div>
                    <label htmlFor="pg-slug" className="block text-xs font-medium text-[var(--ink-soft)] mb-1">
                      slug
                    </label>
                    <input
                      id="pg-slug"
                      type="text"
                      value={slug}
                      onChange={(e) => setSlug(e.target.value)}
                      placeholder="e.g. github, claude, stripe"
                      className="w-full px-3 py-2 text-sm font-mono border border-[var(--line)] rounded-md focus:outline-none focus:border-indigo-600"
                    />
                  </div>
                  <div>
                    <span className="block text-xs font-medium text-[var(--ink-soft)] mb-1">mode</span>
                    <div className="grid grid-cols-4 gap-1 p-1 bg-[var(--subtle2)] rounded-md border border-[var(--line-soft)]">
                      {(['url', 'save', 'component', 'svg'] as const).map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setLogoMode(m)}
                          aria-pressed={logoMode === m}
                          className={`py-1.5 text-xs font-mono font-medium rounded transition-colors ${
                            logoMode === m
                              ? 'bg-[var(--inverse)] text-white'
                              : 'text-[var(--muted)] hover:text-[var(--ink)]'
                          }`}
                        >
                          {m}
                        </button>
                      ))}
                    </div>
                  </div>
                  {logoMode === 'save' && (
                    <div>
                      <label htmlFor="pg-savepath" className="block text-xs font-medium text-[var(--ink-soft)] mb-1">
                        savePath (confined to workspace)
                      </label>
                      <input
                        id="pg-savepath"
                        type="text"
                        value={savePath}
                        onChange={(e) => setSavePath(e.target.value)}
                        className="w-full px-3 py-2 text-xs font-mono border border-[var(--line)] rounded-md focus:outline-none focus:border-indigo-600"
                      />
                    </div>
                  )}
                </div>
              )}

              {tool === 'get_logos_batch' && (
                <div>
                  <label htmlFor="pg-batch" className="block text-xs font-medium text-[var(--ink-soft)] mb-1">
                    slugs (comma-separated, up to 25)
                  </label>
                  <textarea
                    id="pg-batch"
                    rows={3}
                    value={batchSlugs}
                    onChange={(e) => setBatchSlugs(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono border border-[var(--line)] rounded-md focus:outline-none focus:border-indigo-600"
                  />
                </div>
              )}

              {tool === 'browse_category' && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="pg-bcat" className="block text-xs font-medium text-[var(--ink-soft)] mb-1">
                      category
                    </label>
                    <select
                      id="pg-bcat"
                      value={browseCat}
                      onChange={(e) => setBrowseCat(e.target.value)}
                      className="w-full px-3 py-2 text-xs font-mono border border-[var(--line)] rounded-md bg-[var(--surface)] focus:outline-none focus:border-indigo-600"
                    >
                      <option value="ai">ai · AI &amp; ML (144)</option>
                      <option value="lang">lang · Languages (161)</option>
                      <option value="fw">fw · Frameworks (498)</option>
                      <option value="dev">dev · Dev Tools (978)</option>
                      <option value="cloud">cloud · Cloud (559)</option>
                      <option value="db">db · Databases (276)</option>
                      <option value="design">design · Design (88)</option>
                      <option value="pay">pay · Payments (2,428)</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="pg-bpage" className="block text-xs font-medium text-[var(--ink-soft)] mb-1">
                      page
                    </label>
                    <input
                      id="pg-bpage"
                      type="number"
                      min={1}
                      value={browsePage}
                      onChange={(e) => setBrowsePage(Math.max(1, Number(e.target.value)))}
                      className="w-full px-3 py-2 text-sm font-mono border border-[var(--line)] rounded-md focus:outline-none focus:border-indigo-600 tabular-nums"
                    />
                  </div>
                </div>
              )}

              {(tool === 'list_categories' || tool === 'tools_list') && (
                <p className="text-xs text-[var(--muted)] bg-[var(--subtle)] border border-[var(--line)] rounded-md p-3">
                  No input arguments required. Run directly to inspect the exact compact output and token footprint.
                </p>
              )}

              {/* Compact JSON-RPC Request Preview */}
              <div>
                <p className="text-[11px] font-mono text-[var(--muted2)] mb-1.5">JSON-RPC 2.0 Request</p>
                <pre className="p-3 rounded-md bg-[var(--subtle)] border border-[var(--line)] font-mono text-[11px] text-[var(--ink-soft)] overflow-x-auto leading-relaxed">
                  <code>{JSON.stringify(buildPayload(), null, 2)}</code>
                </pre>
              </div>
            </div>

            <button
              type="submit"
              disabled={running}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 disabled:opacity-60 rounded-md shadow-[inset_0_1px_0_0_rgba(255,255,255,0.24),0_2px_8px_0_rgba(79,70,229,0.32)] transition-all duration-150 active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
            >
              <Play className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{running ? 'Executing MCP Call…' : 'Run MCP Tool Call'}</span>
            </button>
          </form>

          {/* Right 7 cols: Live Output + Measured Token Bar */}
          <div className="lg:col-span-7 flex flex-col bg-[#0B1120] text-slate-100">
            <div className="px-5 py-4 border-b border-slate-800 grid grid-cols-3 gap-4 font-mono tabular-nums">
              <div>
                <p className="text-[11px] text-slate-400">Tokens Used</p>
                <p className="text-lg font-semibold text-sky-300 mt-0.5">
                  {result?.tokens ? result.tokens.optimizedTokens.toLocaleString() : '—'}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-slate-400">Naive Equivalent</p>
                <p className="text-lg font-semibold text-slate-400 mt-0.5">
                  {result?.tokens ? result.tokens.naiveTokens.toLocaleString() : '—'}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-slate-400">Context Saved</p>
                <p className="text-lg font-semibold text-emerald-400 mt-0.5">
                  {result?.tokens ? `${result.tokens.savedPercent}%` : '—'}
                </p>
              </div>
            </div>

            {result?.tokens && (
              <div className="px-5 py-2.5 border-b border-slate-800/80 bg-slate-900/70 flex items-center justify-between gap-3 text-xs text-slate-300">
                <span className="truncate">{result.tokens.strategy}</span>
                <span className="font-mono text-emerald-400/90 shrink-0 tabular-nums">
                  {result.latencyMs}ms
                </span>
              </div>
            )}

            <div className="p-5 flex-1 flex flex-col min-h-[300px]">
              <div className="flex items-center justify-between mb-3">
                <span className="font-mono text-xs text-sky-300/80">
                  MCP Tool Response (content[0].text)
                </span>
                <button
                  type="button"
                  onClick={handleCopyOutput}
                  disabled={!result}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded border border-slate-700 bg-slate-900 text-slate-200 hover:text-white hover:border-slate-500 disabled:opacity-40 transition-all duration-150 active:scale-[0.97]"
                >
                  {copiedRes ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-400" />
                      <span className="text-emerald-400">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              {error ? (
                <p className="text-sm text-rose-400 font-mono">{error}</p>
              ) : (
                <AnimatePresence mode="wait" initial={false}>
                  <motion.pre
                    key={result ? `${result.outputText.slice(0, 48)}-${result.latencyMs}` : 'empty'}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                    className="flex-1 font-mono text-xs leading-relaxed text-slate-100 overflow-auto max-h-[360px] whitespace-pre-wrap break-all"
                  >
                    <code>{result ? result.outputText : 'Run a tool call to inspect output.'}</code>
                  </motion.pre>
                </AnimatePresence>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
