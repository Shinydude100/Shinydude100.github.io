const { test, expect } = require('@playwright/test');

test.describe('/support/ SEO, Zero-JS GEO FAQ & Responsive Viewport Verification', () => {
  test('renders updated metadata, zero-JS FAQ accordion toggle, and zero CSP/console errors across 375/768/1280/1440px', async ({ page }) => {
    const consoleErrors = [];
    const pageErrors = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.goto('/support/', { waitUntil: 'networkidle' });

    await expect(page).toHaveTitle('IT Support & Laptop Repair Irving TX | From $69 · Same-Day');
    await expect(page.locator('main h1')).toHaveText(
      'Fast On-Site IT Support, Laptop & Computer Repair in Irving, TX.'
    );

    // Interactive zero-JS <details> FAQ toggle
    const firstDetails = page.locator('#faq details.faq-item').first();
    const firstSummary = firstDetails.locator('summary');
    await expect(firstDetails).not.toHaveAttribute('open', '');
    await firstSummary.click();
    await expect(firstDetails).toHaveAttribute('open', '');
    await expect(firstDetails.locator('a[href="#book"]')).toBeVisible();
    await firstSummary.click();
    await expect(firstDetails).not.toHaveAttribute('open', '');

    // Verify zero horizontal overflow across all required viewports
    const viewports = [
      { width: 375, height: 812 },
      { width: 768, height: 1024 },
      { width: 1280, height: 800 },
      { width: 1440, height: 900 }
    ];

    for (const vp of viewports) {
      await page.setViewportSize(vp);
      const overflow = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth
      }));
      expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.innerWidth);
    }

    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });
});
