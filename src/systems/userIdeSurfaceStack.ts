import type { ExternalSystemModel } from './systemModels';

export const userIdeSurfaceStackModel: ExternalSystemModel = {
  id: 'user-ide-surface',
  title: 'User Interaction & Client IDE Surface Stack',
  subtitle: 'How developer keystrokes, editor buffers, LSP ASTs, and inline diff modals cross process boundaries cleanly.',
  ossReference: 'Zed GPU UI / VS Code Extension Host + Language Server Protocol',
  accent: '#38bdf8',
  tiers: [
    {
      level: 5,
      name: 'Human Developer / Voice / Chat Surface',
      role: 'Captures natural language prompt, voice STT, or explicit Diff Approve/Reject decisions.',
      ingressProtocol: 'Keyboard / Mouse / Mic Stream',
      processorMechanic: 'Input focus & accessibility event capture',
      egressOutput: 'Raw User Intent',
      accent: '#38bdf8'
    },
    {
      level: 4,
      name: 'GPU / DOM Presentation & Inline Diff Renderer',
      role: 'Maintains 60–120 FPS typing/scrolling while streaming SSE markdown and red/green patch hunks.',
      ingressProtocol: 'SSE Deltas + Proposed Edits',
      processorMechanic: 'Incremental layout & virtualized editor buffer rendering',
      egressOutput: 'Visual UI + Approval Event',
      accent: '#a78bfa'
    },
    {
      level: 3,
      name: 'Language Server Client (LSP) & AST Context',
      role: 'Pulls active cursor symbols, compiler errors (TS2345), and hover types locally.',
      ingressProtocol: 'Buffer Change Delta',
      processorMechanic: 'textDocument/publishDiagnostics & symbol resolution',
      egressOutput: 'Structured Context Bundle',
      accent: '#34d399',
      linkedComponentId: 'ide-lsp-bridge'
    },
    {
      level: 2,
      name: 'Extension Host Isolation Process',
      role: 'Runs extensions & agent adapters outside the main UI render thread to prevent hangs.',
      ingressProtocol: 'Internal RPC Message',
      processorMechanic: 'Async message queue + workspace permission enforcement',
      egressOutput: 'Serialized IPC Payload',
      accent: '#818cf8'
    },
    {
      level: 1,
      name: 'OS IPC Pipe / WebSocket Egress',
      role: 'Flushes framed JSON messages over Named Pipe / Unix Socket / TLS WebSocket to the Agent Harness.',
      ingressProtocol: 'Framed Byte Stream',
      processorMechanic: 'Kernel pipe write (`WriteFile` / `write`)',
      egressOutput: 'Delivered to L2 OS -> L3 Harness',
      accent: '#f59e0b',
      linkedComponentId: 'os-ipc-fs-watcher'
    }
  ]
};
