'use client';

import { motion } from 'motion/react';
import { getCategoryTheme } from '@/lib/category-theme';
import type { CategorySummaryItem } from './CatalogExplorer';

interface CategoryFilterBarProps {
  categories: CategorySummaryItem[];
  totalLogos: number;
  selectedCategory: string;
  onSelectCategory: (categoryKey: string) => void;
}

const FEATURED_CATEGORY_LABELS: Array<{ key: string; label: string }> = [
  { key: 'ai', label: 'AI & ML' },
  { key: 'dev', label: 'Dev Tools' },
  { key: 'fw', label: 'Frameworks' },
  { key: 'cloud', label: 'Cloud' },
  { key: 'db', label: 'Databases' },
  { key: 'lang', label: 'Languages' },
  { key: 'design', label: 'Design' },
  { key: 'pay', label: 'Payments' },
  { key: 'prod', label: 'Productivity' },
  { key: 'sec', label: 'Security' },
  { key: 'social', label: 'Social' },
];

export default function CategoryFilterBar({
  categories,
  totalLogos,
  selectedCategory,
  onSelectCategory,
}: CategoryFilterBarProps) {
  const countByKey = new Map(categories.map((c) => [c.key, c.count]));

  const pills = [
    { key: 'all', label: 'All Logos', count: totalLogos },
    ...FEATURED_CATEGORY_LABELS.map((item) => ({
      key: item.key,
      label: item.label,
      count: countByKey.get(item.key) ?? 0,
    })).filter((item) => item.count > 0),
  ];

  const activeTheme = getCategoryTheme(selectedCategory);

  const handleToggle = (key: string) => {
    if (key !== 'all' && selectedCategory === key) {
      onSelectCategory('all');
      return;
    }
    onSelectCategory(key);
  };

  return (
    <div
      className="border-b border-[var(--line)] bg-[var(--canvas)]"
      aria-label="Category filter bar"
      data-testid="category-filter-bar"
    >
      <div className="max-w-[1280px] mx-auto border-x border-[var(--line-soft)] px-6 sm:px-10 py-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3.5">
          <p className="text-xs font-semibold text-[var(--ink-soft)]">
            Browse by Category
          </p>
          <p className={`font-mono text-[11px] tabular-nums ${selectedCategory === 'all' ? 'text-[var(--muted2)]' : `${activeTheme.accentText} font-medium`}`}>
            {selectedCategory === 'all'
              ? `All 20 categories · ${totalLogos.toLocaleString()} logos`
              : `Filtered: ${
                  pills.find((p) => p.key === selectedCategory)?.label ?? selectedCategory
                } · ${(countByKey.get(selectedCategory) ?? 0).toLocaleString()} logos`}
          </p>
        </div>

        <div
          role="group"
          aria-label="Filter logos by category"
          className="flex flex-wrap items-center gap-2"
        >
          {pills.map((pill) => {
            const active = selectedCategory === pill.key;
            const theme = getCategoryTheme(pill.key);
            return (
              <button
                key={pill.key}
                type="button"
                onClick={() => handleToggle(pill.key)}
                aria-pressed={active}
                className={`relative inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-full border transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
                  active
                    ? `${theme.activeBorder} ${theme.activeText} shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_2px_6px_rgba(9,9,11,0.14)]`
                    : `border-[var(--line)] bg-[var(--surface)] text-[var(--ink-soft)] ${theme.hoverBorder} hover:text-[var(--ink)] shadow-[0_1px_2px_rgba(9,9,11,0.03)]`
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="activeCategoryPill"
                    transition={{ type: 'spring', stiffness: 520, damping: 38 }}
                    className={`absolute inset-0 ${theme.activeBg} rounded-full`}
                  />
                )}
                <span className="relative z-10">{pill.label}</span>
                <span
                  className={`relative z-10 font-mono text-[11px] tabular-nums ${
                    active ? theme.activeCountText : 'text-zinc-400'
                  }`}
                >
                  {pill.count.toLocaleString()}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
