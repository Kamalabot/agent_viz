import { Braces, CheckCircle2, Cpu } from 'lucide';
import { lucideIconGroup } from '../../shapes/lucideBridge';
import { svgPanel, svgPill, svgPipeConduit } from '../../shapes/svgPrimitives';
import { playMechanicalAssembly } from '../../shapes/timelineChoreographer';
import type { VisualPartSpec } from '../types';

export const toolSchemaDecoderPart: VisualPartSpec = {
  id: 'tool-schema-decoder',
  title: 'Constrained JSON Tool Decoder & Argument Validator',
  layer: 'harness',
  purpose: 'Applies grammar/FSM masks over model logits so emitted tool_use JSON never breaks schema parsing.',
  realityNote: 'JSON Schema -> Grammar FSM Logit Mask -> stop_reason=tool_use -> Zod Validation -> Tool Dispatch.',
  accent: '#a78bfa',
  renderSvgBody: () => `
    ${svgPanel(8, 22, 92, 126, '#2e1065', '#c084fc', { topStripe: '#c084fc', cls: 'vc-part' })}
    ${lucideIconGroup(Cpu, 43, 34, 20, '#c084fc')}
    <text x="54" y="70" text-anchor="middle" fill="#f3e8ff" font-size="8.8" font-weight="800">Logit Mask</text>
    <text x="54" y="88" text-anchor="middle" fill="#d8b4fe" font-size="7.5" font-family="monospace">Grammar FSM</text>
    <text x="54" y="104" text-anchor="middle" fill="#e9d5ff" font-size="7.5" font-family="monospace">Invalid = -∞</text>
    ${svgPill(54, 126, 70, 15, '100% Valid JSON', '#4c1d95', '#c084fc')}

    ${svgPipeConduit(102, 84, 126, 84, '#a78bfa', { cls: 'vc-flow' })}

    ${svgPanel(128, 22, 108, 126, '#0b1220', '#a78bfa', { topStripe: '#a78bfa', cls: 'vc-assemble' })}
    ${lucideIconGroup(Braces, 171, 34, 20, '#a78bfa')}
    <text x="182" y="70" text-anchor="middle" fill="#ede9fe" font-size="8.8" font-weight="800">SSE Parser</text>
    <text x="182" y="88" text-anchor="middle" fill="#c4b5fd" font-size="7.5" font-family="monospace">stop=tool_use</text>
    <text x="182" y="104" text-anchor="middle" fill="#a5b4fc" font-size="7.5" font-family="monospace">id: tc_01</text>
    ${svgPill(182, 126, 80, 15, 'Args Parsed', '#1e1b4b', '#a78bfa')}

    ${svgPipeConduit(238, 84, 260, 84, '#34d399', { cls: 'vc-flow' })}

    ${svgPanel(262, 22, 90, 126, '#052e16', '#34d399', { topStripe: '#34d399', cls: 'vc-pulse' })}
    ${lucideIconGroup(CheckCircle2, 297, 34, 20, '#34d399')}
    <text x="307" y="70" text-anchor="middle" fill="#d1fae5" font-size="8.8" font-weight="800">Dispatch</text>
    <text x="307" y="88" text-anchor="middle" fill="#6ee7b7" font-size="7.5" font-family="monospace">Type Check</text>
    <text x="307" y="104" text-anchor="middle" fill="#a7f3d0" font-size="7.5" font-family="monospace">-> Policy Gate</text>
    ${svgPill(307, 126, 68, 15, 'Execute Fn', '#064e3b', '#34d399')}
  `,
  animateSvg: (svg) => {
    playMechanicalAssembly(svg);
  }
};
