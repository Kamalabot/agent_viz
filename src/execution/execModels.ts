/**
 * ============================================================================
 * MODULE: src/execution/execModels.ts
 * ============================================================================
 *
 * ARCHITECTURAL ROLE:
 * Models real-life **Function Call, Skill Compilation, MCP Call, and Sandbox
 * VM Execution Stacks**—showing every call-stack depth frame from LLM JSON
 * emission down to OS syscalls, kernel boundaries, and return values.
 * ============================================================================
 */

export type ExecutionFlowId = 'tool-patch' | 'sandbox-vm-exec' | 'hermes-skill-run' | 'mcp-tool-exec';

export interface ExecCallFrame {
  depth: number;
  fnName: string;
  subsystem: string;
  durationMs: number;
  purpose: string;
  inputArgs: string;
  returnVal: string;
  accent: string;
}

export interface ExecutionFlowTrace {
  id: ExecutionFlowId;
  title: string;
  subtitle: string;
  accent: string;
  linkedComponentId: string;
  frames: ExecCallFrame[];
}
