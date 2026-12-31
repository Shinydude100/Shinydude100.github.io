const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const pages = ['index.html', 'support/index.html', 'support/es/index.html',
  'support/slow-pc-checklist/index.html', 'support/break-fix-vs-msp/index.html',
  'support/rescue-or-replace-kiosks/index.html'];

describe('SERP entity, favicon and reviews', () => {
  test.each(pages)('%s declares canonical name + alternateName', (p) => {
    const html = read(p);
    expect(html).toMatch(/"name":\s*"Irving Computer & Tech Support",\s*"alternateName":\s*\["DACA IT Support & Laptop Repair", "DACA Support"\]/);
  });

  test('favicon.ico is a valid ICO', () => {
    const b = fs.readFileSync(path.join(root, 'favicon.ico'));
    expect(b.readUInt16LE(0)).toBe(0);
    expect(b.readUInt16LE(2)).toBe(1);
    expect(b.length).toBeLessThan(20000);
  });

  test('icon-192.png is square multiple of 48', () => {
    const b = fs.readFileSync(path.join(root, 'assets/icon-192.png'));
    const w = b.readUInt32BE(16), h = b.readUInt32BE(20);
    expect(w).toBe(h);
    expect(w % 48).toBe(0);
  });

  test.each(['index.html', 'support/index.html', 'support/es/index.html', 'DaedalusX64/index.html'])('%s declares icons', (p) => {
    const html = read(p);
    expect(html).toContain('<link rel="icon" href="/favicon.ico" sizes="48x48">');
    expect(html).toContain('href="/assets/icon-192.png"');
    expect(html).not.toContain('data:image/svg+xml');
  });

  test('robots.txt does not block icons', () => {
    const r = read('robots.txt');
    expect(r).not.toMatch(/Disallow:\s*\/(favicon\.ico|assets)/);
  });

  test.each(['support/index.html', 'support/es/index.html'])('%s aggregateRating 5.0/8', (p) => {
    const html = read(p);
    expect(html).toMatch(/"ratingCount": 8,\s*"reviewCount": 8/);
    expect(html).toMatch(/8 (Verified Google Reviews|reseñas verificadas en Google)/);
  });
});
