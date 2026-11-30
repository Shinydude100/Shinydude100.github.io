const fs = require('fs');
const path = require('path');

const {
  MCP_SERVER_INFO,
  MCP_PROTOCOL_VERSION,
  MCP_TOOLS
} = require('../worker/mcp.js');

describe('SEO Crawl Discovery (sitemap.xml, robots.txt) & .well-known Agentic Metadata Parity', () => {
  const rootDir = path.join(__dirname, '..');

  it('includes /, /DaedalusX64/, and /support/ in sitemap.xml with valid YYYY-MM-DD lastmod dates and excludes /admin/', () => {
    const rawSitemap = fs.readFileSync(path.join(rootDir, 'sitemap.xml'), 'utf8');
    const doc = new DOMParser().parseFromString(rawSitemap, 'application/xml');
    expect(doc.querySelector('parsererror')).toBeNull();

    const locs = Array.from(doc.querySelectorAll('url > loc')).map((el) => el.textContent.trim());
    expect(locs).toContain('https://daca.me/');
    expect(locs).toContain('https://daca.me/DaedalusX64/');
    expect(locs).toContain('https://daca.me/support/');
    expect(locs).toContain('https://daca.me/portfolio.md');
    expect(locs).toContain('https://daca.me/llms.txt');
    expect(locs).toContain('https://daca.me/schema.jsonld');
    expect(locs).toContain('https://daca.me/.well-known/agent-card.json');
    expect(locs).toContain('https://daca.me/.well-known/mcp/server-card.json');
    expect(locs).toContain('https://daca.me/.well-known/mcp.json');

    // Never expose internal /admin/ CRM in public sitemap
    expect(locs.some((url) => url.includes('/admin'))).toBe(false);

    // No duplicate <loc> entries
    expect(new Set(locs).size).toBe(locs.length);

    const lastmods = Array.from(doc.querySelectorAll('url > lastmod')).map((el) =>
      el.textContent.trim()
    );
    expect(lastmods.length).toBe(locs.length);
    for (const dateStr of lastmods) {
      expect(dateStr).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it('disallows /admin/ across crawler user-agent blocks in robots.txt while preserving Sitemap and MCP discovery directives', () => {
    const robots = fs.readFileSync(path.join(rootDir, 'robots.txt'), 'utf8');

    const expectedAgents = [
      '*',
      'GPTBot',
      'Google-Extended',
      'PerplexityBot',
      'ClaudeBot',
      'Bytespider'
    ];
    for (const agent of expectedAgents) {
      expect(robots).toContain(`User-agent: ${agent}`);
    }

    const disallowMatches = robots.match(/^Disallow:\s*\/admin\/$/gm) || [];
    expect(disallowMatches).toHaveLength(expectedAgents.length);

    expect(robots).toContain('Sitemap: https://daca.me/sitemap.xml');
    expect(robots).toContain('LLM-Discovery: /llms.txt');
    expect(robots).toContain('Agent-Card: /.well-known/agent-card.json');
    expect(robots).toContain('MCP-Server: /.well-known/mcp/server-card.json');
    expect(robots).toContain('MCP: /mcp');
    expect(robots).toContain('Schema: /schema.jsonld');
  });

  it('keeps .well-known/agent-card.json and .well-known/mcp/server-card.json in sync with worker/mcp.js and plain-English positioning', () => {
    const agentCard = JSON.parse(
      fs.readFileSync(path.join(rootDir, '.well-known/agent-card.json'), 'utf8')
    );
    expect(agentCard.name).toBe('daca.me');
    expect(agentCard.description).toContain('Hugo Luna');
    expect(agentCard.description).toMatch(/zero-downtime business networks/i);
    expect(agentCard.description).toMatch(/workstations/i);
    expect(agentCard.description).toMatch(/Irving & DFW/i);
    expect(agentCard.supportedInterfaces).toEqual(
      expect.arrayContaining([
        { type: 'a2a', url: 'https://daca.me' },
        { type: 'mcp', url: 'https://daca.me/mcp' }
      ])
    );

    const skillIds = agentCard.skills.map((s) => s.id);
    expect(skillIds).toEqual([
      'enterprise-network-security',
      'custom-workstations-dfw',
      'agentic-web-mcp',
      'bare-metal-systems-daedalusx64'
    ]);

    const serverCard = JSON.parse(
      fs.readFileSync(path.join(rootDir, '.well-known/mcp/server-card.json'), 'utf8')
    );
    expect(serverCard.serverInfo).toEqual(MCP_SERVER_INFO);
    expect(serverCard.version).toBe(MCP_SERVER_INFO.version);
    expect(serverCard.protocolVersion).toBe(MCP_PROTOCOL_VERSION);
    expect(serverCard.transport).toEqual({
      type: 'http',
      url: 'https://daca.me/mcp'
    });
    expect(serverCard.capabilities).toEqual({ tools: true });
    expect(serverCard.tools).toEqual(MCP_TOOLS.map((t) => t.name));
  });

  it('enforces canonical, Open Graph, Twitter Card, and JSON-LD jobTitle parity on DaedalusX64/index.html without altering strict CSP', () => {
    const rawDaedalus = fs.readFileSync(path.join(rootDir, 'DaedalusX64/index.html'), 'utf8');
    const doc = new DOMParser().parseFromString(rawDaedalus, 'text/html');

    const canonical = doc.head.querySelectorAll('link[rel="canonical"]');
    expect(canonical).toHaveLength(1);
    expect(canonical[0].getAttribute('href')).toBe('https://daca.me/DaedalusX64/');

    const ogTitle = doc.head.querySelector('meta[property="og:title"]').getAttribute('content');
    const ogDesc = doc.head
      .querySelector('meta[property="og:description"]')
      .getAttribute('content');
    expect(doc.head.querySelector('meta[property="og:image"]').getAttribute('content')).toBe(
      'https://daca.me/assets/og-daedalus.png'
    );
    expect(doc.head.querySelector('meta[property="og:image:width"]').getAttribute('content')).toBe(
      '1200'
    );
    expect(doc.head.querySelector('meta[property="og:image:height"]').getAttribute('content')).toBe(
      '630'
    );
    expect(doc.head.querySelector('meta[name="twitter:card"]').getAttribute('content')).toBe(
      'summary_large_image'
    );
    expect(doc.head.querySelector('meta[name="twitter:title"]').getAttribute('content')).toBe(
      ogTitle
    );
    expect(
      doc.head.querySelector('meta[name="twitter:description"]').getAttribute('content')
    ).toBe(ogDesc);
    expect(doc.head.querySelector('meta[name="twitter:image"]').getAttribute('content')).toBe(
      'https://daca.me/assets/og-daedalus.png'
    );

    const daedalusOgBuf = fs.readFileSync(path.join(rootDir, 'assets/og-daedalus.png'));
    expect(daedalusOgBuf.length).toBeLessThan(80 * 1024);
    expect(
      daedalusOgBuf
        .subarray(0, 8)
        .equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
    ).toBe(true);
    expect(daedalusOgBuf.readUInt32BE(16)).toBe(1200);
    expect(daedalusOgBuf.readUInt32BE(20)).toBe(630);

    const csp = doc.head
      .querySelector('meta[http-equiv="Content-Security-Policy"]')
      .getAttribute('content');
    expect(csp).toContain("script-src 'self';");
    expect(csp).toContain("style-src 'self';");

    const jsonLdRaw = doc.head.querySelector('script[type="application/ld+json"]').textContent;
    const jsonLd = JSON.parse(jsonLdRaw);
    const techArticle = jsonLd['@graph'].find((node) => node['@type'] === 'TechArticle');
    expect(techArticle.author.jobTitle).toBe(
      'Founder of DaedalusX64 · Systems & Security Architect'
    );
  });

  it('keeps package.json free of flattened transitive runtime dependencies', () => {
    const pkg = JSON.parse(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf8'));
    expect(Object.keys(pkg.dependencies || {})).toHaveLength(0);
    expect(pkg.devDependencies).toHaveProperty('jest');
    expect(pkg.devDependencies).toHaveProperty('@playwright/test');
    expect(pkg.devDependencies).toHaveProperty('undici');
  });
});
