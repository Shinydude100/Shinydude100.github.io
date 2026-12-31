const fs = require('fs');
const path = require('path');

describe('Support Trust, Anti-MSP Promise, Who I Help Packaging & Verified GBP Reviews (EN/ES)', () => {
  const rootDir = path.join(__dirname, '..');
  let enHtml;
  let esHtml;
  let enDoc;
  let esDoc;
  let supportJs;

  const VERIFIED_QUOTES_EN = [
    "If you need computer work done, Hugo is the absolute best. He doesn't just fix the problem; he makes sure you understand what went wrong and exactly how it’s being resolved. I love that he takes the time to offer extra information and suggest alternative products that might work better for my setup. Finding reliable tech support with impeccable customer service and highly competitive prices is hard to do, but he nails it every single time.",
    "He was able to figure out what was wrong with my son's computer quickly after another company missed it. He was professional and very knowledgeable! I will definitely be using him for all of my future tech needs.",
    'I highly recommend this AMAZING, Engineer he take care of all my business computers for more then 10 yrs, his skills are very impressive, always with very reasonable prices and a big smile!!!',
    "We call hugo to come out and help us with ur laptop and we'll he did has us back up and running in no time thank you hugo great service",
    'Excellent and fast service. Definitely recommend!'
  ];

  beforeAll(() => {
    enHtml = fs.readFileSync(path.join(rootDir, 'support/index.html'), 'utf8');
    esHtml = fs.readFileSync(path.join(rootDir, 'support/es/index.html'), 'utf8');
    enDoc = new DOMParser().parseFromString(enHtml, 'text/html');
    esDoc = new DOMParser().parseFromString(esHtml, 'text/html');
    supportJs = fs.readFileSync(path.join(rootDir, 'support/support.js'), 'utf8');
  });

  it('renders No-Lock-In / Anti-MSP promise, 3-card Who I Help packaging, tightened trust strip, and strict CSP on both /support/ and /support/es/', () => {
    for (const [locale, doc] of [['en', enDoc], ['es', esDoc]]) {
      const csp = doc.head.querySelector('meta[http-equiv="Content-Security-Policy"]').getAttribute('content');
      expect(csp).toContain("script-src 'self'");
      expect(csp).toContain("style-src 'self'");
      expect(csp).not.toContain("'unsafe-inline'");
      expect(doc.querySelectorAll('style, [style]')).toHaveLength(0);

      // Tightened trust strip + fast dispatch links
      const trustPills = doc.querySelectorAll('#hero .trust-strip .trust-pill');
      expect(trustPills).toHaveLength(4);
      expect(doc.querySelector('#hero .trust-fast-bar a[href="sms:9724457413"]')).not.toBeNull();
      expect(doc.querySelector('#hero .trust-fast-bar a[href="#quote-estimator"]')).not.toBeNull();

      // 1. No-Lock-In / Anti-MSP Promise
      const promise = doc.querySelector('section#no-lock-in[aria-labelledby="promise-heading"]');
      expect(promise).not.toBeNull();
      expect(promise.querySelectorAll('.promise-grid .promise-item')).toHaveLength(4);
      expect(promise.textContent).toMatch(/MSP/);

      // 2. Who I Help 3-card static section
      const audience = doc.querySelector('section#who-i-help[aria-labelledby="audience-heading"]');
      expect(audience).not.toBeNull();
      const cards = Array.from(audience.querySelectorAll('article.audience-card'));
      expect(cards).toHaveLength(3);
      const ctaTexts = cards.map((c) => c.querySelector('footer a[data-select-service]')?.textContent.trim());
      expect(new Set(ctaTexts).size).toBe(3);

      // Canonical & reciprocal hreflang preserved
      const expectedCanonical = locale === 'es' ? 'https://daca.me/support/es/' : 'https://daca.me/support/';
      expect(doc.head.querySelector('link[rel="canonical"]').getAttribute('href')).toBe(expectedCanonical);
      expect(doc.head.querySelector('link[rel="alternate"][hreflang="en"]').getAttribute('href')).toBe('https://daca.me/support/');
      expect(doc.head.querySelector('link[rel="alternate"][hreflang="es"]').getAttribute('href')).toBe('https://daca.me/support/es/');
      expect(doc.head.querySelector('link[rel="alternate"][hreflang="x-default"]').getAttribute('href')).toBe('https://daca.me/support/');
    }
  });

  it('renders all 5 verified Google Business Profile reviews verbatim on /support/, natural translations noting original language on /support/es/, and exact AggregateRating/Review JSON-LD', () => {
    const enReviews = enDoc.querySelector('section#reviews');
    const esReviews = esDoc.querySelector('section#reviews');
    expect(enReviews).not.toBeNull();
    expect(esReviews).not.toBeNull();

    const enCards = Array.from(enReviews.querySelectorAll('article.review-card'));
    const esCards = Array.from(esReviews.querySelectorAll('article.review-card'));
    expect(enCards).toHaveLength(5);
    expect(esCards).toHaveLength(5);

    VERIFIED_QUOTES_EN.forEach((exactQuote, idx) => {
      const renderedEn = enCards[idx].querySelector('blockquote.review-quote').textContent.trim();
      expect(renderedEn).toBe(`“${exactQuote}”`);
    });

    // Spanish cards explicitly note translation from English
    esCards.forEach((card) => {
      expect(card.querySelector('.review-meta').textContent).toMatch(/Traducida del inglés/);
    });

    // Direct Google Maps + Leave a Review links carry Sentinel tabnabbing & referer guards
    for (const section of [enReviews, esReviews]) {
      const extLinks = Array.from(section.querySelectorAll('a[target="_blank"]'));
      expect(extLinks).toHaveLength(2);
      expect(extLinks[0].getAttribute('href')).toBe('https://maps.app.goo.gl/od8rUAnA3K1s3oxe7');
      expect(extLinks[1].getAttribute('href')).toBe('https://search.google.com/local/writereview?placeid=ChIJ1ceeQYJlWyARoo9PS0Bn71w');
      extLinks.forEach((a) => {
        expect(a.getAttribute('rel')).toBe('noopener noreferrer');
        expect(a.getAttribute('referrerpolicy')).toBe('no-referrer');
      });
    }

    // Exact verified AggregateRating (5.0, 5 reviews) and Review JSON-LD parity on both locales
    for (const doc of [enDoc, esDoc]) {
      const schema = JSON.parse(doc.head.querySelector('script[type="application/ld+json"]').textContent);
      const biz = schema['@graph'].find((n) => n['@id'] === 'https://daca.me/#business');
      expect(biz.aggregateRating).toEqual({
        '@type': 'AggregateRating',
        ratingValue: '5.0',
        bestRating: '5',
        worstRating: '1',
        ratingCount: 8,
        reviewCount: 8
      });
      expect(biz.review).toHaveLength(5);
      biz.review.forEach((r, idx) => {
        expect(r.reviewRating.ratingValue).toBe('5');
        expect(r.reviewBody).toBe(VERIFIED_QUOTES_EN[idx]);
      });
    }
  });

  it('keeps every data-i18n key on /support/ and /support/es/ present in support.js I18N dictionary', () => {
    const enKeys = Array.from(enDoc.querySelectorAll('[data-i18n]')).map((el) => el.getAttribute('data-i18n'));
    const esKeys = Array.from(esDoc.querySelectorAll('[data-i18n]')).map((el) => el.getAttribute('data-i18n'));
    expect(esKeys).toEqual(enKeys);

    const uniqueKeys = new Set(enKeys);
    for (const key of uniqueKeys) {
      expect(supportJs).toContain(`'${key}':`);
    }
  });
});
