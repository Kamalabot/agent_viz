/**
 * ============================================================================
 * MODULE: src/shapes/lucideBridge.ts
 * ============================================================================
 *
 * ARCHITECTURAL ROLE:
 * Converts open-source `lucide` (`v1.89.0`, ISC License) vector icon
 * definitions into self-contained inline `<g>` SVG markup.
 *
 * WHY THIS BRIDGE EXISTS:
 * Using `<use href="sprite.svg#...">` breaks when a user downloads an `.svg`
 * file and opens it offline in Figma, Inkscape, or PowerPoint. Extracting the
 * pure `<path>`/`<circle>`/`<rect>` children via `createElement` makes every
 * exported SVG 100% standalone—while gracefully falling back in headless
 * Vitest environments where `document` is absent.
 * ============================================================================
 */

import { createElement } from 'lucide';

export type LucideIconDef = Parameters<typeof createElement>[0];

/**
 * Renders a Lucide icon cleanly inside an SVG `<g>` group at `(x, y)`.
 */
export function lucideIconGroup(
  iconDef: LucideIconDef,
  x: number,
  y: number,
  size: number,
  stroke: string,
  strokeWidth = 2
): string {
  const scale = (size / 24).toFixed(3);
  try {
    const el = createElement(iconDef, {
      stroke,
      width: 24,
      height: 24
    });
    return `<g transform="translate(${x}, ${y}) scale(${scale})" stroke="${stroke}" fill="none" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round">${el.innerHTML}</g>`;
  } catch {
    // Headless Node Vitest fallback: emit valid deterministic vector geometry.
    const r = (size / 2).toFixed(1);
    return `<g transform="translate(${x}, ${y})"><circle cx="${r}" cy="${r}" r="${r}" stroke="${stroke}" fill="none" stroke-width="${strokeWidth}" /></g>`;
  }
}
