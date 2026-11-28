import { NextRequest, NextResponse } from 'next/server';
import {
  handleMcpRequest,
  MCP_PROTOCOL_VERSION,
  MCP_SERVER_INFO,
  MCP_TOOLS,
  type JsonRpcRequest,
} from '@/lib/mcp-protocol';
import { getCatalogSummary } from '@/lib/catalog';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Accept, Mcp-Session-Id',
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function GET() {
  const summary = getCatalogSummary();
  return NextResponse.json(
    {
      name: MCP_SERVER_INFO.name,
      version: MCP_SERVER_INFO.version,
      protocolVersion: MCP_PROTOCOL_VERSION,
      transport: 'streamable-http',
      endpoint: '/api/mcp',
      catalog: {
        repo: summary.repo,
        total: summary.total,
        icons: summary.icons,
        wordmarks: summary.wordmarks,
        categories: summary.categoryCount,
      },
      tools: MCP_TOOLS.map((t) => t.name),
    },
    { headers: CORS_HEADERS }
  );
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      {
        jsonrpc: '2.0',
        id: null,
        error: { code: -32700, message: 'Parse error: invalid JSON body' },
      },
      { status: 400, headers: CORS_HEADERS }
    );
  }

  const includeMetrics = req.nextUrl.searchParams.get('metrics') === '1';

  // Support JSON-RPC batch arrays or single request objects
  if (Array.isArray(body)) {
    if (body.length === 0 || body.length > 20) {
      return NextResponse.json(
        {
          jsonrpc: '2.0',
          id: null,
          error: { code: -32600, message: 'Batch size must be between 1 and 20' },
        },
        { status: 400, headers: CORS_HEADERS }
      );
    }
    const responses = await Promise.all(
      body.map((item) => handleMcpRequest(item as JsonRpcRequest, { includeMetrics }))
    );
    const filtered = responses.filter((r) => r !== null);
    if (filtered.length === 0) {
      return new NextResponse(null, { status: 202, headers: CORS_HEADERS });
    }
    return NextResponse.json(filtered, { headers: CORS_HEADERS });
  }

  const result = await handleMcpRequest(body as JsonRpcRequest, { includeMetrics });
  if (result === null) {
    return new NextResponse(null, { status: 202, headers: CORS_HEADERS });
  }
  return NextResponse.json(result, { headers: CORS_HEADERS });
}
