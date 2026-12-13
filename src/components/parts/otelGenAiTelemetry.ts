import { Activity, Send } from 'lucide';
import { lucideIconGroup } from '../../shapes/lucideBridge';
import { svgPanel, svgPill, svgPipeConduit } from '../../shapes/svgPrimitives';
import { playMechanicalAssembly } from '../../shapes/timelineChoreographer';
import type { VisualPartSpec } from '../types';

export const otelGenAiTelemetryPart: VisualPartSpec = {
  id: 'otel-genai-telemetry',
  title: 'OpenTelemetry GenAI Spans & OTLP Collector',
  layer: 'backend',
  purpose: 'Links W3C traceparent spans across agent turns, LLM token usage, tool calls, and DB writes into OTLP batches.',
  realityNote: 'invoke_agent (root) -> chat <model> (input/cached/output) -> execute_tool -> BatchSpanProcessor -> OTLP Collector.',
  accent: '#60a5fa',
  renderSvgBody: () => `
    ${svgPanel(8, 14, 198, 142, '#0b1220', '#60a5fa', { topStripe: '#60a5fa', cls: 'vc-part' })}
    <text x="18" y="32" fill="#93c5fd" font-size="8.5" font-weight="800" font-family="monospace">W3C traceparent: 00-4bf9...</text>

    <g class="vc-assemble">
      ${svgPanel(18, 42, 178, 22, '#1e1b4b', '#a78bfa')}
      <text x="26" y="57" fill="#ede9fe" font-size="8.2" font-family="monospace">invoke_agent (root 1.4s)</text>

      <line x1="28" y1="64" x2="28" y2="128" stroke="#60a5fa" stroke-width="1.5" />

      ${svgPanel(38, 70, 158, 26, '#2e1065', '#c084fc')}
      <text x="46" y="86" fill="#f3e8ff" font-size="7.8" font-family="monospace">chat (in:6.8k cache:6.2k)</text>

      ${svgPanel(38, 102, 158, 22, '#022c22', '#34d399')}
      <text x="46" y="117" fill="#d1fae5" font-size="7.8" font-family="monospace">execute_tool (rg / mcp)</text>

      ${svgPanel(38, 129, 158, 20, '#042f2e', '#2dd4bf')}
      <text x="46" y="143" fill="#ccfbf1" font-size="7.8" font-family="monospace">db.query (FTS5 11ms)</text>
    </g>

    ${svgPipeConduit(208, 84, 232, 84, '#34d399', { cls: 'vc-flow' })}

    ${svgPanel(234, 14, 118, 142, '#0f172a', '#34d399', { topStripe: '#34d399', cls: 'vc-pulse' })}
    ${lucideIconGroup(Activity, 256, 26, 20, '#34d399')}
    ${lucideIconGroup(Send, 304, 26, 20, '#60a5fa')}
    <text x="293" y="64" text-anchor="middle" fill="#e2e8f0" font-size="8.8" font-weight="800">OTLP EXPORTER</text>
    <text x="293" y="82" text-anchor="middle" fill="#6ee7b7" font-size="7.8" font-family="monospace">BatchSpanRing</text>
    <text x="293" y="98" text-anchor="middle" fill="#93c5fd" font-size="7.8" font-family="monospace">gRPC / Protobuf</text>
    ${svgPill(293, 134, 96, 16, 'Grafana/Langfuse', '#064e3b', '#34d399')}
  `,
  animateSvg: (svg) => {
    playMechanicalAssembly(svg);
  }
};
