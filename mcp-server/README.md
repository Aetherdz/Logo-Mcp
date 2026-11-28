<div align="center">

<h1>logos-apps-mcp</h1>

<p>
  <strong>Zero-dependency, token-optimized MCP server for 15,019 clean SVG logos across 20 categories.</strong><br />
  Built for <strong>Claude Code</strong>, <strong>OpenCode</strong>, <strong>Cursor</strong>, <strong>Windsurf</strong>, and autonomous AI coding agents.
</p>

<p>
  <img src="https://img.shields.io/badge/SVG_Logos-15%2C019-111111?style=flat-square" alt="15,019 SVG Logos" />
  <img src="https://img.shields.io/badge/Categories-20-111111?style=flat-square" alt="20 Categories" />
  <img src="https://img.shields.io/badge/MCP-2025--03--26-4F46E5?style=flat-square" alt="MCP 2025-03-26" />
  <img src="https://img.shields.io/badge/Token_Savings-~94%25-16A34A?style=flat-square" alt="94% Token Savings" />
  <img src="https://img.shields.io/badge/Dependencies-0-0F172A?style=flat-square" alt="Zero Dependencies" />
  <img src="https://img.shields.io/badge/Node-%3E%3D18.0.0-339933?style=flat-square&logo=node.js&logoColor=white" alt="Node >= 18" />
  <img src="https://img.shields.io/badge/License-MIT-blue?style=flat-square" alt="MIT License" />
</p>

</div>

---

## Why Token Optimization Matters

A naive MCP server for an SVG logo repository drains your context window in four ways:

1. **Bloated tool schemas** — 15+ verbose tools consume `~2,380` tokens on every single turn before you even ask a question.
2. **Verbose pretty-printed JSON search results** — repeating keys, URLs, and category metadata on every match.
3. **Inline raw SVG XML dumps** — a single brand logo is often `4 KB – 40 KB`, burning `1,200 – 12,000+` tokens.
4. **N sequential tool round-trips** — fetching 10 tech-stack or partner logos one by one multiplies latency and prompt tokens.

`logos-apps-mcp` eliminates all four bottlenecks:

| Operation | Naive MCP Server | `logos-apps-mcp` | Token Reduction |
| :--- | ---: | ---: | ---: |
| Tool schema registration (`tools/list`) | ~2,380 tokens | **~330 tokens** | **-86%** |
| Search 10 logos (`search_logos`) | ~520 tokens | **~58 tokens** | **-89%** |
| Fetch logo URL (`get_logo`, default `mode="url"`) | ~1,350 tokens | **~38 tokens** | **-97%** |
| Save SVG to workspace (`get_logo`, `mode="save"`) | ~1,350 tokens | **~18 tokens** | **-99%** |
| Resolve 10 logos (`get_logos_batch`) | ~11,200 tokens | **~145 tokens** | **-99%** |
| Inline minified SVG (`mode="svg"`, with `maxBytes`) | ~1,100 tokens | **~580 tokens** | **-47%** |

---

## Installation & Download Commands

### Claude Code

```bash
# Project-scoped local stdio (recommended — unlocks zero-context disk writes via mode="save")
claude mcp add logos-apps -- npx -y logos-apps-mcp

# User-global installation across all projects
claude mcp add --scope user logos-apps -- npx -y logos-apps-mcp

# Connect via remote Streamable HTTP transport
claude mcp add --transport http logos-apps https://YOUR-HOST/api/mcp

# Verify registration
claude mcp list
```

### OpenCode (`opencode.json`)

Local `npx` stdio configuration:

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

Remote Streamable HTTP configuration:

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

### Cursor / Windsurf / Claude Desktop (`.mcp.json`)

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

### Global Install or Direct `.tar.gz` Archive

```bash
# Install globally from npm
npm install -g logos-apps-mcp

# Or install directly from a downloaded tarball
curl -fSL https://YOUR-HOST/api/package -o logos-apps-mcp-1.0.0.tar.gz
npm install -g ./logos-apps-mcp-1.0.0.tar.gz
```

---

## CLI Usage & Flags

```bash
# Default: stdio MCP server (used by Claude Code, OpenCode, Cursor)
npx -y logos-apps-mcp

# Start a local Streamable HTTP MCP server on port 3333
npx -y logos-apps-mcp --http 3333

# Print ready-to-paste Claude Code, OpenCode, and Cursor configs
npx -y logos-apps-mcp --print-config

# Show help or package version
npx -y logos-apps-mcp --help
npx -y logos-apps-mcp --version
```

---

## MCP Tools Reference (`2025-03-26`)

All search and browse tools run locally against a bundled **191.6 KB** pre-indexed catalog (`data/catalog.json`) covering **15,019** SVG logos (**13,073** icons, **1,946** wordmarks) across **20** categories in `<2ms` with zero network calls. Individual SVGs are fetched on demand from the CDN/asset store and cached locally in `~/.cache/logos-apps-mcp`.

### 1. `search_logos`
Ranked exact, prefix, substring, and normalized search across all 15,019 logos.

- **Inputs**: `query` *(required)*, `category?`, `variant?` (`"all" | "icon" | "wordmark"`), `limit?` (`1..30`, default `10`).
- **Output**: Compact pipe-delimited TSV (`slug|cat|var`).

```text
matches:3 shown:3
slug|cat|var
claude|ai|ic
claude-wordmark|ai|wm
claude-code|ai|ic
```

### 2. `list_categories`
Returns all 20 category keys, display names, and exact counts in one compact TSV table.

### 3. `browse_category`
Paginated browse for a category key (`ai`, `lang`, `fw`, `dev`, `cloud`, `db`, `design`, `social`, `pay`, `prod`, `shop`, `media`, `os`, `mkt`, `sec`, `web`, `corp`, `flags`, `sport`, `other`). Returns a single comma-packed line of slugs.

### 4. `get_logo`
Retrieves a verified logo by exact `slug` using one of four token-aware modes:

| `mode` | Behavior | Typical Tokens |
| :--- | :--- | ---: |
| `"url"` *(default)* | Returns canonical jsDelivr CDN URL + ready `<img>` tag. Zero SVG XML in context. | ~30–40 |
| `"save"` | Fetches, minifies, and writes `.svg` directly to `savePath` inside the workspace. **Raw SVG XML never enters LLM context.** | ~15–20 |
| `"component"` | Returns a lightweight CDN-backed React/TypeScript `<BrandLogo />` component. | ~45 |
| `"svg"` | Returns minified inline SVG XML (strips XML prolog, comments, Inkscape/Sodipodi/RDF metadata, excess whitespace). Protected by `maxBytes` (default `8192`, max `32768`). | varies |

### 5. `get_logos_batch`
Resolves or writes up to **25** slugs in a single MCP tool call (`"url"` or `"save"` mode), eliminating N sequential round-trips.

### Resources & Prompts

- **Resource `logos://categories`** — Plain-text TSV index of all 20 categories.
- **Resource `logos://stats`** — JSON totals for the indexed repository (`15,019` logos).
- **Prompt `brand_logo_integration`** — Guides coding agents to batch-resolve or save logos with minimal context overhead.

---

## Security Model

- **Strict Catalog Allowlist**: Every `slug` is validated against `/^[a-z0-9][a-z0-9._-]{0,120}$/` and checked for exact membership in the bundled 15,019-logo index before any cache read or upstream fetch.
- **Workspace Confinement**: In `mode="save"`, target paths are normalized with `path.resolve` and strictly confined inside `process.cwd()` with an enforced `.svg` extension.
- **Zero External Dependencies**: Pure Node.js ESM (`>= 18.0.0`), avoiding supply-chain bloat and keeping `npx` cold start under `40ms`.

---

## Testing & Publishing

```bash
# Run end-to-end stdio JSON-RPC integration test
npm test

# Publish to npm
npm publish --access public
```

---

## License & Trademarks

- MCP server code and catalog index: **MIT License**.
- Individual brand logos remain trademarks and property of their respective owners; verify each brand's usage guidelines before commercial use.
