import { Boxes, FileDiff, GitCommitHorizontal } from 'lucide';
import { lucideIconGroup } from '../../shapes/lucideBridge';
import { svgPanel, svgPill, svgPipeConduit } from '../../shapes/svgPrimitives';
import { playMechanicalAssembly } from '../../shapes/timelineChoreographer';
import type { VisualPartSpec } from '../types';

export const treeSitterAstDiffPart: VisualPartSpec = {
  id: 'tree-sitter-ast-diff',
  title: 'Tree-sitter AST Repo Map & SEARCH/REPLACE',
  layer: 'sandbox',
  purpose: 'Extracts a lightweight symbol graph locally (~2.4k tokens) and applies minimal byte-anchored edits.',
  realityNote: 'Avoids dumping 160k tokens of raw code; PageRank highlights key cross-file definitions.',
  accent: '#34d399',
  renderSvgBody: () => `
    ${svgPanel(8, 16, 86, 138, '#0f172a', '#64748b', { topStripe: '#64748b', cls: 'vc-part' })}
    ${lucideIconGroup(Boxes, 39, 30, 22, '#94a3b8')}
    <text x="51" y="68" text-anchor="middle" fill="#e2e8f0" font-size="9" font-weight="700">184 Files</text>
    <text x="51" y="84" text-anchor="middle" fill="#94a3b8" font-size="8" font-family="monospace">~160k tok</text>
    ${svgPill(51, 132, 66, 16, 'Raw Repo', '#1e293b', '#64748b')}

    ${svgPipeConduit(96, 84, 118, 84, '#34d399', { cls: 'vc-flow' })}

    ${svgPanel(120, 16, 118, 138, '#022c22', '#34d399', { topStripe: '#34d399', cls: 'vc-assemble' })}
    <text x="179" y="36" text-anchor="middle" fill="#a7f3d0" font-size="8.8" font-weight="800">TREE-SITTER AST</text>
    <rect x="152" y="46" width="54" height="18" rx="4" fill="#065f46" stroke="#34d399" />
    <rect x="128" y="78" width="44" height="18" rx="4" fill="#064e3b" stroke="#6ee7b7" />
    <rect x="186" y="78" width="44" height="18" rx="4" fill="#064e3b" stroke="#6ee7b7" />
    <path d="M179 64 L150 78 M179 64 L208 78" stroke="#34d399" stroke-width="1.5" />
    ${svgPill(179, 132, 84, 16, 'Map: 2.4k tok', '#064e3b', '#34d399')}

    ${svgPipeConduit(240, 84, 260, 84, '#38bdf8', { cls: 'vc-flow' })}

    ${svgPanel(262, 16, 90, 138, '#0b1220', '#38bdf8', { topStripe: '#38bdf8', cls: 'vc-pulse' })}
    ${lucideIconGroup(FileDiff, 296, 28, 20, '#38bdf8')}
    <text x="307" y="64" text-anchor="middle" fill="#e0f2fe" font-size="8.8" font-weight="700">Patch Anchor</text>
    <rect x="272" y="74" width="70" height="12" rx="2" fill="#7f1d1d" />
    <rect x="272" y="90" width="70" height="12" rx="2" fill="#065f46" />
    ${lucideIconGroup(GitCommitHorizontal, 298, 108, 18, '#34d399')}
    ${svgPill(307, 136, 70, 14, 'Atomic Rename', '#0c4a6e', '#38bdf8')}
  `,
  animateSvg: (svg) => {
    playMechanicalAssembly(svg);
  }
};
