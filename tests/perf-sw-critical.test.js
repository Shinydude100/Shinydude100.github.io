const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');

describe('Payload Tier Upgrade: Subsetted WOFF2, Critical CSS Split, Service Worker & 103 Early Hints', () => {
  test('self-hosted variable WOFF2 fonts stay valid wOF2 binaries under 45 KB combined', () => {
    const expectedMax = {
      'inter-latin-wght-normal.woff2': 20000,
      'jetbrains-mono-latin-wght-normal.woff2': 13000,
      'space-grotesk-latin-wght-normal.woff2': 14500,
    };
    let totalBytes = 0;

    for (const [file, maxBytes] of Object.entries(expectedMax)) {
      const buf = fs.readFileSync(path.join(ROOT, 'fonts', file));
      expect(buf.subarray(0, 4).toString('ascii')).toBe('wOF2');
      expect(buf.length).toBeGreaterThan(8000);
      expect(buf.length).toBeLessThan(maxBytes);
      totalBytes += buf.length;
    }

    expect(totalBytes).toBeLessThan(45000);
  });

  test('splits /assets/critical.css into <head>, defers /assets/home.css after #hero, lazy-loads /neuro-spectacle.js post-load, and keeps index.html dieted', () => {
    const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
    expect(Buffer.byteLength(html, 'utf8')).toBeLessThan(68000);
    const doc = new DOMParser().parseFromString(html, 'text/html');

    const headStyles = Array.from(doc.head.querySelectorAll('link[rel="stylesheet"]')).map((el) =>
      el.getAttribute('href')
    );
    expect(headStyles).toEqual(['/assets/core.css', '/assets/critical.css']);

    const eagerScripts = Array.from(doc.querySelectorAll('script[src]')).map((el) =>
      el.getAttribute('src')
    );
    expect(eagerScripts).toEqual(['script.js', 'command-palette.js']);
    expect(doc.querySelectorAll('.copy-button svg')).toHaveLength(0);

    const bodyHomeLink = doc.body.querySelector('link[rel="stylesheet"][href="/assets/home.css"]');
    expect(bodyHomeLink).not.toBeNull();
    expect(bodyHomeLink.previousElementSibling?.id).toBe('hero');

    const criticalCss = fs.readFileSync(path.join(ROOT, 'assets', 'critical.css'), 'utf8');
    const homeCss = fs.readFileSync(path.join(ROOT, 'assets', 'home.css'), 'utf8');

    expect(Buffer.byteLength(criticalCss, 'utf8')).toBeLessThan(30000);
    expect(criticalCss).toContain('@layer pages');
    expect(criticalCss).toContain('.sys-header');
    expect(criticalCss).toContain('.hero-title');
    expect(criticalCss).toContain('#mobile-toggle');

    expect(criticalCss).not.toContain('.pulse-1');
    expect(criticalCss).not.toContain('.pulse-2');
    expect(homeCss).not.toContain('.pulse-1');
    expect(homeCss).not.toContain('.pulse-2');
  });

  test('enforces minimal 103 Early Hints Link preload headers, /sw.js no-cache headers, and /admin/* worker-src none in _headers', () => {
    const headersTxt = fs.readFileSync(path.join(ROOT, '_headers'), 'utf8');

    expect(headersTxt).toContain('Link: </assets/core.css>; rel=preload; as=style');
    expect(headersTxt).toContain('Link: </assets/critical.css>; rel=preload; as=style');
    expect(headersTxt).toContain(
      'Link: </fonts/space-grotesk-latin-wght-normal.woff2>; rel=preload; as=font; type=font/woff2; crossorigin'
    );
    expect(headersTxt).toContain(
      'Link: </fonts/inter-latin-wght-normal.woff2>; rel=preload; as=font; type=font/woff2; crossorigin'
    );

    // Ensure no over-preloading of deferred scripts or below-the-fold home.css
    expect(headersTxt).not.toContain('Link: </assets/home.css>; rel=preload');
    expect(headersTxt).not.toContain('Link: </script.js>; rel=preload');
    expect(headersTxt).not.toContain('Link: </neuro-spectacle.js>; rel=preload');

    // /sw.js must use Cache-Control: no-cache so browser update checks never serve stale SW code
    expect(headersTxt).toMatch(/\/sw\.js[\s\S]*?Cache-Control:\s*no-cache/);

    // /admin/* must keep worker-src 'none' and Cache-Control: no-store
    const adminSection = headersTxt.split('/admin/*')[1].split('\n\n')[0];
    expect(adminSection).toContain("worker-src 'none'");
    expect(adminSection).toContain('Cache-Control: no-store');
  });

  test('sw.js uses AbortController timeouts and strictly excludes /api/*, /admin/*, /mcp, /messages, and non-GET requests', () => {
    const swCode = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');

    expect(swCode).toContain('AbortController');
    expect(swCode).toContain("request.method !== 'GET'");
    expect(swCode).toContain("pathname.startsWith('/api/')");
    expect(swCode).toContain("pathname.startsWith('/admin/')");
    expect(swCode).toContain("pathname === '/mcp'");
    expect(swCode).toContain("pathname.startsWith('/mcp/')");
    expect(swCode).toContain("pathname.startsWith('/messages/')");
    expect(swCode).not.toContain('innerHTML');
    expect(swCode).not.toContain('Math.random()');
  });
});
