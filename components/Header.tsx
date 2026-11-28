'use client';

import { useState } from 'react';
import { Download, Menu, X } from 'lucide-react';

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#FAFAFA]/92 backdrop-blur-md border-b border-zinc-200">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          className="font-display text-lg font-semibold tracking-tight text-zinc-950 whitespace-nowrap shrink-0"
        >
          logos-apps MCP
        </a>

        {/* Zone 2: 4 concise single-line text links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-zinc-600"
        >
          <a
            href="#setup"
            className="hover:text-zinc-950 transition-colors whitespace-nowrap shrink-0"
          >
            Setup
          </a>
          <a
            href="#tokens"
            className="hover:text-zinc-950 transition-colors whitespace-nowrap shrink-0"
          >
            Token Budget
          </a>
          <a
            href="#playground"
            className="hover:text-zinc-950 transition-colors whitespace-nowrap shrink-0"
          >
            Playground
          </a>
          <a
            href="#catalog"
            className="hover:text-zinc-950 transition-colors whitespace-nowrap shrink-0"
          >
            Catalog
          </a>
        </nav>

        {/* Zone 3: 1 primary action (+ mobile menu trigger on small screens) */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="/api/package"
            download="logos-apps-mcp-1.0.0.tar.gz"
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-zinc-950 hover:bg-indigo-600 rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Download npx</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-md border border-zinc-200 text-zinc-700 hover:bg-zinc-100 transition-colors"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-zinc-200 bg-white px-5 py-3 flex flex-col gap-1"
        >
          {[
            { href: '#setup', label: 'Setup' },
            { href: '#tokens', label: 'Token Budget' },
            { href: '#playground', label: 'Playground' },
            { href: '#catalog', label: 'Catalog' },
          ].map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="py-2.5 text-sm font-medium text-zinc-700 hover:text-zinc-950 border-b border-zinc-100 last:border-b-0"
            >
              {item.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
