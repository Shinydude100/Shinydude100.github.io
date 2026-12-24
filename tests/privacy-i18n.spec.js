const { test, expect } = require('@playwright/test');

test.describe('/privacy/ and /privacy/es/ i18n, Switcher, CSP & Responsive Verification', () => {
  test('renders both locales with zero CSP/console errors, working EN/ES switcher, and zero horizontal overflow', async ({ page }) => {
    const consoleErrors = [];
    const pageErrors = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    const viewports = [
      { width: 375, height: 812 },
      { width: 768, height: 1024 },
      { width: 1280, height: 800 },
      { width: 1440, height: 900 }
    ];

    const enRes = await page.goto('/privacy/', { waitUntil: 'networkidle' });
    expect(enRes.status()).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('main h1')).toHaveText('Privacy Policy');

    // Switch EN -> ES via header language switcher
    await Promise.all([
      page.waitForURL('**/privacy/es/'),
      page.locator('.lang-toggle a[href="/privacy/es/"]').click()
    ]);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('html')).toHaveAttribute('lang', 'es');
    await expect(page.locator('main h1')).toHaveText('Política de Privacidad');

    // Allow cross-document @view-transition animations to settle before clicking again
    await page.evaluate(() =>
      Promise.allSettled(document.getAnimations({ subtree: true }).map((a) => a.finished))
    );

    // Switch ES -> EN via header language switcher
    await Promise.all([
      page.waitForURL('**/privacy/'),
      page.locator('.lang-toggle a[href="/privacy/"]').click()
    ]);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');

    // Verify /privacy/es/ overflow across all viewports and internal link resolution cleanly
    const esRes = await page.goto('/privacy/es/', { waitUntil: 'networkidle' });
    expect(esRes.status()).toBe(200);

    for (const vp of viewports) {
      await page.setViewportSize(vp);
      const overflow = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth
      }));
      expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.innerWidth);
    }

    // Verify all internal relative links resolve cleanly without 404
    const internalPaths = await page.evaluate(() => {
      const anchors = Array.from(document.querySelectorAll('a[href]'));
      return Array.from(
        new Set(
          anchors
            .map((a) => a.getAttribute('href'))
            .filter((href) => href && href.startsWith('/') && !href.startsWith('//'))
        )
      );
    });
    for (const pathName of internalPaths) {
      const resp = await page.request.get(pathName);
      expect(resp.status()).toBeLessThan(400);
    }

    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });
});
