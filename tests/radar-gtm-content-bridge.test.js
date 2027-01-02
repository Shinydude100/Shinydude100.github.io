const fs = require('fs');
const path = require('path');

describe('Cloudflare Radar GTM Content Bridge, HSTS, PR #149 Parity & AI-Citation Guides', () => {
  const rootDir = path.join(__dirname, '..');

  const GUIDES = [
    {
      slug: 'slow-pc-checklist',
      file: 'support/slow-pc-checklist/index.html',
      canonical: 'https://daca.me/support/slow-pc-checklist/',
      expectedH1: 'Why Is My PC So Slow? An Honest Diagnosis Checklist from a DFW Technician',
      expectedRowCount: 5
    },
    {
      slug: 'rescue-or-replace-kiosks',
      file: 'support/rescue-or-replace-kiosks/index.html',
      canonical: 'https://daca.me/support/rescue-or-replace-kiosks/',
      expectedH1: 'Rescue or Replace? The Real Math on Aging Kiosk and Digital-Signage PCs',
      expectedRowCount: 4
    },
    {
      slug: 'break-fix-vs-msp',
      file: 'support/break-fix-vs-msp/index.html',
      canonical: 'https://daca.me/support/break-fix-vs-msp/',
      expectedH1: 'Break-Fix vs. Monthly MSP Contracts: What DFW Small Businesses Actually Pay',
      expectedRowCount: 5
    }
  ];

  it('renders a 1-line above-the-fold support bridge in #hero on / while preserving 2 primary CTA buttons and PR #149 list/validation semantics', () => {
    const rawHome = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
    const homeDoc = new DOMParser().parseFromString(rawHome, 'text/html');

    const bridge = homeDoc.querySelector('#hero .hero-core p.hero-support-bridge');
    expect(bridge).not.toBeNull();
    expect(bridge.textContent).toMatch(/Irving or DFW/i);
    expect(bridge.textContent).toContain('$49');

    const bridgeLink = bridge.querySelector('a.hero-support-link[href="/support/"]');
    expect(bridgeLink).not.toBeNull();
    expect(bridgeLink.textContent.trim()).toBe('Irving Computer & Tech Support');

    // Primary 2 CTA buttons stay intact
    expect(homeDoc.querySelectorAll('#hero .btn-stack .btn-primitive')).toHaveLength(2);

    // PR #149 parity: every <ul> outside <nav> on / explicitly carries role="list"
    const ulsOutsideNav = Array.from(homeDoc.querySelectorAll('ul')).filter(
      (ul) => !ul.closest('nav')
    );
    expect(ulsOutsideNav.length).toBeGreaterThan(0);
    for (const ul of ulsOutsideNav) {
      expect(ul.getAttribute('role')).toBe('list');
    }

    // PR #149 parity: :user-invalid / :user-valid in home.css exclude radio, checkbox, and range
    const homeCss = fs.readFileSync(path.join(rootDir, 'assets/home.css'), 'utf8');
    const validationSelectors = homeCss
      .split('\n')
      .filter((line) => line.includes(':user-invalid') || line.includes(':user-valid'));
    expect(validationSelectors.length).toBeGreaterThanOrEqual(4);
    for (const rule of validationSelectors) {
      expect(rule).toContain('[type="radio"]');
      expect(rule).toContain('[type="checkbox"]');
      expect(rule).toContain('[type="range"]');
    }
  });

  it('sends Strict-Transport-Security across /* in _headers without creating conflicting /api/* Pages Functions', () => {
    const headersTxt = fs.readFileSync(path.join(rootDir, '_headers'), 'utf8');
    expect(headersTxt).toMatch(
      /^\/\*\s+Strict-Transport-Security:\s*max-age=31536000;\s*includeSubDomains;\s*preload/m
    );
    // Because daca.me/api/* is owned by zone-level Worker routes, functions/api must stay absent and excluded in _routes.json
    expect(fs.existsSync(path.join(rootDir, 'functions', 'api'))).toBe(false);
    const routesJson = JSON.parse(fs.readFileSync(path.join(rootDir, '_routes.json'), 'utf8'));
    expect(routesJson.exclude).toEqual(
      expect.arrayContaining(['/api/*', '/mcp*', '/messages*', '/.well-known/*', '/assets/*'])
    );
  });

  it('ships 3 zero-bloat, strict-CSP static guide pages with top TL;DR, accessible comparison tables, verbatim FAQPage JSON-LD, and /support/ hub links', () => {
    const supportEn = new DOMParser().parseFromString(
      fs.readFileSync(path.join(rootDir, 'support/index.html'), 'utf8'),
      'text/html'
    );
    const supportEs = new DOMParser().parseFromString(
      fs.readFileSync(path.join(rootDir, 'support/es/index.html'), 'utf8'),
      'text/html'
    );
    const sitemap = fs.readFileSync(path.join(rootDir, 'sitemap.xml'), 'utf8');

    for (const guide of GUIDES) {
      const raw = fs.readFileSync(path.join(rootDir, guide.file), 'utf8');
      const doc = new DOMParser().parseFromString(raw, 'text/html');

      // Linked from both /support/ and /support/es/ and listed in sitemap.xml
      expect(supportEn.querySelector(`#guides a[href="/support/${guide.slug}/"]`)).not.toBeNull();
      expect(supportEs.querySelector(`#guides a[href="/support/${guide.slug}/"]`)).not.toBeNull();
      expect(sitemap).toContain(`<loc>${guide.canonical}</loc>`);

      // Strict CSP, zero inline styles, zero inline executable scripts, zero page-specific JS bloat
      const csp = doc.head
        .querySelector('meta[http-equiv="Content-Security-Policy"]')
        .getAttribute('content');
      expect(csp).toContain("default-src 'self';");
      expect(csp).toContain("style-src 'self';");
      expect(csp).not.toContain("'unsafe-inline'");
      expect(doc.querySelectorAll('style, [style]')).toHaveLength(0);

      const externalScripts = Array.from(doc.querySelectorAll('script[src]')).map((s) =>
        s.getAttribute('src')
      );
      expect(externalScripts).toEqual(['/command-palette.js']);

      // SERP metadata & canonical parity
      expect(doc.title.length).toBeLessThanOrEqual(60);
      const desc = doc.head.querySelector('meta[name="description"]').getAttribute('content');
      expect(desc.length).toBeGreaterThanOrEqual(120);
      expect(desc.length).toBeLessThanOrEqual(160);
      expect(doc.head.querySelector('link[rel="canonical"]').getAttribute('href')).toBe(
        guide.canonical
      );

      // Single H1, top TL;DR block, one clean accessible comparison table, and bilingual Spanish note
      const h1s = doc.querySelectorAll('main h1');
      expect(h1s).toHaveLength(1);
      expect(h1s[0].textContent.trim()).toBe(guide.expectedH1);

      const tldr = doc.querySelector('section.guide-tldr');
      expect(tldr).not.toBeNull();
      expect(tldr.textContent).toContain('TL;DR');

      const tables = doc.querySelectorAll('table.guide-table');
      expect(tables).toHaveLength(1);
      const table = tables[0];
      expect(table.closest('[role="region"][tabindex="0"]')).not.toBeNull();
      expect(table.querySelector('caption')).not.toBeNull();
      expect(table.querySelectorAll('thead th[scope="col"]').length).toBeGreaterThanOrEqual(4);
      expect(table.querySelectorAll('tbody tr')).toHaveLength(guide.expectedRowCount);
      expect(table.querySelectorAll('tbody th[scope="row"]')).toHaveLength(guide.expectedRowCount);
      for (const td of table.querySelectorAll('tbody td')) {
        expect((td.getAttribute('data-label') || '').trim().length).toBeGreaterThan(0);
      }

      // Unbulleted lists outside <nav> carry role="list"
      for (const ul of doc.querySelectorAll('ul')) {
        if (!ul.closest('nav')) {
          expect(ul.getAttribute('role')).toBe('list');
        }
      }

      // Bilingual Spanish callout with proper lang="es" attribute
      const esNote = doc.querySelector('.guide-bilingual-note[lang="es"]');
      expect(esNote).not.toBeNull();
      expect(esNote.querySelector('a[href="/support/es/#book"]')).not.toBeNull();

      // Verbatim FAQPage JSON-LD parity & zero headings inside <summary>
      const schema = JSON.parse(
        doc.head.querySelector('script[type="application/ld+json"]').textContent
      );
      const faqNode = schema['@graph'].find((n) => n['@type'] === 'FAQPage');
      expect(faqNode).toBeDefined();
      const faqItems = Array.from(doc.querySelectorAll('#faq details.faq-item'));
      expect(faqItems.length).toBeGreaterThanOrEqual(3);
      expect(faqNode.mainEntity).toHaveLength(faqItems.length);
      faqItems.forEach((item, idx) => {
        const summary = item.querySelector(':scope > summary');
        expect(summary.querySelector('h1, h2, h3, h4, h5, h6')).toBeNull();
        const q = summary.textContent.replace(/\s+/g, ' ').trim();
        const a = item.querySelector('.faq-answer').textContent.replace(/\s+/g, ' ').trim();
        expect(faqNode.mainEntity[idx].name).toBe(q);
        expect(faqNode.mainEntity[idx].acceptedAnswer.text).toBe(a);
      });

      // Zero fake quotes (<blockquote>) or forbidden claims
      expect(doc.querySelectorAll('blockquote')).toHaveLength(0);
      expect(raw).not.toMatch(/99\.992%|1\.42\s*s|\bBGP\b|\bVRRP\b|dual-wan|GitHub Pages/i);
    }
  });
});
