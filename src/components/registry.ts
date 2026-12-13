import { bpeTokenizerPart } from './parts/bpeTokenizer';
import { conptyArchitecturePart } from './parts/conptyArchitecture';
import { contextCompactorPart } from './parts/contextCompactor';
import { cpuMemoryBusHardwarePart } from './parts/cpuMemoryBusHardware';
import { durableQueueIdempotencyPart } from './parts/durableQueueIdempotency';
import { embeddingsAndRopePart } from './parts/embeddingsAndRope';
import { firecrackerSandboxVmPart } from './parts/firecrackerSandboxVm';
import { gatewayAdaptersPart } from './parts/gatewayAdapters';
import { gitWorktreeIsolationPart } from './parts/gitWorktreeIsolation';
import { hermesMemorySkillForgePart } from './parts/hermesMemorySkillForge';
import { ideLspBridgePart } from './parts/ideLspBridge';
import { keychainDpapiVaultPart } from './parts/keychainDpapiVault';
import { mcpProtocolLifecyclePart } from './parts/mcpProtocolLifecycle';
import { osIpcAndFsWatcherPart } from './parts/osIpcAndFsWatcher';
import { otelGenAiTelemetryPart } from './parts/otelGenAiTelemetry';
import { pagedRadixKvCachePart } from './parts/pagedRadixKvCache';
import { policyPermissionGatePart } from './parts/policyPermissionGate';
import { prefillDecodeDisaggPart } from './parts/prefillDecodeDisagg';
import { promptPrefixPackerPart } from './parts/promptPrefixPacker';
import { skillRegistryExecutionPart } from './parts/skillRegistryExecution';
import { sqliteWalFts5Part } from './parts/sqliteWalFts5';
import { swarmMessageBoardPart } from './parts/swarmMessageBoard';
import { toolSchemaDecoderPart } from './parts/toolSchemaDecoder';
import { transformerMlpResidualPart } from './parts/transformerMlpResidual';
import { treeSitterAstDiffPart } from './parts/treeSitterAstDiff';
import { escapeHtml } from '../core/glossary';
import type { VisualPartSpec } from './types';

export type { VisualPartSpec } from './types';

export const VISUAL_COMPONENTS: VisualPartSpec[] = [
  ideLspBridgePart,
  gatewayAdaptersPart,
  conptyArchitecturePart,
  keychainDpapiVaultPart,
  osIpcAndFsWatcherPart,
  gitWorktreeIsolationPart,
  cpuMemoryBusHardwarePart,
  promptPrefixPackerPart,
  toolSchemaDecoderPart,
  policyPermissionGatePart,
  contextCompactorPart,
  hermesMemorySkillForgePart,
  swarmMessageBoardPart,
  bpeTokenizerPart,
  embeddingsAndRopePart,
  transformerMlpResidualPart,
  pagedRadixKvCachePart,
  prefillDecodeDisaggPart,
  firecrackerSandboxVmPart,
  treeSitterAstDiffPart,
  skillRegistryExecutionPart,
  mcpProtocolLifecyclePart,
  sqliteWalFts5Part,
  otelGenAiTelemetryPart,
  durableQueueIdempotencyPart
];

export type VisualComponentId = string;

export const VISUAL_COMPONENT_MAP: Record<string, VisualPartSpec> = Object.fromEntries(
  VISUAL_COMPONENTS.map((c) => [c.id, c])
);

export function buildStandaloneSvg(id: string): string {
  const spec = VISUAL_COMPONENT_MAP[id] ?? VISUAL_COMPONENTS[0];
  return [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 198" width="720" height="396">`,
    `  <rect width="360" height="198" rx="12" fill="#060913" />`,
    `  <text x="14" y="18" fill="${spec.accent}" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="800">${escapeHtml(spec.title.toUpperCase())}</text>`,
    `  <g transform="translate(0, 22)">`,
    spec.renderSvgBody(),
    `  </g>`,
    `</svg>`
  ].join('\n');
}

export function downloadComponentSvg(id: string): void {
  const svgText = buildStandaloneSvg(id);
  const blob = new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `agentviz-${id}.svg`;
  a.click();
  URL.revokeObjectURL(url);
}

export function mountVisualComponent(host: HTMLElement, id: string): SVGSVGElement | null {
  const spec = VISUAL_COMPONENT_MAP[id] ?? VISUAL_COMPONENTS[0];
  host.innerHTML = `<svg class="vc-svg" viewBox="0 0 360 170" xmlns="http://www.w3.org/2000/svg">${spec.renderSvgBody()}</svg>`;
  const svgEl = host.querySelector('svg') as SVGSVGElement | null;
  if (svgEl) {
    spec.animateSvg(svgEl);
  }
  return svgEl;
}
