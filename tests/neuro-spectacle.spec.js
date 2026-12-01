const { test, expect } = require('@playwright/test');

test.describe('Neuroscience UI Spectacle E2E (Canvas, Foveal X-Ray, Scroll Spine & Tactile Audio)', () => {
  test('renders live spiking topology canvas, executes self-healing fault injection, toggles X-Ray & Audio, and preserves zero CSP/overflow errors across viewports', async ({ page }) => {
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

    // 1. Verify Spiking Neural Canvas & Synaptic Control Bar render cleanly
    const canvas = page.locator('#neuro-synapse-canvas');
    await expect(canvas).toBeVisible();
    await expect(page.locator('#synaptic-rail')).toBeVisible();

    // 2. Inject Network Fault -> verify instant self-healing reroute readout
    await page.locator('#neuro-fault-btn').click();
    await expect(page.locator('#neuro-readout')).toContainText('SYNAPTIC REROUTE IN 14ms');

    // 3. Verify WCAG 2.2.2 Pause/Resume button works without aria-pressed attribute collision
    const pauseBtn = page.locator('#neuro-pause-btn');
    await expect(pauseBtn).not.toHaveAttribute('aria-pressed');
    await pauseBtn.click();
    await expect(pauseBtn).toContainText('Resume Mesh');
    await pauseBtn.click();
    await expect(pauseBtn).toContainText('Pause Mesh');

    // 4. Verify Foveal X-Ray Blueprint Lens mounts on all 5 inspectable cards & Full mode keeps Inspect buttons clickable
    await expect(page.locator('.card-xray-layer')).toHaveCount(5);
    const xrayBtn = page.locator('#neuro-xray-toggle');
    await xrayBtn.click();
    await expect(xrayBtn).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('body')).toHaveAttribute('data-xray-mode', 'full');

    // Ensure Inspect button inside NODE-01 remains clickable while Full X-Ray mode is active
    const inspectNode01 = page.locator('[data-node-id="node-01"] [data-inspect-node="node-01"]');
    await inspectNode01.scrollIntoViewIfNeeded();
    await inspectNode01.click();
    await expect(page.locator('#node-inspector-dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#node-inspector-dialog')).toBeHidden();

    await xrayBtn.click();
    await expect(xrayBtn).toHaveAttribute('aria-pressed', 'false');

    // 5. Verify Tactile Audio opt-in toggle updates aria-pressed cleanly
    const audioBtn = page.locator('#neuro-audio-toggle');
    await expect(audioBtn).toHaveAttribute('aria-pressed', 'false');
    await audioBtn.click();
    await expect(audioBtn).toHaveAttribute('aria-pressed', 'true');

    // 6. Verify zero horizontal overflow across 1440px, 1280px, 768px, and 375px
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

    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });
});
