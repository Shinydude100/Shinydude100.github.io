const { test, expect } = require('@playwright/test');

test.describe('/support/ and /support/es/ Trust Packaging, Zero-CLS, EN/ES Toggle & Responsive Verification', () => {
  test('maintains CLS = 0.000, zero horizontal overflow, and zero console/CSP errors at 1440x900 and 390x844 on both routes', async ({
    page
  }) => {
    const consoleErrors = [];
    const pageErrors = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.addInitScript(() => {
      window.__clsTotal = 0;
      window.__cspViolations = [];
      document.addEventListener('securitypolicyviolation', (e) => {
        window.__cspViolations.push(`${e.violatedDirective}: ${e.blockedURI}`);
      });
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (!entry.hadRecentInput) window.__clsTotal += entry.value;
        }
      }).observe({ type: 'layout-shift', buffered: true });
    });

    const viewports = [
      { width: 1440, height: 900 },
      { width: 390, height: 844 }
    ];

    for (const route of ['/support/', '/support/es/']) {
      for (const vp of viewports) {
        await page.setViewportSize(vp);
        const res = await page.goto(route, { waitUntil: 'networkidle' });
        expect(res.status()).toBe(200);
        await page.evaluate(() => document.fonts.ready);
        await page.waitForTimeout(200);

        await expect(page.locator('#no-lock-in')).toBeVisible();
        await expect(page.locator('#who-i-help .audience-card')).toHaveCount(3);
        await expect(page.locator('#reviews .review-card')).toHaveCount(5);

        const metrics = await page.evaluate(() => ({
          cls: Number(window.__clsTotal.toFixed(3)),
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
          cspViolations: window.__cspViolations
        }));

        expect(metrics.cls).toBe(0);
        expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.innerWidth);
        expect(metrics.cspViolations).toEqual([]);
      }
    }

    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test('toggles EN <-> ES cleanly, rewrites /privacy/ <-> /privacy/es/ links dynamically, and pre-selects service from Who I Help cards', async ({
    page
  }) => {
    const consoleErrors = [];
    const pageErrors = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/support/', { waitUntil: 'networkidle' });

    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('#promise-heading')).toContainText('No Monthly IT Contracts');
    await expect(page.locator('#booking-form a[href*="/privacy/"]')).toHaveAttribute(
      'href',
      'https://daca.me/privacy/'
    );

    // Toggle EN -> ES
    await page.locator('.lang-btn[data-lang="es"]').click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'es');
    await expect(page.locator('#promise-heading')).toContainText('Sin Contratos Mensuales');
    await expect(page.locator('#reviews .review-meta').first()).toContainText('Traducida del inglés');
    await expect(page.locator('#booking-form a[href*="/privacy/"]')).toHaveAttribute(
      'href',
      'https://daca.me/privacy/es/'
    );

    // Toggle ES -> EN
    await page.locator('.lang-btn[data-lang="en"]').click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('#promise-heading')).toContainText('No Monthly IT Contracts');
    await expect(page.locator('#booking-form a[href*="/privacy/"]')).toHaveAttribute(
      'href',
      'https://daca.me/privacy/'
    );

    // Clicking a "Who I Help" card CTA pre-selects the target booking service
    await page.locator('#who-i-help .audience-card').nth(2).locator('a[data-select-service]').click();
    await expect(page.locator('#service_type')).toHaveValue('Wi-Fi & Mesh Network Setup');

    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });
});
