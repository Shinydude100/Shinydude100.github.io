// =================================================================
// Irving Computer & Tech Support — Storefront & WebMCP Booking Engine
// Enforces Sentinel (CSP, safe textContent DOM sinks, AbortController timeouts),
// Bolt (DocumentFragment batching), Palette (ARIA states), and
// Chrome Modern Web Guidance (WebMCP Declarative + Imperative APIs).
// =================================================================

(function () {
  'use strict';

  const dateInput = document.getElementById('appointment_date');
  const slotsWrapper = document.getElementById('slots-wrapper');
  const selectedTimeInput = document.getElementById('selected_time');
  const bookingForm = document.getElementById('booking-form');
  const submitBtn = document.getElementById('submit-btn');
  const feedbackEl = document.getElementById('form-feedback');
  const bookingSuccess = document.getElementById('booking-success');
  const successTicket = document.getElementById('success-ticket');

  // 🛡️ Sentinel: Global click delegation for external target="_blank" links
  document.addEventListener('click', (e) => {
    const link = e.target.closest && e.target.closest('a[target="_blank"]');
    if (link) {
      link.setAttribute('rel', 'noopener noreferrer');
      link.setAttribute('referrerpolicy', 'no-referrer');
    }
  });

  function setFeedback(message, type) {
    if (!feedbackEl) return;
    if (!message) {
      feedbackEl.textContent = '';
      feedbackEl.className = 'form-feedback';
      feedbackEl.hidden = true;
      return;
    }
    feedbackEl.textContent = message;
    feedbackEl.className = 'form-feedback ' + (type === 'error' ? 'is-error' : 'is-info');
    feedbackEl.hidden = false;
  }

  function renderSlotStatus(message, isError) {
    if (!slotsWrapper) return;
    slotsWrapper.replaceChildren();
    const span = document.createElement('span');
    span.className = isError ? 'slot-status is-error' : 'slot-status';
    span.textContent = message;
    slotsWrapper.appendChild(span);
  }

  const HOST_TIME_ZONE = 'America/Chicago';

  function detectUserTimeZone() {
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (typeof tz === 'string' && tz.length > 0) return tz;
    } catch {}
    return HOST_TIME_ZONE;
  }

  function formatTime(militaryTime) {
    if (typeof militaryTime !== 'string' || !militaryTime.includes(':')) return String(militaryTime || '');
    const parts = militaryTime.split(':');
    let hour = parseInt(parts[0], 10);
    const minute = parts[1] || '00';
    if (Number.isNaN(hour)) return militaryTime;
    const ampm = hour >= 12 ? 'PM' : 'AM';
    hour = hour % 12 || 12;
    return `${hour}:${minute} ${ampm}`;
  }

  function computeDayDelta(hostDateStr, targetDateStr) {
    if (!hostDateStr || !targetDateStr || hostDateStr === targetDateStr) return 0;
    const [hy, hm, hd] = hostDateStr.split('-').map(Number);
    const [ty, tm, td] = targetDateStr.split('-').map(Number);
    const hostMs = Date.UTC(hy, hm - 1, hd);
    const targetMs = Date.UTC(ty, tm - 1, td);
    return Math.round((targetMs - hostMs) / 86400000);
  }

  function extractTzAbbr(dateObj, timeZone, locale) {
    try {
      const parts = new Intl.DateTimeFormat(locale, {
        timeZone,
        timeZoneName: 'short'
      }).formatToParts(dateObj);
      const tzPart = parts.find((p) => p.type === 'timeZoneName');
      return tzPart ? tzPart.value : '';
    } catch {
      return '';
    }
  }

  function resolveHostInstantFallback(dateStr, militaryTime) {
    const [y, m, d] = dateStr.split('-').map(Number);
    const [hh, mm] = militaryTime.split(':').map(Number);
    const targetWallMs = Date.UTC(y, m - 1, d, hh, mm);
    let guessUtcMs = targetWallMs;
    const fmt = new Intl.DateTimeFormat('en-US', {
      timeZone: HOST_TIME_ZONE,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23'
    });
    for (let i = 0; i < 2; i += 1) {
      const parts = fmt.formatToParts(new Date(guessUtcMs));
      const get = (type) => parseInt(parts.find((p) => p.type === type)?.value || '0', 10);
      const ph = get('hour');
      const wallAsUtcMs = Date.UTC(get('year'), get('month') - 1, get('day'), ph === 24 ? 0 : ph, get('minute'));
      guessUtcMs += targetWallMs - wallAsUtcMs;
    }
    return new Date(guessUtcMs);
  }

  function formatSlotInTimeZone(dateStr, militaryTime, targetTz, locale) {
    if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr) || !/^\d{1,2}:\d{2}$/.test(militaryTime)) {
      return { label: formatTime(militaryTime), tzAbbr: '', dayDelta: 0 };
    }
    const [rawH, rawM] = militaryTime.split(':');
    const paddedTime = `${String(parseInt(rawH, 10)).padStart(2, '0')}:${rawM}`;
    const resolvedLocale = locale === 'es' ? 'es-US' : 'en-US';

    try {
      if (typeof Temporal !== 'undefined' && Temporal.ZonedDateTime && typeof Temporal.ZonedDateTime.from === 'function') {
        const hostZdt = Temporal.ZonedDateTime.from(
          `${dateStr}T${paddedTime}[${HOST_TIME_ZONE}]`,
          { disambiguation: 'compatible' }
        );
        const targetZdt = hostZdt.withTimeZone(targetTz);
        const label = targetZdt.toLocaleString(resolvedLocale, { hour: 'numeric', minute: '2-digit' });
        const tzAbbr = extractTzAbbr(new Date(targetZdt.epochMilliseconds), targetTz, resolvedLocale);
        const targetDateStr = `${targetZdt.year}-${String(targetZdt.month).padStart(2, '0')}-${String(targetZdt.day).padStart(2, '0')}`;
        return { label, tzAbbr, dayDelta: computeDayDelta(dateStr, targetDateStr) };
      }

      const instant = resolveHostInstantFallback(dateStr, paddedTime);
      const label = new Intl.DateTimeFormat(resolvedLocale, {
        timeZone: targetTz,
        hour: 'numeric',
        minute: '2-digit'
      }).format(instant);
      const tzAbbr = extractTzAbbr(instant, targetTz, resolvedLocale);
      const dateParts = new Intl.DateTimeFormat('en-US', {
        timeZone: targetTz,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      }).formatToParts(instant);
      const py = dateParts.find((p) => p.type === 'year')?.value;
      const pm = dateParts.find((p) => p.type === 'month')?.value;
      const pd = dateParts.find((p) => p.type === 'day')?.value;
      const targetDateStr = py && pm && pd ? `${py}-${pm}-${pd}` : dateStr;
      return { label, tzAbbr, dayDelta: computeDayDelta(dateStr, targetDateStr) };
    } catch {
      return { label: formatTime(militaryTime), tzAbbr: '', dayDelta: 0 };
    }
  }

  const serviceSelect = document.getElementById('service_type');
  const bookingSection = document.getElementById('book');
  const summaryService = document.getElementById('summary-service');
  const summaryWindow = document.getElementById('summary-window');
  const tzIndicator = document.getElementById('tz-indicator');
  const tzToggle = document.getElementById('tz-toggle');
  const userTimeZone = detectUserTimeZone();
  const isRemoteTimeZone = userTimeZone !== HOST_TIME_ZONE;
  let tzMode = isRemoteTimeZone ? 'local' : 'host';
  let lastFetchedDate = '';
  let lastFetchedSlots = [];

  const I18N = {
    en: {
      'nav.main': 'daca.me Main Lab',
      'nav.who': 'Who I Help',
      'nav.services': 'Services',
      'nav.reviews': 'Reviews',
      'nav.quote': 'Quote Estimator',
      'nav.book': 'Live Booking',
      'nav.text': '💬 Text Us',
      'hero.badge': 'DISPATCH READY // SERVING IRVING, LAS COLINAS & DFW',
      'hero.title': 'Fast On-Site IT Support, Laptop & Computer Repair in Irving, TX.',
      'hero.subtitle': 'Same-day laptop repair, home/small-business IT support, Blue Screen fixes, SSD/RAM upgrades, and Wi-Fi troubleshooting across Irving & Las Colinas. Flat pricing before work starts. Se habla Español.',
      'hero.ctaCall': '📞 Call (972) 445-7413',
      'hero.ctaBook': '⚡ Book Service Online',
      'trust.p1Head': 'Flat-Rate From $49',
      'trust.p1Sub': 'Upfront diagnostic & repair quote · $0 surprise fees',
      'trust.p2Head': 'Local Irving & DFW',
      'trust.p2Sub': '$0 travel in Irving & Las Colinas · On-site or remote',
      'trust.p3Head': 'Bilingual EN / Español',
      'trust.p3Sub': 'Plain-language answers with zero tech jargon',
      'trust.p4Head': '5.0 ★ Google Rated',
      'trust.p4Sub': '10+ years systems experience · Zero monthly lock-in',
      'trust.fastLabel': 'Fast dispatch:',
      'trust.fastSms': 'Text (972) 445-7413',
      'trust.fastQuote': 'Preview Flat-Rate Quote →',
      'hud.online': 'ONLINE',
      'hud.sla': 'Usually Same Day',
      'hud.fees': '$0 Hidden Fees',
      'hud.hours': 'HOURS: M–F Evenings (6:30–8p) · Sat–Sun 10a–6p',
      'promise.kicker': '// NO-LOCK-IN / ANTI-MSP PROMISE',
      'promise.heading': 'No Monthly IT Contracts. Just Honest, Flat-Rate Fixes.',
      'promise.lead': 'Most IT companies push small offices into recurring Managed Service Provider (MSP) retainers, while big-box counters follow scripted upsells. Here, you get enterprise-grade skill with neighborhood care: work 1-on-1 directly with the technician diagnosing your system and pay only when you actually need help.',
      'promise.i1Title': 'Flat-Rate Transparency',
      'promise.i1Desc': 'Exact labor price quoted upfront before any screwdriver turns or remote session starts.',
      'promise.i2Title': '$0 Monthly Retainers',
      'promise.i2Desc': 'Zero MSP contracts, zero auto-renewing plans, and zero vendor lock-in.',
      'promise.i3Title': 'Zero Surprise Upsells',
      'promise.i3Desc': 'Replacement parts (only if needed) are quoted at exact retail cost before purchase.',
      'promise.i4Title': 'Direct With Your Technician',
      'promise.i4Desc': 'No call-center scripts or junior handoffs—Hugo explains the root cause in plain English or Spanish.',
      'promise.ctaQuote': 'Preview Flat-Rate Estimate →',
      'promise.ctaBook': 'Book One-Time Service',
      'who.kicker': '// WHO I HELP',
      'who.heading': 'Built for Homes, Remote Desks & Local Irving Businesses',
      'who.lead': 'Clear, practical help tailored to how you actually use your technology—without bloated service bundles.',
      'who1.num': '01 // HOME & PERSONAL',
      'who1.title': 'Home & Personal PCs / Macs',
      'who1.desc': 'Give slow family laptops and personal computers a clean, fast second life without buying a new machine.',
      'who1.li1': 'Slowdown tune-ups, NVMe SSD & RAM upgrades',
      'who1.li2': 'Clean OS installs & healthy-drive data transfers',
      'who1.li3': 'Malware, adware & startup bloatware cleanup',
      'who1.price': 'From $49–$99',
      'who1.cta': 'Book Home Repair',
      'who2.num': '02 // REMOTE & HOME OFFICE',
      'who2.title': 'Remote Workers & Home Offices',
      'who2.desc': 'Keep video calls steady, desk docks reliable, and work files backed up so tech snags never derail your day.',
      'who2.li1': 'Wi-Fi 6/6E mesh stability & dead-zone fixes',
      'who2.li2': 'Dual-monitor, USB-C / Thunderbolt dock & webcam fixes',
      'who2.li3': 'Verified backups & practical home-office security hygiene',
      'who2.price': '$49 Remote · $129 On-Site',
      'who2.cta': 'Fix Home Office',
      'who3.num': '03 // IRVING & DFW SMALL BUSINESS',
      'who3.title': 'Small Local Businesses in Irving / DFW',
      'who3.desc': 'On-demand senior troubleshooting for local offices, clinics, and shops—with zero monthly MSP retainer.',
      'who3.li1': 'Workstation troubleshooting & Windows 11 Pro setups',
      'who3.li2': 'Office network, shared printer & NAS storage fixes',
      'who3.li3': 'Practical security basics & guest Wi-Fi isolation ($0 lock-in)',
      'who3.price': '$129 Flat · $0 Retainer',
      'who3.cta': 'Book Office Visit',
      'reviews.kicker': '// VERIFIED GOOGLE BUSINESS PROFILE REVIEWS',
      'reviews.heading': 'What Irving & DFW Neighbors Say',
      'reviews.starsSr': 'Rated 5.0 out of 5 stars',
      'reviews.count': '8 Verified Google Reviews',
      'reviews.readAll': 'View on Google Maps ↗',
      'reviews.writeBtn': 'Leave a Review ↗',
      'reviews.r1Body': '“If you need computer work done, Hugo is the absolute best. He doesn\'t just fix the problem; he makes sure you understand what went wrong and exactly how it’s being resolved. I love that he takes the time to offer extra information and suggest alternative products that might work better for my setup. Finding reliable tech support with impeccable customer service and highly competitive prices is hard to do, but he nails it every single time.”',
      'reviews.r1Meta': 'Verified Google Review · Sep 2026',
      'reviews.r2Body': '“He was able to figure out what was wrong with my son\'s computer quickly after another company missed it. He was professional and very knowledgeable! I will definitely be using him for all of my future tech needs.”',
      'reviews.r2Meta': 'Verified Google Review · Dec 2026',
      'reviews.r3Body': '“I highly recommend this AMAZING, Engineer he take care of all my business computers for more then 10 yrs, his skills are very impressive, always with very reasonable prices and a big smile!!!”',
      'reviews.r3Meta': 'Verified Google Review · Sep 2026',
      'reviews.r4Body': '“We call hugo to come out and help us with ur laptop and we\'ll he did has us back up and running in no time thank you hugo great service”',
      'reviews.r4Meta': 'Verified Google Review · Dec 2026',
      'reviews.r5Body': '“Excellent and fast service. Definitely recommend!”',
      'reviews.r5Meta': 'Verified Google Review · Oct 2026',
      'services.kicker': '// REPAIR & SUPPORT SERVICES',
      'services.heading': 'Common Problems We Solve Daily',
      'card1.num': '01 // LAPTOP & PC DIAGNOSTICS',
      'card1.title': 'Laptop & Computer Repair',
      'card1.desc': 'Cracked laptop screens, battery replacements, overheating/thermal service, Blue Screen (BSOD) crash recovery, and OS corruption repair.',
      'card1.li1': 'Laptop screen & battery replacement',
      'card1.li2': 'BSOD crash trace & DISM / SFC OS repair',
      'card1.li3': 'Overheating, thermal paste & fan service',
      'card1.cta': 'Book Fix',
      'card2.num': '02 // HARDWARE UPGRADES',
      'card2.title': 'SSD Speed Swaps & Memory',
      'card2.desc': 'Transform sluggish laptops and desktops into sub-10-second booters. Healthy-drive OS cloning & verified backups (no physical/forensic data recovery).',
      'card2.li1': 'NVMe / SATA SSD healthy-drive clone',
      'card2.li2': 'DDR4 / DDR5 dual-channel RAM tune',
      'card2.li3': 'BIOS & firmware optimization',
      'card2.cta': 'Upgrade',
      'card3.num': '03 // IT SUPPORT & NETWORKING',
      'card3.title': 'Home & Small-Business IT Support & Wi-Fi',
      'card3.desc': 'On-site & remote IT troubleshooting, Windows 11 migrations, printer/NAS drops, and secure Wi-Fi 6/6E mesh networks.',
      'card3.li1': 'On-site & remote IT support (from $49)',
      'card3.li2': 'Windows 11 migrations & printer/NAS fixes',
      'card3.li3': 'Wi-Fi 6 / 6E mesh & WPA3 VLAN security',
      'card3.cta': 'Book IT Support',
      'card4.num': '04 // CUSTOM HARDWARE',
      'card4.title': 'Workstations & Custom Builds',
      'card4.desc': 'High-performance PCs built for DaVinci Resolve editing, creative studios, and gaming.',
      'card4.li1': 'Airflow & acoustic fan-curve tuning',
      'card4.li2': 'OCCT / Prime95 24-hour burn-in test',
      'card4.li3': 'Clean Windows / Linux OS imaging',
      'card4.cta': 'Build PC',
      'quote.kicker': '// TRANSPARENT PRICING ENGINE',
      'quote.heading': 'Instant Service Quote Estimator',
      'quote.subtitle': 'Configure your service, dispatch zone, and optional add-ons to preview your total before booking.',
      'quote.serviceLabel': '1. Primary Service',
      'quote.opt1': 'Laptop & Computer Repair ($79 base)',
      'quote.opt2': 'SSD / RAM Speed Upgrade ($99 labor)',
      'quote.opt3': 'Home & Small-Business IT Support & Wi-Fi ($129 flat)',
      'quote.opt4': 'Custom PC / Workstation Build ($149)',
      'quote.opt5': 'Remote IT Support Consultation ($49)',
      'quote.zoneLabel': '2. Dispatch Mode & Zone',
      'quote.zoneRemote': 'Remote / Drop-Off',
      'quote.zoneIrving': 'On-Site Irving / Las Colinas',
      'quote.zoneDfw': 'Extended DFW Travel',
      'quote.addonsLabel': '3. Optional Add-Ons',
      'quote.addonPriority': 'Same-Day Priority Dispatch',
      'quote.addonBackup': 'Full Drive Backup & Verification',
      'quote.addonThermal': 'Thermal Paste & Deep Fan Clean',
      'quote.hudHead': 'ESTIMATE_HUD // LIVE',
      'quote.noFees': '$0 HIDDEN FEES',
      'quote.totalLabel': 'ESTIMATED TOTAL (LABOR)',
      'quote.baseRow': 'Base Service:',
      'quote.dispatchRow': 'Dispatch / Travel:',
      'quote.addonsRow': 'Selected Add-Ons:',
      'quote.applyBtn': 'Lock Estimate & Book Slot →',
      'quote.note': 'Hardware parts (if needed) are quoted separately at exact cost before purchase.',
      'book.kicker': '// AUTOMATED APPOINTMENT DISPATCH',
      'book.heading': 'Schedule a Diagnostic or Service Call',
      'book.subPre': 'Pick a date to check live availability. Need urgent help? Call or text',
      'book.subPost': 'directly.',
      'book.sumSvc': 'SERVICE:',
      'book.sumWin': 'WINDOW:',
      'book.step1': 'STEP 01 // SERVICE & WINDOW',
      'book.lblService': 'Select Service Needed',
      'book.lblDate': 'Choose Preferred Date',
      'book.errDate': '❌ Please select a valid appointment date.',
      'book.lblSlots': 'Available Appointment Slots',
      'book.tzLocalBtn': 'Your Time',
      'book.tzHostBtn': 'Irving (CT)',
      'book.slotPrompt': 'Select a date above to load live open slots...',
      'book.step2': 'STEP 02 // DISPATCH DETAILS',
      'book.lblName': 'Your Full Name',
      'book.errName': '❌ Please enter your full name.',
      'book.lblPhone': 'Phone Number (Call or Text)',
      'book.phoneHint': 'Format: 10-digit US phone number for dispatch text updates',
      'book.errPhone': '❌ Please enter a valid phone number so dispatch can confirm your slot.',
      'book.lblEmail': 'Email Address (Optional)',
      'book.phEmail': 'you@example.com (for digital invoice)',
      'book.lblAddress': 'Service Address (Optional for Remote)',
      'book.phAddress': 'Street address in Irving / Las Colinas / DFW',
      'book.lblDevice': 'Device Model (Optional)',
      'book.lblIssue': 'Describe the Issue',
      'faq.q1': 'Where can I find reliable IT support and laptop repair in Irving, TX?',
      'faq.q2': 'How much does computer repair or IT support cost in Irving?',
      'faq.q3': 'Do you repair laptops (screens, batteries, slow boot times)?',
      'faq.q4': 'Do you offer same-day on-site IT support in Las Colinas and DFW?',
      'book.opt1': 'Laptop & Computer Repair ($69–$99)',
      'book.opt2': 'SSD / RAM Speed Upgrade ($99 + parts)',
      'book.opt3': 'Home & Small-Business IT Support & Wi-Fi ($129)',
      'book.opt4': 'Custom PC / Workstation Build ($149)',
      'book.opt5': 'Remote IT Support Consultation ($49)',
      'book.phName': 'Jane Doe',
      'book.phDevice': 'e.g. Dell Inspiron 15, Custom Desktop',
      'quote.tag': 'Quote Estimate',
      'quote.tagZone': 'Zone',
      'quote.tagAddons': 'Add-ons',
      'quote.tagNone': 'None',
      'faq.kicker': '// FREQUENTLY ASKED QUESTIONS',
      'faq.title': 'Irving IT Support & Laptop Repair FAQ',
      'faq.a1a': 'Irving Computer & Tech Support provides direct, engineer-led on-site and remote IT support and laptop repair across Irving, Las Colinas, Coppell, Valley Ranch, and DFW. We typically reply the same day by call or SMS at (972) 445-7413, or you can ',
      'faq.a1l': 'schedule an appointment online',
      'faq.a1b': ' with upfront flat-rate pricing.',
      'faq.a2a': 'Labor pricing is transparent and quoted before work starts: $49 for a remote IT support consultation, $69–$99 for laptop and computer diagnostics or repair, $99+ labor for SSD/RAM speed upgrades, $129 flat for home or small-business IT support and Wi-Fi 6/6E mesh setup, and $149 for custom workstation builds. Preview your exact total in the ',
      'faq.a2l': 'live Quote Estimator',
      'faq.a2b': '.',
      'faq.a4a': 'Often, depending on evening and weekend availability. On-site dispatch carries a $0 travel fee in Irving and Las Colinas, a +$20 travel fee across extended DFW (Coppell, Valley Ranch, Dallas, and surrounding cities), and an optional +$30 same-day priority dispatch add-on when slots are open. Check live open time slots in our ',
      'faq.a4l': 'online booking scheduler',
      'faq.a4b': '.',
      'faq.a3': 'Yes. We handle laptop hardware diagnostics, cracked screen and battery replacements, NVMe SSD and RAM speed upgrades, overheating and thermal paste service, and clean Windows or Linux OS installations. Healthy-drive OS cloning and backups are available; we do not perform physical or forensic data recovery on mechanically failed drives.',
      'book.privA': 'Your contact details are used solely to schedule your dispatch — see our ',
      'book.privL': 'Privacy Policy',
      'book.privB': '.',
      'quote.zone.remote': 'remote',
      'quote.zone.irving': 'irving',
      'quote.zone.dfw': 'dfw',
      'book.phIssue': 'What symptoms are you noticing? (Blue screen, slow boot, no Wi-Fi, etc.)',
      'book.errIssue': '❌ Please briefly describe the symptoms or service needed.',
      'book.submit': 'Confirm & Dispatch Appointment',
      'book.successTitle': 'Appointment Confirmed!',
      'book.successDesc': 'Your service ticket has been routed to dispatch. Hugo will follow up via text at your phone number prior to your appointment window.',
      'book.done': 'Done',
      'pedigree.kicker': '// ENGINEERING INTEGRITY',
      'pedigree.title': 'Enterprise-Grade Skill. Neighborhood Care.',
      'pedigree.p1': 'When you call a big-box retail electronics store, your device is handed to a junior retail clerk following a basic script. At Irving Computer & Tech Support, your systems are diagnosed by an active systems infrastructure and security specialist.',
      'pedigree.p2': 'Looking for my enterprise security architecture, DaedalusX64 open-source work, or live edge MCP telemetry?',
      'pedigree.link': 'View the Main Systems Portfolio & Lab →',
      'guides.kicker': '// HONEST DFW TECH & COST GUIDES',
      'guides.heading': 'Diagnosis Checklists & Real Repair Math',
      'guides.g1Num': 'GUIDE 01 // SLOW PC CHECKLIST',
      'guides.g1Title': 'Why Is My PC So Slow? 5 Ranked Causes',
      'guides.g1Desc': "Task Manager symptoms, typical DFW flat-rate fix ranges ($49–$99 + parts at cost), and the honest 50% threshold when repair isn't worth it.",
      'guides.g1Cta': 'Read Slow PC Checklist →',
      'guides.g2Num': 'GUIDE 02 // KIOSK & SIGNAGE MATH',
      'guides.g2Title': 'Rescue or Replace? Aging Kiosk & Signage PCs',
      'guides.g2Desc': '10/40/100-unit cost comparison between full hardware rip-and-replace and hardened Linux LTS kiosk isolation.',
      'guides.g2Cta': 'Read Kiosk Cost Math →',
      'guides.g3Num': 'GUIDE 03 // SMALL-BUSINESS IT PRICING',
      'guides.g3Title': 'Break-Fix vs. Monthly MSP Contracts in DFW',
      'guides.g3Desc': 'What DFW offices actually pay, what multi-year MSP bundles exclude, and when you genuinely need a full-time MSP instead.',
      'guides.g3Cta': 'Compare Break-Fix vs. MSP →',
      'footer.serving': 'Serving Irving, Las Colinas, Coppell, Dallas, Arlington, Fort Worth & the DFW Metroplex — English & Español.',
      'footer.hours': 'Hours: Mon–Fri: Evenings by appointment (6:30–8:00 PM) | Sat–Sun: 10:00 AM – 6:00 PM',
      'footer.maps': 'Find us on Google Maps',
      'dyn.pickSlot': 'pick a slot',
      'dyn.selectWindow': 'Select date & time slot',
      'dyn.checkingSlots': 'Checking live schedule...',
      'dyn.securing': 'Securing Appointment...',
      'dyn.tzHostOnly': 'Times shown in Irving, TX (CT)',
      'dyn.tzShowingLocal': 'Showing your time',
      'dyn.tzShowingHost': 'Showing Irving, TX (CT)',
      'dyn.tzHostRef': 'Host: Irving, TX (CT)',
      'dyn.tzLocalRef': 'Your zone',
      'dyn.dayNext': 'next day',
      'dyn.dayPrev': 'previous day'
    },
    es: {
      'nav.main': 'Laboratorio Principal',
      'nav.who': 'A Quién Ayudo',
      'nav.services': 'Servicios',
      'nav.reviews': 'Reseñas',
      'nav.quote': 'Cotizador',
      'nav.book': 'Reservar Cita',
      'nav.text': '💬 Envíanos SMS',
      'hero.badge': 'LISTO PARA ATENDER // IRVING, LAS COLINAS Y DFW',
      'hero.title': 'Soporte Técnico, Reparación de Laptops y Computadoras en Irving, TX.',
      'hero.subtitle': 'Reparación de laptops el mismo día, soporte para hogar y pequeños negocios, pantallas azules, mejoras SSD/RAM y redes Wi-Fi en Irving y Las Colinas. Precio fijo antes de empezar.',
      'hero.ctaCall': '📞 Llamar (972) 445-7413',
      'hero.ctaBook': '⚡ Agendar en Línea',
      'trust.p1Head': 'Tarifa Fija Desde $49',
      'trust.p1Sub': 'Diagnóstico y cotización antes de empezar · $0 cargos sorpresa',
      'trust.p2Head': 'Local en Irving y DFW',
      'trust.p2Sub': '$0 traslado en Irving y Las Colinas · A domicilio o remoto',
      'trust.p3Head': 'Atención Bilingüe ES / EN',
      'trust.p3Sub': 'Explicaciones claras en tu idioma y sin tecnicismos',
      'trust.p4Head': '5.0 ★ en Google',
      'trust.p4Sub': '10+ años de experiencia · Cero contratos mensuales',
      'trust.fastLabel': 'Atención rápida:',
      'trust.fastSms': 'Enviar SMS al (972) 445-7413',
      'trust.fastQuote': 'Ver Cotizador Fijo →',
      'hud.online': 'EN LÍNEA',
      'hud.sla': 'Generalmente mismo día',
      'hud.fees': '$0 Cargos Ocultos',
      'hud.hours': 'HORARIO: L–V Tardes (6:30–8p) · Sáb–Dom 10a–6p',
      'promise.kicker': '// COMPROMISO SIN CONTRATOS NI IGUALAS',
      'promise.heading': 'Sin Contratos Mensuales. Solo Soluciones Honestas con Tarifa Fija.',
      'promise.lead': 'Muchas empresas de TI intentan atar a negocios locales a costosas igualas mensuales (MSP), mientras las grandes tiendas siguen guiones de venta. Aquí recibes nivel empresarial con trato cercano: trabajas directo con el técnico que revisa tu equipo y pagas solo cuando realmente necesitas ayuda.',
      'promise.i1Title': 'Tarifa Fija Transparente',
      'promise.i1Desc': 'Conoces el costo exacto de mano de obra antes de abrir tu equipo o iniciar sesión remota.',
      'promise.i2Title': '$0 Igualas Mensuales',
      'promise.i2Desc': 'Cero contratos recurrentes tipo MSP, cero cobros automáticos y cero ataduras.',
      'promise.i3Title': 'Cero Ventas Sorpresa',
      'promise.i3Desc': 'Si se requiere una pieza de repuesto, se cotiza primero al costo real de tienda antes de comprar.',
      'promise.i4Title': 'Trato Directo con Tu Técnico',
      'promise.i4Desc': 'Sin centros de llamadas ni intermediarios—Hugo diagnostica y te explica la causa raíz en español o inglés.',
      'promise.ctaQuote': 'Calcular Tarifa Fija →',
      'promise.ctaBook': 'Agendar Servicio Único',
      'who.kicker': '// A QUIÉN AYUDO',
      'who.heading': 'Pensado para Tu Casa, Oficina en Casa y Negocios en Irving',
      'who.lead': 'Ayuda práctica adaptada a cómo usas tus equipos todos los días—sin paquetes inflados ni servicios innecesarios.',
      'who1.num': '01 // HOGAR Y USO PERSONAL',
      'who1.title': 'PCs y Macs de Uso Personal',
      'who1.desc': 'Devuélvele la rapidez a tu laptop o computadora familiar sin gastar de más en comprar un equipo nuevo.',
      'who1.li1': 'Solución de lentitud y mejoras de SSD NVMe y RAM',
      'who1.li2': 'Instalación limpia de sistema y traspaso de archivos',
      'who1.li3': 'Limpieza de virus, anuncios molestos y programas basura',
      'who1.price': 'Desde $49–$99',
      'who1.cta': 'Agendar Revisión',
      'who2.num': '02 // TRABAJO REMOTO Y HOME OFFICE',
      'who2.title': 'Trabajo Remoto y Oficina en Casa',
      'who2.desc': 'Mantén tus videollamadas estables, tus monitores listos y tus archivos respaldados sin interrupciones en tu jornada.',
      'who2.li1': 'Estabilidad Wi-Fi 6/6E mesh y fin a las zonas sin señal',
      'who2.li2': 'Ajuste de doble monitor, docks USB-C/Thunderbolt y cámaras',
      'who2.li3': 'Respaldos verificados e higiene de seguridad práctica',
      'who2.price': '$49 Remoto · $129 Domicilio',
      'who2.cta': 'Mejorar Mi Oficina',
      'who3.num': '03 // PEQUEÑOS NEGOCIOS EN IRVING Y DFW',
      'who3.title': 'Pequeños Negocios Locales en Irving / DFW',
      'who3.desc': 'Soporte experto bajo demanda para oficinas, consultorios y comercios locales—sin igualas ni contratos MSP.',
      'who3.li1': 'Diagnóstico de estaciones de trabajo y Windows 11 Pro',
      'who3.li2': 'Redes de oficina, impresoras compartidas y almacenamiento NAS',
      'who3.li3': 'Seguridad esencial y Wi-Fi de invitados aislado ($0 mensualidad)',
      'who3.price': '$129 Fijo · $0 Mensualidad',
      'who3.cta': 'Agendar Visita',
      'reviews.kicker': '// RESEÑAS VERIFICADAS EN GOOGLE BUSINESS PROFILE',
      'reviews.heading': 'Lo Que Dicen Nuestros Clientes en Irving y DFW',
      'reviews.starsSr': 'Calificación de 5.0 sobre 5 estrellas',
      'reviews.count': '8 reseñas verificadas en Google',
      'reviews.readAll': 'Ver en Google Maps ↗',
      'reviews.writeBtn': 'Dejar una Reseña ↗',
      'reviews.r1Body': '“Si necesitas trabajo en tu computadora, Hugo es simplemente el mejor. No solo arregla el problema; se asegura de que entiendas qué falló y exactamente cómo se está resolviendo. Me encanta que se toma el tiempo de dar información adicional y sugerir productos alternativos que pueden funcionar mejor para mi equipo. Encontrar soporte técnico confiable con atención al cliente impecable y precios muy competitivos es difícil, pero él lo logra siempre.”',
      'reviews.r1Meta': 'Reseña en Google · Sep 2026 · Traducida del inglés',
      'reviews.r2Body': '“Pudo descubrir rápidamente qué fallaba en la computadora de mi hijo después de que otra compañía lo pasó por alto. ¡Fue profesional y con muchísimo conocimiento! Definitivamente acudiré a él para todas mis necesidades tecnológicas futuras.”',
      'reviews.r2Meta': 'Reseña en Google · Dic 2026 · Traducida del inglés',
      'reviews.r3Body': '“Recomiendo ampliamente a este INCREÍBLE ingeniero; se ha encargado de todas las computadoras de mi negocio por más de 10 años, sus habilidades son muy impresionantes, ¡¡¡siempre con precios muy razonables y una gran sonrisa!!!”',
      'reviews.r3Meta': 'Reseña en Google · Sep 2026 · Traducida del inglés',
      'reviews.r4Body': '“Llamamos a Hugo para que viniera a ayudarnos con nuestra laptop y nos dejó funcionando de nuevo en muy poco tiempo. Gracias Hugo, excelente servicio.”',
      'reviews.r4Meta': 'Reseña en Google · Dic 2026 · Traducida del inglés',
      'reviews.r5Body': '“Servicio excelente y rápido. ¡Definitivamente lo recomiendo!”',
      'reviews.r5Meta': 'Reseña en Google · Oct 2026 · Traducida del inglés',
      'services.kicker': '// SERVICIOS DE REPARACIÓN Y SOPORTE',
      'services.heading': 'Problemas Comunes que Resolvemos a Diario',
      'card1.num': '01 // DIAGNÓSTICO DE LAPTOPS Y PC',
      'card1.title': 'Reparación de Laptops y Computadoras',
      'card1.desc': 'Pantallas rotas de laptop, cambio de batería, limpieza térmica, recuperación de pantallas azules (BSOD) y reparación de sistema.',
      'card1.li1': 'Cambio de pantalla y batería de laptop',
      'card1.li2': 'Análisis BSOD y reparación DISM / SFC',
      'card1.li3': 'Limpieza térmica, pasta y ventiladores',
      'card1.cta': 'Reservar',
      'card2.num': '02 // MEJORAS DE HARDWARE',
      'card2.title': 'Cambio a SSD y Memoria RAM',
      'card2.desc': 'Convierte laptops y PCs lentas en arranques de menos de 10 segundos. Clonación de discos sanos y respaldo verificado (sin recuperación física/forense).',
      'card2.li1': 'Clonación de disco sano NVMe / SATA',
      'card2.li2': 'Ajuste de memoria RAM DDR4 / DDR5',
      'card2.li3': 'Optimización de BIOS y firmware',
      'card2.cta': 'Mejorar',
      'card3.num': '03 // SOPORTE IT Y REDES',
      'card3.title': 'Soporte IT para Hogar, PyMEs y Wi-Fi',
      'card3.desc': 'Soporte IT a domicilio y remoto, migraciones a Windows 11, impresoras/NAS y redes Wi-Fi 6/6E mesh seguras.',
      'card3.li1': 'Soporte IT a domicilio y remoto (desde $49)',
      'card3.li2': 'Migración a Windows 11 e impresoras/NAS',
      'card3.li3': 'Red Wi-Fi 6 / 6E mesh y seguridad WPA3',
      'card3.cta': 'Reservar Soporte IT',
      'card4.num': '04 // HARDWARE A LA MEDIDA',
      'card4.title': 'Estaciones de Trabajo y PCs Custom',
      'card4.desc': 'Equipos de alto rendimiento armados para edición DaVinci Resolve, estudios creativos y gaming.',
      'card4.li1': 'Flujo de aire y curva silenciosa de ventiladores',
      'card4.li2': 'Prueba de estabilidad OCCT / Prime95 24h',
      'card4.li3': 'Instalación limpia de Windows / Linux',
      'card4.cta': 'Armar PC',
      'quote.kicker': '// MOTOR DE PRECIOS TRANSPARENTES',
      'quote.heading': 'Cotizador Instantáneo de Servicio',
      'quote.subtitle': 'Configura tu servicio, zona de atención y extras opcionales para ver el total antes de reservar.',
      'quote.serviceLabel': '1. Servicio Principal',
      'quote.opt1': 'Reparación de Laptops y Computadoras ($79 base)',
      'quote.opt2': 'Mejora de SSD / Memoria RAM ($99 mano de obra)',
      'quote.opt3': 'Soporte IT para Hogar, PyMEs y Wi-Fi ($129 fijo)',
      'quote.opt4': 'Armado de PC / Workstation ($149)',
      'quote.opt5': 'Consulta de Soporte IT Remoto ($49)',
      'quote.zoneLabel': '2. Modalidad y Zona de Atención',
      'quote.zoneRemote': 'Remoto / Entrega en Taller',
      'quote.zoneIrving': 'A Domicilio Irving / Las Colinas',
      'quote.zoneDfw': 'Traslado DFW Extendido',
      'quote.addonsLabel': '3. Extras Opcionales',
      'quote.addonPriority': 'Atención Prioritaria el Mismo Día',
      'quote.addonBackup': 'Respaldo Completo y Verificación de Disco',
      'quote.addonThermal': 'Pasta Térmica y Limpieza Profunda',
      'quote.hudHead': 'COTIZADOR // EN VIVO',
      'quote.noFees': '$0 CARGOS OCULTOS',
      'quote.totalLabel': 'TOTAL ESTIMADO (MANO DE OBRA)',
      'quote.baseRow': 'Servicio Base:',
      'quote.dispatchRow': 'Traslado / Zona:',
      'quote.addonsRow': 'Extras Seleccionados:',
      'quote.applyBtn': 'Fijar Cotización y Reservar Cita →',
      'quote.note': 'Las piezas de hardware (si se requieren) se cotizan aparte al costo exacto antes de comprar.',
      'book.kicker': '// DESPACHO AUTOMATIZADO DE CITAS',
      'book.heading': 'Programa un Diagnóstico o Servicio',
      'book.subPre': 'Elige una fecha para ver disponibilidad en vivo. ¿Urgencia? Llama o envía SMS al',
      'book.subPost': 'directamente.',
      'book.sumSvc': 'SERVICIO:',
      'book.sumWin': 'HORARIO:',
      'book.step1': 'PASO 01 // SERVICIO Y HORARIO',
      'book.lblService': 'Selecciona el Servicio',
      'book.lblDate': 'Elige Fecha Preferida',
      'book.errDate': '❌ Por favor selecciona una fecha válida.',
      'book.lblSlots': 'Horarios Disponibles',
      'book.tzLocalBtn': 'Tu Hora',
      'book.tzHostBtn': 'Irving (CT)',
      'book.slotPrompt': 'Selecciona una fecha arriba para cargar horarios...',
      'book.step2': 'PASO 02 // DATOS DE CONTACTO',
      'book.lblName': 'Nombre Completo',
      'book.errName': '❌ Por favor ingresa tu nombre completo.',
      'book.lblPhone': 'Teléfono (Llamada o SMS)',
      'book.phoneHint': 'Formato: número de EE. UU. de 10 dígitos para confirmación por SMS',
      'book.errPhone': '❌ Ingresa un teléfono válido para confirmar tu cita.',
      'book.lblEmail': 'Correo Electrónico (Opcional)',
      'book.phEmail': 'tu@correo.com (para factura digital)',
      'book.lblAddress': 'Dirección de Servicio (Opcional si es Remoto)',
      'book.phAddress': 'Dirección en Irving / Las Colinas / DFW',
      'book.lblDevice': 'Modelo del Equipo (Opcional)',
      'book.lblIssue': 'Describe el Problema',
      'faq.q1': '¿Dónde puedo encontrar soporte IT y reparación de laptops confiables en Irving, TX?',
      'faq.q2': '¿Cuánto cuesta la reparación de computadoras o el soporte IT en Irving?',
      'faq.q3': '¿Reparan laptops (pantallas, baterías, arranque lento)?',
      'faq.q4': '¿Ofrecen soporte IT presencial el mismo día en Las Colinas y DFW?',
      'book.opt1': 'Reparación de Laptops y Computadoras ($69–$99)',
      'book.opt2': 'Mejora de SSD / RAM ($99 + piezas)',
      'book.opt3': 'Soporte IT para Hogar y Pequeña Empresa y Wi-Fi ($129)',
      'book.opt4': 'Armado de PC / Estación de Trabajo Personalizada ($149)',
      'book.opt5': 'Consulta de Soporte IT Remoto ($49)',
      'book.phName': 'Juan Pérez',
      'book.phDevice': 'p. ej. Dell Inspiron 15, PC personalizada',
      'quote.tag': 'Cotización Estimada',
      'quote.tagZone': 'Zona',
      'quote.tagAddons': 'Complementos',
      'quote.tagNone': 'Ninguno',
      'faq.kicker': '// PREGUNTAS FRECUENTES',
      'faq.title': 'Preguntas Frecuentes de Soporte IT y Reparación de Laptops en Irving',
      'faq.a1a': 'Irving Computer & Tech Support ofrece soporte IT presencial y remoto directo, dirigido por ingenieros, y reparación de laptops en Irving, Las Colinas, Coppell, Valley Ranch y DFW. Generalmente respondemos el mismo día por llamada o SMS al (972) 445-7413, o puedes ',
      'faq.a1l': 'agendar una cita en línea',
      'faq.a1b': ' con precios fijos por adelantado.',
      'faq.a2a': 'El precio de mano de obra es transparente y se cotiza antes de comenzar: $49 por una consulta remota de soporte IT, $69–$99 por diagnóstico o reparación de laptops y computadoras, $99+ de mano de obra por mejoras de velocidad de SSD/RAM, $129 fijos por soporte IT para hogar o pequeña empresa y configuración de red Wi-Fi 6/6E mesh, y $149 por armado de estaciones de trabajo personalizadas. Consulta tu total exacto en el ',
      'faq.a2l': 'Cotizador en vivo',
      'faq.a2b': '.',
      'faq.a4a': 'Con frecuencia sí, según disponibilidad en tardes y fines de semana. El servicio presencial tiene $0 de cargo por traslado en Irving y Las Colinas, +$20 en el área extendida de DFW (Coppell, Valley Ranch, Dallas y ciudades cercanas), y un complemento opcional de +$30 por despacho prioritario el mismo día cuando hay horarios abiertos. Revisa los horarios disponibles en tiempo real en nuestro ',
      'faq.a4l': 'programador de citas en línea',
      'faq.a4b': '.',
      'faq.a3': 'Sí. Realizamos diagnóstico de hardware de laptops, reemplazo de pantallas rotas y baterías, mejoras de velocidad con SSD NVMe y RAM, servicio por sobrecalentamiento y pasta térmica, e instalaciones limpias de Windows o Linux. Ofrecemos clonación y respaldo de sistemas en discos sanos; no realizamos recuperación física ni forense de datos en discos con fallas mecánicas.',
      'book.privA': 'Tus datos de contacto se usan únicamente para programar tu servicio — consulta nuestra ',
      'book.privL': 'Política de Privacidad',
      'book.privB': '.',
      'quote.zone.remote': 'remoto',
      'quote.zone.irving': 'Irving / Las Colinas',
      'quote.zone.dfw': 'DFW extendido',
      'book.phIssue': '¿Qué síntomas notas? (Pantalla azul, lentitud, sin Wi-Fi, etc.)',
      'book.errIssue': '❌ Describe brevemente los síntomas o el servicio requerido.',
      'book.submit': 'Confirmar y Enviar Cita',
      'book.successTitle': '¡Cita Confirmada!',
      'book.successDesc': 'Tu ticket fue enviado a despacho. Hugo te enviará un mensaje de texto a tu número antes de tu horario.',
      'book.done': 'Listo',
      'pedigree.kicker': '// INTEGRIDAD DE INGENIERÍA',
      'pedigree.title': 'Nivel Empresarial. Trato Cercano.',
      'pedigree.p1': 'Cuando llamas a una gran tienda comercial, tu equipo termina con un empleado siguiendo un guion básico. En Irving Computer & Tech Support, tus sistemas son diagnosticados por un especialista activo en infraestructura y seguridad.',
      'pedigree.p2': '¿Buscas mi arquitectura de seguridad empresarial, DaedalusX64 o telemetría MCP en el borde?',
      'pedigree.link': 'Ver Portafolio Principal y Laboratorio →',
      'guides.kicker': '// GUÍAS HONESTAS DE COSTOS Y DIAGNÓSTICO EN DFW',
      'guides.heading': 'Listas de Diagnóstico y Costos Reales de Reparación',
      'guides.g1Num': 'GUÍA 01 // DIAGNÓSTICO DE PC LENTA',
      'guides.g1Title': '¿Por Qué Mi PC Está Tan Lenta? 5 Causas Reales',
      'guides.g1Desc': 'Síntomas en el Administrador de Tareas, rangos de precios fijos en DFW ($49–$99 + piezas al costo) y cuándo no conviene gastar en reparar.',
      'guides.g1Cta': 'Leer Guía de PC Lenta (EN) →',
      'guides.g2Num': 'GUÍA 02 // QUIOSCOS Y PANTALLAS 24/7',
      'guides.g2Title': '¿Rescatar o Reemplazar? PCs de Quioscos y Señalización',
      'guides.g2Desc': 'Comparativa de costos para 10/40/100 equipos entre reemplazo total de hardware y rescate seguro con Linux LTS aislado.',
      'guides.g2Cta': 'Ver Costos de Quioscos (EN) →',
      'guides.g3Num': 'GUÍA 03 // COSTOS IT PARA PYMES',
      'guides.g3Title': 'Precio Fijo vs. Contratos Mensuales MSP en DFW',
      'guides.g3Desc': 'Lo que pagan realmente las oficinas en DFW, lo que ocultan los contratos MSP y cuándo sí conviene contratar un MSP mensual.',
      'guides.g3Cta': 'Comparar Precio Fijo vs. MSP (EN) →',
      'footer.serving': 'Sirviendo a Irving, Las Colinas, Coppell, Dallas, Arlington, Fort Worth y el Metroplex de DFW — en español e inglés.',
      'footer.hours': 'Horario: Lun–Vie: Tardes con cita (6:30–8:00 PM) | Sáb–Dom: 10:00 AM – 6:00 PM',
      'footer.maps': 'Encuéntranos en Google Maps',
      'dyn.pickSlot': 'elige horario',
      'dyn.selectWindow': 'Selecciona fecha y horario',
      'dyn.checkingSlots': 'Consultando horario en vivo...',
      'dyn.securing': 'Confirmando Cita...',
      'dyn.tzHostOnly': 'Horarios en hora de Irving, TX (CT)',
      'dyn.tzShowingLocal': 'Mostrando tu hora',
      'dyn.tzShowingHost': 'Mostrando Irving, TX (CT)',
      'dyn.tzHostRef': 'Sede: Irving, TX (CT)',
      'dyn.tzLocalRef': 'Tu zona',
      'dyn.dayNext': 'día siguiente',
      'dyn.dayPrev': 'día anterior'
    }
  };

  let currentLang = 'en';
  function t(key) {
    return (I18N[currentLang] && I18N[currentLang][key]) || (I18N.en && I18N.en[key]) || key;
  }

  function setLanguage(lang, persist = false) {
    currentLang = lang === 'es' ? 'es' : 'en';
    document.documentElement.lang = currentLang;
    document.querySelectorAll('.lang-btn[data-lang]').forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-lang') === currentLang ? 'true' : 'false');
    });
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (key && I18N[currentLang][key]) {
        el.textContent = I18N[currentLang][key];
      }
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const key = el.getAttribute('data-i18n-placeholder');
      if (key && I18N[currentLang][key]) {
        el.setAttribute('placeholder', I18N[currentLang][key]);
      }
    });
    const privacyPath = currentLang === 'es' ? '/privacy/es/' : '/privacy/';
    document.querySelectorAll('a[href*="/privacy/"]').forEach((link) => {
      try {
        const url = new URL(link.getAttribute('href'), window.location.href);
        if (
          (url.origin === window.location.origin || url.origin === 'https://daca.me') &&
          url.pathname.startsWith('/privacy/')
        ) {
          link.setAttribute('href', url.origin + privacyPath + url.hash);
        }
      } catch {}
    });
    if (persist) {
      try {
        localStorage.setItem('daca_support_lang', currentLang);
      } catch {}
    }
    updateTzToolbar();
    if (lastFetchedDate && lastFetchedSlots.length > 0) {
      renderSlotButtons(lastFetchedDate, lastFetchedSlots);
    }
    updateBookingSummary();
  }

  document.querySelectorAll('.lang-btn[data-lang]').forEach((btn) => {
    btn.addEventListener('click', () => setLanguage(btn.getAttribute('data-lang'), true));
  });

  // Instant Quote Estimator
  const quoteServiceEl = document.getElementById('quote-service');
  const quoteBaseVal = document.getElementById('quote-base-val');
  const quoteDispatchVal = document.getElementById('quote-dispatch-val');
  const quoteAddonsVal = document.getElementById('quote-addons-val');
  const quoteTotalVal = document.getElementById('quote-total-val');
  const quoteApplyBtn = document.getElementById('quote-apply-btn');

  function getQuoteState() {
    let base = 79;
    let serviceName = 'Computer Repair & Diagnostic';
    if (quoteServiceEl) {
      const opt = quoteServiceEl.options[quoteServiceEl.selectedIndex];
      serviceName = quoteServiceEl.value || serviceName;
      base = parseInt(opt?.getAttribute('data-base') || '79', 10) || 79;
    }
    const checkedDispatch = document.querySelector('input[name="quote_dispatch"]:checked');
    const dispatchFee = parseInt(checkedDispatch?.getAttribute('data-fee') || '0', 10) || 0;
    const dispatchZone = checkedDispatch ? checkedDispatch.value : 'remote';

    let addonsFee = 0;
    const selectedAddons = [];
    document.querySelectorAll('.quote-addon-cb:checked').forEach((cb) => {
      addonsFee += parseInt(cb.getAttribute('data-fee') || '0', 10) || 0;
      selectedAddons.push(cb.value);
    });

    return {
      serviceName,
      base,
      dispatchFee,
      dispatchZone,
      addonsFee,
      selectedAddons,
      total: base + dispatchFee + addonsFee
    };
  }

  function updateQuoteEstimator() {
    const q = getQuoteState();
    if (quoteBaseVal) quoteBaseVal.textContent = `$${q.base}`;
    if (quoteDispatchVal) quoteDispatchVal.textContent = `$${q.dispatchFee}`;
    if (quoteAddonsVal) quoteAddonsVal.textContent = `$${q.addonsFee}`;
    if (quoteTotalVal) quoteTotalVal.textContent = `$${q.total}`;
  }

  if (quoteServiceEl) quoteServiceEl.addEventListener('change', updateQuoteEstimator);
  document.querySelectorAll('input[name="quote_dispatch"], .quote-addon-cb').forEach((el) => {
    el.addEventListener('change', updateQuoteEstimator);
  });

  if (quoteApplyBtn) {
    quoteApplyBtn.addEventListener('click', () => {
      const q = getQuoteState();
      if (serviceSelect) {
        serviceSelect.value = q.serviceName;
        updateBookingSummary();
      }
      const issueEl = document.getElementById('issue_description');
      if (issueEl) {
        const addonsText = q.selectedAddons.length ? q.selectedAddons.join(', ') : t('quote.tagNone');
        const tag = `[${t('quote.tag')}: $${q.total} | ${t('quote.tagZone')}: ${t('quote.zone.' + q.dispatchZone)} | ${t('quote.tagAddons')}: ${addonsText}]`;
        const cleaned = issueEl.value.replace(/\[(?:Quote Estimate|Cotización Estimada):[^\]]*\]\s*/g, '').trim();
        issueEl.value = cleaned ? `${tag}\n${cleaned}` : `${tag} `;
      }
      if (bookingSection) {
        bookingSection.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
        bookingSection.classList.add('is-highlighted');
        setTimeout(() => bookingSection.classList.remove('is-highlighted'), 1600);
        if (dateInput) {
          setTimeout(() => dateInput.focus({ preventScroll: true }), 350);
        }
      }
    });
  }

  function getActiveTimeZone() {
    return isRemoteTimeZone && tzMode === 'local' ? userTimeZone : HOST_TIME_ZONE;
  }

  function updateTzToolbar() {
    if (tzToggle) {
      tzToggle.hidden = !isRemoteTimeZone;
      tzToggle.querySelectorAll('.tz-btn[data-tz-mode]').forEach((btn) => {
        btn.setAttribute('aria-pressed', btn.getAttribute('data-tz-mode') === tzMode ? 'true' : 'false');
      });
    }
    if (!tzIndicator) return;
    if (!isRemoteTimeZone) {
      tzIndicator.textContent = t('dyn.tzHostOnly');
      return;
    }
    if (tzMode === 'local') {
      tzIndicator.textContent = `${t('dyn.tzShowingLocal')} (${userTimeZone}) · ${t('dyn.tzHostRef')}`;
    } else {
      tzIndicator.textContent = `${t('dyn.tzShowingHost')} · ${t('dyn.tzLocalRef')}: ${userTimeZone}`;
    }
  }

  function setTzMode(mode) {
    if (!isRemoteTimeZone) return;
    tzMode = mode === 'host' ? 'host' : 'local';
    updateTzToolbar();
    if (lastFetchedDate && lastFetchedSlots.length > 0) {
      renderSlotButtons(lastFetchedDate, lastFetchedSlots);
    }
    updateBookingSummary();
  }

  if (tzToggle) {
    tzToggle.querySelectorAll('.tz-btn[data-tz-mode]').forEach((btn) => {
      btn.addEventListener('click', () => setTzMode(btn.getAttribute('data-tz-mode')));
    });
  }

  function formatDisplaySlot(dateStr, militaryTime, targetTz) {
    const info = formatSlotInTimeZone(dateStr, militaryTime, targetTz, currentLang);
    const parts = [info.label];
    if (info.tzAbbr) parts.push(info.tzAbbr);
    if (info.dayDelta === 1) parts.push('(+1d)');
    if (info.dayDelta === -1) parts.push('(-1d)');
    return parts.join(' ');
  }

  function updateBookingSummary() {
    if (summaryService && serviceSelect) {
      const selOpt = serviceSelect.options[serviceSelect.selectedIndex];
      summaryService.textContent = (selOpt && selOpt.textContent) || serviceSelect.value || 'Computer Repair & Diagnostic';
    }
    if (summaryWindow) {
      const dateVal = dateInput ? dateInput.value : '';
      const timeVal = selectedTimeInput ? selectedTimeInput.value : '';
      if (dateVal && timeVal) {
        const hostDisplay = formatDisplaySlot(dateVal, timeVal, HOST_TIME_ZONE);
        if (isRemoteTimeZone && tzMode === 'local') {
          const localDisplay = formatDisplaySlot(dateVal, timeVal, userTimeZone);
          summaryWindow.textContent = `${dateVal} @ ${localDisplay} (${hostDisplay} Irving)`;
        } else {
          summaryWindow.textContent = `${dateVal} @ ${hostDisplay}`;
        }
      } else if (dateVal) {
        summaryWindow.textContent = `${dateVal} (${t('dyn.pickSlot')})`;
      } else {
        summaryWindow.textContent = t('dyn.selectWindow');
      }
    }
  }

  function renderSlotButtons(selectedDate, slots) {
    if (!slotsWrapper) return;
    const activeTz = getActiveTimeZone();
    const selectedVal = selectedTimeInput ? selectedTimeInput.value : '';

    // ⚡ Bolt: Batch DOM insertions with DocumentFragment
    const fragment = document.createDocumentFragment();
    slots.forEach((slot) => {
      if (typeof slot !== 'string') return;
      const info = formatSlotInTimeZone(selectedDate, slot, activeTz, currentLang);
      const hostInfo = formatSlotInTimeZone(selectedDate, slot, HOST_TIME_ZONE, currentLang);
      const isSelected = selectedVal === slot;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = isSelected ? 'slot-btn active' : 'slot-btn';
      btn.dataset.slot = slot;
      btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');

      const timeSpan = document.createElement('span');
      timeSpan.textContent = info.label;
      btn.appendChild(timeSpan);

      if (info.dayDelta !== 0) {
        const badge = document.createElement('span');
        badge.className = 'slot-day-badge';
        badge.textContent = info.dayDelta > 0 ? `+${info.dayDelta}d` : `${info.dayDelta}d`;
        btn.appendChild(badge);
      }

      if (isRemoteTimeZone && tzMode === 'local') {
        const dayText = info.dayDelta > 0 ? ` (${t('dyn.dayNext')})` : info.dayDelta < 0 ? ` (${t('dyn.dayPrev')})` : '';
        const localFull = `${info.label}${info.tzAbbr ? ' ' + info.tzAbbr : ''}${dayText}`;
        const hostFull = `${hostInfo.label}${hostInfo.tzAbbr ? ' ' + hostInfo.tzAbbr : ''} Irving, TX`;
        const label = `${localFull} — ${hostFull}`;
        btn.setAttribute('aria-label', label);
        btn.setAttribute('title', label);
      }

      btn.addEventListener('click', () => selectSlot(slot, btn));
      fragment.appendChild(btn);
    });

    slotsWrapper.replaceChildren(fragment);
  }

  try {
    const urlLang = new URLSearchParams(window.location.search).get('lang');
    const pathIsEs = window.location.pathname.startsWith('/support/es');
    const docLangRaw = (document.documentElement.getAttribute('lang') || '').toLowerCase();
    const htmlLang = docLangRaw.startsWith('es') || pathIsEs ? 'es' : 'en';
    const docLang = docLangRaw.startsWith('es') ? 'es' : docLangRaw.startsWith('en') ? 'en' : '';
    const initialLang =
      (urlLang === 'es' || urlLang === 'en' ? urlLang : '') ||
      (pathIsEs ? 'es' : '') ||
      (docLang === 'en' ? 'en' : '') ||
      localStorage.getItem('daca_support_lang') ||
      htmlLang;
    currentLang = initialLang === 'es' ? 'es' : 'en';
    const staticPressed = document.querySelector(`.lang-btn[data-lang="${currentLang}"][aria-pressed="true"]`);
    if (initialLang !== htmlLang || !staticPressed) {
      setLanguage(currentLang, false);
    } else if (!docLangRaw) {
      document.documentElement.lang = currentLang;
    }
  } catch {}
  updateTzToolbar();
  const hasDefaultQuote =
    quoteTotalVal &&
    quoteTotalVal.textContent === '$79' &&
    (!quoteServiceEl || quoteServiceEl.selectedIndex === 0) &&
    !document.querySelector('.quote-addon-cb:checked') &&
    document.getElementById('quote-dispatch-remote')?.checked;
  if (!hasDefaultQuote) {
    updateQuoteEstimator();
  }

  if (serviceSelect) {
    serviceSelect.addEventListener('change', updateBookingSummary);
  }

  document.querySelectorAll('[data-select-service]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const targetService = btn.getAttribute('data-select-service');
      if (serviceSelect && targetService) {
        serviceSelect.value = targetService;
        updateBookingSummary();
      }
      if (bookingSection) {
        e.preventDefault();
        bookingSection.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
        bookingSection.classList.add('is-highlighted');
        setTimeout(() => bookingSection.classList.remove('is-highlighted'), 1600);
        if (dateInput) {
          setTimeout(() => dateInput.focus({ preventScroll: true }), 350);
        }
      }
    });
  });

  const progressEl = document.getElementById('scroll-progress');
  const supportsScrollTimeline = typeof CSS !== 'undefined' && typeof CSS.supports === 'function' && CSS.supports('animation-timeline', 'scroll()');
  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (progressEl && !supportsScrollTimeline && !prefersReduced) {
    let ticking = false;
    window.addEventListener('scroll', () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
          const pct = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
          progressEl.style.transform = `scaleX(${pct})`;
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
  }

  function selectSlot(slotValue, activeBtn) {
    if (!slotsWrapper || !selectedTimeInput) return;
    slotsWrapper.querySelectorAll('.slot-btn').forEach((btn) => {
      const isSelected = btn === activeBtn;
      btn.classList.toggle('active', isSelected);
      btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
    });
    selectedTimeInput.value = slotValue;
    setFeedback('', 'info');
    updateBookingSummary();
  }

  const HOLIDAY_CLOSURES = new Set(['2026-12-24', '2026-12-25', '2026-12-31', '2027-01-01']);

  function getHolidayClosureMessage() {
    return currentLang === 'es'
      ? 'Cerrado por días festivos (24–25 de dic, 31 de dic y 1 de ene). Selecciona otra fecha.'
      : 'Closed for holiday hours (Dec 24–25, Dec 31 & Jan 1). Please choose another date.';
  }

  async function fetchAvailabilityForDate(selectedDate, externalSignal) {
    if (!selectedDate || !/^\d{4}-\d{2}-\d{2}$/.test(selectedDate)) {
      return { available: false, slots: [], reason: 'Please provide a valid date in YYYY-MM-DD format.' };
    }

    lastFetchedDate = '';
    lastFetchedSlots = [];
    if (selectedTimeInput) selectedTimeInput.value = '';

    if (HOLIDAY_CLOSURES.has(selectedDate)) {
      const reason = getHolidayClosureMessage();
      renderSlotStatus(`⚠️ ${reason}`, true);
      return { available: false, slots: [], reason };
    }

    renderSlotStatus(t('dyn.checkingSlots'), false);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);
    if (externalSignal) {
      if (externalSignal.aborted) {
        clearTimeout(timeoutId);
        controller.abort();
      } else {
        externalSignal.addEventListener('abort', () => controller.abort(), { once: true });
      }
    }

    try {
      const res = await fetch(`/api/availability?date=${encodeURIComponent(selectedDate)}`, {
        method: 'GET',
        headers: { 'Accept': 'application/json' },
        signal: controller.signal
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data = await res.json();
      if (!data || typeof data !== 'object') {
        throw new Error('Invalid schedule payload');
      }

      if (!data.available || !Array.isArray(data.slots) || data.slots.length === 0) {
        const reason = typeof data.reason === 'string' && data.reason
          ? data.reason
          : 'No available slots for this date. Please choose another day.';
        renderSlotStatus(`⚠️ ${reason}`, true);
        return { available: false, slots: [], reason };
      }

      lastFetchedDate = selectedDate;
      lastFetchedSlots = data.slots.filter((s) => typeof s === 'string');
      renderSlotButtons(lastFetchedDate, lastFetchedSlots);
      return { available: true, date: selectedDate, slots: lastFetchedSlots };
    } catch (err) {
      renderSlotStatus('Error loading schedule. Please text (972) 445-7413 directly.', true);
      if (externalSignal && externalSignal.aborted) {
        throw err;
      }
      return {
        available: false,
        slots: [],
        error: 'Unable to load live schedule. Please call or text (972) 445-7413.'
      };
    } finally {
      clearTimeout(timeoutId);
    }
  }

  async function submitBookingPayload(payload) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);
    try {
      const res = await fetch('/api/book', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal
      });
      const result = await res.json();
      if (!result || typeof result !== 'object') {
        throw new Error('Invalid booking response');
      }
      return result;
    } finally {
      clearTimeout(timeoutId);
    }
  }

  function getHostTodayIso() {
    const nowMs = Date.now();
    try {
      if (
        typeof Temporal !== 'undefined' &&
        Temporal.Instant &&
        typeof Temporal.Instant.fromEpochMilliseconds === 'function'
      ) {
        return Temporal.Instant.fromEpochMilliseconds(nowMs)
          .toZonedDateTimeISO(HOST_TIME_ZONE)
          .toPlainDate()
          .toString();
      }
      const isoLocal = new Intl.DateTimeFormat('en-CA', {
        timeZone: HOST_TIME_ZONE,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      }).format(new Date(nowMs));
      if (/^\d{4}-\d{2}-\d{2}$/.test(isoLocal)) return isoLocal;
    } catch {}
    return new Date(nowMs).toISOString().split('T')[0];
  }

  if (dateInput) {
    dateInput.min = getHostTodayIso();

    dateInput.addEventListener('change', (e) => {
      const selectedDate = e.target.value;
      updateBookingSummary();
      if (!selectedDate) return;
      fetchAvailabilityForDate(selectedDate);
    });
  }

  if (bookingForm) {
    bookingForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      setFeedback('', 'info');

      const serviceType = document.getElementById('service_type')?.value || '';
      const appointmentDate = dateInput ? dateInput.value : '';
      const appointmentTime = selectedTimeInput ? selectedTimeInput.value : '';
      const clientName = document.getElementById('client_name')?.value.trim() || '';
      const clientPhone = document.getElementById('client_phone')?.value.trim() || '';
      const clientEmail = document.getElementById('client_email')?.value.trim() || '';
      const clientAddress = document.getElementById('client_address')?.value.trim() || '';
      const deviceModel = document.getElementById('device_model')?.value.trim() || '';
      const issueDescription = document.getElementById('issue_description')?.value.trim() || '';

      if (HOLIDAY_CLOSURES.has(appointmentDate)) {
        const msg = getHolidayClosureMessage();
        setFeedback(msg, 'error');
        if (event.agentInvoked && typeof event.respondWith === 'function') {
          event.respondWith(Promise.resolve('Validation failed: ' + msg));
        }
        return;
      }

      const missing = [];
      if (!appointmentDate) missing.push('appointment_date (choose a preferred date)');
      if (!appointmentTime) missing.push('appointment_time (select an available time slot)');
      if (!clientName) missing.push('name (enter your full name)');
      if (!clientPhone) missing.push('phone (enter a call or text phone number)');
      if (!issueDescription) missing.push('issue_description (describe the computer or network issue)');

      if (missing.length > 0) {
        const errMsg = !appointmentTime
          ? 'Please select an available appointment time slot before confirming.'
          : 'Please complete all required fields: ' + missing.join(', ');
        setFeedback(errMsg, 'error');
        if (!appointmentTime && slotsWrapper) {
          const firstSlot = slotsWrapper.querySelector('.slot-btn');
          if (firstSlot) firstSlot.focus();
        }
        if (event.agentInvoked && typeof event.respondWith === 'function') {
          event.respondWith(Promise.resolve('Validation failed: ' + missing.join(', ')));
        }
        return;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Securing Appointment...';
      }

      const payload = {
        service_type: serviceType,
        appointment_date: appointmentDate,
        appointment_time: appointmentTime,
        name: clientName,
        phone: clientPhone,
        email: clientEmail,
        address: clientAddress,
        device_model: deviceModel,
        issue_description: issueDescription
      };

      const bookingOperation = (async () => {
        try {
          const result = await submitBookingPayload(payload);
          if (result.success) {
            bookingForm.hidden = true;
            if (successTicket) {
              successTicket.textContent = `Ticket ID: ${result.ticket}`;
            }
            if (bookingSuccess) {
              bookingSuccess.hidden = false;
              bookingSuccess.focus();
            }
            return {
              status: 'confirmed',
              ticket: result.ticket,
              appointment_date: appointmentDate,
              appointment_time: appointmentTime
            };
          } else {
            const errText = 'Booking error: ' + (result.error || 'Please call or text (972) 445-7413 directly.');
            setFeedback(errText, 'error');
            if (submitBtn) {
              submitBtn.disabled = false;
              submitBtn.textContent = 'Confirm & Dispatch Appointment';
            }
            return { error: errText };
          }
        } catch {
          const netErr = 'Connection error while securing appointment. Please call or text (972) 445-7413.';
          setFeedback(netErr, 'error');
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Confirm & Dispatch Appointment';
          }
          return { error: netErr };
        }
      })();

      if (event.agentInvoked && typeof event.respondWith === 'function') {
        event.respondWith(bookingOperation);
      }
    });
  }

  // 🤖 WebMCP Imperative Tool Registration (document.modelContext)
  const mc = (typeof document !== 'undefined' && document.modelContext) ||
    (typeof navigator !== 'undefined' && navigator.modelContext);
  if (mc && typeof mc.registerTool === 'function') {
    const webMcpController = new AbortController();
    const registerSupportTools = () => {
      try {
        mc.registerTool({
          name: 'check_support_availability',
          description: 'Checks live technician appointment availability for a specific date and populates the page time-slot selector. Use before booking an appointment.',
          inputSchema: {
            type: 'object',
            properties: {
              date: {
                type: 'string',
                description: 'Preferred appointment date in YYYY-MM-DD format.'
              }
            },
            required: ['date']
          },
          execute: async ({ date } = {}, { signal } = {}) => {
            if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
              return { error: 'Pass a valid date in YYYY-MM-DD format.' };
            }
            if (dateInput) {
              dateInput.value = date;
            }
            return await fetchAvailabilityForDate(date, signal);
          },
          annotations: { readOnlyHint: true }
        }, { signal: webMcpController.signal });
      } catch (e) {
        console.error('Failed to register support WebMCP tool:', e);
      }
    };

    if (typeof window !== 'undefined' && typeof window.requestIdleCallback !== 'undefined') {
      window.requestIdleCallback(registerSupportTools);
    } else {
      setTimeout(registerSupportTools, 0);
    }
  }
})();
