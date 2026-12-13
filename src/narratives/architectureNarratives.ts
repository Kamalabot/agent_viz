/**
 * ============================================================================
 * MODULE: src/narratives/architectureNarratives.ts
 * ============================================================================
 *
 * ARCHITECTURAL ROLE:
 * Deep systems-engineering narratives explaining *why* each archetype routes
 * data across User Input, OS Kernel, Harness, LLM GPU Hardware, Sandboxes,
 * MCP Servers, and Backend Databases the way it does in production.
 * ============================================================================
 */

import type { ArchetypeId } from '../core/types';

export interface ArchetypeNarrative {
  id: ArchetypeId;
  headline: string;
  realityThesis: string;
  keyDataMovements: string[];
  hardwareAndOsNotes: string[];
}

export const ARCHETYPE_NARRATIVES: Record<ArchetypeId, ArchetypeNarrative> = {
  'agentic-ide': {
    id: 'agentic-ide',
    headline: 'Low-Latency Editor Loop: Keeping the UI at 60 FPS While Tools Run',
    realityThesis:
      'An Agentic IDE (Zed, Cline) lives inside the developer’s editor session. It cannot block the UI thread for LLM streaming or shell commands, and it cannot write arbitrary edits without human diff approval.',
    keyDataMovements: [
      'Keystrokes and live Language Server (LSP) diagnostics cross an OS Named Pipe into an isolated Extension Host / Agent Harness process.',
      'Static rules (AGENTS.md) and tool schemas stay pinned at token index 0 so provider RadixAttention / KV caches reuse 6,200+ prefix tokens every turn.',
      'Proposed SEARCH/REPLACE diffs trigger a deterministic Policy Gate pause (`WAIT_APPROVAL`) until the developer clicks Approve, followed by an atomic temp-file rename and ReadDirectoryChangesW / inotify wake-up.'
    ],
    hardwareAndOsNotes: [
      'DPAPI / OS Keychain decrypts API keys into Host RAM only right before outbound TLS.',
      'Shadow Git checkpoint refs allow 1-click rollback without polluting commit history.'
    ]
  },

  'agent-coder': {
    id: 'agent-coder',
    headline: 'Autonomous Sandbox Loop: ConPTY, KVM Firewalls & 80% Context Compaction',
    realityThesis:
      'Autonomous coders (OpenCode, OpenHands, Aider) run multi-minute compile/test loops inside isolated containers or Firecracker MicroVMs—requiring aggressive Repo Maps and compaction to survive huge stdout logs.',
    keyDataMovements: [
      'Terminal input traverses Windows ConPTY (`CreatePseudoConsole` + `conhost.exe` VT100 translation) or POSIX `/dev/ptmx`.',
      'Tree-sitter compresses 184 files (~160k tokens) into a ~2.4k-token symbol map before the first LLM call.',
      'When verbose test output pushes Working Memory past 80%, the Harness invokes a compaction summarization pass, draining raw logs into Evicted storage while preserving pinned rules.'
    ],
    hardwareAndOsNotes: [
      'API keys stay outside the container/Firecracker Jailer boundary (`namespaces`, `cgroups v2`, `seccomp-bpf`, `/dev/kvm`) so untrusted code cannot exfiltrate credentials.',
      'Transcripts append sequentially to SQLite `-wal` with OpenTelemetry GenAI spans shipped via OTLP.'
    ]
  },

  'automation-app': {
    id: 'automation-app',
    headline: 'Crash-Resilient Event Orchestration: Queues, Idempotency & Strict JSON',
    realityThesis:
      'Unattended automation apps (Activepieces, Trigger.dev) have no human sitting at a keyboard—every trigger, secret decryption, LLM structured decision, and downstream Slack/Linear write must survive worker crashes cleanly.',
    keyDataMovements: [
      'External GitHub webhooks hit OS TLS sockets, pass HMAC-SHA256 verification, and write an idempotency-keyed job row into Postgres + Redis Streams before calling any LLM.',
      'Stateless workers hydrate scoped tenant OAuth tokens server-side, pull PR diffs via Streamable HTTP MCP, and constrain LLM logits via JSON Schema mode.',
      'Downstream connector steps execute in V8 isolates using per-step idempotency keys so retries never duplicate Slack messages or tickets.'
    ],
    hardwareAndOsNotes: [
      'Durable transactions and Redis consumer groups guarantee at-least-once wakeup with exact-once external side effects.',
      'W3C `traceparent` links ingress webhook -> LLM `chat` span -> `execute_tool` -> PG commit.'
    ]
  },

  'hermes-harness': {
    id: 'hermes-harness',
    headline: 'Persistent Self-Improving Harness: Lean Markdown, FTS5 Recall & Skill Forge',
    realityThesis:
      'NousResearch/hermes-agent v1.0 treats the agent as a persistent daemon decoupled from any single UI—combining tiny pinned memory files, on-demand SQLite FTS5 search, multi-channel gateways, and self-authored reusable skills.',
    keyDataMovements: [
      'Telegram/Discord/Slack/Cron messages pass DM allowlist pairing and hydrate an isolated `$HERMES_HOME` profile.',
      'Startup context stays tiny (~950 tokens) by pinning only `MEMORY.md` + `USER.md`, pulling months-old history on demand via `session_search` over SQLite FTS5 BM25.',
      'After verifying a solution in Docker/Modal/SSH, Hermes compiles a new `SKILL.md` + script, gates registration for approval, and exports ShareGPT trajectories for Atropos RL.'
    ],
    hardwareAndOsNotes: [
      'SQLite WAL + `.db-shm` mmap hash index enables lock-free concurrent FTS5 searches in ~11 ms.',
      'Model router swaps cleanly across Nous Portal, OpenRouter, Gemini, or local endpoints.'
    ]
  },

  'agent-swarm': {
    id: 'agent-swarm',
    headline: 'Parallel Swarm Isolation: Separate Context Cards & Git Worktree Concurrency',
    realityThesis:
      'Stuffing research docs, implementation edits, and test suites into one context degrades attention. Swarms (LangGraph, CrewAI, Coordinator Boards) isolate both Working Memory and OS Filesystem worktrees per worker.',
    keyDataMovements: [
      'Coordinator decomposes the goal and allocates isolated `git worktree` directories sharing one `.git` object store so parallel writers never overwrite each other.',
      'Each worker receives a clean ~1.4k-token Context Window Card containing only its scoped brief—shielded from sibling noise.',
      'Workers post distilled `@mention` handoffs onto the Swarm Message Board, triggering reactive wakeups without polling until the Verifier passes and Coordinator merges.'
    ],
    hardwareAndOsNotes: [
      'Copy-on-write Git worktrees multiply parallel execution with minimal NVMe disk overhead.',
      'Coordinator tears down ephemeral worker branches and contexts immediately after verified merge.'
    ]
  }
};
