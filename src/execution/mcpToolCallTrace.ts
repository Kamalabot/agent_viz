import type { ExecutionFlowTrace } from './execModels';

export const mcpToolCallTraceFlow: ExecutionFlowTrace = {
  id: 'mcp-tool-exec',
  title: 'MCP Tool Call -> Server Handler Execution',
  subtitle: 'Traces JSON-RPC 2.0 handshake, Mcp-Session-Id propagation, OAuth2 vault lookup, and SaaS API return.',
  accent: '#2dd4bf',
  linkedComponentId: 'mcp-protocol-lifecycle',
  frames: [
    {
      depth: 0,
      fnName: 'mcpClient.ensureInitialized()',
      subsystem: 'L3/L6 MCP Client',
      durationMs: 18,
      purpose: 'Performs initialize handshake and receives session header (or runs stateless HTTP).',
      inputArgs: 'method="initialize", protocolVersion="2025-11-25"',
      returnVal: 'Mcp-Session-Id: "sess_94ab"',
      accent: '#a78bfa'
    },
    {
      depth: 1,
      fnName: 'transport.sendPostOrStdio("tools/call")',
      subsystem: 'L6 Streamable HTTP / stdio',
      durationMs: 12,
      purpose: 'Writes framed JSON-RPC 2.0 request over stdin pipe or HTTPS POST + SSE.',
      inputArgs: '{ id: 7, method: "tools/call", name: "github.get_pr_diff" }',
      returnVal: 'DispatchedToServer',
      accent: '#2dd4bf'
    },
    {
      depth: 2,
      fnName: 'mcpServer.validateArgsAndInjectOAuth()',
      subsystem: 'L6 MCP Server Auth Guard',
      durationMs: 5,
      purpose: 'Validates schema and injects scoped OAuth2 token from server vault.',
      inputArgs: 'scope="repo:read", pr=412',
      returnVal: 'AuthorizedContext(Bearer ***)',
      accent: '#f59e0b'
    },
    {
      depth: 3,
      fnName: 'githubAdapter.fetchPullDiff(412)',
      subsystem: 'L6 Upstream SaaS API',
      durationMs: 112,
      purpose: 'Calls GitHub REST API and trims diff lines within token budget.',
      inputArgs: 'GET /repos/acme/payments/pulls/412',
      returnVal: 'UnifiedDiff(6 files, 4200 tok)',
      accent: '#34d399'
    },
    {
      depth: 4,
      fnName: 'mcpServer.serializeContentResult()',
      subsystem: 'L6 JSON-RPC Response',
      durationMs: 2,
      purpose: 'Wraps result inside standard MCP content[] envelope with isError=false.',
      inputArgs: 'id=7',
      returnVal: '{ result: { content: [...], isError: false } }',
      accent: '#2dd4bf'
    }
  ]
};
