/**
 * daca.me — Level 5 AI Agentic Readiness MCP Server
 * Cloudflare Worker Runtime (Free Tier Compatible)
 */

import { handleContactRequest } from "./contact.js";
import { handleMcpHttpRequest } from "./mcp.js";

export interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  run<T = unknown>(): Promise<T>;
  all<T = unknown>(): Promise<T>;
  first<T = unknown>(colName?: string): Promise<T | null>;
}

export interface D1Database {
  prepare(query: string): D1PreparedStatement;
}

export interface Env {
  DB?: D1Database;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname;

    if (path === "/api/contact" || path === "/api/contact/") {
      return handleContactRequest(request, env);
    }

    if (
      path === "/mcp" ||
      path === "/mcp/" ||
      path === "/messages" ||
      path === "/messages/"
    ) {
      return handleMcpHttpRequest(request, env);
    }

    return handleMcpHttpRequest(request, env);
  }
};
