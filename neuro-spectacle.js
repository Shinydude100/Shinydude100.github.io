// =================================================================
// daca.me — Neuroscience & Tactile Systems Spectacle Engine
// Sentinel Hardened: Zero innerHTML, Web Crypto CSPRNG (Fail-Fast), Strict CSP Safe
// Bolt Optimized: TypedArray Pools, Zero Math.hypot, Visibility/Intersection Auto-Pause
// Palette Accessible: WCAG 2.2.2 Pause Control, WCAG 2.3.1 <3Hz Cap, Reduced-Motion Safe
// =================================================================

const _neuroRngBuf = new Uint32Array(128);
let _neuroRngIdx = 128;

function neuroSecureRandom() {
  const cryptoObj = typeof globalThis !== 'undefined' ? globalThis.crypto : null;
  if (!cryptoObj || typeof cryptoObj.getRandomValues !== 'function') {
    throw new Error('Secure Web Crypto provider is unavailable');
  }
  if (_neuroRngIdx >= 128) {
    cryptoObj.getRandomValues(_neuroRngBuf);
    _neuroRngIdx = 0;
  }
  return _neuroRngBuf[_neuroRngIdx++] / 4294967296;
}

const XRAY_SCHEMATICS = {
  'node-01': {
    code: 'XRAY // BGP_VRRP_REGISTER_DUMP',
    headline: 'AS65101 Dual-WAN Synaptic Failover Matrix',
    lines: [
      'wan0: 10GBASE-SR [PRIMARY]   bfd_interval=150ms  state=ESTABLISHED',
      'wan1: 2.5G-PON   [STANDBY]   vrrp_prio=240       failover_sla=1.42s',
      'vlan10_core: 10.10.0.0/22    acl=STRICT_RFC1918  nodes_online=174/174',
      'bgp_convergence: 0_PKT_DROP  ecmp_hash=L4_TUPLE  uptime=99.992%'
    ]
  },
  'node-03': {
    code: 'XRAY // ZERO_TRUST_KERNEL_POLICY',
    headline: 'CIS Level 2 & Content-Security-Policy Enforcer',
    lines: [
      "csp_script: 'self' (0 inline, 0 eval, 0 DOM-XSS sinks)",
      'csp_style:  \'self\' (external @layer cascade sheets only)',
      'edr_posture: LOCKDOWN        cfg_drift=0.00%     mttr=4.2m',
      'tls_edge:    TLSv1.3_AEAD    hsts=31536000_PRELOAD'
    ]
  },
  'node-02': {
    code: 'XRAY // MIPS_R4300I_TO_VFPU_PIPELINE',
    headline: 'DaedalusX64 Two-Cycle RDP Combiner → PSP GU',
    lines: [
      'cycle0: (TEXEL0 - PRIM) * ENV + PRIM  -> sceGuTexFunc(GU_TFX_BLEND)',
      'vfpu_qmul: vmmul.q M000, M100, M200   [4x4 matrix in 22 cycles]',
      'edram_budget: 2048 KB / 2048 KB       zbuf=16BIT_SWIZZLED',
      'frame_pacing: 16.66ms LOCKED (60.0 FPS on 333 MHz Allegrex)'
    ]
  },
  'node-rx1': {
    code: 'XRAY // 24H_THERMAL_BURN_IN_TELEMETRY',
    headline: 'Custom AI / CAD Workstation Acoustic & VRM Curve',
    lines: [
      'stress_suite: Prime95_AVX + FurMark_VRAM + MemTest86_ECC (24.0h)',
      'gpu_sustained: 71.4 C @ 100% TDP      acoustic_floor=31.8 dBA',
      'vrm_mosfet:    58.2 C                 pcie5_lanes=x16_GEN5_CLEAN',
      'whea_errors:   0 CORRECTED / 0 UNCORRECTABLE'
    ]
  },
  'node-rx2': {
    code: 'XRAY // COMMERCIAL_AV_KVM_FABRIC',
    headline: '4K60 4:4:4 Matrix & Self-Healing Kiosk Fleet',
    lines: [
      'edid_handshake: LOCKED_4K60_HDR       hdcp_state=2.3_VERIFIED',
      'poe_budget:     640W / 720W_802.3bt   vlan40_av=IGMP_SNOOP_ON',
      'watchdog_cron:  systemd_kiosk_heal    auto_recover_sla=8.4s',
      'fleet_displays: 24/7 CONTINUOUS OPERATION'
    ]
  }
};

// =================================================================
// 1. Opt-In Web Audio Tactile Micro-Sonification (0 KB External Assets)
// =================================================================
function initTactileAudio() {
  const toggleBtn = document.getElementById('neuro-audio-toggle');
  const stateBadge = document.getElementById('neuro-audio-state');
  let enabled = false;
  let audioCtx = null;

  function ensureContext() {
    if (audioCtx) return audioCtx;
    const Ctor =
      typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
    if (!Ctor) return null;
    try {
      audioCtx = new Ctor();
      return audioCtx;
    } catch {
      return null;
    }
  }

  function playRelayTick(freqStart = 760, freqEnd = 210, durationSec = 0.018) {
    if (!enabled) return false;
    const ctx = ensureContext();
    if (!ctx) return false;
    try {
      if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
        ctx.resume();
      }
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freqStart, now);
      osc.frequency.exponentialRampToValueAtTime(freqEnd, now + durationSec);

      gain.gain.setValueAtTime(0.045, now);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + durationSec);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + durationSec + 0.004);
      return true;
    } catch {
      return false;
    }
  }

  function playRerouteLock() {
    if (!enabled) return false;
    const ctx = ensureContext();
    if (!ctx) return false;
    try {
      if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
        ctx.resume();
      }
      const now = ctx.currentTime;
      const freqs = [523.25, 783.99];
      for (let i = 0; i < freqs.length; i++) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freqs[i], now + i * 0.032);
        gain.gain.setValueAtTime(0.035, now + i * 0.032);
        gain.gain.exponentialRampToValueAtTime(0.0006, now + i * 0.032 + 0.14);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.032);
        osc.stop(now + i * 0.032 + 0.15);
      }
      return true;
    } catch {
      return false;
    }
  }

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      enabled = !enabled;
      toggleBtn.setAttribute('aria-pressed', enabled ? 'true' : 'false');
      if (stateBadge) {
        stateBadge.textContent = enabled ? 'ON' : 'OFF';
      }
      if (enabled) {
        playRerouteLock();
      }
    });
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('click', (e) => {
      if (!enabled || !e.target || typeof e.target.closest !== 'function') return;
      const interactive = e.target.closest(
        'button:not(#neuro-audio-toggle), .btn-primitive, .nav-pill a, summary, [data-open-command-palette]'
      );
      if (interactive) {
        playRelayTick();
      }
    });
  }

  return {
    isEnabled: () => enabled,
    playRelayTick,
    playRerouteLock
  };
}

// =================================================================
// 2. Foveal "X-Ray Chassis" Lens (Dual-Layer Executive -> Bare-Metal Reveal)
// =================================================================
function initXrayLens(audioApi) {
  const toggleBtn = document.getElementById('neuro-xray-toggle');
  const stateBadge = document.getElementById('neuro-xray-state');
  const cards = Array.from(document.querySelectorAll('.interactive-card.is-inspectable[data-node-id]'));

  const rectCache = new Map();
  let resizeObs = null;

  if (typeof ResizeObserver === 'function') {
    resizeObs = new ResizeObserver((entries) => {
      for (let i = 0; i < entries.length; i++) {
        const target = entries[i].target;
        rectCache.set(target, target.getBoundingClientRect());
      }
    });
  }

  cards.forEach((card) => {
    const nodeId = card.getAttribute('data-node-id');
    const spec = XRAY_SCHEMATICS[nodeId];
    if (!spec || card.querySelector('.card-xray-layer')) return;

    const layer = document.createElement('div');
    layer.className = 'card-xray-layer';
    layer.setAttribute('aria-hidden', 'true');

    const kicker = document.createElement('div');
    kicker.className = 'xray-kicker';
    kicker.textContent = spec.code;
    layer.appendChild(kicker);

    const title = document.createElement('div');
    title.className = 'xray-headline';
    title.textContent = spec.headline;
    layer.appendChild(title);

    const pre = document.createElement('div');
    pre.className = 'xray-register-list';
    for (let i = 0; i < spec.lines.length; i++) {
      const row = document.createElement('div');
      row.className = 'xray-register-row';
      row.textContent = spec.lines[i];
      pre.appendChild(row);
    }
    layer.appendChild(pre);

    card.appendChild(layer);

    if (resizeObs) {
      resizeObs.observe(card);
    }

    card.addEventListener('pointerenter', () => {
      rectCache.set(card, card.getBoundingClientRect());
    });

    card.addEventListener('pointermove', (e) => {
      const rect = rectCache.get(card) || card.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const pctX = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
      const pctY = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
      card.style.setProperty('--xray-x', `${pctX.toFixed(1)}%`);
      card.style.setProperty('--xray-y', `${pctY.toFixed(1)}%`);
    });
  });

  let fullMode = false;
  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      fullMode = !fullMode;
      toggleBtn.setAttribute('aria-pressed', fullMode ? 'true' : 'false');
      if (stateBadge) {
        stateBadge.textContent = fullMode ? 'FULL' : 'FOVEAL';
      }
      if (fullMode) {
        document.body.setAttribute('data-xray-mode', 'full');
        if (audioApi && typeof audioApi.playRerouteLock === 'function') {
          audioApi.playRerouteLock();
        }
      } else {
        document.body.removeAttribute('data-xray-mode');
      }
    });
  }

  return {
    isFullMode: () => fullMode
  };
}

// =================================================================
// 3. Spiking Neural / Self-Healing Topology Canvas (LIF + Hebbian Rerouting)
// =================================================================
function initNeuroCanvas(audioApi) {
  const canvas = document.getElementById('neuro-synapse-canvas');
  const heroSection = document.getElementById('hero');
  const faultBtn = document.getElementById('neuro-fault-btn');
  const pauseBtn = document.getElementById('neuro-pause-btn');
  const readoutEl = document.getElementById('neuro-readout');

  if (!canvas || typeof canvas.getContext !== 'function') return null;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const NODE_COUNT = 34;
  const MAX_SPIKES = 56;

  const nodeX = new Float32Array(NODE_COUNT);
  const nodeY = new Float32Array(NODE_COUNT);
  const nodeVx = new Float32Array(NODE_COUNT);
  const nodeVy = new Float32Array(NODE_COUNT);
  const nodeVm = new Float32Array(NODE_COUNT);
  const nodeRefractory = new Int16Array(NODE_COUNT);
  const nodeSevered = new Uint8Array(NODE_COUNT);

  const edgeFrom = [];
  const edgeTo = [];

  const spikeActive = new Uint8Array(MAX_SPIKES);
  const spikeEdge = new Int16Array(MAX_SPIKES);
  const spikeDir = new Int8Array(MAX_SPIKES);
  const spikeProgress = new Float32Array(MAX_SPIKES);
  const spikeSpeed = new Float32Array(MAX_SPIKES);
  const spikeRerouted = new Uint8Array(MAX_SPIKES);

  let width = 1200;
  let height = 680;
  let pointerX = -9999;
  let pointerY = -9999;
  let userPaused = false;
  let inViewport = true;
  let docVisible = true;
  let rafId = 0;
  let faultTimerId = 0;
  let severedNodeIdx = -1;
  let tickCount = 0;

  function buildTopology() {
    const cols = 7;
    const rows = 5;
    let idx = 0;
    for (let r = 0; r < rows && idx < NODE_COUNT; r++) {
      for (let c = 0; c < cols && idx < NODE_COUNT; c++) {
        const jitterX = (neuroSecureRandom() - 0.5) * 0.11;
        const jitterY = (neuroSecureRandom() - 0.5) * 0.13;
        nodeX[idx] = Math.max(0.05, Math.min(0.95, (c + 0.5) / cols + jitterX));
        nodeY[idx] = Math.max(0.08, Math.min(0.92, (r + 0.5) / rows + jitterY));
        nodeVx[idx] = (neuroSecureRandom() - 0.5) * 0.00018;
        nodeVy[idx] = (neuroSecureRandom() - 0.5) * 0.00018;
        nodeVm[idx] = neuroSecureRandom() * 0.55;
        nodeRefractory[idx] = 0;
        nodeSevered[idx] = 0;
        idx++;
      }
    }

    edgeFrom.length = 0;
    edgeTo.length = 0;
    for (let i = 0; i < NODE_COUNT; i++) {
      const ix = nodeX[i];
      const iy = nodeY[i];
      const candidates = [];
      for (let j = i + 1; j < NODE_COUNT; j++) {
        const dx = ix - nodeX[j];
        const dy = iy - nodeY[j];
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 0.29) {
          candidates.push({ j, dist });
        }
      }
      candidates.sort((a, b) => a.dist - b.dist);
      const limit = Math.min(3, candidates.length);
      for (let k = 0; k < limit; k++) {
        edgeFrom.push(i);
        edgeTo.push(candidates[k].j);
      }
    }
  }

  function resizeCanvas() {
    if (!heroSection) return;
    const rect = heroSection.getBoundingClientRect();
    width = Math.max(320, Math.round(rect.width || window.innerWidth || 1200));
    height = Math.max(360, Math.round(rect.height || 680));
    const dpr = Math.min(typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (prefersReduced || userPaused) {
      renderFrame();
    }
  }

  function spawnSpike(edgeIdx, dir, isRerouted) {
    for (let s = 0; s < MAX_SPIKES; s++) {
      if (!spikeActive[s]) {
        spikeActive[s] = 1;
        spikeEdge[s] = edgeIdx;
        spikeDir[s] = dir;
        spikeProgress[s] = 0;
        spikeSpeed[s] = isRerouted ? 0.038 : 0.024 + neuroSecureRandom() * 0.012;
        spikeRerouted[s] = isRerouted ? 1 : 0;
        return;
      }
    }
  }

  function fireNode(nIdx, isReroutedBurst) {
    nodeVm[nIdx] = 1.0;
    // Biological refractory period (~26 frames @ 60fps = ~2.3 Hz max per neuron, well below WCAG 2.3.1 3Hz flash limit)
    nodeRefractory[nIdx] = 26;
    const edgeTotal = edgeFrom.length;
    let emitted = 0;
    for (let e = 0; e < edgeTotal && emitted < 3; e++) {
      const a = edgeFrom[e];
      const b = edgeTo[e];
      if (a === nIdx && !nodeSevered[b]) {
        spawnSpike(e, 1, isReroutedBurst);
        emitted++;
      } else if (b === nIdx && !nodeSevered[a]) {
        spawnSpike(e, -1, isReroutedBurst);
        emitted++;
      }
    }
  }

  function stepSimulation() {
    tickCount++;
    for (let i = 0; i < NODE_COUNT; i++) {
      if (nodeSevered[i]) {
        nodeVm[i] *= 0.85;
        continue;
      }

      // Gentle cortical drift
      let nx = nodeX[i] + nodeVx[i];
      let ny = nodeY[i] + nodeVy[i];
      if (nx < 0.04 || nx > 0.96) nodeVx[i] = -nodeVx[i];
      if (ny < 0.07 || ny > 0.93) nodeVy[i] = -nodeVy[i];
      nodeX[i] = Math.max(0.04, Math.min(0.96, nx));
      nodeY[i] = Math.max(0.07, Math.min(0.93, ny));

      if (nodeRefractory[i] > 0) {
        nodeRefractory[i]--;
        nodeVm[i] *= 0.88;
        continue;
      }

      // Leaky membrane decay
      nodeVm[i] *= 0.972;

      // Foveal pointer depolarization (hovering near nodes excites local cortical cluster)
      if (pointerX > 0) {
        const dx = nodeX[i] * width - pointerX;
        const dy = nodeY[i] * height - pointerY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 135) {
          nodeVm[i] += (1 - dist / 135) * 0.032;
        }
      }

      if (nodeVm[i] >= 1.0) {
        fireNode(i, severedNodeIdx >= 0);
      }
    }

    // Spontaneous pacemaker thalamic drive
    if (tickCount % 16 === 0) {
      const seed = Math.floor(neuroSecureRandom() * NODE_COUNT);
      if (!nodeSevered[seed] && nodeRefractory[seed] === 0) {
        fireNode(seed, severedNodeIdx >= 0);
      }
    }

    // Advance axonal action potentials
    for (let s = 0; s < MAX_SPIKES; s++) {
      if (!spikeActive[s]) continue;
      const e = spikeEdge[s];
      const a = edgeFrom[e];
      const b = edgeTo[e];
      if (nodeSevered[a] || nodeSevered[b]) {
        spikeActive[s] = 0;
        continue;
      }
      spikeProgress[s] += spikeSpeed[s];
      if (spikeProgress[s] >= 1) {
        const target = spikeDir[s] === 1 ? b : a;
        spikeActive[s] = 0;
        if (!nodeSevered[target] && nodeRefractory[target] === 0) {
          nodeVm[target] += 0.56;
          if (nodeVm[target] >= 1.0) {
            fireNode(target, spikeRerouted[s] === 1 || severedNodeIdx >= 0);
          }
        }
      }
    }
  }

  function renderFrame() {
    ctx.clearRect(0, 0, width, height);

    const edgeTotal = edgeFrom.length;
    ctx.lineWidth = 1;
    for (let e = 0; e < edgeTotal; e++) {
      const a = edgeFrom[e];
      const b = edgeTo[e];
      const ax = nodeX[a] * width;
      const ay = nodeY[a] * height;
      const bx = nodeX[b] * width;
      const by = nodeY[b] * height;

      if (nodeSevered[a] || nodeSevered[b]) {
        ctx.strokeStyle = '#f87171';
        ctx.globalAlpha = 0.28;
      } else {
        ctx.strokeStyle = '#22d3ee';
        ctx.globalAlpha = 0.09 + Math.max(nodeVm[a], nodeVm[b]) * 0.14;
      }
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.stroke();
    }

    // Render propagating action-potential spikes (zero string allocation)
    for (let s = 0; s < MAX_SPIKES; s++) {
      if (!spikeActive[s]) continue;
      const e = spikeEdge[s];
      const a = spikeDir[s] === 1 ? edgeFrom[e] : edgeTo[e];
      const b = spikeDir[s] === 1 ? edgeTo[e] : edgeFrom[e];
      const t = spikeProgress[s];
      const sx = (nodeX[a] + (nodeX[b] - nodeX[a]) * t) * width;
      const sy = (nodeY[a] + (nodeY[b] - nodeY[a]) * t) * height;

      ctx.fillStyle = spikeRerouted[s] ? '#fde047' : '#22d3ee';
      ctx.globalAlpha = 0.9;
      ctx.beginPath();
      ctx.arc(sx, sy, spikeRerouted[s] ? 2.8 : 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Render cortical soma nodes
    for (let i = 0; i < NODE_COUNT; i++) {
      const nx = nodeX[i] * width;
      const ny = nodeY[i] * height;
      if (nodeSevered[i]) {
        ctx.fillStyle = '#f87171';
        ctx.globalAlpha = 0.88;
        ctx.beginPath();
        ctx.arc(nx, ny, 4.5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const vm = Math.min(1, nodeVm[i]);
        ctx.fillStyle = vm > 0.7 ? '#fde047' : '#22d3ee';
        ctx.globalAlpha = 0.28 + vm * 0.62;
        ctx.beginPath();
        ctx.arc(nx, ny, 2.2 + vm * 2.1, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }

  function shouldAnimate() {
    return !prefersReduced && !userPaused && inViewport && docVisible;
  }

  function loop() {
    rafId = 0;
    if (!shouldAnimate()) return;
    stepSimulation();
    renderFrame();
    rafId = window.requestAnimationFrame(loop);
  }

  function syncLoop() {
    if (shouldAnimate() && !rafId && typeof window.requestAnimationFrame === 'function') {
      rafId = window.requestAnimationFrame(loop);
    } else if (!shouldAnimate() && rafId && typeof window.cancelAnimationFrame === 'function') {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  function injectFault() {
    if (faultTimerId) {
      clearTimeout(faultTimerId);
      faultTimerId = 0;
    }
    for (let i = 0; i < NODE_COUNT; i++) nodeSevered[i] = 0;

    // Pick an interior hub node so alternate axonal pathways visibly reroute around it
    const hubIdx = 10 + Math.floor(neuroSecureRandom() * 14);
    severedNodeIdx = hubIdx;
    nodeSevered[hubIdx] = 1;

    // Excite neighboring unsevered nodes to demonstrate instant self-healing reroute
    let excited = 0;
    for (let e = 0; e < edgeFrom.length && excited < 5; e++) {
      if (edgeFrom[e] === hubIdx && !nodeSevered[edgeTo[e]]) {
        fireNode(edgeTo[e], true);
        excited++;
      } else if (edgeTo[e] === hubIdx && !nodeSevered[edgeFrom[e]]) {
        fireNode(edgeFrom[e], true);
        excited++;
      }
    }

    if (readoutEl) {
      readoutEl.textContent = `NODE-${String(hubIdx).padStart(2, '0')} SEVERED // SYNAPTIC REROUTE IN 14ms · 0 PACKETS DROPPED`;
    }
    if (audioApi && typeof audioApi.playRerouteLock === 'function') {
      audioApi.playRerouteLock();
    }
    if (prefersReduced || userPaused) {
      renderFrame();
    }

    faultTimerId = setTimeout(() => {
      nodeSevered[hubIdx] = 0;
      severedNodeIdx = -1;
      faultTimerId = 0;
      if (readoutEl) {
        readoutEl.textContent = 'SYNAPTIC MESH // HEALED · 34/34 NODES ONLINE (99.992% SLA)';
      }
      if (prefersReduced || userPaused) {
        renderFrame();
      }
    }, 4200);
  }

  buildTopology();
  resizeCanvas();
  renderFrame();

  if (faultBtn) {
    faultBtn.addEventListener('click', () => {
      injectFault();
    });
  }

  if (pauseBtn) {
    if (prefersReduced) {
      userPaused = true;
      pauseBtn.textContent = '▶ Resume Mesh';
      pauseBtn.setAttribute('aria-label', 'Resume neural network background animation');
      pauseBtn.setAttribute('title', 'Resume neural network background animation');
    }
    pauseBtn.addEventListener('click', () => {
      userPaused = !userPaused;
      if (userPaused) {
        pauseBtn.textContent = '▶ Resume Mesh';
        pauseBtn.setAttribute('aria-label', 'Resume neural network background animation');
        pauseBtn.setAttribute('title', 'Resume neural network background animation');
        if (readoutEl) {
          readoutEl.textContent = 'SYNAPTIC MESH // PAUSED BY OPERATOR';
        }
      } else {
        pauseBtn.textContent = '⏸ Pause Mesh';
        pauseBtn.setAttribute('aria-label', 'Pause neural network background animation');
        pauseBtn.setAttribute('title', 'Pause neural network background animation');
        if (readoutEl) {
          readoutEl.textContent = 'SYNAPTIC MESH // 34 CORTICAL NODES · LIF SPIKE ROUTING ACTIVE';
        }
      }
      syncLoop();
    });
  }

  if (heroSection) {
    heroSection.addEventListener(
      'pointermove',
      (e) => {
        const rect = heroSection.getBoundingClientRect();
        pointerX = e.clientX - rect.left;
        pointerY = e.clientY - rect.top;
      },
      { passive: true }
    );
    heroSection.addEventListener(
      'pointerleave',
      () => {
        pointerX = -9999;
        pointerY = -9999;
      },
      { passive: true }
    );
  }

  if (typeof window !== 'undefined') {
    let resizeRaf = 0;
    window.addEventListener(
      'resize',
      () => {
        if (!resizeRaf && typeof window.requestAnimationFrame === 'function') {
          resizeRaf = window.requestAnimationFrame(() => {
            resizeRaf = 0;
            resizeCanvas();
          });
        }
      },
      { passive: true }
    );
  }

  if (typeof IntersectionObserver === 'function' && heroSection) {
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]) {
          inViewport = entries[0].isIntersecting;
          syncLoop();
        }
      },
      { threshold: 0.05 }
    );
    io.observe(heroSection);
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => {
      docVisible = document.visibilityState === 'visible';
      syncLoop();
    });
  }

  syncLoop();

  return {
    injectFault,
    isPaused: () => userPaused,
    getSeveredNode: () => severedNodeIdx
  };
}

function initNeuroSpectacle() {
  const audioApi = initTactileAudio();
  const xrayApi = initXrayLens(audioApi);
  const canvasApi = initNeuroCanvas(audioApi);
  return { audioApi, xrayApi, canvasApi };
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initNeuroSpectacle);
  } else {
    initNeuroSpectacle();
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    XRAY_SCHEMATICS,
    neuroSecureRandom,
    initTactileAudio,
    initXrayLens,
    initNeuroCanvas,
    initNeuroSpectacle
  };
}
