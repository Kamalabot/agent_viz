/**
 * ============================================================================
 * MODULE: src/visuals/LayerDeepDiveView.ts
 * ============================================================================
 *
 * ARCHITECTURAL ROLE:
 * Interactive full-detail **7-Layer Pipeline Explorer** opened when clicking
 * any layer header or node card. Connects each layer stage directly to:
 *   - Our 20-part realistic SVG visual library (`src/components/registry.ts`)
 *   - Our HiDPI PixiJS v8 LLM & Hardware pipeline (`LlmPipelinePixiSimulator`)
 *   - Linked External System Hardware Stacks (`SystemsAtlasView`)
 *   - Standalone `.svg` export!
 * ============================================================================
 */

import { animate } from 'animejs';
import { VISUAL_COMPONENT_MAP, mountVisualComponent, type VisualComponentId } from '../components/registry';
import { escapeHtml } from '../core/glossary';
import { SYSTEM_LAYERS, type SystemLayer } from '../core/types';
import { LAYER_COMPARTMENTS } from '../swimlane/layerInternals';
import type { ExternalSystemId } from '../systems/systemModels';
import { LlmPipelinePixiSimulator } from './llmSimulatorPixi';

export interface LayerStageSpec {
  id: string;
  stepNo: number;
  title: string;
  inputShape: string;
  outputShape: string;
  purpose: string;
  deepMechanic: string;
  componentId: VisualComponentId;
}

export const LAYER_PIPELINES: Record<SystemLayer, LayerStageSpec[]> = {
  client: [
    {
      id: 'c_input',
      stepNo: 1,
      title: 'Input / Gateway Trigger',
      inputShape: 'Keystroke / Chat / Webhook',
      outputShape: 'UTF-8 Event Envelope',
      purpose: 'Captures human keystrokes, Telegram/Slack chats, or GitHub webhook events.',
      deepMechanic: 'Gateways enforce DM pairing or HMAC-SHA256 before waking agent loops.',
      componentId: 'gateway-adapters'
    },
    {
      id: 'c_lsp',
      stepNo: 2,
      title: 'IDE Buffer & LSP Diagnostics',
      inputShape: 'Editor AST + Errors',
      outputShape: 'Diagnostic[] Context',
      purpose: 'Reads real-time compiler errors (`TS2345`) and cursor lines locally.',
      deepMechanic: 'LSP runs out-of-process over JSON-RPC so typing stays 60–120 FPS.',
      componentId: 'ide-lsp-bridge'
    },
    {
      id: 'c_ipc',
      stepNo: 3,
      title: 'Extension Host -> IPC Pipe',
      inputShape: 'Context Bundle',
      outputShape: 'Named Pipe Frame',
      purpose: 'Serializes prompt + LSP metadata cleanly across process boundaries.',
      deepMechanic: 'Zero UI-thread stalls during long inference or tool runs.',
      componentId: 'os-ipc-fs-watcher'
    },
    {
      id: 'c_render',
      stepNo: 4,
      title: 'Inline Diff & Approval UI',
      inputShape: 'Proposed Patch Hunk',
      outputShape: 'Approve / Reject',
      purpose: 'Presents side-by-side diffs to developer for WAIT_APPROVAL gates.',
      deepMechanic: 'Prevents blind disk overwrites in Agentic IDE mode.',
      componentId: 'ide-lsp-bridge'
    }
  ],

  os: [
    {
      id: 'o_sock',
      stepNo: 1,
      title: 'ConPTY & conhost VT100',
      inputShape: 'hInput / hOutput Pipes',
      outputShape: 'VT100 / ANSI Stream',
      purpose: 'CreatePseudoConsole bridges interactive shells (`pwsh`/`bash`) to harnesses.',
      deepMechanic: 'conhost.exe translates Win32 console APIs <-> standard VT100 escape sequences.',
      componentId: 'conpty-architecture'
    },
    {
      id: 'o_key',
      stepNo: 2,
      title: 'DPAPI / Keychain Hydration',
      inputShape: 'Disk Encrypted Blob',
      outputShape: 'Host RAM Bearer Token',
      purpose: 'Decrypts API keys strictly in Host RAM; strips them from Sandbox env.',
      deepMechanic: 'Uses Windows DPAPI (`CryptUnprotectData`), macOS Keychain, or Linux libsecret.',
      componentId: 'keychain-dpapi-vault'
    },
    {
      id: 'o_iso',
      stepNo: 3,
      title: 'Git Worktree & VM Isolation',
      inputShape: 'Spawn Request',
      outputShape: 'Isolated Worktree / PID',
      purpose: 'Gives parallel Swarm coders isolated worktrees sharing one `.git` store.',
      deepMechanic: 'Prevents race conditions while keeping disk overhead minimal.',
      componentId: 'git-worktree-isolation'
    },
    {
      id: 'o_fswatch',
      stepNo: 4,
      title: 'Kernel FS Watcher Ring',
      inputShape: 'Atomic Rename',
      outputShape: 'ReadDirChangesW / inotify',
      purpose: 'Wakes LSP and Tree-sitter immediately after an edit hits disk.',
      deepMechanic: 'Push-based kernel notification eliminates directory polling.',
      componentId: 'os-ipc-fs-watcher'
    }
  ],

  harness: [
    {
      id: 'h_load',
      stepNo: 1,
      title: 'Hermes Memory & Rules Loader',
      inputShape: 'AGENTS.md / MEMORY.md',
      outputShape: 'Pinned Markdown Context',
      purpose: 'Pins tiny durable facts (~950 tok) + queries SQLite FTS5 only on demand.',
      deepMechanic: 'Avoids context rot while learning reusable self-authored skills.',
      componentId: 'hermes-memory-skill-forge'
    },
    {
      id: 'h_pack',
      stepNo: 2,
      title: 'Byte-0 Prefix Packer',
      inputShape: 'Rules + Tools + Tail',
      outputShape: 'Cache-Aligned Prompt[]',
      purpose: 'Freezes leading prompt bytes so RadixAttention hits 100% of static prefix.',
      deepMechanic: 'Appends volatile tool outputs strictly at the tail.',
      componentId: 'prompt-prefix-packer'
    },
    {
      id: 'h_gate',
      stepNo: 3,
      title: 'Deterministic Policy Gate',
      inputShape: 'stop_reason=tool_use',
      outputShape: 'AUTO / WAIT_APPROVAL',
      purpose: 'Evaluates deterministic security policies before executing OS or SaaS calls.',
      deepMechanic: 'Auto-allows read-only & MicroVM runs; suspends host mutations.',
      componentId: 'policy-permission-gate'
    },
    {
      id: 'h_compact',
      stepNo: 4,
      title: '80% Context Compactor',
      inputShape: 'Context >= 80% Limit',
      outputShape: 'Evicted Turns + Summary',
      purpose: 'Compresses sprawling middle stdout logs without dropping rules.',
      deepMechanic: 'Reclaims headroom to survive long multi-turn debugging runs.',
      componentId: 'context-compactor'
    }
  ],

  llm: [
    {
      id: 'm_tok',
      stepNo: 1,
      title: '1. BPE Subword Tokenizer',
      inputShape: 'UTF-8 String',
      outputShape: 'Integer Token IDs[]',
      purpose: 'Splits prompt text into Byte-Pair subwords mapped to vocabulary IDs.',
      deepMechanic: 'Models process integer IDs like `[4129, 38912, 8821]`, never raw strings.',
      componentId: 'bpe-tokenizer'
    },
    {
      id: 'm_emb',
      stepNo: 2,
      title: '2. Embeddings & RoPE',
      inputShape: 'Integer IDs',
      outputShape: 'Float Matrix [N x d]',
      purpose: 'Looks up dense semantic vectors and rotates positions with RoPE.',
      deepMechanic: 'Encodes token meaning and relative syntax distance in HBM memory.',
      componentId: 'embeddings-rope'
    },
    {
      id: 'm_attn',
      stepNo: 3,
      title: '3. RadixAttention + Paged HBM',
      inputShape: 'Prefix Tree + Tail',
      outputShape: 'Contextual Hidden State',
      purpose: 'Reuses frozen GPU KV pages via Radix Tree; computes Q·K·V only on new tail.',
      deepMechanic: 'vLLM PagedAttention keeps GPU HBM fragmentation under 4%.',
      componentId: 'paged-radix-kv-cache'
    },
    {
      id: 'm_logits',
      stepNo: 4,
      title: '4. Prefill/Decode + Logits',
      inputShape: 'Hidden Vector',
      outputShape: 'Softmax Probabilities',
      purpose: 'Projects hidden state across ~100k vocab logits and samples with T/top-p.',
      deepMechanic: 'Disaggregated Prefill -> RDMA KV -> Decode GPUs prevent tail latency spikes.',
      componentId: 'prefill-decode-disagg'
    },
    {
      id: 'm_sse',
      stepNo: 5,
      title: '5. SSE Detokenizer & Stop Gate',
      inputShape: 'Sampled Token ID',
      outputShape: 'SSE Delta + tool_use',
      purpose: 'Streams UTF-8 chunks over HTTPS until stop_reason triggers tool execution.',
      deepMechanic: 'Emits structured JSON arguments cleanly back to Harness.',
      componentId: 'prefill-decode-disagg'
    }
  ],

  sandbox: [
    {
      id: 's_mount',
      stepNo: 1,
      title: 'overlay2 CoW + Jailer',
      inputShape: 'Container RootFS',
      outputShape: 'Jailed Host Namespace',
      purpose: 'Stacks disposable CoW filesystem jailed by cgroups v2 & seccomp-bpf.',
      deepMechanic: 'Blocks dangerous host syscalls before reaching kernel.',
      componentId: 'firecracker-sandbox-vm'
    },
    {
      id: 's_ast',
      stepNo: 2,
      title: 'Tree-sitter AST Repo Map',
      inputShape: '184 Source Files',
      outputShape: '2.4k-Token Symbol Map',
      purpose: 'Builds incremental syntax trees to map dependencies without context bloat.',
      deepMechanic: 'Ranks cross-file references via graph centrality.',
      componentId: 'tree-sitter-ast-diff'
    },
    {
      id: 's_exec',
      stepNo: 3,
      title: 'Firecracker MicroVM (/dev/kvm)',
      inputShape: 'virtio-vsock Command',
      outputShape: 'stdout / Exit Code',
      purpose: 'Executes untrusted tests inside an independent guest Linux kernel.',
      deepMechanic: '125ms boot + <5 MiB overhead; hypervisor wall prevents escapes.',
      componentId: 'firecracker-sandbox-vm'
    },
    {
      id: 's_patch',
      stepNo: 4,
      title: 'SEARCH/REPLACE Patch Engine',
      inputShape: 'Anchored Diff Hunk',
      outputShape: 'Atomic Disk Update',
      purpose: 'Applies minimal byte-anchored edits rather than rewriting whole files.',
      deepMechanic: 'Slashes output token latency and avoids truncation bugs.',
      componentId: 'tree-sitter-ast-diff'
    }
  ],

  mcp: [
    {
      id: 'p_frame',
      stepNo: 1,
      title: 'initialize & JSON-RPC 2.0',
      inputShape: 'Tool Request',
      outputShape: 'initialize / tools/list',
      purpose: 'Negotiates capabilities and binds Mcp-Session-Id (or stateless HTTP).',
      deepMechanic: 'Standardizes schema discovery across heterogeneous MCP servers.',
      componentId: 'mcp-protocol-lifecycle'
    },
    {
      id: 'p_trans',
      stepNo: 2,
      title: 'stdio Pipe vs Streamable HTTP',
      inputShape: 'NDJSON / POST /mcp',
      outputShape: 'Server Dispatch Frame',
      purpose: 'Routes frames over local child pipes or HTTP POST + SSE.',
      deepMechanic: 'Supports both single-machine local tools and cloud SaaS MCP endpoints.',
      componentId: 'mcp-protocol-lifecycle'
    },
    {
      id: 'p_adapt',
      stepNo: 3,
      title: 'Server OAuth2 & Rate Guard',
      inputShape: 'tools/call Args',
      outputShape: 'Signed SaaS API Call',
      purpose: 'Applies tenant OAuth tokens strictly server-side without LLM exposure.',
      deepMechanic: 'Enforces scoped permissions and rate backoff.',
      componentId: 'keychain-dpapi-vault'
    },
    {
      id: 'p_res',
      stepNo: 4,
      title: 'Typed content[] Result',
      inputShape: 'API / DB Response',
      outputShape: 'MCP content[] + isError',
      purpose: 'Returns clean structured payloads back to Harness tool_result slot.',
      deepMechanic: 'Allows model self-correction when isError=true.',
      componentId: 'mcp-protocol-lifecycle'
    }
  ],

  backend: [
    {
      id: 'b_wal',
      stepNo: 1,
      title: 'SQLite WAL (-wal & -shm)',
      inputShape: 'Turn / Page Writes',
      outputShape: 'Sequential WAL Frames',
      purpose: 'Appends atomic frames with salt/checksums; readers use mmap -shm lock-free.',
      deepMechanic: 'Checkpoints flush back to main .db B-Tree asynchronously.',
      componentId: 'sqlite-wal-fts5'
    },
    {
      id: 'b_idx',
      stepNo: 2,
      title: 'FTS5 Inverted Index & BM25',
      inputShape: 'session_search() MATCH',
      outputShape: 'Top-K Snippets (11ms)',
      purpose: 'Tokenizes text (trigram/unicode61) into LSM segments ranked by Okapi BM25.',
      deepMechanic: 'Powers Hermes multi-month recall without overflowing context.',
      componentId: 'sqlite-wal-fts5'
    },
    {
      id: 'b_git',
      stepNo: 3,
      title: 'Durable PG/Redis & Git Refs',
      inputShape: 'Idempotency Key / Merge',
      outputShape: 'Crash-Safe Checkpoint',
      purpose: 'Skips already-committed steps on retry and stores Git shadow rollbacks.',
      deepMechanic: 'Combines Postgres transactions, Redis Streams, and Git worktrees.',
      componentId: 'durable-queue-idempotency'
    },
    {
      id: 'b_otel',
      stepNo: 4,
      title: 'OpenTelemetry GenAI & ShareGPT',
      inputShape: 'W3C traceparent Spans',
      outputShape: 'OTLP Collector + RL JSONL',
      purpose: 'Tracks invoke_agent -> chat -> execute_tool latencies, tokens, and costs.',
      deepMechanic: 'Exports ShareGPT trajectories for Atropos RL training.',
      componentId: 'otel-genai-telemetry'
    }
  ]
};

export class LayerDeepDiveView {
  private overlayEl: HTMLElement;
  private onOpenComponent: (compId: VisualComponentId) => void;
  private onOpenExternalSystem: (sysId: ExternalSystemId) => void;
  private llmSim = new LlmPipelinePixiSimulator();
  private activeLayer: SystemLayer = 'llm';
  private activeStageIdx = 0;

  constructor(
    overlayEl: HTMLElement,
    onOpenComponent: (compId: VisualComponentId) => void,
    onOpenExternalSystem: (sysId: ExternalSystemId) => void
  ) {
    this.overlayEl = overlayEl;
    this.onOpenComponent = onOpenComponent;
    this.onOpenExternalSystem = onOpenExternalSystem;
  }

  open(layer: SystemLayer): void {
    this.llmSim.destroy();
    this.activeLayer = layer;
    this.activeStageIdx = 0;
    this.renderModal();
  }

  close(): void {
    this.llmSim.destroy();
    this.overlayEl.innerHTML = '';
  }

  private renderModal(): void {
    const meta = SYSTEM_LAYERS.find((l) => l.id === this.activeLayer)!;
    const stages = LAYER_PIPELINES[this.activeLayer];
    const activeStage = stages[this.activeStageIdx] ?? stages[0];
    const compInfo = LAYER_COMPARTMENTS[this.activeLayer];

    const layerSwitchPills = SYSTEM_LAYERS.map(
      (l) =>
        `<button class="ld-layer-pill ${l.id === this.activeLayer ? 'is-active' : ''}" data-layer="${l.id}" style="--la:${l.accentColor}" type="button">${escapeHtml(l.shortLabel)}</button>`
    ).join('');

    const extSysBtn = compInfo.externalSystemId
      ? `<button class="btn-ghost ld-ext-sys" data-sys="${compInfo.externalSystemId}" type="button">🌐 View 5-Tier Hardware/System Stack</button>`
      : '';

    this.overlayEl.innerHTML = `
      <div class="modal-backdrop" role="dialog" aria-modal="true" aria-label="Layer Deep Dive">
        <div class="modal-card layer-modal">
          <div class="modal-header">
            <div>
              <div class="ld-pills-row">${layerSwitchPills}</div>
              <h2 style="margin-top:6px;color:${meta.accentColor}">${escapeHtml(meta.shortLabel)} — ${escapeHtml(meta.title)} Internals</h2>
              <p class="modal-sub">Receiver: <b>${escapeHtml(compInfo.receiver.name)}</b> → Processor → Sender: <b>${escapeHtml(compInfo.sender.name)}</b></p>
            </div>
            <div class="modal-actions">
              ${extSysBtn}
              <button class="btn-ghost ld-export-svg" type="button">⬇ Export Layer SVG</button>
              <button class="btn-primary ld-animate-all" type="button">▶ Animate Layer</button>
              <button class="btn-ghost ld-close" type="button">✕ Close</button>
            </div>
          </div>

          <div class="ld-stages-strip">
            ${stages
              .map(
                (st, idx) => `
              <button class="ld-stage-card ${idx === this.activeStageIdx ? 'is-active' : ''}" data-sidx="${idx}" type="button" style="--la:${meta.accentColor}">
                <div class="ld-stage-title">${escapeHtml(st.title)}</div>
                <div class="ld-io"><span>In:</span> ${escapeHtml(st.inputShape)}</div>
                <div class="ld-io"><span>Out:</span> ${escapeHtml(st.outputShape)}</div>
              </button>
            `
              )
              .join('')}
          </div>

          <div class="ld-stage-body">
            <div class="ld-visual-panel">
              ${
                this.activeLayer === 'llm'
                  ? `<div class="ld-pixi-host" id="ld-llm-pixi"></div>`
                  : `<div class="ld-svg-host" id="ld-svg-stage"></div>`
              }
            </div>
            <div class="ld-info-panel">
              <div class="ld-info-badge" style="color:${meta.accentColor}">STAGE ${activeStage.stepNo} / ${stages.length}</div>
              <h3>${escapeHtml(activeStage.title)}</h3>
              <p class="ld-purpose"><strong>Purpose:</strong> ${escapeHtml(activeStage.purpose)}</p>
              <p class="ld-mech"><strong>Under the Hood:</strong> ${escapeHtml(activeStage.deepMechanic)}</p>
              <div class="ld-io-box">
                <div><strong>Input:</strong> <code>${escapeHtml(activeStage.inputShape)}</code></div>
                <div><strong>Output:</strong> <code>${escapeHtml(activeStage.outputShape)}</code></div>
              </div>
              <button class="btn-primary ld-open-lib" data-cid="${activeStage.componentId}" type="button">
                🧩 Explore "${escapeHtml(VISUAL_COMPONENT_MAP[activeStage.componentId].title)}" &amp; Export SVG
              </button>
            </div>
          </div>
        </div>
      </div>
    `;

    this.overlayEl.querySelector('.ld-close')?.addEventListener('click', () => this.close());
    this.overlayEl.querySelector('.modal-backdrop')?.addEventListener('click', (e) => {
      if (e.target === e.currentTarget) this.close();
    });

    this.overlayEl.querySelectorAll('.ld-layer-pill').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const lid = (e.currentTarget as HTMLElement).dataset.layer as SystemLayer;
        this.open(lid);
      });
    });

    this.overlayEl.querySelector('.ld-ext-sys')?.addEventListener('click', (e) => {
      const sysId = (e.currentTarget as HTMLElement).dataset.sys as ExternalSystemId;
      this.close();
      this.onOpenExternalSystem(sysId);
    });

    this.overlayEl.querySelectorAll('.ld-stage-card').forEach((card) => {
      card.addEventListener('click', (e) => {
        this.activeStageIdx = Number.parseInt((e.currentTarget as HTMLElement).dataset.sidx ?? '0', 10);
        if (this.activeLayer === 'llm') {
          this.overlayEl
            .querySelectorAll('.ld-stage-card')
            .forEach((c, i) => c.classList.toggle('is-active', i === this.activeStageIdx));
          this.updateInfoPanelOnly(stages[this.activeStageIdx]);
          this.llmSim.draw(this.activeStageIdx);
        } else {
          this.renderModal();
        }
      });
    });

    this.overlayEl.querySelector('.ld-animate-all')?.addEventListener('click', () => {
      this.runFullLayerSequence();
    });

    this.overlayEl.querySelector('.ld-export-svg')?.addEventListener('click', () => {
      this.downloadLayerPipelineSvg(meta.shortLabel, meta.title, meta.accentColor, stages);
    });

    this.overlayEl.querySelector('.ld-open-lib')?.addEventListener('click', (e) => {
      const cid = (e.currentTarget as HTMLElement).dataset.cid as VisualComponentId;
      this.close();
      this.onOpenComponent(cid);
    });

    if (this.activeLayer === 'llm') {
      const host = document.getElementById('ld-llm-pixi');
      if (host) {
        void this.llmSim.mount(host, this.activeStageIdx).catch(() => {
          mountVisualComponent(host, activeStage.componentId);
        });
      }
    } else {
      const host = document.getElementById('ld-svg-stage');
      if (host) mountVisualComponent(host, activeStage.componentId);
    }

    animate(this.overlayEl.querySelectorAll('.ld-stage-card'), {
      translateY: [8, 0],
      opacity: [0.4, 1],
      duration: 360,
      ease: 'outCubic'
    });
  }

  private updateInfoPanelOnly(stage: LayerStageSpec): void {
    const panel = this.overlayEl.querySelector('.ld-info-panel');
    if (!panel) return;
    const stages = LAYER_PIPELINES[this.activeLayer];
    panel.innerHTML = `
      <div class="ld-info-badge" style="color:#c084fc">STAGE ${stage.stepNo} / ${stages.length}</div>
      <h3>${escapeHtml(stage.title)}</h3>
      <p class="ld-purpose"><strong>Purpose:</strong> ${escapeHtml(stage.purpose)}</p>
      <p class="ld-mech"><strong>Under the Hood:</strong> ${escapeHtml(stage.deepMechanic)}</p>
      <div class="ld-io-box">
        <div><strong>Input:</strong> <code>${escapeHtml(stage.inputShape)}</code></div>
        <div><strong>Output:</strong> <code>${escapeHtml(stage.outputShape)}</code></div>
      </div>
      <button class="btn-primary ld-open-lib" data-cid="${stage.componentId}" type="button">
        🧩 Explore "${escapeHtml(VISUAL_COMPONENT_MAP[stage.componentId].title)}" &amp; Export SVG
      </button>
    `;
    panel.querySelector('.ld-open-lib')?.addEventListener('click', (e) => {
      const cid = (e.currentTarget as HTMLElement).dataset.cid as VisualComponentId;
      this.close();
      this.onOpenComponent(cid);
    });
  }

  private runFullLayerSequence(): void {
    const stages = LAYER_PIPELINES[this.activeLayer];
    let idx = 0;
    const stepNext = () => {
      if (!this.overlayEl.querySelector('.layer-modal')) return;
      this.activeStageIdx = idx;
      this.overlayEl
        .querySelectorAll('.ld-stage-card')
        .forEach((c, i) => c.classList.toggle('is-active', i === idx));
      this.updateInfoPanelOnly(stages[idx]);
      if (this.activeLayer === 'llm') {
        this.llmSim.draw(idx);
      } else {
        const host = document.getElementById('ld-svg-stage');
        if (host) mountVisualComponent(host, stages[idx].componentId);
      }
      idx += 1;
      if (idx < stages.length) {
        window.setTimeout(stepNext, 900);
      }
    };
    stepNext();
  }

  private downloadLayerPipelineSvg(shortLabel: string, title: string, accent: string, stages: LayerStageSpec[]): void {
    const boxW = 190;
    const gap = 24;
    const totalW = 32 + stages.length * boxW + (stages.length - 1) * gap;
    const nodesSvg = stages
      .map((s, i) => {
        const x = 16 + i * (boxW + gap);
        const arrow =
          i < stages.length - 1
            ? `<path d="M ${x + boxW + 2} 96 L ${x + boxW + gap - 2} 96" stroke="${accent}" stroke-width="2.5" />`
            : '';
        return `
          <rect x="${x}" y="52" width="${boxW}" height="92" rx="8" fill="#0f172a" stroke="${accent}" stroke-width="1.6" />
          <text x="${x + 12}" y="74" fill="#f8fafc" font-family="Inter, sans-serif" font-size="11" font-weight="700">${escapeHtml(s.title)}</text>
          <text x="${x + 12}" y="96" fill="#94a3b8" font-family="monospace" font-size="9.5">In: ${escapeHtml(s.inputShape.slice(0, 22))}</text>
          <text x="${x + 12}" y="114" fill="${accent}" font-family="monospace" font-size="9.5">Out: ${escapeHtml(s.outputShape.slice(0, 21))}</text>
          ${arrow}
        `;
      })
      .join('\n');

    const svg = [
      `<?xml version="1.0" encoding="UTF-8"?>`,
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalW} 170" width="${totalW * 1.4}" height="238">`,
      `  <rect width="${totalW}" height="170" rx="12" fill="#060913" />`,
      `  <text x="16" y="28" fill="${accent}" font-family="Inter, sans-serif" font-size="13" font-weight="800">${escapeHtml(shortLabel)} — ${escapeHtml(title)}</text>`,
      nodesSvg,
      `</svg>`
    ].join('\n');

    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `agentviz-layer-${this.activeLayer}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  }
}
