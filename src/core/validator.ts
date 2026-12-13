/**
 * ============================================================================
 * MODULE: src/core/validator.ts
 * ============================================================================
 *
 * ARCHITECTURAL ROLE:
 * Performs strict, zero-dependency runtime validation of any JSON trace loaded
 * from `public/traces/*.json`, `localStorage`, or pasted into the Trace Editor.
 *
 * WHY ZERO-DEPENDENCY VALIDATION?
 * Pulling a heavy JSON-Schema runtime (like Ajv) adds unnecessary bundle weight
 * and CSP/eval friction for GitHub Pages static builds. This validator checks
 * every structural invariant directly and returns exact field paths
 * (e.g., `steps[3].from_node references unknown node "foo"`) so users editing
 * custom traces get immediate, actionable feedback.
 * ============================================================================
 */

import type {
  AgentTrace,
  ArchetypeId,
  GateStatus,
  MemoryMutationOp,
  MemoryZone,
  PacketType,
  SystemLayer
} from './types';

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  trace?: AgentTrace;
}

const VALID_ARCHETYPES = new Set<ArchetypeId>([
  'agentic-ide',
  'agent-coder',
  'automation-app',
  'hermes-harness',
  'agent-swarm'
]);

const VALID_LAYERS = new Set<SystemLayer>([
  'client',
  'os',
  'harness',
  'llm',
  'sandbox',
  'mcp',
  'backend'
]);

const VALID_PACKETS = new Set<PacketType>([
  'USER_INPUT',
  'OS_IPC',
  'CONTEXT_PACK',
  'SSE_STREAM',
  'TOOL_CALL',
  'TOOL_RESULT',
  'MCP_JSONRPC',
  'PERMISSION_GATE',
  'COMPACT',
  'SWARM_MSG',
  'SKILL_WRITE',
  'BACKEND_WRITE'
]);

const VALID_MUTATION_OPS = new Set<MemoryMutationOp>([
  'INSERT_CONTEXT',
  'UPDATE_CONTEXT',
  'CACHE_PREFIX',
  'COMPACT_RANGE',
  'EVICT_CONTEXT',
  'SPAWN_CALL',
  'RESOLVE_CALL',
  'SPAWN_AGENT',
  'MERGE_AGENT',
  'AUTHOR_SKILL'
]);

const VALID_ZONES = new Set<MemoryZone>(['pinned', 'tools', 'working', 'stream', 'evicted']);
const VALID_GATES = new Set<GateStatus>(['NONE', 'WAIT_APPROVAL', 'APPROVED', 'SANDBOX_AUTO']);

/**
 * Validates an arbitrary parsed JSON value against the `AgentVizTrace` v2.0 contract.
 *
 * @param raw - Unknown object returned by `JSON.parse()` or `fetch().json()`.
 * @returns `{ valid: true, trace }` if safe to render; `{ valid: false, errors }` otherwise.
 */
export function validateAgentTrace(raw: unknown): ValidationResult {
  const errors: string[] = [];

  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
    return { valid: false, errors: ['Root value must be a JSON object.'] };
  }

  const obj = raw as Record<string, unknown>;

  if (obj.schema_version !== '2.0') {
    errors.push(`schema_version must be "2.0" (received ${JSON.stringify(obj.schema_version)}).`);
  }
  if (typeof obj.id !== 'string' || obj.id.trim().length === 0) {
    errors.push('id must be a non-empty string.');
  }
  if (typeof obj.title !== 'string' || obj.title.trim().length === 0) {
    errors.push('title must be a non-empty string.');
  }
  if (!VALID_ARCHETYPES.has(obj.archetype as ArchetypeId)) {
    errors.push(`archetype must be one of: ${Array.from(VALID_ARCHETYPES).join(', ')}.`);
  }
  if (typeof obj.oss_reference !== 'string' || obj.oss_reference.trim().length === 0) {
    errors.push('oss_reference must be a non-empty string.');
  }
  if (typeof obj.context_limit_tokens !== 'number' || obj.context_limit_tokens < 1000) {
    errors.push('context_limit_tokens must be a number >= 1000.');
  }

  // Validate nodes and build lookup set for referential integrity checks.
  const nodeIds = new Set<string>();
  if (!Array.isArray(obj.nodes) || obj.nodes.length < 2) {
    errors.push('nodes must be an array with at least 2 nodes.');
  } else {
    obj.nodes.forEach((n, idx) => {
      if (typeof n !== 'object' || n === null) {
        errors.push(`nodes[${idx}] must be an object.`);
        return;
      }
      const node = n as Record<string, unknown>;
      if (typeof node.id !== 'string' || node.id.length === 0) {
        errors.push(`nodes[${idx}].id must be a non-empty string.`);
      } else if (nodeIds.has(node.id)) {
        errors.push(`Duplicate node id "${node.id}" at nodes[${idx}].`);
      } else {
        nodeIds.add(node.id);
      }
      if (typeof node.label !== 'string' || node.label.length === 0) {
        errors.push(`nodes[${idx}].label must be a non-empty string.`);
      }
      if (!VALID_LAYERS.has(node.layer as SystemLayer)) {
        errors.push(`nodes[${idx}].layer "${String(node.layer)}" is invalid.`);
      }
      if (typeof node.kind !== 'string' || node.kind.length === 0) {
        errors.push(`nodes[${idx}].kind must be a non-empty string.`);
      }
    });
  }

  // Validate edges and check that endpoints exist in `nodes`.
  if (!Array.isArray(obj.edges) || obj.edges.length < 1) {
    errors.push('edges must be a non-empty array.');
  } else {
    obj.edges.forEach((e, idx) => {
      if (typeof e !== 'object' || e === null) {
        errors.push(`edges[${idx}] must be an object.`);
        return;
      }
      const edge = e as Record<string, unknown>;
      if (typeof edge.id !== 'string' || edge.id.length === 0) {
        errors.push(`edges[${idx}].id must be a non-empty string.`);
      }
      if (typeof edge.from !== 'string' || !nodeIds.has(edge.from)) {
        errors.push(`edges[${idx}].from "${String(edge.from)}" does not match any node id.`);
      }
      if (typeof edge.to !== 'string' || !nodeIds.has(edge.to)) {
        errors.push(`edges[${idx}].to "${String(edge.to)}" does not match any node id.`);
      }
      if (typeof edge.protocol !== 'string' || edge.protocol.length === 0) {
        errors.push(`edges[${idx}].protocol must be a non-empty string.`);
      }
    });
  }

  // Validate steps, packet types, node references, and memory mutations.
  if (!Array.isArray(obj.steps) || obj.steps.length < 1) {
    errors.push('steps must be a non-empty array.');
  } else {
    obj.steps.forEach((s, idx) => {
      if (typeof s !== 'object' || s === null) {
        errors.push(`steps[${idx}] must be an object.`);
        return;
      }
      const step = s as Record<string, unknown>;
      if (typeof step.id !== 'number') {
        errors.push(`steps[${idx}].id must be a number.`);
      }
      if (typeof step.title !== 'string' || step.title.length === 0) {
        errors.push(`steps[${idx}].title must be a non-empty string.`);
      }
      if (typeof step.from_node !== 'string' || !nodeIds.has(step.from_node)) {
        errors.push(`steps[${idx}].from_node "${String(step.from_node)}" does not match any node id.`);
      }
      if (typeof step.to_node !== 'string' || !nodeIds.has(step.to_node)) {
        errors.push(`steps[${idx}].to_node "${String(step.to_node)}" does not match any node id.`);
      }
      if (!VALID_PACKETS.has(step.packet_type as PacketType)) {
        errors.push(`steps[${idx}].packet_type "${String(step.packet_type)}" is invalid.`);
      }
      if (step.gate_status !== undefined && !VALID_GATES.has(step.gate_status as GateStatus)) {
        errors.push(`steps[${idx}].gate_status "${String(step.gate_status)}" is invalid.`);
      }
      if (typeof step.detail !== 'string' || step.detail.length === 0) {
        errors.push(`steps[${idx}].detail must be a non-empty string.`);
      }

      if (step.memory_mutations !== undefined) {
        if (!Array.isArray(step.memory_mutations)) {
          errors.push(`steps[${idx}].memory_mutations must be an array.`);
        } else {
          step.memory_mutations.forEach((m, mIdx) => {
            if (typeof m !== 'object' || m === null) {
              errors.push(`steps[${idx}].memory_mutations[${mIdx}] must be an object.`);
              return;
            }
            const mut = m as Record<string, unknown>;
            if (!VALID_MUTATION_OPS.has(mut.op as MemoryMutationOp)) {
              errors.push(`steps[${idx}].memory_mutations[${mIdx}].op "${String(mut.op)}" is invalid.`);
            }
            if (mut.zone !== undefined && !VALID_ZONES.has(mut.zone as MemoryZone)) {
              errors.push(`steps[${idx}].memory_mutations[${mIdx}].zone "${String(mut.zone)}" is invalid.`);
            }
          });
        }
      }
    });
  }

  if (errors.length > 0) {
    console.warn('[AgentViz:Trace] Validation failed:', errors);
    return { valid: false, errors };
  }

  return { valid: true, errors: [], trace: obj as unknown as AgentTrace };
}
