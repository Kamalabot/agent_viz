/**
 * ============================================================================
 * MODULE: src/systems/systemModels.ts
 * ============================================================================
 *
 * ARCHITECTURAL ROLE:
 * Defines multi-layer internal abstraction stacks for every external & host
 * system that agents interact with—bridging from high-level API/UI layers
 * all the way down to OS kernels, virtual hypervisors, HBM VRAM, and NVMe SSDs.
 * ============================================================================
 */

export type ExternalSystemId =
  | 'llm-cloud'
  | 'os-hardware'
  | 'sandbox-vm'
  | 'mcp-ecosystem'
  | 'backend-storage'
  | 'user-ide-surface';

export interface AbstractionTier {
  level: number;
  name: string;
  role: string;
  ingressProtocol: string;
  processorMechanic: string;
  egressOutput: string;
  accent: string;
  linkedComponentId?: string;
}

export interface ExternalSystemModel {
  id: ExternalSystemId;
  title: string;
  subtitle: string;
  ossReference: string;
  accent: string;
  tiers: AbstractionTier[];
}
