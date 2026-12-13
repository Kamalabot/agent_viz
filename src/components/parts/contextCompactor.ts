import { Filter, Trash2 } from 'lucide';
import { lucideIconGroup } from '../../shapes/lucideBridge';
import { svgPanel, svgPill, svgPipeConduit } from '../../shapes/svgPrimitives';
import { playMechanicalAssembly } from '../../shapes/timelineChoreographer';
import type { VisualPartSpec } from '../types';

export const contextCompactorPart: VisualPartSpec = {
  id: 'context-compactor',
  title: '80% Ceiling Context Compactor & Eviction',
  layer: 'harness',
  purpose: 'Detects context utilization >= 80%, summarizes bulky middle logs, and evicts raw stdout to archive.',
  realityNote: 'Pinned rules & latest edits stay untouched while stale 60k-token traces shrink to ~1.8k.',
  accent: '#facc15',
  renderSvgBody: () => `
    <g class="vc-part">
      ${svgPanel(10, 16, 110, 22, '#1e1b4b', '#818cf8')}
      <text x="65" y="31" text-anchor="middle" fill="#c7d2fe" font-size="8.5" font-family="monospace">Pinned Rules (Safe)</text>
      ${svgPanel(10, 44, 110, 44, '#4c0519', '#fb7185')}
      <text x="65" y="70" text-anchor="middle" fill="#fecdd3" font-size="8.5" font-family="monospace">Grep + Reads 34k</text>
      ${svgPanel(10, 94, 110, 58, '#4c0519', '#fb7185')}
      <text x="65" y="126" text-anchor="middle" fill="#fecdd3" font-size="8.5" font-family="monospace">pytest stdout 62k</text>
    </g>

    ${svgPipeConduit(122, 85, 142, 85, '#facc15', { cls: 'vc-flow' })}

    <g class="vc-assemble">
      <polygon points="142,30 218,62 218,108 142,140" fill="#422006" stroke="#facc15" stroke-width="2" />
      ${lucideIconGroup(Filter, 168, 72, 24, '#facc15')}
      <text x="180" y="124" text-anchor="middle" fill="#fef08a" font-size="8" font-family="monospace">Summarize</text>
    </g>

    ${svgPipeConduit(220, 85, 240, 85, '#facc15', { cls: 'vc-flow' })}

    <g class="vc-pulse">
      ${svgPanel(242, 16, 108, 22, '#1e1b4b', '#818cf8')}
      <text x="296" y="31" text-anchor="middle" fill="#c7d2fe" font-size="8.5" font-family="monospace">Pinned Safe</text>
      ${svgPanel(242, 44, 108, 30, '#422006', '#facc15')}
      <text x="296" y="63" text-anchor="middle" fill="#fef08a" font-size="8.8" font-weight="700">1.8k Summary</text>
      ${svgPanel(242, 80, 108, 34, '#052e16', '#34d399', { dashed: true })}
      ${svgPill(296, 97, 84, 16, '76% Headroom', '#064e3b', '#34d399')}
      ${svgPanel(242, 120, 108, 32, '#0f172a', '#64748b')}
      ${lucideIconGroup(Trash2, 250, 128, 15, '#94a3b8')}
      <text x="304" y="140" text-anchor="middle" fill="#94a3b8" font-size="8" font-family="monospace">Evicted 96k</text>
    </g>
  `,
  animateSvg: (svg) => {
    playMechanicalAssembly(svg);
  }
};
