/**
 * ============================================================================
 * MODULE: src/core/types.ts
 * ============================================================================
 *
 * ARCHITECTURAL ROLE:
 * Defines the complete, strongly-typed contract shared across every subsystem
 * of AgentViz:
 *
 *   [JSON Trace File]
 *          │
 *          ▼ (validated by validator.ts)
 *     [AgentTrace] ──► [computeStateAtStep() in stateReducer.ts]
 *                               │
 *                               ▼
 *                        [DerivedVizState]
 *                         ├──► SwimlaneView + packetAnimator (7-Layer Flow)
 *                         ├──► MemoryGraphView (PixiJS v8 Spatial Memory)
 *                         ├──► Toolbar & InspectorDrawer (Compact HUD)
 *                         └──► MicroSimLibrary & HarnessAnatomy (Deep Dive)
 *
 * DESIGN INVARIANT:
 * Every visual frame in AgentViz is a pure projection of `(AgentTrace, stepIndex)`
 * plus the current `PlaybackFSMState`. No renderer stores hidden state that
 * diverges when the user scrubs forward or backward.
 * ============================================================================
 */

/**
 * The 5 first-class architectural archetypes modeled by AgentViz.
 * Each archetype demonstrates a fundamentally different way data travels
 * between the User, Operating System, Agent Harness, AI Model, and Backend.
 */
export type ArchetypeId =
  | 'agentic-ide'
  | 'agent-coder'
  | 'automation-app'
  | 'hermes-harness'
  | 'agent-swarm';

/**
 * Canonical 7-Layer System Stack ordered strictly left-to-right from User Input
 * to Backend Persistence. Keeping this order consistent across all 5 presets
 * allows learners to visually compare how each architecture routes data.
 */
export type SystemLayer =
  | 'client'   // L1: User & Client Surface (IDE UI, CLI TTY, Chat Gateway, Webhook)
  | 'os'       // L2: Operating System & Host Boundary (ConPTY/PTY, FS Watchers, Keychain, IPC)
  | 'harness'  // L3: Agent Harness & Orchestrator (Context Assembler, Policy Gate, Swarm Board)
  | 'llm'      // L4: AI Model Gateway & Inference (Router, KV Cache, SSE Token Stream)
  | 'sandbox'  // L5: Execution & Sandbox Runtime (Tree-sitter, rg, Diff Engine, Container/VM)
  | 'mcp'      // L6: MCP & External Tool Bus (MCP stdio/HTTP, SaaS Connectors, Git Remote)
  | 'backend'; // L7: Backend State & Telemetry (SQLite FTS5, Postgres/Redis, Git Checkpoints, OTel)

/**
 * Typed data packet categories rendered on animated edges.
 * Each packet type maps to a distinct neon hue in the Dark Developer HUD so
 * the user can immediately distinguish OS syscalls from LLM token streams.
 */
export type PacketType =
  | 'USER_INPUT'
  | 'OS_IPC'
  | 'CONTEXT_PACK'
  | 'SSE_STREAM'
  | 'TOOL_CALL'
  | 'TOOL_RESULT'
  | 'MCP_JSONRPC'
  | 'PERMISSION_GATE'
  | 'COMPACT'
  | 'SWARM_MSG'
  | 'SKILL_WRITE'
  | 'BACKEND_WRITE';

/**
 * Memory zones inside the PixiJS v8 Spatial Working Memory Viewport.
 * Arranged top-to-bottom inside a context window frame to mimic real prompt layout:
 *   pinned  -> Static prefix (System + AGENTS.md / MEMORY.md) ideal for KV Cache hits
 *   tools   -> JSON tool schemas / MCP descriptors
 *   working -> Active files, Tree-sitter repo map, session_search snippets, diffs
 *   stream  -> Multi-turn conversation messages & raw stdout logs
 *   evicted -> Evicted or compacted blocks moved outside active token billing
 */
export type MemoryZone = 'pinned' | 'tools' | 'working' | 'stream' | 'evicted';

/**
 * Declarative mutations applied to working memory when a trace step executes.
 */
export type MemoryMutationOp =
  | 'INSERT_CONTEXT'
  | 'UPDATE_CONTEXT'
  | 'CACHE_PREFIX'
  | 'COMPACT_RANGE'
  | 'EVICT_CONTEXT'
  | 'SPAWN_CALL'
  | 'RESOLVE_CALL'
  | 'SPAWN_AGENT'
  | 'MERGE_AGENT'
  | 'AUTHOR_SKILL';

/**
 * Security / human-in-the-loop gate behavior on a step.
 * - NONE: Executes immediately during autoplay.
 * - WAIT_APPROVAL: Pauses the PlaybackFSM in `GATE_WAITING` until the user approves.
 * - APPROVED: Marks a previously gated action as approved.
 * - SANDBOX_AUTO: Auto-approved because execution occurs inside an isolated container/VM.
 */
export type GateStatus = 'NONE' | 'WAIT_APPROVAL' | 'APPROVED' | 'SANDBOX_AUTO';

/**
 * Available interactive Micro-Simulators inside `src/visuals/MicroSimLibrary.ts`.
 * Each simulator visually mimics what a tool, OS primitive, or harness algorithm
 * is doing internally (e.g., KV prefix matching or SQLite FTS5 recall).
 */
export type MicroSimId =
  | 'KV_CACHE'
  | 'COMPACTION'
  | 'MCP_JSONRPC'
  | 'LSP_IPC'
  | 'CONPTY_SANDBOX'
  | 'GIT_WORKTREE_SWARM'
  | 'HERMES_MEMORY_SKILL'
  | 'DURABLE_QUEUE';

/**
 * The 6 fundamental internal modules of an Agent Harness explored in the
 * Harness Anatomy & Assembly interactive breakdown view.
 */
export type HarnessPartId =
  | 'PROMPT_ASSEMBLER'
  | 'TOOL_DECODER'
  | 'POLICY_GATE'
  | 'OS_SANDBOX_BRIDGE'
  | 'CONTEXT_COMPACTOR'
  | 'PERSISTENT_STORE';

/**
 * A system component node positioned within one of the 7 canonical layers.
 */
export interface TraceNode {
  id: string;
  label: string;
  layer: SystemLayer;
  kind: string;
  security_boundary?: string;
  /** Concept IDs from `glossary.ts` surfaced as hoverable pills on the node. */
  concepts?: string[];
}

/**
 * Directed (or bidirectional) communication channel between two nodes.
 */
export interface TraceEdge {
  id: string;
  from: string;
  to: string;
  protocol: string;
  bidirectional?: boolean;
}

/**
 * Atomic memory or call-stack mutation occurring during a single step.
 */
export interface MemoryMutation {
  op: MemoryMutationOp;
  /**
   * Which agent/profile owns this context window. Defaults to `'primary'`.
   * In `agent-swarm` traces, workers (`worker-research`, `worker-coder`, etc.)
   * each get their own isolated PixiJS Context Card so learners can see
   * context isolation vs. shared coordinator bloat.
   */
  context_owner?: string;
  block_id?: string;
  zone?: MemoryZone;
  label?: string;
  tokens?: number;
  /** Block IDs evicted or compressed during `COMPACT_RANGE` / `EVICT_CONTEXT`. */
  target_ids?: string[];
}

/**
 * A single deterministic state transition in the visualizer.
 */
export interface TraceStep {
  id: number;
  title: string;
  from_node: string;
  to_node: string;
  protocol: string;
  packet_type: PacketType;
  latency_ms?: number;
  tokens_delta?: number;
  cached_tokens?: number;
  /** Concrete OS-level syscall, pipe, or credential event for this hop. */
  os_event?: string;
  /** Concrete DB, Git, queue, or telemetry write on the backend. */
  backend_effect?: string;
  gate_status?: GateStatus;
  /** Concept IDs highlighted for zero-context-switching hover learning. */
  concepts?: string[];
  /** Optional Micro-Simulation recommended to demonstrate this step's internals. */
  micro_sim?: MicroSimId;
  /** Optional Harness sub-component active during this step. */
  harness_part?: HarnessPartId;
  /** Short reference to the AgentViz engine function executing this state. */
  code_focus?: string;
  payload_preview?: Record<string, unknown>;
  memory_mutations?: MemoryMutation[];
  detail: string;
}

/**
 * Root trace document validated against `public/schemas/agent_trace.schema.json`.
 */
export interface AgentTrace {
  schema_version: '2.0';
  id: string;
  title: string;
  subtitle?: string;
  archetype: ArchetypeId;
  oss_reference: string;
  context_limit_tokens: number;
  nodes: TraceNode[];
  edges: TraceEdge[];
  steps: TraceStep[];
}

/**
 * Runtime state of an individual memory block rendered inside PixiJS v8.
 */
export interface MemoryBlockState {
  id: string;
  owner: string;
  zone: MemoryZone;
  label: string;
  tokens: number;
  cached: boolean;
  /** Step index at which this block was inserted or last modified (drives glow). */
  updatedAtStep: number;
}

/**
 * Isolated context window summary for a single owner (`primary` or a Swarm worker).
 */
export interface OwnerContextState {
  owner: string;
  roleLabel: string;
  active: boolean;
  merged: boolean;
  blocks: MemoryBlockState[];
  totalTokens: number;
  cachedTokens: number;
  utilizationPct: number;
}

/**
 * In-flight tool call badge tracked between `SPAWN_CALL` and `RESOLVE_CALL`.
 */
export interface InFlightCall {
  id: string;
  label: string;
  owner: string;
  startedAtStep: number;
}

/**
 * Complete deterministic snapshot derived by `computeStateAtStep(trace, stepIndex)`.
 */
export interface DerivedVizState {
  stepIndex: number;
  currentStep: TraceStep | null;
  /** Primary context window metrics (summed or primary owner). */
  totalTokens: number;
  cachedTokens: number;
  utilizationPct: number;
  compactionCount: number;
  /** Per-owner contexts (1 entry for single-agent; N entries for Swarm). */
  contexts: OwnerContextState[];
  /** Self-authored skills created during the run (Hermes archetype). */
  authoredSkills: string[];
  /** Active in-flight tool calls not yet resolved. */
  inFlightCalls: InFlightCall[];
  /** Cumulative OS events seen up to `stepIndex`. */
  osLog: Array<{ stepId: number; event: string }>;
  /** Cumulative Backend writes/effects seen up to `stepIndex`. */
  backendLog: Array<{ stepId: number; effect: string }>;
  /** Cumulative simulated network/execution latency in milliseconds. */
  totalLatencyMs: number;
  /** Whether the current step requires explicit user approval before continuing. */
  requiresGateApproval: boolean;
}

/**
 * Explicit states of the `PlaybackFSM` finite state machine.
 */
export type PlaybackStatus =
  | 'IDLE'
  | 'PLAYING'
  | 'PAUSED'
  | 'GATE_WAITING'
  | 'SCRUBBING'
  | 'ERROR';

/**
 * Visual metadata for each of the 7 canonical layers.
 */
export interface LayerMeta {
  id: SystemLayer;
  shortLabel: string;
  title: string;
  accentColor: string;
  collapsible?: boolean;
}

export const SYSTEM_LAYERS: LayerMeta[] = [
  { id: 'client', shortLabel: 'L1 Client', title: 'User & Client Surface', accentColor: '#38bdf8' },
  { id: 'os', shortLabel: 'L2 OS', title: 'OS & Host Boundary', accentColor: '#f59e0b', collapsible: true },
  { id: 'harness', shortLabel: 'L3 Harness', title: 'Agent Harness & Loop', accentColor: '#a78bfa' },
  { id: 'llm', shortLabel: 'L4 AI Model', title: 'AI Gateway & LLM', accentColor: '#c084fc' },
  { id: 'sandbox', shortLabel: 'L5 Exec', title: 'Execution & Sandbox', accentColor: '#34d399' },
  { id: 'mcp', shortLabel: 'L6 MCP/API', title: 'MCP & External Bus', accentColor: '#2dd4bf' },
  { id: 'backend', shortLabel: 'L7 Backend', title: 'Backend & Telemetry', accentColor: '#60a5fa', collapsible: true }
];

/**
 * Color palette per packet type used consistently across SVG edges, animated
 * packet orbs, PixiJS highlights, and legend pills.
 */
export const PACKET_COLORS: Record<PacketType, string> = {
  USER_INPUT: '#38bdf8',      // Sky Cyan
  OS_IPC: '#f59e0b',          // Amber
  CONTEXT_PACK: '#818cf8',    // Indigo
  SSE_STREAM: '#c084fc',      // Violet
  TOOL_CALL: '#34d399',       // Emerald
  TOOL_RESULT: '#10b981',     // Deep Emerald
  MCP_JSONRPC: '#2dd4bf',     // Teal
  PERMISSION_GATE: '#fb7185', // Rose
  COMPACT: '#facc15',         // Gold
  SWARM_MSG: '#f472b6',       // Pink
  SKILL_WRITE: '#a3e635',     // Lime
  BACKEND_WRITE: '#60a5fa'    // Blue
};
