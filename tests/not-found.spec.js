const { test, expect } = require('@playwright/test');

test.describe('Branded 404 Page (/404.html)', () => {
  test('renders obsidian/gold/cyan styling, noindex, safe route links, and zero CSP/overflow errors', async ({ page }) => {
    const consoleErrors = [];
    const pageErrors = [];
    const failedAssets = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));
    page.on('response', (res) => {
      if (res.status() >= 400 && !res.url().endsWith('/404.html')) {
        failedAssets.push(`${res.status()} ${res.url()}`);
      }
    });

    await page.goto('/404.html', { waitUntil: 'networkidle' });

    await expect(page.locator('head meta[name="robots"]')).toHaveAttribute('content', /noindex/i);
    await expect(page.locator('main h1')).toHaveText('This page does not exist.');

    const bodyBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(bodyBg).toBe('rgb(8, 12, 18)');

    const primaryCtaBg = await page.locator('.nf-actions .nf-cta').evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(primaryCtaBg).toBe('rgb(253, 224, 71)');

    const routeHrefs = await page.locator('nav.nf-routes a').evaluateAll((els) => els.map((a) => a.getAttribute('href')));
    expect(routeHrefs).toEqual(['/', '/support/', '/support/es/', '/DaedalusX64/']);
    expect(await page.locator('a[href*="/admin"]').count()).toBe(0);

    for (const vp of [
      { width: 375, height: 812 },
      { width: 768, height: 1024 },
      { width: 1280, height: 800 },
      { width: 1440, height: 900 }
    ]) {
      await page.setViewportSize(vp);
      const overflow = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth
      }));
      expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.innerWidth);
    }

    expect(failedAssets).toEqual([]);
    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });
});
