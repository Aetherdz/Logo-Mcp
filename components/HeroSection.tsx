'use client';

import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Check,
  Copy,
  ExternalLink,
  Pause,
  Play,
  Search,
  Terminal,
} from 'lucide-react';
import { AnimatePresence, motion, type Variants } from 'motion/react';
import {
  SHOWCASE_MARQUEE_LOGOS,
  computePipelineComparison,
  getCategoryTheme,
  type HeroFlowMode,
} from '@/lib/category-theme';

const heroStackVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.065,
      delayChildren: 0.03,
    },
  },
};

const heroItemVariants: Variants = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.38,
      ease: [0.16, 1, 0.3, 1],
    },
  },
};

const specimenMatrixVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.018,
      delayChildren: 0.08,
    },
  },
};

const specimenTileVariants: Variants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.28,
      ease: [0.16, 1, 0.3, 1],
    },
  },
};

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
  projectRepo?: string | null;
  onInspectSlug: (slug: string) => void;
  onOpenQuickSearch: () => void;
  isPaused?: boolean;
}

type QuickTab = 'claude' | 'opencode' | 'npx';

const QUICK_COMMANDS: Record<
  QuickTab,
  { label: string; command: string; prefix: string; target: string; args: string; hint: string }
> = {
  claude: {
    label: 'Claude Code',
    command: 'claude mcp add logos-apps -- npx -y logos-apps-mcp',
    prefix: 'claude mcp add',
    target: 'logos-apps',
    args: '-- npx -y logos-apps-mcp',
    hint: 'Registers local stdio MCP server with direct workspace SVG writes',
  },
  opencode: {
    label: 'OpenCode',
    command: 'npx -y logos-apps-mcp --print-config',
    prefix: 'npx -y',
    target: 'logos-apps-mcp',
    args: '--print-config',
    hint: 'Outputs ready-to-paste opencode.json MCP configuration block',
  },
  npx: {
    label: 'npx CLI',
    command: 'npx -y logos-apps-mcp',
    prefix: 'npx -y',
    target: 'logos-apps-mcp',
    args: '',
    hint: 'Zero runtime dependencies · 191.6 KB local index · <40ms startup',
  },
};

const FLOW_MODES: Array<{ id: HeroFlowMode; label: string }> = [
  { id: 'save', label: 'Disk Save' },
  { id: 'url', label: 'CDN URL' },
  { id: 'svg', label: 'Minified SVG' },
];

export default function HeroSection({
  total,
  icons,
  wordmarks,
  categoryCount,
  specimens,
  projectRepo,
  onInspectSlug,
  onOpenQuickSearch,
  isPaused = false,
}: HeroSectionProps) {
  const matrixSpecimens = specimens.slice(0, 20);
  const [quickTab, setQuickTab] = useState<QuickTab>('claude');
  const [flowMode, setFlowMode] = useState<HeroFlowMode>('save');
  const [copied, setCopied] = useState(false);
  const [copiedCdn, setCopiedCdn] = useState(false);
  const [autoCycle, setAutoCycle] = useState(true);
  const [isMatrixHovered, setIsMatrixHovered] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const activeSpecimen: FeaturedSpecimen =
    matrixSpecimens[activeIndex] ??
    matrixSpecimens[0] ?? {
      slug: 'claude',
      category: 'ai',
      categoryName: 'AI & Machine Learning',
    };

  // Gentle auto-cycle through featured specimens when idle so the opening pipeline visibly demonstrates live MCP flow
  useEffect(() => {
    if (!autoCycle || isMatrixHovered || isPaused || matrixSpecimens.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % matrixSpecimens.length);
    }, 3400);
    return () => clearInterval(timer);
  }, [autoCycle, isMatrixHovered, isPaused, matrixSpecimens.length]);

  const currentCmd = QUICK_COMMANDS[quickTab];
  const activeTheme = getCategoryTheme(activeSpecimen.category);
  const pipeline = computePipelineComparison(activeSpecimen.slug, flowMode);
  const activeCdnUrl = `https://cdn.jsdelivr.net/gh/ln-dev7/logos-apps@master/logos/${activeSpecimen.slug}.svg`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(currentCmd.command);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleCopySpecimenCdn = async () => {
    try {
      await navigator.clipboard.writeText(activeCdnUrl);
      setCopiedCdn(true);
      setTimeout(() => setCopiedCdn(false), 1600);
    } catch {
      setCopiedCdn(false);
    }
  };

  return (
    <section id="top" className="border-b border-zinc-200 bg-[#FAFAFA] overflow-x-clip">
      <div className="relative max-w-[1280px] mx-auto border-x border-zinc-200/80">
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

        {/* Asymmetric 12-column Swiss Hero Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Left 7 columns: Luminous Atmospheric Proposition + Instant Install */}
          <motion.div
            variants={heroStackVariants}
            initial="hidden"
            animate="visible"
            className="lg:col-span-7 relative px-6 sm:px-10 py-10 lg:py-12 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-zinc-200 architectural-dot-grid hero-luminous-mesh"
          >
            <div className="relative">
              <motion.p
                variants={heroItemVariants}
                className="text-xs font-medium text-zinc-600 tracking-wide mb-5 flex flex-wrap items-center gap-x-2 gap-y-1"
              >
                <span className="whitespace-nowrap font-mono font-semibold text-indigo-700">
                  {projectRepo ?? 'logos-apps-mcp'}
                </span>
                <span aria-hidden="true" className="text-zinc-300">·</span>
                <span className="whitespace-nowrap">Model Context Protocol 2025-03-26</span>
                <span aria-hidden="true" className="text-zinc-300">·</span>
                <span className="whitespace-nowrap text-emerald-700 font-medium">94% fewer tokens</span>
              </motion.p>

              <motion.h1
                variants={heroItemVariants}
                className="font-display text-[clamp(2.25rem,4.1vw,3.65rem)] leading-[1.04] font-semibold tracking-tight text-zinc-950 text-balance max-w-2xl"
              >
                15,019 SVG logos for AI agents,{' '}
                <span className="bg-gradient-to-r from-indigo-700 via-blue-600 to-emerald-600 bg-clip-text text-transparent">
                  without burning your context.
                </span>
              </motion.h1>

              <motion.p
                variants={heroItemVariants}
                className="mt-5 text-[15px] sm:text-base leading-relaxed text-zinc-600 max-w-xl"
              >
                A zero-dependency{' '}
                <code className="font-mono text-[13px] text-indigo-700 bg-indigo-50/80 border border-indigo-200/80 px-1.5 py-0.5 rounded">
                  npx
                </code>{' '}
                MCP server built for Claude Code and OpenCode. Searches locally in under 2ms, returns pipe-delimited TSV instead of bloated JSON, and writes minified SVGs straight to disk so raw XML never touches your prompt window.
              </motion.p>

              {/* Tactile Quick Command Bar */}
              <motion.div
                variants={heroItemVariants}
                className="mt-8 bg-white/95 backdrop-blur-xs border border-zinc-200/90 hover:border-indigo-300/80 rounded-lg overflow-hidden shadow-[0_2px_10px_rgba(79,70,229,0.06)] transition-colors duration-200"
              >
                <div className="flex items-center justify-between border-b border-zinc-200 px-3 py-2 bg-zinc-50/90">
                  <div
                    className="relative flex items-center gap-1"
                    role="tablist"
                    aria-label="Quick install target"
                  >
                    {(['claude', 'opencode', 'npx'] as QuickTab[]).map((key) => {
                      const active = quickTab === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => {
                            setQuickTab(key);
                            setCopied(false);
                          }}
                          className={`relative px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                            active ? 'text-white' : 'text-zinc-600 hover:text-zinc-950'
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="heroQuickTab"
                              transition={{ type: 'spring', stiffness: 520, damping: 38 }}
                              className="absolute inset-0 bg-indigo-600 rounded-md shadow-[inset_0_1px_0_rgba(255,255,255,0.22)]"
                            />
                          )}
                          <span className="relative z-10">{QUICK_COMMANDS[key].label}</span>
                        </button>
                      );
                    })}
                  </div>
                  <span className="hidden sm:inline text-xs font-mono text-zinc-500">
                    stdio · 0 deps · &lt;40ms
                  </span>
                </div>

                <div className="px-4 py-3.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0 flex-1 overflow-x-auto">
                    <Terminal className="w-4 h-4 text-indigo-600 shrink-0" aria-hidden="true" />
                    <code className="font-mono text-xs sm:text-[13px] whitespace-nowrap">
                      <span className="text-indigo-700 font-medium">{currentCmd.prefix}</span>{' '}
                      <span className="text-emerald-700 font-semibold">{currentCmd.target}</span>
                      {currentCmd.args ? (
                        <span className="text-zinc-700"> {currentCmd.args}</span>
                      ) : null}
                    </code>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopy}
                    aria-label={`Copy ${currentCmd.label} install command`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-zinc-200 bg-white text-zinc-700 hover:text-zinc-950 hover:border-indigo-400 shadow-[0_1px_2px_rgba(9,9,11,0.04),inset_0_-1px_0_rgba(9,9,11,0.04)] transition-all duration-150 active:scale-[0.97] whitespace-nowrap shrink-0"
                  >
                    <AnimatePresence mode="wait" initial={false}>
                      {copied ? (
                        <motion.span
                          key="copied"
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.9 }}
                          transition={{ duration: 0.12 }}
                          className="inline-flex items-center gap-1.5 text-emerald-700"
                        >
                          <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                          <span>Copied</span>
                        </motion.span>
                      ) : (
                        <motion.span
                          key="copy"
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.9 }}
                          transition={{ duration: 0.12 }}
                          className="inline-flex items-center gap-1.5"
                        >
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Copy</span>
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </button>
                </div>
                <div className="px-4 py-2 border-t border-zinc-100 bg-zinc-50/60 text-xs text-zinc-500">
                  {currentCmd.hint}
                </div>
              </motion.div>
            </div>

            {/* Tactile Action Row */}
            <motion.div
              variants={heroItemVariants}
              className="relative mt-8 flex flex-wrap items-center gap-3"
            >
              <a
                href="#playground"
                className="group inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 rounded-md shadow-[inset_0_1px_0_0_rgba(255,255,255,0.28),0_2px_8px_0_rgba(79,70,229,0.32)] transition-all duration-150 active:scale-[0.985] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
              >
                <span>Test Live MCP Console</span>
                <ArrowRight
                  className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </a>
              <a
                href="#setup"
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-zinc-800 hover:text-zinc-950 border border-zinc-200 bg-white hover:border-indigo-300 rounded-md shadow-[0_1px_2px_rgba(9,9,11,0.04),inset_0_-1px_0_rgba(9,9,11,0.04)] transition-all duration-150 active:scale-[0.985] whitespace-nowrap shrink-0"
              >
                <span>Claude Code &amp; OpenCode Guide</span>
              </a>
              <button
                type="button"
                onClick={onOpenQuickSearch}
                aria-label="Open quick logo search palette"
                className="inline-flex items-center gap-2 px-3.5 py-2.5 text-sm font-medium text-zinc-700 hover:text-indigo-700 border border-zinc-200 bg-white/90 hover:bg-indigo-50/50 hover:border-indigo-300 rounded-md shadow-[0_1px_2px_rgba(9,9,11,0.04)] transition-all duration-150 active:scale-[0.985] whitespace-nowrap shrink-0"
              >
                <Search className="w-3.5 h-3.5 text-indigo-600" aria-hidden="true" />
                <span>Quick Find</span>
                <kbd className="font-mono text-[11px] text-zinc-500 bg-zinc-100 border border-zinc-200 px-1.5 py-0.5 rounded leading-none">
                  ⌘K
                </kbd>
              </button>
            </motion.div>
          </motion.div>

          {/* Right 5 columns: Live MCP Token Pipeline Visualizer + Interactive 5x4 Specimen Matrix */}
          <div className="lg:col-span-5 bg-white flex flex-col justify-between">
            {/* Top Bar: Pipeline Title + Mode Selector + Auto-cycle Control */}
            <div className="px-5 py-3.5 border-b border-zinc-200 flex flex-wrap items-center justify-between gap-2 bg-zinc-50/70">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-zinc-950">Live MCP Pipeline</span>
                <button
                  type="button"
                  onClick={() => setAutoCycle((v) => !v)}
                  aria-label={autoCycle ? 'Pause live logo showcase' : 'Play live logo showcase'}
                  aria-pressed={autoCycle}
                  className="inline-flex items-center justify-center w-6 h-6 rounded border border-zinc-200 bg-white text-zinc-600 hover:text-indigo-700 hover:border-indigo-300 transition-colors"
                >
                  {autoCycle ? (
                    <Pause className="w-3 h-3" aria-hidden="true" />
                  ) : (
                    <Play className="w-3 h-3" aria-hidden="true" />
                  )}
                </button>
              </div>

              <div
                className="inline-flex items-center gap-0.5 p-0.5 bg-zinc-200/75 rounded-md"
                role="group"
                aria-label="Preview MCP delivery mode"
              >
                {FLOW_MODES.map((m) => {
                  const active = flowMode === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setFlowMode(m.id)}
                      aria-pressed={active}
                      className={`relative px-2 py-1 text-[11px] font-medium rounded transition-colors whitespace-nowrap ${
                        active ? 'text-zinc-950' : 'text-zinc-600 hover:text-zinc-950'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="heroFlowMode"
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

            {/* Dramatic Dark-Canvas Animated MCP Flow Visual */}
            <div
              className="px-5 py-4 bg-[#0B1120] text-zinc-100 border-b border-zinc-200"
              data-testid="hero-pipeline-visualizer"
            >
              <div className="flex items-center justify-between gap-3">
                {/* Stage 1: Agent Tool Invocation (lockstep transition) */}
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-[10px] text-sky-300 tracking-wide">
                    1 · Agent Tool Call
                  </p>
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={`${activeSpecimen.slug}-${flowMode}`}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <p className="font-mono text-xs text-white font-medium mt-1 truncate">
                        {pipeline.callSnippet}
                      </p>
                      <p className="font-mono text-[11px] text-emerald-400 mt-1 truncate">
                        {pipeline.wireSummary}
                      </p>
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* Stage 2: Animated Data Packet Track */}
                <div className="hidden sm:flex flex-col items-center w-24 shrink-0" aria-hidden="true">
                  <span className="font-mono text-[10px] font-semibold text-emerald-400 tabular-nums mb-1">
                    -{pipeline.savedPercent}% tok
                  </span>
                  <div className="relative w-full h-[3px] rounded-full bg-slate-800 overflow-hidden">
                    <div className="pipeline-beam absolute inset-y-0 left-0 w-10 rounded-full bg-gradient-to-r from-indigo-400 via-sky-400 to-emerald-400" />
                  </div>
                  <span className="font-mono text-[10px] text-slate-400 tabular-nums mt-1">
                    {pipeline.optimizedTokens} vs {pipeline.naiveTokens.toLocaleString()}
                  </span>
                </div>

                {/* Stage 3: Instant SVG Asset Output Spotlight */}
                <button
                  type="button"
                  onClick={() => onInspectSlug(activeSpecimen.slug)}
                  aria-label={`Open full inspector for ${activeSpecimen.slug}`}
                  className="group relative w-14 h-14 rounded-lg bg-white p-2.5 flex items-center justify-center shrink-0 shadow-[0_0_0_1px_rgba(255,255,255,0.12),0_4px_14px_rgba(79,70,229,0.28)] hover:scale-105 transition-transform duration-150"
                >
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.img
                      key={activeSpecimen.slug}
                      src={`/sample-logos/${activeSpecimen.slug}.svg`}
                      alt={activeSpecimen.slug}
                      width={34}
                      height={34}
                      referrerPolicy="no-referrer"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.85 }}
                      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                      className="w-8 h-8 object-contain"
                    />
                  </AnimatePresence>
                </button>
              </div>

              {/* Compact Token Meter Comparison inside the Visualizer */}
              <div className="mt-3.5 pt-3 border-t border-slate-800/90 flex items-center justify-between gap-3 text-[11px] font-mono tabular-nums">
                <span className="text-slate-400 truncate">{pipeline.deliveryLabel}</span>
                <span className="text-emerald-400 font-semibold shrink-0">
                  {pipeline.optimizedTokens} tok · -{pipeline.savedPercent}%
                </span>
              </div>
            </div>

            {/* Interactive 5x4 Real Specimen Matrix with Staggered Entrance */}
            <motion.div
              variants={specimenMatrixVariants}
              initial="hidden"
              animate="visible"
              className="grid grid-cols-5 divide-x divide-y divide-zinc-200/80 border-b border-zinc-200 flex-1"
              onMouseEnter={() => setIsMatrixHovered(true)}
              onMouseLeave={() => setIsMatrixHovered(false)}
            >
              {matrixSpecimens.map((item, idx) => {
                const isSelected = activeSpecimen.slug === item.slug;
                const itemTheme = getCategoryTheme(item.category);
                return (
                  <motion.button
                    key={item.slug}
                    type="button"
                    variants={specimenTileVariants}
                    onMouseEnter={() => {
                      setActiveIndex(idx);
                      setCopiedCdn(false);
                    }}
                    onFocus={() => {
                      setActiveIndex(idx);
                      setCopiedCdn(false);
                    }}
                    onClick={() => onInspectSlug(item.slug)}
                    aria-label={`Inspect ${item.slug} SVG logo`}
                    className={`group relative aspect-square flex items-center justify-center p-3.5 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-indigo-600 ${
                      isSelected ? itemTheme.softBg : 'bg-white hover:bg-zinc-50'
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="heroSpecimenHighlight"
                        transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                        className="pointer-events-none absolute inset-0 ring-2 ring-inset ring-indigo-500/75"
                      />
                    )}
                    <span
                      aria-hidden="true"
                      className={`absolute top-1.5 left-2 font-mono text-[10px] tabular-nums transition-opacity duration-150 ${
                        isSelected
                          ? `${itemTheme.accentText} opacity-100 font-semibold`
                          : 'text-zinc-300 opacity-0 group-hover:opacity-100'
                      }`}
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <img
                      src={`/sample-logos/${item.slug}.svg`}
                      alt={item.slug}
                      width={32}
                      height={32}
                      referrerPolicy="no-referrer"
                      className={`w-7 h-7 sm:w-8 sm:h-8 object-contain transition-transform duration-150 ${
                        isSelected ? 'scale-110' : 'group-hover:scale-110'
                      }`}
                    />
                  </motion.button>
                );
              })}
            </motion.div>

            {/* Active Specimen Readout Bar */}
            <div className="px-5 py-3.5 bg-zinc-50/80 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-sm font-medium text-zinc-950">
                  <span className="font-mono truncate">{activeSpecimen.slug}.svg</span>
                  <span className="text-zinc-300" aria-hidden="true">/</span>
                  <span className={`text-xs font-medium truncate ${activeTheme.accentText}`}>
                    {activeSpecimen.categoryName}
                  </span>
                </div>
                <p className="text-xs font-mono text-zinc-500 mt-0.5 tabular-nums truncate">
                  Click any mark to inspect SVG &amp; MCP snippet
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={handleCopySpecimenCdn}
                  aria-label={`Copy CDN URL for ${activeSpecimen.slug}`}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-zinc-700 hover:text-zinc-950 bg-white border border-zinc-200 hover:border-indigo-400 rounded-md shadow-[0_1px_2px_rgba(9,9,11,0.04)] transition-all duration-150 active:scale-[0.97] whitespace-nowrap"
                >
                  {copiedCdn ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-600" aria-hidden="true" />
                      <span className="text-emerald-700">CDN</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" aria-hidden="true" />
                      <span>CDN</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => onInspectSlug(activeSpecimen.slug)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-md shadow-[0_1px_2px_rgba(79,70,229,0.28)] transition-all duration-150 active:scale-[0.97] whitespace-nowrap"
                >
                  <span>Inspect</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Color-Accented Quantitative Proof Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 border-t border-zinc-200 divide-y lg:divide-y-0 divide-x divide-zinc-200 bg-white">
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="relative px-6 sm:px-8 py-6 hover:bg-indigo-50/35 transition-colors"
          >
            <div className="w-8 h-[3px] rounded-full bg-indigo-600 mb-3" aria-hidden="true" />
            <p className="font-mono text-2xl sm:text-3xl font-semibold tracking-tight text-indigo-700 tabular-nums">
              {total.toLocaleString()}
            </p>
            <p className="mt-1 text-xs text-zinc-600">
              Indexed SVG logos · {icons.toLocaleString()} icons, {wordmarks.toLocaleString()} wordmarks
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.3, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
            className="relative px-6 sm:px-8 py-6 hover:bg-sky-50/40 transition-colors"
          >
            <div className="w-8 h-[3px] rounded-full bg-sky-600 mb-3" aria-hidden="true" />
            <p className="font-mono text-2xl sm:text-3xl font-semibold tracking-tight text-sky-700 tabular-nums">
              {categoryCount}
            </p>
            <p className="mt-1 text-xs text-zinc-600">
              Verified categories in a 191.6 KB local index
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.3, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="relative px-6 sm:px-8 py-6 hover:bg-emerald-50/40 transition-colors"
          >
            <div className="w-8 h-[3px] rounded-full bg-emerald-600 mb-3" aria-hidden="true" />
            <p className="font-mono text-2xl sm:text-3xl font-semibold tracking-tight text-emerald-700 tabular-nums">
              94%
            </p>
            <p className="mt-1 text-xs text-zinc-600">
              Average token reduction vs naive SVG MCP servers
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.3, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            className="relative px-6 sm:px-8 py-6 hover:bg-amber-50/40 transition-colors"
          >
            <div className="w-8 h-[3px] rounded-full bg-amber-500 mb-3" aria-hidden="true" />
            <p className="font-mono text-2xl sm:text-3xl font-semibold tracking-tight text-amber-700 tabular-nums">
              0 deps
            </p>
            <p className="mt-1 text-xs text-zinc-600">
              Pure Node.js ESM · &lt;40ms cold start via npx
            </p>
          </motion.div>
        </div>

        {/* Continuous Hardware-Accelerated Real Brand Logo Ribbon (Marquee) */}
        <div
          className="marquee-container border-t border-zinc-200 bg-[#FAFAFA] py-3.5 overflow-hidden marquee-edge-mask"
          aria-label="Featured indexed brand marks"
        >
          <div className="marquee-track items-center gap-3">
            {[...SHOWCASE_MARQUEE_LOGOS, ...SHOWCASE_MARQUEE_LOGOS].map((brand, idx) => (
              <button
                key={`${brand.slug}-${idx}`}
                type="button"
                onClick={() => onInspectSlug(brand.slug)}
                aria-label={`Inspect ${brand.label} SVG logo`}
                className="group inline-flex items-center gap-2 px-3 py-1.5 rounded-md bg-white border border-zinc-200/90 hover:border-indigo-300 hover:shadow-[0_2px_6px_rgba(79,70,229,0.08)] transition-all duration-150 shrink-0"
              >
                <img
                  src={`/sample-logos/${brand.slug}.svg`}
                  alt={brand.label}
                  width={18}
                  height={18}
                  referrerPolicy="no-referrer"
                  className="w-4 h-4 object-contain transition-transform duration-150 group-hover:scale-110"
                />
                <span className="font-mono text-xs text-zinc-700 group-hover:text-zinc-950 whitespace-nowrap">
                  {brand.label}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
