const { test, expect } = require('@playwright/test');

const GBP_REVIEW_URL =
  'https://search.google.com/local/writereview?placeid=ChIJ1ceeQYJlWyARoo9PS0Bn71w';

test.describe('Admin CRM (/admin/) — 1-Click GBP Review Request & Strict CSP Verification', () => {
  test('renders PENDING holds and COMPLETED 1-click Copy / Send Google Review Request controls with zero CSP or overflow errors', async ({
    context,
    page
  }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);

    const consoleErrors = [];
    const pageErrors = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.route('/api/admin/appointments', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          totalRevenue: 325,
          targetGoal: 4000,
          appointments: [
            {
              ticket_number: 'APT-881020',
              client_name: 'Sofia Navarro',
              client_phone: '(972) 555-0144',
              service_type: 'Laptop Repair (Screens, Batteries, Thermal & BSOD)',
              device_model: 'Dell XPS 15',
              issue_description: 'Replaced swollen battery and cleaned fans',
              appointment_date: '2026-12-20',
              appointment_time: '13:30',
              status: 'COMPLETED',
              paid_amount: 99
            },
            {
              ticket_number: 'APT-881021',
              client_name: 'Marcus Reed',
              client_phone: '(214) 555-0192',
              service_type: 'Computer Network & Wi-Fi 6/6E Mesh Setup & Repair',
              device_model: 'MCP Hold (EN) [PRIORITY]',
              issue_description: 'Office mesh dead zones',
              appointment_date: '2026-12-22',
              appointment_time: '18:30',
              status: 'PENDING',
              paid_amount: 0
            }
          ]
        })
      })
    );

    await page.goto('/admin/', { waitUntil: 'networkidle' });

    await expect(page.locator('#stat-total')).toHaveText('2');
    await expect(page.locator('#stat-scheduled')).toHaveText('1');
    await expect(page.locator('#stat-completed')).toHaveText('1');

    // Completed card exposes 1-click Copy Google Review Request + Send Review SMS
    const completedCard = page.locator('#card-APT-881020');
    const copyBtn = completedCard.locator('.review-copy-btn');
    await expect(copyBtn).toBeVisible();
    await copyBtn.click();

    await expect(copyBtn).toHaveAttribute('data-copied', '');
    await expect(page.locator('#admin-status-banner')).toContainText(
      'Google Review request copied to clipboard'
    );

    const clipboardText = await page.evaluate(() => navigator.clipboard.readText());
    expect(clipboardText).toContain('Hi Sofia');
    expect(clipboardText).toContain(GBP_REVIEW_URL);

    const smsLink = completedCard.locator('.review-sms-link');
    await expect(smsLink).toHaveAttribute('href', /ChIJ1ceeQYJlWyARoo9PS0Bn71w/);

    // Filter by PENDING MCP holds
    await page.click('.filter-pill[data-status-filter="PENDING"]');
    await expect(page.locator('#card-APT-881021')).toBeVisible();
    await expect(page.locator('#card-APT-881020')).toHaveCount(0);
    await expect(page.locator('#card-APT-881021 .status-badge--pending')).toHaveText('MCP HOLD');

    // Reset filter and check zero horizontal overflow across 375, 768, 1280, and 1440px
    await page.click('.filter-pill[data-status-filter="ALL"]');
    for (const [w, h] of [
      [1440, 900],
      [1280, 800],
      [768, 1024],
      [375, 812]
    ]) {
      await page.setViewportSize({ width: w, height: h });
      const hasOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      );
      expect(hasOverflow).toBe(false);
    }

    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });
});
