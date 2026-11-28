export interface CategoryTheme {
  key: string;
  activeBg: string;
  activeBorder: string;
  activeText: string;
  activeCountText: string;
  hoverBorder: string;
  softBg: string;
  softBorder: string;
  accentText: string;
  hex: string;
}

const DEFAULT_THEME: CategoryTheme = {
  key: 'all',
  activeBg: 'bg-zinc-950',
  activeBorder: 'border-zinc-950',
  activeText: 'text-white',
  activeCountText: 'text-zinc-300',
  hoverBorder: 'hover:border-zinc-400',
  softBg: 'bg-zinc-100/80',
  softBorder: 'border-zinc-200',
  accentText: 'text-zinc-900',
  hex: '#09090B',
};

export const CATEGORY_THEMES: Record<string, CategoryTheme> = {
  all: DEFAULT_THEME,
  ai: {
    key: 'ai',
    activeBg: 'bg-indigo-600',
    activeBorder: 'border-indigo-600',
    activeText: 'text-white',
    activeCountText: 'text-indigo-100',
    hoverBorder: 'hover:border-indigo-300',
    softBg: 'bg-indigo-50/80',
    softBorder: 'border-indigo-200/90',
    accentText: 'text-indigo-700',
    hex: '#4F46E5',
  },
  dev: {
    key: 'dev',
    activeBg: 'bg-blue-600',
    activeBorder: 'border-blue-600',
    activeText: 'text-white',
    activeCountText: 'text-blue-100',
    hoverBorder: 'hover:border-blue-300',
    softBg: 'bg-blue-50/80',
    softBorder: 'border-blue-200/90',
    accentText: 'text-blue-700',
    hex: '#2563EB',
  },
  fw: {
    key: 'fw',
    activeBg: 'bg-violet-600',
    activeBorder: 'border-violet-600',
    activeText: 'text-white',
    activeCountText: 'text-violet-100',
    hoverBorder: 'hover:border-violet-300',
    softBg: 'bg-violet-50/80',
    softBorder: 'border-violet-200/90',
    accentText: 'text-violet-700',
    hex: '#7C3AED',
  },
  cloud: {
    key: 'cloud',
    activeBg: 'bg-sky-600',
    activeBorder: 'border-sky-600',
    activeText: 'text-white',
    activeCountText: 'text-sky-100',
    hoverBorder: 'hover:border-sky-300',
    softBg: 'bg-sky-50/80',
    softBorder: 'border-sky-200/90',
    accentText: 'text-sky-700',
    hex: '#0284C7',
  },
  db: {
    key: 'db',
    activeBg: 'bg-emerald-600',
    activeBorder: 'border-emerald-600',
    activeText: 'text-white',
    activeCountText: 'text-emerald-100',
    hoverBorder: 'hover:border-emerald-300',
    softBg: 'bg-emerald-50/80',
    softBorder: 'border-emerald-200/90',
    accentText: 'text-emerald-700',
    hex: '#059669',
  },
  lang: {
    key: 'lang',
    activeBg: 'bg-amber-600',
    activeBorder: 'border-amber-600',
    activeText: 'text-white',
    activeCountText: 'text-amber-100',
    hoverBorder: 'hover:border-amber-300',
    softBg: 'bg-amber-50/80',
    softBorder: 'border-amber-200/90',
    accentText: 'text-amber-800',
    hex: '#D97706',
  },
  design: {
    key: 'design',
    activeBg: 'bg-fuchsia-600',
    activeBorder: 'border-fuchsia-600',
    activeText: 'text-white',
    activeCountText: 'text-fuchsia-100',
    hoverBorder: 'hover:border-fuchsia-300',
    softBg: 'bg-fuchsia-50/80',
    softBorder: 'border-fuchsia-200/90',
    accentText: 'text-fuchsia-700',
    hex: '#C026D3',
  },
  pay: {
    key: 'pay',
    activeBg: 'bg-teal-600',
    activeBorder: 'border-teal-600',
    activeText: 'text-white',
    activeCountText: 'text-teal-100',
    hoverBorder: 'hover:border-teal-300',
    softBg: 'bg-teal-50/80',
    softBorder: 'border-teal-200/90',
    accentText: 'text-teal-700',
    hex: '#0D9488',
  },
  prod: {
    key: 'prod',
    activeBg: 'bg-slate-800',
    activeBorder: 'border-slate-800',
    activeText: 'text-white',
    activeCountText: 'text-slate-300',
    hoverBorder: 'hover:border-slate-400',
    softBg: 'bg-slate-100/80',
    softBorder: 'border-slate-200',
    accentText: 'text-slate-700',
    hex: '#1E293B',
  },
  sec: {
    key: 'sec',
    activeBg: 'bg-rose-600',
    activeBorder: 'border-rose-600',
    activeText: 'text-white',
    activeCountText: 'text-rose-100',
    hoverBorder: 'hover:border-rose-300',
    softBg: 'bg-rose-50/80',
    softBorder: 'border-rose-200/90',
    accentText: 'text-rose-700',
    hex: '#E11D48',
  },
  social: {
    key: 'social',
    activeBg: 'bg-cyan-700',
    activeBorder: 'border-cyan-700',
    activeText: 'text-white',
    activeCountText: 'text-cyan-100',
    hoverBorder: 'hover:border-cyan-300',
    softBg: 'bg-cyan-50/80',
    softBorder: 'border-cyan-200/90',
    accentText: 'text-cyan-800',
    hex: '#0E7490',
  },
};

export function getCategoryTheme(categoryKey: string): CategoryTheme {
  return CATEGORY_THEMES[categoryKey] ?? DEFAULT_THEME;
}

export type HeroFlowMode = 'save' | 'url' | 'svg';

export interface PipelineComparison {
  mode: HeroFlowMode;
  label: string;
  callSnippet: string;
  wireSummary: string;
  optimizedTokens: number;
  naiveTokens: number;
  savedPercent: number;
  deliveryLabel: string;
}

export function computePipelineComparison(
  slug: string,
  mode: HeroFlowMode
): PipelineComparison {
  const safeSlug = slug.trim() || 'claude';
  const naiveTokens = 1350;

  if (mode === 'save') {
    const optimizedTokens = 18;
    return {
      mode,
      label: 'Disk Save',
      callSnippet: `get_logo("${safeSlug}", mode="save")`,
      wireSummary: `saved:public/logos/${safeSlug}.svg · 0 XML`,
      optimizedTokens,
      naiveTokens,
      savedPercent: Math.round(((naiveTokens - optimizedTokens) / naiveTokens) * 100),
      deliveryLabel: 'Written straight to workspace disk',
    };
  }

  if (mode === 'url') {
    const optimizedTokens = 38;
    return {
      mode,
      label: 'CDN URL',
      callSnippet: `get_logo("${safeSlug}", mode="url")`,
      wireSummary: `cdn:.../logos/${safeSlug}.svg · 0 XML`,
      optimizedTokens,
      naiveTokens,
      savedPercent: Math.round(((naiveTokens - optimizedTokens) / naiveTokens) * 100),
      deliveryLabel: 'Canonical jsDelivr CDN link returned',
    };
  }

  const optimizedTokens = 580;
  return {
    mode,
    label: 'Minified SVG',
    callSnippet: `get_logo("${safeSlug}", mode="svg")`,
    wireSummary: `<svg viewBox="..."/> · metadata stripped`,
    optimizedTokens,
    naiveTokens,
    savedPercent: Math.round(((naiveTokens - optimizedTokens) / naiveTokens) * 100),
    deliveryLabel: 'Opt-in inline SVG with maxBytes guard',
  };
}

export interface ShowcaseBrand {
  slug: string;
  label: string;
  category: string;
}

export const SHOWCASE_MARQUEE_LOGOS: ShowcaseBrand[] = [
  { slug: 'claude', label: 'Claude', category: 'ai' },
  { slug: 'openai', label: 'OpenAI', category: 'ai' },
  { slug: 'gemini', label: 'Gemini', category: 'ai' },
  { slug: 'github', label: 'GitHub', category: 'dev' },
  { slug: 'vercel', label: 'Vercel', category: 'cloud' },
  { slug: 'nextjs', label: 'Next.js', category: 'fw' },
  { slug: 'react', label: 'React', category: 'fw' },
  { slug: 'stripe', label: 'Stripe', category: 'pay' },
  { slug: 'supabase', label: 'Supabase', category: 'db' },
  { slug: 'postgresql', label: 'PostgreSQL', category: 'db' },
  { slug: 'docker', label: 'Docker', category: 'dev' },
  { slug: 'kubernetes', label: 'Kubernetes', category: 'cloud' },
  { slug: 'cloudflare', label: 'Cloudflare', category: 'cloud' },
  { slug: 'figma', label: 'Figma', category: 'design' },
  { slug: 'tailwindcss', label: 'Tailwind CSS', category: 'fw' },
  { slug: 'typescript', label: 'TypeScript', category: 'lang' },
  { slug: 'rust', label: 'Rust', category: 'lang' },
  { slug: 'linear', label: 'Linear', category: 'prod' },
  { slug: 'notion', label: 'Notion', category: 'prod' },
  { slug: 'raycast', label: 'Raycast', category: 'prod' },
  { slug: 'cursor', label: 'Cursor', category: 'dev' },
  { slug: 'bun', label: 'Bun', category: 'dev' },
  { slug: 'clerk', label: 'Clerk', category: 'sec' },
  { slug: 'sentry', label: 'Sentry', category: 'dev' },
];
