/**
 * ============================================================================
 * TESTS: tests/visualLibrary.test.ts
 * ============================================================================
 */

import { describe, expect, it } from 'vitest';
import {
  VISUAL_COMPONENTS,
  VISUAL_COMPONENT_MAP,
  buildStandaloneSvg
} from '../src/components/registry';
import { SYSTEM_LAYERS } from '../src/core/types';
import { LAYER_COMPARTMENTS } from '../src/swimlane/layerInternals';
import { LAYER_PIPELINES } from '../src/visuals/LayerDeepDiveView';
import { MICRO_SIMS } from '../src/visuals/MicroSimLibrary';

describe('20-Part Visual Component Library & Layer Pipelines', () => {
  it('generates standalone SVG markup for all 25 modular visual components', () => {
    expect(VISUAL_COMPONENTS.length).toBe(25);
    for (const comp of VISUAL_COMPONENTS) {
      const svg = buildStandaloneSvg(comp.id);
      expect(svg).toContain('<svg xmlns="http://www.w3.org/2000/svg"');
      expect(svg).toContain('</svg>');
    }
  });

  it('defines multi-stage internals and Sender/Processor/Receiver compartments for all 7 layers', () => {
    for (const layer of SYSTEM_LAYERS) {
      expect(LAYER_PIPELINES[layer.id].length).toBeGreaterThanOrEqual(4);
      expect(LAYER_COMPARTMENTS[layer.id].receiver.name.length).toBeGreaterThan(0);
      expect(LAYER_COMPARTMENTS[layer.id].sender.name.length).toBeGreaterThan(0);
      expect(LAYER_COMPARTMENTS[layer.id].processorStages.length).toBeGreaterThanOrEqual(3);
    }
    expect(LAYER_PIPELINES.llm.length).toBe(5);
  });

  it('links every Mechanism Lab assembly part to an existing SVG component', () => {
    for (const sim of Object.values(MICRO_SIMS)) {
      expect(VISUAL_COMPONENT_MAP[sim.primaryComponent]).toBeDefined();
      for (const part of sim.assembledParts) {
        expect(VISUAL_COMPONENT_MAP[part.componentId]).toBeDefined();
      }
    }
  });
});
