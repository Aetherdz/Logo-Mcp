export default function Footer() {
  return (
    <footer className="bg-[#FAFAFA]">
      <div className="max-w-[1280px] mx-auto border-x border-zinc-200/80 px-6 sm:px-10 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <p className="font-display text-sm font-semibold text-zinc-950">logos-apps MCP</p>
          <p className="text-xs text-zinc-500 mt-1 max-w-lg leading-relaxed">
            Built for the{' '}
            <a
              href="https://github.com/ln-dev7/logos-apps"
              target="_blank"
              rel="noreferrer"
              className="text-zinc-700 underline underline-offset-2 hover:text-zinc-950"
            >
              ln-dev7/logos-apps
            </a>{' '}
            collection. MCP server code is MIT-licensed; individual brand logos remain trademarks of their respective owners.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-zinc-600">
          <a
            href="/api/mcp"
            target="_blank"
            rel="noreferrer"
            className="hover:text-zinc-950 transition-colors whitespace-nowrap"
          >
            HTTP Endpoint
          </a>
          <a
            href="/api/package"
            download="logos-apps-mcp-1.0.0.tar.gz"
            className="hover:text-zinc-950 transition-colors whitespace-nowrap"
          >
            Download npx Tarball
          </a>
          <a
            href="https://github.com/ln-dev7/logos-apps"
            target="_blank"
            rel="noreferrer"
            className="hover:text-zinc-950 transition-colors whitespace-nowrap"
          >
            Upstream Repository
          </a>
        </div>
      </div>
    </footer>
  );
}
