const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.join(__dirname, '..');

describe('Canonical GBP Parity, Cloudflare Pages Headers & Zero-Drift Guardrails', () => {
  let canonical;
  let headersTxt;
  let redirectsTxt;
  let llmsTxt;
  let portfolioMd;
  let schemaJsonLd;
  let agentCard;
  let agentSkills;
  let indexHtml;
  let supportHtml;
  let supportJs;
  let daedalusHtml;

  beforeAll(async () => {
    canonical = await import('../worker/canonical.js');
    headersTxt = fs.readFileSync(path.join(ROOT_DIR, '_headers'), 'utf8');
    redirectsTxt = fs.readFileSync(path.join(ROOT_DIR, '_redirects'), 'utf8');
    llmsTxt = fs.readFileSync(path.join(ROOT_DIR, 'llms.txt'), 'utf8');
    portfolioMd = fs.readFileSync(path.join(ROOT_DIR, 'portfolio.md'), 'utf8');
    schemaJsonLd = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'schema.jsonld'), 'utf8'));
    agentCard = JSON.parse(
      fs.readFileSync(path.join(ROOT_DIR, '.well-known/agent-card.json'), 'utf8')
    );
    agentSkills = JSON.parse(
      fs.readFileSync(path.join(ROOT_DIR, '.well-known/agent-skills/index.json'), 'utf8')
    );
    indexHtml = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf8');
    supportHtml = fs.readFileSync(path.join(ROOT_DIR, 'support/index.html'), 'utf8');
    supportJs = fs.readFileSync(path.join(ROOT_DIR, 'support/support.js'), 'utf8');
    daedalusHtml = fs.readFileSync(path.join(ROOT_DIR, 'DaedalusX64/index.html'), 'utf8');
  });

  it('enforces Cloudflare Pages _headers with strict route-scoped CSP, frame-ancestors none, and discovery MIME types', () => {
    expect(headersTxt).toContain('X-Content-Type-Options: nosniff');
    expect(headersTxt).toContain('X-Frame-Options: DENY');
    expect(headersTxt).toContain('Cross-Origin-Opener-Policy: same-origin');
    expect(headersTxt).toContain("frame-ancestors 'none'");
    expect(headersTxt).not.toContain("'unsafe-inline'");

    // Discovery surfaces must have explicit Content-Type and open CORS
    expect(headersTxt).toContain('/llms.txt');
    expect(headersTxt).toContain('/portfolio.md');
    expect(headersTxt).toContain('/schema.jsonld');
    expect(headersTxt).toContain('/.well-known/mcp.json');
    expect(headersTxt).toContain('/.well-known/mcp/server-card.json');
    expect(headersTxt).toContain('/.well-known/agent-card.json');
    expect(headersTxt).toContain('application/ld+json; charset=utf-8');

    // _redirects must not shadow static discovery surfaces with SPA catch-alls
    expect(redirectsTxt).not.toMatch(/^\/\*\s+/m);
  });

  it('synchronizes Irving Computer & Tech Support brand, Maps link, review link, and Irving ISD disambiguation across all surfaces', () => {
    const { CANONICAL_GBP } = canonical;
    expect(CANONICAL_GBP.business_name).toBe('Irving Computer & Tech Support');

    for (const surface of [llmsTxt, portfolioMd, indexHtml, supportHtml]) {
      expect(surface).toContain(CANONICAL_GBP.business_name);
      expect(surface).not.toContain("Hugo's DFW Tech Support");
    }

    // Canonical Google Maps & direct GBP write-review link
    expect(llmsTxt).toContain(CANONICAL_GBP.google_maps_url);
    expect(llmsTxt).toContain(CANONICAL_GBP.google_review_url);
    expect(supportHtml).toContain(CANONICAL_GBP.google_maps_url);
    expect(supportHtml).toContain(CANONICAL_GBP.google_review_url);

    // Explicit Irving ISD disambiguation & forensic data recovery exclusion
    expect(llmsTxt).toMatch(/not affiliated with Irving ISD/i);
    expect(supportHtml).toMatch(/not affiliated with Irving ISD/i);
    const businessEntity = schemaJsonLd['@graph'].find((n) => n['@id'] === 'https://daca.me/#business');
    expect(businessEntity.name).toBe('Irving Computer & Tech Support');
    expect(businessEntity.sameAs).toContain(CANONICAL_GBP.google_maps_url);
    expect(businessEntity.disambiguatingDescription).toMatch(/not affiliated with Irving ISD/i);
    expect(businessEntity.disambiguatingDescription).toMatch(/no physical or forensic data recovery/i);
  });

  it('enforces Sat 10:00 AM - 6:00 PM (10:00-18:00) and verified Dec 2026 / Jan 2027 GBP holiday overrides everywhere', () => {
    expect(llmsTxt).toContain('Sat 10:00 AM – 6:00 PM');
    expect(llmsTxt).toContain('2026-12-24');
    expect(llmsTxt).toContain('2026-12-25');
    expect(llmsTxt).toContain('2026-12-31');
    expect(llmsTxt).toContain('2027-01-01');
    expect(llmsTxt).toContain('2027-01-18');

    expect(supportJs).toContain('Sat 10a–6p');
    expect(supportJs).toContain('Sat: 10:00 AM – 6:00 PM');
    expect(supportJs).toContain('Sáb 10a–6p');

    const supportDoc = new DOMParser().parseFromString(supportHtml, 'text/html');
    const supportLd = JSON.parse(
      supportDoc.head.querySelector('script[type="application/ld+json"]').textContent
    );
    const supportBiz = supportLd['@graph'][0];
    const satSpec = supportBiz.openingHoursSpecification.find(
      (s) => s.dayOfWeek === 'Saturday' || (Array.isArray(s.dayOfWeek) && s.dayOfWeek.includes('Saturday'))
    );
    expect(satSpec.opens).toBe('10:00');
    expect(satSpec.closes).toBe('18:00');
    expect(supportBiz.specialOpeningHoursSpecification).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ validFrom: '2026-12-24', validThrough: '2026-12-25' }),
        expect.objectContaining({
          validFrom: '2027-01-18',
          validThrough: '2027-01-18',
          opens: '09:00',
          closes: '20:00'
        })
      ])
    );
  });

  it('eliminates fabricated BGP/Dual-WAN metrics, GitHub Pages hosting claims, DaedalusX64 Founder claims, and employer identifiers', () => {
    expect(agentCard.description).not.toContain('$2M');
    expect(agentCard.description).not.toContain('1,200');
    expect(JSON.stringify(agentSkills)).not.toContain('dummy-skill');

    const productionSurfaces = [
      llmsTxt,
      portfolioMd,
      JSON.stringify(schemaJsonLd),
      JSON.stringify(agentCard),
      indexHtml,
      supportHtml,
      daedalusHtml
    ];

    for (const content of productionSurfaces) {
      expect(content).not.toMatch(/99\.992%/i);
      expect(content).not.toMatch(/1\.42\s*s/i);
      expect(content).not.toMatch(/\bBGP\b/);
      expect(content).not.toMatch(/\bVRRP\b/);
      expect(content).not.toMatch(/dual-wan/i);
      expect(content).not.toMatch(/GitHub Pages/i);
      expect(content).not.toMatch(/Founder of Daedalus/i);
      expect(content).not.toMatch(/founderOf/);
      expect(content).not.toMatch(/aquarium/i);
      expect(content).not.toMatch(/dallas world/i);
    }
  });
});
