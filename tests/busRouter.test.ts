/**
 * ============================================================================
 * TESTS: tests/busRouter.test.ts
 * ============================================================================
 * Verifies non-overlapping Top/Bottom Bus routing for multi-layer jumps and
 * gutter routing for adjacent columns.
 */

import { describe, expect, it } from 'vitest';
import { computeInterLayerRoute, type NodePortCoords } from '../src/shapes/busRouter';

function mockPort(colIndex: number): NodePortCoords {
  const leftX = colIndex * 120 + 10;
  return {
    colIndex,
    leftX,
    rightX: leftX + 100,
    centerX: leftX + 50,
    receiverY: 90,
    processorY: 160,
    senderY: 230
  };
}

describe('computeInterLayerRoute', () => {
  it('routes adjacent columns directly through the gutter', () => {
    const res = computeInterLayerRoute(mockPort(2), mockPort(3), 14, 340, 0);
    expect(res.channel).toBe('gutter');
    expect(res.d).toContain('C ');
  });

  it('routes forward multi-layer jumps cleanly over the top bus', () => {
    const res = computeInterLayerRoute(mockPort(0), mockPort(4), 14, 340, 1);
    expect(res.channel).toBe('top-bus');
    expect(res.d).toContain('Q ');
  });

  it('routes backward multi-layer returns cleanly along the bottom bus', () => {
    const res = computeInterLayerRoute(mockPort(5), mockPort(2), 14, 340, 2);
    expect(res.channel).toBe('bottom-bus');
    expect(res.d).toContain('Q ');
  });
});
