/**
 * ============================================================================
 * MODULE: src/shapes/colorTokens.ts
 * ============================================================================
 *
 * ARCHITECTURAL ROLE:
 * Centralized semantic color tokens shared across SVG components, PixiJS v8
 * graphics, Anime.js packet orbs, and External System abstraction layers.
 * Keeping hex/numeric colors synchronized here guarantees visual cohesion
 * between DOM/SVG diagrams and WebGL PixiJS canvases.
 * ============================================================================
 */

import type { MemoryZone, PacketType, SystemLayer } from '../core/types';

export const LAYER_ACCENTS: Record<SystemLayer, string> = {
  client: '#38bdf8',
  os: '#f59e0b',
  harness: '#a78bfa',
  llm: '#c084fc',
  sandbox: '#34d399',
  mcp: '#2dd4bf',
  backend: '#60a5fa'
};

export const LAYER_ACCENTS_NUM: Record<SystemLayer, number> = {
  client: 0x38bdf8,
  os: 0xf59e0b,
  harness: 0xa78bfa,
  llm: 0xc084fc,
  sandbox: 0x34d399,
  mcp: 0x2dd4bf,
  backend: 0x60a5fa
};

export const ZONE_HEX_NUM: Record<MemoryZone, number> = {
  pinned: 0x818cf8,
  tools: 0x2dd4bf,
  working: 0x34d399,
  stream: 0xc084fc,
  evicted: 0x64748b
};

export const PACKET_HEX_NUM: Record<PacketType, number> = {
  USER_INPUT: 0x38bdf8,
  OS_IPC: 0xf59e0b,
  CONTEXT_PACK: 0x818cf8,
  SSE_STREAM: 0xc084fc,
  TOOL_CALL: 0x34d399,
  TOOL_RESULT: 0x10b981,
  MCP_JSONRPC: 0x2dd4bf,
  PERMISSION_GATE: 0xfb7185,
  COMPACT: 0xfacc15,
  SWARM_MSG: 0xf472b6,
  SKILL_WRITE: 0xa3e635,
  BACKEND_WRITE: 0x60a5fa
};
