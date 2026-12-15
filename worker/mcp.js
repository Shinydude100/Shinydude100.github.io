/**
 * daca.me — Remote Model Context Protocol (MCP) Streamable HTTP Handler
 * Supports `/mcp` (canonical in `.well-known/mcp.json` & `llms.txt`) and `/messages`
 * Dependency-free ESM, Sentinel-hardened headers, shares D1 intake with `/api/contact`.
 */

import { handleContactRequest } from './contact.js';

export const MCP_SERVER_INFO = {
  name: 'daca-mcp-server',
  version: '1.1.0'
};

export const MCP_PROTOCOL_VERSION = '2025-03-26';

export const MCP_TOOLS = [
  {
    name: 'get_portfolio_overview',
    description:
      'Returns a plain-English summary of Hugo Luna (Senior Infrastructure, Security & AI Systems Engineer in Irving/DFW, TX), enterprise outcomes, and the DaedalusX64 origin story.',
    inputSchema: {
      type: 'object',
      properties: {}
    }
  },
  {
    name: 'get_transformation_scope',
    description:
      'Returns the scope of work and pricing model for $5k-$10k Agentic Web Transformations, Cloudflare Worker MCP deployments, and PageSpeed/CSP hardening.',
    inputSchema: {
      type: 'object',
      properties: {}
    }
  },
  {
    name: 'audit_domain_agent_readiness',
    description:
      'Evaluates a domain URL for llms.txt, /.well-known/mcp.json, JSON-LD entity disambiguation, and WebMCP form readiness.',
    inputSchema: {
      type: 'object',
      properties: {
        domain: {
          type: 'string',
          description: 'Target domain or URL to evaluate (e.g., example.com)'
        }
      },
      required: ['domain']
    }
  },
  {
    name: 'submit_contact_inquiry',
    description:
      'Submits a structured B2B consulting or engineering leadership inquiry directly to Hugo Luna via Cloudflare D1 (or returns a pre-filled mailto fallback if D1 is unbound).',
    inputSchema: {
      type: 'object',
      properties: {
        name: {
          type: 'string',
          description: 'Full name of the sender (2-120 chars)'
        },
        email: {
          type: 'string',
          description: 'Reply email address'
        },
        organization: {
          type: 'string',
          description: 'Optional company, team, or organization name'
        },
        inquiry_type: {
          type: 'string',
          enum: [
            'enterprise_network',
            'workstation_ai_build',
            'cloudflare_mcp',
            'leadership_hiring',
            'general_consulting'
          ],
          description: 'Category of project or hiring inquiry'
        },
        message: {
          type: 'string',
          description: 'Plain-English project scope, role details, or timeline (10-4000 chars)'
        }
      },
      required: ['name', 'email', 'inquiry_type', 'message']
    }
  }
];

function buildMcpSecurityHeaders(extraHeaders = {}) {
  const base = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Accept, Authorization, Mcp-Session-Id',
    'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'no-referrer',
    'Cross-Origin-Opener-Policy': 'same-origin',
    'X-Entity-Type': 'Developer-Portfolio',
    'X-Agent-Readiness-Level': '5',
    'Link': '<https://daca.me/.well-known/mcp.json>; rel="mcp-manifest"',
    'Cache-Control': 'no-store',
    ...extraHeaders
  };
  return new Headers(base);
}

function jsonRpcResponse(body, status = 200) {
  const headers = buildMcpSecurityHeaders({
    'Content-Type': 'application/json; charset=utf-8'
  });
  return new Response(JSON.stringify(body), { status, headers });
}

function sanitizeDomainInput(rawDomain) {
  if (typeof rawDomain !== 'string') return 'unspecified';
  const cleaned = rawDomain.trim().replace(/[\r\n\0]/g, '').slice(0, 253);
  return cleaned || 'unspecified';
}

function buildMailtoFallbackUrl(args = {}) {
  const name = typeof args.name === 'string' ? args.name.trim() : '';
  const email = typeof args.email === 'string' ? args.email.trim() : '';
  const org = typeof args.organization === 'string' ? args.organization.trim() : '';
  const type = typeof args.inquiry_type === 'string' ? args.inquiry_type.trim() : 'general_consulting';
  const msg = typeof args.message === 'string' ? args.message.trim() : '';
  const subject = `[daca.me MCP Inquiry] ${type}${org ? ` — ${org}` : ''}`;
  const body = `Name: ${name}\nEmail: ${email}${org ? `\nOrganization: ${org}` : ''}\nInquiry Type: ${type}\n\n${msg}`;
  return `mailto:hugo@daca.me?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export async function handleMcpRpc(payload, env = {}, requestMeta = {}) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return {
      jsonrpc: '2.0',
      error: { code: -32600, message: 'Invalid Request' },
      id: null
    };
  }

  const { id = null, method, params } = payload;

  if (method === 'notifications/initialized') {
    if (payload.id === undefined) {
      return null;
    }
    return { jsonrpc: '2.0', id, result: {} };
  }

  if (method === 'initialize') {
    return {
      jsonrpc: '2.0',
      id,
      result: {
        protocolVersion: MCP_PROTOCOL_VERSION,
        capabilities: {
          tools: {}
        },
        serverInfo: MCP_SERVER_INFO
      }
    };
  }

  if (method === 'ping') {
    return {
      jsonrpc: '2.0',
      id,
      result: {}
    };
  }

  if (method === 'tools/list') {
    return {
      jsonrpc: '2.0',
      id,
      result: {
        tools: MCP_TOOLS
      }
    };
  }

  if (method === 'tools/call') {
    const toolName = params && typeof params.name === 'string' ? params.name : '';
    const args = params && params.arguments && typeof params.arguments === 'object' ? params.arguments : {};

    if (toolName === 'get_portfolio_overview') {
      return {
        jsonrpc: '2.0',
        id,
        result: {
          content: [
            {
              type: 'text',
              text: [
                'Hugo Luna — Systems & Security Architect (Irving / Dallas-Fort Worth, TX)',
                '',
                'Problems Solved:',
                '- 24/7 Commercial Fleet & Endpoint Lifecycle: 170 commercial display & kiosk endpoints maintained at 99%+ year-round uptime via Ubuntu Linux 24.04 EOL migrations, air-gapped Windows 11 nodes, Android kiosk lockdown, and 24/7 commercial display standardization.',
                '- AI-Ready Web & Cloudflare Edge Infrastructure: Cloudflare Pages + Worker MCP servers, WebMCP declarative forms, strict CSP (zero inline scripts/styles), 100/100 PageSpeed.',
                '- Irving Computer & Tech Support: Independent local on-site & remote IT support, laptop/desktop repair, Wi-Fi 6/6E mesh, and 24h stress-tested custom workstations ($49–$149; Mon–Fri 9a–8p, Sat–Sun 10a–6p CT) via https://daca.me/support/ (book: https://daca.me/support/#book). Not affiliated with Irving ISD; healthy-drive OS cloning/backups only (no physical/forensic data recovery).',
                '',
                'Engineering Proof: DaedalusX64 Core Contributor (Shinydude100) starting at age 16, translating N64 RDP two-cycle color combiners into native Sony PSP GU hardware instructions and Allegrex VFPU SIMD transforms inside 2.0 MB eDRAM.',
                'Canonical Resources: https://daca.me/portfolio.md | https://daca.me/llms.txt | https://daca.me/DaedalusX64/'
              ].join('\n')
            }
          ]
        }
      };
    }

    if (toolName === 'get_transformation_scope') {
      return {
        jsonrpc: '2.0',
        id,
        result: {
          content: [
            {
              type: 'text',
              text: [
                'Agentic Web Transformation Scope ($5,000 - $10,000):',
                '1. Cloudflare Workers Edge MCP Deployment (/mcp & /api/contact with D1 persistence)',
                '2. Canonical llms.txt, /.well-known/mcp.json & JSON-LD Entity Disambiguation',
                '3. Declarative WebMCP (<form toolname="...">) + Strict Content-Security-Policy Hardening',
                '4. PageSpeed Insights Critical Rendering Path Optimization (95-100 CWV)'
              ].join('\n')
            }
          ]
        }
      };
    }

    if (toolName === 'audit_domain_agent_readiness') {
      const targetDomain = sanitizeDomainInput(args.domain);
      return {
        jsonrpc: '2.0',
        id,
        result: {
          content: [
            {
              type: 'text',
              text: `Audit baseline generated for ${targetDomain}: Verify static /llms.txt, /.well-known/mcp.json pointing to /mcp, schema.jsonld @graph disambiguation, and WebMCP <form toolname> support.`
            }
          ]
        }
      };
    }

    if (toolName === 'submit_contact_inquiry') {
      const headers = new Headers({
        'Content-Type': 'application/json',
        'User-Agent': requestMeta.userAgent || 'MCP-Client/1.0'
      });
      if (requestMeta.clientIp) {
        headers.set('CF-Connecting-IP', requestMeta.clientIp);
      }

      const syntheticReq = new Request('https://daca.me/api/contact', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          name: args.name,
          email: args.email,
          organization: args.organization || '',
          inquiry_type: args.inquiry_type,
          message: args.message
        })
      });

      const contactRes = await handleContactRequest(syntheticReq, env);
      const contactJson = await contactRes.json();

      if (contactRes.status === 201 && contactJson.success) {
        return {
          jsonrpc: '2.0',
          id,
          result: {
            isError: false,
            content: [
              {
                type: 'text',
                text: JSON.stringify({
                  status: 'confirmed',
                  ticket: contactJson.ticket,
                  message: `Inquiry recorded in Cloudflare D1 under ticket ${contactJson.ticket}.`
                })
              }
            ]
          }
        };
      }

      if (contactRes.status === 503) {
        return {
          jsonrpc: '2.0',
          id,
          result: {
            isError: false,
            content: [
              {
                type: 'text',
                text: JSON.stringify({
                  status: 'fallback_required',
                  mailto: buildMailtoFallbackUrl(args),
                  message: 'Live D1 datastore is not bound in this environment; use the pre-filled mailto link or email hugo@daca.me.'
                })
              }
            ]
          }
        };
      }

      return {
        jsonrpc: '2.0',
        id,
        result: {
          isError: true,
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                status: 'validation_error',
                error: contactJson.error || 'Inquiry rejected',
                fields: contactJson.fields || []
              })
            }
          ]
        }
      };
    }

    return {
      jsonrpc: '2.0',
      id,
      error: { code: -32602, message: `Unknown tool: ${toolName}` }
    };
  }

  return {
    jsonrpc: '2.0',
    id,
    error: { code: -32601, message: 'Method not found' }
  };
}

export async function handleMcpHttpRequest(request, env = {}) {
  const method = (request && request.method ? String(request.method) : 'GET').toUpperCase();

  if (method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: buildMcpSecurityHeaders({ Allow: 'GET, POST, OPTIONS' })
    });
  }

  if (method === 'GET') {
    return jsonRpcResponse({
      status: 'active',
      name: MCP_SERVER_INFO.name,
      version: MCP_SERVER_INFO.version,
      protocolVersion: MCP_PROTOCOL_VERSION,
      domain: 'daca.me',
      agentic_level: 5,
      endpoints: {
        mcp: 'https://daca.me/mcp',
        messages: 'https://daca.me/messages',
        contact: 'https://daca.me/api/contact'
      },
      discovery: {
        mcp_manifest: 'https://daca.me/.well-known/mcp.json',
        llms_txt: 'https://daca.me/llms.txt',
        schema_jsonld: 'https://daca.me/schema.jsonld',
        portfolio_md: 'https://daca.me/portfolio.md'
      }
    });
  }

  if (method !== 'POST') {
    return jsonRpcResponse(
      { jsonrpc: '2.0', error: { code: -32600, message: 'Method not allowed' }, id: null },
      405
    );
  }

  let payload;
  try {
    payload = await request.json();
  } catch {
    return jsonRpcResponse(
      { jsonrpc: '2.0', error: { code: -32700, message: 'Parse error' }, id: null },
      400
    );
  }

  const clientIp =
    request.headers && typeof request.headers.get === 'function'
      ? request.headers.get('CF-Connecting-IP') || ''
      : '';
  const userAgent =
    request.headers && typeof request.headers.get === 'function'
      ? request.headers.get('User-Agent') || ''
      : '';

  const rpcResponse = await handleMcpRpc(payload, env, { clientIp, userAgent });
  if (rpcResponse === null) {
    return new Response(null, { status: 202, headers: buildMcpSecurityHeaders() });
  }

  return jsonRpcResponse(rpcResponse, 200);
}
