// =================================================================
// Global Command Palette (Ctrl+K / Cmd+K) — Native <dialog> Top-Layer Engine
// Sentinel Hardened: Zero innerHTML, CSP script-src 'self' compatible
// =================================================================
(function () {
  'use strict';

  if (typeof document === 'undefined' || typeof window === 'undefined') return;

  function ensureEinkStylesheet() {
    const search = window.location.search || '';
    const ua = (window.navigator && window.navigator.userAgent) || '';
    const isQueryEink =
      search.includes('eink=1') && new URLSearchParams(search).get('eink') === '1';
    const isKindleUa = /\bKindle\b/i.test(ua) && !/\bKindle\s+Fire\b/i.test(ua);
    if (!isQueryEink && !isKindleUa) return;
    if (document.querySelector('link[rel="stylesheet"][href="/assets/eink.css"]')) return;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = '/assets/eink.css';
    (document.head || document.documentElement).appendChild(link);
  }
  ensureEinkStylesheet();

  let supportsDisplayTransition;
  function canTransitionDisplay() {
    if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
    if (!window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) {
      return false;
    }
    const probe = document.createElement('div');
    probe.style.setProperty('transition', 'display 1s allow-discrete', 'important');
    probe.style.display = 'block';
    document.body.appendChild(probe);
    getComputedStyle(probe).display;
    probe.style.display = 'none';
    supportsDisplayTransition = getComputedStyle(probe).display === 'block';
    probe.remove();
    return supportsDisplayTransition;
  }

  function supportsTopLayerExit() {
    return Boolean(window.CSS?.supports?.('overlay', 'auto') && canTransitionDisplay());
  }

  async function closeTopLayer(dialog, immediate = false) {
    if (!dialog || !dialog.open) return;
    if (!immediate && !supportsTopLayerExit()) {
      dialog.setAttribute('data-closing', '');
      const animations = typeof dialog.getAnimations === 'function'
        ? dialog.getAnimations({ subtree: true })
        : [];
      if (animations.length > 0) {
        await Promise.race([
          Promise.allSettled(animations.map((a) => a.finished)),
          new Promise((r) => setTimeout(r, 400)),
        ]);
      }
      if (!dialog.hasAttribute('data-closing')) return;
      dialog.removeAttribute('data-closing');
    } else {
      dialog.removeAttribute('data-closing');
    }
    dialog.close();
  }

  function getCommands() {
    const path = window.location.pathname || '/';
    const isSupport = path.includes('/support');
    const isDaedalus = path.includes('/DaedalusX64');
    const isRoot = !isSupport && !isDaedalus;

    const commands = [];

    if (isRoot) {
      commands.push(
        { group: 'ON THIS PAGE', label: 'Inspect Fleet Node Telemetry (NODE-01 Cluster HA)', hint: 'dialog', action: () => document.querySelector('[data-inspect-node="node-01"]')?.click() },
        { group: 'ON THIS PAGE', label: 'Open Live Edge & MCP Terminal', hint: '#command-deck', href: '#command-deck' },
        {
          group: 'ON THIS PAGE',
          label: 'Run Live Edge Telemetry Ping',
          hint: './ping_edge_telemetry.sh',
          action: () => {
            const deck = document.getElementById('command-deck');
            if (deck && typeof deck.scrollIntoView === 'function') {
              deck.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
            }
            const b = document.getElementById('hud-ping-btn');
            if (b) b.click();
          }
        },
        { group: 'ON THIS PAGE', label: 'Copy MCP Discovery cURL', hint: 'clipboard', action: async () => { try { await navigator.clipboard?.writeText('curl -s https://daca.me/.well-known/mcp.json'); } catch {} } },
        { group: 'ON THIS PAGE', label: 'Jump to Core Expertise', hint: '#services', href: '#services' },
        { group: 'ON THIS PAGE', label: 'Jump to Workstations', hint: '#pc-builds', href: '#pc-builds' },
        { group: 'ON THIS PAGE', label: 'Jump to Architecture Case Studies', hint: '#case-studies', href: '#case-studies' },
        { group: 'ON THIS PAGE', label: 'Jump to System Automation (win_maintenance_routine.ps1)', hint: '#tools', href: '#tools' },
        { group: 'ON THIS PAGE', label: 'Jump to Track Record', hint: '#about', href: '#about' },
        { group: 'ON THIS PAGE', label: 'Jump to Contact & Dispatch', hint: '#contact', href: '#contact' }
      );
    } else if (isSupport) {
      commands.push(
        { group: 'DFW DISPATCH', label: 'Jump to Live Booking Engine', hint: '#book', href: '#book' },
        { group: 'DFW DISPATCH', label: 'Book: Computer Repair & Crash Recovery ($69–$99)', hint: 'select', action: () => document.querySelector('[data-select-service="Computer Repair & Diagnostic"]')?.click() },
        { group: 'DFW DISPATCH', label: 'Book: SSD / RAM Speed Upgrade ($99 + parts)', hint: 'select', action: () => document.querySelector('[data-select-service="SSD / RAM Hardware Upgrade"]')?.click() },
        { group: 'DFW DISPATCH', label: 'Book: Wi-Fi & Mesh Network Setup ($129)', hint: 'select', action: () => document.querySelector('[data-select-service="Wi-Fi & Mesh Network Setup"]')?.click() },
        { group: 'DFW DISPATCH', label: 'Book: Workstations & Custom Builds ($149)', hint: 'select', action: () => document.querySelector('[data-select-service="Custom PC / Workstation Build"]')?.click() },
        { group: 'DFW DISPATCH', label: 'Call Irving Computer & Tech Support: (972) 445-7413', hint: 'tel:', href: 'tel:9724457413' }
      );
    } else if (isDaedalus) {
      commands.push(
        { group: 'EXHIBITS', label: '00 // Interactive N64 Combiner Playground', hint: '#combiner-lab', href: '#combiner-lab' },
        { group: 'EXHIBITS', label: 'Exhibit 01: Kokiri Sword Blade (Zelda OOT)', hint: '#exhibit-1', href: '#exhibit-1' },
        { group: 'EXHIBITS', label: 'Exhibit 02: Cuccos & Hilt (Zelda OOT)', hint: '#exhibit-2', href: '#exhibit-2' },
        { group: 'EXHIBITS', label: 'Exhibit 03: Alpha Channel & Blend Exploration', hint: '#exhibit-3', href: '#exhibit-3' },
        { group: 'EXHIBITS', label: 'Exhibit 04: Partial-Flashing Bomb (Smash Bros)', hint: '#exhibit-4', href: '#exhibit-4' },
        { group: 'EXHIBITS', label: 'Win32 MinPSPw Developer Toolchain Readme', hint: '#docs', href: '#docs' }
      );
    }

    commands.push(
      { group: 'ROUTES', label: 'Main Systems Lab (daca.me)', hint: '/', href: '/' },
      { group: 'ROUTES', label: 'Irving & DFW Tech Support Storefront', hint: '/support/', href: '/support/' },
      { group: 'ROUTES', label: 'DaedalusX64 N64 Microcode Lab', hint: '/DaedalusX64/', href: '/DaedalusX64/' },
      { group: 'ROUTES', label: 'Admin Dispatch CRM', hint: '/admin/', href: '/admin/' }
    );

    return commands;
  }

  function createFooterKeycapItem(keyText, labelText) {
    const item = document.createElement('span');
    item.className = 'cmd-foot-item';

    const kbd = document.createElement('kbd');
    kbd.className = 'cmd-kbd';
    kbd.textContent = keyText;

    const label = document.createElement('span');
    label.className = 'cmd-foot-label';
    label.textContent = labelText;

    item.appendChild(kbd);
    item.appendChild(label);
    return item;
  }

  function getPaletteStrings() {
    const isEs = (document.documentElement.lang || '').toLowerCase().startsWith('es');
    if (isEs) {
      return {
        title: 'daca.me // Paleta de Comandos',
        close: 'Cerrar Paleta de Comandos',
        placeholder: 'Escribe un comando, ruta o sección...',
        filterLabel: 'Filtrar comandos',
        listLabel: 'Comandos disponibles',
        nav: 'Navegar',
        open: 'Abrir',
        closeKey: 'Cerrar',
        cmdSingular: ' COMANDO',
        cmdPlural: ' COMANDOS',
        matchSingular: ' COINCIDENCIA',
        matchPlural: ' COINCIDENCIAS',
        empty: 'No se encontraron comandos.',
      };
    }
    return {
      title: 'daca.me // Command Palette',
      close: 'Close Command Palette',
      placeholder: 'Type a command, route, or section...',
      filterLabel: 'Filter commands',
      listLabel: 'Available Commands',
      nav: 'Navigate',
      open: 'Open',
      closeKey: 'Close',
      cmdSingular: ' COMMAND',
      cmdPlural: ' COMMANDS',
      matchSingular: ' MATCH',
      matchPlural: ' MATCHES',
      empty: 'No matching commands found.',
    };
  }

  const PREFETCH_ROUTES = new Set([
    '/',
    '/support/',
    '/support/es/',
    '/privacy/',
    '/privacy/es/',
    '/DaedalusX64/',
  ]);

  function initIntentPrefetch() {
    if (typeof document === 'undefined' || !document.head) return;
    const prefetched = new Set();

    function maybePrefetch(target) {
      if (!target || typeof target.closest !== 'function') return;
      const link = target.closest('a[href]');
      if (!link) return;
      const conn = navigator.connection;
      if (conn && (conn.saveData || /2g/.test(conn.effectiveType || ''))) return;

      let url;
      try {
        url = new URL(link.getAttribute('href'), window.location.origin);
      } catch {
        return;
      }
      if (url.origin !== window.location.origin) return;
      const pathname = url.pathname;
      if (pathname === window.location.pathname) return;
      if (!PREFETCH_ROUTES.has(pathname) || prefetched.has(pathname)) return;

      prefetched.add(pathname);
      const hint = document.createElement('link');
      hint.rel = 'prefetch';
      hint.href = pathname;
      document.head.appendChild(hint);
    }

    document.addEventListener('pointerover', (e) => maybePrefetch(e.target), { passive: true });
    document.addEventListener('focusin', (e) => maybePrefetch(e.target), { passive: true });
  }

  function initCommandPalette() {
    let paletteApi = null;

    function ensurePalette() {
      if (paletteApi) return paletteApi;

      const existing = document.getElementById('cmd-palette');
      if (existing) {
        paletteApi = {
          dialog: existing,
          open: () => { if (!existing.open) existing.showModal(); },
          close: (immediate) => closeTopLayer(existing, immediate),
        };
        return paletteApi;
      }

      const dialog = document.createElement('dialog');
      dialog.id = 'cmd-palette';
      dialog.className = 'cmd-palette';
      dialog.setAttribute('closedby', 'any');
      dialog.setAttribute('aria-labelledby', 'cmd-palette-title');

      const header = document.createElement('div');
      header.className = 'cmd-palette-head';

      const title = document.createElement('h2');
      title.id = 'cmd-palette-title';
      title.className = 'cmd-palette-title';

      const headMeta = document.createElement('div');
      headMeta.className = 'cmd-palette-head-meta';

      const countBadge = document.createElement('span');
      countBadge.id = 'cmd-palette-count';
      countBadge.className = 'cmd-palette-count';
      countBadge.setAttribute('role', 'status');
      countBadge.setAttribute('aria-live', 'polite');
      countBadge.setAttribute('aria-atomic', 'true');
      countBadge.dataset.filtered = 'false';

      const closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'cmd-palette-close';
      closeBtn.textContent = 'ESC';

      headMeta.appendChild(countBadge);
      headMeta.appendChild(closeBtn);
      header.appendChild(title);
      header.appendChild(headMeta);

      const searchWrap = document.createElement('div');
      searchWrap.className = 'cmd-palette-search-wrap';

      const promptSpan = document.createElement('span');
      promptSpan.className = 'cmd-palette-prompt';
      promptSpan.setAttribute('aria-hidden', 'true');
      promptSpan.textContent = '>';

      const input = document.createElement('input');
      input.type = 'search';
      input.id = 'cmd-palette-input';
      input.className = 'cmd-palette-input';
      input.setAttribute('aria-controls', 'cmd-palette-list');
      input.setAttribute('autocomplete', 'off');
      input.autofocus = true;

      searchWrap.appendChild(promptSpan);
      searchWrap.appendChild(input);

      const list = document.createElement('ul');
      list.id = 'cmd-palette-list';
      list.className = 'cmd-palette-list';
      list.setAttribute('role', 'listbox');

      const footer = document.createElement('div');
      footer.className = 'cmd-palette-foot';

      const legend = document.createElement('div');
      legend.className = 'cmd-foot-legend';
      footer.appendChild(legend);

      function applyPaletteLocale() {
        const s = getPaletteStrings();
        title.textContent = s.title;
        closeBtn.setAttribute('aria-label', s.close);
        closeBtn.setAttribute('title', s.close);
        input.placeholder = s.placeholder;
        input.setAttribute('aria-label', s.filterLabel);
        list.setAttribute('aria-label', s.listLabel);
        legend.replaceChildren(
          createFooterKeycapItem('↑↓', s.nav),
          createFooterKeycapItem('↵', s.open),
          createFooterKeycapItem('ESC', s.closeKey)
        );
        if (!dialog.open) {
          countBadge.textContent = '0' + s.cmdPlural;
        }
        return s;
      }

      applyPaletteLocale();

      dialog.appendChild(header);
      dialog.appendChild(searchWrap);
      dialog.appendChild(list);
      dialog.appendChild(footer);
      document.body.appendChild(dialog);

      let filtered = [];
      let activeIdx = 0;
      let lastTrigger = null;
      let suppressFocusRestore = false;

      function updateCountTelemetry(totalCount, matchCount, hasQuery) {
        const s = getPaletteStrings();
        if (!hasQuery) {
          countBadge.dataset.filtered = 'false';
          countBadge.removeAttribute('data-zero');
          countBadge.textContent = totalCount + (totalCount === 1 ? s.cmdSingular : s.cmdPlural);
        } else {
          countBadge.dataset.filtered = 'true';
          if (matchCount === 0) {
            countBadge.setAttribute('data-zero', '');
          } else {
            countBadge.removeAttribute('data-zero');
          }
          countBadge.textContent = matchCount + (matchCount === 1 ? s.matchSingular : s.matchPlural);
        }
      }

      function executeCommand(cmd) {
        if (!cmd) return;
        suppressFocusRestore = true;
        closeTopLayer(dialog).then(() => {
          suppressFocusRestore = false;
          if (typeof cmd.action === 'function') {
            cmd.action();
          } else if (cmd.href) {
            if (cmd.href.startsWith('#')) {
              const target = document.querySelector(cmd.href);
              if (target) {
                target.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
              }
            } else {
              window.location.href = cmd.href;
            }
          }
        });
      }

      function renderList(query) {
        const s = getPaletteStrings();
        const q = (query || '').trim().toLowerCase();
        const all = getCommands();
        filtered = q
          ? all.filter((c) => c.label.toLowerCase().includes(q) || c.group.toLowerCase().includes(q) || (c.hint && c.hint.toLowerCase().includes(q)))
          : all;

        updateCountTelemetry(all.length, filtered.length, q.length > 0);

        if (activeIdx >= filtered.length) activeIdx = 0;
        list.replaceChildren();

        if (filtered.length === 0) {
          input.removeAttribute('aria-activedescendant');
          const empty = document.createElement('li');
          empty.className = 'cmd-palette-empty';
          empty.textContent = s.empty;
          list.appendChild(empty);
          return;
        }

        const frag = document.createDocumentFragment();
        filtered.forEach((cmd, idx) => {
          const li = document.createElement('li');
          const optId = 'cmd-palette-opt-' + idx;
          li.id = optId;
          li.className = 'cmd-palette-item' + (idx === activeIdx ? ' is-active' : '');
          li.setAttribute('role', 'option');
          li.setAttribute('aria-selected', idx === activeIdx ? 'true' : 'false');

          const left = document.createElement('span');
          left.className = 'cmd-item-left';

          const grp = document.createElement('span');
          grp.className = 'cmd-item-group';
          grp.textContent = cmd.group;

          const lbl = document.createElement('span');
          lbl.className = 'cmd-item-label';
          lbl.textContent = cmd.label;

          left.appendChild(grp);
          left.appendChild(lbl);

          const hint = document.createElement('span');
          hint.className = 'cmd-item-hint';
          hint.textContent = cmd.hint || '';

          li.appendChild(left);
          li.appendChild(hint);

          li.addEventListener('mouseenter', () => {
            activeIdx = idx;
            updateActiveItem();
          });
          li.addEventListener('click', () => executeCommand(cmd));
          frag.appendChild(li);
        });
        list.appendChild(frag);
        input.setAttribute('aria-activedescendant', 'cmd-palette-opt-' + activeIdx);
      }

      function updateActiveItem() {
        const items = list.querySelectorAll('.cmd-palette-item');
        items.forEach((el, i) => {
          const isActive = i === activeIdx;
          el.classList.toggle('is-active', isActive);
          el.setAttribute('aria-selected', isActive ? 'true' : 'false');
          if (isActive) {
            input.setAttribute('aria-activedescendant', el.id);
            if (typeof el.scrollIntoView === 'function') {
              el.scrollIntoView({ block: 'nearest' });
            }
          }
        });
      }

      function openPalette(triggerEl) {
        if (dialog.open) return;
        applyPaletteLocale();
        lastTrigger = triggerEl instanceof HTMLElement
          ? triggerEl
          : (document.activeElement instanceof HTMLElement ? document.activeElement : null);
        suppressFocusRestore = false;
        dialog.removeAttribute('data-closing');
        activeIdx = 0;
        input.value = '';
        renderList('');
        dialog.showModal();
        input.focus();
      }

      closeBtn.addEventListener('click', () => closeTopLayer(dialog));

      dialog.addEventListener('cancel', (event) => {
        event.preventDefault();
        closeTopLayer(dialog);
      });

      dialog.addEventListener('close', () => {
        dialog.returnValue = '';
        if (
          !suppressFocusRestore &&
          lastTrigger &&
          lastTrigger.isConnected &&
          (!document.activeElement || document.activeElement === document.body || document.activeElement === dialog)
        ) {
          lastTrigger.focus({ preventScroll: true });
        }
      });

      if (!('closedBy' in HTMLDialogElement.prototype)) {
        const outside = (e) => {
          if (e.target !== dialog) return false;
          const r = dialog.getBoundingClientRect();
          return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
        };
        let pressedOutside = false;
        dialog.addEventListener('pointerdown', (e) => { pressedOutside = outside(e); });
        dialog.addEventListener('pointerup', (e) => {
          if (pressedOutside && outside(e)) closeTopLayer(dialog);
        });
      }

      input.addEventListener('input', () => {
        activeIdx = 0;
        renderList(input.value);
      });

      input.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown' && filtered.length > 0) {
          e.preventDefault();
          activeIdx = (activeIdx + 1) % filtered.length;
          updateActiveItem();
        } else if (e.key === 'ArrowUp' && filtered.length > 0) {
          e.preventDefault();
          activeIdx = (activeIdx - 1 + filtered.length) % filtered.length;
          updateActiveItem();
        } else if (e.key === 'Enter' && filtered[activeIdx]) {
          e.preventDefault();
          executeCommand(filtered[activeIdx]);
        }
      });

      paletteApi = {
        dialog,
        open: openPalette,
        close: (immediate) => closeTopLayer(dialog, immediate),
      };
      return paletteApi;
    }

    document.addEventListener('click', (e) => {
      const btn = e.target && typeof e.target.closest === 'function'
        ? e.target.closest('[data-open-command-palette]')
        : null;
      if (btn) {
        ensurePalette().open(btn);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && paletteApi && paletteApi.dialog.open) {
        e.preventDefault();
        e.stopImmediatePropagation();
        paletteApi.close(true);
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        const api = ensurePalette();
        if (api.dialog.open) api.close();
        else api.open(document.activeElement);
      }
    }, true);

    initIntentPrefetch();
    initServiceWorker();
    initClientBeacon();
  }

  function getBeaconRefHost() {
    const raw = typeof document.referrer === 'string' ? document.referrer.trim() : '';
    if (!raw) return 'direct';
    try {
      const parsed = new URL(raw);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return 'direct';
      const host = (parsed.hostname || '').toLowerCase().replace(/\.+$/, '');
      if (
        !host ||
        host.length > 120 ||
        /^\d{1,3}(?:\.\d{1,3}){3}$/.test(host) ||
        host.includes(':')
      ) {
        return 'direct';
      }
      return host;
    } catch {
      return 'direct';
    }
  }

  function classifyBeaconClick(target) {
    if (!target || typeof target.closest !== 'function') return null;
    const el = target.closest('a[href], [data-select-service], #booking-form button[type="submit"]');
    if (!el) return null;
    if (el.hasAttribute('data-select-service') || el.matches('#booking-form button[type="submit"]')) {
      return 'book_click';
    }
    const href = (el.getAttribute('href') || '').trim();
    if (!href) return null;
    if (/^(?:tel|sms):/i.test(href)) return 'call_click';
    if (/^mailto:/i.test(href)) return 'email_click';
    if (href === '#book' || /\/support\/(?:es\/)?#book$/i.test(href)) return 'book_click';
    return null;
  }

  function initClientBeacon() {
    if (typeof navigator === 'undefined' || typeof navigator.sendBeacon !== 'function') return;
    const loc = window.location;
    if (!loc || (loc.protocol !== 'https:' && window.__DACA_BEACON_TEST__ !== true)) return;
    const pathname = loc.pathname || '/';
    if (pathname === '/admin' || pathname.startsWith('/admin/')) return;

    function sendHit(eventName) {
      if (navigator.onLine === false) return;
      const curPath = window.location.pathname || '/';
      if (curPath === '/admin' || curPath.startsWith('/admin/')) return;
      try {
        navigator.sendBeacon(
          '/api/beacon',
          JSON.stringify({
            page: curPath.slice(0, 120),
            event: eventName,
            ref: getBeaconRefHost(),
          })
        );
      } catch {
        // Best-effort zero-cookie telemetry; ignore blocked or offline states
      }
    }

    sendHit('pageview');

    if (window.__dacaBeaconClickBound) return;
    window.__dacaBeaconClickBound = true;

    document.addEventListener(
      'click',
      (e) => {
        const eventName = classifyBeaconClick(e.target);
        if (eventName) sendHit(eventName);
      },
      { capture: true, passive: true }
    );
  }

  function initServiceWorker() {
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator) || !navigator.serviceWorker) {
      return;
    }
    const loc = window.location;
    if (!loc) return;
    const isLocalhost = loc.hostname === 'localhost' || loc.hostname === '127.0.0.1';
    if (loc.protocol !== 'https:' && !isLocalhost) return;
    const pathname = loc.pathname || '/';
    if (pathname === '/admin' || pathname.startsWith('/admin/')) return;

    // Respect route-level CSP meta tags (e.g. protected routes still enforcing worker-src 'none')
    const cspMeta = document.head
      ? document.head.querySelector('meta[http-equiv="Content-Security-Policy"]')
      : null;
    if (cspMeta && /worker-src\s+[^;]*'none'/i.test(cspMeta.getAttribute('content') || '')) {
      return;
    }

    const registerWorker = () => {
      try {
        const result = navigator.serviceWorker.register('/sw.js', { scope: '/' });
        if (result && typeof result.catch === 'function') {
          result.catch(() => {});
        }
      } catch {
        // Ignore environments without Service Worker support
      }
    };

    const scheduleRegister = () => {
      if (typeof window.requestIdleCallback === 'function') {
        window.requestIdleCallback(registerWorker, { timeout: 1500 });
      } else {
        setTimeout(registerWorker, 0);
      }
    };

    if (document.readyState === 'complete') {
      scheduleRegister();
    } else {
      window.addEventListener('load', scheduleRegister, { once: true });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCommandPalette);
  } else {
    initCommandPalette();
  }
})();
