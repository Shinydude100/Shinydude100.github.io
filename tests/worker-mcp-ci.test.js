const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { ReadableStream, WritableStream, TransformStream } = require('stream/web');
const { MessageChannel, MessagePort } = require('worker_threads');
const { Blob } = require('buffer');

if (typeof globalThis.ReadableStream === 'undefined') globalThis.ReadableStream = ReadableStream;
if (typeof globalThis.WritableStream === 'undefined') globalThis.WritableStream = WritableStream;
if (typeof globalThis.TransformStream === 'undefined') globalThis.TransformStream = TransformStream;
if (typeof globalThis.MessageChannel === 'undefined') globalThis.MessageChannel = MessageChannel;
if (typeof globalThis.MessagePort === 'undefined') globalThis.MessagePort = MessagePort;
if (typeof globalThis.Blob === 'undefined') globalThis.Blob = Blob;

const { Request: UndiciRequest, Response: UndiciResponse, Headers: UndiciHeaders } = require('undici');

if (typeof globalThis.Request === 'undefined') globalThis.Request = UndiciRequest;
if (typeof globalThis.Response === 'undefined') globalThis.Response = UndiciResponse;
if (typeof globalThis.Headers === 'undefined') globalThis.Headers = UndiciHeaders;

const { resetRateLimitStore } = require('../worker/contact.js');
const {
  MCP_TOOLS,
  MCP_PROTOCOL_VERSION,
  handleMcpRpc,
  handleMcpHttpRequest
} = require('../worker/mcp.js');

function createMockD1() {
  const rows = [];
  return {
    rows,
    prepare(sql) {
      return {
        bind(...params) {
          return {
            async run() {
              rows.push({ sql, params });
              return { success: true };
            }
          };
        }
      };
    }
  };
}

describe('Worker Route Alignment, Remote MCP Server & CI Gate', () => {
  const rootDir = path.join(__dirname, '..');

  beforeEach(() => {
    resetRateLimitStore();
  });

  it('prevents wrangler.toml from shadowing canonical static Cloudflare Pages discovery files while routing /mcp, /messages, and /api/contact', () => {
    const wranglerToml = fs.readFileSync(path.join(rootDir, 'wrangler.toml'), 'utf8');
    expect(wranglerToml).toContain('pattern = "daca.me/api/contact*"');
    expect(wranglerToml).toContain('pattern = "daca.me/mcp*"');
    expect(wranglerToml).toContain('pattern = "daca.me/messages*"');

    // Canonical static discovery files live in the repo root and must NOT be shadowed by Worker routes
    expect(wranglerToml).not.toContain('daca.me/llms.txt');
    expect(wranglerToml).not.toContain('daca.me/schema.jsonld');
    expect(wranglerToml).not.toContain('daca.me/.well-known/mcp.json');

    const mcpManifest = JSON.parse(
      fs.readFileSync(path.join(rootDir, '.well-known/mcp.json'), 'utf8')
    );
    expect(mcpManifest.endpoints.mcp).toBe('https://daca.me/mcp');
  });

  it('handles MCP initialize, notifications/initialized, ping, and tools/list over HTTP (/mcp and /messages)', async () => {
    const initRes = await handleMcpHttpRequest(
      new Request('https://daca.me/mcp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'initialize', params: {} })
      })
    );
    expect(initRes.status).toBe(200);
    expect(initRes.headers.get('x-content-type-options')).toBe('nosniff');
    expect(initRes.headers.get('x-frame-options')).toBe('DENY');

    const initBody = await initRes.json();
    expect(initBody.result.protocolVersion).toBe(MCP_PROTOCOL_VERSION);
    expect(initBody.result.serverInfo.name).toBe('daca-mcp-server');

    const notifyRes = await handleMcpHttpRequest(
      new Request('https://daca.me/mcp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' })
      })
    );
    expect(notifyRes.status).toBe(202);

    const listRpc = await handleMcpRpc({ jsonrpc: '2.0', id: 2, method: 'tools/list' });
    const toolNames = listRpc.result.tools.map((t) => t.name);
    expect(toolNames).toEqual([
      'get_portfolio_overview',
      'get_transformation_scope',
      'audit_domain_agent_readiness',
      'submit_contact_inquiry'
    ]);
    expect(MCP_TOOLS).toHaveLength(4);
  });

  it('executes get_portfolio_overview and submit_contact_inquiry with D1 persistence and graceful mailto fallback', async () => {
    const overview = await handleMcpRpc({
      jsonrpc: '2.0',
      id: 10,
      method: 'tools/call',
      params: { name: 'get_portfolio_overview', arguments: {} }
    });
    const overviewText = overview.result.content[0].text;
    expect(overviewText).toContain('Hugo Luna');
    expect(overviewText).toContain('DaedalusX64');
    expect(overviewText).toContain('age 16');

    const inquiryArgs = {
      name: 'Elena Vance',
      email: 'elena@vanceinfra.io',
      organization: 'Vance Systems',
      inquiry_type: 'cloudflare_mcp',
      message: 'Looking to deploy a hardened Cloudflare Worker MCP endpoint with D1 persistence.'
    };

    // 1. Live D1 bound -> 201 ticket receipt
    const db = createMockD1();
    const confirmed = await handleMcpRpc(
      {
        jsonrpc: '2.0',
        id: 11,
        method: 'tools/call',
        params: { name: 'submit_contact_inquiry', arguments: inquiryArgs }
      },
      { DB: db },
      { clientIp: '198.51.100.90', userAgent: 'Claude-MCP/1.0' }
    );
    expect(confirmed.result.isError).toBe(false);
    const confirmedPayload = JSON.parse(confirmed.result.content[0].text);
    expect(confirmedPayload.status).toBe('confirmed');
    expect(confirmedPayload.ticket).toMatch(/^INQ-[0-9A-F]{8}$/);
    expect(db.rows).toHaveLength(1);

    // 2. Unbound D1 -> structured mailto fallback
    const fallback = await handleMcpRpc(
      {
        jsonrpc: '2.0',
        id: 12,
        method: 'tools/call',
        params: { name: 'submit_contact_inquiry', arguments: inquiryArgs }
      },
      {},
      { clientIp: '198.51.100.91' }
    );
    expect(fallback.result.isError).toBe(false);
    const fallbackPayload = JSON.parse(fallback.result.content[0].text);
    expect(fallbackPayload.status).toBe('fallback_required');
    expect(fallbackPayload.mailto).toContain('mailto:hugo@daca.me');

    // 3. Invalid payload -> validation_error with isError: true
    const invalid = await handleMcpRpc(
      {
        jsonrpc: '2.0',
        id: 13,
        method: 'tools/call',
        params: {
          name: 'submit_contact_inquiry',
          arguments: { name: 'A', email: 'bad-email', inquiry_type: 'invalid', message: 'short' }
        }
      },
      { DB: db },
      { clientIp: '198.51.100.92' }
    );
    expect(invalid.result.isError).toBe(true);
    const invalidPayload = JSON.parse(invalid.result.content[0].text);
    expect(invalidPayload.status).toBe('validation_error');
    expect(invalidPayload.fields).toEqual(
      expect.arrayContaining(['name', 'email', 'inquiry_type', 'message'])
    );
  });

  it('ships an executable Jules Triad audit script and GitHub Actions CI gate that pass cleanly', () => {
    const ciYaml = fs.readFileSync(path.join(rootDir, '.github/workflows/ci.yml'), 'utf8');
    expect(ciYaml).toContain('sh scripts/audit-triad.sh .');
    expect(ciYaml).toContain('npx jest --no-cache');
    expect(ciYaml).toContain('npx playwright test');

    const output = execFileSync('sh', [path.join(rootDir, 'scripts/audit-triad.sh'), rootDir], {
      encoding: 'utf8'
    });
    expect(output).toContain('Audit PASSED (0 violations).');
  });
});
