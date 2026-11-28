import { ImageResponse } from 'next/og';

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = 'image/png';
export const alt = 'Logos Apps MCP — 15,019 SVG logos for AI agents, without burning your context.';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#FAFAFA',
          color: '#09090B',
          padding: '64px',
          border: '1px solid #E4E4E7',
          fontFamily: 'system-ui, -apple-system, sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: 22,
            color: '#52525B',
            borderBottom: '1px solid #E4E4E7',
            paddingBottom: 24,
          }}
        >
          <span style={{ fontWeight: 700, color: '#09090B' }}>logos-apps MCP</span>
          <span>logos-apps-mcp · Model Context Protocol 2025-03-26 · MIT</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          <div
            style={{
              fontSize: 64,
              fontWeight: 700,
              lineHeight: 1.06,
              letterSpacing: '-0.03em',
              maxWidth: 980,
            }}
          >
            15,019 SVG logos for AI agents, without burning your context.
          </div>
          <div
            style={{
              fontSize: 26,
              color: '#52525B',
              maxWidth: 920,
              lineHeight: 1.4,
            }}
          >
            Zero-dependency npx MCP server for Claude Code, OpenCode, and Cursor. Pipe-delimited TSV search, URL-first delivery, and direct workspace SVG saves.
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderTop: '1px solid #E4E4E7',
            paddingTop: 28,
          }}
        >
          <div style={{ display: 'flex', gap: 48 }}>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: 36, fontWeight: 700 }}>15,019</span>
              <span style={{ fontSize: 16, color: '#71717A' }}>Indexed SVG Logos</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: 36, fontWeight: 700, color: '#4F46E5' }}>-94%</span>
              <span style={{ fontSize: 16, color: '#71717A' }}>Token Reduction</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: 36, fontWeight: 700 }}>0 deps</span>
              <span style={{ fontSize: 16, color: '#71717A' }}>Pure Node.js ESM</span>
            </div>
          </div>

          <div
            style={{
              backgroundColor: '#09090B',
              color: '#FAFAFA',
              padding: '14px 22px',
              borderRadius: 8,
              fontSize: 20,
              fontFamily: 'monospace',
            }}
          >
            npx -y logos-apps-mcp
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
