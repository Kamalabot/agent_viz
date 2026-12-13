/**
 * ============================================================================
 * TESTS: tests/systemsAtlas.test.ts
 * ============================================================================
 * Verifies all 6 External & Hardware System Abstraction models contain 5 tiers
 * and valid linked visual components.
 */

import { describe, expect, it } from 'vitest';
import { VISUAL_COMPONENT_MAP } from '../src/components/registry';
import { EXTERNAL_SYSTEMS } from '../src/systems/SystemsAtlasView';

describe('External Systems & Hardware Multi-Layer Atlas', () => {
  it('defines 6 complete 5-tier external & hardware systems', () => {
    expect(EXTERNAL_SYSTEMS.length).toBe(6);
    for (const sys of EXTERNAL_SYSTEMS) {
      expect(sys.tiers.length).toBe(5);
      for (const tier of sys.tiers) {
        if (tier.linkedComponentId) {
          expect(VISUAL_COMPONENT_MAP[tier.linkedComponentId]).toBeDefined();
        }
      }
    }
  });
});
