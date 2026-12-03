'use client';

import { usePreferences } from '@/components/PreferencesProvider';

interface FooterProps {
  projectRepo: string | null;
  projectRepoUrl: string | null;
}

export default function Footer({ projectRepo, projectRepoUrl }: FooterProps) {
  const { t } = usePreferences();

  return (
    <footer className="bg-[var(--surface)]">
      <div className="max-w-[1280px] mx-auto border-x border-[var(--line-soft)] px-6 sm:px-10 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <p className="font-display text-sm font-semibold text-[var(--ink)]">logos MCP</p>
          <p className="text-xs text-[var(--muted2)] mt-1 max-w-lg leading-relaxed">
            {t('footer.tagline')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-[var(--muted)]">
          <a
            href="/llms.txt"
            target="_blank"
            rel="noreferrer"
            className="hover:text-[var(--ink)] transition-colors whitespace-nowrap"
          >
            llms.txt
          </a>
          <a
            href="/sitemap.xml"
            target="_blank"
            rel="noreferrer"
            className="hover:text-[var(--ink)] transition-colors whitespace-nowrap"
          >
            Sitemap
          </a>
          <a
            href="/api/mcp"
            target="_blank"
            rel="noreferrer"
            className="hover:text-[var(--ink)] transition-colors whitespace-nowrap"
          >
            HTTP Endpoint
          </a>
          <a
            href="https://www.npmjs.com/package/logos-mcp"
            target="_blank"
            rel="noreferrer"
            className="hover:text-[var(--ink)] transition-colors whitespace-nowrap"
          >
            npm
          </a>
          <a
            href="/api/package"
            download="logos-mcp-1.1.0.tar.gz"
            className="hover:text-[var(--ink)] transition-colors whitespace-nowrap"
          >
            Download npx Tarball
          </a>
          {projectRepoUrl && (
            <a
              href={projectRepoUrl}
              target="_blank"
              rel="noreferrer"
              className="hover:text-[var(--ink)] transition-colors whitespace-nowrap"
            >
              {projectRepo ?? 'GitHub Repository'}
            </a>
          )}
        </div>
      </div>
    </footer>
  );
}
