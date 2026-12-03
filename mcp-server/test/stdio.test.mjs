import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BIN_PATH = path.resolve(__dirname, '../bin/logos-mcp.mjs');

function runStdioSession(messages) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [BIN_PATH], {
      stdio: ['pipe', 'pipe', 'pipe'],
    });
    let stdout = '';
    let stderr = '';

    child.stdout.on('data', (d) => {
      stdout += d.toString();
    });
    child.stderr.on('data', (d) => {
      stderr += d.toString();
    });
    child.on('error', reject);
    child.on('close', (code) => {
      if (code !== 0) {
        reject(new Error(`Exited with ${code}: ${stderr}`));
        return;
      }
      const lines = stdout
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean)
        .map((l) => JSON.parse(l));
      resolve(lines);
    });

    for (const msg of messages) {
      child.stdin.write(JSON.stringify(msg) + '\n');
    }
    child.stdin.end();
  });
}

test('npx CLI binary handles initialize, tools/list, search_logos, get_logo, and get_logos_batch over stdio', async () => {
  const responses = await runStdioSession([
    { jsonrpc: '2.0', id: 1, method: 'initialize', params: {} },
    { jsonrpc: '2.0', method: 'notifications/initialized' },
    { jsonrpc: '2.0', id: 2, method: 'tools/list' },
    {
      jsonrpc: '2.0',
      id: 3,
      method: 'tools/call',
      params: { name: 'search_logos', arguments: { query: 'openai', limit: 5 } },
    },
    {
      jsonrpc: '2.0',
      id: 4,
      method: 'tools/call',
      params: { name: 'get_logo', arguments: { slug: 'github', mode: 'url' } },
    },
    {
      jsonrpc: '2.0',
      id: 5,
      method: 'tools/call',
      params: { name: 'get_logos_batch', arguments: { slugs: ['claude', 'stripe', 'vercel'] } },
    },
  ]);

  assert.equal(responses.length, 5);
  const byId = new Map(responses.map((r) => [r.id, r]));
  assert.equal(byId.get(1).result.serverInfo.name, 'logos-mcp');
  assert.equal(byId.get(2).result.tools.length, 5);
  assert.ok(byId.get(3).result.content[0].text.includes('openai|ai|ic'));
  assert.ok(byId.get(4).result.content[0].text.includes('cdn:https://cdn.jsdelivr.net/gh/ln-dev7/logos-apps@master/logos/github.svg'));
  assert.ok(byId.get(5).result.content[0].text.includes('resolved:3/3'));
});
