const fs = require('fs');
const path = require('path');

const MCP_SERVER_NAME = 'daca-mcp-server';
const MCP_PROTOCOL_VERSION = '2025-03-26';

describe('SEO Crawl Discovery (sitemap.xml, robots.txt) & .well-known Agentic Metadata Parity', () => {
  const rootDir = path.join(__dirname, '..');

  it('lists only canonical, indexable HTTPS HTML routes in sitemap.xml with valid YYYY-MM-DD lastmod dates', () => {
    const rawSitemap = fs.readFileSync(path.join(rootDir, 'sitemap.xml'), 'utf8');
    const doc = new DOMParser().parseFromString(rawSitemap, 'application/xml');
    expect(doc.querySelector('parsererror')).toBeNull();

    const locs = Array.from(doc.querySelectorAll('url > loc')).map((el) => el.textContent.trim());
    expect(locs).toEqual([
      'https://daca.me/',
      'https://daca.me/support/',
      'https://daca.me/support/es/',
      'https://daca.me/support/slow-pc-checklist/',
      'https://daca.me/support/rescue-or-replace-kiosks/',
      'https://daca.me/support/break-fix-vs-msp/',
      'https://daca.me/DaedalusX64/',
      'https://daca.me/privacy/',
      'https://daca.me/privacy/es/'
    ]);

    // Never expose internal /admin/ CRM or non-HTML discovery artifacts in the XML sitemap
    expect(locs.some((url) => url.includes('/admin'))).toBe(false);
    expect(
      locs.some((url) => /\.(md|txt|json|jsonld)$/i.test(url) || url.includes('/.well-known/'))
    ).toBe(false);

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

  it('disallows /cdn-cgi/, /admin/, and /api/ across crawler user-agent blocks in robots.txt while preserving Sitemap and MCP discovery directives', () => {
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

    for (const blockedPath of ['/cdn-cgi/', '/admin/', '/api/']) {
      const escaped = blockedPath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const disallowMatches = robots.match(new RegExp(`^Disallow:\\s*${escaped}$`, 'gm')) || [];
      expect(disallowMatches).toHaveLength(expectedAgents.length);
    }

    expect(robots).not.toMatch(/^Disallow:\s*\/(support|DaedalusX64|llms\.txt|schema\.jsonld|\.well-known)/gm);
    expect(robots).toContain('Sitemap: https://daca.me/sitemap.xml');
    expect(robots).toContain('LLM-Discovery: /llms.txt');
    expect(robots).toContain('Agent-Card: /.well-known/agent-card.json');
    expect(robots).toContain('MCP-Server: /.well-known/mcp/server-card.json');
    expect(robots).toContain('MCP: /mcp');
    expect(robots).toContain('Schema: /schema.jsonld');
  });

  it('enforces absolute HTTPS canonicals on public HTML routes, noindex on admin CRM, and zero http://daca.me or /index.html references', () => {
    const publicRoutes = [
      { file: 'index.html', canonical: 'https://daca.me/' },
      { file: 'support/index.html', canonical: 'https://daca.me/support/' },
      { file: 'support/slow-pc-checklist/index.html', canonical: 'https://daca.me/support/slow-pc-checklist/' },
      { file: 'support/rescue-or-replace-kiosks/index.html', canonical: 'https://daca.me/support/rescue-or-replace-kiosks/' },
      { file: 'support/break-fix-vs-msp/index.html', canonical: 'https://daca.me/support/break-fix-vs-msp/' },
      { file: 'DaedalusX64/index.html', canonical: 'https://daca.me/DaedalusX64/' },
      { file: 'privacy/index.html', canonical: 'https://daca.me/privacy/' },
      { file: 'privacy/es/index.html', canonical: 'https://daca.me/privacy/es/' }
    ];

    for (const { file, canonical } of publicRoutes) {
      const rawHtml = fs.readFileSync(path.join(rootDir, file), 'utf8');
      const doc = new DOMParser().parseFromString(rawHtml, 'text/html');
      const canonicalLinks = doc.head.querySelectorAll('link[rel="canonical"]');
      expect(canonicalLinks).toHaveLength(1);
      expect(canonicalLinks[0].getAttribute('href')).toBe(canonical);
      expect(rawHtml).not.toContain('http://daca.me');
      expect(rawHtml).not.toContain('/index.html');
    }

    const adminHtml = fs.readFileSync(path.join(rootDir, 'admin/index.html'), 'utf8');
    const adminDoc = new DOMParser().parseFromString(adminHtml, 'text/html');
    const adminRobots = adminDoc.head.querySelector('meta[name="robots"]');
    expect(adminRobots).not.toBeNull();
    expect(adminRobots.getAttribute('content')).toBe('noindex, nofollow');
  });

  it('keeps .well-known/agent-card.json and .well-known/mcp/server-card.json in sync with worker/mcp.js and plain-English positioning', () => {
    const agentCard = JSON.parse(
      fs.readFileSync(path.join(rootDir, '.well-known/agent-card.json'), 'utf8')
    );
    expect(agentCard.name).toBe('daca.me');
    expect(agentCard.description).toContain('Hugo Luna');
    expect(agentCard.description).toMatch(/24\/7 endpoint & network infrastructure/i);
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
    expect(serverCard.serverInfo).toEqual({
      name: MCP_SERVER_NAME,
      version: '2.0.0'
    });
    expect(serverCard.version).toBe('2.0.0');
    expect(serverCard.protocolVersion).toBe(MCP_PROTOCOL_VERSION);
    expect(serverCard.transport).toEqual({
      type: 'http',
      mode: 'stateless-streamable-http',
      url: 'https://daca.me/mcp'
    });
    expect(serverCard.capabilities).toEqual({
      tools: true,
      resources: true,
      prompts: true
    });
    expect(serverCard.tools).toEqual([
      'get_agentic_status',
      'get_services',
      'get_contact',
      'get_llms_txt',
      'get_portfolio',
      'get_track_record',
      'get_availability',
      'get_case_study',
      'check_irving_support_slots',
      'estimate_irving_repair_quote',
      'create_booking_request',
      'check_booking_status',
      'audit_agentic_readiness',
      'list_pending_bookings',
      'update_booking_status'
    ]);
    expect(serverCard.resources).toEqual(
      expect.arrayContaining([
        'daca://llms.txt',
        'daca://portfolio.md',
        'daca://scripts/win_maintenance_routine.ps1',
        'daca://case-studies/{project_id}'
      ])
    );
    expect(serverCard.prompts).toEqual(['triage_pc_issue', 'scope_agentic_audit']);
    expect(fs.existsSync(path.join(rootDir, 'win_maintenance_routine.ps1'))).toBe(true);
    expect(serverCard.tools.length).toBeGreaterThan(0);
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
      'DaedalusX64 Core Contributor (Shinydude100) · Systems & Security Architect'
    );
  });

  it('keeps /privacy/ and /privacy/es/ aligned with reciprocal hreflang, language switchers, strict CSP, and /support/es/ links', () => {
    const enHtml = fs.readFileSync(path.join(rootDir, 'privacy/index.html'), 'utf8');
    const esHtml = fs.readFileSync(path.join(rootDir, 'privacy/es/index.html'), 'utf8');
    const supportEsHtml = fs.readFileSync(path.join(rootDir, 'support/es/index.html'), 'utf8');

    const enDoc = new DOMParser().parseFromString(enHtml, 'text/html');
    const esDoc = new DOMParser().parseFromString(esHtml, 'text/html');
    const supportEsDoc = new DOMParser().parseFromString(supportEsHtml, 'text/html');

    expect(enDoc.documentElement.getAttribute('lang')).toBe('en');
    expect(esDoc.documentElement.getAttribute('lang')).toBe('es');

    for (const doc of [enDoc, esDoc]) {
      const hreflangs = Array.from(doc.head.querySelectorAll('link[rel="alternate"][hreflang]')).map(
        (el) => [el.getAttribute('hreflang'), el.getAttribute('href')]
      );
      expect(hreflangs).toEqual([
        ['en', 'https://daca.me/privacy/'],
        ['es', 'https://daca.me/privacy/es/'],
        ['x-default', 'https://daca.me/privacy/']
      ]);

      const csp = doc.head
        .querySelector('meta[http-equiv="Content-Security-Policy"]')
        .getAttribute('content');
      expect(csp).toContain("script-src 'self' https://static.cloudflareinsights.com;");
      expect(csp).toContain("style-src 'self';");
      expect(csp).not.toContain('unsafe-inline');
    }

    // Active language switcher markers & reciprocal links
    expect(enDoc.querySelector('.lang-toggle a[href="/privacy/"]').getAttribute('aria-current')).toBe('page');
    expect(enDoc.querySelector('.lang-toggle a[href="/privacy/es/"]').getAttribute('hreflang')).toBe('es');
    expect(esDoc.querySelector('.lang-toggle a[href="/privacy/es/"]').getAttribute('aria-current')).toBe('page');
    expect(esDoc.querySelector('.lang-toggle a[href="/privacy/"]').getAttribute('hreflang')).toBe('en');

    // Spanish privacy page preserves key legal/contact details
    expect(esHtml).toContain('Irving Computer &amp; Tech Support');
    expect(esHtml).toContain('tel:9724457413');
    expect(esHtml).toContain('mailto:hugo.luna.sec@gmail.com');
    expect(esHtml).toContain('Cloudflare Web Analytics');

    // /support/es/ privacy links point to /privacy/es/
    const supportEsPrivacyLinks = Array.from(
      supportEsDoc.querySelectorAll('a[href*="daca.me/privacy"]')
    ).map((el) => el.getAttribute('href'));
    expect(supportEsPrivacyLinks.length).toBe(2);
    for (const href of supportEsPrivacyLinks) {
      expect(href).toBe('https://daca.me/privacy/es/');
    }
  });

  it('keeps package.json free of flattened transitive runtime dependencies', () => {
    const pkg = JSON.parse(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf8'));
    expect(Object.keys(pkg.dependencies || {})).toHaveLength(0);
    expect(pkg.devDependencies).toHaveProperty('jest');
    expect(pkg.devDependencies).toHaveProperty('@playwright/test');
    expect(pkg.devDependencies).toHaveProperty('undici');
  });
});
