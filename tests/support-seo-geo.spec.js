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

    await expect(page).toHaveTitle('IT Support & Laptop Repair Irving TX | From $49 · Same-Day');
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

  test('converts available booking slots to visitor time zone (Europe/London) with +1d badge while submitting canonical America/Chicago slot', async ({ browser }) => {
    const context = await browser.newContext({ timezoneId: 'Europe/London' });
    const page = await context.newPage();
    await page.clock.setFixedTime(new Date('2026-12-09T12:00:00Z'));

    const consoleErrors = [];
    const pageErrors = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.route('/api/availability?*', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ available: true, slots: ['10:00', '18:00'] })
      })
    );

    let capturedPayload = null;
    await page.route('/api/book', async (route) => {
      capturedPayload = JSON.parse(route.request().postData() || '{}');
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ success: true, ticket: 'IRV-TZ-101' })
      });
    });

    await page.goto('/support/#book', { waitUntil: 'networkidle' });

    // Toggle must be visible for non-America/Chicago visitors
    await expect(page.locator('#tz-toggle')).toBeVisible();
    await expect(page.locator('#tz-indicator')).toContainText('Europe/London');

    await page.fill('#appointment_date', '2026-12-10');
    await expect(page.locator('#slots-wrapper .slot-btn')).toHaveCount(2);

    // 10:00 CST -> 4:00 PM GMT, 18:00 CST -> 12:00 AM GMT (+1d)
    const slotBtns = page.locator('#slots-wrapper .slot-btn');
    await expect(slotBtns.nth(0)).toContainText('4:00 PM');
    await expect(slotBtns.nth(1)).toContainText('12:00 AM');
    await expect(slotBtns.nth(1).locator('.slot-day-badge')).toHaveText('+1d');

    // Select 18:00 CST slot and verify dual-timezone summary
    await slotBtns.nth(1).click();
    await expect(page.locator('#summary-window')).toContainText('12:00 AM');
    await expect(page.locator('#summary-window')).toContainText('6:00 PM');

    // Toggle to Irving (CT) and back to Your Time
    await page.click('.tz-btn[data-tz-mode="host"]');
    await expect(slotBtns.nth(1)).toContainText('6:00 PM');
    await expect(slotBtns.nth(1)).toHaveAttribute('aria-pressed', 'true');
    await page.click('.tz-btn[data-tz-mode="local"]');
    await expect(slotBtns.nth(1)).toContainText('12:00 AM');

    // Submit form and confirm canonical America/Chicago slot ("18:00") is sent to /api/book
    await page.fill('#client_name', 'Ada Lovelace');
    await page.fill('#client_phone', '9725550199');
    await page.fill('#issue_description', 'Remote IT architecture 1-on-1');
    await page.click('#submit-btn');

    await expect(page.locator('#booking-success')).toBeVisible();
    expect(capturedPayload).toMatchObject({
      appointment_date: '2026-12-10',
      appointment_time: '18:00'
    });

    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
    await context.close();
  });
});
