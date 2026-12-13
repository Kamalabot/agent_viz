import { ShieldAlert, ShieldCheck, PauseCircle } from 'lucide';
import { lucideIconGroup } from '../../shapes/lucideBridge';
import { svgPanel, svgPill, svgPipeConduit } from '../../shapes/svgPrimitives';
import { playMechanicalAssembly } from '../../shapes/timelineChoreographer';
import type { VisualPartSpec } from '../types';

export const policyPermissionGatePart: VisualPartSpec = {
  id: 'policy-permission-gate',
  title: 'Deterministic Policy & Approval Gate',
  layer: 'harness',
  purpose: 'Firewall separating probabilistic LLM tool_use proposals from deterministic OS/API mutations.',
  realityNote: 'Read-only & MicroVM runs auto-pass; Host writes & Cron skills pause in GATE_WAITING.',
  accent: '#fb7185',
  renderSvgBody: () => `
    ${svgPanel(8, 52, 84, 64, '#1e1b4b', '#c084fc', { topStripe: '#c084fc', cls: 'vc-part' })}
    <text x="50" y="79" text-anchor="middle" fill="#f3e8ff" font-size="9.5" font-weight="700">tool_use</text>
    <text x="50" y="96" text-anchor="middle" fill="#d8b4fe" font-size="8" font-family="monospace">JSON Args</text>

    ${svgPipeConduit(94, 84, 128, 84, '#94a3b8', { cls: 'vc-flow' })}

    <g class="vc-pulse">
      <polygon points="180,26 232,84 180,142 128,84" fill="#4c0519" stroke="#fb7185" stroke-width="2" />
      ${lucideIconGroup(ShieldAlert, 168, 54, 24, '#fb7185')}
      <text x="180" y="98" text-anchor="middle" fill="#fecdd3" font-size="8.8" font-weight="800">POLICY</text>
      <text x="180" y="110" text-anchor="middle" fill="#fda4af" font-size="7.8" font-family="monospace">FSM Check</text>
    </g>

    <path class="vc-flow" d="M222 68 L260 36 M222 84 L260 84 M222 100 L260 132" stroke="#94a3b8" stroke-width="2" />

    <g class="vc-assemble">
      ${svgPanel(260, 14, 90, 40, '#052e16', '#34d399')}
      ${lucideIconGroup(ShieldCheck, 267, 25, 16, '#34d399')}
      <text x="315" y="38" text-anchor="middle" fill="#a7f3d0" font-size="8.5" font-weight="700">AUTO READ</text>

      ${svgPanel(260, 64, 90, 40, '#042f2e', '#2dd4bf')}
      <text x="305" y="88" text-anchor="middle" fill="#99f6e4" font-size="8.5" font-weight="700">SANDBOX VM</text>

      ${svgPanel(260, 114, 90, 40, '#4c0519', '#fb7185')}
      ${lucideIconGroup(PauseCircle, 267, 125, 16, '#fb7185')}
      ${svgPill(315, 134, 52, 16, 'WAIT', '#881337', '#fb7185')}
    </g>
  `,
  animateSvg: (svg) => {
    playMechanicalAssembly(svg);
  }
};
