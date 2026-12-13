import { Layers, Lock, Zap } from 'lucide';
import { lucideIconGroup } from '../../shapes/lucideBridge';
import { svgPanel, svgPill, svgPipeConduit } from '../../shapes/svgPrimitives';
import { playMechanicalAssembly } from '../../shapes/timelineChoreographer';
import type { VisualPartSpec } from '../types';

export const promptPrefixPackerPart: VisualPartSpec = {
  id: 'prompt-prefix-packer',
  title: 'Prefix-Aligned Context Packer (Byte-0 Lock)',
  layer: 'harness',
  purpose: 'Places immutable rules and tool JSON schemas at token 0 so upstream KV cache trees match 100%.',
  realityNote: 'Changing 1 byte in prefix invalidates downstream KV cache; harnesses append volatile turns at tail.',
  accent: '#818cf8',
  renderSvgBody: () => `
    ${svgPanel(10, 16, 206, 138, '#0b1120', '#818cf8', { topStripe: '#818cf8', cls: 'vc-part' })}
    <text x="20" y="34" fill="#a5b4fc" font-size="9.5" font-weight="800" font-family="monospace">CANONICAL MESSAGE ARRAY</text>

    <g class="vc-assemble">
      ${svgPanel(20, 44, 186, 26, '#052e16', '#34d399')}
      ${lucideIconGroup(Lock, 26, 49, 14, '#34d399')}
      <text x="118" y="61" text-anchor="middle" fill="#a7f3d0" font-size="8.8" font-family="monospace">[0..2800] System + AGENTS.md</text>

      ${svgPanel(20, 76, 186, 26, '#042f2e', '#2dd4bf')}
      ${lucideIconGroup(Layers, 26, 81, 14, '#2dd4bf')}
      <text x="118" y="93" text-anchor="middle" fill="#ccfbf1" font-size="8.8" font-family="monospace">[2800..6200] Tool Schemas</text>

      ${svgPanel(20, 108, 186, 34, '#2e1065', '#c084fc')}
      <text x="113" y="129" text-anchor="middle" fill="#f3e8ff" font-size="8.8" font-family="monospace">[6200..N] New Turn Delta</text>
    </g>

    ${svgPipeConduit(218, 57, 252, 57, '#34d399', { cls: 'vc-flow' })}
    ${svgPipeConduit(218, 89, 252, 89, '#34d399', { cls: 'vc-flow' })}
    ${svgPipeConduit(218, 125, 252, 125, '#c084fc', { dashed: true, cls: 'vc-flow' })}

    ${svgPanel(254, 24, 96, 76, '#052e16', '#34d399', { cls: 'vc-pulse' })}
    ${lucideIconGroup(Zap, 291, 34, 20, '#34d399')}
    <text x="302" y="70" text-anchor="middle" fill="#a7f3d0" font-size="9" font-weight="700">KV Prefix Hit</text>
    ${svgPill(302, 88, 72, 14, '0ms Prefill', '#064e3b', '#34d399')}

    ${svgPanel(254, 108, 96, 40, '#2e1065', '#c084fc', { cls: 'vc-part' })}
    <text x="302" y="132" text-anchor="middle" fill="#f3e8ff" font-size="8.8" font-family="monospace">Compute Tail</text>
  `,
  animateSvg: (svg) => {
    playMechanicalAssembly(svg);
  }
};
