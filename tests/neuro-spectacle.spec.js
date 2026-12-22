const { test, expect } = require('@playwright/test');

test.describe('Silicon, Light-Transport & 9-Magnitude Scale Spectacle E2E', () => {
  test('renders curved HDR light-transport canvas, 9-orders-of-magnitude scrubber, and graphical SVG fluoroscope X-Ray with zero CSP/overflow errors', async ({ page }) => {
    const consoleErrors = [];
    const pageErrors = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error' && !msg.text().includes('speculation rules')) {
        consoleErrors.push(msg.text());
      }
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.route('https://api.github.com/**', (route) =>
      route.fulfill({ status: 200, contentType: 'application/json', body: '[]' })
    );
    await page.route('/api/telemetry', (route) =>
      route.fulfill({ status: 200, contentType: 'application/json', body: '{"colo":"DFW"}' })
    );

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/index.html', { waitUntil: 'domcontentloaded' });

    // 1. Hero 4-Tier 170-Endpoint 24/7 Fleet Light-Transport & EOL Tablet Swap
    await expect(page.locator('#neuro-synapse-canvas')).toBeVisible();
    await page.locator('#neuro-fault-btn').click();
    await expect(page.locator('#neuro-readout')).toContainText('SWAPPED TO 24/7 COMMERCIAL DISPLAY');

    // 2. Interactive "Ten Orders of Magnitude" Zoom Scrubber (#scale-instrument)
    const scrubber = page.locator('#scale-scrubber');
    await scrubber.scrollIntoViewIfNeeded();
    await expect(scrubber).toBeVisible();
    await expect(page.locator('#scale-stage-title')).toContainText('MIPS R4000');

    await page.locator('.scale-detent-btn[data-scale-stop="777"]').click();
    await expect(page.locator('#scale-stage-title')).toContainText('24-Hour Stress-Tested');
    await expect(scrubber).toHaveAttribute('aria-valuetext', /16\.\d ms|17\.\d ms/);

    await page.locator('.scale-detent-btn[data-scale-stop="1000"]').click();
    await expect(page.locator('#scale-stage-title')).toContainText('24/7 Commercial Display');
    await expect(scrubber).toHaveAttribute('aria-valuetext', /60\.0 s/);

    // 3. Graphical SVG Fluoroscope X-Ray Lens (5 SVG schematics, zero text-box lists, unobstructed Inspect buttons)
    await expect(page.locator('.card-xray-layer > svg.xray-svg-schematic')).toHaveCount(5);
    const xrayBtn = page.locator('#neuro-xray-toggle');
    await xrayBtn.scrollIntoViewIfNeeded();
    await xrayBtn.click();
    await expect(page.locator('body')).toHaveAttribute('data-xray-mode', 'full');

    const inspectNode01 = page.locator('[data-node-id="node-01"] [data-inspect-node="node-01"]');
    await inspectNode01.scrollIntoViewIfNeeded();
    await inspectNode01.click();
    await expect(page.locator('#node-inspector-dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#node-inspector-dialog')).toBeHidden();

    // 4. Desktop form input alignment: Full Name and Work Email share exact horizontal baseline
    const nameBox = await page.locator('#contact-name').boundingBox();
    const emailBox = await page.locator('#contact-email').boundingBox();
    expect(Math.abs(nameBox.y - emailBox.y)).toBeLessThanOrEqual(2);

    // 5. Zero horizontal overflow & zero .tool-title text clipping across 1440px, 1280px, 768px, and 375px
    for (const [w, h] of [
      [1440, 900],
      [1280, 800],
      [768, 1024],
      [375, 812]
    ]) {
      await page.setViewportSize({ width: w, height: h });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      );
      expect(overflow).toBe(false);
    }

    // Verify win_maintenance_routine.ps1 fits cleanly inside .tool-monolith at 375px mobile width
    await page.locator('#tools .tool-title').scrollIntoViewIfNeeded();
    const monolithBox = await page.locator('#tools .tool-monolith').boundingBox();
    const titleBox = await page.locator('#tools .tool-title').boundingBox();
    expect(titleBox.x + titleBox.width).toBeLessThanOrEqual(monolithBox.x + monolithBox.width);

    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });
});
