/**
 * ============================================================================
 * MODULE: src/shapes/timelineChoreographer.ts
 * ============================================================================
 *
 * ARCHITECTURAL ROLE:
 * Shared Anime.js v4 animation choreography helpers so SVG diagrams, layer
 * stages, and mechanism simulators run deterministic, cancellable sequences
 * without duplicating boilerplate or cascading `setTimeout` chains.
 * ============================================================================
 */

import { animate, createTimeline } from 'animejs';

/**
 * Plays a staggered 3-phase mechanical assembly sequence on an SVG container:
 *   Phase 1 (`0ms`):   `.vc-part` structural frames snap into place.
 *   Phase 2 (`180ms`): `.vc-assemble` moving pieces lock in.
 *   Phase 3 (`360ms`): `.vc-flow` conduits and `.vc-pulse` cores ignite.
 */
export function playMechanicalAssembly(svgEl: SVGSVGElement): ReturnType<typeof createTimeline> {
  const tl = createTimeline({
    autoplay: true,
    defaults: { ease: 'outCubic' }
  });

  const parts = svgEl.querySelectorAll('.vc-part');
  const assemble = svgEl.querySelectorAll('.vc-assemble');
  const flows = svgEl.querySelectorAll('.vc-flow');
  const pulses = svgEl.querySelectorAll('.vc-pulse');

  if (parts.length > 0) {
    tl.add(parts, {
      opacity: [0.35, 1],
      scale: [0.96, 1],
      duration: 340
    });
  }

  if (assemble.length > 0) {
    tl.add(
      assemble,
      {
        translateY: [10, 0],
        opacity: [0.25, 1],
        duration: 420,
        ease: 'outBack'
      },
      120
    );
  }

  if (flows.length > 0) {
    tl.add(
      flows,
      {
        opacity: [0.15, 1],
        strokeDashoffset: [28, 0],
        duration: 500
      },
      240
    );
  }

  if (pulses.length > 0) {
    tl.add(
      pulses,
      {
        scale: [0.92, 1.05, 1],
        opacity: [0.4, 1],
        duration: 450,
        ease: 'outBack'
      },
      320
    );
  }

  return tl;
}

/**
 * Quick radial pulse highlight for DOM/SVG badges without replacing full timelines.
 */
export function pulseHighlight(targets: NodeListOf<Element> | Element): void {
  animate(targets, {
    scale: [1, 1.08, 1],
    duration: 320,
    ease: 'outBack'
  });
}
