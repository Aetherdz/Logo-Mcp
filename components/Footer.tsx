interface FooterProps {
  projectRepo: string | null;
  projectRepoUrl: string | null;
}

export default function Footer({ projectRepo, projectRepoUrl }: FooterProps) {
  return (
    <footer className="bg-white">
      <div className="max-w-[1280px] mx-auto border-x border-zinc-200/80 px-6 sm:px-10 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <p className="font-display text-sm font-semibold text-zinc-950">logos MCP</p>
          <p className="text-xs text-zinc-500 mt-1 max-w-lg leading-relaxed">
            Zero-dependency, token-optimized MCP server indexing 15,019 SVG logos. Released under the MIT license; individual brand logos remain trademarks of their respective owners.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-zinc-600">
          <a
            href="/llms.txt"
            target="_blank"
            rel="noreferrer"
            className="hover:text-zinc-950 transition-colors whitespace-nowrap"
          >
            llms.txt
          </a>
          <a
            href="/sitemap.xml"
            target="_blank"
            rel="noreferrer"
            className="hover:text-zinc-950 transition-colors whitespace-nowrap"
          >
            Sitemap
          </a>
          <a
            href="/api/mcp"
            target="_blank"
            rel="noreferrer"
            className="hover:text-zinc-950 transition-colors whitespace-nowrap"
          >
            HTTP Endpoint
          </a>
          <a
            href="https://www.npmjs.com/package/logos-mcp"
            target="_blank"
            rel="noreferrer"
            className="hover:text-zinc-950 transition-colors whitespace-nowrap"
          >
            npm
          </a>
          <a
            href="/api/package"
            download="logos-mcp-1.1.0.tar.gz"
            className="hover:text-zinc-950 transition-colors whitespace-nowrap"
          >
            Download npx Tarball
          </a>
          {projectRepoUrl && (
            <a
              href={projectRepoUrl}
              target="_blank"
              rel="noreferrer"
              className="hover:text-zinc-950 transition-colors whitespace-nowrap"
            >
              {projectRepo ?? 'GitHub Repository'}
            </a>
          )}
        </div>
      </div>
    </footer>
  );
}
