/**
 * @jest-environment jsdom
 * @jest-environment-options {"url": "https://daca.me/support/?utm_source=secret#top", "referrer": "https://chatgpt.com/c/private-thread-id?q=irving"}
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const COMMAND_PALETTE_CODE = fs.readFileSync(path.join(ROOT, 'command-palette.js'), 'utf8');

describe('Zero-Cookie Privacy-First Client Beacon (command-palette.js)', () => {
  let beaconCalls;

  beforeEach(() => {
    beaconCalls = [];
    document.body.replaceChildren();
    Object.defineProperty(navigator, 'onLine', {
      configurable: true,
      value: true,
    });
    Object.defineProperty(navigator, 'sendBeacon', {
      configurable: true,
      writable: true,
      value: jest.fn((url, data) => {
        beaconCalls.push({ url, payload: JSON.parse(data) });
        return true;
      }),
    });
  });

  test('fires pageview on HTTPS with stripped pathname, parsed referrer hostname, and zero PII/IDs/cookies', () => {
    window.eval(COMMAND_PALETTE_CODE);

    expect(beaconCalls).toHaveLength(1);
    expect(beaconCalls[0].url).toBe('/api/beacon');
    expect(Object.keys(beaconCalls[0].payload).sort()).toEqual(['event', 'page', 'ref']);
    expect(beaconCalls[0].payload).toEqual({
      page: '/support/',
      event: 'pageview',
      ref: 'chatgpt.com',
    });
    expect(document.cookie).toBe('');
  });

  test('emits book_click, call_click, and email_click on matching CTA clicks while ignoring general navigation', () => {
    const bookLink = document.createElement('a');
    bookLink.href = '/support/#book';
    bookLink.textContent = 'Book Online';

    const serviceCardBtn = document.createElement('a');
    serviceCardBtn.href = '#book';
    serviceCardBtn.setAttribute('data-select-service', 'Computer Repair & Diagnostic');
    serviceCardBtn.textContent = 'Book Fix';

    const callLink = document.createElement('a');
    callLink.href = 'tel:9724457413';
    callLink.textContent = 'Call';

    const smsLink = document.createElement('a');
    smsLink.href = 'sms:9724457413';
    smsLink.textContent = 'SMS';

    const emailLink = document.createElement('a');
    emailLink.href = 'mailto:hugo.luna.sec@gmail.com';
    emailLink.textContent = 'Email';

    const plainNav = document.createElement('a');
    plainNav.href = '/DaedalusX64/';
    plainNav.textContent = 'DaedalusX64';

    document.body.append(bookLink, serviceCardBtn, callLink, smsLink, emailLink, plainNav);

    window.eval(COMMAND_PALETTE_CODE);
    beaconCalls.length = 0;

    bookLink.addEventListener('click', (e) => e.preventDefault());
    serviceCardBtn.addEventListener('click', (e) => e.preventDefault());
    callLink.addEventListener('click', (e) => e.preventDefault());
    smsLink.addEventListener('click', (e) => e.preventDefault());
    emailLink.addEventListener('click', (e) => e.preventDefault());
    plainNav.addEventListener('click', (e) => e.preventDefault());

    bookLink.click();
    serviceCardBtn.click();
    callLink.click();
    smsLink.click();
    emailLink.click();
    plainNav.click();

    expect(beaconCalls.map((c) => c.payload.event)).toEqual([
      'book_click',
      'book_click',
      'call_click',
      'call_click',
      'email_click',
    ]);
  });

  test('skips sendBeacon when offline (navigator.onLine === false) and preserves PR #145-#150 asset invariants', () => {
    Object.defineProperty(navigator, 'onLine', {
      configurable: true,
      value: false,
    });

    window.eval(COMMAND_PALETTE_CODE);
    expect(beaconCalls).toHaveLength(0);

    // Confirm PR #145-#150 payload & critical asset budgets remain intact
    expect(Buffer.byteLength(COMMAND_PALETTE_CODE, 'utf8')).toBeLessThan(26000);
    expect(COMMAND_PALETTE_CODE).not.toContain('localStorage');
    expect(COMMAND_PALETTE_CODE).not.toContain('sessionStorage');
    expect(COMMAND_PALETTE_CODE).not.toContain('document.cookie');
    expect(COMMAND_PALETTE_CODE).not.toContain('randomUUID');
  });
});
