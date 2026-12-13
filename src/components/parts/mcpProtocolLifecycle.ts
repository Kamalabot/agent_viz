import { Plug, Radio, Server, Wrench } from 'lucide';
import { lucideIconGroup } from '../../shapes/lucideBridge';
import { svgPanel, svgPill, svgPipeConduit } from '../../shapes/svgPrimitives';
import { playMechanicalAssembly } from '../../shapes/timelineChoreographer';
import type { VisualPartSpec } from '../types';

export const mcpProtocolLifecyclePart: VisualPartSpec = {
  id: 'mcp-protocol-lifecycle',
  title: 'MCP Protocol Lifecycle (initialize -> tools/call)',
  layer: 'mcp',
  purpose: 'Models the full MCP handshake, session/stateless HTTP or stdio framing, capability discovery, and typed tool return.',
  realityNote: 'initialize -> Mcp-Session-Id / notifications/initialized -> tools/list -> tools/call -> content[] + isError.',
  accent: '#2dd4bf',
  renderSvgBody: () => `
    ${svgPanel(8, 14, 82, 142, '#1e1b4b', '#a78bfa', { topStripe: '#a78bfa', cls: 'vc-part' })}
    ${lucideIconGroup(Plug, 38, 26, 20, '#a78bfa')}
    <text x="49" y="60" text-anchor="middle" fill="#ede9fe" font-size="8.8" font-weight="800">MCP Client</text>
    <text x="49" y="78" text-anchor="middle" fill="#c4b5fd" font-size="7.5" font-family="monospace">1. initialize</text>
    <text x="49" y="92" text-anchor="middle" fill="#c4b5fd" font-size="7.5" font-family="monospace">2. initialized</text>
    <text x="49" y="106" text-anchor="middle" fill="#c4b5fd" font-size="7.5" font-family="monospace">3. tools/list</text>
    <text x="49" y="120" text-anchor="middle" fill="#6ee7b7" font-size="7.5" font-family="monospace">4. tools/call</text>
    ${svgPill(49, 140, 64, 15, 'JSON-RPC 2.0', '#312e81', '#a78bfa')}

    ${svgPipeConduit(92, 54, 122, 54, '#2dd4bf', { cls: 'vc-flow' })}
    ${svgPipeConduit(92, 108, 122, 108, '#38bdf8', { dashed: true, cls: 'vc-flow' })}

    ${svgPanel(124, 14, 114, 142, '#042f2e', '#2dd4bf', { topStripe: '#2dd4bf', cls: 'vc-assemble' })}
    ${lucideIconGroup(Radio, 170, 26, 20, '#2dd4bf')}
    <text x="181" y="60" text-anchor="middle" fill="#ccfbf1" font-size="8.8" font-weight="800">TRANSPORT BUS</text>
    <rect x="134" y="70" width="94" height="24" rx="4" fill="#0f172a" stroke="#2dd4bf" />
    <text x="181" y="86" text-anchor="middle" fill="#5eead4" font-size="7.8" font-family="monospace">stdio (stdin/out)</text>
    <rect x="134" y="100" width="94" height="28" rx="4" fill="#0f172a" stroke="#38bdf8" />
    <text x="181" y="112" text-anchor="middle" fill="#7dd3fc" font-size="7.5" font-family="monospace">Streamable HTTP</text>
    <text x="181" y="123" text-anchor="middle" fill="#94a3b8" font-size="7" font-family="monospace">POST + SSE + SessionId</text>
    ${svgPill(181, 142, 86, 14, 'Schema Validated', '#134e4a', '#2dd4bf')}

    ${svgPipeConduit(240, 84, 260, 84, '#2dd4bf', { cls: 'vc-flow' })}

    ${svgPanel(262, 14, 90, 142, '#0b1220', '#34d399', { topStripe: '#34d399', cls: 'vc-pulse' })}
    ${lucideIconGroup(Server, 282, 26, 18, '#34d399')}
    ${lucideIconGroup(Wrench, 314, 26, 18, '#2dd4bf')}
    <text x="307" y="60" text-anchor="middle" fill="#d1fae5" font-size="8.8" font-weight="800">MCP Server</text>
    <text x="307" y="80" text-anchor="middle" fill="#6ee7b7" font-size="7.8" font-family="monospace">OAuth2 Scope</text>
    <text x="307" y="96" text-anchor="middle" fill="#a7f3d0" font-size="7.8" font-family="monospace">Exec Handler</text>
    <text x="307" y="112" text-anchor="middle" fill="#e2e8f0" font-size="7.5" font-family="monospace">content[]</text>
    ${svgPill(307, 140, 70, 15, 'isError: false', '#064e3b', '#34d399')}
  `,
  animateSvg: (svg) => {
    playMechanicalAssembly(svg);
  }
};
