#!/usr/bin/env node
import http from 'node:http';
import readline from 'node:readline';
import { handleRpc, SERVER_INFO } from '../src/engine.mjs';

const args = process.argv.slice(2);

if (args.includes('--version') || args.includes('-v')) {
  process.stdout.write(`${SERVER_INFO.name} ${SERVER_INFO.version}\n`);
  process.exit(0);
}

if (args.includes('--help') || args.includes('-h')) {
  process.stdout.write(
    [
      `${SERVER_INFO.name} v${SERVER_INFO.version} — Token-optimized MCP server for ln-dev7/logos-apps (15,019 SVG logos)`,
      '',
      'Usage:',
      '  npx -y logos-apps-mcp                 Start stdio MCP server (default for Claude Code & OpenCode)',
      '  npx -y logos-apps-mcp --http [port]   Start Streamable HTTP MCP server (default port 3333)',
      '  npx -y logos-apps-mcp --print-config  Print Claude Code & OpenCode config snippets',
      '',
      'Quick Add:',
      '  Claude Code: claude mcp add logos-apps -- npx -y logos-apps-mcp',
      '  OpenCode:    Add "logos-apps": { "type": "local", "command": ["npx", "-y", "logos-apps-mcp"] } to opencode.json',
      '',
    ].join('\n')
  );
  process.exit(0);
}

if (args.includes('--print-config')) {
  process.stdout.write(
    JSON.stringify(
      {
        claudeCodeCli: 'claude mcp add logos-apps -- npx -y logos-apps-mcp',
        opencodeJson: {
          $schema: 'https://opencode.ai/config.json',
          mcp: {
            'logos-apps': {
              type: 'local',
              command: ['npx', '-y', 'logos-apps-mcp'],
              enabled: true,
            },
          },
        },
      },
      null,
      2
    ) + '\n'
  );
  process.exit(0);
}

const httpIdx = args.indexOf('--http');
if (httpIdx !== -1) {
  const port = Number(args[httpIdx + 1]) || 3333;
  const server = http.createServer(async (req, res) => {
    res.setHeader('Content-Type', 'application/json');
    if (req.method === 'GET' && req.url === '/mcp') {
      res.writeHead(200);
      res.end(JSON.stringify({ name: SERVER_INFO.name, version: SERVER_INFO.version, transport: 'streamable-http' }));
      return;
    }
    if (req.method !== 'POST' || req.url !== '/mcp') {
      res.writeHead(404);
      res.end(JSON.stringify({ error: 'Use POST /mcp for JSON-RPC 2.0 MCP requests' }));
      return;
    }
    let body = '';
    for await (const chunk of req) {
      body += chunk;
      if (body.length > 262144) {
        res.writeHead(413);
        res.end(JSON.stringify({ error: 'Payload too large' }));
        return;
      }
    }
    try {
      const payload = JSON.parse(body);
      const out = await handleRpc(payload, process.cwd());
      if (out === null) {
        res.writeHead(202);
        res.end();
        return;
      }
      res.writeHead(200);
      res.end(JSON.stringify(out));
    } catch {
      res.writeHead(400);
      res.end(JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }));
    }
  });
  server.listen(port, '127.0.0.1', () => {
    process.stderr.write(`${SERVER_INFO.name} listening on http://127.0.0.1:${port}/mcp\n`);
  });
} else {
  // Standard MCP stdio transport (newline-delimited JSON-RPC 2.0)
  const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  rl.on('line', async (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    try {
      const req = JSON.parse(trimmed);
      const res = await handleRpc(req, process.cwd());
      if (res !== null) {
        process.stdout.write(JSON.stringify(res) + '\n');
      }
    } catch {
      process.stdout.write(
        JSON.stringify({
          jsonrpc: '2.0',
          id: null,
          error: { code: -32700, message: 'Parse error' },
        }) + '\n'
      );
    }
  });
}
