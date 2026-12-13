/**
 * ============================================================================
 * MODULE: src/core/stateReducer.ts
 * ============================================================================
 *
 * ARCHITECTURAL ROLE:
 * Pure, side-effect-free state reducer that computes the exact visual and
 * telemetry snapshot `DerivedVizState` at any `stepIndex` in an `AgentTrace`.
 *
 *   (AgentTrace, stepIndex) ──► replay steps[0..stepIndex] ──► DerivedVizState
 *
 * WHY REPLAY FROM STEP 0 INSTEAD OF INCREMENTAL MUTATION?
 * If a user clicks Step 10, scrubs backward to Step 3, jumps to Step 14, and
 * switches traces, incremental `applyDelta()` / `undoDelta()` handlers quickly
 * suffer off-by-one bugs on compactions and multi-agent merges. Replaying
 * 15–30 steps in memory takes < 0.2 ms and mathematically guarantees that
 * Step K looks 100% identical whether reached forward, backward, or via URL!
 * ============================================================================
 */

import type {
  AgentTrace,
  DerivedVizState,
  InFlightCall,
  MemoryBlockState,
  MemoryMutation,
  OwnerContextState
} from './types';

interface MutableOwnerContext {
  owner: string;
  roleLabel: string;
  active: boolean;
  merged: boolean;
  blocks: Map<string, MemoryBlockState>;
}

/**
 * Ensures an isolated context bucket exists for `owner` (`'primary'` or a
 * Swarm worker such as `'worker-coder'`).
 */
function ensureOwner(
  owners: Map<string, MutableOwnerContext>,
  owner: string,
  roleLabel?: string
): MutableOwnerContext {
  let ctx = owners.get(owner);
  if (!ctx) {
    ctx = {
      owner,
      roleLabel: roleLabel ?? (owner === 'primary' ? 'Primary Context Window' : owner),
      active: true,
      merged: false,
      blocks: new Map<string, MemoryBlockState>()
    };
    owners.set(owner, ctx);
  } else if (roleLabel) {
    ctx.roleLabel = roleLabel;
  }
  return ctx;
}

/**
 * Applies a single declarative `MemoryMutation` to the multi-owner context map,
 * tracking compaction counts, in-flight tool calls, and self-authored skills.
 */
function applyMutation(
  owners: Map<string, MutableOwnerContext>,
  inFlightCalls: Map<string, InFlightCall>,
  authoredSkills: Set<string>,
  mut: MemoryMutation,
  stepIdx: number,
  counters: { compactionCount: number }
): void {
  const owner = mut.context_owner ?? 'primary';

  switch (mut.op) {
    case 'SPAWN_AGENT': {
      const ctx = ensureOwner(owners, owner, mut.label ?? owner);
      ctx.active = true;
      ctx.merged = false;
      if (mut.block_id && mut.tokens !== undefined) {
        ctx.blocks.set(mut.block_id, {
          id: mut.block_id,
          owner,
          zone: mut.zone ?? 'pinned',
          label: mut.label ?? 'Scoped Brief',
          tokens: mut.tokens,
          cached: false,
          updatedAtStep: stepIdx
        });
      }
      break;
    }

    case 'MERGE_AGENT': {
      const ctx = ensureOwner(owners, owner);
      ctx.active = false;
      ctx.merged = true;
      // Visually retire worker blocks once merged back into Coordinator.
      for (const blk of ctx.blocks.values()) {
        blk.zone = 'evicted';
        blk.updatedAtStep = stepIdx;
      }
      break;
    }

    case 'INSERT_CONTEXT': {
      const ctx = ensureOwner(owners, owner);
      const id = mut.block_id ?? `blk_${stepIdx}_${ctx.blocks.size}`;
      ctx.blocks.set(id, {
        id,
        owner,
        zone: mut.zone ?? 'working',
        label: mut.label ?? 'Context Block',
        tokens: Math.max(0, mut.tokens ?? 0),
        cached: false,
        updatedAtStep: stepIdx
      });
      break;
    }

    case 'UPDATE_CONTEXT': {
      const ctx = ensureOwner(owners, owner);
      const id = mut.block_id ?? '';
      const existing = ctx.blocks.get(id);
      if (existing) {
        if (mut.label !== undefined) existing.label = mut.label;
        if (mut.tokens !== undefined) existing.tokens = Math.max(0, mut.tokens);
        if (mut.zone !== undefined) existing.zone = mut.zone;
        existing.updatedAtStep = stepIdx;
      } else if (id) {
        ctx.blocks.set(id, {
          id,
          owner,
          zone: mut.zone ?? 'working',
          label: mut.label ?? id,
          tokens: Math.max(0, mut.tokens ?? 0),
          cached: false,
          updatedAtStep: stepIdx
        });
      }
      break;
    }

    case 'CACHE_PREFIX': {
      // Marks target prefix blocks (or all `pinned` + `tools` blocks) as KV-cached.
      const ctx = ensureOwner(owners, owner);
      const targets = mut.target_ids ? new Set(mut.target_ids) : null;
      for (const blk of ctx.blocks.values()) {
        if (targets ? targets.has(blk.id) : blk.zone === 'pinned' || blk.zone === 'tools') {
          blk.cached = true;
          blk.updatedAtStep = stepIdx;
        }
      }
      break;
    }

    case 'COMPACT_RANGE': {
      // Moves bulky old turns/tool logs to `evicted` and inserts a compact summary block.
      const ctx = ensureOwner(owners, owner);
      counters.compactionCount += 1;
      for (const targetId of mut.target_ids ?? []) {
        const blk = ctx.blocks.get(targetId);
        if (blk) {
          blk.zone = 'evicted';
          blk.cached = false;
          blk.updatedAtStep = stepIdx;
        }
      }
      const summaryId = mut.block_id ?? `compact_summary_${stepIdx}`;
      ctx.blocks.set(summaryId, {
        id: summaryId,
        owner,
        zone: mut.zone ?? 'stream',
        label: mut.label ?? 'Compacted Turn Summary',
        tokens: Math.max(0, mut.tokens ?? 900),
        cached: false,
        updatedAtStep: stepIdx
      });
      break;
    }

    case 'EVICT_CONTEXT': {
      const ctx = ensureOwner(owners, owner);
      for (const targetId of mut.target_ids ?? []) {
        const blk = ctx.blocks.get(targetId);
        if (blk) {
          blk.zone = 'evicted';
          blk.cached = false;
          blk.updatedAtStep = stepIdx;
        }
      }
      break;
    }

    case 'SPAWN_CALL': {
      const callId = mut.block_id ?? `call_${stepIdx}`;
      inFlightCalls.set(callId, {
        id: callId,
        label: mut.label ?? callId,
        owner,
        startedAtStep: stepIdx
      });
      break;
    }

    case 'RESOLVE_CALL': {
      if (mut.block_id) {
        inFlightCalls.delete(mut.block_id);
      }
      break;
    }

    case 'AUTHOR_SKILL': {
      if (mut.label) {
        authoredSkills.add(mut.label);
      }
      const ctx = ensureOwner(owners, owner);
      if (mut.block_id) {
        ctx.blocks.set(mut.block_id, {
          id: mut.block_id,
          owner,
          zone: mut.zone ?? 'tools',
          label: mut.label ?? 'Self-Authored Skill',
          tokens: Math.max(0, mut.tokens ?? 350),
          cached: false,
          updatedAtStep: stepIdx
        });
      }
      break;
    }
  }
}

/**
 * Pure deterministic reducer returning the complete UI + PixiJS + Swimlane state
 * at `stepIndex` (`-1` represents initial pre-run state before Step 1 fires).
 *
 * @param trace - Validated `AgentTrace` document.
 * @param stepIndex - Zero-based step index (`-1` .. `trace.steps.length - 1`).
 */
export function computeStateAtStep(trace: AgentTrace, stepIndex: number): DerivedVizState {
  const clamped = Math.max(-1, Math.min(stepIndex, trace.steps.length - 1));
  const owners = new Map<string, MutableOwnerContext>();
  const inFlightCalls = new Map<string, InFlightCall>();
  const authoredSkills = new Set<string>();
  const osLog: Array<{ stepId: number; event: string }> = [];
  const backendLog: Array<{ stepId: number; effect: string }> = [];
  const counters = { compactionCount: 0 };

  let totalLatencyMs = 0;

  // Replay steps[0..clamped] deterministically.
  for (let i = 0; i <= clamped; i++) {
    const step = trace.steps[i];
    totalLatencyMs += step.latency_ms ?? 0;

    if (step.os_event) {
      osLog.push({ stepId: step.id, event: step.os_event });
    }
    if (step.backend_effect) {
      backendLog.push({ stepId: step.id, effect: step.backend_effect });
    }

    for (const mut of step.memory_mutations ?? []) {
      applyMutation(owners, inFlightCalls, authoredSkills, mut, i, counters);
    }
  }

  // Ensure at least a primary context frame exists even at stepIndex = -1.
  if (owners.size === 0) {
    ensureOwner(
      owners,
      'primary',
      trace.archetype === 'agent-swarm' ? 'Coordinator Context' : 'Working Context Window'
    );
  }

  // Compute per-owner and global token budgets (excluding `evicted` blocks from active billing).
  const contexts: OwnerContextState[] = [];
  let globalActiveTokens = 0;
  let globalCachedTokens = 0;

  for (const ctx of owners.values()) {
    const blocks = Array.from(ctx.blocks.values());
    let ownerActive = 0;
    let ownerCached = 0;
    for (const blk of blocks) {
      if (blk.zone !== 'evicted') {
        ownerActive += blk.tokens;
        if (blk.cached) {
          ownerCached += blk.tokens;
        }
      }
    }
    globalActiveTokens += ownerActive;
    globalCachedTokens += ownerCached;

    contexts.push({
      owner: ctx.owner,
      roleLabel: ctx.roleLabel,
      active: ctx.active,
      merged: ctx.merged,
      blocks,
      totalTokens: ownerActive,
      cachedTokens: ownerCached,
      utilizationPct: Math.min(100, Math.round((ownerActive / trace.context_limit_tokens) * 1000) / 10)
    });
  }

  const currentStep = clamped >= 0 ? trace.steps[clamped] : null;
  // If the trace explicitly reports `cached_tokens` on the current LLM step, surface the larger
  // accurate count so KV cache telemetry stays faithful to real provider billing.
  const effectiveCached = Math.max(globalCachedTokens, currentStep?.cached_tokens ?? 0);

  return {
    stepIndex: clamped,
    currentStep,
    totalTokens: globalActiveTokens,
    cachedTokens: Math.min(globalActiveTokens, effectiveCached),
    utilizationPct: Math.min(100, Math.round((globalActiveTokens / trace.context_limit_tokens) * 1000) / 10),
    compactionCount: counters.compactionCount,
    contexts,
    authoredSkills: Array.from(authoredSkills),
    inFlightCalls: Array.from(inFlightCalls.values()),
    osLog,
    backendLog,
    totalLatencyMs,
    requiresGateApproval: currentStep?.gate_status === 'WAIT_APPROVAL'
  };
}
