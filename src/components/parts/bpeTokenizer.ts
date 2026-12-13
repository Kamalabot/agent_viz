import { Braces } from 'lucide';
import { lucideIconGroup } from '../../shapes/lucideBridge';
import { svgPanel, svgPill, svgPipeConduit } from '../../shapes/svgPrimitives';
import { playMechanicalAssembly } from '../../shapes/timelineChoreographer';
import type { VisualPartSpec } from '../types';

export const bpeTokenizerPart: VisualPartSpec = {
  id: 'bpe-tokenizer',
  title: 'BPE Subword Tokenizer & Integer IDs',
  layer: 'llm',
  purpose: 'Splits UTF-8 strings into learned Byte-Pair subwords and converts them to integer vocabulary IDs.',
  realityNote: 'Neural networks never see strings; BPE merges frequent byte pairs into deterministic integers.',
  accent: '#c084fc',
  renderSvgBody: () => `
    ${svgPanel(10, 14, 340, 32, '#0f172a', '#475569', { cls: 'vc-part' })}
    <text x="24" y="34" fill="#f1f5f9" font-size="11" font-family="monospace">UTF-8: "fix jwt_expiry()"</text>
    ${lucideIconGroup(Braces, 320, 20, 20, '#c084fc')}

    ${svgPipeConduit(62, 48, 62, 68, '#818cf8', { dashed: true, cls: 'vc-flow' })}
    ${svgPipeConduit(140, 48, 140, 68, '#c084fc', { dashed: true, cls: 'vc-flow' })}
    ${svgPipeConduit(220, 48, 220, 68, '#34d399', { dashed: true, cls: 'vc-flow' })}
    ${svgPipeConduit(300, 48, 300, 68, '#38bdf8', { dashed: true, cls: 'vc-flow' })}

    <g class="vc-assemble">
      ${svgPanel(22, 70, 76, 28, '#1e1b4b', '#818cf8')}
      <text x="60" y="88" text-anchor="middle" fill="#e0e7ff" font-size="10" font-family="monospace">"fix"</text>
      ${svgPanel(104, 70, 74, 28, '#3b0764', '#c084fc')}
      <text x="141" y="88" text-anchor="middle" fill="#f3e8ff" font-size="10" font-family="monospace">"_jwt"</text>
      ${svgPanel(184, 70, 74, 28, '#022c22', '#34d399')}
      <text x="221" y="88" text-anchor="middle" fill="#d1fae5" font-size="10" font-family="monospace">"_exp"</text>
      ${svgPanel(264, 70, 76, 28, '#0c4a6e', '#38bdf8')}
      <text x="302" y="88" text-anchor="middle" fill="#e0f2fe" font-size="10" font-family="monospace">"iry()"</text>
    </g>

    <g class="vc-pulse">
      ${svgPill(60, 130, 68, 24, '4129', '#0b1120', '#818cf8', '#a5b4fc')}
      ${svgPill(141, 130, 68, 24, '38912', '#0b1120', '#c084fc', '#e9d5ff')}
      ${svgPill(221, 130, 68, 24, '8821', '#0b1120', '#34d399', '#6ee7b7')}
      ${svgPill(302, 130, 68, 24, '1944', '#0b1120', '#38bdf8', '#7dd3fc')}
    </g>
  `,
  animateSvg: (svg) => {
    playMechanicalAssembly(svg);
  }
};
