'use client';

import { useState } from 'react';
import Header from './Header';
import HeroSection, { type FeaturedSpecimen } from './HeroSection';
import AgentSetupSection from './AgentSetupSection';
import TokenBudgetSection from './TokenBudgetSection';
import McpPlayground from './McpPlayground';
import CatalogExplorer, {
  type CatalogLogoTile,
  type CategorySummaryItem,
} from './CatalogExplorer';
import LogoInspectorModal from './LogoInspectorModal';
import Footer from './Footer';

interface McpHubClientProps {
  total: number;
  icons: number;
  wordmarks: number;
  categoryCount: number;
  categories: CategorySummaryItem[];
  specimens: FeaturedSpecimen[];
  initialCatalogItems: CatalogLogoTile[];
}

export default function McpHubClient({
  total,
  icons,
  wordmarks,
  categoryCount,
  categories,
  specimens,
  initialCatalogItems,
}: McpHubClientProps) {
  const [inspectedSlug, setInspectedSlug] = useState<string | null>(null);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <HeroSection
          total={total}
          icons={icons}
          wordmarks={wordmarks}
          categoryCount={categoryCount}
          specimens={specimens}
          onInspectSlug={setInspectedSlug}
        />
        <AgentSetupSection />
        <TokenBudgetSection />
        <McpPlayground />
        <CatalogExplorer
          categories={categories}
          initialItems={initialCatalogItems}
          totalLogos={total}
          onInspectSlug={setInspectedSlug}
        />
      </main>
      <Footer />
      <LogoInspectorModal
        slug={inspectedSlug}
        onClose={() => setInspectedSlug(null)}
        onSelectSlug={setInspectedSlug}
      />
    </div>
  );
}
