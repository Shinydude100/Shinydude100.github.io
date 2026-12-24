const fs = require('fs');
const path = require('path');

describe('Support SEO, Intent Alignment, Zero-JS GEO FAQ & Agentic Discovery Parity', () => {
  const rootDir = path.join(__dirname, '..');
  let supportHtml;
  let supportDoc;
  let homeHtml;
  let homeDoc;

  beforeAll(() => {
    supportHtml = fs.readFileSync(path.join(rootDir, 'support/index.html'), 'utf8');
    supportDoc = new DOMParser().parseFromString(supportHtml, 'text/html');
    homeHtml = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
    homeDoc = new DOMParser().parseFromString(homeHtml, 'text/html');
  });

  it('enforces concise SERP title (<= 60 chars), synced OG/Twitter tags, single canonical URL, and sitemap parity', () => {
    const expectedTitle = 'Irving IT Support & Laptop Repair, TX | Flat-Rate From $49';
    const expectedDesc =
      'On-site & remote IT & tech support, laptop & computer repair in Irving, TX. Flat-rate labor from $49, evening & weekend hours. Book online · Se habla Español.';
    const expectedCanonical = 'https://daca.me/support/';
    const expectedImage = 'https://daca.me/assets/og-support-en.png?v=2';

    expect(supportDoc.title).toBe(expectedTitle);
    expect(supportDoc.title.length).toBeLessThanOrEqual(60);

    const desc = supportDoc.head.querySelector('meta[name="description"]').getAttribute('content');
    expect(desc).toBe(expectedDesc);
    expect(desc.length).toBeLessThanOrEqual(160);

    const canonicalLinks = supportDoc.head.querySelectorAll('link[rel="canonical"]');
    expect(canonicalLinks).toHaveLength(1);
    expect(canonicalLinks[0].getAttribute('href')).toBe(expectedCanonical);

    expect(supportDoc.head.querySelector('meta[property="og:title"]').getAttribute('content')).toBe(expectedTitle);
    expect(supportDoc.head.querySelector('meta[property="og:description"]').getAttribute('content')).toBe(expectedDesc);
    expect(supportDoc.head.querySelector('meta[property="og:url"]').getAttribute('content')).toBe(expectedCanonical);
    expect(supportDoc.head.querySelector('meta[property="og:image"]').getAttribute('content')).toBe(expectedImage);

    expect(supportDoc.head.querySelector('meta[name="twitter:card"]').getAttribute('content')).toBe('summary_large_image');
    expect(supportDoc.head.querySelector('meta[name="twitter:title"]').getAttribute('content')).toBe(expectedTitle);
    expect(supportDoc.head.querySelector('meta[name="twitter:description"]').getAttribute('content')).toBe(expectedDesc);
    expect(supportDoc.head.querySelector('meta[name="twitter:image"]').getAttribute('content')).toBe(expectedImage);

    const sitemap = fs.readFileSync(path.join(rootDir, 'sitemap.xml'), 'utf8');
    expect(sitemap).toContain(`<loc>${expectedCanonical}</loc>`);
  });

  it('aligns homepage internal anchors to Irving IT Support (nav) and Irving IT Support & Repair (Channel 02 CTA)', () => {
    const navSupport = homeDoc.querySelector('#site-header .nav-pill--support a[href="/support/"]');
    expect(navSupport).not.toBeNull();
    expect(navSupport.textContent.trim()).toBe('Irving IT Support');

    const channel2Cta = homeDoc.querySelector('#contact .support-channel a[href="/support/#book"]');
    expect(channel2Cta).not.toBeNull();
    expect(channel2Cta.textContent.trim()).toBe('Irving IT Support & Repair →');
  });

  it('aligns /support/ H1, hero subcopy, service cards, and dropdowns to IT support & laptop repair without promising forensic recovery', () => {
    const h1 = supportDoc.querySelector('main h1');
    expect(h1).not.toBeNull();
    expect(h1.textContent.trim()).toBe('Fast On-Site IT Support, Laptop & Computer Repair in Irving, TX.');

    const heroSub = supportDoc.querySelector('#hero p[data-i18n="hero.subtitle"]');
    expect(heroSub.textContent).toMatch(/Same-day laptop repair, home\/small-business IT support/i);

    const cardTitles = Array.from(supportDoc.querySelectorAll('#services .card h3')).map((el) =>
      el.textContent.trim()
    );
    expect(cardTitles[0]).toBe('Laptop & Computer Repair');
    expect(cardTitles[2]).toBe('Home & Small-Business IT Support & Wi-Fi');

    const card1Text = supportDoc.querySelectorAll('#services .card')[0].textContent;
    expect(card1Text).toMatch(/screens/i);
    expect(card1Text).toMatch(/batter/i);
    expect(card1Text).toMatch(/BSOD/i);

    const card2Text = supportDoc.querySelectorAll('#services .card')[1].textContent;
    expect(card2Text).toMatch(/no physical\/forensic data recovery/i);

    const card3Text = supportDoc.querySelectorAll('#services .card')[2].textContent;
    expect(card3Text).toMatch(/Windows 11 migrations/i);
    expect(card3Text).toMatch(/\$49/);
  });

  it('renders a zero-JS FAQ accordion with native details/summary matching FAQPage JSON-LD verbatim and strict CSP', () => {
    const csp = supportDoc.head
      .querySelector('meta[http-equiv="Content-Security-Policy"]')
      .getAttribute('content');
    expect(csp).toContain("script-src 'self'");
    expect(csp).toContain("style-src 'self'");
    expect(csp).not.toContain("'unsafe-inline'");

    const faqSection = supportDoc.querySelector('section#faq[aria-labelledby="faq-heading"]');
    expect(faqSection).not.toBeNull();

    const detailsItems = Array.from(faqSection.querySelectorAll('details.faq-item'));
    expect(detailsItems).toHaveLength(4);

    // Ensure no headings are nested inside <summary> (accessibility rule)
    for (const item of detailsItems) {
      const summary = item.querySelector(':scope > summary');
      expect(summary).not.toBeNull();
      expect(summary.querySelector('h1, h2, h3, h4, h5, h6')).toBeNull();
    }

    // Verify deep links to #book and #quote-estimator inside FAQ answers
    expect(faqSection.querySelector('a[href="#book"]')).not.toBeNull();
    expect(faqSection.querySelector('a[href="#quote-estimator"]')).not.toBeNull();

    // Parse JSON-LD @graph
    const ldScript = supportDoc.head.querySelector('script[type="application/ld+json"]');
    expect(ldScript).not.toBeNull();
    const schema = JSON.parse(ldScript.textContent);
    expect(schema['@context']).toBe('https://schema.org');
    expect(Array.isArray(schema['@graph'])).toBe(true);

    const bizNode = schema['@graph'].find((n) => Array.isArray(n['@type']) && n['@type'].includes('ComputerRepair'));
    expect(bizNode).toBeDefined();
    expect(bizNode['@type']).toContain('LocalBusiness');
    expect(bizNode.name).toBe('Irving Computer & Tech Support');
    expect(bizNode.url).toBe('https://daca.me/support/');
    expect(bizNode.telephone).toBe('+1-972-445-7413');
    expect(bizNode.priceRange).toBe('$49–$149');
    expect(bizNode.availableLanguage).toEqual(['English', 'Spanish']);
    expect(bizNode.hasOfferCatalog.itemListElement.length).toBeGreaterThanOrEqual(5);

    const faqNode = schema['@graph'].find((n) => n['@type'] === 'FAQPage');
    expect(faqNode).toBeDefined();
    expect(faqNode.mainEntity).toHaveLength(detailsItems.length);

    detailsItems.forEach((item, idx) => {
      const visibleQ = item.querySelector('summary').textContent.replace(/\s+/g, ' ').trim();
      const visibleA = item.querySelector('.faq-answer').textContent.replace(/\s+/g, ' ').trim();
      expect(faqNode.mainEntity[idx].name).toBe(visibleQ);
      expect(faqNode.mainEntity[idx].acceptedAnswer.text).toBe(visibleA);
    });
  });

  it('syncs llms.txt, .well-known/mcp.json, and robots.txt for AI crawlers and agents', () => {
    const llmsTxt = fs.readFileSync(path.join(rootDir, 'llms.txt'), 'utf8');
    expect(llmsTxt).toContain('## Irving IT Support & Laptop Repair');
    expect(llmsTxt).toContain('https://daca.me/support/');
    expect(llmsTxt).toContain('https://daca.me/support/#book');
    expect(llmsTxt).toContain('IT support Irving TX');
    expect(llmsTxt).toContain('laptop repair');
    expect(llmsTxt).toContain('(972) 445-7413');
    expect(llmsTxt).toContain('Se habla Español');
    expect(llmsTxt).toContain('no physical or forensic data recovery');

    const mcpJson = JSON.parse(fs.readFileSync(path.join(rootDir, '.well-known/mcp.json'), 'utf8'));
    expect(mcpJson.endpoints.mcp).toBe('https://daca.me/mcp');
    expect(mcpJson.endpoints.support).toBe('https://daca.me/support/');
    expect(mcpJson.endpoints.support_booking).toBe('https://daca.me/support/#book');

    const robots = fs.readFileSync(path.join(rootDir, 'robots.txt'), 'utf8');
    expect(robots).toContain('Allow: /');
    expect(robots).toContain('LLM-Discovery: /llms.txt');
    expect(robots).not.toContain('Disallow: /support');
    expect(robots).not.toContain('Disallow: /llms.txt');
  });
});
