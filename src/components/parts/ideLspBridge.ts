import { FileCode2, GitCompare, Search, ShieldCheck } from 'lucide';
import { lucideIconGroup } from '../../shapes/lucideBridge';
import { svgPanel, svgPill, svgPipeConduit } from '../../shapes/svgPrimitives';
import { playMechanicalAssembly } from '../../shapes/timelineChoreographer';
import type { VisualPartSpec } from '../types';

export const ideLspBridgePart: VisualPartSpec = {
  id: 'ide-lsp-bridge',
  title: 'IDE Editor, LSP AST & Inline Diff',
  layer: 'client',
  purpose: 'Captures buffer/cursor state, reads compiler LSP diagnostics, and renders inline diff approvals.',
  realityNote: 'IDE UI keeps typing at 60 FPS while LSP runs out-of-process over JSON-RPC.',
  accent: '#38bdf8',
  renderSvgBody: () => `
    ${svgPanel(10, 14, 96, 142, '#0b1220', '#38bdf8', { topStripe: '#38bdf8', cls: 'vc-part' })}
    ${lucideIconGroup(FileCode2, 46, 28, 24, '#38bdf8')}
    <text x="58" y="68" text-anchor="middle" fill="#e0f2fe" font-size="9.5" font-weight="700">Editor Buffer</text>
    <rect x="20" y="78" width="76" height="10" rx="2" fill="#1e293b" />
    <rect x="20" y="94" width="60" height="10" rx="2" fill="#7f1d1d" stroke="#fb7185" stroke-width="1" />
    <text x="58" y="122" text-anchor="middle" fill="#fda4af" font-size="8.5" font-family="monospace">TS2345 L48</text>
    ${svgPill(58, 140, 68, 16, 'Keystroke', '#0c4a6e', '#38bdf8')}

    ${svgPipeConduit(108, 62, 134, 62, '#38bdf8', { dashed: true, cls: 'vc-flow' })}
    ${svgPipeConduit(108, 110, 134, 110, '#34d399', { cls: 'vc-flow' })}

    ${svgPanel(136, 14, 98, 142, '#0b1220', '#818cf8', { topStripe: '#818cf8', cls: 'vc-assemble' })}
    ${lucideIconGroup(Search, 173, 28, 24, '#818cf8')}
    <text x="185" y="68" text-anchor="middle" fill="#e0e7ff" font-size="9.5" font-weight="700">LSP Server</text>
    <text x="185" y="88" text-anchor="middle" fill="#a5b4fc" font-size="8.5" font-family="monospace">publishDiagnostics</text>
    <text x="185" y="106" text-anchor="middle" fill="#6ee7b7" font-size="8.5" font-family="monospace">AST Symbols</text>
    ${svgPill(185, 140, 76, 16, 'Out-of-Proc', '#1e1b4b', '#818cf8')}

    ${svgPipeConduit(236, 85, 256, 85, '#34d399', { cls: 'vc-flow' })}

    ${svgPanel(258, 14, 92, 142, '#052e16', '#34d399', { topStripe: '#34d399', cls: 'vc-pulse' })}
    ${lucideIconGroup(GitCompare, 292, 28, 22, '#34d399')}
    <text x="304" y="68" text-anchor="middle" fill="#d1fae5" font-size="9.5" font-weight="700">Diff Gate</text>
    <rect x="268" y="80" width="72" height="12" rx="2" fill="#7f1d1d" />
    <rect x="268" y="96" width="72" height="12" rx="2" fill="#065f46" />
    ${lucideIconGroup(ShieldCheck, 294, 116, 20, '#34d399')}
    <text x="304" y="148" text-anchor="middle" fill="#6ee7b7" font-size="8.5" font-family="monospace">Approve</text>
  `,
  animateSvg: (svg) => {
    playMechanicalAssembly(svg);
  }
};
