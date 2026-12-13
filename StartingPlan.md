# AgentViz — Full-Stack Data-Flow & Memory Architecture Visualizer Plan

> **Scope:** Interactive, 100% client-side web visualizer (deployable directly to GitHub Pages with zero server dependencies) showing end-to-end data movement across **Agentic IDEs**, **Agent Coders**, **Automation Apps**, **Autonomous Agent Harnesses (Hermes)**, and **Multi-Agent Swarms**—tracing every hop from **User Input** through the **Operating System**, **Agent Harness**, **AI Models**, **Sandboxes/MCP**, and the **Backend Persistence & Telemetry Stack**.

---

## 1. Review of Initial Plan & Architectural Upgrades

### What the Initial Plan Got Right
1. **Declarative Trace Schema:** Modeling agent execution as deterministic JSON steps allows forward/backward scrubbing (`←` / `→`) without physics drift and makes it easy to author or import custom traces.
2. **Dual-Pane Synchronization:** Pairing a **PixiJS v8** Spatial Memory Graph with an **Anime.js v4** Control-Flow view driven by a single `stepIndex` cleanly separates *what is inside the LLM's working memory* from *how data moves across system boundaries*.
3. **Static GitHub Pages Delivery:** Using Vite with `base: './'` and `localStorage` for user-edited traces requires zero backend servers and works identically on `localhost` and `https://<user>.github.io/<repo>/`.

### Gaps Identified & Expanded in This Revision
| Gap in Original Draft | Upgrade in Full Plan |
| :--- | :--- |
| Only 4 coarse nodes (`sys`, `llm`, `fs`, `mcp`) | **Canonical 7-Layer System Stack** explicitly separating Client UI, OS Kernel/IPC/Secrets, Agent Harness, AI Model Gateway, Execution/Sandbox, MCP/External Tools, and Backend DB/Telemetry. |
| Only coding agents mentioned briefly | **Five First-Class Product Archetypes** with dedicated deep-dive traces and side-by-side comparison: **(1) Agentic IDEs**, **(2) Agent Coders**, **(3) Automation Apps**, **(4) Hermes Agent Harness**, and **(5) Multi-Agent Swarms**. |
| Missing OS & backend data mechanics | Explicit modeling of **PTY/ConPTY**, **FS Watchers**, **OS Keychain/Env Injection**, **Prompt Cache Prefix Hits**, **Permission/Policy Gates**, **Self-Authoring Skills (`MEMORY.md`/`USER.md`)**, **Swarm Message Boards**, **Durable Queues (Redis/Postgres)**, and **SQLite FTS / OTel Persistence**. |
| Generic UI chrome wasting screen space | **Ultra-Compact Dark Developer HUD (~42px Top Bar + Slim Collapsible Drawer)** dedicating **>85% of viewport real estate** to the synchronized visual canvases with ergonomic transport controls. |
| Unverified code readability & animation structure | **Pure State Reducer + Finite State Machine (FSM)** driving **Anime.js v4** `createTimeline()` and **PixiJS v8** WebGL/WebGPU graphics, written with **exhaustive pedagogical comments**, diagrams, and visual effects. |

---

## 2. Open Source Stack & Reference Ecosystem Audit

All primary libraries and modeled reference systems are **Open Source Software (OSS)**, verified as of December 2026:

### 2.1 Core Web Visualization & Build Stack (OSS)
| Package / Tool | Repository | License | Latest Verified Version | Active Development Status | Role in `AgentViz` |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Vite** | `vitejs/vite` | MIT (OSS) | `v8.4.2` (Dec 2026) | **Active** (regular patches through Dec 2026) | Dev server, TypeScript bundling, static `dist/` build for GitHub Pages (`base: './'`). |
| **PixiJS** | `pixijs/pixijs` | MIT (OSS) | `v8.23.0` (late 2026) | **Active** (WebGL/WebGPU optimizations & `html-source`) | Spatial Memory Graph canvas, multi-agent context frames, context ceiling meter, KV cache boundary, compaction particle effects. |
| **Anime.js** | `juliangarnier/anime` | MIT (OSS) | `v4.5.0` (2026) | **Active** (modular ESM v4 API, `createTimeline`, `createSpring`) | 7-Layer swimlane packet motion, curved edge energy trails, call-stack brackets, deterministic timeline seeking. |
| **TypeScript** | `microsoft/TypeScript` | Apache 2.0 (OSS) | Latest stable 5.x | **Active** | Strict typing for `AgentTrace` v2.0, `PlaybackFSM`, and runtime validation. |
| **Vitest** | `vitest-dev/vitest` | MIT (OSS) | Latest Vite-aligned | **Active** | Unit tests for `computeStateAtStep()`, swarm multi-context isolation, token/cache math, and trace validation. |

*Alternative Zero-Build / Custom Path:* If a zero-bundler single-file HTML export is desired later, the pure state reducer (`computeStateAtStep`) has zero DOM/Pixi dependencies and can drive a custom HTML5 Canvas 2D + SVG + Web Animations API (`Element.animate()`) renderer. Vite + TypeScript + PixiJS v8 + Anime.js v4 is the selected primary stack for WebGL/WebGPU performance and strict schema safety.

### 2.2 Modeled Reference Systems (OSS Archetypes)
1. **Agentic IDEs:**
   - **Zed** (`zed-industries/zed`) — Open Source, **v1.32.0** (Dec 2026), **Actively Maintained**. Native GPU-accelerated IDE with agent threads, LSP diagnostics, terminal limits, and Git panels.
   - **Cline** (`cline/cline`) — **Apache 2.0 (OSS)**, **Actively Maintained** across VS Code extension, CLI, and `@cline/sdk`. Extension-host IPC, approval gates, checkpoints, and MCP integration.
   - *(Historical note: `continuedev/continue` v2.0.0 and `voideditor/void` were archived in June 2026; `RooCodeInc/Roo-Code` v3.54.0 was archived in May 2026.)*
2. **Agent Coders (CLI & Sandboxed Runners):**
   - **OpenCode** (`anomalyco/opencode`) — **MIT License (OSS)**, **v2.4.5+** (Dec 2026), **Actively Maintained**. Terminal/desktop agent loop with MCP servers, question UI, and compaction.
   - **OpenHands** (`OpenHands/OpenHands`) — **MIT License (OSS)**, **v1.53.0** (Dec 2026), **Actively Maintained**. Browser `agent-canvas` + isolated Docker/MicroVM sandbox execution + workspace/git relay.
   - **Aider** (`Aider-AI/aider`) — **Apache 2.0 (OSS)**, **v0.86.0** (Aug 2025), **Slowed Maintenance**. Modeled as a supplementary pattern for Tree-sitter Repo Map pre-loading and `SEARCH/REPLACE` diff blocks.
3. **Automation Apps (Event-Driven & Durable Workflows):**
   - **Activepieces** (`activepieces/activepieces`) — **MIT License Core (OSS)** (+ Commercial `packages/ee/`), **Actively Maintained** (2026). Webhook/cron triggers, MCP servers, TypeScript pieces, and human-in-the-loop chat/form steps.
   - **Trigger.dev** (`triggerdotdev/trigger.dev`) — **Apache 2.0 (OSS)**, **v4.9.x** (2026), **Actively Maintained**. Durable background jobs, retries, checkpointed queues, and long-running AI agent workflows.
4. **Autonomous Agent Harnesses (Self-Improving & Multi-Gateway):**
   - **Hermes Agent** (`NousResearch/hermes-agent`) — **MIT License (OSS)**, **v1.0.0 "Olympus" / v1.0.3** (Dec 2026), **Actively Maintained**. Platform-agnostic `AIAgent` core loop, dual-tier memory (`MEMORY.md`/`USER.md` + SQLite FTS `session_search`), self-authored skill scripts, multi-channel Messaging Gateway (Telegram/Discord/Slack/WhatsApp/Signal + Cron), multi-backend terminal sandboxes (Docker/SSH/Modal/Daytona/Vercel Sandbox), and ShareGPT/RL trajectory export (Atropos).
5. **Multi-Agent Swarms & Subagent Orchestration:**
   - **LangGraph** (`langchain-ai/langgraph`) — **MIT License (OSS)**, **v1.2.x** (late 2026), **Actively Maintained**. Supervisor, hierarchical graph, and dynamic agent-handoff swarm topologies with state streaming.
   - **CrewAI** (`crewAI/crewAI`) — **MIT License Core (OSS)**, **Actively Maintained** (2026). Role-based autonomous crews and collaborative task delegation.
   - **Coordinator–Worker Swarm Board Pattern** — Isolated workspace copies (`share`/`branch` Git worktrees), shared async message board, reactive wakeups without polling, and branch merge verification.
   - *(Historical note: `microsoft/autogen` was officially archived by Microsoft in November 2026.)*

---

## 3. End-to-End 7-Layer System Topology

Every visualization maps onto **7 canonical architectural layers** tracing data from User Input through the OS, Harness, Models, Execution, MCP, and Backend:

```mermaid
flowchart LR
    L1["L1: User & Client Surface<br/>(IDE Editor, CLI TTY, Chat Gateway, Webhook)"]
    L2["L2: OS & Host Boundary<br/>(ConPTY/PTY, FS Watcher, Keychain, IPC, Worktrees)"]
    L3["L3: Agent Harness & Orchestrator<br/>(AIAgent Core, Context Packer, Policy Gate, Swarm Board)"]
    L4["L4: AI Model Gateway & LLM<br/>(Model Router, KV Prompt Cache, SSE Token Stream)"]
    L5["L5: Execution & Sandbox Runtime<br/>(Tree-sitter, Ripgrep, Skills/Diffs, Docker/MicroVM)"]
    L6["L6: MCP & External Tool Bus<br/>(MCP stdio/HTTP, Chat Adapters, SaaS APIs, Git Remote)"]
    L7["L7: Backend State & Telemetry<br/>(SQLite FTS, MEMORY.md, Postgres/Redis, Checkpoints, OTel)"]

    L1 <-->|"Keystrokes / Gateway Msg / HTTP"| L2
    L2 <-->|"IPC / Stdin-Stdout / Env Secrets"| L3
    L3 <-->|"HTTPS JSON + SSE Stream"| L4
    L3 <-->|"Tool Dispatch / Policy Check"| L5
    L3 <-->|"JSON-RPC 2.0 (stdio / HTTP)"| L6
    L3 -->|"Transcripts / Swarm State / Skills"| L7
    L5 -->|"FS Writes / Git Worktree Merge"| L2
    L5 -->|"Test Artifacts / Trajectories"| L7
    L6 -->|"Webhooks / Messaging Replies"| L7
```

---

## 4. Deep Dive: Five Visualized Archetypes

### Archetype 1: Agentic IDE (`public/traces/agentic-ide.json`)
*Modeled on Cline (Apache 2.0) & Zed (OSS)*
* **Data Path:** Keystroke + Active Editor Tab + LSP Diagnostics (`L1`) $\rightarrow$ OS IPC / Extension Host (`L2`) $\rightarrow$ `AGENTS.md` + KV-Cached Prompt Prefix (`L3`) $\rightarrow$ LLM Reasoning & Tool Call SSE (`L4`) $\rightarrow$ `rg`/`read_file` (`L5/L2`) $\rightarrow$ Inline Diff Preview & Human `WAIT_APPROVAL` Gate (`L3 -> L1`) $\rightarrow$ OS Disk Write + Git Shadow Checkpoint (`L5 -> L2 -> L7`) $\rightarrow$ LSP Zero-Error Re-render (`L1`).

### Archetype 2: Agent Coder (`public/traces/agent-coder.json`)
*Modeled on OpenCode (MIT) & OpenHands (MIT) + Aider Repo Map*
* **Data Path:** CLI `ConPTY`/`pty` task (`L1 -> L2`) $\rightarrow$ OS Keychain/Env Secret Injection (`L2 -> L3`) $\rightarrow$ Docker/MicroVM Sandbox Mount + Tree-sitter Repo Map (`L3 -> L5`) $\rightarrow$ Iterative `bash` + `mcp_call` (`L4 <-> L3 <-> L5/L6`) $\rightarrow$ Working Memory hits >80% $\rightarrow$ **Context Compaction** shrinks raw `stdout` into summary block (`L3`) $\rightarrow$ Passing test suite + SQLite/OTel persist (`L5 -> L7`).

### Archetype 3: Automation App (`public/traces/automation-app.json`)
*Modeled on Activepieces (MIT Core) & Trigger.dev (Apache 2.0)*
* **Data Path:** GitHub Webhook / Cron Trigger (`L6/L1`) $\rightarrow$ OS TLS & Signature Check (`L2`) $\rightarrow$ Postgres/Redis Durable Queue Enqueue + Secret Vault Decrypt (`L3 -> L7 -> L2`) $\rightarrow$ Stateless Worker Dequeue (`L7 -> L3`) $\rightarrow$ MCP/REST Diff Fetch (`L6`) $\rightarrow$ LLM Structured JSON Schema Triage (`L4`) $\rightarrow$ Conditional Branch to Slack/Linear/PR Comment (`L6`) + Idempotency & Retry Audit Log (`L7`).

### Archetype 4: Hermes Agent Harness Deep Dive (`public/traces/hermes-harness.json`)
*Modeled on NousResearch/hermes-agent `v1.0.0–v1.0.3` (MIT)*
Shows *why* a persistent autonomous harness differs fundamentally from a stateless IDE copilot or one-shot CLI coder:
1. **Multi-Channel Messaging Gateway & Profile Isolation (`L6/L1 -> L2 -> L3`):** Incoming task arrives via Telegram/Discord/Slack adapter or Cron tick. Gateway verifies DM pairing & user allowlists, routes into an isolated `HERMES_HOME` profile (`hermes -p <name>`), and invokes the platform-agnostic `AIAgent` core loop.
2. **Tiered Persistent Memory Hydration (`L7 -> L3`):** Instead of reloading megabytes of old logs, Hermes injects compact `MEMORY.md` (durable facts) and `USER.md` (user preferences) into the pinned context, keeping base token cost low.
3. **On-Demand Historical Recall via `session_search` (`L3 -> L7 -> L3`):** When past context is needed, the LLM emits a `session_search` tool call querying the local **SQLite FTS5** trajectory database and pulls only the matching snippet into `Working` memory.
4. **Model-Agnostic Gateway Routing (`L3 -> L4`):** `hermes model` routes dynamically across Nous Portal, OpenRouter, Gemini, Anthropic, or local OpenAI-compatible endpoints (plus optional STT/TTS voice).
5. **Multi-Backend Execution & Self-Authoring Skill Loop (`L4 -> L3 -> L5 -> L2 -> L7`):** Hermes executes commands in a remote/container terminal backend (Docker / SSH / Modal / Daytona / Vercel Sandbox). After solving a repeatable multi-step workflow, it **authors a new reusable Skill script**, runs a verification test in the sandbox, pauses at an approval gate (`WAIT_APPROVAL`), persists the skill to the skill registry (`L7`), and exports the ShareGPT trajectory for RL/Atropos training (`L7`).

### Archetype 5: Multi-Agent Swarm & Subagent Orchestration (`public/traces/agent-swarm.json`)
*Modeled on LangGraph `v1.2.x` (MIT), CrewAI (MIT), & Coordinator–Worker Swarm Boards*
Visualizes *concurrent multi-context data movement* across isolated agent instances:
1. **Coordinator Boot & Task Sharding (`L1 -> L2 -> L3`):** User prompt enters Coordinator Agent. Coordinator initializes a **Shared Swarm Board** (`L7`) and spawns 3 specialized workers (`worker-research`, `worker-coder`, `worker-verifier`) with distinct model tiers and roles.
2. **OS Workspace Isolation (`L3 -> L2 -> L5`):** Readers (`worker-research`) inherit the workspace; writers (`worker-coder`) receive isolated Git worktree/shared copies (`share`/`branch`) via OS filesystem/Git links so parallel edits never collide.
3. **Isolated Context Windows in PixiJS (`L3` Multi-Frame View):** The PixiJS Spatial Memory Graph splits into **Swarm Context Cards** (`Coordinator`, `Researcher`, `Coder`, `Verifier`), visually proving that each worker receives *only* its brief + relevant files (e.g., 14k tokens instead of 140k shared bloat), or an explicit `fork` snapshot when requested.
4. **Parallel LLM Dispatch & Reactive Board Messaging (`L3 <-> L4 <-> L7`):** Workers run parallel `HTTPS/SSE` inference turns and post `@mention` updates and diff artifacts onto the Shared Message Board (`L7`), triggering **reactive wakeups** without busy-wait polling.
5. **Verification Gate, Branch Merge & Teardown (`L5 -> L3 -> L2 -> L7 -> L1`):** `worker-verifier` runs integration tests in its isolated sandbox (`exit 0`); Coordinator merges the verified branch into the main working tree, kills ephemeral worker workspaces (`L2`), and streams the unified answer back to the User (`L1`).

---

## 5. Ultra-Compact Visual UI & Ergonomic Playback Architecture

To maximize visual real estate (**85%+ of viewport height/width dedicated to the two canvases**) while keeping playback effortless:

```text
+-----------------------------------------------------------------------------------+
| [IDE] [Coder] [Auto] [Hermes] [Swarm] | [Cmp] [Theme] | |< < ▶ > >| ==●=== 1x [✓] | 4/14 · 48k/200k · [I] |
+---------------------------------------------+-------------------------------------+
| PANE 1: 7-LAYER DATA-FLOW CANVAS (58%)      | PANE 2: MEMORY & SWARM GRAPH (42%)  |
| [L1]  [L2]  [L3]   [L4]  [L5]  [L6]  [L7]   | +--- Context Window (200k limit) --+|
|  ●═════●═════●══════●     ●     ●     ●     | | [Pinned: MEMORY.md / AGENTS  4k] ||
|        │     │\==[SSE]==>/│     │     │     | | [Cached Prefix ████████░░░░]    ||
|        │     │  ●──[Gate: Approve]          | | [Working: session_search + AST]  ||
|  ┌───────────────────────────────────────┐  | | [Stream / Swarm Worker Cards]    ||
|  │ Step 4: Self-Author Skill & Test      │  | +----------------------------------+|
|  │ L3 Harness -> L5 Sandbox (Docker IO)  │  | [Evicted / Compacted Zone]          |
|  └───────────────────────────────────────┘  |                                     |
+---------------------------------------------+-------------------------------------+
| [▲ Inspector] Packet: TOOL_CALL | OS: ConPTY write | Backend: SQLite FTS5 | 140ms |
+-----------------------------------------------------------------------------------+
```

### Compact Real Estate & UX Rules
1. **Single 42px Top Command & Transport Bar:** Merges archetype pills, compare toggle, dark/light toggle, ergonomic transport controls (`|<`, `<`, `▶/⏸`, `>`, `>|`), interactive progress scrubber with step ticks & amber gate diamonds, speed cycle (`0.5x` / `1x` / `2x`), inline `Approve` button when paused at a gate, and live token/cache badge.
2. **Floating Canvas Step Pill:** Current step title, hop summary (`L3 -> L4`), and protocol badge float transparently in the bottom-left corner of Pane 1 instead of consuming a dedicated 80px header strip.
3. **Slim 30px Collapsed Inspector Footer:** Shows one-line live telemetry (`Packet | OS Event | Backend Write | Latency`) and expands smoothly to ~240px on click or `I` hotkey with tabs: `Payload`, `OS & Backend`, `Tokens & Cache`, `Code Walkthrough`, and `Trace JSON`.
4. **Keyboard-First Scrubbing:** `←` / `→` step backward/forward, `Space` play/pause, `Enter` approve gate, `1`–`5` switch archetype, `I` toggle inspector, `C` toggle compare mode.

---

## 6. Exhaustive Code Visuals & Documentation Standard

Per project requirements, the codebase itself is engineered to be **extremely visual and exhaustively documented**:
1. **Visual Fidelity:**
   - Glowing color-coded bezier edges per wire protocol, animated directional flow dashes on active links, radial pulse ripples on active sender/receiver nodes, particle bursts on `CACHE_HIT`, `COMPACT`, and `BACKEND_WRITE`, and multi-frame **Swarm Context Cards** in PixiJS v8.
2. **Exhaustive Code Comments & Architectural Explanations:**
   - Every `.ts` file opens with a **Module Architecture Header** (ASCII flow diagram, responsibilities, invariants, and cross-module contracts).
   - Every type, interface property, class, and function includes **comprehensive JSDoc/TSDoc** (`@param`, `@returns`, `@invariant`, design rationale).
   - Non-trivial math, Anime.js v4 `createTimeline().seek()` synchronization, PixiJS v8 display-list recycling, and FSM transitions include **step-by-step inline comments** explaining *why* each line exists.
   - An interactive **`Code Walkthrough`** tab inside the Inspector Drawer highlights the exact core functions (`computeStateAtStep`, `PlaybackFSM`, `packetAnimator`, `MemoryGraphView`) active during the current step so learners can connect the visual animation directly to the source code.

---

## 7. Declarative Trace Schema (`public/schemas/agent_trace.schema.json` v2.0)

Extends the original schema with multi-agent context frames (`context_owner`), Hermes memory/skill operations (`HYDRATE_MEMORY`, `AUTHOR_SKILL`), OS/Backend telemetry fields, and `WAIT_APPROVAL` gates:
- **Layers:** `"client" | "os" | "harness" | "llm" | "sandbox" | "mcp" | "backend"`
- **Packet Types:** `"USER_INPUT" | "OS_IPC" | "CONTEXT_PACK" | "SSE_STREAM" | "TOOL_CALL" | "TOOL_RESULT" | "MCP_JSONRPC" | "PERMISSION_GATE" | "COMPACT" | "SWARM_MSG" | "SKILL_WRITE" | "BACKEND_WRITE"`
- **Memory Mutations:** `"INSERT_CONTEXT" | "UPDATE_CONTEXT" | "CACHE_PREFIX" | "COMPACT_RANGE" | "EVICT_CONTEXT" | "SPAWN_CALL" | "RESOLVE_CALL" | "SPAWN_AGENT" | "MERGE_AGENT" | "AUTHOR_SKILL"`
- **Multi-Agent Support:** Optional `context_owner` field on `memory_mutations` (defaults to `"primary"`) enables PixiJS v8 to render isolated context windows for `Coordinator`, `worker-research`, `worker-coder`, and `worker-verifier` simultaneously in Swarm mode.

---

## 8. Deterministic State, Animation FSM & Resilience Architecture

1. **Pure State Reducer (`computeStateAtStep`):** Replays `trace.steps[0..stepIndex]` in O(N) (< 1 ms) to compute active memory blocks per owner & zone, exact token/cache counts, active edges, in-flight tool calls, active skills, and accumulated OS/Backend logs. Guarantees zero drift on rapid scrubbing.
2. **Playback Finite State Machine (`PlaybackFSM`):** States `IDLE | PLAYING | PAUSED | GATE_WAITING | SCRUBBING | ERROR` with explicit `onEnter` / `onExit` hooks—zero cascading `if/elif` time ladders.
3. **Anime.js v4 + PixiJS v8 Sync:** Uses Anime.js v4 `createTimeline()` with deterministic `seek(t)` for swimlane packets and a clamped fixed-timestep (`dt <= 0.05s`) PixiJS `Ticker` interpolation loop for smooth sprite layout transitions.
4. **Error Handling & Fallbacks:**
   - PixiJS v8 initializes with `{ preference: 'webgpu', fallback: 'webgl' }` wrapped in `try/catch`, degrading gracefully to Canvas2D or diagnostic banner if hardware acceleration is blocked.
   - `validator.ts` validates all preset and `localStorage`/pasted JSON traces with exact path errors; `storage.ts` catches `QuotaExceededError`.
   - Prefixed structured console logger (`[AgentViz:FSM]`, `[AgentViz:Trace]`, `[AgentViz:Pixi]`, `[AgentViz:Anime]`).

---

## 9. Repository Structure & GitHub Pages Delivery

```text
agent_viz/
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── README.md
├── StartingPlan.md
├── .github/
│   └── workflows/
│       └── deploy.yml
├── public/
│   ├── schemas/
│   │   └── agent_trace.schema.json
│   └── traces/
│       ├── agentic-ide.json
│       ├── agent-coder.json
│       ├── automation-app.json
│       ├── hermes-harness.json
│       └── agent-swarm.json
├── src/
│   ├── main.ts
│   ├── style.css
│   ├── core/
│   │   ├── types.ts
│   │   ├── validator.ts
│   │   ├── stateReducer.ts
│   │   ├── playbackFsm.ts
│   │   └── storage.ts
│   ├── swimlane/
│   │   ├── SwimlaneView.ts
│   │   └── packetAnimator.ts
│   ├── graph/
│   │   └── MemoryGraphView.ts
│   └── ui/
│       ├── Toolbar.ts
│       ├── InspectorDrawer.ts
│       └── ComparePanel.ts
└── tests/
    ├── stateReducer.test.ts
    └── validator.test.ts
```

**Windows `cmd.exe` Commands (for Execution Phase):**
```cmd
npm install
npm run dev
npm test
npm run build
```

**Libraries to Install (at Execution Phase):**
```cmd
npm install pixi.js@^8.23.0 animejs@^4.5.0
npm install -D vite@^8.4.2 typescript vitest
```

---

## 10. Phased Implementation Roadmap & Verification Criteria

1. **Phase 1 — Core Engine, Schema & Exhaustively Documented Types (`src/core/`, `public/schemas/`, `tests/`)**
   - Implement `types.ts`, `agent_trace.schema.json` v2.0, `validator.ts`, multi-context `computeStateAtStep()`, `PlaybackFSM`, and `storage.ts`.
   - *Verify:* `npm test` passes unit tests for forward/backward scrubbing, compaction, Hermes skill/memory hydration, and multi-agent context isolation.
2. **Phase 2 — Ultra-Compact Dark HUD & 7-Layer Swimlane Data-Flow Renderer (`src/swimlane/`, `src/ui/Toolbar.ts`)**
   - Build the 42px top HUD + transport scrubber, collapsible layer toggles (`L2 OS`, `L7 Backend`), glowing curved bezier edges, and **Anime.js v4** packet flight + ripple effects.
   - *Verify:* Packets track cleanly across all 7 layers at any viewport width and pause cleanly at `WAIT_APPROVAL` gates.
3. **Phase 3 — PixiJS v8 Spatial Working Memory & Swarm Context Graph (`src/graph/`)**
   - Build the WebGL/WebGPU (with Canvas2D fallback) renderer for the Context Window meter, KV cache prefix bar, compaction animations, and multi-card Swarm context isolation.
   - *Verify:* Smooth 60 FPS layout transitions, hover inspection tooltips, and clean window resize handling.
4. **Phase 4 — 5 Full Deep-Dive Trace Presets, Slim Inspector Drawer & Compare Mode (`public/traces/`, `src/ui/`)**
   - Author exhaustive 12–16 step traces for **Agentic IDE**, **Agent Coder**, **Automation App**, **Hermes Harness**, and **Agent Swarm**.
   - Build the slim collapsible Inspector Drawer (`Payload`, `OS & Backend`, `Tokens & Cache`, `Code Walkthrough`, `Trace JSON`) and 5-way Compare Matrix.
   - *Verify:* `localStorage` trace editing persists across reloads; keyboard shortcuts (`←`, `→`, `Space`, `Enter`, `I`, `C`, `1`–`5`) work smoothly.
5. **Phase 5 — Compile, Test, Browser & GitHub Pages CI Verification**
   - Add `.github/workflows/deploy.yml` and `README.md` (with local access & GitHub Pages deployment instructions).
   - *Verify:* `npx tsc --noEmit`, `npm test`, and `npm run build` pass with zero errors and valid relative `./assets/` paths.
