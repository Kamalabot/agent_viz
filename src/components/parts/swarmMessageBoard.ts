import { Bell, Bot, MessageSquareShare } from 'lucide';
import { lucideIconGroup } from '../../shapes/lucideBridge';
import { svgPanel, svgPill, svgPipeConduit } from '../../shapes/svgPrimitives';
import { playMechanicalAssembly } from '../../shapes/timelineChoreographer';
import type { VisualPartSpec } from '../types';

export const swarmMessageBoardPart: VisualPartSpec = {
  id: 'swarm-message-board',
  title: 'Swarm @mention Board & Reactive Wakeup Bus',
  layer: 'harness',
  purpose: 'Replaces wasteful polling with event-driven @mention posts waking sleeping workers at zero idle cost.',
  realityNote: 'Coordinator posts briefs -> Board persists event -> Reactive Wakeup resumes target worker only.',
  accent: '#f472b6',
  renderSvgBody: () => `
    ${svgPanel(8, 22, 88, 126, '#1e1b4b', '#a78bfa', { topStripe: '#a78bfa', cls: 'vc-part' })}
    ${lucideIconGroup(Bot, 41, 34, 22, '#a78bfa')}
    <text x="52" y="72" text-anchor="middle" fill="#ede9fe" font-size="9" font-weight="800">Coordinator</text>
    <text x="52" y="90" text-anchor="middle" fill="#c4b5fd" font-size="7.5" font-family="monospace">Shards Goal</text>
    ${svgPill(52, 124, 68, 16, 'Post Brief', '#312e81', '#a78bfa')}

    ${svgPipeConduit(98, 84, 122, 84, '#f472b6', { cls: 'vc-flow' })}

    ${svgPanel(124, 16, 114, 138, '#500724', '#f472b6', { topStripe: '#f472b6', cls: 'vc-assemble' })}
    ${lucideIconGroup(MessageSquareShare, 170, 26, 20, '#f472b6')}
    <text x="181" y="60" text-anchor="middle" fill="#fce7f3" font-size="8.8" font-weight="800">SWARM BOARD</text>
    <rect x="134" y="70" width="94" height="22" rx="4" fill="#0f172a" stroke="#f472b6" />
    <text x="181" y="84" text-anchor="middle" fill="#f9a8d4" font-size="7.6" font-family="monospace">@coder: fix pkce</text>
    <rect x="134" y="98" width="94" height="22" rx="4" fill="#0f172a" stroke="#34d399" />
    <text x="181" y="112" text-anchor="middle" fill="#6ee7b7" font-size="7.6" font-family="monospace">@verifier: test</text>
    ${svgPill(181, 138, 88, 15, 'Zero Polling', '#831843', '#f472b6')}

    ${svgPipeConduit(240, 56, 264, 40, '#38bdf8', { dashed: true, cls: 'vc-flow' })}
    ${svgPipeConduit(240, 110, 264, 126, '#34d399', { dashed: true, cls: 'vc-flow' })}

    ${svgPanel(266, 18, 86, 56, '#0c4a6e', '#38bdf8', { cls: 'vc-pulse' })}
    ${lucideIconGroup(Bell, 274, 26, 15, '#38bdf8')}
    <text x="315" y="40" text-anchor="middle" fill="#e0f2fe" font-size="8.5" font-weight="700">Coder</text>
    <text x="309" y="60" text-anchor="middle" fill="#7dd3fc" font-size="7.5" font-family="monospace">14k Context</text>

    ${svgPanel(266, 94, 86, 56, '#064e3b', '#34d399', { cls: 'vc-pulse' })}
    ${lucideIconGroup(Bell, 274, 102, 15, '#34d399')}
    <text x="315" y="116" text-anchor="middle" fill="#d1fae5" font-size="8.5" font-weight="700">Verifier</text>
    <text x="309" y="136" text-anchor="middle" fill="#6ee7b7" font-size="7.5" font-family="monospace">112 Tests</text>
  `,
  animateSvg: (svg) => {
    playMechanicalAssembly(svg);
  }
};
