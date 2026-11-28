<div align="center">

<p>
  <img src="public/sample-logos/claude.svg" alt="Claude" width="28" height="28" />&nbsp;&nbsp;
  <img src="public/sample-logos/anthropic.svg" alt="Anthropic" width="28" height="28" />&nbsp;&nbsp;
  <img src="public/sample-logos/openai.svg" alt="OpenAI" width="28" height="28" />&nbsp;&nbsp;
  <img src="public/sample-logos/gemini.svg" alt="Gemini" width="28" height="28" />&nbsp;&nbsp;
  <img src="public/sample-logos/github.svg" alt="GitHub" width="28" height="28" />&nbsp;&nbsp;
  <img src="public/sample-logos/vercel.svg" alt="Vercel" width="28" height="28" />&nbsp;&nbsp;
  <img src="public/sample-logos/nextjs.svg" alt="Next.js" width="28" height="28" />&nbsp;&nbsp;
  <img src="public/sample-logos/react.svg" alt="React" width="28" height="28" />&nbsp;&nbsp;
  <img src="public/sample-logos/typescript.svg" alt="TypeScript" width="28" height="28" />&nbsp;&nbsp;
  <img src="public/sample-logos/docker.svg" alt="Docker" width="28" height="28" />&nbsp;&nbsp;
  <img src="public/sample-logos/stripe.svg" alt="Stripe" width="28" height="28" />&nbsp;&nbsp;
  <img src="public/sample-logos/figma.svg" alt="Figma" width="28" height="28" />
</p>

<h1>Logos Apps MCP</h1>

<p>
  <strong>15,019 clean SVG logos for AI agents — without burning your context window.</strong><br />
  A zero-dependency <code>npx</code> Model Context Protocol (MCP) server, live Streamable HTTP endpoint, and interactive catalog hub.
</p>

<p>
  <img src="https://img.shields.io/badge/SVG_Logos-15%2C019-111111?style=flat-square" alt="15,019 SVG Logos" />
  <img src="https://img.shields.io/badge/Categories-20-111111?style=flat-square" alt="20 Categories" />
  <img src="https://img.shields.io/badge/MCP-2025--03--26-4F46E5?style=flat-square" alt="MCP 2025-03-26" />
  <img src="https://img.shields.io/badge/Token_Savings-~94%25-16A34A?style=flat-square" alt="94% Token Savings" />
  <img src="https://img.shields.io/badge/Runtime_Deps-0-0F172A?style=flat-square" alt="Zero Runtime Dependencies" />
  <img src="https://img.shields.io/badge/Node-%3E%3D18.0.0-339933?style=flat-square&logo=node.js&logoColor=white" alt="Node >= 18" />
  <img src="https://img.shields.io/badge/License-MIT-blue?style=flat-square" alt="MIT License" />
</p>

<p>
  <a href="#quick-installation--download-commands">Installation</a> ·
  <a href="#token-efficiency-architecture">Token Architecture</a> ·
  <a href="#mcp-tools-resources--prompts">MCP Tools</a> ·
  <a href="#interactive-15019-logo-catalog">15,019-Logo Catalog</a> ·
  <a href="#http-api-reference">HTTP API</a> ·
  <a href="#local-development--publishing">Development</a>
</p>

<br />

<img src="docs/images/hero-overview.png" alt="Logos Apps MCP Hero & Live Specimen Matrix" width="100%" />

</div>

---

## Overview

**Logos Apps MCP** packages **15,019** real SVG brand and app logos across **20** categories (**13,073** icons and **1,946** wordmarks) into a production-ready, token-optimized MCP ecosystem for **Claude Code**, **OpenCode**, **Cursor**, **Windsurf**, and autonomous coding agents.

Everything ships in three cleanly separated parts inside this repository:

| Component | Path | Highlights |
| :--- | :--- | :--- |
| **Standalone `npx` MCP Server** | [`mcp-server/`](mcp-server/) | Zero external dependencies (`Node >= 18` ESM), `<40ms` cold start, bundled `191.6 KB` local catalog, `<2ms` offline search, local stdio + `--http` Streamable HTTP transport, direct workspace `.svg` writes (`mode="save"`), and `~/.cache/logos-apps-mcp` caching. |
| **Hosted Streamable HTTP MCP Endpoint** | [`app/api/mcp/route.ts`](app/api/mcp/route.ts) | Live JSON-RPC 2.0 MCP `2025-03-26` server running directly in Next.js so remote agents can connect over HTTP without installing anything locally. |
| **Interactive MCP Hub & 15,019-Logo Explorer** | [`app/`](app/) & [`components/`](components/) | One-click config generator, interactive token-savings estimator, live JSON-RPC 2.0 MCP playground with real token telemetry, full 15,019-logo search/inspector, and instant `.tar.gz` package downloads. |

---

## Quick Installation & Download Commands

<p align="center">
  <img src="docs/images/agent-setup.png" alt="Agent Setup for Claude Code, OpenCode, Cursor, and Downloadable npx Package" width="100%" />
</p>

### 1. Claude Code (CLI)

Register locally via `npx` (**recommended** — unlocks zero-context workspace file writes via `mode="save"`):

```bash
# Project-scoped installation (current repository)
claude mcp add logos-apps -- npx -y logos-apps-mcp

# Global user-scoped installation (available across all projects)
claude mcp add --scope user logos-apps -- npx -y logos-apps-mcp
```

Or connect directly to a hosted Streamable HTTP deployment with zero local install:

```bash
# Remote Streamable HTTP transport
claude mcp add --transport http logos-apps https://YOUR-HOST/api/mcp
```

Verify or remove the registration anytime:

```bash
# Inspect registered MCP servers
claude mcp list

# Remove server
claude mcp remove logos-apps
```

### 2. OpenCode (`opencode.json`)

Add to your project or global `opencode.json` for local `npx` stdio execution:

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

Or connect OpenCode over remote Streamable HTTP:

```json
{
  "$schema": "https://opencode.ai/config.json",
  "mcp": {
    "logos-apps": {
      "type": "remote",
      "url": "https://YOUR-HOST/api/mcp",
      "enabled": true
    }
  }
}
```

### 3. Cursor, Windsurf & Claude Desktop (`.mcp.json`)

Add to `.cursor/mcp.json`, Windsurf MCP settings, or `claude_desktop_config.json`:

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

### 4. Direct `npx` CLI & Global npm Installation

```bash
# Run stdio MCP server directly (default transport)
npx -y logos-apps-mcp

# Start a local Streamable HTTP MCP server on port 3333
npx -y logos-apps-mcp --http 3333

# Print ready-to-paste Claude Code, OpenCode, and Cursor configs
npx -y logos-apps-mcp --print-config

# CLI help and version
npx -y logos-apps-mcp --help
npx -y logos-apps-mcp --version

# Optional: install globally once for offline-first execution
npm install -g logos-apps-mcp
logos-apps-mcp --version
```

### 5. Download & Install the Standalone `.tar.gz` Package (Self-Hosted / Offline)

The web application dynamically packages the entire zero-dependency `mcp-server/` bundle into a standard POSIX `.tar.gz` archive at `GET /api/package`:

```bash
# Download the standalone npx tarball directly from your hosted instance
curl -fSL https://YOUR-HOST/api/package -o logos-apps-mcp-1.0.0.tar.gz

# Install globally straight from the downloaded tarball
npm install -g ./logos-apps-mcp-1.0.0.tar.gz

# Or register the locally installed binary in Claude Code
claude mcp add logos-apps -- logos-apps-mcp

# Inspect archive file list & byte sizes before downloading
curl -s https://YOUR-HOST/api/package?manifest=1
```

Or run straight from a local clone of this repository without publishing to npm first:

```bash
# Run directly from the cloned repo in Claude Code
claude mcp add logos-apps -- node /absolute/path/to/repo/mcp-server/bin/logos-apps-mcp.mjs
```

---

## Token-Efficiency Architecture

<p align="center">
  <img src="docs/images/token-architecture.png" alt="Token Architecture Benchmarks and Interactive Context Savings Estimator" width="100%" />
</p>

Naive SVG MCP servers rapidly exhaust coding-agent context windows by registering 15+ verbose tool schemas, returning indented JSON lists with repeated URLs, dumping raw multi-kilobyte `<svg>` XML into tool responses, and forcing N sequential tool round-trips for multi-brand UIs.

`logos-apps-mcp` eliminates all four sources of token waste:

```text
Agent Query ("claude", "stripe", "github")
   │
   ▼  1. Local 191.6 KB index (<2ms, 0 network calls)
   ├── search_logos / browse_category ──► Pipe-delimited TSV (slug|cat|var)     [~58 tok]
   │
   ▼  2. Verified slug resolution
   ├── mode="url"  (default) ───────────► Canonical jsDelivr CDN URL + <img>    [~38 tok]
   ├── mode="save" (stdio local) ───────► Fetch + Minify + Write to Workspace   [~18 tok · 0 XML in LLM]
   ├── mode="component" ────────────────► Lightweight React/TSX <img /> snippet [~45 tok]
   └── mode="svg"  (opt-in) ────────────► Deterministic Minifier + maxBytes cap [guarded]
```

### Measured Token Footprint Comparison

| Operation | Naive SVG MCP Server | `logos-apps-mcp` | Token Reduction |
| :--- | ---: | ---: | ---: |
| Tool schema registration (`tools/list`) | ~2,380 tokens | **~330 tokens** | **-86%** |
| Search 10 matching logos (`search_logos`) | ~520 tokens | **~58 tokens** | **-89%** |
| Fetch single logo URL (`get_logo`, default `mode="url"`) | ~1,350 tokens | **~38 tokens** | **-97%** |
| Write SVG directly to project (`get_logo`, `mode="save"`) | ~1,350 tokens | **~18 tokens** | **-99%** |
| Resolve 10 brand logos (`get_logos_batch`) | ~11,200 tokens | **~145 tokens** | **-99%** |
| Inline minified SVG (`mode="svg"`, opt-in with `maxBytes`) | ~1,100 tokens | **~580 tokens** | **-47%** |

### Five Core Token-Budgeting Rules

1. **5 Focused Tools (~330 Schema Tokens Total)** — Terse JSON schemas cut static per-turn prompt overhead by **86%** before a single tool is called.
2. **Pipe-Delimited TSV & Comma-Packed Rows** — Search and category endpoints return compact `slug|cat|var` lines instead of repeated JSON keys and boilerplate URLs.
3. **URL-First Default (`mode="url"`)** — Returns a canonical jsDelivr CDN URL and ready-to-use `<img>` tag (`~38` tokens) instead of dumping raw XML into the prompt.
4. **Zero-Context Workspace Disk Saves (`mode="save"`)** — Fetches, minifies, and writes `.svg` files straight into your repository (`public/logos/github.svg`), returning only a 1-line confirmation (`~18` tokens) so **0 bytes of SVG XML enter LLM context**.
5. **Deterministic SVG Minifier + `maxBytes` Guard** — Strips XML prologs, comments, `inkscape:*` / `sodipodi:*` / `rdf:*` / `dc:*` / `cc:*` metadata, redundant whitespace, and excessive decimal precision; blocks oversized SVGs above `maxBytes` (default `8192`, max `32768`) with a safe CDN fallback.

---

## MCP Tools, Resources & Prompts

<p align="center">
  <img src="docs/images/mcp-playground.png" alt="Live MCP Console executing real JSON-RPC 2.0 tool call with measured 90% token savings" width="100%" />
</p>

Implements **Model Context Protocol `2025-03-26`** over both **stdio** and **Streamable HTTP** (`POST /api/mcp`).

### Tools (`5`)

| Tool | Parameters | Output Format | Purpose |
| :--- | :--- | :--- | :--- |
| **`search_logos`** | `query` *(required)*, `category?`, `variant?` (`all`\|`icon`\|`wordmark`), `limit?` (`1..30`, default `10`) | `slug\|cat\|var` TSV | Ranked exact, prefix, substring & normalized search across 15,019 logos in `<2ms`. |
| **`list_categories`** | *(none)* | `key\|name\|count` TSV | Returns all 20 category keys, full labels, and exact counts in one block. |
| **`browse_category`** | `category` *(required)*, `variant?`, `limit?` (`1..50`, default `25`), `offset?` | Comma-packed slugs | Paginated browsing inside any category (`ai`, `dev`, `fw`, `cloud`, `pay`, etc.). |
| **`get_logo`** | `slug` *(required)*, `mode?` (`url`\|`save`\|`component`\|`svg`), `savePath?`, `maxBytes?` (`512..32768`, default `8192`) | Compact key-value / minified SVG | Fetches one verified logo using the lowest-token delivery mode for the task. |
| **`get_logos_batch`** | `slugs` *(required, `1..25`)*, `mode?` (`url`\|`save`), `saveDir?` | `slug\|cdn` or `slug\|saved\|bytes` TSV | Resolves or writes up to **25** logos to disk in a **single MCP round-trip**. |

#### Example Wire Outputs

<details>
<summary><strong>1. <code>search_logos</code> (query: <code>"claude"</code>)</strong> — ~26 tokens</summary>

```text
matches:3 shown:3
slug|cat|var
claude|ai|ic
claude-wordmark|ai|wm
claude-code|ai|ic
```

</details>

<details>
<summary><strong>2. <code>get_logo</code> (slug: <code>"github"</code>, mode: <code>"url"</code>)</strong> — ~62 tokens (-90% vs naive)</summary>

```text
slug:github cat:dev
cdn:https://cdn.jsdelivr.net/gh/ln-dev7/logos-apps@master/logos/github.svg
img:<img src="https://cdn.jsdelivr.net/gh/ln-dev7/logos-apps@master/logos/github.svg" alt="github" height="24" />
alt:github-wordmark,github-alt
```

</details>

<details>
<summary><strong>3. <code>get_logo</code> (slug: <code>"stripe"</code>, mode: <code>"save"</code>, savePath: <code>"public/logos/stripe.svg"</code>)</strong> — ~18 tokens (0 XML in context)</summary>

```text
saved:public/logos/stripe.svg bytes:1248(-28%)
```

</details>

<details>
<summary><strong>4. <code>get_logos_batch</code> (slugs: <code>["claude","openai","github","stripe","vercel"]</code>, mode: <code>"url"</code>)</strong> — ~98 tokens</summary>

```text
ok:5 miss:0
slug|cdn
claude|https://cdn.jsdelivr.net/gh/ln-dev7/logos-apps@master/logos/claude.svg
openai|https://cdn.jsdelivr.net/gh/ln-dev7/logos-apps@master/logos/openai.svg
github|https://cdn.jsdelivr.net/gh/ln-dev7/logos-apps@master/logos/github.svg
stripe|https://cdn.jsdelivr.net/gh/ln-dev7/logos-apps@master/logos/stripe.svg
vercel|https://cdn.jsdelivr.net/gh/ln-dev7/logos-apps@master/logos/vercel.svg
```

</details>

### Resources & Prompts

| Type | Identifier | Description |
| :--- | :--- | :--- |
| **Resource** | `logos://categories` | Plain-text TSV table of all 20 categories and exact counts. |
| **Resource** | `logos://stats` | Compact JSON totals (`total: 15019`, `icons: 13073`, `wordmarks: 1946`, `categories: 20`). |
| **Prompt** | `brand_logo_integration` | Reusable prompt template instructing agents to batch-resolve logos with `mode="save"` or `mode="url"` instead of inline XML. |

---

## Interactive 15,019-Logo Catalog

<p align="center">
  <img src="docs/images/catalog-inspector.png" alt="15,019-Logo Catalog Explorer and SVG Token Budget Inspector Modal" width="100%" />
</p>

All **15,019** SVG logos are pre-indexed in `data/catalog.json` (**191.6 KB** uncompressed, ~52 KB gzipped) for instant zero-network search and inspection:

| Metric | Verified Count |
| :--- | ---: |
| **Total SVG Logos** | **15,019** |
| **Icon Variants (`brand.svg`)** | **13,073** |
| **Wordmark Variants (`brand-wordmark.svg`)** | **1,946** |
| **Verified Categories** | **20** |
| **Catalog Index Footprint** | **191.6 KB** (~52 KB gzipped) |
| **Bundled Sample SVGs (`public/sample-logos/`)** | **57** |

<details>
<summary><strong>View all 20 verified categories and exact logo counts</strong></summary>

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

## HTTP API Reference

| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `/api/mcp` | `GET` | Returns MCP server capabilities, protocol version (`2025-03-26`), tool list, and dataset stats. |
| `/api/mcp` | `POST` | Live Streamable HTTP JSON-RPC 2.0 MCP endpoint. Pass `?metrics=1` to include token-savings telemetry. |
| `/api/logos` | `GET` | Search, filter, and paginate all 15,019 logos (`?q=`, `&category=`, `&variant=`, `&page=`, `&limit=`). |
| `/api/logo/[slug]` | `GET` | Allowlisted SVG proxy with CSP sandbox headers. Supports `?minify=1` and `?format=json` (byte + token stats). |
| `/api/package` | `GET` | Streams `logos-apps-mcp-1.0.0.tar.gz`. Pass `?manifest=1` to inspect archived files and sizes. |

### Test `/api/mcp` with `curl`

```bash
# 1. Server metadata
curl -s http://localhost:3000/api/mcp

# 2. Execute search_logos via JSON-RPC 2.0 with token-savings telemetry
curl -s -X POST "http://localhost:3000/api/mcp?metrics=1" \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 1,
    "method": "tools/call",
    "params": {
      "name": "search_logos",
      "arguments": { "query": "claude", "limit": 5 }
    }
  }'

# 3. Inspect minified byte & token metrics for a specific logo
curl -s "http://localhost:3000/api/logo/github?format=json"
```

---

## Repository Structure

```text
├── app/
│   ├── api/
│   │   ├── mcp/route.ts           # Live Streamable HTTP JSON-RPC 2.0 MCP server
│   │   ├── logos/route.ts         # Search, filter & paginate all 15,019 logos
│   │   ├── logo/[slug]/route.ts   # Allowlisted SVG proxy, minifier & byte/token stats
│   │   └── package/route.ts       # Streams downloadable logos-apps-mcp-1.0.0.tar.gz
│   ├── globals.css                # Tailwind CSS v4 entry styles
│   ├── layout.tsx                 # Fonts (Bricolage Grotesque, Plus Jakarta Sans, JetBrains Mono) & SEO
│   └── page.tsx                   # Server-rendered entry assembling the interactive hub
├── components/
│   ├── Header.tsx                 # Sticky navigation + direct .tar.gz download CTA
│   ├── HeroSection.tsx            # Headline, quick-install switcher & 25-logo Specimen Matrix
│   ├── AgentSetupSection.tsx      # Claude Code, OpenCode, Cursor/Windsurf & npx source viewer
│   ├── TokenBudgetSection.tsx     # Measured footprint bars + interactive savings estimator
│   ├── McpPlayground.tsx          # Live JSON-RPC 2.0 console with real token savings readout
│   ├── CatalogExplorer.tsx        # Real-time 15,019-logo search, category & variant filters
│   ├── LogoInspectorModal.tsx     # Light/dark preview, raw vs minified byte/token comparison
│   ├── Footer.tsx                 # Attribution, license & direct links
│   └── McpHubClient.tsx           # Client shell coordinating interactive inspection
├── data/
│   └── catalog.json               # Compact 191.6 KB pre-indexed catalog (15,019 logos)
├── docs/images/                   # Real rendered screenshots embedded in this README
├── lib/
│   ├── catalog.ts                 # Ranked in-memory search & O(1) slug index
│   ├── svg-optimizer.ts           # Deterministic SVG minifier & token estimator
│   ├── svg-fetcher.ts             # Allowlisted SVG loader with LRU memory cache
│   ├── mcp-protocol.ts            # Shared MCP 2025-03-26 JSON-RPC 2.0 engine
│   ├── tarball.ts                 # Zero-dependency POSIX .tar.gz archive generator
│   └── mcp-core.test.ts           # Core unit tests (node:test)
├── mcp-server/                    # Standalone, publishable zero-dependency npx package
│   ├── package.json               # bin: logos-apps-mcp (0 runtime dependencies)
│   ├── bin/logos-apps-mcp.mjs     # CLI entrypoint (stdio + --http + --print-config)
│   ├── src/engine.mjs             # Standalone MCP engine + ~/.cache + safe workspace writer
│   ├── data/catalog.json          # Bundled 15,019-logo catalog index
│   ├── test/stdio.test.mjs        # End-to-end stdio JSON-RPC integration test
│   └── README.md                  # npm package documentation
└── public/sample-logos/           # 57 curated local SVGs for instant zero-latency hero rendering
```

---

## Local Development & Publishing

### Run the Web App & Live HTTP MCP Server

```bash
# 1. Clone your repository
git clone https://github.com/<your-username>/logos-apps-mcp.git
cd logos-apps-mcp

# 2. Install dependencies
npm install

# 3. Optional: connect the live GitHub Stars button & repository links to your repo
export NEXT_PUBLIC_GITHUB_REPO="<your-username>/logos-apps-mcp"

# 4. Start the Next.js development server (http://localhost:3000)
npm run dev

# 5. Production build & lint verification
npm run lint
npm run build
```

### Run Automated Verification Tests

```bash
# Core search, SVG minifier, token budget & protocol unit tests
npx --yes tsx --test lib/mcp-core.test.ts

# End-to-end stdio JSON-RPC integration test against the standalone npx CLI
node --test mcp-server/test/stdio.test.mjs
```

### Publish the Standalone `npx` Package to npm

```bash
cd mcp-server
npm test
npm publish --access public
```

---

## Security Model

- **Strict Catalog Allowlist**: Every `slug` is validated against `/^[a-z0-9][a-z0-9._-]{0,120}$/` and checked for exact membership in the 15,019-logo catalog before any cache lookup or upstream GitHub request.
- **Workspace Confinement**: Local disk writes (`mode="save"`) resolve paths with `path.resolve` and strictly confine output inside `process.cwd()` with an enforced `.svg` extension — preventing path traversal.
- **Sandboxed Browser Previews**: `/api/logo/[slug]` serves SVG previews with `Content-Security-Policy: default-src 'none'; sandbox` and `X-Content-Type-Options: nosniff`, rendered exclusively through isolated `<img>` elements.
- **Zero External Runtime Dependencies**: `mcp-server/` runs purely on built-in Node.js (`>= 18`) ESM modules, eliminating third-party supply-chain bloat.

---

## License & Trademarks

- **MCP Server, Index & Web Hub**: Released under the **MIT License**.
- **Brand Trademarks**: All individual company, product, and organization logos remain the trademarks and intellectual property of their respective owners. Verify brand guidelines before commercial use.
