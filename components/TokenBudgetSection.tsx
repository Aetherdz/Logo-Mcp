'use client';

import { useState } from 'react';
import { motion } from 'motion/react';

interface BenchmarkRow {
  operation: string;
  mechanism: string;
  naiveTokens: number;
  optimizedTokens: number;
}

const BENCHMARKS: BenchmarkRow[] = [
  {
    operation: 'Tool schema registration',
    mechanism: '5 terse schemas vs 15+ verbose tool definitions',
    naiveTokens: 2380,
    optimizedTokens: 330,
  },
  {
    operation: 'Search 10 matching logos',
    mechanism: 'Pipe-delimited TSV rows without URL boilerplate',
    naiveTokens: 520,
    optimizedTokens: 58,
  },
  {
    operation: 'Fetch single logo (default URL)',
    mechanism: 'Canonical jsDelivr CDN URL + <img> tag only',
    naiveTokens: 1350,
    optimizedTokens: 38,
  },
  {
    operation: 'Write SVG directly to project',
    mechanism: 'Direct workspace write — 0 SVG bytes in context',
    naiveTokens: 1350,
    optimizedTokens: 18,
  },
  {
    operation: 'Resolve 10 brand logos',
    mechanism: '1 batch round-trip instead of 10 tool calls + XML',
    naiveTokens: 11200,
    optimizedTokens: 145,
  },
  {
    operation: 'Inline minified SVG (opt-in)',
    mechanism: 'Metadata strip + whitespace collapse + maxBytes cap',
    naiveTokens: 1100,
    optimizedTokens: 580,
  },
];

type SimMode = 'save' | 'url' | 'svg';

export default function TokenBudgetSection() {
  const [logoCount, setLogoCount] = useState(8);
  const [simMode, setSimMode] = useState<SimMode>('save');

  const naiveTotal = 2380 + 520 + logoCount * 1350;
  const optimizedPerLogo = simMode === 'save' ? 16 : simMode === 'url' ? 22 : 580;
  const optimizedTotal =
    330 + 58 + (simMode === 'svg' ? logoCount * optimizedPerLogo : 20 + logoCount * optimizedPerLogo);
  const savedTokens = Math.max(0, naiveTotal - optimizedTotal);
  const savedPct = Math.round((savedTokens / naiveTotal) * 100);
  const optimizedRatio = Math.max(2, Math.min(100, Math.round((optimizedTotal / naiveTotal) * 100)));

  return (
    <section id="tokens" className="scroll-mt-16 border-b border-zinc-200 bg-white">
      <div className="relative max-w-[1280px] mx-auto border-x border-zinc-200/80 px-6 sm:px-10 py-14 lg:py-20">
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

        <div className="pb-8 border-b border-zinc-200">
          <p className="text-xs font-mono font-medium text-indigo-600 mb-2">02. Token Architecture</p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-950 text-balance max-w-2xl">
            Engineered to keep raw SVG XML out of your agent&apos;s context window
          </h2>
          <p className="mt-2 text-sm text-zinc-600 max-w-2xl">
            Every design choice in{' '}
            <code className="font-mono text-xs text-indigo-700 bg-indigo-50/80 border border-indigo-200/70 px-1.5 py-0.5 rounded">
              logos-apps-mcp
            </code>{' '}
            targets the four largest sources of MCP context bloat: static tool schemas, pretty-printed JSON lists, inline XML dumps, and serial N-call loops.
          </p>
        </div>

        {/* Measured Comparison Table + Interactive Task Estimator */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 7 cols: Measured Benchmark Table */}
          <div className="lg:col-span-7 border border-zinc-200 rounded-lg overflow-hidden bg-[#FAFAFA] shadow-[0_2px_8px_rgba(9,9,11,0.03)]">
            <div className="px-5 py-3.5 border-b border-zinc-200 bg-white flex items-center justify-between text-xs">
              <span className="font-semibold text-zinc-950">Measured Token Footprint per Operation</span>
              <span className="font-mono text-zinc-500">Naive MCP vs logos-apps MCP</span>
            </div>

            <div className="divide-y divide-zinc-200">
              {BENCHMARKS.map((row, idx) => {
                const reduction = Math.round(
                  ((row.naiveTokens - row.optimizedTokens) / row.naiveTokens) * 100
                );
                const optRatio = Math.max(0.025, row.optimizedTokens / row.naiveTokens);
                return (
                  <div key={row.operation} className="px-5 py-4 bg-white hover:bg-indigo-50/25 transition-colors">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div>
                        <p className="text-sm font-medium text-zinc-950">{row.operation}</p>
                        <p className="text-xs text-zinc-500 mt-0.5">{row.mechanism}</p>
                      </div>
                      <div className="text-right font-mono text-xs tabular-nums">
                        <span className="text-zinc-400 line-through mr-2">
                          {row.naiveTokens.toLocaleString()}
                        </span>
                        <span className="text-zinc-950 font-semibold">
                          {row.optimizedTokens.toLocaleString()} tok
                        </span>
                        <span className="ml-2 text-emerald-700 font-semibold">-{reduction}%</span>
                      </div>
                    </div>

                    {/* Compositor-only proportional bar */}
                    <div className="mt-3 h-2 w-full bg-zinc-100 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ scaleX: 0 }}
                        whileInView={{ scaleX: optRatio }}
                        viewport={{ once: true, amount: 0.4 }}
                        transition={{
                          duration: 0.5,
                          delay: idx * 0.04,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        className="h-full w-full origin-left bg-gradient-to-r from-indigo-600 via-blue-500 to-emerald-500 rounded-full"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right 5 cols: Interactive Session Token Calculator */}
          <div className="lg:col-span-5 border border-zinc-200 rounded-lg bg-[#FAFAFA] p-6 shadow-[0_2px_10px_rgba(79,70,229,0.04)]">
            <h3 className="font-display text-lg font-semibold text-zinc-950">
              Interactive Context Savings Estimator
            </h3>
            <p className="text-xs text-zinc-500 mt-1">
              Estimate total prompt tokens across schema load, search, and delivery for a real frontend task.
            </p>

            <div className="mt-6">
              <div className="flex items-center justify-between text-xs mb-2">
                <label htmlFor="logo-count-range" className="font-medium text-zinc-700">
                  Logos needed in task
                </label>
                <span className="font-mono font-semibold text-indigo-700 tabular-nums">
                  {logoCount} {logoCount === 1 ? 'logo' : 'logos'}
                </span>
              </div>
              <input
                id="logo-count-range"
                type="range"
                min={1}
                max={25}
                value={logoCount}
                onChange={(e) => setLogoCount(Number(e.target.value))}
                className="w-full accent-indigo-600 cursor-pointer"
              />
              <div className="flex justify-between text-[11px] font-mono text-zinc-400 mt-1 tabular-nums">
                <span>1</span>
                <span>10</span>
                <span>25 (max batch)</span>
              </div>
            </div>

            <div className="mt-6">
              <span className="block text-xs font-medium text-zinc-700 mb-2">
                Delivery mode
              </span>
              <div className="grid grid-cols-3 gap-1 p-1 bg-zinc-200/70 rounded-md">
                {[
                  { id: 'save' as const, label: 'Disk Save' },
                  { id: 'url' as const, label: 'CDN URL' },
                  { id: 'svg' as const, label: 'Minified SVG' },
                ].map((m) => {
                  const active = simMode === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setSimMode(m.id)}
                      aria-pressed={active}
                      className={`relative py-1.5 px-2 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                        active ? 'text-indigo-700' : 'text-zinc-600 hover:text-zinc-950'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="simModeTab"
                          transition={{ type: 'spring', stiffness: 520, damping: 38 }}
                          className="absolute inset-0 bg-white rounded shadow-[0_1px_2px_rgba(9,9,11,0.08)]"
                        />
                      )}
                      <span className="relative z-10">{m.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Visual comparison bar */}
            <div className="mt-6 pt-6 border-t border-zinc-200 space-y-3.5 font-mono text-xs tabular-nums">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-zinc-500">Naive MCP server</span>
                  <span className="text-rose-700 font-medium">{naiveTotal.toLocaleString()} tokens</span>
                </div>
                <div className="h-2 w-full bg-zinc-200 rounded-full overflow-hidden">
                  <div className="h-full w-full bg-rose-400/80 rounded-full" />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-zinc-500">logos-apps MCP ({simMode})</span>
                  <span className="text-emerald-700 font-semibold">
                    {optimizedTotal.toLocaleString()} tokens
                  </span>
                </div>
                <div className="h-2 w-full bg-zinc-200 rounded-full overflow-hidden">
                  <motion.div
                    animate={{ scaleX: optimizedRatio / 100 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className="h-full w-full origin-left bg-gradient-to-r from-indigo-600 to-emerald-500 rounded-full"
                  />
                </div>
              </div>

              <div className="mt-4 p-4 rounded-lg bg-emerald-50/75 border border-emerald-200/90 flex items-baseline justify-between">
                <span className="font-sans text-sm font-semibold text-emerald-950">
                  Context saved
                </span>
                <div className="text-right">
                  <span className="text-2xl font-semibold text-emerald-700">
                    {savedPct}%
                  </span>
                  <span className="block text-[11px] text-emerald-800/80">
                    {savedTokens.toLocaleString()} fewer tokens
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 4 Architectural Principles in Clean 2x2 Swiss Hairline Grid */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 border border-zinc-200 rounded-lg divide-y md:divide-y-0 md:divide-x divide-zinc-200 overflow-hidden bg-white">
          <div className="divide-y divide-zinc-200">
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="p-6 hover:bg-indigo-50/30 transition-colors"
            >
              <p className="font-mono text-xs font-semibold text-indigo-600">01</p>
              <h3 className="mt-1.5 text-base font-semibold text-zinc-950">
                Five Focused Tools, Terse Schemas
              </h3>
              <p className="mt-1.5 text-sm text-zinc-600 leading-relaxed">
                Instead of registering 15+ overlapping endpoints with paragraph-long descriptions, all 15,019 logos are served through 5 surgical tools totaling ~330 schema tokens.
              </p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.3, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
              className="p-6 hover:bg-sky-50/35 transition-colors"
            >
              <p className="font-mono text-xs font-semibold text-sky-600">02</p>
              <h3 className="mt-1.5 text-base font-semibold text-zinc-950">
                Pipe-Delimited TSV Responses
              </h3>
              <p className="mt-1.5 text-sm text-zinc-600 leading-relaxed">
                Search results and category listings stream compact{' '}
                <code className="font-mono text-xs bg-zinc-100 px-1 rounded">slug|cat|var</code> rows rather than repeating JSON keys, braces, and boilerplate URLs on every match.
              </p>
            </motion.div>
          </div>

          <div className="divide-y divide-zinc-200">
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.3, delay: 0.04, ease: [0.16, 1, 0.3, 1] }}
              className="p-6 hover:bg-emerald-50/35 transition-colors"
            >
              <p className="font-mono text-xs font-semibold text-emerald-600">03</p>
              <h3 className="mt-1.5 text-base font-semibold text-zinc-950">
                Zero-Context Workspace Disk Saves
              </h3>
              <p className="mt-1.5 text-sm text-zinc-600 leading-relaxed">
                With <code className="font-mono text-xs bg-zinc-100 px-1 rounded">mode=&quot;save&quot;</code>, the local stdio server fetches, minifies, and writes the{' '}
                <code className="font-mono text-xs">.svg</code> straight into your project folder, returning only a 1-line confirmation.
              </p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.3, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="p-6 hover:bg-amber-50/35 transition-colors"
            >
              <p className="font-mono text-xs font-semibold text-amber-600">04</p>
              <h3 className="mt-1.5 text-base font-semibold text-zinc-950">
                SVG Minifier &amp; maxBytes Guard
              </h3>
              <p className="mt-1.5 text-sm text-zinc-600 leading-relaxed">
                When inline XML is explicitly needed, comments, Inkscape/Sodipodi namespaces, and excess path precision are stripped automatically — and oversized SVGs are safely blocked with a CDN fallback.
              </p>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
