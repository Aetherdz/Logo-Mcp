'use client';

import { useEffect, useState } from 'react';
import { Check, Copy, Download, ExternalLink, X } from 'lucide-react';
import { beginLoadingTask } from '@/lib/loading-progress';

interface LogoDetail {
  slug: string;
  category: string;
  categoryName: string;
  variant: 'icon' | 'wordmark';
  cdnUrl: string;
  rawUrl: string;
  variants: Array<{ slug: string; variant: string; cdnUrl: string }>;
  metrics: {
    originalBytes: number;
    minifiedBytes: number;
    savedBytes: number;
    savedPercent: number;
    originalTokens: number;
    minifiedTokens: number;
    urlModeTokens: number;
  };
  snippets: {
    html: string;
    react: string;
    mcpUrl: string;
    mcpSave: string;
  };
  minifiedSvg: string;
}

interface LogoInspectorModalProps {
  slug: string | null;
  onClose: () => void;
  onSelectSlug: (slug: string) => void;
}

type SnippetTab = 'mcpSave' | 'mcpUrl' | 'react' | 'html' | 'svg';

export default function LogoInspectorModal({
  slug,
  onClose,
  onSelectSlug,
}: LogoInspectorModalProps) {
  const [fetchedDetail, setFetchedDetail] = useState<LogoDetail | null>(null);
  const [errorState, setErrorState] = useState<{ slug: string; message: string } | null>(null);
  const [darkPreview, setDarkPreview] = useState(false);
  const [snippetTab, setSnippetTab] = useState<SnippetTab>('mcpSave');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    let active = true;
    const finishLoading = beginLoadingTask();
    fetch(`/api/logo/${encodeURIComponent(slug)}?format=json`)
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load logo metadata');
        return res.json();
      })
      .then((data) => {
        if (active) {
          setFetchedDetail(data);
          setErrorState(null);
        }
      })
      .catch(() => {
        if (active) {
          setErrorState({
            slug,
            message: 'Could not load SVG details for this logo.',
          });
        }
      })
      .finally(() => {
        finishLoading();
      });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      active = false;
      finishLoading();
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [slug, onClose]);

  const detail = slug && fetchedDetail?.slug === slug ? fetchedDetail : null;
  const error = slug && errorState?.slug === slug ? errorState.message : null;
  const loading = Boolean(slug && !detail && !error);

  if (!slug) return null;

  const copyValue = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      setCopiedKey(null);
    }
  };

  const activeSnippet = detail
    ? snippetTab === 'svg'
      ? detail.minifiedSvg
      : detail.snippets[snippetTab]
    : '';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[var(--inverse)]/50 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="inspector-title"
        className="w-full max-w-2xl bg-[var(--surface)] border border-[var(--line)] rounded-xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
      >
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-[var(--line)] flex items-center justify-between gap-4">
          <div className="min-w-0">
            <h3
              id="inspector-title"
              className="font-mono text-base font-semibold text-[var(--ink)] truncate"
            >
              {slug}.svg
            </h3>
            <p className="text-xs text-[var(--muted2)] mt-0.5">
              {detail ? `${detail.categoryName} · ${detail.variant}` : 'Loading logo metadata…'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close logo inspector"
            className="inline-flex items-center justify-center w-9 h-9 rounded-md border border-[var(--line)] text-[var(--muted)] hover:text-[var(--ink)] hover:bg-[var(--subtle2)] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {loading ? (
            <div className="py-12 text-center text-sm text-[var(--muted2)]">
              Fetching SVG &amp; calculating token metrics…
            </div>
          ) : error ? (
            <div className="py-8 text-center text-sm text-rose-600">{error}</div>
          ) : detail ? (
            <>
              {/* Preview + Metrics Split */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-stretch">
                <div className="sm:col-span-5 flex flex-col border border-[var(--line)] rounded-lg overflow-hidden">
                  <div
                    className={`flex-1 min-h-[150px] flex items-center justify-center p-6 transition-colors ${
                      darkPreview ? 'bg-zinc-950' : 'bg-[var(--canvas)]'
                    }`}
                  >
                    <img
                      src={`/api/logo/${encodeURIComponent(detail.slug)}`}
                      alt={detail.slug}
                      width={72}
                      height={72}
                      referrerPolicy="no-referrer"
                      className="max-w-[96px] max-h-[72px] object-contain"
                    />
                  </div>
                  <div className="px-3 py-2 border-t border-[var(--line)] bg-[var(--surface)] flex items-center justify-between text-xs">
                    <span className="text-[var(--muted2)]">Surface</span>
                    <div className="inline-flex gap-1">
                      <button
                        type="button"
                        onClick={() => setDarkPreview(false)}
                        className={`px-2 py-0.5 rounded text-xs ${
                          !darkPreview ? 'bg-[var(--inverse)] text-white' : 'text-[var(--muted)] hover:bg-[var(--subtle2)]'
                        }`}
                      >
                        Light
                      </button>
                      <button
                        type="button"
                        onClick={() => setDarkPreview(true)}
                        className={`px-2 py-0.5 rounded text-xs ${
                          darkPreview ? 'bg-[var(--inverse)] text-white' : 'text-[var(--muted)] hover:bg-[var(--subtle2)]'
                        }`}
                      >
                        Dark
                      </button>
                    </div>
                  </div>
                </div>

                {/* Token & Byte Comparison */}
                <div className="sm:col-span-7 border border-[var(--line)] rounded-lg p-4 bg-[var(--canvas)] flex flex-col justify-between">
                  <div>
                    <p className="text-xs font-semibold text-[var(--ink)] mb-3">
                      Measured Size &amp; Token Budget
                    </p>
                    <dl className="space-y-2.5 text-xs font-mono tabular-nums">
                      <div className="flex justify-between">
                        <dt className="text-[var(--muted2)]">Raw SVG XML</dt>
                        <dd className="text-[var(--ink-soft)]">
                          {detail.metrics.originalBytes.toLocaleString()} B · ~{detail.metrics.originalTokens.toLocaleString()} tok
                        </dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-[var(--muted2)]">Minified SVG</dt>
                        <dd className="text-[var(--ink)] font-medium">
                          {detail.metrics.minifiedBytes.toLocaleString()} B (-{detail.metrics.savedPercent}%) · ~{detail.metrics.minifiedTokens.toLocaleString()} tok
                        </dd>
                      </div>
                      <div className="flex justify-between pt-2 border-t border-[var(--line)]">
                        <dt className="text-[var(--ink)] font-sans font-medium">MCP URL mode</dt>
                        <dd className="text-indigo-600 font-semibold">
                          ~{detail.metrics.urlModeTokens} tokens
                        </dd>
                      </div>
                    </dl>
                  </div>

                  {detail.variants.length > 1 && (
                    <div className="mt-4 pt-3 border-t border-[var(--line)]">
                      <p className="text-[11px] text-[var(--muted2)] mb-1.5">Available variants</p>
                      <div className="flex flex-wrap gap-1.5">
                        {detail.variants.map((v) => (
                          <button
                            key={v.slug}
                            type="button"
                            onClick={() => onSelectSlug(v.slug)}
                            className={`px-2.5 py-1 text-xs font-mono rounded border transition-colors ${
                              v.slug === detail.slug
                                ? 'bg-[var(--inverse)] text-white border-zinc-950'
                                : 'bg-[var(--surface)] text-[var(--ink-soft)] border-[var(--line)] hover:border-zinc-400'
                            }`}
                          >
                            {v.slug}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Snippet Switcher */}
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                  <div className="inline-flex flex-wrap gap-1 p-1 bg-[var(--subtle2)] rounded-md border border-[var(--line-soft)]">
                    {[
                      { id: 'mcpSave' as const, label: 'MCP Save' },
                      { id: 'mcpUrl' as const, label: 'MCP URL' },
                      { id: 'react' as const, label: 'React TSX' },
                      { id: 'html' as const, label: 'HTML' },
                      { id: 'svg' as const, label: 'Minified SVG' },
                    ].map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setSnippetTab(t.id)}
                        className={`px-2.5 py-1 text-xs font-medium rounded transition-colors ${
                          snippetTab === t.id
                            ? 'bg-[var(--surface)] text-[var(--ink)] shadow-xs'
                            : 'text-[var(--muted)] hover:text-[var(--ink)]'
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => copyValue('snippet', activeSnippet)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-[var(--line)] text-[var(--ink-soft)] hover:text-[var(--ink)] hover:border-[var(--line-strong)] transition-colors"
                  >
                    {copiedKey === 'snippet' ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="text-emerald-700">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy snippet</span>
                      </>
                    )}
                  </button>
                </div>

                <pre className="p-4 rounded-md bg-[var(--inverse)] text-zinc-100 font-mono text-xs overflow-auto max-h-48 leading-relaxed whitespace-pre-wrap break-all">
                  <code>{activeSnippet}</code>
                </pre>
              </div>

              {/* Footer Actions */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[var(--line)]">
                <button
                  type="button"
                  onClick={() => copyValue('cdn', detail.cdnUrl)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md border border-[var(--line)] text-[var(--ink-soft)] hover:text-[var(--ink)] hover:border-[var(--line-strong)] transition-colors"
                >
                  {copiedKey === 'cdn' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span className="text-emerald-700">CDN URL Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy jsDelivr CDN URL</span>
                    </>
                  )}
                </button>

                <div className="flex items-center gap-2.5">
                  <a
                    href={detail.rawUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md border border-[var(--line)] text-[var(--ink-soft)] hover:text-[var(--ink)] transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Raw SVG</span>
                  </a>
                  <a
                    href={`/api/logo/${encodeURIComponent(detail.slug)}?minify=1`}
                    download={`${detail.slug}.svg`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-md bg-[var(--inverse)] hover:bg-indigo-600 text-white transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Download Minified .svg</span>
                  </a>
                </div>
              </div>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}
