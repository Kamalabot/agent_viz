/**
 * ============================================================================
 * TESTS: tests/executionFlows.test.ts
 * ============================================================================
 */

import { describe, expect, it } from 'vitest';
import { VISUAL_COMPONENT_MAP } from '../src/components/registry';
import { EXECUTION_FLOWS } from '../src/execution/ExecutionFlowModal';

describe('Execution Flow Call-Stack Simulator', () => {
  it('defines 4 multi-depth execution call-stack flows with valid linked SVG parts', () => {
    expect(EXECUTION_FLOWS.length).toBe(4);
    for (const flow of EXECUTION_FLOWS) {
      expect(flow.frames.length).toBeGreaterThanOrEqual(4);
      expect(VISUAL_COMPONENT_MAP[flow.linkedComponentId]).toBeDefined();
    }
  });
});
