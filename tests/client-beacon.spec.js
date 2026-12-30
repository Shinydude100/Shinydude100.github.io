const { test, expect } = require('@playwright/test');

test.describe('Client /api/beacon E2E — Zero-Cookie sendBeacon, Strict CSP & CLS 0.000', () => {
  test('delivers pageview and book_click/call_click/email_click beacons with zero CSP/console errors and CLS 0.000', async ({
    page,
  }) => {
    const consoleErrors = [];
    const pageErrors = [];
    const capturedBeacons = [];

    await page.addInitScript(() => {
      window.__DACA_BEACON_TEST__ = true;
      window.__cspViolations = [];
      document.addEventListener('securitypolicyviolation', (e) => {
        window.__cspViolations.push(`${e.violatedDirective}: ${e.blockedURI}`);
      });
    });

    page.on('console', (msg) => {
      if (msg.type() === 'error' && !msg.text().includes('speculation rules')) {
        consoleErrors.push(msg.text());
      }
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.route('**/api/telemetry', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ colo: 'DFW', status: 'operational' }),
      })
    );

    await page.route('**/api/beacon', (route) => {
      const req = route.request();
      let parsed = null;
      try {
        parsed = JSON.parse(req.postData() || '{}');
      } catch {
        parsed = null;
      }
      capturedBeacons.push({
        method: req.method(),
        cookie: req.headers()['cookie'] || '',
        body: parsed,
      });
      return route.fulfill({
        status: 204,
        headers: { 'Cache-Control': 'no-store' },
        body: '',
      });
    });

    // 1. Homepage visit with external referrer + query/hash (verify zero query/path PII leaks)
    await page.goto('/?token=should-never-leak#hero', {
      referer: 'https://perplexity.ai/search/dfw-it-support?secret=123',
      waitUntil: 'networkidle',
    });

    await expect.poll(() => capturedBeacons.length).toBe(1);
    expect(capturedBeacons[0]).toEqual({
      method: 'POST',
      cookie: '',
      body: {
        page: '/',
        event: 'pageview',
        ref: 'perplexity.ai',
      },
    });

    // Trigger visible book_click and call_click CTAs on / without leaving the page
    await page.evaluate(() => {
      for (const el of document.querySelectorAll('a[href="/support/#book"], a[href^="tel:"]')) {
        el.addEventListener('click', (ev) => ev.preventDefault(), { once: true });
      }
    });

    await page.locator('a[href="/support/#book"]').first().click();
    await page.locator('a[href^="tel:"]').first().click();

    await expect.poll(() => capturedBeacons.length).toBe(3);
    expect(capturedBeacons.slice(1).map((b) => b.body)).toEqual([
      { page: '/', event: 'book_click', ref: 'perplexity.ai' },
      { page: '/', event: 'call_click', ref: 'perplexity.ai' },
    ]);

    // Verify CLS === 0 and zero cookies / CSP violations on /
    const metrics = await page.evaluate(() => {
      let cls = 0;
      const entries = performance.getEntriesByType('layout-shift');
      for (const entry of entries) {
        if (!entry.hadRecentInput) cls += entry.value;
      }
      return {
        cls,
        cookies: document.cookie,
        cspViolations: window.__cspViolations || [],
      };
    });

    expect(metrics.cls).toBe(0);
    expect(metrics.cookies).toBe('');
    expect(metrics.cspViolations).toEqual([]);

    // 2. /privacy/ route: verify pageview + visible mailto: email_click
    await page.goto('/privacy/', { waitUntil: 'networkidle' });
    await expect.poll(() => capturedBeacons.length).toBe(4);
    expect(capturedBeacons[3].body).toEqual({
      page: '/privacy/',
      event: 'pageview',
      ref: 'direct',
    });

    await page.evaluate(() => {
      const mailLink = document.querySelector('a[href^="mailto:"]');
      if (mailLink) mailLink.addEventListener('click', (ev) => ev.preventDefault(), { once: true });
    });
    await page.locator('a[href^="mailto:"]').first().click();

    await expect.poll(() => capturedBeacons.length).toBe(5);
    expect(capturedBeacons[4].body).toEqual({
      page: '/privacy/',
      event: 'email_click',
      ref: 'direct',
    });

    // 3. Static AI-citation DFW guide route (/support/slow-pc-checklist/) with no referrer -> ref: 'direct'
    await page.goto('/support/slow-pc-checklist/', { waitUntil: 'networkidle' });
    await expect.poll(() => capturedBeacons.length).toBe(6);
    expect(capturedBeacons[5].body).toEqual({
      page: '/support/slow-pc-checklist/',
      event: 'pageview',
      ref: 'direct',
    });

    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });
});
