'use client';

import { useState, useSyncExternalStore } from 'react';
import { Check, Copy, Download, FileCode2, Globe, Terminal } from 'lucide-react';

type ClientTarget = 'claude-code' | 'opencode' | 'cursor' | 'package-files';
type TransportMode = 'stdio' | 'http';

interface PackageFilePreview {
  path: string;
  bytes: number;
  preview: string;
}

const emptySubscribe = () => () => {};

export default function AgentSetupSection() {
  const [client, setClient] = useState<ClientTarget>('claude-code');
  const [transport, setTransport] = useState<TransportMode>('stdio');
  const origin = useSyncExternalStore(
    emptySubscribe,
    () => window.location.origin,
    () => 'https://your-deployment-host'
  );
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [pkgFiles, setPkgFiles] = useState<PackageFilePreview[]>([]);
  const [selectedFile, setSelectedFile] = useState<string>('package.json');
  const [loadingPkg, setLoadingPkg] = useState(false);

  const handleSelectClient = (nextClient: ClientTarget) => {
    setClient(nextClient);
    if (nextClient === 'package-files' && pkgFiles.length === 0 && !loadingPkg) {
      setLoadingPkg(true);
      fetch('/api/package?manifest=1')
        .then((r) => r.json())
        .then((data) => {
          if (Array.isArray(data.files)) {
            setPkgFiles(data.files);
          }
        })
        .catch(() => {})
        .finally(() => setLoadingPkg(false));
    }
  };

  const mcpEndpoint = `${origin}/api/mcp`;

  const copyText = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      setCopiedKey(null);
    }
  };

  const claudeLocalCmd = 'claude mcp add logos-apps -- npx -y logos-apps-mcp';
  const claudeGlobalCmd = 'claude mcp add --scope user logos-apps -- npx -y logos-apps-mcp';
  const claudeHttpCmd = `claude mcp add --transport http logos-apps ${mcpEndpoint}`;

  const opencodeLocalConfig = JSON.stringify(
    {
      $schema: 'https://opencode.ai/config.json',
      mcp: {
        'logos-apps': {
          type: 'local',
          command: ['npx', '-y', 'logos-apps-mcp'],
          enabled: true,
        },
      },
    },
    null,
    2
  );

  const opencodeHttpConfig = JSON.stringify(
    {
      $schema: 'https://opencode.ai/config.json',
      mcp: {
        'logos-apps': {
          type: 'remote',
          url: mcpEndpoint,
          enabled: true,
        },
      },
    },
    null,
    2
  );

  const cursorLocalConfig = JSON.stringify(
    {
      mcpServers: {
        'logos-apps': {
          command: 'npx',
          args: ['-y', 'logos-apps-mcp'],
        },
      },
    },
    null,
    2
  );

  const cursorHttpConfig = JSON.stringify(
    {
      mcpServers: {
        'logos-apps': {
          url: mcpEndpoint,
        },
      },
    },
    null,
    2
  );

  const activePkgFile =
    pkgFiles.find((f) => f.path === selectedFile) ?? pkgFiles[0] ?? null;

  return (
    <section id="setup" className="scroll-mt-16 border-b border-zinc-200 bg-[#FAFAFA]">
      <div className="max-w-[1280px] mx-auto border-x border-zinc-200/80 px-6 sm:px-10 py-14 lg:py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-zinc-200">
          <div>
            <p className="text-xs font-mono text-zinc-500 mb-2">01. Agent Setup</p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-950 text-balance">
              Install in one command for Claude Code and OpenCode
            </h2>
            <p className="mt-2 text-sm text-zinc-600 max-w-2xl">
              Run locally via <code className="font-mono text-xs bg-zinc-100 px-1.5 py-0.5 rounded">npx</code> for zero-token disk saving, or point directly to this server&apos;s live Streamable HTTP endpoint at <code className="font-mono text-xs bg-zinc-100 px-1.5 py-0.5 rounded">/api/mcp</code>.
            </p>
          </div>

          <a
            href="/api/package"
            download="logos-apps-mcp-1.0.0.tar.gz"
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-zinc-950 bg-white border border-zinc-200 hover:border-zinc-400 rounded-md transition-colors whitespace-nowrap shrink-0 self-start md:self-auto"
          >
            <Download className="w-4 h-4 text-zinc-600" aria-hidden="true" />
            <span>Download .tar.gz Package</span>
          </a>
        </div>

        {/* Client Tabs + Transport Switch */}
        <div className="mt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-zinc-100 rounded-lg border border-zinc-200/80"
            role="tablist"
            aria-label="MCP client setup"
          >
            {[
              { id: 'claude-code' as const, label: 'Claude Code' },
              { id: 'opencode' as const, label: 'OpenCode' },
              { id: 'cursor' as const, label: 'Cursor / Windsurf' },
              { id: 'package-files' as const, label: 'Inspect npx Source' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={client === tab.id}
                onClick={() => handleSelectClient(tab.id)}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  client === tab.id
                    ? 'bg-white text-zinc-950 shadow-xs'
                    : 'text-zinc-600 hover:text-zinc-950'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {client !== 'package-files' && (
            <div
              className="inline-flex items-center gap-1 p-1 bg-zinc-100 rounded-lg border border-zinc-200/80 self-start sm:self-auto"
              role="group"
              aria-label="Transport mode"
            >
              <button
                type="button"
                onClick={() => setTransport('stdio')}
                aria-pressed={transport === 'stdio'}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  transport === 'stdio'
                    ? 'bg-zinc-950 text-white'
                    : 'text-zinc-600 hover:text-zinc-950'
                }`}
              >
                <Terminal className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Local npx (stdio)</span>
              </button>
              <button
                type="button"
                onClick={() => setTransport('http')}
                aria-pressed={transport === 'http'}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  transport === 'http'
                    ? 'bg-indigo-600 text-white'
                    : 'text-zinc-600 hover:text-zinc-950'
                }`}
              >
                <Globe className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Hosted HTTP (/api/mcp)</span>
              </button>
            </div>
          )}
        </div>

        {/* Tab Panels */}
        <div className="mt-6 bg-white border border-zinc-200 rounded-lg overflow-hidden">
          {client === 'claude-code' && (
            <div className="divide-y divide-zinc-200">
              {transport === 'stdio' ? (
                <>
                  <div className="p-6">
                    <div className="flex items-center justify-between gap-4 mb-3">
                      <div>
                        <h3 className="text-sm font-semibold text-zinc-950">
                          Project-scoped Claude Code registration
                        </h3>
                        <p className="text-xs text-zinc-500 mt-0.5">
                          Enables all 5 tools including zero-context <code className="font-mono">mode=&quot;save&quot;</code> direct SVG writes into your repository.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => copyText('claude-local', claudeLocalCmd)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-zinc-200 hover:border-zinc-300 text-zinc-700 hover:text-zinc-950 transition-colors whitespace-nowrap shrink-0"
                      >
                        {copiedKey === 'claude-local' ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                            <span className="text-emerald-700">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                    <pre className="p-4 rounded-md bg-zinc-950 text-zinc-100 font-mono text-xs sm:text-[13px] overflow-x-auto">
                      <code>{claudeLocalCmd}</code>
                    </pre>
                  </div>

                  <div className="p-6">
                    <div className="flex items-center justify-between gap-4 mb-3">
                      <div>
                        <h3 className="text-sm font-semibold text-zinc-950">
                          Global user-scope installation
                        </h3>
                        <p className="text-xs text-zinc-500 mt-0.5">
                          Makes all 15,019 logos available across every Claude Code session on your machine.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => copyText('claude-global', claudeGlobalCmd)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-zinc-200 hover:border-zinc-300 text-zinc-700 hover:text-zinc-950 transition-colors whitespace-nowrap shrink-0"
                      >
                        {copiedKey === 'claude-global' ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                            <span className="text-emerald-700">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                    <pre className="p-4 rounded-md bg-zinc-950 text-zinc-100 font-mono text-xs sm:text-[13px] overflow-x-auto">
                      <code>{claudeGlobalCmd}</code>
                    </pre>
                  </div>
                </>
              ) : (
                <div className="p-6">
                  <div className="flex items-center justify-between gap-4 mb-3">
                    <div>
                      <h3 className="text-sm font-semibold text-zinc-950">
                        Connect Claude Code directly to this hosted MCP endpoint
                      </h3>
                      <p className="text-xs text-zinc-500 mt-0.5">
                        Zero local install required. Uses Streamable HTTP JSON-RPC 2.0 at <code className="font-mono">{mcpEndpoint}</code>.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyText('claude-http', claudeHttpCmd)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-zinc-200 hover:border-zinc-300 text-zinc-700 hover:text-zinc-950 transition-colors whitespace-nowrap shrink-0"
                    >
                      {copiedKey === 'claude-http' ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          <span className="text-emerald-700">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="p-4 rounded-md bg-zinc-950 text-zinc-100 font-mono text-xs sm:text-[13px] overflow-x-auto">
                    <code>{claudeHttpCmd}</code>
                  </pre>
                </div>
              )}
            </div>
          )}

          {client === 'opencode' && (
            <div className="p-6">
              <div className="flex items-center justify-between gap-4 mb-3">
                <div>
                  <h3 className="text-sm font-semibold text-zinc-950">
                    {transport === 'stdio'
                      ? 'Add local npx MCP server to opencode.json'
                      : 'Add remote HTTP MCP server to opencode.json'}
                  </h3>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    Place in your project root <code className="font-mono">opencode.json</code> or <code className="font-mono">~/.config/opencode/opencode.json</code>.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    copyText(
                      'opencode-cfg',
                      transport === 'stdio' ? opencodeLocalConfig : opencodeHttpConfig
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-zinc-200 hover:border-zinc-300 text-zinc-700 hover:text-zinc-950 transition-colors whitespace-nowrap shrink-0"
                >
                  {copiedKey === 'opencode-cfg' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span className="text-emerald-700">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy JSON</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="p-4 rounded-md bg-zinc-950 text-zinc-100 font-mono text-xs sm:text-[13px] overflow-x-auto leading-relaxed">
                <code>
                  {transport === 'stdio' ? opencodeLocalConfig : opencodeHttpConfig}
                </code>
              </pre>
            </div>
          )}

          {client === 'cursor' && (
            <div className="p-6">
              <div className="flex items-center justify-between gap-4 mb-3">
                <div>
                  <h3 className="text-sm font-semibold text-zinc-950">
                    Cursor, Windsurf, and Claude Desktop (<code className="font-mono">.mcp.json</code>)
                  </h3>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    Standard MCP server declaration compatible with any JSON-RPC 2.0 MCP host.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    copyText(
                      'cursor-cfg',
                      transport === 'stdio' ? cursorLocalConfig : cursorHttpConfig
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-zinc-200 hover:border-zinc-300 text-zinc-700 hover:text-zinc-950 transition-colors whitespace-nowrap shrink-0"
                >
                  {copiedKey === 'cursor-cfg' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span className="text-emerald-700">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy JSON</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="p-4 rounded-md bg-zinc-950 text-zinc-100 font-mono text-xs sm:text-[13px] overflow-x-auto leading-relaxed">
                <code>{transport === 'stdio' ? cursorLocalConfig : cursorHttpConfig}</code>
              </pre>
            </div>
          )}

          {client === 'package-files' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[340px]">
              <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-zinc-200 bg-zinc-50/60 p-4">
                <p className="text-xs font-medium text-zinc-500 mb-3">
                  Bundled npx Package Files (logos-apps-mcp)
                </p>
                {loadingPkg ? (
                  <p className="text-xs text-zinc-500 py-4">Loading package manifest…</p>
                ) : (
                  <div className="flex flex-col gap-1">
                    {pkgFiles.map((f) => (
                      <button
                        key={f.path}
                        type="button"
                        onClick={() => setSelectedFile(f.path)}
                        className={`flex items-center justify-between gap-2 px-3 py-2 text-left text-xs rounded-md transition-colors ${
                          activePkgFile?.path === f.path
                            ? 'bg-zinc-950 text-white'
                            : 'text-zinc-700 hover:bg-zinc-200/60'
                        }`}
                      >
                        <span className="inline-flex items-center gap-2 font-mono truncate">
                          <FileCode2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span className="truncate">{f.path}</span>
                        </span>
                        <span className="font-mono tabular-nums opacity-75 shrink-0">
                          {(f.bytes / 1024).toFixed(1)} KB
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="lg:col-span-8 p-4 bg-zinc-950 text-zinc-100 flex flex-col">
                <div className="flex items-center justify-between pb-3 mb-3 border-b border-zinc-800">
                  <span className="font-mono text-xs text-zinc-400">
                    {activePkgFile?.path ?? 'package.json'}
                  </span>
                  {activePkgFile && (
                    <button
                      type="button"
                      onClick={() => copyText('pkg-file', activePkgFile.preview)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded border border-zinc-700 text-zinc-300 hover:text-white hover:border-zinc-500 transition-colors"
                    >
                      {copiedKey === 'pkg-file' ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-400" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>Copy file</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
                <pre className="font-mono text-xs leading-relaxed overflow-auto max-h-[340px] text-zinc-200">
                  <code>{activePkgFile?.preview ?? 'Select a file to inspect.'}</code>
                </pre>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
