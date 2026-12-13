import { svgMatrixRow, svgPanel, svgPill, svgPipeConduit } from '../../shapes/svgPrimitives';
import { playMechanicalAssembly } from '../../shapes/timelineChoreographer';
import type { VisualPartSpec } from '../types';

export const embeddingsAndRopePart: VisualPartSpec = {
  id: 'embeddings-rope',
  title: 'Embedding Lookup + RoPE Position Vectors',
  layer: 'llm',
  purpose: 'Maps integer Token IDs into d-dimensional float vectors and applies Rotary Positional Encoding (RoPE).',
  realityNote: 'Converts discrete IDs into continuous geometry inside GPU VRAM before Attention layers run.',
  accent: '#818cf8',
  renderSvgBody: () => `
    <g class="vc-part">
      ${svgPill(46, 36, 66, 24, '4129', '#1e1b4b', '#818cf8')}
      ${svgPill(46, 84, 66, 24, '38912', '#3b0764', '#c084fc')}
      ${svgPill(46, 132, 66, 24, '8821', '#022c22', '#34d399')}
    </g>

    ${svgPipeConduit(82, 36, 118, 36, '#818cf8', { cls: 'vc-flow' })}
    ${svgPipeConduit(82, 84, 118, 84, '#c084fc', { cls: 'vc-flow' })}
    ${svgPipeConduit(82, 132, 118, 132, '#34d399', { cls: 'vc-flow' })}

    <g class="vc-assemble">
      ${svgPanel(120, 20, 152, 32, '#0f172a', '#818cf8')}
      ${svgMatrixRow(128, 28, 5, 24, 16, 4, ['#818cf8', '#38bdf8', '#c084fc', '#34d399', '#f472b6'], [0.9, 0.45, 0.8, 0.35, 0.7])}

      ${svgPanel(120, 68, 152, 32, '#0f172a', '#c084fc')}
      ${svgMatrixRow(128, 76, 5, 24, 16, 4, ['#c084fc', '#f472b6', '#818cf8', '#38bdf8', '#facc15'], [0.85, 0.65, 0.4, 0.95, 0.5])}

      ${svgPanel(120, 116, 152, 32, '#0f172a', '#34d399')}
      ${svgMatrixRow(128, 124, 5, 24, 16, 4, ['#34d399', '#2dd4bf', '#38bdf8', '#818cf8', '#a3e635'], [0.75, 0.9, 0.5, 0.3, 0.85])}
    </g>

    <g class="vc-pulse">
      ${svgPanel(282, 20, 68, 128, '#172554', '#38bdf8', { topStripe: '#38bdf8' })}
      <text x="316" y="64" text-anchor="middle" fill="#e0f2fe" font-size="9.5" font-weight="800">RoPE</text>
      <text x="316" y="82" text-anchor="middle" fill="#7dd3fc" font-size="8" font-family="monospace">cos/sin θ</text>
      <circle cx="316" cy="112" r="16" fill="none" stroke="#38bdf8" stroke-width="1.5" stroke-dasharray="3 2" />
      <line x1="316" y1="112" x2="328" y2="100" stroke="#facc15" stroke-width="2" />
    </g>
  `,
  animateSvg: (svg) => {
    playMechanicalAssembly(svg);
  }
};
