const {
  GBP_WRITE_REVIEW_URL,
  buildGoogleReviewMessage,
  copyReviewFromTarget,
  createTicketCard,
  sanitizePhoneHref
} = require('../admin/admin.js');

describe('Admin CRM — 1-Click GBP Review Request & MCP PENDING Hold Support', () => {
  beforeEach(() => {
    document.body.textContent = '';
    const banner = document.createElement('div');
    banner.id = 'admin-status-banner';
    banner.hidden = true;
    document.body.appendChild(banner);
  });

  it('uses the verified Google Business Profile direct write-review Place ID URL', () => {
    expect(GBP_WRITE_REVIEW_URL).toBe(
      'https://search.google.com/local/writereview?placeid=ChIJ1ceeQYJlWyARoo9PS0Bn71w'
    );

    const msg = buildGoogleReviewMessage({
      client_name: 'Carlos Rivera',
      service_type: 'Laptop Repair'
    });
    expect(msg).toContain('Hi Carlos');
    expect(msg).toContain('Irving Computer & Tech Support');
    expect(msg).toContain(GBP_WRITE_REVIEW_URL);
  });

  it('renders 1-click Copy Google Review Request and Send Review SMS controls on COMPLETED tickets only', () => {
    const completedCard = createTicketCard({
      ticket_number: 'APT-204100',
      client_name: 'Maria Gomez',
      client_phone: '(972) 555-0133',
      service_type: 'NVMe SSD Speed Upgrade',
      appointment_date: '2026-12-20',
      appointment_time: '11:30',
      issue_description: 'Cloned healthy 512GB drive to 2TB NVMe SSD',
      status: 'COMPLETED',
      paid_amount: 99
    });
    document.body.appendChild(completedCard);

    const copyBtn = completedCard.querySelector('.review-copy-btn[command="--copy-review"]');
    expect(copyBtn).not.toBeNull();
    const targetId = copyBtn.getAttribute('commandfor');
    const sourceTextarea = completedCard.querySelector(`#${targetId}`);
    expect(sourceTextarea).not.toBeNull();
    expect(sourceTextarea.value).toContain(GBP_WRITE_REVIEW_URL);

    // Live status tip must be outside the button
    const statusTip = copyBtn.nextElementSibling;
    expect(statusTip).not.toBeNull();
    expect(statusTip.getAttribute('role')).toBe('status');

    // SMS link carries encoded GBP review URL
    const smsLink = completedCard.querySelector('.review-sms-link');
    expect(smsLink).not.toBeNull();
    expect(smsLink.getAttribute('href')).toContain('sms:972555-0133?body=');
    expect(decodeURIComponent(smsLink.getAttribute('href'))).toContain(GBP_WRITE_REVIEW_URL);

    // Scheduled / Pending cards must NOT show review prompts prematurely
    const pendingCard = createTicketCard({
      ticket_number: 'APT-204101',
      client_name: 'Elena Martinez',
      client_phone: 'EMAIL:elena@example.com',
      service_type: 'Computer Repair & Diagnostics',
      appointment_date: '2026-12-22',
      appointment_time: '18:30',
      issue_description: 'BSOD loop triage',
      status: 'PENDING',
      paid_amount: 0
    });
    expect(pendingCard.querySelector('.review-copy-btn')).toBeNull();
    expect(pendingCard.querySelector('.status-badge--pending').textContent).toBe('MCP HOLD');
    expect(sanitizePhoneHref('EMAIL:elena@example.com')).toBe('');
  });

  it('copies the Google Review message via Async Clipboard API without disabling the button', async () => {
    const writeTextMock = jest.fn().mockResolvedValue(undefined);
    Object.assign(navigator, {
      clipboard: { writeText: writeTextMock }
    });

    const card = createTicketCard({
      ticket_number: 'APT-309900',
      client_name: 'David Kim',
      client_phone: '214-555-0190',
      service_type: 'Wi-Fi 6E Mesh Setup',
      appointment_date: '2026-12-18',
      appointment_time: '19:15',
      issue_description: '3-node mesh setup',
      status: 'COMPLETED',
      paid_amount: 129
    });
    document.body.appendChild(card);

    const copyBtn = card.querySelector('.review-copy-btn');
    const sourceEl = document.getElementById(copyBtn.getAttribute('commandfor'));
    await copyReviewFromTarget(copyBtn, sourceEl);

    expect(writeTextMock).toHaveBeenCalledTimes(1);
    expect(writeTextMock.mock.calls[0][0]).toContain(GBP_WRITE_REVIEW_URL);
    expect(copyBtn.disabled).toBe(false);
    expect(copyBtn.hasAttribute('data-copied')).toBe(true);
    expect(document.getElementById('admin-status-banner').hidden).toBe(false);
  });
});
