const { test, expect } = require('@playwright/test');

const ROUTES = [
  '/',
  '/support/slow-pc-checklist/',
  '/support/rescue-or-replace-kiosks/',
  '/support/break-fix-vs-msp/'
];

const VIEWPORTS = [
  { width: 375, height: 812 },
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1280, height: 800 },
  { width: 1440, height: 900 }
];

test.describe('Radar GTM Content Bridge & Static Support Guides E2E', () => {
  test('maintains zero horizontal overflow across 375/390/768/1280/1440px, CLS 0.000, and zero console/CSP errors across / and all 3 guides', async ({
    page
  }) => {
    const consoleErrors = [];
    const pageErrors = [];
    const cspViolations = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        const text = msg.text();
        if (text.includes('speculation rules')) return;
        consoleErrors.push(text);
      }
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));
    await page.exposeFunction('recordCspViolationRadar', (uri) => cspViolations.push(uri));

    await page.addInitScript(() => {
      window.__clsRadar = 0;
      document.addEventListener('securitypolicyviolation', (e) => {
        window.recordCspViolationRadar(e.blockedURI || e.violatedDirective);
      });
      if (typeof PerformanceObserver === 'function') {
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (!entry.hadRecentInput) window.__clsRadar += entry.value;
          }
        }).observe({ type: 'layout-shift', buffered: true });
      }
    });

    await page.route('https://api.github.com/**', (route) =>
      route.fulfill({ status: 200, contentType: 'application/json', body: '[]' })
    );
    await page.route('/api/telemetry', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: '{"colo":"DFW","httpProtocol":"HTTP/3","tlsVersion":"TLSv1.3","ray":"RADAR-TEST"}'
      })
    );

    for (const route of ROUTES) {
      for (const vp of VIEWPORTS) {
        await page.setViewportSize(vp);
        await page.goto(route, { waitUntil: 'networkidle' });
        await page.evaluate(() => document.fonts && document.fonts.ready);
        await page.waitForTimeout(120);

        const metrics = await page.evaluate(() => ({
          cls: window.__clsRadar || 0,
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth
        }));

        expect(
          metrics.scrollWidth,
          `Horizontal overflow on ${route} at ${vp.width}x${vp.height}`
        ).toBeLessThanOrEqual(metrics.innerWidth);
        expect(metrics.cls, `CLS drift on ${route} at ${vp.width}x${vp.height}`).toBe(0);
      }
    }

    expect(cspViolations).toEqual([]);
    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test('renders above-the-fold hero bridge on / and >=44x44px coarse-pointer touch targets across / and all 3 guides', async ({
    browser
  }) => {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true
    });
    const page = await context.newPage();

    await page.route('https://api.github.com/**', (route) =>
      route.fulfill({ status: 200, contentType: 'application/json', body: '[]' })
    );
    await page.route('/api/telemetry', (route) =>
      route.fulfill({ status: 200, contentType: 'application/json', body: '{"colo":"DFW"}' })
    );

    // 1. Verify homepage hero support bridge is above the fold and >=44x44px on coarse pointer
    await page.goto('/', { waitUntil: 'networkidle' });
    const bridge = page.locator('#hero .hero-support-bridge');
    await expect(bridge).toBeVisible();
    const bridgeBox = await bridge.boundingBox();
    expect(bridgeBox).not.toBeNull();
    expect(bridgeBox.y + bridgeBox.height).toBeLessThan(844);

    const bridgeLinkBox = await page.locator('#hero .hero-support-link').boundingBox();
    expect(bridgeLinkBox.width).toBeGreaterThanOrEqual(44);
    expect(bridgeLinkBox.height).toBeGreaterThanOrEqual(44);

    // 2. Verify interactive controls on all 3 new guide pages meet >=44x44px touch targets
    for (const guideRoute of ROUTES.slice(1)) {
      await page.goto(guideRoute, { waitUntil: 'networkidle' });

      const controls = page.locator(
        'header .brand, header .lang-btn, header .cmd-palette-trigger, header .btn, .guide-breadcrumb a, .faq-item > summary, .guide-hub-card .btn, .guide-cta-band .btn, body > footer a'
      );
      const count = await controls.count();
      expect(count).toBeGreaterThan(8);

      for (let i = 0; i < count; i += 1) {
        const ctrl = controls.nth(i);
        if (await ctrl.isVisible()) {
          const box = await ctrl.boundingBox();
          expect(
            box.width,
            `Width < 44px on ${guideRoute} control #${i} (${await ctrl.textContent()})`
          ).toBeGreaterThanOrEqual(44);
          expect(
            box.height,
            `Height < 44px on ${guideRoute} control #${i} (${await ctrl.textContent()})`
          ).toBeGreaterThanOrEqual(44);
        }
      }
    }

    await context.close();
  });
});
