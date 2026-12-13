/**
 * ============================================================================
 * MODULE: src/core/glossary.ts
 * ============================================================================
 *
 * ARCHITECTURAL ROLE:
 * Powers "zero-context-switching" learning across the entire AgentViz UI.
 * Whenever technical terms like `IPC`, `KV Cache`, `ConPTY`, `JSON-RPC`,
 * `SQLite FTS5`, `Compaction`, `Tree-sitter`, or `MEMORY.md` appear inside
 * swimlane nodes, step banners, or inspector tabs, this registry enables:
 *   1. Instant hover tooltips (`GlossaryTooltip.ts`) explaining what it is,
 *      how data moves, and why it matters.
 *   2. Direct 1-click links into the corresponding live Micro-Simulation
 *      (`MicroSimLibrary.ts`) when available.
 *
 * WHY INLINE CONCEPT ANNOTATION?
 * Students and engineers learning agent architectures shouldn't have to open
 * another browser tab to look up `ConPTY` or `KV Prefix Cache`. Annotating
 * known terms dynamically with `<span class="concept-chip" data-concept="...">`
 * keeps explanations right under the cursor.
 * ============================================================================
 */

import type { MicroSimId } from './types';

export interface ConceptEntry {
  id: string;
  term: string;
  category: 'OS Boundary' | 'Memory & Cache' | 'Harness Loop' | 'Protocol & Bus' | 'Backend & State' | 'Swarm';
  /** One-sentence plain-English explanation. */
  summary: string;
  /** Exact mechanics of how bytes/tokens move here. */
  mechanics: string;
  /** Practical analogy or engineering impact. */
  whyItMatters: string;
  /** Optional interactive visual simulator ID in `MicroSimLibrary.ts`. */
  microSim?: MicroSimId;
  /** Case-insensitive aliases matched automatically inside prose. */
  aliases: string[];
}

/**
 * Comprehensive glossary of systems, OS, LLM, harness, and backend terms.
 */
export const CONCEPT_GLOSSARY: Record<string, ConceptEntry> = {
  IPC: {
    id: 'IPC',
    term: 'IPC (Inter-Process Communication)',
    category: 'OS Boundary',
    summary: 'OS-managed channel (Named Pipes on Windows, Unix Domain Sockets, or stdio) letting two separate processes exchange structured messages.',
    mechanics: 'An IDE extension host or Electron UI serializes editor state, cursor position, and LSP errors into JSON-RPC frames over a kernel pipe to the agent harness process.',
    whyItMatters: 'Prevents a hung AI loop or noisy tool subprocess from freezing the IDE UI thread.',
    microSim: 'LSP_IPC',
    aliases: ['IPC', 'Named Pipe', 'Unix Socket', 'Extension Host']
  },
  CONPTY: {
    id: 'CONPTY',
    term: 'ConPTY / POSIX PTY (Pseudo-Terminal)',
    category: 'OS Boundary',
    summary: 'An OS-level virtual terminal bridge allowing an agent harness to spawn interactive CLI shells and read ANSI output safely.',
    mechanics: 'The harness allocates a pseudo-terminal (`ConPTY` on Windows 10+, `/dev/ptmx` on Linux/macOS), streams `stdin` commands, and captures `stdout`/`stderr` + exit codes.',
    whyItMatters: 'Lets agent coders run interactive compilers, test runners, and git commands just like a human sitting at a keyboard.',
    microSim: 'CONPTY_SANDBOX',
    aliases: ['ConPTY', 'PTY', 'pseudo-terminal']
  },
  FS_WATCHER: {
    id: 'FS_WATCHER',
    term: 'OS File System Watcher',
    category: 'OS Boundary',
    summary: 'Kernel notification hook (`ReadDirectoryChangesW` on Windows, `inotify` on Linux) that alerts the IDE/harness when files change on disk.',
    mechanics: 'Instead of polling thousands of files, the OS pushes change events to the IDE and Tree-sitter index whenever a patch or external `git checkout` modifies disk state.',
    whyItMatters: 'Keeps the agent repo map and IDE diagnostics synchronized in milliseconds after edits.',
    aliases: ['FS Watcher', 'ReadDirectoryChangesW', 'inotify']
  },
  KEYCHAIN: {
    id: 'KEYCHAIN',
    term: 'OS Keychain & Scoped Secret Injection',
    category: 'OS Boundary',
    summary: 'Secure host credential vault (Windows Credential Manager, macOS Keychain, or encrypted vault) injecting API keys at runtime.',
    mechanics: 'Secrets are hydrated into process memory or isolated connector headers right before outbound TLS calls—never written into prompt text or git commits.',
    whyItMatters: 'Stops LLMs from accidentally leaking API keys inside generated code, logs, or prompt traces.',
    aliases: ['Keychain', 'Secret Vault', 'Secret Injection']
  },
  KV_CACHE: {
    id: 'KV_CACHE',
    term: 'KV Prompt Prefix Cache',
    category: 'Memory & Cache',
    summary: 'Inference-server optimization that reuses precomputed Key-Value attention tensors for identical leading prompt tokens.',
    mechanics: 'Because the harness pins static rules (`AGENTS.md` / `MEMORY.md`) and tool schemas at byte 0, subsequent turns only compute attention on newly appended messages.',
    whyItMatters: 'Cuts latency by up to 80% and cached input token costs by ~75–90% in multi-turn coding loops.',
    microSim: 'KV_CACHE',
    aliases: ['KV Cache', 'KV Prefix Cache', 'Prompt Cache', 'Cached Prefix']
  },
  SSE: {
    id: 'SSE',
    term: 'SSE (Server-Sent Events) Token Stream',
    category: 'Protocol & Bus',
    summary: 'Long-lived HTTP response stream pushing incremental model tokens, thinking deltas, and tool-call JSON fragments in real time.',
    mechanics: 'Over one TLS connection (`Content-Type: text/event-stream`), the provider emits `delta` events until `stop_reason` signals either `end_turn` or `tool_use`.',
    whyItMatters: 'Enables responsive streaming UIs and lets harnesses begin parsing tool arguments immediately on completion.',
    aliases: ['SSE', 'text/event-stream', 'Token Stream']
  },
  TOOL_USE: {
    id: 'TOOL_USE',
    term: 'Structured Tool Call (`tool_use`)',
    category: 'Harness Loop',
    summary: 'The model halting natural-language generation to emit a strict JSON payload requesting an external function call.',
    mechanics: 'The harness injects JSON Schemas into the prompt, detects `stop_reason: tool_use`, validates arguments, runs the tool, and feeds `tool_result` back as the next user-role turn.',
    whyItMatters: 'This request-execute-inject loop is the heartbeat turning a static LLM into an active agent.',
    aliases: ['tool_use', 'tool_result', 'Tool Call']
  },
  MCP_JSONRPC: {
    id: 'MCP_JSONRPC',
    term: 'MCP (Model Context Protocol) over JSON-RPC 2.0',
    category: 'Protocol & Bus',
    summary: 'Open standard connecting any AI harness to external tools, resources, and prompts over `stdio` pipes or Streamable HTTP.',
    mechanics: 'The harness (MCP Client) sends `{"jsonrpc":"2.0","method":"tools/call",...}` to an isolated MCP Server process, decoupling third-party integrations from harness core code.',
    whyItMatters: 'Write one MCP server (GitHub, Postgres, Slack, Browser) and reuse it across Claude Code, OpenCode, Cline, Hermes, and Activepieces.',
    microSim: 'MCP_JSONRPC',
    aliases: ['MCP', 'JSON-RPC', 'Streamable HTTP', 'mcp_call']
  },
  LSP: {
    id: 'LSP',
    term: 'LSP (Language Server Protocol)',
    category: 'OS Boundary',
    summary: 'Standard protocol between an IDE and compiler/type-checker processes providing real-time syntax errors, types, and symbol definitions.',
    mechanics: 'After the agent writes a patch to disk, the Language Server recomputes type diagnostics and feeds exact line/column compiler errors straight back into the harness.',
    whyItMatters: 'Gives Agentic IDEs immediate ground-truth verification before the user even runs a build.',
    microSim: 'LSP_IPC',
    aliases: ['LSP', 'Diagnostics']
  },
  TREE_SITTER: {
    id: 'TREE_SITTER',
    term: 'Tree-sitter AST & Repo Map',
    category: 'Harness Loop',
    summary: 'Incremental parser extracting function/class signatures into a compact symbol graph rather than dumping entire files into context.',
    mechanics: 'Builds Concrete Syntax Trees locally in milliseconds and ranks referenced symbols (PageRank-style) into a ~2k-token Repo Map.',
    whyItMatters: 'Gives coding agents global repository awareness at a tiny fraction of raw file token cost.',
    aliases: ['Tree-sitter', 'Repo Map', 'AST']
  },
  COMPACTION: {
    id: 'COMPACTION',
    term: 'Context Compaction / Summarization',
    category: 'Memory & Cache',
    summary: 'Automatic pruning step triggered near the context ceiling (~80%) that compresses old raw tool outputs into a dense summary.',
    mechanics: 'Pinned rules and recent turns stay intact while bulky middle turns (e.g., 12k tokens of test stdout) are summarized into ~800 tokens, restoring headroom.',
    whyItMatters: 'Allows long-running tasks to survive dozens of iterations without overflowing the model context window or degrading attention.',
    microSim: 'COMPACTION',
    aliases: ['Compaction', 'Context Compaction', 'COMPACT_RANGE']
  },
  PERMISSION_GATE: {
    id: 'PERMISSION_GATE',
    term: 'Permission & Policy Gate',
    category: 'Harness Loop',
    summary: 'Deterministic security checkpoint in the harness that intercepts side-effecting tool calls before touching disk, shell, or external APIs.',
    mechanics: 'Evaluates policy rules (read-only allowlist vs. destructive bash/write). In interactive modes, suspends the ReAct FSM in `GATE_WAITING` until the user approves.',
    whyItMatters: 'An LLM is probabilistic; the Policy Gate is the deterministic firewall protecting your OS and production credentials.',
    aliases: ['Permission Gate', 'Policy Gate', 'WAIT_APPROVAL', 'Approval Gate']
  },
  MICROVM: {
    id: 'MICROVM',
    term: 'Isolated Sandbox (Docker / MicroVM)',
    category: 'OS Boundary',
    summary: 'Ephemeral containerized or virtualized OS environment isolating untrusted agent shell execution from the developer host.',
    mechanics: 'Mounts only the workspace overlay via container socket or cloud sandbox (Docker, Modal, Daytona), enforcing CPU/RAM/network limits.',
    whyItMatters: 'Enables `SANDBOX_AUTO` autonomy—agents can install dependencies and run risky commands safely.',
    microSim: 'CONPTY_SANDBOX',
    aliases: ['MicroVM', 'Docker', 'Sandbox']
  },
  MEMORY_MD: {
    id: 'MEMORY_MD',
    term: 'Hermes Dual-Tier Memory (`MEMORY.md` / `USER.md`)',
    category: 'Memory & Cache',
    summary: 'Human-readable persistent markdown files used by Hermes Agent to keep core facts and preferences pinned leanly across restarts.',
    mechanics: 'Instead of injecting giant historical chat logs into every prompt, Hermes injects small curated markdown files and fetches older sessions only on demand.',
    whyItMatters: 'Eliminates amnesia across sessions while keeping baseline token cost and latency rock-bottom.',
    microSim: 'HERMES_MEMORY_SKILL',
    aliases: ['MEMORY.md', 'USER.md', 'HERMES_HOME']
  },
  SQLITE_FTS5: {
    id: 'SQLITE_FTS5',
    term: 'SQLite FTS5 (`session_search` / WAL)',
    category: 'Backend & State',
    summary: 'Embedded full-text search database storing full agent transcripts and enabling fast keyword/BM25 recall via tool calls.',
    mechanics: 'Every turn writes atomically to SQLite in WAL mode. When historical context is needed, the agent invokes `session_search` to pull only matching snippets.',
    whyItMatters: 'Zero-infrastructure local persistence with instant full-text search across thousands of past sessions.',
    microSim: 'HERMES_MEMORY_SKILL',
    aliases: ['SQLite FTS5', 'SQLite', 'session_search', 'WAL']
  },
  SELF_SKILL: {
    id: 'SELF_SKILL',
    term: 'Self-Authoring Skill Loop',
    category: 'Harness Loop',
    summary: 'Hermes harness capability where the agent abstracts a newly solved multi-step workflow into a reusable, versioned skill script.',
    mechanics: 'The harness writes a structured skill definition + script, tests it in the sandbox, passes an approval gate, and registers it for future tasks.',
    whyItMatters: 'Turns one-off problem solving into compounding institutional capability across runs.',
    microSim: 'HERMES_MEMORY_SKILL',
    aliases: ['Self-Authoring Skill', 'Skill Registry', 'SKILL_WRITE']
  },
  SHAREGPT_RL: {
    id: 'SHAREGPT_RL',
    term: 'ShareGPT / Atropos Trajectory Export',
    category: 'Backend & State',
    summary: 'Structured export of tool-use conversations and outcomes into open training datasets or reinforcement learning environments.',
    mechanics: 'Hermes logs complete state-action-reward trajectories in ShareGPT JSONL format so open-source models can be fine-tuned on real harness runs.',
    whyItMatters: 'Closes the MLOps loop: production agent runs become training fuel for stronger open-weight models.',
    aliases: ['ShareGPT', 'Atropos', 'Trajectory Export']
  },
  GIT_WORKTREE: {
    id: 'GIT_WORKTREE',
    term: 'Git Worktree / Shadow Checkpoint',
    category: 'Backend & State',
    summary: 'Lightweight parallel working directory or hidden commit snapshot letting agents edit safely with instant rollback.',
    mechanics: 'IDE harnesses snapshot before edits for 1-click undo; Swarm coordinators spawn isolated `git worktree` copies per coding worker so parallel edits never collide.',
    whyItMatters: 'Provides deterministic rollback and conflict-free multi-agent parallelism using native Git primitives.',
    microSim: 'GIT_WORKTREE_SWARM',
    aliases: ['Git Worktree', 'Git Checkpoint', 'Shadow Checkpoint', 'worktree']
  },
  SWARM_BOARD: {
    id: 'SWARM_BOARD',
    term: 'Shared Swarm Board & Reactive Wakeup',
    category: 'Swarm',
    summary: 'Event-driven message bus where a Coordinator and Workers post `@mention` updates and handoffs without busy-wait polling.',
    mechanics: 'Each worker runs with an isolated context window (`context_owner`). Posting a result to the board triggers an async wakeup for the addressed agent only.',
    whyItMatters: 'Prevents N-way context pollution while enabling concurrent research, coding, and verification.',
    microSim: 'GIT_WORKTREE_SWARM',
    aliases: ['Swarm Board', 'Reactive Wakeup', '@mention']
  },
  DURABLE_QUEUE: {
    id: 'DURABLE_QUEUE',
    term: 'Durable Queue & Idempotency Key',
    category: 'Backend & State',
    summary: 'Crash-resilient job log (Postgres / Redis Streams) ensuring multi-step automation workflows resume cleanly without duplicate side effects.',
    mechanics: 'Each step persists a checkpoint and unique idempotency key before invoking external APIs; if a worker crashes mid-run, another worker replays safely from the last checkpoint.',
    whyItMatters: 'Essential for unattended automation apps sending real Slack messages, tickets, or payments.',
    microSim: 'DURABLE_QUEUE',
    aliases: ['Durable Queue', 'Idempotency', 'Postgres/Redis', 'Redis']
  },
  OTEL: {
    id: 'OTEL',
    term: 'OpenTelemetry (OTel) Cost & Trace Logs',
    category: 'Backend & State',
    summary: 'Standardized distributed tracing spans recording per-step latency, token counts, cache hit ratios, and model costs.',
    mechanics: 'Every harness turn emits structured OTLP spans linking User trigger -> LLM inference -> Tool execution -> DB commit.',
    whyItMatters: 'Makes non-deterministic AI systems observable, debuggable, and cost-auditable in production.',
    aliases: ['OTel', 'OpenTelemetry', 'OTLP']
  },
  SEARCH_REPLACE: {
    id: 'SEARCH_REPLACE',
    term: 'SEARCH/REPLACE Diff Block',
    category: 'Harness Loop',
    summary: 'Targeted edit format where the LLM outputs only the changed lines + surrounding anchor rather than rewriting an entire file.',
    mechanics: 'A deterministic patch applier locates the exact anchor in the file, validates uniqueness, and applies the minimal byte delta.',
    whyItMatters: 'Saves massive output token cost, cuts latency, and avoids accidental truncation on large files.',
    aliases: ['SEARCH/REPLACE', 'Diff Block', 'replace_file_content']
  }
};

/**
 * Escapes HTML special characters so prose from user-authored traces cannot
 * inject unsafe markup when we highlight concept chips.
 */
export function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Scans plain prose (e.g. a step's `detail` or `os_event`) and wraps the first
 * match of any known glossary alias in an interactive `<span class="concept-chip">`.
 *
 * Why wrap safely after `escapeHtml`?
 * We escape all text first, then replace matched aliases with controlled spans,
 * preventing XSS even when users paste arbitrary custom JSON traces.
 */
export function annotateConceptsInHtml(text: string): string {
  const safe = escapeHtml(text);
  // Build a sorted alias list (longest first) so `SQLite FTS5` matches before `SQLite`.
  const aliasPairs: Array<{ alias: string; id: string }> = [];
  for (const entry of Object.values(CONCEPT_GLOSSARY)) {
    for (const alias of entry.aliases) {
      aliasPairs.push({ alias, id: entry.id });
    }
  }
  aliasPairs.sort((a, b) => b.alias.length - a.alias.length);

  // Track already-wrapped ranges via placeholder tokens so nested aliases don't collide.
  let working = safe;
  const tokens: string[] = [];

  for (const { alias, id } of aliasPairs) {
    const escapedAlias = alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`\\b(${escapedAlias})\\b`, 'gi');
    working = working.replace(regex, (match) => {
      const idx = tokens.length;
      tokens.push(
        `<span class="concept-chip" data-concept="${id}" tabindex="0" role="button">${match}</span>`
      );
      return `__CONCEPT_TOK_${idx}__`;
    });
  }

  // Restore placeholder tokens in reverse order.
  for (let i = 0; i < tokens.length; i++) {
    working = working.replace(`__CONCEPT_TOK_${i}__`, tokens[i]);
  }
  return working;
}
