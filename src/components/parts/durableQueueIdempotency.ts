import { RefreshCw, Workflow } from 'lucide';
import { lucideIconGroup } from '../../shapes/lucideBridge';
import { svgCylinder, svgPanel, svgPill, svgPipeConduit } from '../../shapes/svgPrimitives';
import { playMechanicalAssembly } from '../../shapes/timelineChoreographer';
import type { VisualPartSpec } from '../types';

export const durableQueueIdempotencyPart: VisualPartSpec = {
  id: 'durable-queue-idempotency',
  title: 'Durable Queue + Idempotency Crash Recovery',
  layer: 'backend',
  purpose: 'Checkpoints workflow steps in Postgres + Redis Streams with idempotency keys so retries never duplicate SaaS actions.',
  realityNote: 'Trigger.dev / Activepieces skip already-committed steps using stored idempotency keys.',
  accent: '#60a5fa',
  renderSvgBody: () => `
    ${svgCylinder(10, 26, 76, 84, '#0f172a', '#60a5fa', 'PG + Redis')}
    ${svgPill(48, 132, 70, 16, 'wf_992a', '#172554', '#60a5fa')}

    ${svgPipeConduit(88, 68, 114, 68, '#60a5fa', { cls: 'vc-flow' })}

    <g class="vc-assemble">
      ${svgPanel(116, 42, 68, 56, '#4c0519', '#fb7185', { dashed: true })}
      <text x="150" y="68" text-anchor="middle" fill="#fecdd3" font-size="9" font-weight="800">Worker</text>
      <text x="150" y="84" text-anchor="middle" fill="#fda4af" font-size="8" font-family="monospace">Crash!</text>

      ${svgPanel(196, 42, 72, 56, '#422006', '#facc15')}
      ${lucideIconGroup(RefreshCw, 222, 49, 18, '#facc15')}
      <text x="232" y="84" text-anchor="middle" fill="#fef08a" font-size="8" font-family="monospace">IdempKey</text>
    </g>

    <path class="vc-flow" d="M48 26 C110 4, 195 4, 232 42" stroke="#facc15" stroke-width="2" fill="none" stroke-dasharray="5 3" />
    ${svgPipeConduit(270, 70, 286, 70, '#34d399', { cls: 'vc-flow' })}

    ${svgPanel(288, 34, 64, 88, '#052e16', '#34d399', { topStripe: '#34d399', cls: 'vc-pulse' })}
    ${lucideIconGroup(Workflow, 310, 48, 20, '#34d399')}
    <text x="320" y="86" text-anchor="middle" fill="#a7f3d0" font-size="8.5" font-weight="800">1x Slack</text>
    ${svgPill(320, 108, 52, 14, 'No Dup', '#064e3b', '#34d399')}
  `,
  animateSvg: (svg) => {
    playMechanicalAssembly(svg);
  }
};
