/**
 * ============================================================================
 * TESTS: tests/stateReducer.test.ts
 * ============================================================================
 * Verifies deterministic forward/backward scrubbing, compaction math,
 * Hermes skill authoring, and Swarm multi-owner context isolation.
 */

import { describe, expect, it } from 'vitest';
import { computeStateAtStep } from '../src/core/stateReducer';
import type { AgentTrace } from '../src/core/types';

const SAMPLE_TRACE: AgentTrace = {
  schema_version: '2.0',
  id: 'test-trace',
  title: 'Test Trace',
  archetype: 'agent-swarm',
  oss_reference: 'Unit Test',
  context_limit_tokens: 100000,
  nodes: [
    { id: 'u', label: 'User', layer: 'client', kind: 'UI' },
    { id: 'h', label: 'Harness', layer: 'harness', kind: 'Loop' }
  ],
  edges: [{ id: 'e1', from: 'u', to: 'h', protocol: 'IPC' }],
  steps: [
    {
      id: 1,
      title: 'Pin rules & spawn worker',
      from_node: 'u',
      to_node: 'h',
      protocol: 'IPC',
      packet_type: 'USER_INPUT',
      memory_mutations: [
        { op: 'INSERT_CONTEXT', context_owner: 'coordinator', block_id: 'rules', zone: 'pinned', label: 'Rules', tokens: 2000 },
        { op: 'SPAWN_AGENT', context_owner: 'worker-a', block_id: 'w_brief', zone: 'pinned', label: 'Worker A Brief', tokens: 1000 }
      ],
      detail: 'Boot coordinator and worker-a'
    },
    {
      id: 2,
      title: 'Add heavy stdout then cache',
      from_node: 'u',
      to_node: 'h',
      protocol: 'ConPTY',
      packet_type: 'TOOL_RESULT',
      memory_mutations: [
        { op: 'CACHE_PREFIX', context_owner: 'coordinator', target_ids: ['rules'] },
        { op: 'INSERT_CONTEXT', context_owner: 'coordinator', block_id: 'big_log', zone: 'stream', label: 'Stdout', tokens: 50000 }
      ],
      detail: 'Heavy log arrives'
    },
    {
      id: 3,
      title: 'Compact log & author skill & merge worker',
      from_node: 'h',
      to_node: 'u',
      protocol: 'Compact',
      packet_type: 'COMPACT',
      memory_mutations: [
        {
          op: 'COMPACT_RANGE',
          context_owner: 'coordinator',
          target_ids: ['big_log'],
          block_id: 'sum_1',
          zone: 'stream',
          label: 'Summary',
          tokens: 1200
        },
        { op: 'AUTHOR_SKILL', context_owner: 'coordinator', block_id: 'sk1', label: 'auto_fix.py', tokens: 400 },
        { op: 'MERGE_AGENT', context_owner: 'worker-a' }
      ],
      detail: 'Compacted and merged'
    }
  ]
};

describe('computeStateAtStep', () => {
  it('produces identical state regardless of scrubbing order', () => {
    const step2Forward = computeStateAtStep(SAMPLE_TRACE, 1);
    void computeStateAtStep(SAMPLE_TRACE, 2);
    const step2ScrubbedBack = computeStateAtStep(SAMPLE_TRACE, 1);

    expect(step2Forward.totalTokens).toBe(53000);
    expect(step2ScrubbedBack).toEqual(step2Forward);
  });

  it('tracks KV prefix caching, compaction eviction, skill authoring, and worker merge', () => {
    const finalState = computeStateAtStep(SAMPLE_TRACE, 2);

    // Active coordinator tokens: rules(2000) + sum_1(1200) + sk1(400) = 3600; worker-a merged (evicted) = 0
    expect(finalState.totalTokens).toBe(3600);
    expect(finalState.cachedTokens).toBe(2000);
    expect(finalState.compactionCount).toBe(1);
    expect(finalState.authoredSkills).toEqual(['auto_fix.py']);

    const workerCtx = finalState.contexts.find((c) => c.owner === 'worker-a');
    expect(workerCtx?.merged).toBe(true);
    expect(workerCtx?.totalTokens).toBe(0);
  });
});
