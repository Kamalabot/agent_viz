/**
 * ============================================================================
 * MODULE: src/shapes/svgPrimitives.ts
 * ============================================================================
 *
 * ARCHITECTURAL ROLE:
 * Shared geometric SVG pattern builders used across the 20-part component
 * library, Mechanism Lab, and Layer Deep-Dive stages. Promotes "show with
 * shapes and visual patterns, use text sparingly" consistently across the app.
 * ============================================================================
 */

import { escapeHtml } from '../core/glossary';

/** Draws a crisp technical box with optional top accent stripe. */
export function svgPanel(
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  stroke: string,
  opts: { rx?: number; dashed?: boolean; topStripe?: string; cls?: string } = {}
): string {
  const rx = opts.rx ?? 8;
  const dash = opts.dashed ? ' stroke-dasharray="5 4"' : '';
  const cls = opts.cls ? ` class="${opts.cls}"` : '';
  const stripe = opts.topStripe
    ? `<rect x="${x + 1}" y="${y + 1}" width="${w - 2}" height="4" rx="2" fill="${opts.topStripe}" opacity="0.9" />`
    : '';
  return `<g${cls}><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="1.5"${dash} />${stripe}</g>`;
}

/** Draws a classic 3D-style cylinder representing SQLite, Postgres, or NVMe storage. */
export function svgCylinder(
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  stroke: string,
  label = ''
): string {
  const rx = w / 2;
  const ry = 8;
  const cx = x + rx;
  const topY = y + ry;
  const botY = y + h - ry;
  const txt = label
    ? `<text x="${cx}" y="${y + h / 2 + 8}" text-anchor="middle" fill="#e2e8f0" font-size="9.5" font-weight="700" font-family="monospace">${escapeHtml(label)}</text>`
    : '';
  return `
    <g class="vc-part">
      <path d="M ${x} ${topY} L ${x} ${botY} A ${rx} ${ry} 0 0 0 ${x + w} ${botY} L ${x + w} ${topY} Z" fill="${fill}" stroke="${stroke}" stroke-width="1.5" />
      <ellipse cx="${cx}" cy="${topY}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="1.5" />
      <ellipse cx="${cx}" cy="${topY}" rx="${rx - 4}" ry="${ry - 3}" fill="${stroke}" opacity="0.22" />
      ${txt}
    </g>
  `;
}

/** Draws a visual matrix / tensor heatbar row (ideal for Embeddings, VRAM, or Cache blocks). */
export function svgMatrixRow(
  x: number,
  y: number,
  cells: number,
  cellW: number,
  cellH: number,
  gap: number,
  colors: string[],
  opacities: number[]
): string {
  const rects: string[] = [];
  for (let i = 0; i < cells; i++) {
    const cx = x + i * (cellW + gap);
    const col = colors[i % colors.length];
    const op = opacities[i % opacities.length];
    rects.push(`<rect x="${cx}" y="${y}" width="${cellW}" height="${cellH}" rx="2" fill="${col}" opacity="${op}" />`);
  }
  return rects.join('');
}

/** Draws a horizontal conduit pipe with directional chevrons or flow dots. */
export function svgPipeConduit(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  opts: { dashed?: boolean; width?: number; cls?: string } = {}
): string {
  const w = opts.width ?? 2.2;
  const dash = opts.dashed ? ' stroke-dasharray="5 4"' : '';
  const cls = opts.cls ? ` class="${opts.cls}"` : '';
  return `<line${cls} x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${w}"${dash} stroke-linecap="round" />`;
}

/** Draws a compact pill label without cluttering the visual pattern. */
export function svgPill(
  cx: number,
  cy: number,
  w: number,
  h: number,
  text: string,
  fill: string,
  stroke: string,
  textColor = '#f8fafc'
): string {
  return `
    <g>
      <rect x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" rx="${h / 2}" fill="${fill}" stroke="${stroke}" stroke-width="1.2" />
      <text x="${cx}" y="${cy + 3.5}" text-anchor="middle" fill="${textColor}" font-size="9" font-weight="700" font-family="monospace">${escapeHtml(text)}</text>
    </g>
  `;
}
