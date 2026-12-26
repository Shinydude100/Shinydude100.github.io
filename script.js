// Cryptographically secure buffered random generator (Sentinel + Bolt)
const _secureRandomBuffer = new Uint32Array(256);
let _secureRandomIndex = 256;
function getSecureRandom() {
  const cryptoObj = typeof globalThis !== 'undefined' ? globalThis.crypto : null;
  if (!cryptoObj || typeof cryptoObj.getRandomValues !== 'function') {
    throw new Error('Secure Web Crypto provider is unavailable');
  }
  if (_secureRandomIndex >= 256) {
    cryptoObj.getRandomValues(_secureRandomBuffer);
    _secureRandomIndex = 0;
  }
  return _secureRandomBuffer[_secureRandomIndex++] / 4294967296;
}

window.sysPrefersReducedMotion =
  typeof window !== 'undefined' && window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false;

// Shared Top-Layer <dialog> Exit & Light-Dismiss Helpers
let _supportsDisplayTransition;
function canTransitionDisplay() {
  if (_supportsDisplayTransition !== undefined) return _supportsDisplayTransition;
  if (!window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) {
    return false;
  }
  const probe = document.createElement('div');
  probe.style.setProperty('transition', 'display 1s allow-discrete', 'important');
  probe.style.display = 'block';
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = 'none';
  _supportsDisplayTransition = getComputedStyle(probe).display === 'block';
  probe.remove();
  return _supportsDisplayTransition;
}

function supportsTopLayerExit() {
  return Boolean(window.CSS?.supports?.('overlay', 'auto') && canTransitionDisplay());
}

function bindOutsideDialogDismiss(dialog, onClose, requireDirectTarget) {
  if (typeof HTMLDialogElement === 'undefined' || 'closedBy' in HTMLDialogElement.prototype) return;
  const isOutside = (e) => {
    if (requireDirectTarget && e.target !== dialog) return false;
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  let pressedOutside = false;
  dialog.addEventListener('pointerdown', (e) => {
    pressedOutside = isOutside(e);
  });
  dialog.addEventListener('pointerup', (e) => {
    if (pressedOutside && isOutside(e)) onClose();
  });
}

function hasNativeInvokerCommands() {
  return typeof HTMLButtonElement !== 'undefined' && 'commandForElement' in HTMLButtonElement.prototype;
}

function scheduleIdleWork(fn, timeoutMs = 800) {
  if (typeof window !== 'undefined' && typeof window.requestIdleCallback === 'function') {
    window.requestIdleCallback(fn, { timeout: timeoutMs });
  } else {
    setTimeout(fn, 1);
  }
}

// Inertial Matrix Card Parallax
function initParallaxArchitecture() {
  if (window.sysPrefersReducedMotion) return;
  document.querySelectorAll('.interactive-card').forEach((card) => {
    let isTicking = false;
    card.addEventListener('mousemove', (e) => {
      if (isTicking) return;
      isTicking = true;
      requestAnimationFrame(() => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const normX = (x / rect.width) * 2 - 1;
        const normY = (y / rect.height) * 2 - 1;
        card.style.setProperty('--m-x', `${x}px`);
        card.style.setProperty('--m-y', `${y}px`);
        card.style.transform = `rotateX(${normY * -4}deg) rotateY(${normX * 4}deg) translateZ(5px)`;
        isTicking = false;
      });
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = 'rotateX(0deg) rotateY(0deg) translateZ(0px)';
    });
  });
}

// Terminal Execution & Pre-OS Remediation Visualizer Simulation
function initRescueVisualizer() {
  const grid = document.getElementById('memory-grid');
  const statusTxt = document.getElementById('vis-status-text');
  const progressBar = document.getElementById('vis-progress-bar');
  const logArea = document.getElementById('terminal-log');
  const wmdtScreen = document.getElementById('wmdt-screen');
  const wmdtBar = document.getElementById('wmdt-bar');
  const passPct = document.getElementById('wmdt-pass-pct');
  const overallPct = document.getElementById('wmdt-overall-pct');
  const toolsSection = document.getElementById('tools');
  const pipeSteps = Array.from(document.querySelectorAll('#tools .pipeline-stages .pipe-step'));

  const setActivePipeStage = (stageIndex) => {
    pipeSteps.forEach((step, idx) => {
      step.classList.toggle('is-active-stage', idx === stageIndex);
      step.classList.toggle('is-complete-stage', idx < stageIndex);
    });
  };

  setActivePipeStage(0);
  if (!grid || !statusTxt || !logArea || !wmdtScreen || window.sysPrefersReducedMotion) return;

  const totalNodes = 104;
  const nodes = [];
  let nodesMounted = false;

  const ensureNodesMounted = () => {
    if (nodesMounted) return;
    const fragment = document.createDocumentFragment();
    for (let i = 0; i < totalNodes; i++) {
      const node = document.createElement('div');
      node.className = 'memory-node safe';
      fragment.appendChild(node);
      nodes.push(node);
    }
    grid.appendChild(fragment);
    nodesMounted = true;
  };

  const pendingTimeouts = new Set();
  let activeInterval = 0;
  const canObserve = Boolean(toolsSection && typeof IntersectionObserver === 'function');
  let isSectionRendered = !canObserve;
  let isDocVisible = typeof document === 'undefined' || document.visibilityState === 'visible';
  let isLoopActive = false;

  const scheduleTimeout = (fn, delayMs) => {
    const id = setTimeout(() => {
      pendingTimeouts.delete(id);
      if (isLoopActive) fn();
    }, delayMs);
    pendingTimeouts.add(id);
  };

  const clearAllTimers = () => {
    pendingTimeouts.forEach(clearTimeout);
    pendingTimeouts.clear();
    if (activeInterval) {
      clearInterval(activeInterval);
      activeInterval = 0;
    }
  };

  const appendLog = (text, className = '') => {
    const p = document.createElement('p');
    p.textContent = text;
    if (className) p.className = className;
    logArea.appendChild(p);
    if (logArea.children.length > 5) logArea.removeChild(logArea.firstElementChild);
  };

  const triggerMemoryDiagnostics = () => {
    if (!isLoopActive) return;
    wmdtScreen.classList.add('active');
    let wmdtProgress = 0;
    activeInterval = setInterval(() => {
      if (!isLoopActive) {
        clearAllTimers();
        return;
      }
      wmdtProgress += 2;
      if (wmdtBar) wmdtBar.style.width = `${wmdtProgress}%`;
      if (passPct) passPct.textContent = wmdtProgress;
      if (overallPct) overallPct.textContent = String(Math.floor(wmdtProgress / 2)).padStart(2, '0');
      if (wmdtProgress >= 100) {
        clearInterval(activeInterval);
        activeInterval = 0;
        scheduleTimeout(() => {
          wmdtScreen.classList.remove('active');
          scheduleTimeout(runSimulation, 1000);
        }, 1800);
      }
    }, 100);
  };

  function runSimulation() {
    if (!isLoopActive) return;
    ensureNodesMounted();
    clearAllTimers();
    wmdtScreen.classList.remove('active');
    for (let i = 0; i < totalNodes; i++) nodes[i].className = 'memory-node safe';

    logArea.textContent = '';
    appendLog('Launching System Rescue Utility...');
    logArea.appendChild(document.createElement('br'));
    if (progressBar) progressBar.classList.add('active');

    setActivePipeStage(0);
    statusTxt.textContent = 'Stage 1 of 3: DISM Image Restore';
    appendLog('Scanning Event Viewer for recent system crashes...');

    const corruptIndices = [];
    for (let i = 0; i < 7; i++) corruptIndices.push(Math.floor(getSecureRandom() * totalNodes));

    scheduleTimeout(() => {
      appendLog('CRITICAL: BugCheck (BSOD) events found. Page Faults Detected.', 'log-critical');
      corruptIndices.forEach((idx) => {
        nodes[idx].className = 'memory-node corrupt';
      });
    }, 1400);

    scheduleTimeout(() => {
      setActivePipeStage(1);
      statusTxt.textContent = 'Stage 2 of 3: SFC System Verify';
      appendLog('Deployment Image Servicing and Management tool initialized.');
      appendLog('[==========================62.6%====                  ]');
      corruptIndices.forEach((idx) => {
        nodes[idx].className = 'memory-node scan';
      });
    }, 3100);

    scheduleTimeout(() => {
      setActivePipeStage(2);
      statusTxt.textContent = 'Stage 3 of 3: CHKDSK Disk Scan';
      appendLog('Overwriting corrupted clusters with verified WinSxS payloads...');

      let repaired = 0;
      activeInterval = setInterval(() => {
        if (!isLoopActive) {
          clearAllTimers();
          return;
        }
        if (repaired >= corruptIndices.length) {
          clearInterval(activeInterval);
          activeInterval = 0;
          appendLog('System files verified. Queueing Pre-OS Memory Test...', 'log-success');
          scheduleTimeout(() => {
            if (progressBar) progressBar.classList.remove('active');
            triggerMemoryDiagnostics();
          }, 1100);
        } else {
          nodes[corruptIndices[repaired++]].className = 'memory-node safe';
        }
      }, 340);
    }, 5200);
  }

  const syncLifecycle = () => {
    const shouldRun = isSectionRendered && isDocVisible;
    if (shouldRun && !isLoopActive) {
      isLoopActive = true;
      scheduleTimeout(runSimulation, 600);
    } else if (!shouldRun && isLoopActive) {
      isLoopActive = false;
      clearAllTimers();
    }
  };

  if (canObserve) {
    new IntersectionObserver(
      (entries) => {
        if (entries[0]) {
          isSectionRendered = entries[0].isIntersecting;
          syncLifecycle();
        }
      },
      { rootMargin: '250px' }
    ).observe(toolsSection);
  }

  document.addEventListener('visibilitychange', () => {
    isDocVisible = document.visibilityState === 'visible';
    syncLifecycle();
  });

  syncLifecycle();
}

function initLinkSecurity() {
  document.addEventListener('click', (e) => {
    const link = e.target?.closest?.('a[target="_blank"]');
    if (link) {
      link.setAttribute('rel', 'noopener noreferrer');
      link.setAttribute('referrerpolicy', 'no-referrer');
    }
  });
}

function runPipelineTelemetry() {
  const countEl = document.getElementById('download-counter');
  if (countEl) countEl.textContent = 'LOCAL_SECURE_MIRROR';
}

// Real Edge Telemetry — Cloudflare Worker + Client-Side Hybrid
function updateTopoSignalMeters(latency) {
  const edgeQuality = Math.max(46, Math.min(98, Math.round(100 - Math.min(52, latency * 0.42))));
  const tierQualities = [edgeQuality, 96, 100, 95];
  document.querySelectorAll('.topo-node').forEach((node, idx) => {
    const pct = tierQualities[idx] ?? edgeQuality;
    node.style.setProperty('--signal-pct', `${pct}%`);
    node.style.setProperty('--signal-scale', (pct / 100).toFixed(2));
  });
}

function updateLatencyElements(latency) {
  document
    .querySelectorAll('.telemetry-latency, [data-telemetry-latency], [data-telemetry="latency"]')
    .forEach((el) => {
      if (el.firstChild && el.firstChild.nodeType === 3 && el.children.length > 0) {
        el.firstChild.nodeValue = String(latency);
      } else {
        el.textContent = `${latency}ms`;
      }
    });
  updateTopoSignalMeters(latency);
}

function initDynamicTelemetry() {
  const pingStart = performance.now();
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 5000);

  fetch('/api/telemetry', {
    method: 'GET',
    headers: { Accept: 'application/json' },
    signal: controller.signal
  })
    .then((res) => {
      if (!res.ok) throw new Error(`Telemetry HTTP ${res.status}`);
      return res.json();
    })
    .then((data) => {
      if (!data || typeof data !== 'object') return;
      const latency = Math.max(1, Math.round(performance.now() - pingStart));
      if (typeof data.colo === 'string' && data.colo.length > 0) {
        updateLatencyElements(latency);
      }
      document.querySelectorAll('[data-telemetry]').forEach((el) => {
        const key = el.getAttribute('data-telemetry');
        if (key === 'colo') {
          el.textContent = data.colo || 'DFW';
        } else if (key === 'region') {
          el.textContent = data.city && data.country ? `${data.city}, ${data.country}` : 'DFW Metroplex';
        } else if (key === 'tls') {
          el.textContent = data.tlsVersion && data.tlsVersion !== 'unknown' ? data.tlsVersion : 'TLSv1.3';
        } else if (key === 'protocol') {
          el.textContent = data.httpProtocol && data.httpProtocol !== 'unknown' ? data.httpProtocol : 'HTTP/3';
        } else if (key === 'asn' && data.asOrganization && data.asOrganization !== 'unknown') {
          el.textContent = `AS${data.asn} (${data.asOrganization})`;
        } else if (key === 'ray' && data.ray && data.ray !== 'unknown') {
          el.textContent = data.ray;
        }
      });
    })
    .catch(() => {})
    .finally(() => clearTimeout(timeoutId));
}

// WebMCP Integration for Agentic Browsing (document.modelContext)
function initWebMCP() {
  const mc =
    (typeof document !== 'undefined' && document.modelContext) ||
    (typeof navigator !== 'undefined' && navigator.modelContext);
  if (!mc || typeof mc.registerTool !== 'function') return;

  const webMcpController = new AbortController();
  const registerWebMCPTools = () => {
    try {
      mc.registerTool(
        {
          name: 'get_portfolio_info',
          description:
            'Returns systems architecture, security engineering, and edge MCP metadata for Hugo Luna at daca.me. Use when an agent needs site identity or discovery endpoints.',
          inputSchema: { type: 'object', properties: {} },
          execute() {
            return {
              title: typeof document !== 'undefined' ? document.title : '',
              url: typeof window !== 'undefined' ? window.location.href : '',
              architect: 'Hugo Luna',
              location: 'Irving / Dallas-Fort Worth, TX',
              endpoints: {
                mcp_manifest: '/.well-known/mcp.json',
                llms_txt: '/llms.txt',
                schema_jsonld: '/schema.jsonld',
                support_booking: '/support/',
                daedalus_lab: '/DaedalusX64/'
              }
            };
          },
          annotations: { readOnlyHint: true }
        },
        { signal: webMcpController.signal }
      );

      mc.registerTool(
        {
          name: 'get_services_and_pricing',
          description:
            'Lists consulting and Irving Computer & Tech Support offerings, pricing, hours, and boundaries from Hugo Luna. Use when the user asks about services, rates, or booking.',
          inputSchema: { type: 'object', properties: {} },
          execute() {
            return {
              business_name: 'Irving Computer & Tech Support',
              not_affiliated_with: ['Irving ISD'],
              hours:
                'Mon–Fri 6:30 PM – 8:00 PM (evening appointments: 6:30 / 7:15 / 8:00 PM) | Sat 10:00 AM – 6:00 PM | Sun 10:00 AM – 6:00 PM (America/Chicago)',
              enterprise_consulting: [
                { name: 'Agentic Web & Security Engineering Transformations', price: '$5,000–$10,000' },
                { name: 'Cloudflare Worker MCP Deployments', price: 'Custom' },
                { name: 'PageSpeed & Strict CSP Hardening', price: 'Custom' }
              ],
              dfw_local_support: [
                { name: 'Remote IT Support Consultation', price: '$49' },
                { name: 'Laptop, Desktop, Virus & Computer Repair', price: '$69–$99' },
                { name: 'NVMe / SATA SSD & RAM Speed Upgrades', price: 'From $99 + parts at cost' },
                { name: 'Home & Small-Business IT & Wi-Fi 6/6E Mesh Setup', price: '$129 flat' },
                { name: 'Custom PC & Workstation Builds', price: '$149 build/validation' }
              ],
              service_boundary:
                'Healthy-drive OS cloning/backups & OS repair only; no physical or forensic data recovery on mechanically failed drives.',
              booking_url: 'https://daca.me/support/#book'
            };
          },
          annotations: { readOnlyHint: true }
        },
        { signal: webMcpController.signal }
      );
    } catch (e) {
      console.error('Failed to register WebMCP tools:', e);
    }
  };

  scheduleIdleWork(registerWebMCPTools, 400);
}

// Hero Command Deck Tabs & Live Edge Telemetry Ping
function initHeroCommandDeck() {
  const tablist = document.querySelector('.hud-tablist[role="tablist"]');
  if (tablist) {
    const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
    const panels = tabs
      .map((tab) => document.getElementById(tab.getAttribute('data-hud-tab') || ''))
      .filter(Boolean);

    const activateTab = (targetTab, shouldFocus = false) => {
      const targetPanelId = targetTab.getAttribute('data-hud-tab');
      tabs.forEach((tab) => {
        const isSelected = tab === targetTab;
        tab.setAttribute('aria-selected', isSelected ? 'true' : 'false');
        tab.setAttribute('tabindex', isSelected ? '0' : '-1');
      });
      panels.forEach((panel) => {
        if (panel.id === targetPanelId) panel.removeAttribute('hidden');
        else panel.setAttribute('hidden', 'until-found');
      });
      if (shouldFocus) targetTab.focus();
    };

    tabs.forEach((tab, idx) => {
      tab.setAttribute('tabindex', tab.getAttribute('aria-selected') === 'true' ? '0' : '-1');
      tab.addEventListener('click', () => activateTab(tab, false));
      tab.addEventListener('keydown', (e) => {
        let nextIdx = null;
        if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabs.length;
        else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabs.length) % tabs.length;
        else if (e.key === 'Home') nextIdx = 0;
        else if (e.key === 'End') nextIdx = tabs.length - 1;
        if (nextIdx !== null) {
          e.preventDefault();
          activateTab(tabs[nextIdx], true);
        }
      });
    });

    panels.forEach((panel) => {
      panel.addEventListener('beforematch', () => {
        const matchingTab = tabs.find((t) => t.getAttribute('data-hud-tab') === panel.id);
        if (matchingTab) activateTab(matchingTab, false);
      });
    });
  }

  const pingBtn = document.getElementById('hud-ping-btn');
  const pingReadout = document.getElementById('hud-ping-readout');
  if (!pingBtn || !pingReadout) return;

  pingBtn.addEventListener('click', async () => {
    pingBtn.disabled = true;
    pingReadout.textContent = 'PROBING_EDGE_POP...';

    document.querySelectorAll('.topo-node').forEach((node, i) => {
      node.classList.remove('pulsing', 'is-ping-verified');
      if (!window.sysPrefersReducedMotion) {
        node.style.setProperty('--signal-pct', '24%');
        node.style.setProperty('--signal-scale', '0.24');
        setTimeout(() => {
          node.classList.add('pulsing');
          node.style.setProperty('--signal-pct', '100%');
          node.style.setProperty('--signal-scale', '1');
        }, i * 110);
        setTimeout(() => {
          node.classList.remove('pulsing');
          node.classList.add('is-ping-verified');
        }, i * 110 + 700);
      } else {
        node.style.setProperty('--signal-pct', '100%');
        node.style.setProperty('--signal-scale', '1');
        node.classList.add('is-ping-verified');
      }
    });

    const pingStart = performance.now();
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);
    try {
      const res = await fetch('/api/telemetry', {
        method: 'GET',
        headers: { Accept: 'application/json' },
        signal: controller.signal
      });
      const latency = Math.max(1, Math.round(performance.now() - pingStart));
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      updateLatencyElements(latency);
      pingReadout.textContent = `PING_OK // ${latency}ms // POP: ${data?.colo || 'DFW'}`;
    } catch {
      pingReadout.textContent = 'PING_STATIC // EDGE_ENDPOINT_OFFLINE';
    } finally {
      clearTimeout(timeoutId);
      pingBtn.disabled = false;
    }
  });
}

// Invoker Commands Copy Button Engine (+ Legacy Fallback)
function initCopyButtons() {
  let toggle = false;
  const handleCopy = async (button, target) => {
    if (!button || !target) return;
    const text = target.textContent.trim();
    if (!text) return;

    const tip = button.parentElement?.querySelector('.copy-tip');
    clearTimeout(button._copyTimer);
    delete button.dataset.copied;
    delete button.dataset.failed;

    try {
      if (typeof navigator.clipboard?.writeText !== 'function') {
        throw new Error('Clipboard API unavailable');
      }
      await navigator.clipboard.writeText(text);
      button.dataset.copied = '';
      if (tip) {
        toggle = !toggle;
        tip.textContent = `Copied to clipboard${toggle ? '\u00A0' : ''}`;
      }
    } catch {
      button.dataset.failed = '';
      if (tip) {
        toggle = !toggle;
        tip.textContent = `Press Ctrl+C to copy${toggle ? '\u00A0' : ''}`;
      }
    }

    button._copyTimer = setTimeout(() => {
      delete button.dataset.copied;
      delete button.dataset.failed;
      if (tip) tip.textContent = '';
    }, 2000);
  };

  document.addEventListener(
    'command',
    (e) => {
      if (e.command === '--copy') handleCopy(e.source, e.target);
    },
    true
  );

  if (!('CommandEvent' in window)) {
    document.addEventListener('click', (e) => {
      const btn = e.target?.closest?.('button[command="--copy"]');
      if (!btn) return;
      const targetId = btn.getAttribute('commandfor');
      handleCopy(btn, targetId ? document.getElementById(targetId) : null);
    });
  }
}

// Clickable Infrastructure Node Inspector (<dialog> + Invoker Commands)
const NODE_ORDER = ['node-01', 'node-02', 'node-03', 'node-rx1', 'node-rx2'];

const NODE_TELEMETRY_CATALOG = {
  'node-01': {
    code: 'NODE-01 // FLEET_OPS',
    status: '24/7_ACTIVE',
    title: '24/7 Commercial Display & Endpoint Fleet Operations',
    summary:
      'Hardware lifecycle, OS hardening, and continuous 24/7 playback management across large commercial display and kiosk fleets—extending EOL hardware via Linux LTS, offline network isolation, and standardized 24/7 commercial screens.',
    kpis: [
      { label: 'FLEET UPTIME', value: 'High-Availability' },
      { label: 'OPERATIONS', value: 'Multi-Tier Fleet' },
      { label: 'SCHEDULE', value: '24/7 · 365d' },
      { label: 'EOL RESCUE', value: 'Linux LTS' }
    ],
    specs: [
      { term: 'Primary Standard', value: 'Commercial 24/7 rated displays with high-endurance local media loops' },
      { term: 'EOL Linux Migration', value: 'Software-EOL tablets & compact PCs migrated to lightweight Linux LTS' },
      { term: 'Offline Isolation', value: 'Offline-isolated single-purpose nodes (zero internet exposure)' },
      { term: 'Kiosk & Safety', value: 'Locked-down touchscreen kiosks + proactive swollen-battery retirement' }
    ],
    tableCaption: '24/7 Fleet Hardware Tier & Isolation Matrix',
    vlans: [
      ['TIER 01 // COMMERCIAL_24X7', 'Commercial Loop Displays', 'STANDARDIZED // 24/7 RATED'],
      ['TIER 02 // LINUX_EOL_RESCUE', 'Linux LTS Legacy Endpoints', 'SUPPORTED // KIOSK_LOCKED'],
      ['TIER 03 // OFFLINE_AND_KIOSK', 'Isolated Single-Purpose Nodes', 'ISOLATED // PHASE_OUT_ON_EOL']
    ],
    cli: 'uname -r && systemctl list-units --type=service --state=running | head -n 15',
    ctaLabel: 'Inspect Remediation Scripts →',
    ctaHref: '#tools'
  },
  'node-02': {
    code: 'NODE-02 // MIPS_VFPU',
    status: 'NATIVE_GU',
    title: 'Hardware Synthesis & Low-Level Optimization',
    summary:
      'Bare-metal MIPS Allegrex R4000 dynarec JIT and Sony PSP Graphical Unit (GU) microcode translation layer developed for DaedalusX64. Maps 2-cycle N64 RDP combiners into fixed-function PSP passes inside a strict 2MB EDRAM budget.',
    kpis: [
      { label: 'PASS MODE', value: 'Single-Pass GU' },
      { label: 'VFPU SIMD', value: '128-bit Vector' },
      { label: 'GU EDRAM', value: '2.0 MB' },
      { label: 'CPU ARCH', value: 'MIPS32r2 @ 333MHz' }
    ],
    specs: [
      { term: 'Dynarec Engine', value: 'MIPS-to-MIPS R4000 JIT with register caching' },
      { term: 'Shader Mapping', value: '64-bit RDP Mux Key -> sceGuTexFunc + ColourAdjuster' },
      { term: 'Memory Bus', value: 'Aligned 16-byte DMA bursts & texture palette swizzle' },
      { term: 'Toolchain', value: 'MinPSPw GCC + BlendModes.cpp microcode exhibits' }
    ],
    tableCaption: 'PSP GU Memory & HLE Combiner Translation Table',
    vlans: [
      ['VRAM_EDRAM // FB0/ZBUF', '0x04000000-0x04200000 (2MB)', '16-bit Swizzle + Scissor'],
      ['TEX_ENV // GU_TFX_BLEND', 'sceGuTexEnvColor (Prim/Env)', 'Single-Pass Fixed Function'],
      ['ALPHA_TCC // SET_A_OPAQUE', 'GU_TCC_RGBA vs GU_TCC_RGB', 'Cf.a * Texel0.a Masked']
    ],
    cli: 'psp-objdump -d DaedalusPSP.elf | grep -E "sceGuTexFunc|ColourAdjuster" | head -n 20',
    ctaLabel: 'Open N64 Combiner Lab →',
    ctaHref: '/DaedalusX64/#combiner-lab'
  },
  'node-03': {
    code: 'NODE-03 // ZERO_TRUST',
    status: 'ENFORCED',
    title: 'Endpoint Lockdown, Browser CSP & Automated Recovery',
    summary:
      "Practical least-privilege hardening across public kiosks, office workstations, and Cloudflare Pages/Worker web applications: strict Content Security Policies (script-src 'self'; style-src 'self'), air-gapped single-purpose nodes, and unattended OS repair.",
    kpis: [
      { label: 'DOM XSS SINKS', value: '0' },
      { label: 'PAGESPEED', value: '100 / 100' },
      { label: 'FRAME POLICY', value: 'DENY' },
      { label: 'CSP SCRIPT', value: "script-src 'self'" }
    ],
    specs: [
      { term: 'Browser Sandbox', value: "Strict CSP (script-src 'self'; style-src 'self'; frame-ancestors 'none')" },
      { term: 'Kiosk & OS Lockdown', value: 'Touchscreen kiosk lockers, air-gapped offline nodes & guest/IoT Wi-Fi isolation' },
      { term: 'Automated Recovery', value: '6-stage PowerShell DISM/SFC image repair & BugCheck minidump triage' },
      { term: 'Edge Transport', value: 'Cloudflare HSTS preload, COOP same-origin & WebCrypto CSPRNG' }
    ],
    tableCaption: 'Endpoint & Edge Security Enforcement Matrix',
    vlans: [
      ['LAYER 01 // CLOUDFLARE_EDGE', 'Pages _headers + TLSv1.3', 'Strict HSTS + CSP Locked'],
      ['LAYER 02 // PUBLIC_KIOSKS', 'Air-Gapped / Touchscreen Lock', 'Zero Public Shell / Web Access'],
      ['LAYER 03 // OS_RECOVERY', 'DISM + SFC + WMDT Pipeline', 'Automated Crash Remediation']
    ],
    cli: 'curl -sI https://daca.me | grep -iE "content-security-policy|strict-transport-security"',
    ctaLabel: 'Book Security Consultation →',
    ctaHref: '/support/#book'
  },
  'node-rx1': {
    code: 'NODE-RX1 // STUDIO_PRO',
    status: 'PCIe_5.0_X16',
    title: 'Sustained Render Pipelines & Custom CAD Workstations',
    summary:
      'Custom-engineered DFW workstation builds validated under 24-hour thermal soak tests for 8K DaVinci Resolve grading, Unreal Engine bake farms, and sustained dual-NVMe Gen5 scratch throughput without clock throttling.',
    kpis: [
      { label: 'SEQ READ', value: '14.2 GB/s' },
      { label: 'LOAD TEMP', value: '54 °C' },
      { label: 'GPU COMPUTE', value: '24GB+ CUDA' },
      { label: 'UPLINK', value: '10GbE SFP+' }
    ],
    specs: [
      { term: 'Storage Subsystem', value: 'Dual PCIe 5.0 NVMe RAID-0 Scratch + ZFS Mirror Archive' },
      { term: 'Thermal Envelope', value: 'Positive-pressure high-static airflow curve (<= 54°C delta)' },
      { term: 'Power Delivery', value: '80+ Titanium ATX 3.1 native 12V-2x6 Sense transient buffer' },
      { term: 'Validation Protocol', value: 'OCCT Power + FurMark + Prime95 AVX2 24h burn-in' }
    ],
    tableCaption: 'Workstation I/O Bus & Network Fabric Allocation',
    vlans: [
      ['BUS 01 // PCIe_5.0_x16', 'GPU Render Engine (OptiX)', 'Dedicated CPU Direct Lanes'],
      ['BUS 02 // M2_GEN5_SCRATCH', '14.2 GB/s DirectStorage', 'HW Thermal Shield Active'],
      ['NIC 01 // VLAN_40_NAS', '10.40.0.0/24 (10GbE Jumbo)', 'MTU 9000 // SMB Multichannel']
    ],
    cli: 'nvidia-smi --query-gpu=name,temperature.gpu,power.draw,pcie.link.gen.current --format=csv',
    ctaLabel: 'Commission Workstation Build →',
    ctaHref: '/support/#book'
  },
  'node-rx2': {
    code: 'NODE-RX2 // EDGE_KVM',
    status: 'IOMMU_ISOLATED',
    title: 'Isolated Runtime Fabrics & Hardened Edge Compute',
    summary:
      'Whisper-quiet DDR5 ECC hypervisor nodes tuned for local quantized LLM inference, VFIO GPU passthrough under Proxmox VE / KVM, and TPM 2.0 LUKS encrypted root volumes with out-of-band BMC management.',
    kpis: [
      { label: 'RAND IOPS', value: '1.42 M' },
      { label: 'ACOUSTIC', value: '21 dBA' },
      { label: 'ECC MEMORY', value: 'DDR5 REG' },
      { label: 'STORAGE', value: 'LUKS2 TPM' }
    ],
    specs: [
      { term: 'Hypervisor Layer', value: 'Proxmox VE / QEMU-KVM with VFIO-PCI ACS IOMMU groups' },
      { term: 'Storage Crypto', value: 'TPM 2.0 Auto-Unlock LUKS2 AES-XTS-512 ZFS Pools' },
      { term: 'Memory Reliability', value: 'Side-band + On-die DDR5 ECC single-bit scrub active' },
      { term: 'Inference Runtime', value: 'Isolated vLLM / llama.cpp CUDA container sandbox' }
    ],
    tableCaption: 'KVM Bridge Topology & IOMMU VFIO Group Mapping',
    vlans: [
      ['vmbr0.10 // BMC_IPMI', '10.10.2.0/24 (Dedicated)', 'Out-of-Band mTLS KVM'],
      ['vmbr1.50 // AI_SANDBOX', '10.50.0.0/24 (EgressDeny)', 'VFIO GPU Passthrough Grp 14'],
      ['vmbr1.60 // DMZ_EDGE_SVC', '10.60.0.0/24 (CF Tunnel)', 'Zero Inbound Port Forward']
    ],
    cli: 'qm list && find /sys/kernel/iommu_groups/ -type l | sort -V | head -n 15',
    ctaLabel: 'Configure Edge Node →',
    ctaHref: '/support/#book'
  }
};

function initNodeInspector() {
  const dialog = document.getElementById('node-inspector-dialog');
  if (!dialog) return null;

  let currentNodeId = NODE_ORDER[0];
  let domRefs = null;

  const getRefs = () => {
    if (domRefs) return domRefs;
    domRefs = {
      codeEl: document.getElementById('node-inspector-code'),
      statusEl: document.getElementById('node-inspector-status'),
      titleEl: document.getElementById('node-inspector-title'),
      summaryEl: document.getElementById('node-inspector-summary'),
      kpisEl: document.getElementById('node-inspector-kpis'),
      specsEl: document.getElementById('node-inspector-specs'),
      tableCaptionEl: document.getElementById('node-inspector-table-caption'),
      vlanBodyEl: document.getElementById('node-inspector-vlan-body'),
      cliEl: document.getElementById('node-inspector-cli'),
      indexEl: document.getElementById('node-inspector-index'),
      ctaEl: document.getElementById('node-inspector-cta'),
      switchPills: Array.from(dialog.querySelectorAll('.inspector-switch-pill[data-switch-node]'))
    };
    return domRefs;
  };

  const closeTopLayer = async (targetDialog) => {
    if (!targetDialog || (!targetDialog.open && !targetDialog.hasAttribute('open'))) return;
    if (!supportsTopLayerExit()) {
      targetDialog.setAttribute('data-closing', '');
      const animations =
        typeof targetDialog.getAnimations === 'function' ? targetDialog.getAnimations({ subtree: true }) : [];
      if (animations.length > 0) {
        await Promise.race([
          Promise.allSettled(animations.map((a) => a.finished)),
          new Promise((r) => setTimeout(r, 400))
        ]);
      }
      if (!targetDialog.hasAttribute('data-closing')) return;
      targetDialog.removeAttribute('data-closing');
    }
    if (typeof targetDialog.close === 'function') targetDialog.close();
    else targetDialog.removeAttribute('open');
  };

  const resetCardTilts = () => {
    document.querySelectorAll('.interactive-card').forEach((card) => {
      card.style.transform = 'rotateX(0deg) rotateY(0deg) translateZ(0px)';
    });
  };

  const populateNode = (requestedId) => {
    const nodeId = Object.hasOwn(NODE_TELEMETRY_CATALOG, requestedId) ? requestedId : NODE_ORDER[0];
    const data = NODE_TELEMETRY_CATALOG[nodeId];
    currentNodeId = nodeId;
    const refs = getRefs();
    const idx = NODE_ORDER.indexOf(nodeId);

    if (refs.codeEl) refs.codeEl.textContent = data.code;
    if (refs.statusEl) refs.statusEl.textContent = data.status;
    if (refs.titleEl) refs.titleEl.textContent = data.title;
    if (refs.summaryEl) refs.summaryEl.textContent = data.summary;
    if (refs.tableCaptionEl) refs.tableCaptionEl.textContent = data.tableCaption;
    if (refs.cliEl) refs.cliEl.textContent = data.cli;
    if (refs.indexEl) {
      refs.indexEl.textContent = `${String(idx + 1).padStart(2, '0')} / ${String(NODE_ORDER.length).padStart(2, '0')}`;
    }
    if (refs.ctaEl) {
      refs.ctaEl.textContent = data.ctaLabel;
      refs.ctaEl.setAttribute('href', data.ctaHref);
    }

    if (refs.kpisEl) {
      const kpiFrag = document.createDocumentFragment();
      data.kpis.forEach((kpi) => {
        const cell = document.createElement('div');
        cell.className = 'inspector-kpi-cell';
        const lbl = document.createElement('span');
        lbl.className = 'inspector-kpi-label';
        lbl.textContent = kpi.label;
        const val = document.createElement('span');
        val.className = 'inspector-kpi-val';
        val.textContent = kpi.value;
        cell.append(lbl, val);
        kpiFrag.appendChild(cell);
      });
      refs.kpisEl.replaceChildren(kpiFrag);
    }

    if (refs.specsEl) {
      const specsFrag = document.createDocumentFragment();
      data.specs.forEach((spec) => {
        const wrap = document.createElement('div');
        wrap.className = 'inspector-spec-card';
        const dt = document.createElement('dt');
        dt.textContent = spec.term;
        const dd = document.createElement('dd');
        dd.textContent = spec.value;
        wrap.append(dt, dd);
        specsFrag.appendChild(wrap);
      });
      refs.specsEl.replaceChildren(specsFrag);
    }

    if (refs.vlanBodyEl) {
      const rowsFrag = document.createDocumentFragment();
      data.vlans.forEach((rowCells) => {
        const tr = document.createElement('tr');
        rowCells.forEach((cellText, colIdx) => {
          const cell = document.createElement(colIdx === 0 ? 'th' : 'td');
          if (colIdx === 0) cell.setAttribute('scope', 'row');
          cell.textContent = cellText;
          tr.appendChild(cell);
        });
        rowsFrag.appendChild(tr);
      });
      refs.vlanBodyEl.replaceChildren(rowsFrag);
    }

    refs.switchPills.forEach((pill) => {
      if (pill.getAttribute('data-switch-node') === nodeId) pill.setAttribute('aria-current', 'true');
      else pill.removeAttribute('aria-current');
    });

    const copyBtn = dialog.querySelector('button[commandfor="node-inspector-cli"]');
    if (copyBtn) {
      clearTimeout(copyBtn._copyTimer);
      delete copyBtn.dataset.copied;
      delete copyBtn.dataset.failed;
      const tip = copyBtn.parentElement?.querySelector('.copy-tip');
      if (tip) tip.textContent = '';
    }
    return nodeId;
  };

  const openNode = (nodeId) => {
    populateNode(nodeId);
    resetCardTilts();
    dialog.removeAttribute('data-closing');
    if (!dialog.open && !dialog.hasAttribute('open')) {
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
    }
  };

  dialog.addEventListener('command', (event) => {
    if (event.command === 'show-modal') {
      populateNode(event.source?.getAttribute?.('data-inspect-node') || currentNodeId);
      resetCardTilts();
      dialog.removeAttribute('data-closing');
    } else if (event.command === 'close' && !supportsTopLayerExit()) {
      event.preventDefault();
      closeTopLayer(dialog);
    }
  });

  if (!hasNativeInvokerCommands()) {
    document.addEventListener('click', (event) => {
      const showBtn = event.target?.closest?.('button[command="show-modal"][commandfor="node-inspector-dialog"]');
      if (showBtn) {
        openNode(showBtn.getAttribute('data-inspect-node'));
        return;
      }
      if (event.target?.closest?.('button[command="close"][commandfor="node-inspector-dialog"]')) {
        closeTopLayer(dialog);
      }
    });
  }

  dialog.addEventListener('click', (event) => {
    const pill = event.target?.closest?.('.inspector-switch-pill[data-switch-node]');
    if (pill) {
      populateNode(pill.getAttribute('data-switch-node'));
      return;
    }
    if (event.target?.closest?.('#node-inspector-prev')) {
      const idx = NODE_ORDER.indexOf(currentNodeId);
      populateNode(NODE_ORDER[(idx - 1 + NODE_ORDER.length) % NODE_ORDER.length]);
      return;
    }
    if (event.target?.closest?.('#node-inspector-next')) {
      const idx = NODE_ORDER.indexOf(currentNodeId);
      populateNode(NODE_ORDER[(idx + 1) % NODE_ORDER.length]);
      return;
    }
    const cta = event.target?.closest?.('#node-inspector-cta');
    if (cta) {
      const href = cta.getAttribute('href') || '';
      if (href.startsWith('#')) {
        event.preventDefault();
        closeTopLayer(dialog).then(() => {
          const target = document.querySelector(href);
          target?.scrollIntoView?.({ behavior: window.sysPrefersReducedMotion ? 'auto' : 'smooth' });
        });
      }
    }
  });

  document.querySelectorAll('.interactive-card[data-node-id]').forEach((card) => {
    card.addEventListener('click', (event) => {
      if (event.target?.closest?.('a, button, input, select, textarea, code, pre')) return;
      const sel = typeof window.getSelection === 'function' ? window.getSelection() : null;
      if (sel && sel.toString().trim().length > 0) return;
      const inspectBtn = card.querySelector('.node-inspect-btn');
      if (inspectBtn) {
        inspectBtn.focus({ preventScroll: true });
        inspectBtn.click();
      } else {
        openNode(card.getAttribute('data-node-id'));
      }
    });
  });

  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    closeTopLayer(dialog);
  });

  dialog.addEventListener('close', () => {
    dialog.returnValue = '';
    dialog.removeAttribute('data-closing');
  });

  bindOutsideDialogDismiss(dialog, () => closeTopLayer(dialog), false);

  return { openNode, populateNode, closeTopLayer: () => closeTopLayer(dialog) };
}

// Case Studies Native <details> Accordion Controls
function initCaseStudyAccordion() {
  const list = document.getElementById('case-studies-list');
  const toggleBtn = document.getElementById('case-studies-toggle-all');
  if (!list) return;

  const getItems = () => Array.from(list.querySelectorAll(':scope > details'));
  const syncToggleButtonState = () => {
    if (!toggleBtn) return;
    const items = getItems();
    toggleBtn.setAttribute('aria-expanded', String(items.length > 0 && items.every((d) => d.open)));
  };

  const handleToggleAll = () => {
    if (!toggleBtn) return;
    const expand = toggleBtn.getAttribute('aria-expanded') !== 'true';
    getItems().forEach((d) => {
      d.open = expand;
    });
    syncToggleButtonState();
  };

  if (typeof HTMLButtonElement !== 'undefined' && Object.hasOwn(HTMLButtonElement.prototype, 'commandForElement')) {
    list.addEventListener('command', (event) => {
      if (event.command === '--toggle-all') handleToggleAll();
    });
  } else if (toggleBtn) {
    toggleBtn.addEventListener('click', handleToggleAll);
  }

  list.addEventListener(
    'toggle',
    (event) => {
      if (event.target?.matches?.('#case-studies-list > details')) syncToggleButtonState();
    },
    { capture: true }
  );

  syncToggleButtonState();
}

// Declarative WebMCP Inline B2B Contact Form (toolname="contactForm")
const CONTACT_TOPIC_LABELS = {
  enterprise_network: 'Enterprise Network & Zero-Trust',
  workstation_ai_build: 'Custom Workstation / Local AI Build',
  cloudflare_mcp: 'Cloudflare Edge & MCP Transformation',
  leadership_hiring: 'Systems / Security Leadership & Hiring',
  general_consulting: 'General Infrastructure Consulting'
};

const CONTACT_EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const CONTACT_FALLBACK_EMAIL = 'hugo.luna.sec@gmail.com';
const FORM_CTRL_SEL = 'input:not([name="website"]), select, textarea';

function initContactForm() {
  const contactForm = document.getElementById('contact-form');
  if (!contactForm || contactForm.dataset.contactBound === 'true') return;
  contactForm.dataset.contactBound = 'true';

  const submitBtn = document.getElementById('contact-submit-btn');
  const feedbackBox = document.getElementById('contact-feedback');
  const feedbackText = document.getElementById('contact-feedback-text');
  const fallbackActions = document.getElementById('contact-fallback-actions');
  const mailtoLink = document.getElementById('contact-mailto-fallback');
  const successBox = document.getElementById('contact-success');
  const successTicket = document.getElementById('contact-success-ticket');
  const resetBtn = document.getElementById('contact-reset-btn');
  const announcer = document.getElementById('contact-field-announcer');

  const supportsUserInvalid = (() => {
    try {
      if (typeof CSS?.supports === 'function' && CSS.supports('selector(:user-invalid)')) {
        document.createElement('input').matches(':user-invalid');
        return true;
      }
    } catch {}
    return false;
  })();

  const dirtyState = new WeakMap();
  const flagged = new WeakSet();
  const announced = new WeakSet();
  let announceTimer = null;
  let announcedField = null;

  const isFormCtrl = (el) => Boolean(el?.matches?.(FORM_CTRL_SEL));
  const getFormControls = () => Array.from(contactForm.querySelectorAll(FORM_CTRL_SEL));

  const setSubmitting = (busy) => {
    if (!submitBtn) return;
    submitBtn.disabled = busy;
    submitBtn.textContent = busy ? 'Sending Inquiry...' : 'Send Consulting Inquiry';
  };

  const linkFieldError = (el, shown) => {
    const errorId = el?.dataset?.error || '';
    if (!errorId) return;
    const ids = (el.getAttribute('aria-describedby') || '').split(/\s+/).filter((id) => id && id !== errorId);
    if (shown) ids.push(errorId);
    if (ids.length > 0) el.setAttribute('aria-describedby', ids.join(' '));
    else el.removeAttribute('aria-describedby');
  };

  const spokenText = (node) => {
    if (!node) return '';
    const copy = node.cloneNode(true);
    copy.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove());
    copy.querySelectorAll('[role="img"][aria-label]').forEach((n) => {
      n.replaceWith(`${n.getAttribute('aria-label')}: `);
    });
    return (copy.textContent || '').replace(/\s+/g, ' ').trim();
  };

  const announceFieldError = (el) => {
    if (!announcer || !el?.dataset?.error) return;
    const errorNode = document.getElementById(el.dataset.error);
    if (!errorNode) return;
    const labelNode = el.labels?.[0] || contactForm.querySelector(`label[for="${el.id}"]`);
    const prefix = labelNode ? `${spokenText(labelNode)}: ` : '';
    clearTimeout(announceTimer);
    announcer.textContent = '';
    announcedField = el;
    announceTimer = setTimeout(() => {
      announcer.textContent = prefix + spokenText(errorNode);
    }, 500);
  };

  const evaluateControlValidity = (el) => {
    if (!el || !el.name) return true;
    const raw = typeof el.value === 'string' ? el.value : '';
    const trimmed = raw.trim();
    let customMsg = '';
    let domainValid = true;

    if (el.name === 'name') {
      domainValid = trimmed.length >= 2 && trimmed.length <= 120;
      if (raw.length > 0 && !domainValid) customMsg = 'Enter your name (2–120 characters).';
    } else if (el.name === 'email') {
      domainValid = trimmed.length > 0 && trimmed.length <= 254 && CONTACT_EMAIL_PATTERN.test(trimmed);
      if (raw.length > 0 && !domainValid) customMsg = 'Enter a valid email address in the format name@company.com.';
    } else if (el.name === 'organization') {
      domainValid = trimmed.length <= 160;
      if (!domainValid) customMsg = 'Keep organization name under 160 characters.';
    } else if (el.name === 'inquiry_type') {
      domainValid = Object.hasOwn(CONTACT_TOPIC_LABELS, trimmed);
      if (raw.length > 0 && !domainValid) customMsg = 'Please select an inquiry topic.';
    } else if (el.name === 'message') {
      domainValid = trimmed.length >= 10 && trimmed.length <= 4000;
      if (raw.length > 0 && !domainValid) customMsg = 'Enter at least 10 characters describing your inquiry (max 4,000).';
    }

    if (typeof el.setCustomValidity === 'function') el.setCustomValidity(customMsg);
    return domainValid && (el.validity ? el.validity.valid : true);
  };

  const applyFieldState = (el, isInvalid, shouldAnnounce = false) => {
    if (!isFormCtrl(el)) return;
    if (isInvalid) {
      if (shouldAnnounce && !announced.has(el)) {
        announceFieldError(el);
        announced.add(el);
      }
      el.classList.add('user-invalid-fallback');
      el.setAttribute('aria-invalid', 'true');
      linkFieldError(el, true);
      flagged.add(el);
    } else {
      el.classList.remove('user-invalid-fallback');
      el.setAttribute('aria-invalid', 'false');
      linkFieldError(el, false);
      flagged.delete(el);
      announced.delete(el);
      if (announcedField === el && announcer) {
        clearTimeout(announceTimer);
        announcer.textContent = '';
      }
    }
  };

  const syncControlAfterInteraction = (el, shouldAnnounce = false) => {
    if (!isFormCtrl(el)) return;
    const valid = evaluateControlValidity(el);
    const state = dirtyState.get(el) || { touched: false, blurred: false };
    const matchedNative = supportsUserInvalid ? el.matches(':user-invalid') : false;
    applyFieldState(el, matchedNative || (state.touched && state.blurred && !valid), shouldAnnounce);
  };

  const hideFeedback = () => {
    if (feedbackBox) {
      feedbackBox.hidden = true;
      feedbackBox.className = 'contact-feedback form-group--full';
    }
    if (feedbackText) feedbackText.textContent = '';
    if (fallbackActions) fallbackActions.hidden = true;
    if (mailtoLink) {
      mailtoLink.hidden = true;
      mailtoLink.setAttribute('href', `mailto:${CONTACT_FALLBACK_EMAIL}`);
    }
  };

  const showValidationFeedback = (message) => {
    if (!feedbackBox || !feedbackText) return;
    if (fallbackActions) fallbackActions.hidden = true;
    if (mailtoLink) mailtoLink.hidden = true;
    feedbackText.textContent = message;
    feedbackBox.className = 'contact-feedback form-group--full is-error';
    feedbackBox.hidden = false;
  };

  const showMailtoFallback = (payload, errorReason) => {
    if (!feedbackBox || !feedbackText) return;
    const topicLabel = CONTACT_TOPIC_LABELS[payload.inquiry_type] || payload.inquiry_type || 'Consulting Inquiry';
    const orgSuffix = payload.organization ? ` (${payload.organization})` : '';
    const subject = `[Consulting Inquiry] ${topicLabel} — ${payload.name}${orgSuffix}`;
    const lines = [`Name: ${payload.name}`, `Email: ${payload.email}`];
    if (payload.organization) lines.push(`Organization: ${payload.organization}`);
    lines.push(`Topic: ${topicLabel}`, '', payload.message);
    const href = `mailto:${CONTACT_FALLBACK_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n'))}`;

    if (mailtoLink) {
      mailtoLink.setAttribute('href', href);
      mailtoLink.hidden = false;
    }
    if (fallbackActions) fallbackActions.hidden = false;
    feedbackText.textContent = `Direct edge intake is temporarily unreachable (${errorReason}). Your inquiry details are ready—send via pre-filled email below or copy ${CONTACT_FALLBACK_EMAIL}.`;
    feedbackBox.className = 'contact-feedback form-group--full is-fallback';
    feedbackBox.hidden = false;
  };

  getFormControls().forEach((el) => {
    if (el.getAttribute('aria-invalid') !== 'false') el.setAttribute('aria-invalid', 'false');
    linkFieldError(el, false);
    el.classList.remove('user-invalid-fallback');
  });

  contactForm.addEventListener('input', (event) => {
    const target = event.target;
    if (!isFormCtrl(target)) return;
    const state = dirtyState.get(target) || { touched: false, blurred: false };
    state.touched = true;
    dirtyState.set(target, state);
    if (evaluateControlValidity(target) && (flagged.has(target) || target.getAttribute('aria-invalid') === 'true')) {
      applyFieldState(target, false, false);
    }
  });

  contactForm.addEventListener(
    'blur',
    (event) => {
      const target = event.target;
      if (!isFormCtrl(target)) return;
      const state = dirtyState.get(target) || { touched: false, blurred: false };
      state.blurred = true;
      dirtyState.set(target, state);
      syncControlAfterInteraction(target, true);
    },
    true
  );

  contactForm.addEventListener(
    'change',
    (event) => {
      const target = event.target;
      if (!isFormCtrl(target)) return;
      dirtyState.set(target, { touched: true, blurred: true });
      syncControlAfterInteraction(target, true);
    },
    true
  );

  contactForm.addEventListener(
    'invalid',
    (event) => {
      const target = event.target;
      if (!isFormCtrl(target)) return;
      dirtyState.set(target, { touched: true, blurred: true });
      announced.add(target);
      applyFieldState(target, true, false);
    },
    true
  );

  contactForm.addEventListener('reset', () => {
    clearTimeout(announceTimer);
    if (announcer) announcer.textContent = '';
    hideFeedback();
    if (successBox) successBox.hidden = true;
    contactForm.hidden = false;
    setSubmitting(false);
    setTimeout(() => {
      getFormControls().forEach((el) => {
        dirtyState.delete(el);
        if (typeof el.setCustomValidity === 'function') el.setCustomValidity('');
        applyFieldState(el, false, false);
      });
    }, 0);
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      contactForm.reset();
      document.getElementById('contact-name')?.focus();
    });
  }

  contactForm.addEventListener('submit', (event) => {
    event.preventDefault();
    hideFeedback();

    const invalidControls = [];
    const invalidFields = [];
    getFormControls().forEach((ctrl) => {
      if (!evaluateControlValidity(ctrl)) {
        dirtyState.set(ctrl, { touched: true, blurred: true });
        announced.add(ctrl);
        applyFieldState(ctrl, true, false);
        invalidControls.push(ctrl);
        invalidFields.push(ctrl.name);
      } else {
        applyFieldState(ctrl, false, false);
      }
    });

    if (invalidControls.length > 0) {
      const errMsg = `Please complete or correct required fields: ${invalidFields.join(', ')}.`;
      showValidationFeedback(errMsg);
      invalidControls[0].focus();
      if (event.agentInvoked && typeof event.respondWith === 'function') {
        event.respondWith(Promise.resolve({ status: 'validation_error', error: errMsg, fields: invalidFields }));
      }
      return;
    }

    const payload = {
      name: (document.getElementById('contact-name')?.value || '').trim(),
      email: (document.getElementById('contact-email')?.value || '').trim(),
      organization: (document.getElementById('contact-organization')?.value || '').trim(),
      inquiry_type: (document.getElementById('contact-inquiry-type')?.value || '').trim(),
      message: (document.getElementById('contact-message')?.value || '').trim(),
      website: document.getElementById('contact-website')?.value || ''
    };

    setSubmitting(true);

    const inquiryOperation = (async () => {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);
      try {
        const res = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(payload),
          signal: controller.signal
        });

        let result = null;
        try {
          result = await res.json();
        } catch {}

        if (
          (res.status === 200 || res.status === 201) &&
          result &&
          typeof result === 'object' &&
          result.success === true &&
          typeof result.ticket === 'string' &&
          result.ticket.length > 0
        ) {
          contactForm.hidden = true;
          hideFeedback();
          if (successTicket) successTicket.textContent = `Ticket ID: ${result.ticket}`;
          if (successBox) {
            successBox.hidden = false;
            successBox.focus();
          }
          setSubmitting(false);
          return { status: 'confirmed', ticket: result.ticket, inquiry_type: payload.inquiry_type };
        }

        if (res.status === 400 && result && typeof result === 'object') {
          setSubmitting(false);
          const serverFields = Array.isArray(result.fields) ? result.fields : [];
          let firstFlagged = null;
          serverFields.forEach((fieldName) => {
            const fieldEl = contactForm.elements?.namedItem
              ? contactForm.elements.namedItem(fieldName)
              : contactForm.querySelector(`[name="${fieldName}"]`);
            if (fieldEl?.matches?.('input, select, textarea')) {
              dirtyState.set(fieldEl, { touched: true, blurred: true });
              applyFieldState(fieldEl, true, false);
              if (!firstFlagged) firstFlagged = fieldEl;
            }
          });
          const valErr =
            typeof result.error === 'string' && result.error
              ? result.error
              : 'Please check your inquiry fields and try again.';
          showValidationFeedback(valErr);
          if (firstFlagged) firstFlagged.focus();
          return { status: 'validation_error', error: valErr, fields: serverFields };
        }

        const httpReason =
          result && typeof result === 'object' && typeof result.error === 'string' && res.status !== 404
            ? result.error
            : `HTTP ${res.status}`;
        setSubmitting(false);
        showMailtoFallback(payload, httpReason);
        return { status: 'fallback_required', error: httpReason, fallback_email: CONTACT_FALLBACK_EMAIL };
      } catch (err) {
        const netReason =
          err?.name === 'AbortError'
            ? 'Request timed out after 10s'
            : typeof err?.message === 'string' && err.message
              ? err.message
              : 'Network error';
        setSubmitting(false);
        showMailtoFallback(payload, netReason);
        return { status: 'fallback_required', error: netReason, fallback_email: CONTACT_FALLBACK_EMAIL };
      } finally {
        clearTimeout(timeoutId);
      }
    })();

    if (event.agentInvoked && typeof event.respondWith === 'function') {
      event.respondWith(inquiryOperation);
    }
  });
}

// Sanitized Edge Architecture Drawer (<dialog> + Invoker Commands)
function initArchSpecDrawer() {
  const dialog = document.getElementById('arch-spec-drawer');
  if (!dialog) return null;

  let lastTrigger = null;
  const rememberTrigger = (el) => {
    if (typeof el?.focus === 'function') lastTrigger = el;
    else if (typeof document?.activeElement?.focus === 'function') lastTrigger = document.activeElement;
  };

  const closeDrawer = () => {
    if (!dialog.open && !dialog.hasAttribute('open')) return;
    if (typeof dialog.close === 'function') {
      dialog.close();
    } else {
      dialog.removeAttribute('open');
      dialog.dispatchEvent(new Event('close'));
    }
  };

  const openDrawer = (triggerEl) => {
    rememberTrigger(triggerEl);
    if (!dialog.open && !dialog.hasAttribute('open')) {
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
    }
  };

  dialog.addEventListener('command', (event) => {
    if (event.command === 'show-modal') rememberTrigger(event.source);
  });

  if (!hasNativeInvokerCommands()) {
    document.addEventListener('click', (event) => {
      const showBtn = event.target?.closest?.('button[command="show-modal"][commandfor="arch-spec-drawer"]');
      if (showBtn) {
        openDrawer(showBtn);
        return;
      }
      if (event.target?.closest?.('button[command="close"][commandfor="arch-spec-drawer"]')) {
        closeDrawer();
      }
    });
  }

  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    closeDrawer();
  });

  dialog.addEventListener('close', () => {
    dialog.returnValue = '';
    if (lastTrigger?.isConnected && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus({ preventScroll: true });
    }
  });

  bindOutsideDialogDismiss(dialog, closeDrawer, true);

  return { openDrawer, closeDrawer };
}

// Deferred Post-Load / Intersection / First-Interaction Loader for /neuro-spectacle.js
function initLazySpectacle() {
  if (typeof document === 'undefined' || !document.head) return;
  const heroCanvas = document.getElementById('neuro-synapse-canvas');
  const scaleCanvas = document.getElementById('scale-zoom-canvas');
  if (!heroCanvas && !scaleCanvas) return;

  let loading = false;
  let loaded = false;
  const pendingActions = [];
  let io = null;

  const CONTROL_SEL =
    '#neuro-fault-btn, #neuro-pause-btn, #neuro-xray-toggle, #neuro-audio-toggle, .scale-detent-btn[data-scale-stop]';

  const cleanupTriggers = () => {
    if (io) {
      io.disconnect();
      io = null;
    }
    window.removeEventListener('pointerdown', onFirstInput, true);
    window.removeEventListener('keydown', onFirstInput, true);
    window.removeEventListener('touchstart', onFirstInput, true);
  };

  const onPendingClick = (e) => {
    if (loaded) return;
    const btn = e.target?.closest?.(CONTROL_SEL);
    if (!btn) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    pendingActions.push(() => btn.click());
    loadSpectacle();
  };

  const onPendingScrub = (e) => {
    if (loaded || e.target?.id !== 'scale-scrubber') return;
    const slider = e.target;
    const val = slider.value;
    pendingActions.push(() => {
      slider.value = val;
      slider.dispatchEvent(new Event('input', { bubbles: true }));
    });
    loadSpectacle();
  };

  function loadSpectacle() {
    if (loading || loaded) return;
    loading = true;
    cleanupTriggers();

    const script = document.createElement('script');
    script.src = '/neuro-spectacle.js';
    script.async = true;
    script.setAttribute('fetchpriority', 'low');
    script.addEventListener('load', () => {
      loaded = true;
      document.removeEventListener('click', onPendingClick, true);
      document.removeEventListener('input', onPendingScrub, true);
      while (pendingActions.length > 0) {
        const act = pendingActions.shift();
        try {
          act();
        } catch {}
      }
    });
    script.addEventListener('error', () => {
      loading = false;
      document.removeEventListener('click', onPendingClick, true);
      document.removeEventListener('input', onPendingScrub, true);
      pendingActions.length = 0;
    });
    document.head.appendChild(script);
  }

  function onFirstInput() {
    loadSpectacle();
  }

  document.addEventListener('click', onPendingClick, true);
  document.addEventListener('input', onPendingScrub, true);
  window.addEventListener('pointerdown', onFirstInput, { capture: true, passive: true, once: true });
  window.addEventListener('keydown', onFirstInput, { capture: true, passive: true, once: true });
  window.addEventListener('touchstart', onFirstInput, { capture: true, passive: true, once: true });

  if (typeof IntersectionObserver === 'function') {
    const targets = [
      document.getElementById('scale-instrument'),
      ...document.querySelectorAll('.interactive-card.is-inspectable')
    ].filter(Boolean);
    if (targets.length > 0) {
      io = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) loadSpectacle();
        },
        { rootMargin: '200px' }
      );
      targets.forEach((t) => io.observe(t));
    }
  }

  const queueIdleAfterLoad = () => {
    setTimeout(() => scheduleIdleWork(loadSpectacle, 1200), 64);
  };
  if (document.readyState === 'complete') {
    queueIdleAfterLoad();
  } else {
    window.addEventListener('load', queueIdleAfterLoad, { once: true });
  }
}

// Runtime Core Execution Mount
if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', () => {
    runPipelineTelemetry();
    initLinkSecurity();
    initWebMCP();
    initCopyButtons();
    initNodeInspector();
    initArchSpecDrawer();
    initCaseStudyAccordion();
    initContactForm();
    initHeroCommandDeck();
    initLazySpectacle();

    // Defer non-interactive background telemetry and offscreen rescue visualizer
    scheduleIdleWork(() => {
      initDynamicTelemetry();
      initRescueVisualizer();
    }, 600);

    const yEl = document.getElementById('year');
    if (yEl) yEl.textContent = Math.max(2026, new Date().getFullYear());

    const toggle = document.getElementById('mobile-toggle');
    const menu = document.getElementById('menu-box');

    const closeMobileMenu = (restoreFocus = false) => {
      if (menu?.classList.contains('active')) {
        menu.classList.remove('active');
        if (toggle) {
          toggle.setAttribute('aria-expanded', 'false');
          toggle.querySelector('svg path')?.setAttribute('d', 'M3 12h18M3 6h18M3 18h18');
          if (restoreFocus) toggle.focus();
        }
      }
    };

    if (toggle && menu) {
      toggle.addEventListener('click', () => {
        const isActive = menu.classList.toggle('active');
        toggle.setAttribute('aria-expanded', isActive ? 'true' : 'false');
        toggle
          .querySelector('svg path')
          ?.setAttribute('d', isActive ? 'M18 6L6 18M6 6l12 12' : 'M3 12h18M3 6h18M3 18h18');
      });
      menu.querySelectorAll('a').forEach((l) => l.addEventListener('click', () => closeMobileMenu(false)));
      document.addEventListener('click', (e) => {
        if (menu.classList.contains('active') && !menu.contains(e.target) && !toggle.contains(e.target)) {
          closeMobileMenu(false);
        }
      });
    }

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMobileMenu(true);
    });

    const header = document.getElementById('site-header');
    const progressEl = document.getElementById('scroll-progress');
    const supportsScrollTimeline =
      typeof window.CSS?.supports === 'function' && window.CSS.supports('animation-timeline', 'scroll()');
    const navLinksMap = new Map();
    document.querySelectorAll('.nav-item').forEach((item) => {
      const link = item.querySelector('a');
      const href = link?.getAttribute('href');
      if (href) navLinksMap.set(href, { item, link });
    });

    if (typeof IntersectionObserver === 'function') {
      let currentActiveNavObj = null;
      const scrollSpyObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const targetObj = navLinksMap.get(`#${entry.target.getAttribute('id')}`);
            if (currentActiveNavObj === targetObj) return;
            if (currentActiveNavObj) {
              currentActiveNavObj.item.classList.remove('active');
              currentActiveNavObj.link?.removeAttribute('aria-current');
            } else {
              navLinksMap.forEach((obj) => {
                obj.item.classList.remove('active');
                obj.link?.removeAttribute('aria-current');
              });
            }
            if (targetObj) {
              targetObj.item.classList.add('active');
              targetObj.link?.setAttribute('aria-current', 'page');
            }
            currentActiveNavObj = targetObj;
          });
        },
        { rootMargin: '-20% 0px -60% 0px', threshold: 0.1 }
      );

      document.querySelectorAll('section[id]').forEach((section) => scrollSpyObserver.observe(section));
    }

    const needsProgressFallback = Boolean(progressEl && !supportsScrollTimeline && !window.sysPrefersReducedMotion);
    if (header || needsProgressFallback) {
      let isScrolling = false;
      let headerScrolled = false;
      window.addEventListener(
        'scroll',
        () => {
          if (isScrolling) return;
          isScrolling = true;
          window.requestAnimationFrame(() => {
            if (header) {
              const nextScrolled = window.scrollY > 40;
              if (nextScrolled !== headerScrolled) {
                headerScrolled = nextScrolled;
                header.classList.toggle('scrolled', nextScrolled);
              }
            }
            if (needsProgressFallback) {
              const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
              const pct = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
              progressEl.style.transform = `scaleX(${pct})`;
            }
            isScrolling = false;
          });
        },
        { passive: true }
      );
    }
  });
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    initParallaxArchitecture,
    initHeroCommandDeck,
    initCopyButtons,
    initDynamicTelemetry,
    initWebMCP,
    NODE_ORDER,
    NODE_TELEMETRY_CATALOG,
    initNodeInspector,
    initArchSpecDrawer,
    initCaseStudyAccordion,
    initContactForm,
    initLazySpectacle
  };
}
