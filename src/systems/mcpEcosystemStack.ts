import type { ExternalSystemModel } from './systemModels';

export const mcpEcosystemStackModel: ExternalSystemModel = {
  id: 'mcp-ecosystem',
  title: 'MCP Server & External SaaS Ecosystem',
  subtitle: 'How Model Context Protocol decouples harnesses from external tools across stdio, Streamable HTTP, OAuth2, and SaaS APIs.',
  ossReference: 'Model Context Protocol (MCP 2025/2026 Spec)',
  accent: '#2dd4bf',
  tiers: [
    {
      level: 5,
      name: 'Agent Harness MCP Client',
      role: 'Translates model tool_use requests into standardized JSON-RPC 2.0 capability calls.',
      ingressProtocol: 'Model stop_reason=tool_use',
      processorMechanic: 'JSON Schema arg check + correlation ID binding',
      egressOutput: 'initialize / tools/list / tools/call',
      accent: '#a78bfa'
    },
    {
      level: 4,
      name: 'MCP Transport Layer (stdio / Streamable HTTP)',
      role: 'Carries frames across local child pipes or HTTP POST + SSE with Mcp-Session-Id.',
      ingressProtocol: 'NDJSON (stdio) or HTTPS POST /mcp',
      processorMechanic: 'Optional Mcp-Session-Id header or stateless HTTP handling',
      egressOutput: 'Decoded JSON-RPC Request',
      accent: '#2dd4bf',
      linkedComponentId: 'mcp-protocol-lifecycle'
    },
    {
      level: 3,
      name: 'MCP Server Capability & Policy Router',
      role: 'Dispatches tools/call, resources/read, or prompts/get while isolating stderr debug logs.',
      ingressProtocol: 'JSON-RPC Method Dispatch',
      processorMechanic: 'Tool registry lookup + input Zod/Schema validation',
      egressOutput: 'Handler Invocation',
      accent: '#38bdf8'
    },
    {
      level: 2,
      name: 'Scoped OAuth2 & Rate-Limit Guard',
      role: 'Attaches tenant OAuth2 bearer tokens server-side so secrets never cross into LLM context.',
      ingressProtocol: 'Server Vault Token Lookup',
      processorMechanic: 'Scope verification (read:issues, write:slack) + backoff',
      egressOutput: 'Signed Upstream API Request',
      accent: '#f59e0b',
      linkedComponentId: 'keychain-dpapi-vault'
    },
    {
      level: 1,
      name: 'External SaaS / DB / Browser Backend',
      role: 'Executes concrete queries against GitHub, Slack, Linear, Postgres, or Headless Chrome.',
      ingressProtocol: 'REST / GraphQL / SQL / CDP',
      processorMechanic: 'Remote execution + structured result serialization',
      egressOutput: 'MCP content[] + isError Flag',
      accent: '#34d399'
    }
  ]
};
