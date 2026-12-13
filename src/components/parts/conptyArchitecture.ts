import { Cpu, Monitor, Terminal } from 'lucide';
import { lucideIconGroup } from '../../shapes/lucideBridge';
import { svgPanel, svgPill, svgPipeConduit } from '../../shapes/svgPrimitives';
import { playMechanicalAssembly } from '../../shapes/timelineChoreographer';
import type { VisualPartSpec } from '../types';

export const conptyArchitecturePart: VisualPartSpec = {
  id: 'conpty-architecture',
  title: 'ConPTY (CreatePseudoConsole) & conhost VT100',
  layer: 'os',
  purpose: 'Bridges modern agent harnesses to interactive shells over synchronous Windows pipes & VT100/ANSI streams.',
  realityNote: 'Harness <-> hInput/hOutput pipes <-> conhost.exe (translates Win32 Console APIs ⇄ VT100) <-> Child Shell.',
  accent: '#f59e0b',
  renderSvgBody: () => `
    ${svgPanel(8, 18, 76, 134, '#0f172a', '#a78bfa', { topStripe: '#a78bfa', cls: 'vc-part' })}
    ${lucideIconGroup(Cpu, 34, 34, 22, '#a78bfa')}
    <text x="46" y="72" text-anchor="middle" fill="#ede9fe" font-size="9" font-weight="700">Harness</text>
    <text x="46" y="88" text-anchor="middle" fill="#94a3b8" font-size="8" font-family="monospace">UTF-8 / VT</text>
    ${svgPill(46, 134, 62, 16, 'Host Proc', '#1e1b4b', '#a78bfa')}

    ${svgPipeConduit(86, 56, 122, 56, '#38bdf8', { cls: 'vc-flow' })}
    <text x="104" y="49" text-anchor="middle" fill="#7dd3fc" font-size="7.5" font-family="monospace">hInput</text>
    ${svgPipeConduit(86, 110, 122, 110, '#34d399', { cls: 'vc-flow' })}
    <text x="104" y="124" text-anchor="middle" fill="#6ee7b7" font-size="7.5" font-family="monospace">hOutput</text>

    ${svgPanel(124, 14, 120, 142, '#451a03', '#f59e0b', { topStripe: '#f59e0b', cls: 'vc-assemble' })}
    <text x="184" y="34" text-anchor="middle" fill="#fde68a" font-size="9" font-weight="800" font-family="monospace">CreatePseudoConsole</text>
    <rect x="134" y="44" width="100" height="38" rx="5" fill="#1c1917" stroke="#f59e0b" stroke-width="1" />
    <text x="184" y="61" text-anchor="middle" fill="#fbbf24" font-size="8.5" font-weight="700">conhost.exe</text>
    <text x="184" y="74" text-anchor="middle" fill="#d6d3d1" font-size="7.5" font-family="monospace">VT100 ⇄ Win32 API</text>
    <rect x="134" y="90" width="100" height="28" rx="5" fill="#1c1917" stroke="#fbbf24" stroke-dasharray="3 2" />
    <text x="184" y="108" text-anchor="middle" fill="#fde68a" font-size="8" font-family="monospace">Screen Ring Buffer</text>
    ${svgPill(184, 140, 88, 16, 'ANSI Escape', '#78350f', '#f59e0b')}

    ${svgPipeConduit(246, 62, 272, 62, '#f59e0b', { dashed: true, cls: 'vc-flow' })}
    ${svgPipeConduit(246, 104, 272, 104, '#34d399', { dashed: true, cls: 'vc-flow' })}

    ${svgPanel(274, 18, 78, 134, '#022c22', '#34d399', { topStripe: '#34d399', cls: 'vc-pulse' })}
    ${lucideIconGroup(Terminal, 302, 34, 22, '#34d399')}
    <text x="313" y="72" text-anchor="middle" fill="#d1fae5" font-size="9" font-weight="700">Shell</text>
    <text x="313" y="88" text-anchor="middle" fill="#6ee7b7" font-size="8" font-family="monospace">pwsh / bash</text>
    ${lucideIconGroup(Monitor, 303, 100, 18, '#6ee7b7')}
    ${svgPill(313, 134, 62, 16, 'ExitCode', '#064e3b', '#34d399')}
  `,
  animateSvg: (svg) => {
    playMechanicalAssembly(svg);
  }
};
