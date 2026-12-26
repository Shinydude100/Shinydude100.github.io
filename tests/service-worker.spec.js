const { test, expect } = require('@playwright/test');

test.describe('Service Worker (/sw.js), Critical CSS, EN/ES Glyphs & Zero-CLS E2E', () => {
  test('caches static shell for instant offline-capable repeat visits while strictly bypassing /api/*, /admin/*, /mcp, and POST requests', async ({
    context,
    page,
  }) => {
    const consoleErrors = [];
    const pageErrors = [];
    const cspViolations = [];

    await page.addInitScript(() => {
      window.__cspViolations = [];
      document.addEventListener('securitypolicyviolation', (e) => {
        window.__cspViolations.push(`${e.violatedDirective}: ${e.blockedURI}`);
      });
    });

    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.route('**/api/telemetry', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([{ load: '0.18', uptime: '99.99', mem: '31.2' }]),
      })
    );

    // 1. Cold visit registers and activates /sw.js
    const coldRes = await page.goto('/', { waitUntil: 'load' });
    expect(coldRes.status()).toBe(200);

    await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
    });
    await expect
      .poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller)), {
        timeout: 5000,
      })
      .toBe(true);

    // 2. Verify /api/*, /admin/*, /mcp, and POST requests bypass the Service Worker completely
    const trackedBypass = [];
    const onResponse = (resp) => {
      const pathname = new URL(resp.url()).pathname;
      if (
        pathname.startsWith('/api/') ||
        pathname.startsWith('/admin/') ||
        pathname.startsWith('/mcp')
      ) {
        trackedBypass.push({
          method: resp.request().method(),
          pathname,
          fromServiceWorker: resp.fromServiceWorker(),
        });
      }
    };
    page.on('response', onResponse);

    await page.route('**/api/contact', (route) =>
      route.fulfill({
        status: 201,
        contentType: 'application/json',
        body: JSON.stringify({ ok: true, id: 'test-bypass' }),
      })
    );
    await page.route('**/mcp', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ jsonrpc: '2.0', id: 1, result: { ok: true } }),
      })
    );

    await page.evaluate(async () => {
      await fetch('/api/telemetry', { method: 'GET' });
      await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ping: true }),
      });
      await fetch('/mcp', { method: 'GET' });
      await fetch('/mcp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'ping' }),
      });
    });

    const adminPage = await context.newPage();
    const adminResponses = [];
    adminPage.on('response', (resp) => {
      const pathname = new URL(resp.url()).pathname;
      if (pathname.startsWith('/admin')) {
        adminResponses.push({ pathname, fromServiceWorker: resp.fromServiceWorker() });
      }
    });
    await adminPage.goto('/admin/', { waitUntil: 'domcontentloaded' });
    await adminPage.close();

    expect(trackedBypass.length).toBeGreaterThanOrEqual(4);
    for (const item of trackedBypass) {
      expect(item.fromServiceWorker).toBe(false);
    }
    expect(adminResponses.length).toBeGreaterThanOrEqual(1);
    for (const item of adminResponses) {
      expect(item.fromServiceWorker).toBe(false);
    }

    page.off('response', onResponse);

    // Confirm zero /api, /admin, or /mcp entries exist inside CacheStorage
    const cachedPaths = await page.evaluate(async () => {
      const names = await caches.keys();
      const urls = [];
      for (const name of names) {
        const cache = await caches.open(name);
        const reqs = await cache.keys();
        for (const req of reqs) urls.push(new URL(req.url).pathname);
      }
      return urls;
    });
    expect(
      cachedPaths.some(
        (p) => p.startsWith('/api') || p.startsWith('/admin') || p.startsWith('/mcp')
      )
    ).toBe(false);

    // 3. Warm repeat visit serves static HTML, CSS, JS, and WOFF2 directly from Service Worker
    const warmStatic = [];
    page.on('response', (resp) => {
      const u = new URL(resp.url());
      if (u.origin === 'http://localhost:3000' && !u.pathname.startsWith('/api/')) {
        warmStatic.push({ pathname: u.pathname, fromServiceWorker: resp.fromServiceWorker() });
      }
    });

    await page.reload({ waitUntil: 'load' });
    await expect
      .poll(() => warmStatic.some((r) => r.pathname === '/neuro-spectacle.js'), { timeout: 3000 })
      .toBe(true);

    for (const expectedPath of [
      '/',
      '/assets/core.css',
      '/assets/critical.css',
      '/assets/home.css',
      '/script.js',
      '/command-palette.js',
      '/neuro-spectacle.js',
    ]) {
      const hit = warmStatic.find((r) => r.pathname === expectedPath);
      expect(hit).toBeDefined();
      expect(hit.fromServiceWorker).toBe(true);
    }

    // 4. Offline repeat navigation succeeds directly from Service Worker CacheStorage
    await context.setOffline(true);
    try {
      const offlineRes = await page.reload({ waitUntil: 'domcontentloaded' });
      expect(offlineRes.status()).toBe(200);
      await expect(page.locator('h1.hero-title')).toContainText('Minimize Network Downtime');
    } finally {
      await context.setOffline(false);
    }

    const recordedViolations = await page.evaluate(() => window.__cspViolations || []);
    cspViolations.push(...recordedViolations);

    expect(cspViolations).toEqual([]);
    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test('maintains CLS = 0.000 and full EN/ES accented glyph rendering on /privacy/ and /privacy/es/', async ({
    page,
  }) => {
    const consoleErrors = [];
    const pageErrors = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.addInitScript(() => {
      window.__clsTotal = 0;
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (!entry.hadRecentInput) window.__clsTotal += entry.value;
        }
      }).observe({ type: 'layout-shift', buffered: true });
    });

    for (const route of ['/privacy/', '/privacy/es/']) {
      await page.setViewportSize({ width: 1440, height: 900 });
      const res = await page.goto(route, { waitUntil: 'networkidle' });
      expect(res.status()).toBe(200);
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(250);

      const metrics = await page.evaluate(() => ({
        cls: Number(window.__clsTotal.toFixed(3)),
        fontsLoaded: document.fonts.status,
      }));
      expect(metrics.fontsLoaded).toBe('loaded');
      expect(metrics.cls).toBe(0);
    }

    // Verify Spanish diacritics and punctuation glyphs are mapped in all 3 loaded font families
    const glyphCheck = await page.evaluate(() => {
      const sample = 'áéíóúÁÉÍÓÚñÑüÜ¿¡ — →';
      return {
        bodyText: document.body.textContent.includes('Política de Privacidad'),
        interLoaded: document.fonts.check('16px "Inter"', sample),
        spaceGroteskLoaded: document.fonts.check('700 24px "Space Grotesk"', sample),
        jetbrainsLoaded: document.fonts.check('14px "JetBrains Mono"', sample),
      };
    });

    expect(glyphCheck.bodyText).toBe(true);
    expect(glyphCheck.interLoaded).toBe(true);
    expect(glyphCheck.spaceGroteskLoaded).toBe(true);
    expect(glyphCheck.jetbrainsLoaded).toBe(true);
    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });
});
