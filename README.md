# Logos Apps MCP — Server, `npx` Package & Interactive Hub

A complete, token-optimized **Model Context Protocol (MCP)** ecosystem for [`ln-dev7/logos-apps`](https://github.com/ln-dev7/logos-apps), indexing all **15,019** real SVG logos across **20** categories (**13,073** icons and **1,946** wordmarks).

This repository delivers three production components in one place:

1. **Zero-Dependency `npx` MCP Server (`mcp-server/`)** — Standalone stdio + Streamable HTTP MCP server (`logos-apps-mcp`) ready for `claude mcp add`, OpenCode `opencode.json`, Cursor, and npm publishing.
2. **Hosted Streamable HTTP MCP Endpoint (`/api/mcp`)** — Live JSON-RPC 2.0 MCP `2025-03-26` server running directly inside Next.js so agents can connect over HTTP with zero local install.
3. **Interactive MCP Documentation, Playground & 15,019-Logo Explorer (`app/`)** — Test live MCP tool calls with real-time token-savings metrics, generate agent configs, browse all 15,019 logos, and download the complete `.tar.gz` `npx` package.

---

## Dataset Breakdown (`ln-dev7/logos-apps`)

Generated directly from the upstream `ln-dev7/logos-apps` repository into a compact **191.6 KB** pre-indexed catalog (`data/catalog.json`):

| Metric | Exact Value |
| :--- | ---: |
| Total SVG Logos | **15,019** |
| Icon Variants (`brand.svg`) | **13,073** |
| Wordmark Variants (`brand-wordmark.svg`) | **1,946** |
| Categories | **20** |
| Pre-Indexed Catalog Size | **191.6 KB** (~52 KB gzipped) |
| Runtime Dependencies (`mcp-server`) | **0** (Pure Node.js `>=18` ESM) |

<details>
<summary>View all 20 verified categories and exact logo counts</summary>

| Key | Category Name | Count |
| :--- | :--- | ---: |
| `corp` | Companies & Services | 5,641 |
| `prod` | Productivity & Collaboration | 2,943 |
| `pay` | Payments, Fintech & Crypto | 2,428 |
| `dev` | Dev Tools, CI/CD & Testing | 978 |
| `cloud` | Cloud, Hosting & Infrastructure | 559 |
| `fw` | Frameworks & UI Libraries | 498 |
| `db` | Databases & Data | 276 |
| `flags` | Flags & Nations | 248 |
| `sec` | Security & Identity | 199 |
| `mkt` | Analytics, Marketing & CRM | 162 |
| `lang` | Languages & Runtimes | 161 |
| `social` | Social & Communication | 152 |
| `ai` | AI & Machine Learning | 144 |
| `os` | OS, Platforms & Browsers | 137 |
| `media` | Media & Entertainment | 127 |
| `shop` | E-commerce & CMS | 102 |
| `design` | Design & Creative | 88 |
| `web` | Web Standards & Protocols | 70 |
| `sport` | Sport & Competitions | 65 |
| `other` | Others | 41 |

</details>

---

## Token-Efficiency Architecture

Traditional MCP servers for icon/logo repositories drain agent token budgets by registering dozens of verbose tool schemas and returning raw multi-kilobyte SVG XML or indented JSON arrays. `logos-apps-mcp` enforces **five strict token-budgeting rules**:

1. **Minimal 5-Tool Surface (`~330` tokens total)**: Terse JSON schemas and concise descriptions cut static per-turn prompt overhead by **~86%** compared to verbose multi-tool servers.
2. **Pipe-Delimited TSV Outputs**: `search_logos`, `list_categories`, `browse_category`, and `get_logos_batch` emit compact TSV/CSV lines instead of nested pretty-printed JSON objects (**~88% fewer output tokens**).
3. **URL-First Default (`mode="url"`)**: `get_logo` defaults to returning only the canonical jsDelivr CDN URL and `<img>` tag (`~35` tokens) instead of dumping raw SVG XML into context.
4. **Zero-Context Direct Disk Write (`mode="save"`)**: In local stdio mode (Claude Code / OpenCode), `get_logo(mode="save")` and `get_logos_batch(mode="save")` fetch, minify, and write `.svg` files straight to your project workspace — keeping **100% of raw SVG XML out of the LLM context window**.
5. **Deterministic SVG Minifier + `maxBytes` Safety Guard**: When inline XML is explicitly needed (`mode="svg"`), XML prologs, comments, Inkscape/Sodipodi/RDF metadata, and redundant whitespace/precision are stripped automatically, and SVGs exceeding `maxBytes` (default `8192`) are blocked with a fallback CDN link.

---

## Agent Integration

### Claude Code (CLI)

```bash
# Local stdio via npx (supports direct workspace file saving)
claude mcp add logos-apps -- npx -y logos-apps-mcp

# User-global installation across all projects
claude mcp add --scope user logos-apps -- npx -y logos-apps-mcp

# Remote Streamable HTTP (connect directly to the hosted Next.js endpoint)
claude mcp add --transport http logos-apps https://YOUR-APP-URL/api/mcp
```

### OpenCode (`opencode.json`)

```json
{
  "$schema": "https://opencode.ai/config.json",
  "mcp": {
    "logos-apps": {
      "type": "local",
      "command": ["npx", "-y", "logos-apps-mcp"],
      "enabled": true
    }
  }
}
```

Remote HTTP configuration for OpenCode:

```json
{
  "$schema": "https://opencode.ai/config.json",
  "mcp": {
    "logos-apps": {
      "type": "remote",
      "url": "https://YOUR-APP-URL/api/mcp",
      "enabled": true
    }
  }
}
```

### Cursor / Windsurf / Claude Desktop

```json
{
  "mcpServers": {
    "logos-apps": {
      "command": "npx",
      "args": ["-y", "logos-apps-mcp"]
    }
  }
}
```

---

## MCP Protocol Capabilities (`2025-03-26`)

| Capability | Identifier | Purpose |
| :--- | :--- | :--- |
| Tool | `search_logos` | Ranked search across 15,019 logos (compact TSV, `limit <= 30`) |
| Tool | `list_categories` | All 20 categories with exact counts in one TSV block |
| Tool | `browse_category` | Paginated category listing (1-line comma-packed slugs) |
| Tool | `get_logo` | Fetch by slug in `url` (default), `save`, `component`, or `svg` mode |
| Tool | `get_logos_batch` | Resolve or save up to 25 slugs in a single round-trip |
| Resource | `logos://categories` | Plain-text TSV index of categories |
| Resource | `logos://stats` | JSON totals for the indexed repository |
| Prompt | `brand_logo_integration` | Reusable prompt template guiding agents to batch-fetch with minimal tokens |

---

## Project Architecture

```text
├── app/
│   ├── api/
│   │   ├── mcp/route.ts           # Live Streamable HTTP JSON-RPC 2.0 MCP server
│   │   ├── logos/route.ts         # Search, filter & paginate all 15,019 logos
│   │   ├── logo/[slug]/route.ts   # Allowlisted SVG proxy, minifier & byte/token stats
│   │   └── package/route.ts       # Streams downloadable logos-apps-mcp-1.0.0.tar.gz
│   ├── layout.tsx                 # Typography (Bricolage Grotesque, Plus Jakarta Sans, JetBrains Mono)
│   └── page.tsx                   # World-class MCP hub, playground & catalog explorer
├── components/                    # Modular interactive UI components
├── data/catalog.json              # Compact 191.6 KB index of all 15,019 logos
├── lib/
│   ├── catalog.ts                 # Ranked in-memory search engine & O(1) slug index
│   ├── svg-optimizer.ts           # Deterministic SVG minifier & token estimator
│   ├── svg-fetcher.ts             # Allowlisted SVG loader with LRU cache
│   ├── mcp-protocol.ts            # Shared MCP 2025-03-26 JSON-RPC 2.0 core
│   ├── tarball.ts                 # Zero-dependency POSIX .tar.gz builder
│   └── mcp-core.test.ts           # Unit test suite (node:test)
└── mcp-server/                    # Standalone, publishable zero-dependency npx package
    ├── package.json               # bin: logos-apps-mcp
    ├── bin/logos-apps-mcp.mjs     # CLI entrypoint (stdio + --http + --print-config)
    ├── src/engine.mjs             # Standalone MCP engine + disk cache + safe workspace writer
    ├── data/catalog.json          # Bundled 15,019-logo catalog index
    ├── test/stdio.test.mjs        # End-to-end stdio JSON-RPC integration test
    └── README.md                  # Package documentation for npm
```

---

## Development & Verification

```bash
# Install web app dependencies
npm install

# Run web app locally on http://localhost:3000
npm run dev

# Run core unit tests
npx --yes tsx --test lib/mcp-core.test.ts

# Run end-to-end stdio MCP server tests
node --test mcp-server/test/stdio.test.mjs

# Publish the standalone npx package to npm
cd mcp-server && npm publish --access public
```

---

## Security & Attribution

- All logo slugs are strictly validated against an allowlist regex and verified against the 15,019-logo catalog index before any cache read or upstream GitHub request.
- Local disk writes (`mode="save"`) are strictly confined to the active workspace directory with `.svg` extension enforcement.
- Browser previews render SVGs safely through `<img>` isolation with `Content-Security-Policy: default-src 'none'; sandbox` headers.
- Upstream logo repository: [`ln-dev7/logos-apps`](https://github.com/ln-dev7/logos-apps). Code is MIT-licensed; all brand logos remain the trademarks and property of their respective owners.
