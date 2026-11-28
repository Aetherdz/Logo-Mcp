'use client';

import { useState, useSyncExternalStore } from 'react';
import {
  Check,
  Copy,
  Download,
  FileCode2,
  GitBranch,
  Globe,
  Terminal,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { beginLoadingTask } from '@/lib/loading-progress';

type ClientTarget = 'claude-code' | 'opencode' | 'cursor' | 'repository' | 'package-files';
type TransportMode = 'stdio' | 'http';

interface PackageFilePreview {
  path: string;
  bytes: number;
  preview: string;
}

const emptySubscribe = () => () => {};

function CopyButton({
  copied,
  onClick,
  label = 'Copy',
  ariaLabel,
  dark = false,
}: {
  copied: boolean;
  onClick: () => void;
  label?: string;
  ariaLabel: string;
  dark?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border transition-all duration-150 active:scale-[0.97] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
        dark
          ? 'border-zinc-700 bg-zinc-900 text-zinc-200 hover:text-white hover:border-zinc-500'
          : 'border-zinc-200 bg-white text-zinc-700 hover:text-zinc-950 hover:border-zinc-400 shadow-[0_1px_2px_rgba(9,9,11,0.04),inset_0_-1px_0_rgba(9,9,11,0.04)]'
      }`}
    >
      <AnimatePresence mode="wait" initial={false}>
        {copied ? (
          <motion.span
            key="copied"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.12 }}
            className={`inline-flex items-center gap-1.5 ${
              dark ? 'text-emerald-400' : 'text-emerald-700'
            }`}
          >
            <Check
              className={`w-3.5 h-3.5 ${dark ? 'text-emerald-400' : 'text-emerald-600'}`}
              aria-hidden="true"
            />
            <span>Copied</span>
          </motion.span>
        ) : (
          <motion.span
            key="copy"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.12 }}
            className="inline-flex items-center gap-1.5"
          >
            <Copy className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{label}</span>
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
}

function CodeBlock({
  filename,
  code,
  copied,
  onCopy,
  copyLabel = 'Copy',
  copyAriaLabel,
}: {
  filename: string;
  code: string;
  copied: boolean;
  onCopy: () => void;
  copyLabel?: string;
  copyAriaLabel: string;
}) {
  return (
    <div className="rounded-md overflow-hidden border border-slate-800 bg-[#0B1120]">
      <div className="flex items-center justify-between px-4 py-2 border-b border-slate-800/90 bg-slate-900/75">
        <span className="font-mono text-[11px] text-sky-300/80">{filename}</span>
        <CopyButton
          copied={copied}
          onClick={onCopy}
          label={copyLabel}
          ariaLabel={copyAriaLabel}
          dark
        />
      </div>
      <pre className="p-4 text-slate-100 font-mono text-xs sm:text-[13px] overflow-x-auto leading-relaxed">
        <code>{code}</code>
      </pre>
    </div>
  );
}

export default function AgentSetupSection({
  projectRepoUrl = null,
}: {
  projectRepoUrl?: string | null;
}) {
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
      const finishLoading = beginLoadingTask();
      fetch('/api/package?manifest=1')
        .then((r) => r.json())
        .then((data) => {
          if (Array.isArray(data.files)) {
            setPkgFiles(data.files);
          }
        })
        .catch(() => {})
        .finally(() => {
          finishLoading();
          setLoadingPkg(false);
        });
    }
  };

  const mcpEndpoint = `${origin}/api/mcp`;
  const packageEndpoint = `${origin}/api/package`;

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

  const repoInstallBlock = `# Download and install the standalone zero-dependency MCP tarball
curl -fSL ${packageEndpoint} -o logos-apps-mcp-1.0.0.tar.gz
npm install -g ./logos-apps-mcp-1.0.0.tar.gz
claude mcp add logos-apps -- logos-apps-mcp`;

  const cloneUrl = projectRepoUrl
    ? `${projectRepoUrl}.git`
    : 'https://github.com/<your-username>/logos-apps-mcp.git';

  const repoCloneCmd = `git clone ${cloneUrl}
# Or run the local MCP binary directly after cloning this repository:
claude mcp add logos-apps -- node ./mcp-server/bin/logos-apps-mcp.mjs`;

  const repoHttpCmd = `# Start the standalone Streamable HTTP MCP server locally on port 3333
npx -y logos-apps-mcp --http 3333`;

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

  const showTransportToggle = client !== 'package-files' && client !== 'repository';

  return (
    <section id="setup" className="scroll-mt-16 border-b border-zinc-200 bg-[#FAFAFA]">
      <div className="relative max-w-[1280px] mx-auto border-x border-zinc-200/80 px-6 sm:px-10 py-14 lg:py-20">
        {/* Architectural corner crosshairs */}
        <span
          aria-hidden="true"
          className="hidden sm:block pointer-events-none select-none absolute -bottom-2.5 -left-[5px] font-mono text-xs text-zinc-300 leading-none"
        >
          +
        </span>
        <span
          aria-hidden="true"
          className="hidden sm:block pointer-events-none select-none absolute -bottom-2.5 -right-[5px] font-mono text-xs text-zinc-300 leading-none"
        >
          +
        </span>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-zinc-200">
          <div>
            <p className="text-xs font-mono font-medium text-indigo-600 mb-2">01. Agent Setup</p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-950 text-balance">
              Install in one command for Claude Code and OpenCode
            </h2>
            <p className="mt-2 text-sm text-zinc-600 max-w-2xl">
              Run locally via{' '}
              <code className="font-mono text-xs text-indigo-700 bg-indigo-50/80 border border-indigo-200/70 px-1.5 py-0.5 rounded">
                npx
              </code>{' '}
              for zero-token disk saving, or point directly to this server&apos;s live Streamable HTTP endpoint at{' '}
              <code className="font-mono text-xs text-indigo-700 bg-indigo-50/80 border border-indigo-200/70 px-1.5 py-0.5 rounded">
                /api/mcp
              </code>
              .
            </p>
          </div>

          <a
            href="/api/package"
            download="logos-apps-mcp-1.0.0.tar.gz"
            className="group inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-zinc-950 bg-white border border-zinc-200 hover:border-zinc-400 rounded-md shadow-[0_1px_2px_rgba(9,9,11,0.04),inset_0_-1px_0_rgba(9,9,11,0.04)] transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 self-start md:self-auto"
          >
            <Download
              className="w-4 h-4 text-zinc-600 transition-transform duration-150 group-hover:translate-y-0.5"
              aria-hidden="true"
            />
            <span>Download .tar.gz Package</span>
          </a>
        </div>

        {/* Client Tabs + Transport Switch */}
        <div className="mt-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-zinc-100 rounded-lg border border-zinc-200/80"
            role="tablist"
            aria-label="MCP client setup"
          >
            {[
              { id: 'claude-code' as const, label: 'Claude Code' },
              { id: 'opencode' as const, label: 'OpenCode' },
              { id: 'cursor' as const, label: 'Cursor / Windsurf' },
              { id: 'repository' as const, label: 'Repository & Tarball' },
              { id: 'package-files' as const, label: 'Inspect npx Source' },
            ].map((tab) => {
              const active = client === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleSelectClient(tab.id)}
                  className={`relative px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    active ? 'text-zinc-950' : 'text-zinc-600 hover:text-zinc-950'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="setupClientTab"
                      transition={{ type: 'spring', stiffness: 520, damping: 38 }}
                      className="absolute inset-0 bg-white rounded-md shadow-[0_1px_2px_rgba(9,9,11,0.08)]"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {showTransportToggle && (
            <div
              className="inline-flex items-center gap-1 p-1 bg-zinc-100 rounded-lg border border-zinc-200/80 self-start lg:self-auto"
              role="group"
              aria-label="Transport mode"
            >
              <button
                type="button"
                onClick={() => setTransport('stdio')}
                aria-pressed={transport === 'stdio'}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-all duration-150 whitespace-nowrap shrink-0 ${
                  transport === 'stdio'
                    ? 'bg-zinc-950 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]'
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
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-all duration-150 whitespace-nowrap shrink-0 ${
                  transport === 'http'
                    ? 'bg-indigo-600 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]'
                    : 'text-zinc-600 hover:text-zinc-950'
                }`}
              >
                <Globe className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Hosted HTTP (/api/mcp)</span>
              </button>
            </div>
          )}
        </div>

        {/* Active Setup Panel */}
        <div className="mt-6 bg-white border border-zinc-200 rounded-lg overflow-hidden shadow-[0_2px_8px_rgba(9,9,11,0.03)]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={`${client}-${transport}`}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            >
          {client === 'claude-code' && (
            <div className="divide-y divide-zinc-200">
              {transport === 'stdio' ? (
                <>
                  <div className="p-6">
                    <div className="mb-3">
                      <h3 className="text-sm font-semibold text-zinc-950">
                        Project-scoped Claude Code registration
                      </h3>
                      <p className="text-xs text-zinc-500 mt-0.5">
                        Enables all 5 tools including zero-context{' '}
                        <code className="font-mono">mode=&quot;save&quot;</code> direct SVG writes into your repository.
                      </p>
                    </div>
                    <CodeBlock
                      filename="terminal · project scope"
                      code={claudeLocalCmd}
                      copied={copiedKey === 'claude-local'}
                      onCopy={() => copyText('claude-local', claudeLocalCmd)}
                      copyAriaLabel="Copy project-scoped Claude Code install command"
                    />
                  </div>

                  <div className="p-6">
                    <div className="mb-3">
                      <h3 className="text-sm font-semibold text-zinc-950">
                        Global user-scope installation
                      </h3>
                      <p className="text-xs text-zinc-500 mt-0.5">
                        Makes all 15,019 logos available across every Claude Code session on your machine.
                      </p>
                    </div>
                    <CodeBlock
                      filename="terminal · user scope"
                      code={claudeGlobalCmd}
                      copied={copiedKey === 'claude-global'}
                      onCopy={() => copyText('claude-global', claudeGlobalCmd)}
                      copyAriaLabel="Copy global Claude Code install command"
                    />
                  </div>
                </>
              ) : (
                <div className="p-6">
                  <div className="mb-3">
                    <h3 className="text-sm font-semibold text-zinc-950">
                      Connect Claude Code directly to this hosted MCP endpoint
                    </h3>
                    <p className="text-xs text-zinc-500 mt-0.5">
                      Zero local install required. Uses Streamable HTTP JSON-RPC 2.0 at{' '}
                      <code className="font-mono">{mcpEndpoint}</code>.
                    </p>
                  </div>
                  <CodeBlock
                    filename="terminal · streamable http"
                    code={claudeHttpCmd}
                    copied={copiedKey === 'claude-http'}
                    onCopy={() => copyText('claude-http', claudeHttpCmd)}
                    copyAriaLabel="Copy remote HTTP Claude Code command"
                  />
                </div>
              )}
            </div>
          )}

          {client === 'opencode' && (
            <div className="p-6">
              <div className="mb-3">
                <h3 className="text-sm font-semibold text-zinc-950">
                  {transport === 'stdio'
                    ? 'Add local npx MCP server to opencode.json'
                    : 'Add remote HTTP MCP server to opencode.json'}
                </h3>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Place in your project root <code className="font-mono">opencode.json</code> or{' '}
                  <code className="font-mono">~/.config/opencode/opencode.json</code>.
                </p>
              </div>
              <CodeBlock
                filename="opencode.json"
                code={transport === 'stdio' ? opencodeLocalConfig : opencodeHttpConfig}
                copied={copiedKey === 'opencode-cfg'}
                onCopy={() =>
                  copyText(
                    'opencode-cfg',
                    transport === 'stdio' ? opencodeLocalConfig : opencodeHttpConfig
                  )
                }
                copyLabel="Copy JSON"
                copyAriaLabel="Copy OpenCode configuration JSON"
              />
            </div>
          )}

          {client === 'cursor' && (
            <div className="p-6">
              <div className="mb-3">
                <h3 className="text-sm font-semibold text-zinc-950">
                  Cursor, Windsurf, and Claude Desktop (<code className="font-mono">.mcp.json</code>)
                </h3>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Standard MCP server declaration compatible with any JSON-RPC 2.0 MCP host.
                </p>
              </div>
              <CodeBlock
                filename=".mcp.json"
                code={transport === 'stdio' ? cursorLocalConfig : cursorHttpConfig}
                copied={copiedKey === 'cursor-cfg'}
                onCopy={() =>
                  copyText(
                    'cursor-cfg',
                    transport === 'stdio' ? cursorLocalConfig : cursorHttpConfig
                  )
                }
                copyLabel="Copy JSON"
                copyAriaLabel="Copy Cursor and Windsurf MCP configuration JSON"
              />
            </div>
          )}

          {client === 'repository' && (
            <div className="divide-y divide-zinc-200">
              <div className="p-6">
                <div className="mb-3">
                  <h3 className="text-sm font-semibold text-zinc-950">
                    Install from standalone .tar.gz archive (self-hosted or offline)
                  </h3>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    Downloads the zero-dependency <code className="font-mono">logos-apps-mcp</code> package directly from this host and installs the global CLI binary.
                  </p>
                </div>
                <CodeBlock
                  filename="bash · tarball install"
                  code={repoInstallBlock}
                  copied={copiedKey === 'repo-tarball'}
                  onCopy={() => copyText('repo-tarball', repoInstallBlock)}
                  copyLabel="Copy to Clipboard"
                  copyAriaLabel="Copy standalone tarball installation instructions"
                />
              </div>

              <div className="p-6">
                <div className="mb-3">
                  <h3 className="text-sm font-semibold text-zinc-950">
                    Clone repository &amp; run local MCP binary
                  </h3>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    Point Claude Code directly at the local ESM entrypoint without publishing to npm first.
                  </p>
                </div>
                <CodeBlock
                  filename="bash · repository setup"
                  code={repoCloneCmd}
                  copied={copiedKey === 'repo-clone'}
                  onCopy={() => copyText('repo-clone', repoCloneCmd)}
                  copyLabel="Copy to Clipboard"
                  copyAriaLabel="Copy repository clone and local binary instructions"
                />
              </div>

              <div className="p-6">
                <div className="mb-3">
                  <h3 className="text-sm font-semibold text-zinc-950">
                    Run standalone local Streamable HTTP server
                  </h3>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    Exposes a local HTTP JSON-RPC 2.0 MCP server on port 3333 for multi-agent workflows.
                  </p>
                </div>
                <CodeBlock
                  filename="bash · local http server"
                  code={repoHttpCmd}
                  copied={copiedKey === 'repo-http'}
                  onCopy={() => copyText('repo-http', repoHttpCmd)}
                  copyLabel="Copy to Clipboard"
                  copyAriaLabel="Copy local HTTP server startup command"
                />
              </div>
            </div>
          )}

          {client === 'package-files' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[340px]">
              <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-zinc-200 bg-zinc-50/60 p-4">
                <p className="text-xs font-medium text-zinc-500 mb-3">
                  Bundled npx Package Files (logos-apps-mcp)
                </p>
                {loadingPkg ? (
                  <div className="space-y-2 py-2" role="status" aria-live="polite">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <div key={i} className="h-9 rounded-md skeleton-shimmer" />
                    ))}
                  </div>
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

              <div className="lg:col-span-8 p-4 bg-[#0B1120] text-slate-100 flex flex-col">
                <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800">
                  <span className="font-mono text-xs text-sky-300/80">
                    {activePkgFile?.path ?? 'package.json'}
                  </span>
                  {activePkgFile && (
                    <CopyButton
                      copied={copiedKey === 'pkg-file'}
                      onClick={() => copyText('pkg-file', activePkgFile.preview)}
                      label="Copy file"
                      ariaLabel={`Copy ${activePkgFile.path} source`}
                      dark
                    />
                  )}
                </div>
                <pre className="font-mono text-xs leading-relaxed overflow-auto max-h-[340px] text-slate-200">
                  <code>{activePkgFile?.preview ?? 'Select a file to inspect.'}</code>
                </pre>
              </div>
            </div>
          )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Always-Visible Repository Installation Instruction Block with Copy to Clipboard */}
        {client !== 'repository' && (
          <div className="mt-6 bg-white border border-zinc-200 rounded-lg p-5 sm:p-6 shadow-[0_2px_8px_rgba(9,9,11,0.03)]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
              <div className="flex items-start gap-2.5">
                <GitBranch className="w-4 h-4 text-indigo-600 mt-0.5 shrink-0" aria-hidden="true" />
                <div>
                  <h3 className="text-sm font-semibold text-zinc-950">
                    Repository &amp; Standalone Tarball Installation
                  </h3>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    Download the self-contained <code className="font-mono">.tar.gz</code> package directly from this server and register <code className="font-mono">logos-apps-mcp</code> locally.
                  </p>
                </div>
              </div>
              <CopyButton
                copied={copiedKey === 'repo-quick-install'}
                onClick={() => copyText('repo-quick-install', repoInstallBlock)}
                label="Copy to Clipboard"
                ariaLabel="Copy repository installation instructions to clipboard"
              />
            </div>
            <pre className="p-4 rounded-md bg-[#0B1120] border border-slate-800 text-slate-100 font-mono text-xs sm:text-[13px] overflow-x-auto leading-relaxed">
              <code>{repoInstallBlock}</code>
            </pre>
          </div>
        )}
      </div>
    </section>
  );
}
