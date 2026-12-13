/**
 * ============================================================================
 * TESTS: tests/validator.test.ts
 * ============================================================================
 * Validates all 5 built-in archetype traces in `public/traces/*.json`
 * via native JSON module imports (zero Node `@types/node` dependency).
 */

import { describe, expect, it } from 'vitest';
import agentCoderTrace from '../public/traces/agent-coder.json';
import agentSwarmTrace from '../public/traces/agent-swarm.json';
import agenticIdeTrace from '../public/traces/agentic-ide.json';
import automationAppTrace from '../public/traces/automation-app.json';
import hermesHarnessTrace from '../public/traces/hermes-harness.json';
import { validateAgentTrace } from '../src/core/validator';

const PRESETS: Array<[string, unknown]> = [
  ['agentic-ide.json', agenticIdeTrace],
  ['agent-coder.json', agentCoderTrace],
  ['automation-app.json', automationAppTrace],
  ['hermes-harness.json', hermesHarnessTrace],
  ['agent-swarm.json', agentSwarmTrace]
];

describe('validateAgentTrace', () => {
  it.each(PRESETS)('validates built-in preset %s cleanly', (_name, parsed) => {
    const result = validateAgentTrace(parsed);

    expect(result.errors).toEqual([]);
    expect(result.valid).toBe(true);
    expect(result.trace?.steps.length).toBeGreaterThanOrEqual(8);
  });

  it('rejects traces with dangling step node references', () => {
    const badTrace = {
      schema_version: '2.0',
      id: 'bad',
      title: 'Bad',
      archetype: 'agentic-ide',
      oss_reference: 'Test',
      context_limit_tokens: 10000,
      nodes: [
        { id: 'a', label: 'A', layer: 'client', kind: 'UI' },
        { id: 'b', label: 'B', layer: 'harness', kind: 'Loop' }
      ],
      edges: [{ id: 'e1', from: 'a', to: 'b', protocol: 'IPC' }],
      steps: [
        {
          id: 1,
          title: 'Bad hop',
          from_node: 'a',
          to_node: 'missing_node',
          protocol: 'IPC',
          packet_type: 'USER_INPUT',
          detail: 'Should fail validation'
        }
      ]
    };

    const result = validateAgentTrace(badTrace);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes('missing_node'))).toBe(true);
  });
});
