# AgentViz — Interactive End-to-End Agentic Architecture & Data-Flow Simulator

**AgentViz** is an interactive, 100% client-side web simulator (deployable directly to GitHub Pages with zero backend servers) built with **TypeScript**, **Vite**, **PixiJS v8**, **Anime.js v4**, and **Lucide** icons. It visualizes *exactly* how data travels from **User Input**, through the **Operating System & Hardware**, **Agent Harness**, **AI Models & GPU VRAM**, **Sandbox MicroVMs**, **MCP Servers**, and **Backend Databases** across five real-world agent architectures.

---

## 1. Quick-Start Walkthrough of the App Interface

### A. Top Command & Transport Bar (44px)
* **5 Architecture Switchers (`1`–`5`):** Jump instantly between `1 IDE`, `2 Coder`, `3 Auto`, `4 Hermes`, and `5 Swarm`.
* **3 Main Workspace Modes (`Flow` | `🧪 Lab` | `⇄ Compare`):**
  * **`Flow` (Default Split View):** Synchronizes the **7-Layer System Data Flow** (left 58%) with the **PixiJS Working Memory & Ingress Rail** (right 42%).
  * **`🧪 Lab` (Full-Stage Mechanism Lab, hotkey `L`):** Expands into the full main workspace so you can explore and animate the 8 interlocking mechanisms (`KV_CACHE`, `COMPACTION`, `MCP_JSONRPC`, `LSP_IPC`, `CONPTY_SANDBOX`, `GIT_WORKTREE_SWARM`, `HERMES_MEMORY_SKILL`, `DURABLE_QUEUE`) and export standalone SVGs.
  * **`⇄ Compare` (Live Dual-Architecture Comparator, hotkey `C`):** Compare any two architectures (**System A vs. System B**) side-by-side with a synchronized timeline scrubber, live Context Token & KV Cache bars, 7-layer heatmaps, and OS/Backend step callouts.
* **Ergonomic Playback & Gate Scrubber:** `|<`, `<`, `▶/❚❚`, `>`, `>|`, clickable step ticks, amber diamond markers on **`WAIT_APPROVAL` Security Gates**, playback speed (`0.5x` / `1x` / `2x`), and an inline **`✓ Approve`** button when paused at a gate.
* **Deep-Dive Modals:**
  * **`⚙ Anatomy`:** Disassembles an Agent Harness into its 6 subsystems around a stateless LLM core and lets you animate them snapping into a cohesive loop.
  * **`🌐 Systems` (hotkey `S`):** Opens the **External Systems & Hardware Atlas** with 5-tier vertical abstraction stacks down to bare metal (`LLM Cloud & HBM3e VRAM`, `Host OS ConPTY/DPAPI & CPU/RAM/NVMe`, `Firecracker MicroVM & /dev/kvm`, `MCP Lifecycle & OAuth2`, `SQLite WAL/FTS5 & OTLP`, `User/IDE Surface`).
  * **`⚡ Exec` (hotkey `E`):** Step-by-step **Function, Skill, MCP & Sandbox VM Call-Stack Visualizer** showing stack depth, timing, args, and return values.
  * **`🧩 Parts` (hotkey `P`):** Standalone gallery of **25 exportable SVG components**—click any component to animate it, copy SVG markup, or download a `.svg` file.
  * **`? Tour`:** 6-stop interactive spotlight walkthrough (`#tour-root`) with `🔗 Copy Tutor Link` generating shareable deep-link URLs (`?trace=...&step=...&tour=1`).

---

## 2. How the Two Main Canvases Work Together

### Left Pane: Auto-Focused 7-Layer Swimlanes (`L1`–`L7`)
1. **Auto-Focus Flow Collapse (`⌖ Auto-Focus: ON`):** Inactive layers automatically collapse into sleek 34px vertical rails (`L5`, `L6`, `L7`, etc.) while active Source, Harness, and Destination layers stay wide with generous gutters (`14px+`) so you can clearly watch animated packets glide between layers. Toggle `⊞ Show All 7` or click any collapsed rail to expand all columns anytime.
2. **Sender / Processor / Receiver Compartments:** Every expanded layer card displays:
   * **`⬇ RECV`:** Inbound parser / socket / pipe validator.
   * **`⚙ PROCESSOR PIPELINE`:** Sequential internal stages that light up step-by-step via Anime.js v4 when active (hover any stage for an instant purpose popover).
   * **`⬆ SEND`:** Outbound serializer / SSE detokenizer / dispatcher.
   * **Non-Overlapping Bus Channels:** Adjacent hops cross directly between column gutters; forward multi-layer jumps ride along the **Top Bus Channel**, while return streams and DB commits ride along the **Bottom Bus Channel**.
3. **Click Any Layer Header to Expand:** Opens `LayerDeepDiveView`, featuring a **6-column HiDPI PixiJS v8 LLM Pipeline Simulator** inside `L4 AI Model` (`Tokenizer` $\rightarrow$ `Int IDs` $\rightarrow$ `Vectors + RoPE` $\rightarrow$ `RadixTree + GPU HBM` $\rightarrow$ `Logits & Softmax` $\rightarrow$ `SSE Stream`).

### Right Pane: Working Memory & Ingress Source Rail (`PixiJS v8` HiDPI)
1. **7-Port Ingress Source Rail:** Runs vertically along the left side of Working Memory (`L1 UI/LSP` .. `L7 FTS5/DB`). Whenever a step inserts, updates, KV-scans, or compacts memory blocks, glowing Bezier data streams and packet beads fly from the matching source port straight into the target block.
2. **Stacked Context Meter & 80% Compaction Ceiling:** Green bar tracks KV Cache prefix hits; indigo tracks uncached tokens; the yellow `80%` marker shows when Compaction triggers.
3. **Click Any Port or Block:** Opens a detailed popover explaining its purpose, entry mechanism, token weight, and visual component link. In **Swarm (`5`)** mode, PixiJS splits into side-by-side **Worker Context Cards** proving how Swarm workers stay lean and isolated.

---

## 3. Bottom Inspector Drawer (6 Engineering Tabs, Hotkey `I`)
* **`Payload`:** Pretty-printed wire payload + hoverable glossary chips (`IPC`, `KV Cache`, `ConPTY`, `SQLite FTS5`, `MEMORY.md`, etc.—hover anywhere for instant definitions without switching context).
* **`OS & Backend`:** Cumulative timeline of OS syscalls, pipes, secrets, and DB/Git/OTel commits.
* **`Tokens & Cache`:** Per-owner context breakdown, compaction count, and cumulative latency.
* **`Arch Alternatives & Thesis`:** Visual summary of *why* the current architecture exists, trade-offs vs. alternatives, and hardware/OS guarantees.
* **`Code Walkthrough`:** Highlights the active TypeScript module in the 4-stage engine chain (`PlaybackFSM` $\rightarrow$ `computeStateAtStep()` $\rightarrow$ `Swimlane + Anime.js` $\rightarrow$ `PixiJS Memory + Ingress`) alongside live JSON state transformations.
* **`Trace JSON`:** Schema health bar (`v2.0`), toggle between **Inspect Current Step** and **Editable Full Trace**, `localStorage` persistence, `.json` file upload, and JSON export.

---

## 4. The Five Visualized Archetypes
1. **Agentic IDE (`agentic-ide.json` — Zed `v1.32.0` / Cline):** Keystroke + LSP diagnostics $\rightarrow$ Named Pipe IPC $\rightarrow$ Byte-0 KV prefix $\rightarrow$ SSE `tool_use` $\rightarrow$ `WAIT_APPROVAL` diff gate $\rightarrow$ atomic rename + `ReadDirectoryChangesW` + Shadow Git checkpoint.
2. **Agent Coder (`agent-coder.json` — OpenCode `v2.4.5+` / OpenHands `v1.53.0` / Aider):** ConPTY terminal + Host DPAPI secret wall $\rightarrow$ Docker/MicroVM + Tree-sitter Repo Map $\rightarrow$ noisy pytest logs cross 80% $\rightarrow$ Context Compaction $\rightarrow$ SQLite WAL + OTel persist.
3. **Automation App (`automation-app.json` — Activepieces / Trigger.dev `v4.9.x`):** Webhook HMAC check $\rightarrow$ Postgres/Redis durable enqueue + idempotency key $\rightarrow$ Streamable HTTP MCP PR diff $\rightarrow$ JSON Schema LLM triage $\rightarrow$ exact-once Slack/Linear fan-out.
4. **Hermes Agent Harness (`hermes-harness.json` — `NousResearch/hermes-agent` `v1.0.0–v1.0.3`):** Telegram/Slack/Cron Gateway allowlist $\rightarrow$ `$HERMES_HOME` profile $\rightarrow$ lean `MEMORY.md` + `USER.md` $\rightarrow$ on-demand SQLite FTS5 BM25 `session_search` $\rightarrow$ `hermes model` routing $\rightarrow$ Self-Authoring `SKILL.md` + sandbox dry-run + ShareGPT RL export.
5. **Multi-Agent Swarm (`agent-swarm.json` — LangGraph `v1.2.x` / CrewAI / Swarm Board):** Coordinator shards goal $\rightarrow$ OS `git worktree` isolation per writer $\rightarrow$ isolated per-worker Context Cards in PixiJS $\rightarrow$ reactive `@mention` board wakeups $\rightarrow$ Verifier test pass + clean branch merge.

---

## 5. Required Open-Source Packages & Local Setup (Windows Command Prompt)

All dependencies are open source and actively maintained:
* `pixi.js@^8.23.0` (MIT License)
* `animejs@^4.5.0` (MIT License)
* `lucide@^1.89.0` (ISC License)
* `vite@^8.4.2` (MIT License)
* `typescript@^5.8.0` (Apache 2.0 License)
* `vitest@^4.0.0` (MIT License)

Run the following inside `d:\gitFolders\agent_viz` using Windows Command Prompt (`cmd.exe`):

```cmd
npm install
npm test
npm run build
npm run dev
```

Open `http://localhost:5173/` in your browser.

---

## 6. Deploying to GitHub Pages
1. Push the repository to GitHub on `main`.
2. Enable **Settings -> Pages -> Build and deployment -> GitHub Actions**.
3. `.github/workflows/deploy.yml` runs `npm ci`, `npm test`, `npm run build` (`vite.config.ts` uses `base: './'`), and publishes `dist/`.

## 7. Keyboard Shortcuts
* `←` / `→`: Step backward / forward deterministically
* `Space`: Play / Pause
* `Enter`: Approve waiting Security Gate
* `1`–`5`: Switch between the 5 architectures
* `L`: Toggle Main-Area Mechanism Lab
* `C`: Toggle Live Dual-Architecture Compare
* `S`: Open External Systems & Hardware Atlas
* `E`: Open Execution Call-Stack Visualizer
* `P`: Open 25-Part Standalone SVG Library
* `I`: Toggle Inspector Drawer
