const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');

describe('2027 Housekeeping, Semantic HTML Spacing & Kindle E-Ink Delivery', () => {
  let indexHtml;
  let indexDoc;
  let einkCss;
  let middlewareMod;
  let routesJson;

  beforeAll(async () => {
    indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
    indexDoc = new DOMParser().parseFromString(indexHtml, 'text/html');
    einkCss = fs.readFileSync(path.join(ROOT, 'assets/eink.css'), 'utf8');
    routesJson = JSON.parse(fs.readFileSync(path.join(ROOT, '_routes.json'), 'utf8'));
    middlewareMod = await import('../functions/_middleware.js');
  });

  test('removes expired Holiday Hours banners across all routes and bumps footer copyright to 2027', () => {
    const bannerRoutes = ['index.html', 'support/index.html', 'support/es/index.html'];
    for (const rel of bannerRoutes) {
      const html = fs.readFileSync(path.join(ROOT, rel), 'utf8');
      expect(html).not.toContain('holiday-banner');
      expect(html).not.toMatch(/Holiday Hours:\s*<\/strong>\s*Closed Dec 24/i);
      expect(html).not.toMatch(/Horario Festivo:\s*<\/strong>\s*Cerrado el 24/i);
    }

    expect(indexDoc.getElementById('year')?.textContent.trim()).toBe('2027');

    const supportFooters = [
      'support/index.html',
      'support/es/index.html',
      'support/slow-pc-checklist/index.html',
      'support/rescue-or-replace-kiosks/index.html',
      'support/break-fix-vs-msp/index.html',
    ];
    for (const rel of supportFooters) {
      const html = fs.readFileSync(path.join(ROOT, rel), 'utf8');
      expect(html).toContain('© 2027 Irving Computer &amp; Tech Support.');
      expect(html).not.toContain('© 2026 Irving Computer');
    }
  });

  test('eliminates empty nav <li> items and preserves real semantic whitespace between adjacent inline spans', () => {
    const navItems = Array.from(indexDoc.querySelectorAll('#menu-box > li'));
    expect(navItems.length).toBeGreaterThanOrEqual(7);
    for (const li of navItems) {
      expect(li.classList.contains('nav-sep')).toBe(false);
      expect(li.textContent.trim().length).toBeGreaterThan(0);
    }

    const norm = (sel) => indexDoc.querySelector(sel)?.textContent.replace(/\s+/g, ' ').trim();

    expect(norm('.solutions-head')).toBe('PROBLEMS I SOLVE MEASURED OUTCOMES');
    expect(norm('.scale-corner-hud')).toBe('10⁻⁹ s 3.0 ns // 333 MHz ALLEGREX');
    expect(norm('.scale-scalebar')).toBe('SCALE 01 / 04 · SILICON GATE 3.0 ns');

    const detents = Array.from(indexDoc.querySelectorAll('.scale-detent-btn')).map((b) =>
      b.textContent.replace(/\s+/g, ' ').trim()
    );
    expect(detents).toEqual([
      '3.0 ns MIPS Silicon',
      '42 µs 2 MB eDRAM',
      '16.6 ms 24h Burn-In',
      '60.0 s 24/7 Fleet',
    ]);

    const cardHeadings = Array.from(indexDoc.querySelectorAll('.card-heading')).map((h) =>
      h.textContent.replace(/\s+/g, ' ').trim()
    );
    expect(cardHeadings).toEqual([
      'Budget-Smart Reliability 24/7 Commercial Display & Endpoint Fleet Operations',
      'Defensive Systems Endpoint Protection & Web Platform Hardening',
      'Bare-Metal Problem Solving DaedalusX64 Nintendo 64 Emulator',
      'Sustained Render Performance Custom Creative & CAD Workstations',
      'On-Premise Data Privacy Local AI & Virtualization Servers',
    ]);

    expect(norm('#case-studies-toggle-all')).toBe('Expand all (3) Collapse all');
    expect(norm('#case-studies-list details:nth-of-type(1) > summary')).toBe(
      'CASE_01 // FLEET LIFECYCLE 24/7 Commercial Display & Linux Kiosk Standardization High Uptime · $0 Rip-and-Replace'
    );
    expect(norm('#case-studies-list details:nth-of-type(1) .cs-tags')).toBe(
      '24/7 COMMERCIAL DISPLAYS LINUX LTS OFFLINE ISOLATION'
    );

    expect(norm('#tools .tool-badges')).toBe('PRODUCTION_STABLE POWERSHELL 5.1 / 7+');
    const pipeStages = Array.from(indexDoc.querySelectorAll('#tools .pipe-step')).map((s) =>
      s.textContent.replace(/\s+/g, ' ').trim()
    );
    expect(pipeStages).toEqual([
      'STAGE 01 DISM Image Restore',
      'STAGE 02 SFC System Verify',
      'STAGE 03 CHKDSK Disk Scan',
    ]);

    expect(norm('#command-deck .card-spec-pills')).toBe(
      'CLOUDFLARE WORKERS MCP v2025-03-26 WEBMCP READY 100 PAGESPEED'
    );
    expect(norm('#panel-topology [data-topo-node="0"] .topo-node-left')).toBe(
      '01. CF_ANYCAST_EDGE [DFW] TLSv1.3 0-RTT Termination & DDoS Mitigation'
    );
    expect(norm('.form-label-row')).toBe('Work Email * name@company.com');
  });

  test('keeps assets/eink.css unlayered within 2-4 KB and preserves @layer discipline in main stylesheets', () => {
    const byteLen = Buffer.byteLength(einkCss, 'utf8');
    expect(byteLen).toBeGreaterThanOrEqual(2048);
    expect(byteLen).toBeLessThanOrEqual(4096);
    expect(einkCss).not.toContain('@layer');
    expect(einkCss).toContain('#ffffff');
    expect(einkCss).toContain('#000000');
    expect(einkCss).toContain('1px solid #000');
    expect(einkCss).toMatch(/white-space:\s*pre-wrap/);
    expect(einkCss).toMatch(/overflow-wrap:\s*anywhere/);

    for (const file of ['critical.css', 'home.css', 'daedalus.css', 'support.css']) {
      const css = fs.readFileSync(path.join(ROOT, 'assets', file), 'utf8');
      expect(css).toContain('@layer pages');
      expect(css).not.toContain('eink.css');
    }
  });

  test('Cloudflare Pages middleware leaves normal requests untouched at zero extra bytes and injects eink.css only for Kindle E-Ink or ?eink=1', async () => {
    const { isEinkRequest, onRequest } = middlewareMod;

    // _routes.json scopes invocation strictly to public HTML paths
    expect(routesJson.version).toBe(1);
    expect(routesJson.include).toEqual(
      expect.arrayContaining(['/', '/index.html', '/DaedalusX64/*', '/support/*', '/privacy/*'])
    );
    expect(routesJson.exclude).toEqual(
      expect.arrayContaining(['/api/*', '/mcp*', '/messages*', '/admin/*', '/.well-known/*', '/assets/*', '/fonts/*'])
    );

    const makeReq = (url, ua, method = 'GET') => ({
      url,
      method,
      headers: {
        get(name) {
          return name.toLowerCase() === 'user-agent' ? ua : null;
        },
      },
    });

    const chromeUa =
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.0.0 Safari/537.36';
    const paperwhite11Ua =
      'Mozilla/5.0 (Linux; Android 9; Kindle Build/1.0) AppleWebKit/537.36 (KHTML, like Gecko) Silk/80.4.14 like Chrome/80.0.3987.119 Safari/537.36';
    const legacyKindleUa =
      'Mozilla/5.0 (X11; U; Linux armv7l like Android; en-us) AppleWebKit/531.2+ (KHTML, like Gecko) Version/5.0 Safari/533.2+ Kindle/3.0+';
    const kindleFireLcdUa =
      'Mozilla/5.0 (Linux; U; Android 4.0.3; en-us; Kindle Fire HD Build/IML74K) AppleWebKit/535.19 (KHTML, like Gecko) Silk/2.1 Mobile Safari/535.19';

    expect(isEinkRequest(makeReq('https://daca.me/', chromeUa))).toBe(false);
    expect(isEinkRequest(makeReq('https://daca.me/', kindleFireLcdUa))).toBe(false);
    expect(isEinkRequest(makeReq('https://daca.me/', paperwhite11Ua))).toBe(true);
    expect(isEinkRequest(makeReq('https://daca.me/', legacyKindleUa))).toBe(true);
    expect(isEinkRequest(makeReq('https://daca.me/?eink=1', chromeUa))).toBe(true);

    const baseHtml = '<!DOCTYPE html><html><head><title>daca.me</title></head><body>ok</body></html>';
    const makeHtmlResp = () => ({
      body: baseHtml,
      status: 200,
      statusText: 'OK',
      headers: new Map([
        ['content-type', 'text/html; charset=utf-8'],
        ['content-security-policy', "default-src 'self'; script-src 'self'; style-src 'self'"],
      ]),
    });

    // 1. Normal visitor passes straight through with exact same response reference (0 extra bytes)
    const untouchedResp = makeHtmlResp();
    const normalOut = await onRequest({
      request: makeReq('https://daca.me/', chromeUa),
      next: async () => untouchedResp,
    });
    expect(normalOut).toBe(untouchedResp);

    // 2. Kindle Paperwhite 11th Gen or ?eink=1 transforms <head> via HTMLRewriter while preserving CSP
    const prevRewriter = global.HTMLRewriter;
    const prevHeaders = global.Headers;
    const prevResponse = global.Response;
    try {
      global.Headers = class MockHeaders {
        constructor(init) {
          this._map = new Map();
          if (init && typeof init.entries === 'function') {
            for (const [k, v] of init.entries()) this._map.set(k.toLowerCase(), v);
          }
        }
        get(k) {
          return this._map.get(k.toLowerCase()) || null;
        }
        set(k, v) {
          this._map.set(k.toLowerCase(), v);
        }
        entries() {
          return this._map.entries();
        }
      };
      global.Response = class MockResponse {
        constructor(body, init = {}) {
          this.body = body;
          this.status = init.status || 200;
          this.statusText = init.statusText || 'OK';
          this.headers = init.headers;
        }
      };
      global.HTMLRewriter = class MockHTMLRewriter {
        constructor() {
          this._handlers = [];
        }
        on(selector, handler) {
          this._handlers.push({ selector, handler });
          return this;
        }
        transform(resp) {
          let html = resp.body;
          for (const { selector, handler } of this._handlers) {
            if (selector === 'head' && handler.element) {
              handler.element({
                append(chunk) {
                  html = html.replace('</head>', `${chunk}</head>`);
                },
              });
            }
          }
          return new global.Response(html, {
            status: resp.status,
            statusText: resp.statusText,
            headers: resp.headers,
          });
        }
      };

      const einkOut = await onRequest({
        request: makeReq('https://daca.me/', paperwhite11Ua),
        next: async () => makeHtmlResp(),
      });
      expect(einkOut.body).toContain('<link rel="stylesheet" href="/assets/eink.css"></head>');
      expect(einkOut.headers.get('content-security-policy')).toContain("style-src 'self'");
      expect(einkOut.headers.get('cache-control')).toBe('private, no-cache');
      expect(einkOut.headers.get('vary')).toContain('User-Agent');
    } finally {
      global.HTMLRewriter = prevRewriter;
      global.Headers = prevHeaders;
      global.Response = prevResponse;
    }
  });
});
