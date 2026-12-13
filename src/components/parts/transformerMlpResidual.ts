import { Cpu, Layers } from 'lucide';
import { lucideIconGroup } from '../../shapes/lucideBridge';
import { svgPanel, svgPill, svgPipeConduit } from '../../shapes/svgPrimitives';
import { playMechanicalAssembly } from '../../shapes/timelineChoreographer';
import type { VisualPartSpec } from '../types';

export const transformerMlpResidualPart: VisualPartSpec = {
  id: 'transformer-mlp-residual',
  title: 'Transformer Block: RMSNorm -> QKV Attn -> SwiGLU MLP',
  layer: 'llm',
  purpose: 'Illustrates the inner neural block repeated 32–96 times inside an LLM before final output logits.',
  realityNote: 'RMSNorm -> Multi-Head Q·K·V Attention (+KV Cache) -> Residual Add -> RMSNorm -> SwiGLU FFN.',
  accent: '#c084fc',
  renderSvgBody: () => `
    ${svgPanel(8, 56, 56, 56, '#0f172a', '#818cf8', { cls: 'vc-part' })}
    <text x="36" y="81" text-anchor="middle" fill="#c7d2fe" font-size="8.5" font-weight="700">H[l-1]</text>
    <text x="36" y="96" text-anchor="middle" fill="#94a3b8" font-size="7.2" font-family="monospace">Hidden</text>

    ${svgPipeConduit(66, 84, 86, 84, '#818cf8', { cls: 'vc-flow' })}

    ${svgPanel(88, 16, 86, 138, '#052e16', '#34d399', { topStripe: '#34d399', cls: 'vc-assemble' })}
    ${lucideIconGroup(Layers, 121, 26, 18, '#34d399')}
    <text x="131" y="58" text-anchor="middle" fill="#d1fae5" font-size="8.5" font-weight="800">Q·K·V ATTN</text>
    ${svgPill(131, 80, 68, 16, 'RMSNorm', '#064e3b', '#34d399')}
    <text x="131" y="106" text-anchor="middle" fill="#6ee7b7" font-size="7.3" font-family="monospace">RoPE(Q,K)</text>
    <text x="131" y="122" text-anchor="middle" fill="#a7f3d0" font-size="7.3" font-family="monospace">+ KV Pages</text>
    <text x="131" y="140" text-anchor="middle" fill="#fde68a" font-size="8" font-weight="700">+ Residual</text>

    ${svgPipeConduit(176, 84, 198, 84, '#c084fc', { cls: 'vc-flow' })}

    ${svgPanel(200, 16, 88, 138, '#2e1065', '#c084fc', { topStripe: '#c084fc', cls: 'vc-assemble' })}
    ${lucideIconGroup(Cpu, 234, 26, 18, '#c084fc')}
    <text x="244" y="58" text-anchor="middle" fill="#f3e8ff" font-size="8.5" font-weight="800">SwiGLU MLP</text>
    ${svgPill(244, 80, 70, 16, 'Gate * Up', '#4c1d95', '#c084fc')}
    <text x="244" y="106" text-anchor="middle" fill="#d8b4fe" font-size="7.3" font-family="monospace">SiLU(xW1)</text>
    <text x="244" y="122" text-anchor="middle" fill="#e9d5ff" font-size="7.3" font-family="monospace">Down Proj</text>
    <text x="244" y="140" text-anchor="middle" fill="#fde68a" font-size="8" font-weight="700">+ Residual</text>

    ${svgPipeConduit(290, 84, 306, 84, '#facc15', { cls: 'vc-flow' })}

    ${svgPanel(308, 56, 44, 56, '#422006', '#facc15', { cls: 'vc-pulse' })}
    <text x="330" y="81" text-anchor="middle" fill="#fef08a" font-size="8.5" font-weight="800">H[l]</text>
    <text x="330" y="96" text-anchor="middle" fill="#fde047" font-size="7" font-family="monospace">x80 L</text>
  `,
  animateSvg: (svg) => {
    playMechanicalAssembly(svg);
  }
};
