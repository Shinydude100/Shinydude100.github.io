const { test, expect } = require('@playwright/test');

test.describe('Kindle Paperwhite 11th Gen (1236x1648, 1x DPR) E-Ink Mode', () => {
  test('renders crisp high-contrast Swiss spec sheet at 1236x1648 with ?eink=1, zero overflow, hidden honeypot/errors, and no blank canvas gap', async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: { width: 1236, height: 1648 },
      deviceScaleFactor: 1,
    });
    const page = await context.newPage();

    const consoleErrors = [];
    const pageErrors = [];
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

    await page.route('**/api/**', (route) =>
      route.fulfill({ status: 200, contentType: 'application/json', body: '{"colo":"DFW"}' })
    );
    await page.route('**/mcp**', (route) =>
      route.fulfill({ status: 200, contentType: 'application/json', body: '{}' })
    );

    const res = await page.goto('/?eink=1', { waitUntil: 'load' });
    expect(res.status()).toBe(200);

    // Wait until /assets/eink.css stylesheet has finished loading and parsing
    await expect
      .poll(
        () =>
          page.evaluate(() =>
            Array.from(document.styleSheets).some(
              (s) => s.href && s.href.endsWith('/assets/eink.css') && s.cssRules.length > 0
            )
          ),
        { timeout: 5000 }
      )
      .toBe(true);

    // 1. Zero horizontal overflow across document and PowerShell <pre><code> snippet
    const layoutMetrics = await page.evaluate(() => {
      const pre = document.querySelector('#ps1-cmd-code')?.closest('pre');
      const preStyle = pre ? getComputedStyle(pre) : null;
      const frame = document.querySelector('.scale-canvas-frame');
      const frameRect = frame ? frame.getBoundingClientRect() : null;
      return {
        docOverflow: document.documentElement.scrollWidth - window.innerWidth,
        preOverflow: pre ? pre.scrollWidth - pre.clientWidth : 0,
        preWhiteSpace: preStyle ? preStyle.whiteSpace : '',
        preOverflowWrap: preStyle ? preStyle.overflowWrap : '',
        scaleFrameHeight: frameRect ? frameRect.height : 999,
      };
    });

    expect(layoutMetrics.docOverflow).toBeLessThanOrEqual(0);
    expect(layoutMetrics.preOverflow).toBeLessThanOrEqual(0);
    expect(layoutMetrics.preWhiteSpace).toBe('pre-wrap');
    expect(layoutMetrics.preOverflowWrap).toBe('anywhere');

    // 2. No giant blank canvas gap above "3.0 ns // 333 MHz ALLEGREX"
    await expect(page.locator('#neuro-synapse-canvas')).toBeHidden();
    await expect(page.locator('#scale-zoom-canvas')).toBeHidden();
    expect(layoutMetrics.scaleFrameHeight).toBeLessThan(80);

    // 3. Hidden Website honeypot, hidden upfront validation errors, hidden missing-glyph emoji spans, and clipped skip-link
    await expect(page.locator('#contact-website')).toBeHidden();
    await expect(page.locator('label[for="contact-website"]')).toBeHidden();
    const errorMsgs = page.locator('#contact-form .error-msg');
    const errCount = await errorMsgs.count();
    expect(errCount).toBeGreaterThanOrEqual(5);
    for (let i = 0; i < errCount; i++) {
      await expect(errorMsgs.nth(i)).toBeHidden();
    }
    await expect(page.locator('#neuro-xray-toggle > span[aria-hidden="true"]').first()).toBeHidden();
    await expect(page.locator('#neuro-audio-toggle > span[aria-hidden="true"]').first()).toBeHidden();
    await expect(page.locator('#neuro-xray-state')).toBeVisible();
    await expect(page.locator('#neuro-audio-state')).toBeVisible();

    // 4. Crisp 21:1 monochrome #ffffff / #000000 contrast and 1px solid #000 borders
    const styles = await page.evaluate(() => {
      const body = getComputedStyle(document.body);
      const h1 = getComputedStyle(document.querySelector('.hero-title'));
      const card = getComputedStyle(document.querySelector('.interactive-card'));
      const btn = getComputedStyle(document.querySelector('.btn-primitive.primary'));
      const td = getComputedStyle(document.querySelector('.swiss-spec-table td'));
      return {
        bodyBg: body.backgroundColor,
        bodyColor: body.color,
        h1Color: h1.color,
        cardBg: card.backgroundColor,
        cardBorder: `${card.borderTopWidth} ${card.borderTopStyle} ${card.borderTopColor}`,
        btnBg: btn.backgroundColor,
        btnColor: btn.color,
        btnBorder: `${btn.borderTopWidth} ${btn.borderTopStyle} ${btn.borderTopColor}`,
        tdColor: td.color,
        tdBorder: `${td.borderTopWidth} ${td.borderTopStyle} ${td.borderTopColor}`,
      };
    });

    expect(styles.bodyBg).toBe('rgb(255, 255, 255)');
    expect(styles.bodyColor).toBe('rgb(0, 0, 0)');
    expect(styles.h1Color).toBe('rgb(0, 0, 0)');
    expect(styles.cardBg).toBe('rgb(255, 255, 255)');
    expect(styles.cardBorder).toBe('1px solid rgb(0, 0, 0)');
    expect(styles.btnBg).toBe('rgb(255, 255, 255)');
    expect(styles.btnColor).toBe('rgb(0, 0, 0)');
    expect(styles.btnBorder).toBe('1px solid rgb(0, 0, 0)');
    expect(styles.tdColor).toBe('rgb(0, 0, 0)');
    expect(styles.tdBorder).toBe('1px solid rgb(0, 0, 0)');

    // 5. Simulate older Kindle engine ignoring all @layer stylesheets (disabling core/critical/home CSS)
    const legacyEngineMetrics = await page.evaluate(() => {
      for (const sheet of Array.from(document.styleSheets)) {
        if (sheet.href && !sheet.href.endsWith('/assets/eink.css')) {
          sheet.disabled = true;
        }
      }
      const pre = document.querySelector('#ps1-cmd-code')?.closest('pre');
      const frame = document.querySelector('.scale-canvas-frame');
      const honeypot = document.getElementById('contact-website');
      const firstErr = document.querySelector('#contact-form .error-msg');
      return {
        docOverflow: document.documentElement.scrollWidth - window.innerWidth,
        preOverflow: pre ? pre.scrollWidth - pre.clientWidth : 0,
        scaleFrameHeight: frame ? frame.getBoundingClientRect().height : 999,
        honeypotDisplay: honeypot ? getComputedStyle(honeypot.parentElement).display : '',
        firstErrDisplay: firstErr ? getComputedStyle(firstErr).display : '',
      };
    });

    expect(legacyEngineMetrics.docOverflow).toBeLessThanOrEqual(0);
    expect(legacyEngineMetrics.preOverflow).toBeLessThanOrEqual(0);
    expect(legacyEngineMetrics.scaleFrameHeight).toBeLessThan(80);
    expect(legacyEngineMetrics.honeypotDisplay).toBe('none');
    expect(legacyEngineMetrics.firstErrDisplay).toBe('none');

    const cspViolations = await page.evaluate(() => window.__cspViolations || []);
    expect(cspViolations).toEqual([]);
    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);

    await context.close();
  });

  test('does not request or attach /assets/eink.css for normal desktop visitors', async ({ page }) => {
    const requestedUrls = [];
    page.on('request', (req) => requestedUrls.push(req.url()));

    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/', { waitUntil: 'load' });

    expect(requestedUrls.some((u) => u.includes('eink.css'))).toBe(false);
    await expect(page.locator('link[href*="eink.css"]')).toHaveCount(0);
  });
});
