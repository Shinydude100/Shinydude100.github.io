const fs = require('fs');
const path = require('path');

describe('Branded Static 404 Page (404.html)', () => {
  const rootDir = path.join(__dirname, '..');
  let rawHtml;
  let doc;

  beforeAll(() => {
    const filePath = path.join(rootDir, '404.html');
    expect(fs.existsSync(filePath)).toBe(true);
    rawHtml = fs.readFileSync(filePath, 'utf8');
    doc = new DOMParser().parseFromString(rawHtml, 'text/html');
  });

  test('enforces meta robots noindex, strict CSP, and zero scripts or path reflection', () => {
    const robotsMeta = doc.head.querySelector('meta[name="robots"]');
    expect(robotsMeta).not.toBeNull();
    expect(robotsMeta.getAttribute('content').toLowerCase()).toContain('noindex');

    const cspMeta = doc.head.querySelector('meta[http-equiv="Content-Security-Policy"]');
    expect(cspMeta).not.toBeNull();
    const csp = cspMeta.getAttribute('content');
    expect(csp).toContain("script-src 'self'");
    expect(csp).toContain("style-src 'self'");
    expect(csp).not.toContain("'unsafe-inline'");

    expect(doc.querySelectorAll('script')).toHaveLength(0);
    expect(rawHtml).not.toMatch(/<style\b/i);
    expect(rawHtml).not.toMatch(/\sstyle="/i);
    expect(rawHtml).not.toMatch(/\son(click|load|error|mouseover|submit)=/i);
    expect(rawHtml).not.toMatch(/window\.location|location\.pathname|innerHTML/i);
  });

  test('uses root-relative asset paths exclusively so nested mistyped routes render cleanly', () => {
    const links = Array.from(doc.head.querySelectorAll('link[href]'));
    expect(links.length).toBeGreaterThanOrEqual(3);
    for (const link of links) {
      const href = link.getAttribute('href');
      expect(href.startsWith('/')).toBe(true);
    }

    expect(doc.head.querySelector('link[rel="stylesheet"][href="/assets/core.css"]')).not.toBeNull();
    expect(doc.head.querySelector('link[rel="stylesheet"][href="/assets/not-found.css"]')).not.toBeNull();
    expect(doc.head.querySelector('link[rel="apple-touch-icon"][href="/assets/apple-touch-icon.png"]')).not.toBeNull();
  });

  test('links to /, /support/, /support/es/, and /DaedalusX64/ without linking /admin/', () => {
    const hrefs = Array.from(doc.querySelectorAll('a[href]')).map((a) => a.getAttribute('href'));
    expect(hrefs).toContain('/');
    expect(hrefs).toContain('/support/');
    expect(hrefs).toContain('/support/es/');
    expect(hrefs).toContain('/DaedalusX64/');
    expect(hrefs.some((h) => h.includes('/admin'))).toBe(false);
  });
});
