/**
 * ============================================================================
 * MODULE: src/swimlane/layerInternals.ts
 * ============================================================================
 *
 * ARCHITECTURAL ROLE:
 * Defines the concrete **Receiver**, **Processor**, and **Sender** internals
 * rendered vertically inside every heightened layer card on the 7-Layer Canvas,
 * plus the linked External System abstraction stack ID for deep exploration.
 * ============================================================================
 */

import type { SystemLayer } from '../core/types';
import type { ExternalSystemId } from '../systems/systemModels';

export interface LayerCompartmentSpec {
  receiver: {
    name: string;
    detail: string;
  };
  processorStages: Array<{
    short: string;
    title: string;
    purpose: string;
    stageIdx: number;
  }>;
  sender: {
    name: string;
    detail: string;
  };
  externalSystemId?: ExternalSystemId;
}

export const LAYER_COMPARTMENTS: Record<SystemLayer, LayerCompartmentSpec> = {
  client: {
    receiver: {
      name: 'User & Diagnostic Ingress',
      detail: 'Captures keystrokes, webhook payloads, Telegram messages, or live IDE LSP diagnostics.'
    },
    processorStages: [
      { short: '1. Input', title: 'Input & Trigger Buffer', purpose: 'Buffers prompt text, cursor line, or webhook JSON.', stageIdx: 0 },
      { short: '2. LSP/AST', title: 'IDE Language Client', purpose: 'Attaches real-time compiler errors (e.g. TS2345).', stageIdx: 1 },
      { short: '3. Diff UI', title: 'Inline Hunk & Gate UI', purpose: 'Renders proposed diffs for explicit user approval.', stageIdx: 3 }
    ],
    sender: {
      name: 'RPC / IPC Frame Emitter',
      detail: 'Serializes user intent off the UI thread so typing stays 60–120 FPS.'
    },
    externalSystemId: 'user-ide-surface'
  },

  os: {
    receiver: {
      name: 'Syscall & Pipe Receiver',
      detail: 'Receives IPC pipes, CreatePseudoConsole streams, or incoming TLS socket packets.'
    },
    processorStages: [
      { short: '1. ConPTY', title: 'conhost.exe VT100', purpose: 'Translates Win32 console APIs <-> VT100 ANSI pipes.', stageIdx: 0 },
      { short: '2. DPAPI Key', title: 'Keychain / DPAPI Vault', purpose: 'Decrypts user secrets into Host RAM only (never sandbox).', stageIdx: 1 },
      { short: '3. Isolate', title: 'Worktree / KVM / Jailer', purpose: 'Allocates isolated git worktrees or container cgroups.', stageIdx: 2 },
      { short: '4. FSWatch', title: 'ReadDirChangesW / inotify', purpose: 'Pushes kernel disk write events to wake LSP.', stageIdx: 3 }
    ],
    sender: {
      name: 'Host Env & Pipe Egress',
      detail: 'Streams stdin/stdout pipes, mounted worktree handles, or RAM Bearer headers.'
    },
    externalSystemId: 'os-hardware'
  },

  harness: {
    receiver: {
      name: 'Event / SSE / Tool Receiver',
      detail: 'Accepts user/gateway envelopes, streaming model tool_use JSON, and sandbox stdout.'
    },
    processorStages: [
      { short: '1. Rules/MD', title: 'AGENTS / MEMORY.md Loader', purpose: 'Hydrates lean rules and persistent markdown facts.', stageIdx: 0 },
      { short: '2. KV Pack', title: 'Byte-0 Prefix Packer', purpose: 'Orders static prefix first for Radix/KV Cache hits.', stageIdx: 1 },
      { short: '3. Policy Gate', title: 'Deterministic Policy Gate', purpose: 'Auto-allows safe reads/VMs; pauses disk/cron writes.', stageIdx: 2 },
      { short: '4. Compact', title: '80% Context Compactor', purpose: 'Summarizes noisy middle logs to preserve headroom.', stageIdx: 3 }
    ],
    sender: {
      name: 'Prompt & Tool Dispatcher',
      detail: 'Dispatches prefix-aligned HTTPS prompts, tool calls, or Swarm @mentions.'
    }
  },

  llm: {
    receiver: {
      name: 'TLS Gateway & BPE Tokenizer',
      detail: 'Validates API auth and splits UTF-8 prompt bytes into integer vocabulary Token IDs.'
    },
    processorStages: [
      { short: '1. Tok->IDs', title: 'BPE Subword Tokenizer', purpose: 'Maps text chunks into integer IDs [4129, 38912...].', stageIdx: 0 },
      { short: '2. Vec+RoPE', title: 'Embeddings & RoPE', purpose: 'Looks up d-dim float vectors + positional angles.', stageIdx: 1 },
      { short: '3. KV+Attn', title: 'Paged/RadixAttention + HBM', purpose: 'Reuses frozen prefix KV blocks; runs Q·K·V on tail.', stageIdx: 2 },
      { short: '4. Logits', title: 'Logits, Softmax & Sampling', purpose: 'Scores ~100k vocab logits, applies T/top-p sampling.', stageIdx: 3 }
    ],
    sender: {
      name: 'SSE Detokenizer & Stop Gate',
      detail: 'Streams UTF-8 deltas over text/event-stream until stop_reason=tool_use or end_turn.'
    },
    externalSystemId: 'llm-cloud'
  },

  sandbox: {
    receiver: {
      name: 'virtio-vsock / Exec Receiver',
      detail: 'Receives command/patch payloads across container or Firecracker MicroVM boundaries.'
    },
    processorStages: [
      { short: '1. overlay2', title: 'CoW RootFS / Worktree', purpose: 'Mounts disposable layered filesystem snapshot.', stageIdx: 0 },
      { short: '2. AST/rg', title: 'Tree-sitter + Ripgrep', purpose: 'Builds compact symbol map (2.4k tok) in milliseconds.', stageIdx: 1 },
      { short: '3. Guest VM', title: 'Isolated Shell / pytest', purpose: 'Executes untrusted code inside guest kernel.', stageIdx: 2 },
      { short: '4. Patch', title: 'SEARCH/REPLACE Diff', purpose: 'Applies byte-anchored edits or self-authored skills.', stageIdx: 3 }
    ],
    sender: {
      name: 'stdout / ExitCode / Diff Egress',
      detail: 'Returns captured ANSI output, test pass/fail exit codes, and clean git diffs.'
    },
    externalSystemId: 'sandbox-vm'
  },

  mcp: {
    receiver: {
      name: 'stdio / Streamable HTTP Ingress',
      detail: 'Receives JSON-RPC 2.0 frames (initialize, tools/list, tools/call) + Mcp-Session-Id.'
    },
    processorStages: [
      { short: '1. Lifecycle', title: 'JSON-RPC Handshake', purpose: 'Validates capability discovery & session headers.', stageIdx: 0 },
      { short: '2. Transport', title: 'stdio / HTTP+SSE Mux', purpose: 'Isolates server child process or remote TLS endpoint.', stageIdx: 1 },
      { short: '3. OAuth2', title: 'Server Scope & Rate Guard', purpose: 'Attaches OAuth tokens server-side (zero LLM leak).', stageIdx: 2 },
      { short: '4. Handler', title: 'SaaS / Repo / DB Call', purpose: 'Runs GitHub, Slack, Linear, or DB adapter logic.', stageIdx: 3 }
    ],
    sender: {
      name: 'Typed content[] Result Emitter',
      detail: 'Serializes structured MCP result blocks + isError flag back to the harness.'
    },
    externalSystemId: 'mcp-ecosystem'
  },

  backend: {
    receiver: {
      name: 'Tx / WAL / OTLP Receiver',
      detail: 'Accepts turn transcripts, idempotency keys, Swarm @mentions, and W3C traceparent spans.'
    },
    processorStages: [
      { short: '1. -wal/-shm', title: 'SQLite WAL + mmap Index', purpose: 'Appends frames to .db-wal; lock-free reads via .db-shm.', stageIdx: 0 },
      { short: '2. FTS5 BM25', title: 'Inverted Index & Trigram', purpose: 'Indexes %_data/%_idx for sub-15ms session_search.', stageIdx: 1 },
      { short: '3. Git/Queue', title: 'Shadow Refs / PG+Redis', purpose: 'Commits checkpoints, worktree merges, & durable jobs.', stageIdx: 2 },
      { short: '4. OTLP', title: 'OpenTelemetry & ShareGPT', purpose: 'Ships GenAI spans + exports RL training trajectories.', stageIdx: 3 }
    ],
    sender: {
      name: 'FTS5 Recall & Checkpoint Out',
      detail: 'Returns BM25 memory snippets, wakes Swarm workers, or confirms durable persistence.'
    },
    externalSystemId: 'backend-storage'
  }
};
