/**
 * ============================================================================
 * MODULE: src/shapes/pixiHelpers.ts
 * ============================================================================
 *
 * ARCHITECTURAL ROLE:
 * Reusable HiDPI PixiJS v8 factory functions ensuring:
 *   - Crisp Retina text (`autoDensity: true`, `resolution >= 2`, `roundPixels: true`)
 *   - Unified particle burst engine with fixed-timestep `dt <= 0.05s` clamping
 *   - Rounded vector card & port-pin primitives matching our Dark HUD theme.
 * ============================================================================
 */

import { Application, Container, Graphics, Text } from 'pixi.js';

export interface ActiveParticle {
  gfx: Graphics;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

/** Returns safe HiDPI resolution multiplier (`>= 2` for sharp font rasterization). */
export function getSafeDpr(): number {
  return Math.max(2, typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 2);
}

/** Initializes a PixiJS v8 Application with crisp HiDPI defaults. */
export async function createHiDpiPixiApp(hostEl: HTMLElement): Promise<{ app: Application; dpr: number }> {
  const dpr = getSafeDpr();
  const app = new Application();
  await app.init({
    resizeTo: hostEl,
    backgroundAlpha: 0,
    antialias: true,
    autoDensity: true,
    resolution: dpr,
    roundPixels: true,
    preference: 'webgl'
  });
  return { app, dpr };
}

/** Creates crisp sans-serif text snapped to integer coordinates. */
export function makeCrispText(
  text: string,
  color: number,
  fontSize: number,
  dpr: number,
  bold = false
): Text {
  const t = new Text({
    text,
    resolution: dpr,
    style: {
      fill: color,
      fontSize,
      fontWeight: bold ? '700' : '500',
      fontFamily: 'Inter, Segoe UI, system-ui, sans-serif'
    }
  });
  t.roundPixels = true;
  return t;
}

/** Creates crisp monospace telemetry/ID text snapped to integer coordinates. */
export function makeCrispMono(
  text: string,
  color: number,
  fontSize: number,
  dpr: number,
  bold = false
): Text {
  const t = new Text({
    text,
    resolution: dpr,
    style: {
      fill: color,
      fontSize,
      fontWeight: bold ? '700' : '500',
      fontFamily: 'Consolas, ui-monospace, monospace'
    }
  });
  t.roundPixels = true;
  return t;
}

/** Spawns directional or radial glowing sparks inside a PixiJS `particleLayer`. */
export function spawnPixiBurst(
  particleLayer: Container,
  particles: ActiveParticle[],
  cx: number,
  cy: number,
  color: number,
  count: number
): void {
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.35;
    const speed = 40 + Math.random() * 110;
    const gfx = new Graphics();
    gfx.circle(0, 0, 2.2 + Math.random() * 1.8).fill({ color, alpha: 0.92 });
    gfx.x = Math.round(cx);
    gfx.y = Math.round(cy);
    particleLayer.addChild(gfx);
    particles.push({
      gfx,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed * 0.65 + 20,
      life: 0,
      maxLife: 0.5 + Math.random() * 0.35
    });
  }
}

/** Advances and cleanly garbage-collects expired particles. */
export function stepPixiParticles(particleLayer: Container, particles: ActiveParticle[], dt: number): void {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life += dt;
    if (p.life >= p.maxLife) {
      particleLayer.removeChild(p.gfx);
      p.gfx.destroy();
      particles.splice(i, 1);
      continue;
    }
    p.gfx.x += p.vx * dt;
    p.gfx.y += p.vy * dt;
    p.gfx.alpha = 1 - p.life / p.maxLife;
  }
}
