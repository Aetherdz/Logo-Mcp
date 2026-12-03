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
      `${SERVER_INFO.name} v${SERVER_INFO.version} — Token-optimized MCP server for 15,019 SVG logos`,
      '',
      'Usage:',
      '  npx -y logos-mcp                 Start stdio MCP server (default for Claude Code & OpenCode)',
      '  npx -y logos-mcp --http [port]   Start Streamable HTTP MCP server (default port 3333)',
      '  npx -y logos-mcp --print-config  Print Claude Code & OpenCode config snippets',
      '',
      'Quick Add:',
      '  Claude Code: claude mcp add logos -- npx -y logos-mcp',
      '  OpenCode:    Add "logos": { "type": "local", "command": ["npx", "-y", "logos-mcp"] } to opencode.json',
      '',
    ].join('\n')
  );
  process.exit(0);
}

if (args.includes('--print-config')) {
  process.stdout.write(
    JSON.stringify(
      {
        claudeCodeCli: 'claude mcp add logos -- npx -y logos-mcp',
        opencodeJson: {
          $schema: 'https://opencode.ai/config.json',
          mcp: {
            'logos': {
              type: 'local',
              command: ['npx', '-y', 'logos-mcp'],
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
  const port = Number(args[httpIdx + 1]) || Number(process.env.PORT) || 3333;
  const host = process.env.HOST || '127.0.0.1';
  const server = http.createServer(async (req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept, Mcp-Session-Id');
    res.setHeader('Content-Type', 'application/json');

    if (req.method === 'OPTIONS') {
      res.writeHead(204);
      res.end();
      return;
    }
    if (req.method === 'GET' && (req.url === '/health' || req.url === '/')) {
      res.writeHead(200);
      res.end(
        JSON.stringify({
          status: 'ok',
          name: SERVER_INFO.name,
          version: SERVER_INFO.version,
          transport: 'streamable-http',
        })
      );
      return;
    }
    if (req.method === 'GET' && req.url === '/mcp') {
      res.writeHead(200);
      res.end(
        JSON.stringify({
          name: SERVER_INFO.name,
          version: SERVER_INFO.version,
          transport: 'streamable-http',
        })
      );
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
      const out = Array.isArray(payload)
        ? (await Promise.all(payload.slice(0, 20).map((item) => handleRpc(item, process.cwd())))).filter(Boolean)
        : await handleRpc(payload, process.cwd());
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
  server.listen(port, host, () => {
    process.stderr.write(`${SERVER_INFO.name} listening on http://${host}:${port}/mcp\n`);
  });
} else {
  // Standard MCP stdio transport (newline-delimited JSON-RPC 2.0).
  // Requests are processed strictly in arrival order: concurrent async writes
  // (save mode) must never interleave responses on stdout.
  const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  let queue = Promise.resolve();
  rl.on('line', (line) => {
    queue = queue.then(async () => {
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
  });
}
