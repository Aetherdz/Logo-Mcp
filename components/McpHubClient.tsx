'use client';

import { useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { beginLoadingTask } from '@/lib/loading-progress';
import TopProgressBar from './TopProgressBar';
import Header from './Header';
import HeroSection, { type FeaturedSpecimen } from './HeroSection';
import AgentSetupSection from './AgentSetupSection';
import TokenBudgetSection from './TokenBudgetSection';
import McpPlayground from './McpPlayground';
import CategoryFilterBar from './CategoryFilterBar';
import CatalogExplorer, {
  type CatalogLogoTile,
  type CategorySummaryItem,
} from './CatalogExplorer';
import GeoFaqSection from './GeoFaqSection';
import LogoInspectorModal from './LogoInspectorModal';
import LogoQuickSearchModal from './LogoQuickSearchModal';
import Footer from './Footer';

const STAR_POLL_INTERVAL_MS = 5 * 60 * 1000; // 5 minutes

interface McpHubClientProps {
  total: number;
  icons: number;
  wordmarks: number;
  categoryCount: number;
  categories: CategorySummaryItem[];
  specimens: FeaturedSpecimen[];
  initialCatalogItems: CatalogLogoTile[];
  initialStars: number | null;
  projectRepo: string | null;
  projectRepoUrl: string | null;
}

export default function McpHubClient({
  total,
  icons,
  wordmarks,
  categoryCount,
  categories,
  specimens,
  initialCatalogItems,
  initialStars,
  projectRepo,
  projectRepoUrl,
}: McpHubClientProps) {
  const [inspectedSlug, setInspectedSlug] = useState<string | null>(null);
  const [quickSearchOpen, setQuickSearchOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [stars, setStars] = useState<number | null>(initialStars);

  // Global Cmd/Ctrl+K shortcut to open Quick Logo Search Command Palette
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setQuickSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Client-side 5-minute polling for the configured project repository stargazers_count
  useEffect(() => {
    if (!projectRepo) return;

    let active = true;
    let activeController: AbortController | null = null;

    const fetchLatestStars = async () => {
      activeController?.abort();
      const controller = new AbortController();
      activeController = controller;
      const finishLoading = beginLoadingTask();

      try {
        const res = await fetch('/api/github-stars', {
          cache: 'no-store',
          signal: controller.signal,
        });
        if (!res.ok) return;
        const data = (await res.json()) as {
          stargazers_count?: unknown;
          stars?: unknown;
        };
        const nextCount =
          typeof data.stargazers_count === 'number' && Number.isFinite(data.stargazers_count)
            ? data.stargazers_count
            : typeof data.stars === 'number' && Number.isFinite(data.stars)
              ? data.stars
              : null;

        if (active && nextCount !== null) {
          setStars(nextCount);
        }
      } catch {
        // Keep last known stargazers_count on transient network failure or abort
      } finally {
        finishLoading();
      }
    };

    if (initialStars === null) {
      fetchLatestStars();
    }

    const intervalId = setInterval(fetchLatestStars, STAR_POLL_INTERVAL_MS);

    return () => {
      active = false;
      clearInterval(intervalId);
      activeController?.abort();
    };
  }, [initialStars, projectRepo]);

  return (
    <MotionConfig reducedMotion="user">
      <TopProgressBar />
      <div className="min-h-screen flex flex-col">
        <Header stars={stars} projectRepo={projectRepo} projectRepoUrl={projectRepoUrl} />
        <main className="flex-1">
          <HeroSection
            total={total}
            icons={icons}
            wordmarks={wordmarks}
            categoryCount={categoryCount}
            specimens={specimens}
            projectRepo={projectRepo}
            onInspectSlug={setInspectedSlug}
            onOpenQuickSearch={() => setQuickSearchOpen(true)}
            isPaused={quickSearchOpen || inspectedSlug !== null}
          />
          <AgentSetupSection projectRepoUrl={projectRepoUrl} />
          <TokenBudgetSection />
          <McpPlayground />
          <CategoryFilterBar
            categories={categories}
            totalLogos={total}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
          />
          <CatalogExplorer
            categories={categories}
            initialItems={initialCatalogItems}
            totalLogos={total}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            onInspectSlug={setInspectedSlug}
            onOpenQuickSearch={() => setQuickSearchOpen(true)}
          />
          <GeoFaqSection />
        </main>
        <Footer projectRepo={projectRepo} projectRepoUrl={projectRepoUrl} />
        <LogoQuickSearchModal
          open={quickSearchOpen}
          onClose={() => setQuickSearchOpen(false)}
          onSelectSlug={setInspectedSlug}
        />
        <LogoInspectorModal
          slug={inspectedSlug}
          onClose={() => setInspectedSlug(null)}
          onSelectSlug={setInspectedSlug}
        />
      </div>
    </MotionConfig>
  );
}
