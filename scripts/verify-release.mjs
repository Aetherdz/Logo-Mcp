#!/usr/bin/env node
/**
 * Release guard: keeps the three version sources in sync and verifies that the
 * published package contains every file the download endpoint promises.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(await fs.readFile(path.join(root, 'mcp-server/package.json'), 'utf8'));
const sitePkg = JSON.parse(await fs.readFile(path.join(root, 'package.json'), 'utf8'));
const versionSource = await fs.readFile(path.join(root, 'lib/version.ts'), 'utf8');

const errors = [];

const versionMatch = versionSource.match(/MCP_PACKAGE_VERSION\s*=\s*'([^']+)'/);
if (!versionMatch) {
  errors.push('lib/version.ts: MCP_PACKAGE_VERSION not found');
} else if (versionMatch[1] !== pkg.version) {
  errors.push(`version mismatch: lib/version.ts=${versionMatch[1]} mcp-server/package.json=${pkg.version}`);
}
if (sitePkg.version !== pkg.version) {
  errors.push(`version mismatch: package.json=${sitePkg.version} mcp-server/package.json=${pkg.version}`);
}
if (pkg.name !== 'logos-mcp') {
  errors.push(`unexpected package name: ${pkg.name}`);
}
if (pkg.dependencies && Object.keys(pkg.dependencies).length > 0) {
  errors.push('logos-mcp must stay dependency-free');
}
for (const file of ['bin/logos-mcp.mjs', 'src/engine.mjs', 'data/catalog.json', 'README.md', 'LICENSE']) {
  try {
    await fs.access(path.join(root, 'mcp-server', file));
  } catch {
    errors.push(`missing package file: ${file}`);
  }
}
for (const file of ['bin/', 'src/', 'data/catalog.json', 'README.md', 'LICENSE']) {
  if (!pkg.files?.includes(file)) errors.push(`package.json files[] is missing ${file}`);
}

if (errors.length > 0) {
  console.error('Release verification failed:');
  for (const error of errors) console.error(` - ${error}`);
  process.exit(1);
}

console.log(`Release OK: ${pkg.name}@${pkg.version} (zero runtime dependencies)`);
