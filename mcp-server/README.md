# logos-apps-mcp

A zero-dependency, token-optimized **Model Context Protocol (MCP)** server for the [`ln-dev7/logos-apps`](https://github.com/ln-dev7/logos-apps) repository (**15,019** clean SVG logos across **20** categories: **13,073** icons and **1,946** wordmarks).

Designed specifically for **Claude Code**, **OpenCode**, **Cursor**, and autonomous coding agents so you can find, link, or write SVG brand assets directly into projects without burning thousands of context tokens on raw XML or bloated JSON payloads.

---

## Why Token Optimization Matters

A naive MCP server for an SVG icon repository wastes context windows in four ways:

1. **Bloated tool schemas** (15+ verbose tools consume `~2,400` tokens on every single turn before the user even asks a question).
2. **Verbose pretty-printed JSON search results** repeating URLs, HTML tags, and category metadata on every row.
3. **Inline raw SVG XML dumps** (a single multi-path brand logo is frequently `4 KB – 40 KB`, burning `1,200 – 12,000+` tokens).
4. **N sequential tool round-trips** when a UI needs 8–15 partner or tech-stack logos.

`logos-apps-mcp` eliminates all four bottlenecks:

| Operation | Naive MCP Server | `logos-apps-mcp` | Token Reduction |
| :--- | ---: | ---: | ---: |
| Tool schema registration (`tools/list`) | ~2,380 tokens | **~330 tokens** | **-86%** |
| Search 10 logos (`search_logos`) | ~520 tokens | **~58 tokens** | **-89%** |
| Fetch logo URL (`get_logo`, default `mode="url"`) | ~1,350 tokens | **~38 tokens** | **-97%** |
| Save SVG to workspace (`get_logo`, `mode="save"`) | ~1,350 tokens | **~18 tokens** | **-98%** |
| Resolve 10 logos (`get_logos_batch`) | ~11,200 tokens | **~145 tokens** | **-98%** |
| Inline minified SVG (`mode="svg"`, with `maxBytes`) | ~1,100 tokens | **~580 tokens** | **-47%** |

---

## Quick Installation

### Claude Code

Add locally via `npx` (recommended — supports direct disk writes via `mode="save"`):

```bash
claude mcp add logos-apps -- npx -y logos-apps-mcp
```

Or add with user-global scope across all projects:

```bash
claude mcp add --scope user logos-apps -- npx -y logos-apps-mcp
```

Or connect via remote Streamable HTTP transport:

```bash
claude mcp add --transport http logos-apps https://YOUR-HOST/api/mcp
```

### OpenCode

Add to your project or global `opencode.json`:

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

Or connect OpenCode to a remote HTTP endpoint:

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

---

## CLI Usage

```bash
# Default: stdio MCP server (used by Claude Code, OpenCode, Cursor)
npx -y logos-apps-mcp

# Local Streamable HTTP MCP server on port 3333
npx -y logos-apps-mcp --http 3333

# Print ready-to-paste agent configuration JSON
npx -y logos-apps-mcp --print-config

# Show help / version
npx -y logos-apps-mcp --help
npx -y logos-apps-mcp --version
```

---

## MCP Tools Reference

All search and browse tools run against a bundled **191.6 KB** pre-indexed catalog (`data/catalog.json`) with `<2ms` local lookup and zero network calls. Individual SVGs are fetched on demand from `raw.githubusercontent.com/ln-dev7/logos-apps` and cached locally in `~/.cache/logos-apps-mcp`.

### 1. `search_logos`
Ranked prefix, substring, and normalized search across all 15,019 logos.

- **Inputs**: `query` (required), `category` (optional key), `variant` (`"all" | "icon" | "wordmark"`), `limit` (`1..30`, default `10`).
- **Output**: Compact pipe-delimited TSV (`slug|cat|var`).

```text
matches:3 shown:3
slug|cat|var
claude|ai|ic
claude-wordmark|ai|wm
claude-code|ai|ic
```

### 2. `list_categories`
Returns all 20 category keys, display names, and exact logo counts in one compact TSV table.

### 3. `browse_category`
Paginated browse for a category key (`ai`, `lang`, `fw`, `dev`, `cloud`, `db`, `design`, `social`, `pay`, `prod`, `shop`, `media`, `os`, `mkt`, `sec`, `web`, `corp`, `flags`, `sport`, `other`). Returns a single comma-packed line of slugs.

### 4. `get_logo`
Retrieves a verified logo by exact `slug` using one of four token-aware modes:

| `mode` | Behavior | Typical Tokens |
| :--- | :--- | ---: |
| `"url"` *(default)* | Returns canonical jsDelivr CDN URL + ready `<img>` tag. Zero SVG XML in context. | ~30–40 |
| `"save"` | Fetches, minifies, and writes `.svg` directly to `savePath` inside the workspace. **Raw SVG XML never enters LLM context.** | ~15–20 |
| `"component"` | Returns a lightweight CDN-backed React/TypeScript `<BrandLogo />` component. | ~45 |
| `"svg"` | Returns minified inline SVG XML (strips XML prolog, comments, Inkscape/Sodipodi metadata, excess whitespace). Protected by `maxBytes` (default `8192`, max `32768`). | varies |

### 5. `get_logos_batch`
Resolves up to **25** slugs in a single MCP tool call (in `"url"` or `"save"` mode), eliminating N sequential tool-call round-trips.

---

## Security Model

- **Strict Catalog Allowlist**: Every `slug` is validated against `/^[a-z0-9][a-z0-9._-]{0,120}$/` and checked for exact membership in the bundled 15,019-logo index before any cache read or upstream fetch.
- **Workspace Confinement**: In `mode="save"`, target paths are normalized with `path.resolve` and strictly confined inside `process.cwd()` with an enforced `.svg` extension.
- **Zero External Dependencies**: Pure Node.js ESM (`>= 18.0.0`), avoiding supply-chain bloat and keeping `npx` cold start under `40ms`.

---

## Publishing to npm

```bash
cd mcp-server
npm test
npm publish --access public
```

---

## License & Trademarks

- MCP server code and catalog index: **MIT License**.
- Upstream logo collection: [`ln-dev7/logos-apps`](https://github.com/ln-dev7/logos-apps) (code/organization MIT).
- Individual brand logos remain trademarks and property of their respective owners; verify each brand's usage guidelines before commercial use.
