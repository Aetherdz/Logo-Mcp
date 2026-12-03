import fs from 'node:fs/promises';
import path from 'node:path';
import { NextRequest, NextResponse } from 'next/server';
import { buildTarGz, type TarFileEntry } from '@/lib/tarball';
import { MCP_PACKAGE_VERSION } from '@/lib/version';

const PACKAGE_FILES: Array<{ rel: string; mode: number }> = [
  { rel: 'package.json', mode: 0o644 },
  { rel: 'README.md', mode: 0o644 },
  { rel: 'LICENSE', mode: 0o644 },
  { rel: 'bin/logos-mcp.mjs', mode: 0o755 },
  { rel: 'src/engine.mjs', mode: 0o644 },
  { rel: 'data/catalog.json', mode: 0o644 },
];

export async function GET(req: NextRequest) {
  const pkgRoot = path.resolve(process.cwd(), 'mcp-server');

  // Optional JSON manifest mode so the website can preview package files cleanly
  if (req.nextUrl.searchParams.get('manifest') === '1') {
    const files = await Promise.all(
      PACKAGE_FILES.map(async ({ rel }) => {
        const abs = path.resolve(pkgRoot, rel);
        if (!abs.startsWith(pkgRoot + path.sep)) {
          throw new Error('Invalid path');
        }
        const buf = await fs.readFile(abs);
        return {
          path: rel,
          bytes: buf.length,
          preview:
            rel === 'data/catalog.json'
              ? '// Pre-indexed compact catalog of all 15,019 logos across 20 categories (191.6 KB uncompressed, ~52 KB gzipped)'
              : buf.toString('utf8'),
        };
      })
    );
    return NextResponse.json({
      name: 'logos-mcp',
      version: MCP_PACKAGE_VERSION,
      files,
    });
  }

  const entries: TarFileEntry[] = [];
  for (const file of PACKAGE_FILES) {
    const abs = path.resolve(pkgRoot, file.rel);
    if (!abs.startsWith(pkgRoot + path.sep)) {
      return NextResponse.json({ error: 'Invalid package layout' }, { status: 500 });
    }
    const content = await fs.readFile(abs);
    entries.push({
      // npm pack convention: a single top-level "package/" directory.
      name: `package/${file.rel}`,
      content,
      mode: file.mode,
    });
  }

  const gz = buildTarGz(entries);
  const filename = `logos-mcp-${MCP_PACKAGE_VERSION}.tar.gz`;

  return new NextResponse(new Uint8Array(gz), {
    status: 200,
    headers: {
      'Content-Type': 'application/gzip',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Content-Length': String(gz.length),
      'Cache-Control': 'public, max-age=3600',
      'X-Package-Name': 'logos-mcp',
      'X-Package-Version': MCP_PACKAGE_VERSION,
    },
  });
}
