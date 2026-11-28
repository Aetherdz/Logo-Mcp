'use client';

import { useState } from 'react';
import { ArrowRight, Check, Copy, Terminal } from 'lucide-react';
import { motion } from 'motion/react';

export interface FeaturedSpecimen {
  slug: string;
  category: string;
  categoryName: string;
}

interface HeroSectionProps {
  total: number;
  icons: number;
  wordmarks: number;
  categoryCount: number;
  specimens: FeaturedSpecimen[];
  onInspectSlug: (slug: string) => void;
}

type QuickTab = 'claude' | 'opencode' | 'npx';

const QUICK_COMMANDS: Record<QuickTab, { label: string; command: string; hint: string }> = {
  claude: {
    label: 'Claude Code',
    command: 'claude mcp add logos-apps -- npx -y logos-apps-mcp',
    hint: 'Registers local stdio MCP server with direct workspace SVG writes',
  },
  opencode: {
    label: 'OpenCode',
    command: 'npx -y logos-apps-mcp --print-config',
    hint: 'Outputs ready-to-paste opencode.json MCP block',
  },
  npx: {
    label: 'npx CLI',
    command: 'npx -y logos-apps-mcp',
    hint: 'Zero dependencies · 191.6 KB local index · <40ms startup',
  },
};

export default function HeroSection({
  total,
  icons,
  wordmarks,
  categoryCount,
  specimens,
  onInspectSlug,
}: HeroSectionProps) {
  const [quickTab, setQuickTab] = useState<QuickTab>('claude');
  const [copied, setCopied] = useState(false);
  const [activeSpecimen, setActiveSpecimen] = useState<FeaturedSpecimen>(
    specimens[0] ?? { slug: 'claude', category: 'ai', categoryName: 'AI & Machine Learning' }
  );

  const currentCmd = QUICK_COMMANDS[quickTab];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(currentCmd.command);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section id="top" className="border-b border-zinc-200 bg-[#FAFAFA]">
      <div className="max-w-[1280px] mx-auto border-x border-zinc-200/80">
        {/* Asymmetric 12-column Swiss Hero Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Left 7 columns: Editorial Proposition + Instant Install */}
          <div className="lg:col-span-7 px-6 sm:px-10 py-12 lg:py-16 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-zinc-200">
            <div>
              <p className="text-xs font-medium text-zinc-500 tracking-wide mb-5 flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="whitespace-nowrap">ln-dev7/logos-apps</span>
                <span aria-hidden="true">·</span>
                <span className="whitespace-nowrap">Model Context Protocol 2025-03-26</span>
                <span aria-hidden="true">·</span>
                <span className="whitespace-nowrap">MIT License</span>
              </p>

              <motion.h1
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="font-display text-[clamp(2.25rem,4.1vw,3.5rem)] leading-[1.06] font-semibold tracking-tight text-zinc-950 text-balance max-w-2xl"
              >
                15,019 SVG logos for AI agents, without burning your context.
              </motion.h1>

              <p className="mt-5 text-[15px] sm:text-base leading-relaxed text-zinc-600 max-w-xl">
                A zero-dependency <code className="font-mono text-[13px] text-zinc-900 bg-zinc-100 px-1.5 py-0.5 rounded">npx</code> MCP server built for Claude Code and OpenCode. Searches locally in under 2ms, returns pipe-delimited TSV instead of bloated JSON, and writes minified SVGs straight to disk so raw XML never touches your prompt window.
              </p>

              {/* Quick Command Bar */}
              <div className="mt-8 bg-white border border-zinc-200 rounded-lg overflow-hidden">
                <div className="flex items-center justify-between border-b border-zinc-200 px-3 py-2 bg-zinc-50/70">
                  <div className="flex items-center gap-1" role="tablist" aria-label="Quick install target">
                    {(['claude', 'opencode', 'npx'] as QuickTab[]).map((key) => (
                      <button
                        key={key}
                        type="button"
                        role="tab"
                        aria-selected={quickTab === key}
                        onClick={() => {
                          setQuickTab(key);
                          setCopied(false);
                        }}
                        className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                          quickTab === key
                            ? 'bg-zinc-950 text-white'
                            : 'text-zinc-600 hover:text-zinc-950 hover:bg-zinc-200/60'
                        }`}
                      >
                        {QUICK_COMMANDS[key].label}
                      </button>
                    ))}
                  </div>
                  <span className="hidden sm:inline text-xs font-mono text-zinc-500">
                    stdio · 0 deps
                  </span>
                </div>

                <div className="px-4 py-3.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0 flex-1 overflow-x-auto">
                    <Terminal className="w-4 h-4 text-zinc-400 shrink-0" aria-hidden="true" />
                    <code className="font-mono text-xs sm:text-[13px] text-zinc-900 whitespace-nowrap">
                      {currentCmd.command}
                    </code>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopy}
                    aria-label={`Copy ${currentCmd.label} install command`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-zinc-200 bg-white text-zinc-700 hover:text-zinc-950 hover:border-zinc-300 transition-colors whitespace-nowrap shrink-0"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                        <span className="text-emerald-700">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
                <div className="px-4 py-2 border-t border-zinc-100 bg-zinc-50/40 text-xs text-zinc-500">
                  {currentCmd.hint}
                </div>
              </div>
            </div>

            {/* Action Row */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#playground"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
              >
                <span>Test Live MCP Console</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
              <a
                href="#setup"
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-zinc-700 hover:text-zinc-950 border border-zinc-200 bg-white hover:border-zinc-300 rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                <span>Claude Code &amp; OpenCode Guide</span>
              </a>
            </div>
          </div>

          {/* Right 5 columns: Tactile 5x5 Real Logo Specimen Matrix */}
          <div className="lg:col-span-5 bg-white flex flex-col justify-between">
            <div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between text-xs text-zinc-500">
              <span className="font-medium text-zinc-900">Live Specimen Matrix</span>
              <span className="font-mono tabular-nums">Click any mark to inspect</span>
            </div>

            <div className="grid grid-cols-5 divide-x divide-y divide-zinc-200/80 border-b border-zinc-200 flex-1">
              {specimens.slice(0, 25).map((item) => {
                const isSelected = activeSpecimen.slug === item.slug;
                return (
                  <button
                    key={item.slug}
                    type="button"
                    onMouseEnter={() => setActiveSpecimen(item)}
                    onFocus={() => setActiveSpecimen(item)}
                    onClick={() => onInspectSlug(item.slug)}
                    aria-label={`Inspect ${item.slug} SVG logo`}
                    className={`group relative aspect-square flex items-center justify-center p-4 transition-colors focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-indigo-600 ${
                      isSelected ? 'bg-indigo-50/60' : 'bg-white hover:bg-zinc-50'
                    }`}
                  >
                    <img
                      src={`/sample-logos/${item.slug}.svg`}
                      alt={item.slug}
                      width={34}
                      height={34}
                      referrerPolicy="no-referrer"
                      className="w-8 h-8 object-contain transition-transform duration-150 group-hover:scale-110"
                    />
                  </button>
                );
              })}
            </div>

            {/* Active Specimen Readout Bar */}
            <div className="px-6 py-4 bg-zinc-50/70 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-sm font-medium text-zinc-950">
                  <span className="font-mono truncate">{activeSpecimen.slug}.svg</span>
                  <span className="text-zinc-300" aria-hidden="true">/</span>
                  <span className="text-xs text-zinc-500 truncate">{activeSpecimen.categoryName}</span>
                </div>
                <p className="text-xs font-mono text-zinc-500 mt-0.5 tabular-nums">
                  get_logo(mode=&quot;url&quot;) · ~34 tokens · 0 XML dumped
                </p>
              </div>
              <button
                type="button"
                onClick={() => onInspectSlug(activeSpecimen.slug)}
                className="px-3 py-1.5 text-xs font-medium text-indigo-700 hover:text-indigo-900 bg-white border border-zinc-200 hover:border-indigo-300 rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                Inspect
              </button>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Quantitative Proof Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 border-t border-zinc-200 divide-y lg:divide-y-0 divide-x divide-zinc-200 bg-white">
          <div className="px-6 sm:px-8 py-6">
            <p className="font-mono text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-950 tabular-nums">
              {total.toLocaleString()}
            </p>
            <p className="mt-1 text-xs text-zinc-500">
              Indexed SVG logos · {icons.toLocaleString()} icons, {wordmarks.toLocaleString()} wordmarks
            </p>
          </div>
          <div className="px-6 sm:px-8 py-6">
            <p className="font-mono text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-950 tabular-nums">
              {categoryCount}
            </p>
            <p className="mt-1 text-xs text-zinc-500">
              Verified categories in a 191.6 KB local index
            </p>
          </div>
          <div className="px-6 sm:px-8 py-6">
            <p className="font-mono text-2xl sm:text-3xl font-semibold tracking-tight text-indigo-600 tabular-nums">
              94%
            </p>
            <p className="mt-1 text-xs text-zinc-500">
              Average token reduction vs naive SVG MCP servers
            </p>
          </div>
          <div className="px-6 sm:px-8 py-6">
            <p className="font-mono text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-950 tabular-nums">
              0 deps
            </p>
            <p className="mt-1 text-xs text-zinc-500">
              Pure Node.js ESM · &lt;40ms cold start via npx
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
