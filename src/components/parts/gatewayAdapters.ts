import { Clock, Globe, MessageSquare, ShieldAlert, Webhook } from 'lucide';
import { lucideIconGroup } from '../../shapes/lucideBridge';
import { svgPanel, svgPill, svgPipeConduit } from '../../shapes/svgPrimitives';
import { playMechanicalAssembly } from '../../shapes/timelineChoreographer';
import type { VisualPartSpec } from '../types';

export const gatewayAdaptersPart: VisualPartSpec = {
  id: 'gateway-adapters',
  title: 'Multi-Channel Gateway & Cron Ingress',
  layer: 'client',
  purpose: 'Normalizes Telegram, Slack, Discord, Webhook, and Cron triggers into one unified AIAgent envelope.',
  realityNote: 'Hermes & Activepieces enforce DM allowlists / HMAC checks before waking agent loops.',
  accent: '#38bdf8',
  renderSvgBody: () => `
    ${svgPanel(10, 14, 94, 38, '#0f172a', '#38bdf8', { cls: 'vc-part' })}
    ${lucideIconGroup(MessageSquare, 18, 23, 18, '#38bdf8')}
    <text x="64" y="37" text-anchor="middle" fill="#e0f2fe" font-size="9" font-family="monospace">TG / Slack</text>

    ${svgPanel(10, 64, 94, 38, '#0f172a', '#2dd4bf', { cls: 'vc-part' })}
    ${lucideIconGroup(Webhook, 18, 73, 18, '#2dd4bf')}
    <text x="64" y="87" text-anchor="middle" fill="#ccfbf1" font-size="9" font-family="monospace">GH Webhook</text>

    ${svgPanel(10, 114, 94, 38, '#0f172a', '#facc15', { cls: 'vc-part' })}
    ${lucideIconGroup(Clock, 18, 123, 18, '#facc15')}
    <text x="64" y="137" text-anchor="middle" fill="#fef08a" font-size="9" font-family="monospace">Cron Tick</text>

    <path class="vc-flow" d="M106 33 L152 82 M106 83 L152 83 M106 133 L152 84" stroke="#38bdf8" stroke-width="2" stroke-dasharray="4 3" />

    ${svgPanel(152, 22, 92, 124, '#4c0519', '#fb7185', { topStripe: '#fb7185', cls: 'vc-assemble' })}
    ${lucideIconGroup(ShieldAlert, 186, 36, 24, '#fb7185')}
    <text x="198" y="76" text-anchor="middle" fill="#fecdd3" font-size="9.5" font-weight="700">Auth Guard</text>
    <text x="198" y="94" text-anchor="middle" fill="#fda4af" font-size="8.5" font-family="monospace">DM Pair</text>
    <text x="198" y="108" text-anchor="middle" fill="#fda4af" font-size="8.5" font-family="monospace">HMAC-SHA256</text>
    ${svgPill(198, 132, 74, 16, 'Allowlist', '#881337', '#fb7185')}

    ${svgPipeConduit(246, 84, 266, 84, '#a78bfa', { cls: 'vc-flow' })}

    ${svgPanel(268, 22, 82, 124, '#1e1b4b', '#a78bfa', { topStripe: '#a78bfa', cls: 'vc-pulse' })}
    ${lucideIconGroup(Globe, 297, 38, 24, '#a78bfa')}
    <text x="309" y="80" text-anchor="middle" fill="#ede9fe" font-size="9.5" font-weight="700">Unified</text>
    <text x="309" y="94" text-anchor="middle" fill="#ede9fe" font-size="9.5" font-weight="700">Envelope</text>
    ${svgPill(309, 130, 68, 16, 'HERMES', '#312e81', '#a78bfa')}
  `,
  animateSvg: (svg) => {
    playMechanicalAssembly(svg);
  }
};
