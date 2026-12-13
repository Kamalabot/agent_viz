import type { ExecutionFlowTrace } from './execModels';

export const toolCallLifecycleFlow: ExecutionFlowTrace = {
  id: 'tool-patch',
  title: 'IDE Tool Call -> Function Execution (replace_file_content)',
  subtitle: 'Traces how an LLM JSON tool_use becomes a verified atomic file rename + kernel FS Watcher notification.',
  accent: '#38bdf8',
  linkedComponentId: 'ide-lsp-bridge',
  frames: [
    {
      depth: 0,
      fnName: 'harness.decodeToolCall(sseDelta)',
      subsystem: 'L3 Harness Decoder',
      durationMs: 4,
      purpose: 'Parses stop_reason=tool_use and validates target arguments against JSON Schema.',
      inputArgs: '{ target: "src/auth/jwt.ts", anchor: "exp: Date.now()" }',
      returnVal: 'ValidatedToolCall(tc_02)',
      accent: '#a78bfa'
    },
    {
      depth: 1,
      fnName: 'policyGate.evaluate(tc_02)',
      subsystem: 'L3 Policy Gate',
      durationMs: 1200,
      purpose: 'Suspends FSM in GATE_WAITING and renders inline diff modal inside IDE.',
      inputArgs: 'mode="ide", op="write_file"',
      returnVal: 'GateDecision::APPROVED',
      accent: '#fb7185'
    },
    {
      depth: 2,
      fnName: 'patchEngine.verifyAnchorAndWrite()',
      subsystem: 'L5 Local Patch Engine',
      durationMs: 6,
      purpose: 'Confirms target anchor matches uniquely (1 match) and stages temp buffer.',
      inputArgs: 'anchorHash="88f12c", lines=[47..49]',
      returnVal: 'TempFile("jwt.ts.tmp")',
      accent: '#34d399'
    },
    {
      depth: 3,
      fnName: 'os.rename("jwt.ts.tmp", "jwt.ts")',
      subsystem: 'L2 OS Kernel VFS',
      durationMs: 2,
      purpose: 'Atomic POSIX/Win32 rename swaps directory inode without partial writes.',
      inputArgs: 'MoveFileExW(..., REPLACE_EXISTING)',
      returnVal: '0 (Success) -> triggers ReadDirectoryChangesW',
      accent: '#f59e0b'
    },
    {
      depth: 4,
      fnName: 'lsp.publishDiagnostics("jwt.ts")',
      subsystem: 'L1 Language Server',
      durationMs: 14,
      purpose: 'Re-parses AST and confirms TS2345 type error is now resolved.',
      inputArgs: 'URI("file:///src/auth/jwt.ts")',
      returnVal: 'diagnostics: [] (0 errors)',
      accent: '#38bdf8'
    }
  ]
};
