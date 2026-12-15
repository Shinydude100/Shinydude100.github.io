const fs = require('fs');
const path = require('path');

describe('Support Booking Time Zone Conversion & Canonical America/Chicago Submission', () => {
  const supportHtml = fs.readFileSync(path.join(__dirname, '..', 'support/index.html'), 'utf8');
  let origResolvedOptions;
  let origFetch;
  let origMatchMedia;

  beforeEach(() => {
    jest.useFakeTimers({
      doNotFake: ['setTimeout', 'clearTimeout', 'setImmediate', 'nextTick', 'queueMicrotask']
    });
    jest.setSystemTime(new Date('2026-12-09T12:00:00Z'));
    document.documentElement.innerHTML = supportHtml;
    origResolvedOptions = Intl.DateTimeFormat.prototype.resolvedOptions;
    origFetch = global.fetch;
    origMatchMedia = window.matchMedia;
    window.matchMedia = jest.fn().mockImplementation((query) => ({
      matches: false,
      media: query,
      addListener: jest.fn(),
      removeListener: jest.fn(),
      addEventListener: jest.fn(),
      removeEventListener: jest.fn()
    }));
  });

  afterEach(() => {
    Intl.DateTimeFormat.prototype.resolvedOptions = origResolvedOptions;
    global.fetch = origFetch;
    window.matchMedia = origMatchMedia;
    delete global.Temporal;
    localStorage.clear();
    jest.useRealTimers();
    jest.resetModules();
    jest.restoreAllMocks();
  });

  function mockUserTimeZone(tz) {
    Intl.DateTimeFormat.prototype.resolvedOptions = function () {
      return { ...origResolvedOptions.call(this), timeZone: tz };
    };
  }

  it('keeps #tz-toggle hidden when visitor is already in America/Chicago', () => {
    mockUserTimeZone('America/Chicago');
    jest.isolateModules(() => {
      require('../support/support.js');
    });

    const tzToggle = document.getElementById('tz-toggle');
    const tzIndicator = document.getElementById('tz-indicator');
    expect(tzToggle.hidden).toBe(true);
    expect(tzIndicator.textContent).toContain('Irving, TX (CT)');
  });

  it('shows Your Time / Irving (CT) toggle for remote visitors, converts slots with +1d rollover, and preserves canonical America/Chicago slot value', async () => {
    mockUserTimeZone('Europe/London');

    global.fetch = jest.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ available: true, slots: ['10:00', '18:00', '19:00'] })
      })
    );

    jest.isolateModules(() => {
      require('../support/support.js');
    });

    const tzToggle = document.getElementById('tz-toggle');
    const tzIndicator = document.getElementById('tz-indicator');
    expect(tzToggle.hidden).toBe(false);
    expect(tzIndicator.textContent).toContain('Europe/London');

    // Trigger availability load for a winter CST date (America/Chicago = UTC-6, Europe/London = UTC+0)
    const dateInput = document.getElementById('appointment_date');
    dateInput.value = '2026-12-10';
    dateInput.dispatchEvent(new Event('change'));

    // Wait for async fetch + DOM render
    await new Promise((r) => setTimeout(r, 20));

    const buttons = Array.from(document.querySelectorAll('#slots-wrapper .slot-btn'));
    expect(buttons).toHaveLength(3);

    // 10:00 CST -> 4:00 PM GMT (same day)
    expect(buttons[0].dataset.slot).toBe('10:00');
    expect(buttons[0].textContent).toContain('4:00 PM');
    expect(buttons[0].querySelector('.slot-day-badge')).toBeNull();

    // 18:00 CST -> 12:00 AM GMT (+1d)
    expect(buttons[1].dataset.slot).toBe('18:00');
    expect(buttons[1].textContent).toContain('12:00 AM');
    expect(buttons[1].querySelector('.slot-day-badge').textContent).toBe('+1d');

    // 19:00 CST -> 1:00 AM GMT (+1d)
    expect(buttons[2].dataset.slot).toBe('19:00');
    expect(buttons[2].textContent).toContain('1:00 AM');
    expect(buttons[2].querySelector('.slot-day-badge').textContent).toBe('+1d');

    // Select 18:00 slot -> hidden canonical input must stay "18:00"
    buttons[1].click();
    expect(document.getElementById('selected_time').value).toBe('18:00');
    const summaryWindow = document.getElementById('summary-window').textContent;
    expect(summaryWindow).toContain('12:00 AM');
    expect(summaryWindow).toContain('(+1d)');
    expect(summaryWindow).toContain('6:00 PM');
    expect(summaryWindow).toContain('Irving');

    // Toggle to Irving (CT) mode -> buttons switch to CT, selected slot remains active and canonical
    const hostBtn = document.querySelector('.tz-btn[data-tz-mode="host"]');
    hostBtn.click();
    expect(hostBtn.getAttribute('aria-pressed')).toBe('true');

    const hostButtons = Array.from(document.querySelectorAll('#slots-wrapper .slot-btn'));
    expect(hostButtons[0].textContent).toContain('10:00 AM');
    expect(hostButtons[1].textContent).toContain('6:00 PM');
    expect(hostButtons[1].classList.contains('active')).toBe(true);
    expect(hostButtons[1].querySelector('.slot-day-badge')).toBeNull();
    expect(document.getElementById('selected_time').value).toBe('18:00');
  });

  it('uses native Temporal.ZonedDateTime.from + withTimeZone when available', async () => {
    mockUserTimeZone('Asia/Tokyo');

    const withTimeZoneMock = jest.fn(() => ({
      year: 2026,
      month: 12,
      day: 11,
      epochMilliseconds: Date.UTC(2026, 11, 11, 0, 0),
      toLocaleString: jest.fn(() => '9:00 AM')
    }));
    const fromMock = jest.fn(() => ({ withTimeZone: withTimeZoneMock }));
    global.Temporal = {
      ZonedDateTime: { from: fromMock }
    };

    global.fetch = jest.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ available: true, slots: ['18:00'] })
      })
    );

    jest.isolateModules(() => {
      require('../support/support.js');
    });

    const dateInput = document.getElementById('appointment_date');
    dateInput.value = '2026-12-10';
    dateInput.dispatchEvent(new Event('change'));
    await new Promise((r) => setTimeout(r, 20));

    expect(fromMock).toHaveBeenCalledWith('2026-12-10T18:00[America/Chicago]', {
      disambiguation: 'compatible'
    });
    expect(withTimeZoneMock).toHaveBeenCalledWith('Asia/Tokyo');

    const btn = document.querySelector('#slots-wrapper .slot-btn');
    expect(btn.dataset.slot).toBe('18:00');
    expect(btn.textContent).toContain('9:00 AM');
    expect(btn.querySelector('.slot-day-badge').textContent).toBe('+1d');
  });

  it('sets #appointment_date min to Irving (America/Chicago) calendar date rather than premature UTC midnight rollover', () => {
    // 2026-12-10T01:30:00Z is still 2026-12-09 7:30 PM CST in Irving, TX
    jest.setSystemTime(new Date('2026-12-10T01:30:00Z'));
    mockUserTimeZone('America/Chicago');

    jest.isolateModules(() => {
      require('../support/support.js');
    });

    const dateInput = document.getElementById('appointment_date');
    expect(dateInput.min).toBe('2026-12-09');
  });
});
