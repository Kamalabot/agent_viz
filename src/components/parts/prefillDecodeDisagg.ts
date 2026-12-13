import { Activity, Cpu, Radio } from 'lucide';
import { lucideIconGroup } from '../../shapes/lucideBridge';
import { svgPanel, svgPill, svgPipeConduit } from '../../shapes/svgPrimitives';
import { playMechanicalAssembly } from '../../shapes/timelineChoreographer';
import type { VisualPartSpec } from '../types';

export const prefillDecodeDisaggPart: VisualPartSpec = {
  id: 'prefill-decode-disagg',
  title: 'Prefill/Decode GPU Disaggregation + Logits/SSE',
  layer: 'llm',
  purpose: 'Splits compute-bound prompt Prefill from memory-bandwidth-bound Decode, outputting Softmax logits over SSE.',
  realityNote: 'Prefill GPU computes prompt KV -> transfers over NVLink/RDMA -> Decode GPU generates tokens + Softmax -> SSE.',
  accent: '#c084fc',
  renderSvgBody: () => `
    ${svgPanel(8, 16, 98, 138, '#172554', '#38bdf8', { topStripe: '#38bdf8', cls: 'vc-part' })}
    ${lucideIconGroup(Cpu, 46, 28, 22, '#38bdf8')}
    <text x="57" y="66" text-anchor="middle" fill="#e0f2fe" font-size="9" font-weight="800">PREFILL GPU</text>
    <text x="57" y="82" text-anchor="middle" fill="#7dd3fc" font-size="7.8" font-family="monospace">Compute-Bound</text>
    <text x="57" y="96" text-anchor="middle" fill="#bae6fd" font-size="7.8" font-family="monospace">Tensor GEMM</text>
    ${svgPill(57, 134, 76, 16, 'Builds KV', '#0c4a6e', '#38bdf8')}

    ${svgPipeConduit(108, 84, 130, 84, '#34d399', { cls: 'vc-flow' })}
    <text x="119" y="75" text-anchor="middle" fill="#6ee7b7" font-size="7" font-family="monospace">RDMA</text>

    ${svgPanel(132, 16, 114, 138, '#2e1065', '#c084fc', { topStripe: '#c084fc', cls: 'vc-assemble' })}
    ${lucideIconGroup(Activity, 178, 26, 20, '#c084fc')}
    <text x="189" y="60" text-anchor="middle" fill="#f3e8ff" font-size="9" font-weight="800">DECODE + LOGITS</text>
    <rect x="144" y="70" width="76" height="12" rx="3" fill="#34d399" />
    <text x="234" y="79" text-anchor="end" fill="#6ee7b7" font-size="7.8" font-family="monospace">.84</text>
    <rect x="144" y="88" width="28" height="12" rx="3" fill="#818cf8" />
    <text x="234" y="97" text-anchor="end" fill="#a5b4fc" font-size="7.8" font-family="monospace">.11</text>
    <rect x="144" y="106" width="14" height="12" rx="3" fill="#475569" />
    <text x="234" y="115" text-anchor="end" fill="#94a3b8" font-size="7.8" font-family="monospace">.05</text>
    ${svgPill(189, 136, 86, 16, 'Softmax T=0.2', '#4c1d95', '#c084fc')}

    ${svgPipeConduit(248, 84, 270, 84, '#facc15', { dashed: true, cls: 'vc-flow' })}

    ${svgPanel(272, 28, 80, 114, '#052e16', '#34d399', { topStripe: '#34d399', cls: 'vc-pulse' })}
    ${lucideIconGroup(Radio, 300, 42, 22, '#34d399')}
    <text x="312" y="80" text-anchor="middle" fill="#d1fae5" font-size="9.5" font-weight="800">SSE Out</text>
    <text x="312" y="98" text-anchor="middle" fill="#6ee7b7" font-size="8" font-family="monospace">tool_use</text>
    ${svgPill(312, 122, 62, 16, 'TTFT Opt', '#064e3b', '#34d399')}
  `,
  animateSvg: (svg) => {
    playMechanicalAssembly(svg);
  }
};
