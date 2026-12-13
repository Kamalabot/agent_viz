/**
 * ============================================================================
 * MODULE: src/graph/memoryIngressAnimator.ts
 * ============================================================================
 *
 * ARCHITECTURAL ROLE:
 * Renders the **Data Ingress Rail** on the left side of the PixiJS v8 Working
 * Memory viewport and animates glowing data conduits + packet beads flying
 * from the active system layer port (`L1 User` .. `L7 FTS5/DB`) straight into
 * newly inserted, updated, KV-cached, or compacted blocks!
 *
 * WHY THIS MATTERS:
 * Without a visible ingress rail, new memory blocks appear abruptly inside the
 * context window. Drawing real-time PixiJS Bezier data streams + flying beads
 * visually connects the 7-Layer System Flow (Pane 1) directly into Working Memory
 * allocation (Pane 2).
 * ============================================================================
 */

import { Container, Graphics } from 'pixi.js';
import { SYSTEM_LAYERS, type SystemLayer } from '../core/types';
import { LAYER_ACCENTS_NUM } from '../shapes/colorTokens';
import { makeCrispMono } from '../shapes/pixiHelpers';

export interface IngressTarget {
  targetY: number;
  label: string;
  color: number;
  isCacheScan?: boolean;
}

interface FlyingBead {
  gfx: Graphics;
  p0x: number;
  p0y: number;
  c1x: number;
  c1y: number;
  c2x: number;
  c2y: number;
  p3x: number;
  p3y: number;
  t: number;
  speed: number;
}

const SHORT_PORT_NAMES: Record<SystemLayer, string> = {
  client: 'L1 UI/LSP',
  os: 'L2 OS/Key',
  harness: 'L3 Harness',
  llm: 'L4 LLM SSE',
  sandbox: 'L5 Sandbox',
  mcp: 'L6 MCP RPC',
  backend: 'L7 FTS5/DB'
};

export class MemoryIngressAnimator {
  private railLayer = new Container();
  private conduitLayer = new Container();
  private beadLayer = new Container();
  private beads: FlyingBead[] = [];
  private portPositions = new Map<SystemLayer, { x: number; y: number }>();

  attachTo(stage: Container): void {
    stage.addChild(this.railLayer);
    stage.addChild(this.conduitLayer);
    stage.addChild(this.beadLayer);
  }

  /**
   * Draws the 7 source ports along `x = 8..84` and attaches interactive click
   * popovers so learners can click any source port to see how it feeds memory.
   */
  drawIngressRail(
    railHeight: number,
    activeSourceLayer: SystemLayer | null,
    dpr: number,
    onClickPort: (layer: SystemLayer) => void
  ): void {
    this.railLayer.removeChildren();
    this.portPositions.clear();

    const railX = 8;
    const railW = 74;
    const topY = 12;
    const usableH = Math.max(180, railHeight - 24);
    const slotH = Math.floor(usableH / SYSTEM_LAYERS.length);

    const bg = new Graphics();
    bg.roundRect(railX, topY, railW, usableH, 8)
      .fill({ color: 0x070d1a, alpha: 0.92 })
      .stroke({ width: 1, color: 0x334155, alpha: 0.7 });
    this.railLayer.addChild(bg);

    SYSTEM_LAYERS.forEach((layer, idx) => {
      const py = topY + 6 + idx * slotH;
      const ph = Math.max(20, slotH - 8);
      const isActive = activeSourceLayer === layer.id;
      const accent = LAYER_ACCENTS_NUM[layer.id];

      const port = new Graphics();
      port
        .roundRect(railX + 4, py, railW - 8, ph, 5)
        .fill({ color: accent, alpha: isActive ? 0.32 : 0.08 })
        .stroke({ width: isActive ? 1.8 : 1, color: accent, alpha: isActive ? 1 : 0.38 });

      // Right-side connector pin dot
      const pinX = railX + railW - 4;
      const pinY = Math.round(py + ph / 2);
      port.circle(pinX, pinY, isActive ? 4 : 2.5).fill({ color: accent, alpha: isActive ? 1 : 0.6 });

      port.eventMode = 'static';
      port.cursor = 'pointer';
      port.on('pointertap', () => onClickPort(layer.id));
      this.railLayer.addChild(port);

      const txt = makeCrispMono(SHORT_PORT_NAMES[layer.id], isActive ? 0xffffff : 0x94a3b8, 9.5, dpr, isActive);
      txt.x = railX + 9;
      txt.y = Math.round(py + (ph - 11) / 2);
      this.railLayer.addChild(txt);

      this.portPositions.set(layer.id, { x: pinX, y: pinY });
    });
  }

  /**
   * Draws glowing Bezier conduits from the active source port straight into
   * every target block Y position and spawns animated packet beads!
   */
  emitStreams(
    sourceLayer: SystemLayer,
    contextCardLeftX: number,
    targets: IngressTarget[],
    dpr: number
  ): void {
    this.conduitLayer.removeChildren();
    this.clearBeads();

    const origin = this.portPositions.get(sourceLayer);
    if (!origin || targets.length === 0) return;

    for (const tgt of targets) {
      const p0x = origin.x;
      const p0y = origin.y;
      const p3x = contextCardLeftX + 10;
      const p3y = Math.round(tgt.targetY);
      const midX = Math.round((p0x + p3x) / 2);

      const line = new Graphics();
      line
        .moveTo(p0x, p0y)
        .bezierCurveTo(midX, p0y, midX, p3y, p3x, p3y)
        .stroke({ width: tgt.isCacheScan ? 2.5 : 2, color: tgt.color, alpha: 0.72 });
      this.conduitLayer.addChild(line);

      // Small floating delta badge near entry edge
      if (tgt.label) {
        const badge = makeCrispMono(tgt.label, tgt.color, 9, dpr, true);
        badge.x = Math.round(p0x + 6);
        badge.y = Math.round((p0y + p3y) / 2 - 12);
        this.conduitLayer.addChild(badge);
      }

      // Spawn 3 staggered flying packet beads along the conduit curve
      for (let b = 0; b < 3; b++) {
        const beadGfx = new Graphics();
        beadGfx.circle(0, 0, 3.8).fill({ color: tgt.color, alpha: 0.95 });
        beadGfx.circle(0, 0, 7).fill({ color: tgt.color, alpha: 0.28 });
        this.beadLayer.addChild(beadGfx);
        this.beads.push({
          gfx: beadGfx,
          p0x,
          p0y,
          c1x: midX,
          c1y: p0y,
          c2x: midX,
          c2y: p3y,
          p3x,
          p3y,
          t: b * 0.28,
          speed: 0.95
        });
      }
    }
  }

  /** Advances packet beads smoothly along cubic Bezier splines (`dt <= 0.05s`). */
  tick(dt: number): void {
    for (const b of this.beads) {
      b.t = (b.t + dt * b.speed) % 1;
      const u = 1 - b.t;
      const x =
        u * u * u * b.p0x +
        3 * u * u * b.t * b.c1x +
        3 * u * b.t * b.t * b.c2x +
        b.t * b.t * b.t * b.p3x;
      const y =
        u * u * u * b.p0y +
        3 * u * u * b.t * b.c1y +
        3 * u * b.t * b.t * b.c2y +
        b.t * b.t * b.t * b.p3y;
      b.gfx.x = Math.round(x);
      b.gfx.y = Math.round(y);
    }
  }

  clearStreams(): void {
    this.conduitLayer.removeChildren();
    this.clearBeads();
  }

  private clearBeads(): void {
    for (const b of this.beads) {
      this.beadLayer.removeChild(b.gfx);
      b.gfx.destroy();
    }
    this.beads = [];
  }
}
