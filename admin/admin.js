// Admin CRM — Irving Computer & Tech Support (daca.me/admin)
// Sentinel Hardened: Safe DOM Node Construction (Zero innerHTML, Zero Inline Style Mutations),
// AbortController Timeouts, Invoker Commands Copy Action, and 1-Click GBP Review Dispatch.

const GBP_WRITE_REVIEW_URL =
  'https://search.google.com/local/writereview?placeid=ChIJ1ceeQYJlWyARoo9PS0Bn71w';

let allAppointments = [];
let activeStatusFilter = 'ALL';
let searchQuery = '';
let lastAnnouncedCopyMsg = '';
const copyTimers = new WeakMap();

function buildGoogleReviewMessage(appointment) {
  const rawName = String(appointment?.client_name || '').trim();
  const firstName = rawName ? rawName.split(/\s+/)[0] : 'there';
  const serviceLabel = String(appointment?.service_type || 'computer service').trim();
  return `Hi ${firstName}, thank you for choosing Irving Computer & Tech Support! If your ${serviceLabel} is running smoothly, a quick Google review helps local Irving & DFW neighbors find us: ${GBP_WRITE_REVIEW_URL} — Gracias, Hugo`;
}

function reportCopyStatus(button, ok) {
  if (!button) return;
  const tip = button.nextElementSibling;
  const iconEl = button.querySelector('.review-btn-icon');
  clearTimeout(copyTimers.get(button));
  button.removeAttribute('data-copied');
  button.removeAttribute('data-failed');

  let message = ok ? 'Copied' : 'Copy failed';
  if (message === lastAnnouncedCopyMsg) {
    message += '\u00A0';
  }
  lastAnnouncedCopyMsg = message;

  if (iconEl) {
    iconEl.textContent = ok ? '✓' : '!';
  }
  button.setAttribute(ok ? 'data-copied' : 'data-failed', '');

  if (tip) {
    tip.textContent = '';
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => {
        tip.textContent = message;
      });
    } else {
      tip.textContent = message;
    }
  }

  showAdminBanner(
    ok
      ? 'Google Review request copied to clipboard — ready to text or email!'
      : 'Clipboard access blocked by browser. Use the Send Review SMS link or copy manually.',
    !ok
  );

  const timerId = setTimeout(() => {
    button.removeAttribute('data-copied');
    button.removeAttribute('data-failed');
    if (iconEl) {
      iconEl.textContent = '★';
    }
    if (tip) {
      tip.textContent = '';
    }
  }, 2400);
  copyTimers.set(button, timerId);
}

async function copyReviewFromTarget(button, targetEl) {
  if (!button || !targetEl) return;
  const text =
    typeof targetEl.value === 'string'
      ? targetEl.value.trim()
      : (targetEl.textContent || '').trim();
  if (!text) return;

  try {
    if (!navigator.clipboard || typeof navigator.clipboard.writeText !== 'function') {
      throw new Error('Clipboard API unavailable');
    }
    await navigator.clipboard.writeText(text);
    reportCopyStatus(button, true);
  } catch {
    reportCopyStatus(button, false);
  }
}

function bindReviewCopyDelegation() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if ('CommandEvent' in window) {
    document.addEventListener(
      'command',
      (event) => {
        if (event.command === '--copy-review') {
          copyReviewFromTarget(event.source, event.target);
        }
      },
      true
    );
  } else {
    document.addEventListener('click', (event) => {
      if (event.defaultPrevented) return;
      if (!event.target || typeof event.target.closest !== 'function') return;
      const button = event.target.closest('button[command="--copy-review"]');
      if (!button) return;
      const targetId = button.getAttribute('commandfor');
      const targetEl = targetId ? document.getElementById(targetId) : null;
      if (targetEl) {
        copyReviewFromTarget(button, targetEl);
      }
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  // Global Security Delegation for external links
  document.addEventListener('click', (e) => {
    if (!e.target || typeof e.target.closest !== 'function') return;
    const link = e.target.closest('a[target="_blank"]');
    if (link) {
      link.setAttribute('rel', 'noopener noreferrer');
      link.setAttribute('referrerpolicy', 'no-referrer');
    }
  });

  bindReviewCopyDelegation();

  // CRM Status Filter Pills
  const filterBtns = document.querySelectorAll('.filter-pill[data-status-filter]');
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeStatusFilter = btn.getAttribute('data-status-filter') || 'ALL';
      filterBtns.forEach((b) => b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'));
      renderFilteredTickets();
    });
  });

  // Live Ticket Search
  const searchInput = document.getElementById('ticket-search');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = (e.target.value || '').trim().toLowerCase();
      renderFilteredTickets();
    });
  }

  // Manual D1 Sync Button
  const refreshBtn = document.getElementById('refresh-crm-btn');
  if (refreshBtn) {
    refreshBtn.addEventListener('click', async () => {
      refreshBtn.disabled = true;
      refreshBtn.textContent = '↻ Syncing...';
      await loadData();
      refreshBtn.disabled = false;
      refreshBtn.textContent = '↻ Sync D1';
    });
  }

  loadData();
});

function renderFilteredTickets() {
  const container = document.getElementById('tickets-container');
  if (!container) return;
  container.textContent = '';

  const filtered = allAppointments.filter((a) => {
    if (activeStatusFilter !== 'ALL' && a.status !== activeStatusFilter) {
      return false;
    }
    if (searchQuery) {
      const haystack = [
        a.ticket_number,
        a.client_name,
        a.client_phone,
        a.client_email,
        a.client_address,
        a.client_notes,
        a.notes,
        a.device_model,
        a.service_type,
        a.issue_description
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(searchQuery)) return false;
    }
    return true;
  });

  if (filtered.length === 0) {
    const emptyEl = document.createElement('div');
    emptyEl.className = 'tickets-empty';
    emptyEl.textContent =
      allAppointments.length === 0
        ? 'No appointments logged in D1 database yet.'
        : 'No tickets match the current filter or search query.';
    container.appendChild(emptyEl);
    return;
  }

  // Sentinel Hardening: Build DOM nodes via DocumentFragment + textContent
  const fragment = document.createDocumentFragment();
  filtered.forEach((a) => {
    fragment.appendChild(createTicketCard(a));
  });
  container.appendChild(fragment);
}

function showAdminBanner(message, isError = false) {
  const banner = document.getElementById('admin-status-banner');
  if (!banner) return;
  banner.textContent = message;
  banner.className = isError ? 'admin-banner error' : 'admin-banner success';
  banner.setAttribute('role', isError ? 'alert' : 'status');
  banner.hidden = false;
}

function formatTime(militaryTime) {
  if (!militaryTime || typeof militaryTime !== 'string') return '';
  const parts = militaryTime.split(':');
  if (parts.length < 2) return militaryTime;
  let hour = parseInt(parts[0], 10);
  if (Number.isNaN(hour)) return militaryTime;
  const ampm = hour >= 12 ? 'PM' : 'AM';
  hour = hour % 12 || 12;
  return `${hour}:${parts[1]} ${ampm}`;
}

function sanitizePhoneHref(phone) {
  if (!phone || typeof phone !== 'string' || phone.startsWith('EMAIL:')) return '';
  return phone.replace(/[^0-9+*#-]/g, '');
}

async function loadData() {
  const container = document.getElementById('tickets-container');
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 8000);

  try {
    const res = await fetch('/api/admin/appointments', {
      signal: controller.signal
    });
    clearTimeout(timeoutId);

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }

    const data = await res.json();

    // Update Tracker
    const revenue = Number(data.totalRevenue) || 0;
    const goal = Number(data.targetGoal) || 4000;
    const pct = Math.min(100, Math.round((revenue / goal) * 100));

    const revDisplay = document.getElementById('revenue-display');
    const progBar = document.getElementById('progress-bar');
    const progPct = document.getElementById('progress-percent');

    if (revDisplay) revDisplay.textContent = `$${revenue.toFixed(2)} / $${goal.toFixed(2)}`;
    if (progBar) {
      progBar.value = pct;
      progBar.textContent = `${pct}%`;
    }
    if (progPct) {
      const remainingGigs = Math.max(0, Math.ceil((goal - revenue) / 125));
      progPct.textContent = `${pct}% of USCIS legal & filing fees funded (${remainingGigs} avg gigs remaining)`;
    }

    // Update Stats
    allAppointments = Array.isArray(data.appointments) ? data.appointments : [];
    const statTotal = document.getElementById('stat-total');
    const statScheduled = document.getElementById('stat-scheduled');
    const statCompleted = document.getElementById('stat-completed');

    if (statTotal) statTotal.textContent = String(allAppointments.length);
    if (statScheduled) {
      statScheduled.textContent = String(
        allAppointments.filter((a) => a.status === 'SCHEDULED' || a.status === 'PENDING').length
      );
    }
    if (statCompleted) {
      statCompleted.textContent = String(
        allAppointments.filter((a) => a.status === 'COMPLETED').length
      );
    }

    renderFilteredTickets();
  } catch {
    clearTimeout(timeoutId);
    if (container) {
      container.textContent = '';
      const errEl = document.createElement('div');
      errEl.className = 'tickets-error';
      errEl.setAttribute('role', 'alert');
      errEl.textContent = 'Error loading database records. Ensure you are authenticated.';
      container.appendChild(errEl);
    }
  }
}

function createReviewActionGroup(a, ticketNumber, safePhoneHref) {
  const reviewBox = document.createElement('div');
  reviewBox.className = 'review-actions-group';

  const reviewMsg = buildGoogleReviewMessage(a);
  const msgSourceId = `review-msg-${ticketNumber}`;

  const msgTextarea = document.createElement('textarea');
  msgTextarea.id = msgSourceId;
  msgTextarea.className = 'visually-hidden';
  msgTextarea.readOnly = true;
  msgTextarea.tabIndex = -1;
  msgTextarea.setAttribute('aria-hidden', 'true');
  msgTextarea.value = reviewMsg;

  const copyWrap = document.createElement('span');
  copyWrap.className = 'review-copy-wrap';

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.className = 'review-copy-btn';
  copyBtn.setAttribute('command', '--copy-review');
  copyBtn.setAttribute('commandfor', msgSourceId);

  const iconSpan = document.createElement('span');
  iconSpan.className = 'review-btn-icon';
  iconSpan.setAttribute('aria-hidden', 'true');
  iconSpan.textContent = '★';

  const labelSpan = document.createElement('span');
  labelSpan.textContent = ' Copy Google Review Request';

  copyBtn.append(iconSpan, labelSpan);

  // Live region outside the button per modern-web-guidance `copy-button`
  const copyTip = document.createElement('span');
  copyTip.className = 'review-copy-tip';
  copyTip.setAttribute('role', 'status');

  copyWrap.append(copyBtn, copyTip);
  reviewBox.append(msgTextarea, copyWrap);

  if (safePhoneHref) {
    const smsReviewLink = document.createElement('a');
    smsReviewLink.className = 'review-sms-link';
    smsReviewLink.href = `sms:${safePhoneHref}?body=${encodeURIComponent(reviewMsg)}`;
    smsReviewLink.textContent = '💬 Send Review SMS';
    reviewBox.appendChild(smsReviewLink);
  } else {
    const directReviewLink = document.createElement('a');
    directReviewLink.className = 'review-sms-link';
    directReviewLink.href = GBP_WRITE_REVIEW_URL;
    directReviewLink.target = '_blank';
    directReviewLink.rel = 'noopener noreferrer';
    directReviewLink.referrerPolicy = 'no-referrer';
    directReviewLink.textContent = '↗ Open Review Link';
    reviewBox.appendChild(directReviewLink);
  }

  return reviewBox;
}

function createInlineFieldRow({ id, labelText, value, placeholder, type = 'text', multiline = false }) {
  const wrap = document.createElement('div');
  wrap.className = 'action-field-row';

  const label = document.createElement('label');
  label.className = 'action-field-label';
  label.htmlFor = id;
  label.textContent = labelText;

  const field = document.createElement(multiline ? 'textarea' : 'input');
  if (!multiline) {
    field.type = type;
  } else {
    field.rows = 2;
  }
  field.className = 'paid-input';
  field.id = id;
  field.name = id;
  field.placeholder = placeholder;
  field.value = String(value || '');

  wrap.append(label, field);
  return wrap;
}

function createTicketCard(a) {
  const ticketNumber = String(a.ticket_number || '');
  const normalizedStatus = String(a.status || 'SCHEDULED').toUpperCase();
  const card = document.createElement('div');
  card.className =
    normalizedStatus === 'COMPLETED'
      ? 'ticket-card ticket-card--completed'
      : normalizedStatus === 'PENDING'
        ? 'ticket-card ticket-card--pending'
        : 'ticket-card';
  card.id = `card-${ticketNumber}`;

  // Column 1: Ticket Metadata
  const colMeta = document.createElement('div');

  const ticketIdRow = document.createElement('div');
  ticketIdRow.className = 'ticket-id-row';

  const ticketIdEl = document.createElement('div');
  ticketIdEl.className = 'ticket-id';
  ticketIdEl.textContent = ticketNumber;
  ticketIdRow.appendChild(ticketIdEl);

  if (normalizedStatus === 'PENDING') {
    const pendingBadge = document.createElement('span');
    pendingBadge.className = 'status-badge status-badge--pending';
    pendingBadge.textContent = 'MCP HOLD';
    ticketIdRow.appendChild(pendingBadge);
  }

  const ticketTimeEl = document.createElement('div');
  ticketTimeEl.className = 'ticket-time';
  ticketTimeEl.textContent = `📅 ${a.appointment_date || ''} @ ${formatTime(a.appointment_time)}`;

  const serviceEl = document.createElement('div');
  serviceEl.className = 'ticket-service';
  serviceEl.textContent = String(a.service_type || '');

  colMeta.append(ticketIdRow, ticketTimeEl, serviceEl);

  // Column 2: Client Info (Untrusted fields rendered exclusively with textContent)
  const colClient = document.createElement('div');
  colClient.className = 'client-info';

  const nameStrong = document.createElement('strong');
  nameStrong.textContent = String(a.client_name || 'Client');
  colClient.appendChild(nameStrong);

  const contactsDiv = document.createElement('div');
  contactsDiv.className = 'client-contacts';

  const safePhoneHref = sanitizePhoneHref(a.client_phone);
  if (safePhoneHref) {
    const callLink = document.createElement('a');
    callLink.href = `tel:${safePhoneHref}`;
    callLink.textContent = '📞 Call';

    const smsLink = document.createElement('a');
    smsLink.href = `sms:${safePhoneHref}`;
    smsLink.textContent = '💬 Text';

    contactsDiv.append(callLink, smsLink);
  }

  const cleanEmail = String(a.client_email || '').trim();
  if (cleanEmail && cleanEmail.includes('@')) {
    const emailLink = document.createElement('a');
    emailLink.href = `mailto:${encodeURIComponent(cleanEmail)}`;
    emailLink.textContent = '✉️ Email';
    contactsDiv.appendChild(emailLink);
  }

  const phoneSpan = document.createElement('span');
  phoneSpan.className = 'client-phone-text';
  phoneSpan.textContent = String(a.client_phone || '');
  contactsDiv.appendChild(phoneSpan);
  colClient.appendChild(contactsDiv);

  const issueDiv = document.createElement('div');
  issueDiv.className = 'issue-text';
  const issueLabel = document.createElement('strong');
  issueLabel.textContent = 'Issue: ';
  issueDiv.append(issueLabel, document.createTextNode(String(a.issue_description || '')));
  colClient.appendChild(issueDiv);

  if (a.device_model) {
    const deviceDiv = document.createElement('div');
    deviceDiv.className = 'device-text';
    deviceDiv.textContent = `Device: ${a.device_model}`;
    colClient.appendChild(deviceDiv);
  }

  // Inline CRM Client & Visit Fields
  const crmFieldsDiv = document.createElement('div');
  crmFieldsDiv.className = 'client-crm-fields';
  crmFieldsDiv.append(
    createInlineFieldRow({
      id: `client-email-${ticketNumber}`,
      labelText: 'Email: ',
      value: a.client_email,
      placeholder: 'client@example.com',
      type: 'email'
    }),
    createInlineFieldRow({
      id: `client-address-${ticketNumber}`,
      labelText: 'Address: ',
      value: a.client_address,
      placeholder: 'Street address, Irving, TX'
    }),
    createInlineFieldRow({
      id: `client-notes-${ticketNumber}`,
      labelText: 'Client Notes: ',
      value: a.client_notes,
      placeholder: 'Static IPs, hardware specs, router quirks...',
      multiline: true
    }),
    createInlineFieldRow({
      id: `notes-${ticketNumber}`,
      labelText: 'Visit Notes: ',
      value: a.notes,
      placeholder: 'Notes for this appointment...',
      multiline: true
    })
  );
  colClient.appendChild(crmFieldsDiv);

  // Column 3: Actions + 1-Click Google Review Request on COMPLETED Tickets
  const colActions = document.createElement('div');
  colActions.className = 'ticket-actions';

  const statusWrap = document.createElement('div');
  statusWrap.className = 'action-field-row';
  const statusLabel = document.createElement('label');
  statusLabel.className = 'action-field-label';
  statusLabel.htmlFor = `status-${ticketNumber}`;
  statusLabel.textContent = 'Status: ';

  const statusSelect = document.createElement('select');
  statusSelect.className = 'status-select';
  statusSelect.id = `status-${ticketNumber}`;
  statusSelect.name = `status-${ticketNumber}`;

  const statuses = [
    { value: 'PENDING', label: 'PENDING (HOLD)' },
    { value: 'SCHEDULED', label: 'SCHEDULED' },
    { value: 'IN_PROGRESS', label: 'IN PROGRESS' },
    { value: 'COMPLETED', label: 'COMPLETED' },
    { value: 'CANCELLED', label: 'CANCELLED' }
  ];
  statuses.forEach((s) => {
    const opt = document.createElement('option');
    opt.value = s.value;
    opt.textContent = s.label;
    if (normalizedStatus === s.value) opt.selected = true;
    statusSelect.appendChild(opt);
  });

  statusWrap.append(statusLabel, statusSelect);

  const paidWrap = document.createElement('div');
  paidWrap.className = 'action-field-row';
  const paidLabel = document.createElement('label');
  paidLabel.className = 'action-field-label';
  paidLabel.htmlFor = `paid-${ticketNumber}`;
  paidLabel.textContent = 'Paid ($): ';

  const paidInput = document.createElement('input');
  paidInput.type = 'number';
  paidInput.step = '0.01';
  paidInput.className = 'paid-input';
  paidInput.id = `paid-${ticketNumber}`;
  paidInput.name = `paid-${ticketNumber}`;
  paidInput.value = String(Number(a.paid_amount) || 0);

  paidWrap.append(paidLabel, paidInput);

  const saveBtn = document.createElement('button');
  saveBtn.type = 'button';
  saveBtn.className = 'save-btn';
  saveBtn.textContent = 'Save Update';
  saveBtn.addEventListener('click', () => updateTicket(ticketNumber, saveBtn));

  colActions.append(statusWrap, paidWrap, saveBtn);

  if (normalizedStatus === 'COMPLETED') {
    colActions.appendChild(createReviewActionGroup(a, ticketNumber, safePhoneHref));
  }

  card.append(colMeta, colClient, colActions);

  return card;
}

async function updateTicket(ticketNumber, btnEl) {
  const statusEl = document.getElementById(`status-${ticketNumber}`);
  const paidEl = document.getElementById(`paid-${ticketNumber}`);
  if (!statusEl || !paidEl) return;

  const emailEl = document.getElementById(`client-email-${ticketNumber}`);
  const addressEl = document.getElementById(`client-address-${ticketNumber}`);
  const clientNotesEl = document.getElementById(`client-notes-${ticketNumber}`);
  const notesEl = document.getElementById(`notes-${ticketNumber}`);

  const payload = {
    ticket_number: ticketNumber,
    status: statusEl.value,
    paid_amount: parseFloat(paidEl.value) || 0
  };
  if (emailEl) payload.client_email = emailEl.value.trim();
  if (addressEl) payload.client_address = addressEl.value.trim();
  if (clientNotesEl) payload.client_notes = clientNotesEl.value;
  if (notesEl) payload.notes = notesEl.value;

  if (btnEl) {
    btnEl.disabled = true;
    btnEl.textContent = 'Saving...';
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 8000);

  try {
    const res = await fetch('/api/admin/update', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal
    });
    clearTimeout(timeoutId);

    const resData = await res.json();
    if (resData.success) {
      showAdminBanner(`Ticket ${ticketNumber} updated!`, false);
      await loadData();
    } else {
      showAdminBanner(`Error: ${resData.error || 'Update failed'}`, true);
    }
  } catch {
    clearTimeout(timeoutId);
    showAdminBanner('Network update error.', true);
  } finally {
    if (btnEl) {
      btnEl.disabled = false;
      btnEl.textContent = 'Save Update';
    }
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    GBP_WRITE_REVIEW_URL,
    formatTime,
    sanitizePhoneHref,
    buildGoogleReviewMessage,
    copyReviewFromTarget,
    bindReviewCopyDelegation,
    createTicketCard
  };
}
