/**
 * ============================================================================
 * MODULE: src/visuals/MicroSimLibrary.ts
 * ============================================================================
 *
 * ARCHITECTURAL ROLE:
 * Powers the **Mechanism Lab** inside the Inspector Drawer, wiring all 8
 * real-world mechanisms directly to the 20-part realistic SVG components in
 * `src/components/registry.ts`. Clicking `▶ Assemble & Play` steps smoothly
 * across every interlocking part in sequence so the user watches the parts
 * come together like a cohesive mechanical system!
 * ============================================================================
 */

import { animate } from 'animejs';
import {
  downloadComponentSvg,
  mountVisualComponent,
  type VisualComponentId
} from '../components/registry';
import { escapeHtml } from '../core/glossary';
import type { MicroSimId } from '../core/types';

export interface MicroSimSpec {
  id: MicroSimId;
  title: string;
  subtitle: string;
  assembledParts: Array<{ label: string; componentId: VisualComponentId }>;
  primaryComponent: VisualComponentId;
  codeAnalogy: string;
}

export const MICRO_SIMS: Record<MicroSimId, MicroSimSpec> = {
  KV_CACHE: {
    id: 'KV_CACHE',
    title: 'RadixAttention & PagedAttention KV Cache Assembly',
    subtitle: 'Byte-0 prefix packing -> Radix Tree match -> GPU HBM block table reuse -> Disaggregated Decode.',
    assembledParts: [
      { label: 'Byte-0 Packer', componentId: 'prompt-prefix-packer' },
      { label: 'Radix + GPU HBM', componentId: 'paged-radix-kv-cache' },
      { label: 'Prefill/Decode', componentId: 'prefill-decode-disagg' }
    ],
    primaryComponent: 'paged-radix-kv-cache',
    codeAnalogy: 'radixTree.matchPrefix(promptTokens) -> reusePhysicalPages(hbmBlockTable)'
  },
  COMPACTION: {
    id: 'COMPACTION',
    title: '80% Context Compaction & OTel Tracking',
    subtitle: 'Threshold guard triggers summarization funnel, evicts stale stdout, and logs spans.',
    assembledParts: [
      { label: 'Compactor Funnel', componentId: 'context-compactor' },
      { label: 'Logits Summary', componentId: 'prefill-decode-disagg' },
      { label: 'OTel Telemetry', componentId: 'otel-genai-telemetry' }
    ],
    primaryComponent: 'context-compactor',
    codeAnalogy: 'if (tokens / limit >= 0.80) summarizeAndEvict(middleTurns); emitOtelSpan();'
  },
  MCP_JSONRPC: {
    id: 'MCP_JSONRPC',
    title: 'MCP Lifecycle (initialize -> tools/call)',
    subtitle: 'Handshake + Mcp-Session-Id + stdio/Streamable HTTP transport + OAuth2 SaaS execution.',
    assembledParts: [
      { label: 'MCP Lifecycle', componentId: 'mcp-protocol-lifecycle' },
      { label: 'Keychain Scope', componentId: 'keychain-dpapi-vault' },
      { label: 'Policy Gate', componentId: 'policy-permission-gate' }
    ],
    primaryComponent: 'mcp-protocol-lifecycle',
    codeAnalogy: 'initialize() -> tools/list -> tools/call({jsonrpc:"2.0", id:7})'
  },
  LSP_IPC: {
    id: 'LSP_IPC',
    title: 'IDE Editor + LSP AST + Named Pipe IPC',
    subtitle: 'Keystrokes + compiler diagnostics flow via OS Named Pipe and wake on FS Watchers.',
    assembledParts: [
      { label: 'IDE & LSP Diff', componentId: 'ide-lsp-bridge' },
      { label: 'Pipe & FSWatcher', componentId: 'os-ipc-fs-watcher' },
      { label: 'Policy Gate', componentId: 'policy-permission-gate' }
    ],
    primaryComponent: 'ide-lsp-bridge',
    codeAnalogy: 'namedPipe.send({ cursor, lspDiagnostics }) -> ReadDirectoryChangesW()'
  },
  CONPTY_SANDBOX: {
    id: 'CONPTY_SANDBOX',
    title: 'ConPTY + DPAPI Keychain + Firecracker MicroVM',
    subtitle: 'Host secrets decrypt in RAM only while ConPTY drives commands inside a jailed KVM guest.',
    assembledParts: [
      { label: 'ConPTY VT100', componentId: 'conpty-architecture' },
      { label: 'DPAPI Keychain', componentId: 'keychain-dpapi-vault' },
      { label: 'Firecracker VM', componentId: 'firecracker-sandbox-vm' }
    ],
    primaryComponent: 'conpty-architecture',
    codeAnalogy: 'CreatePseudoConsole(hIn, hOut) -> Jailer(cgroups, seccomp) -> /dev/kvm'
  },
  GIT_WORKTREE_SWARM: {
    id: 'GIT_WORKTREE_SWARM',
    title: 'Swarm Git Worktrees & Sandbox Verification',
    subtitle: 'Parallel writers work in isolated directories sharing .git objects, merging cleanly after tests pass.',
    assembledParts: [
      { label: 'Worktree Fork', componentId: 'git-worktree-isolation' },
      { label: 'Firecracker VM', componentId: 'firecracker-sandbox-vm' },
      { label: 'Tree-sitter AST', componentId: 'tree-sitter-ast-diff' }
    ],
    primaryComponent: 'git-worktree-isolation',
    codeAnalogy: 'git worktree add ../wt-coder swarm/pkce && verifyInMicroVM()'
  },
  HERMES_MEMORY_SKILL: {
    id: 'HERMES_MEMORY_SKILL',
    title: 'Hermes Gateway + FTS5 WAL + Self-Authoring Skill',
    subtitle: 'Gateway allowlist -> MEMORY.md -> SQLite -wal/-shm FTS5 BM25 recall -> Skill Forge + ShareGPT.',
    assembledParts: [
      { label: 'Gateway Auth', componentId: 'gateway-adapters' },
      { label: 'Hermes Memory/Skill', componentId: 'hermes-memory-skill-forge' },
      { label: 'SQLite WAL/FTS5', componentId: 'sqlite-wal-fts5' }
    ],
    primaryComponent: 'hermes-memory-skill-forge',
    codeAnalogy: 'sqliteFts5.bm25(query) -> writeSkill("audit.py") -> exportShareGPT()'
  },
  DURABLE_QUEUE: {
    id: 'DURABLE_QUEUE',
    title: 'Durable Queue + Idempotency + OTLP Spans',
    subtitle: 'Checkpointed Postgres/Redis steps recover from crashes without duplicate SaaS side effects.',
    assembledParts: [
      { label: 'Webhook Ingress', componentId: 'gateway-adapters' },
      { label: 'Durable Replay', componentId: 'durable-queue-idempotency' },
      { label: 'OTLP Telemetry', componentId: 'otel-genai-telemetry' }
    ],
    primaryComponent: 'durable-queue-idempotency',
    codeAnalogy: 'await pgTx.checkpoint(runId, idempotencyKey); otlp.export(span);'
  }
};

export function mountMicroSimulator(container: HTMLElement, simId: MicroSimId): void {
  const spec = MICRO_SIMS[simId];
  let activePartId = spec.primaryComponent;

  const render = () => {
    container.innerHTML = `
      <div class="msim-card">
        <div class="msim-head">
          <div>
            <div class="msim-title">${escapeHtml(spec.title)}</div>
            <div class="msim-sub">${escapeHtml(spec.subtitle)}</div>
          </div>
          <div class="msim-btn-group">
            <button class="btn-ghost msim-export-btn" type="button">⬇ Export SVG</button>
            <button class="btn-primary msim-seq-btn" type="button">▶ Assemble All Parts</button>
          </div>
        </div>
        <div class="msim-assembly-rail">
          <span class="rail-label">Interlocking Parts:</span>
          ${spec.assembledParts
            .map(
              (p, i) => `
            <button class="rail-part-btn ${p.componentId === activePartId ? 'is-active' : ''}" data-cid="${p.componentId}" type="button">
              ${i + 1}. ${escapeHtml(p.label)}
            </button>
            ${i < spec.assembledParts.length - 1 ? '<span class="rail-link">➔</span>' : ''}
          `
            )
            .join('')}
        </div>
        <div class="msim-stage msim-svg-stage"></div>
        <pre class="msim-code"><code>${escapeHtml(spec.codeAnalogy)}</code></pre>
      </div>
    `;

    const stage = container.querySelector('.msim-svg-stage') as HTMLElement;
    mountVisualComponent(stage, activePartId);
    animate(container.querySelectorAll('.rail-part-btn'), {
      translateY: [5, 0],
      opacity: [0.5, 1],
      duration: 340
    });

    container.querySelector('.msim-seq-btn')?.addEventListener('click', () => {
      let step = 0;
      const cycle = () => {
        if (!container.isConnected) return;
        activePartId = spec.assembledParts[step].componentId;
        render();
        step += 1;
        if (step < spec.assembledParts.length) {
          window.setTimeout(cycle, 1100);
        }
      };
      cycle();
    });

    container.querySelector('.msim-export-btn')?.addEventListener('click', () => {
      downloadComponentSvg(activePartId);
    });

    container.querySelectorAll('.rail-part-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        activePartId = (e.currentTarget as HTMLElement).dataset.cid as VisualComponentId;
        render();
      });
    });
  };

  render();
}
