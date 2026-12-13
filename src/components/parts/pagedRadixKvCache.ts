import { GitFork, Zap } from 'lucide';
import { lucideIconGroup } from '../../shapes/lucideBridge';
import { svgPanel, svgPill, svgPipeConduit } from '../../shapes/svgPrimitives';
import { playMechanicalAssembly } from '../../shapes/timelineChoreographer';
import type { VisualPartSpec } from '../types';

export const pagedRadixKvCachePart: VisualPartSpec = {
  id: 'paged-radix-kv-cache',
  title: 'RadixAttention Tree & PagedAttention GPU HBM',
  layer: 'llm',
  purpose: 'Maps shared agent prompt prefixes via a Radix Tree into non-contiguous GPU HBM memory pages.',
  realityNote: 'SGLang RadixAttention + vLLM PagedAttention slash memory fragmentation to <4% and reuse prefix KV blocks.',
  accent: '#34d399',
  renderSvgBody: () => `
    ${svgPanel(8, 14, 126, 142, '#052e16', '#34d399', { topStripe: '#34d399', cls: 'vc-part' })}
    ${lucideIconGroup(GitFork, 18, 24, 16, '#34d399')}
    <text x="78" y="36" text-anchor="middle" fill="#6ee7b7" font-size="8.8" font-weight="800">RADIX PREFIX TREE</text>
    ${svgPill(71, 60, 102, 20, 'Sys + AGENTS', '#065f46', '#34d399')}
    <path d="M71 70 L46 92 M71 70 L98 92" stroke="#34d399" stroke-width="1.5" />
    ${svgPill(44, 104, 58, 18, 'Tools', '#064e3b', '#2dd4bf')}
    ${svgPill(102, 104, 52, 18, 'Tail', '#3b0764', '#c084fc')}
    <text x="71" y="142" text-anchor="middle" fill="#a7f3d0" font-size="7.8" font-family="monospace">LRU Evict Policy</text>

    ${svgPipeConduit(136, 60, 168, 48, '#34d399', { cls: 'vc-flow' })}
    ${svgPipeConduit(136, 104, 168, 114, '#c084fc', { dashed: true, cls: 'vc-flow' })}

    ${svgPanel(170, 14, 180, 142, '#0b1120', '#38bdf8', { topStripe: '#38bdf8', cls: 'vc-assemble' })}
    ${lucideIconGroup(Zap, 326, 22, 16, '#facc15')}
    <text x="242" y="36" text-anchor="middle" fill="#7dd3fc" font-size="8.8" font-weight="800">GPU HBM BLOCK TABLE</text>
    <g class="vc-pulse">
      <rect x="182" y="48" width="36" height="24" rx="4" fill="#10b981" />
      <text x="200" y="64" text-anchor="middle" fill="#04121f" font-size="8.5" font-weight="800">P0</text>
      <rect x="224" y="48" width="36" height="24" rx="4" fill="#1e293b" stroke="#475569" />
      <rect x="266" y="48" width="36" height="24" rx="4" fill="#10b981" />
      <text x="284" y="64" text-anchor="middle" fill="#04121f" font-size="8.5" font-weight="800">P2</text>
      <rect x="308" y="48" width="32" height="24" rx="4" fill="#1e293b" stroke="#475569" />

      <rect x="182" y="82" width="36" height="24" rx="4" fill="#2dd4bf" />
      <text x="200" y="98" text-anchor="middle" fill="#04121f" font-size="8.5" font-weight="800">P4</text>
      <rect x="224" y="82" width="36" height="24" rx="4" fill="#7e22ce" stroke="#c084fc" />
      <text x="242" y="98" text-anchor="middle" fill="#faf5ff" font-size="8.5" font-weight="800">P5*</text>
      <rect x="266" y="82" width="36" height="24" rx="4" fill="#1e293b" stroke="#475569" />
      <rect x="308" y="82" width="32" height="24" rx="4" fill="#1e293b" stroke="#475569" />
    </g>
    <text x="260" y="132" text-anchor="middle" fill="#94a3b8" font-size="8" font-family="monospace">Non-contiguous 16-tok Pages</text>
    <text x="260" y="145" text-anchor="middle" fill="#6ee7b7" font-size="8" font-family="monospace">&lt;4% HBM Fragmentation</text>
  `,
  animateSvg: (svg) => {
    playMechanicalAssembly(svg);
  }
};
