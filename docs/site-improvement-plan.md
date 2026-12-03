# Site Improvement Plan

_Last updated: 2026-12-03 · Applies to https://mcp-logo.vercel.app_

This plan captures what is already shipped and what should happen next, in priority
order. Each phase is small enough to ship independently and verifiable on the live
deployment.

## Shipped in this iteration

| Area | Change |
| --- | --- |
| Visual language | Angular "chamfer" corners and `angle-tag` section labels across hero, benchmark and console panels. |
| Theming | Semantic CSS variables (`--canvas`, `--surface`, `--ink`, `--line`, …) with a full dark palette and accent overrides, so every component responds to one class on `<html>`. |
| Dark-mode toggle | Sun/Moon button in the header and mobile menu; choice persisted in `localStorage` with a no-flash bootstrap script and OS preference fallback. |
| Language switch | EN/AR button in the header and mobile menu; `<html lang>` and `dir` are synced before first paint, layout flips to RTL. |
| Bilingual copy | Header nav, hero, all five section labels/titles/leads and the footer tagline are translated. |
| Brand plates | `logo-plate` keeps colored brand SVGs legible on dark surfaces. |
| Hero background | Fixed a long-standing tiling bug where the luminous mesh repeated at 20px and produced a checkerboard in both themes. |
| Preview | `docs/preview/site-preview.png` records light, dark and Arabic states. |

## Phase 1 — Finish internationalization (next)

The shell is translated; deep copy is not. Translate these next, using the existing
`lib/i18n.ts` dictionary and `t()` helper:

1. Hero command bar: tab labels, copy confirmation, hint text, action buttons.
2. Setup section: client tabs, transport tabs, code-step descriptions, download label.
3. Token budget: benchmark row labels, table headers, percentage notes.
4. Playground: request/response labels, preset names, run button, error strings.
5. Catalog: search placeholder, filter chips, result counts, empty state.
6. FAQ: all question/answer pairs (largest block — consider splitting into
   `lib/i18n/faq.en.ts` and `lib/i18n/faq.ar.ts`).
7. Metadata: emit `hreflang` alternates and a localized `<title>`/description when
   the locale is Arabic.

Acceptance: no visible English string remains in the Arabic view except code,
commands and brand names; `dir="rtl"` layout has no clipped or overlapping text.

## Phase 2 — Documentation surface

- Add `/docs` (or `/guide`) with the full tool reference: `get_logo`, `search_logos`,
  `list_categories`, `save` semantics, stdio vs HTTP transport, error codes.
- Keep the page static and link it from the header and footer.
- Mirror the same content into `llms.txt` / `llms-full.txt` so agents can read it.

## Phase 3 — Observability

- Add privacy-friendly analytics (Vercel Analytics or Plausible) for page views,
  language switch usage and playground runs.
- Add error monitoring (Sentry free tier) for `/api/mcp` and `/api/package`.
- Surface a small status line in the footer: registry version + last deploy time.

## Phase 4 — API hardening and performance

- Rate-limit `/api/mcp` per IP (token bucket, e.g. 60 req/min) and return a clear
  `429` JSON-RPC error.
- Add `ETag` + `Cache-Control: public, max-age=31536000, immutable` for
  `/api/logo/[slug]` SVG responses.
- Cache the catalog index at module scope with a short TTL instead of re-reading per
  request; keep the current jsDelivr fallback.
- Add `Content-Security-Policy` and `Referrer-Policy` headers in `next.config.ts`.

## Phase 5 — Quality gates

- Playwright smoke suite: home loads, theme toggle persists, locale toggle flips
  `dir`, playground returns a valid JSON-RPC response, `/api/package` serves a
  tarball.
- Lighthouse budget in CI: performance ≥ 95, accessibility ≥ 95.
- Accessibility audit: focus order in RTL, `aria-live` on copy confirmations,
  color contrast in dark mode for muted text.
- Visual regression snapshots of the three states in `docs/preview/`.

## Phase 6 — Product polish

- Clarify hosted `save` behavior: the HTTP endpoint cannot write to a caller's disk,
  so state that explicitly in the playground response and docs.
- Add a "copy MCP config" one-click block for Cursor, Claude Code and OpenCode.
- Add an optional `?category=` deep link for the catalog.
- Consider a small changelog page fed by `lib/version.ts`.

## Verification checklist (every release)

```bash
npx tsc --noEmit
npm run build
npm run verify:release        # package metadata + tarball contents
node mcp-server/bin/logos-mcp.mjs --version
curl -s https://mcp-logo.vercel.app/api/mcp | head -c 200
curl -s -o /dev/null -w "%{http_code}" https://mcp-logo.vercel.app/api/package
```

Then confirm the Vercel deployment is `READY` and the npm `latest` tag matches.
