// =================================================================
// daca.me — High-Impact Silicon, Light-Transport & Scale Spectacle Engine
// 1. Hero Stage: WebGL2 GLSL Shader + Additive HDR Curved Fiber-Optic / Shockwave Renderer
// 2. Bento X-Ray: Graphical SVG Fluoroscope IC Die, PCB Traces & Live Waveforms (Zero Text Boxes)
// 3. Scale Scrubber: Continuous 9-Orders-of-Magnitude (3.0 ns -> 1.42 s) Hardware-to-WAN Zoom
// 4. Tactile Audio: Opt-In Web Audio API Mechanical Detent & Harmonic Synthesis (0 KB Assets)
//
// Sentinel Hardened: Zero Unsafe DOM Sinks, Web Crypto CSPRNG (Fail-Fast), Strict CSP Safe
// Bolt Optimized: TypedArray Pools, Zero Math.hypot, Visibility/Intersection Auto-Pause
// Palette Accessible: WCAG 2.2.2 Pause Control, WCAG 2.3.1 <3Hz Cap, Native Range Semantics
// =================================================================

const SVG_NS = 'http://www.w3.org/2000/svg';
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

function svgEl(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  const keys = Object.keys(attrs);
  for (let i = 0; i < keys.length; i++) {
    el.setAttribute(keys[i], String(attrs[keys[i]]));
  }
  return el;
}

function svgLabel(x, y, text, fill = '#22d3ee', size = 10, anchor = 'start') {
  const t = svgEl('text', {
    x,
    y,
    fill,
    'font-size': size,
    'font-family': 'JetBrains Mono, monospace',
    'font-weight': '600',
    'text-anchor': anchor,
    'letter-spacing': '0.05em'
  });
  t.textContent = text;
  return t;
}

// =================================================================
// Graphical Fluoroscope Schematics (IC Dies, 45-Deg PCB Traces & Waveforms)
// =================================================================
function buildGraphicalSchematicSvg(nodeId) {
  const svg = svgEl('svg', {
    viewBox: '0 0 520 230',
    class: 'xray-svg-schematic',
    'aria-hidden': 'true',
    preserveAspectRatio: 'xMidYMid meet'
  });

  // Subtle fluoroscope blueprint cross-reticle
  for (let gx = 40; gx < 520; gx += 60) {
    svg.appendChild(
      svgEl('line', {
        x1: gx,
        y1: 8,
        x2: gx,
        y2: 222,
        stroke: '#164e63',
        'stroke-width': 0.6,
        'stroke-dasharray': '2 4',
        opacity: 0.45
      })
    );
  }
  for (let gy = 30; gy < 225; gy += 48) {
    svg.appendChild(
      svgEl('line', {
        x1: 12,
        y1: gy,
        x2: 508,
        y2: gy,
        stroke: '#164e63',
        'stroke-width': 0.6,
        'stroke-dasharray': '2 4',
        opacity: 0.45
      })
    );
  }

  if (nodeId === 'node-01') {
    // Legacy EOL Endpoints -> Lifecycle Standardization -> 24/7 Commercial Display Fleet + Continuous Loop Heartbeat
    svg.appendChild(svgLabel(18, 22, 'FLUOROSCOPE // 170-ENDPOINT 24/7 DISPLAY & LINUX KIOSK FLEET', '#22d3ee', 9.5));

    // Legacy & Air-Gapped source cages
    svg.appendChild(svgEl('rect', { x: 18, y: 42, width: 92, height: 46, rx: 4, fill: '#071322', stroke: '#22d3ee', 'stroke-width': 1.5 }));
    svg.appendChild(svgLabel(64, 62, 'UBUNTU 24.04', '#fde047', 10, 'middle'));
    svg.appendChild(svgLabel(64, 77, 'EOL RESCUE', '#94a3b8', 8, 'middle'));

    svg.appendChild(svgEl('rect', { x: 18, y: 126, width: 92, height: 46, rx: 4, fill: '#071322', stroke: '#10b981', 'stroke-width': 1.5 }));
    svg.appendChild(svgLabel(64, 146, 'AIR-GAPPED', '#10b981', 10, 'middle'));
    svg.appendChild(svgLabel(64, 161, 'WIN11 / KIOSK', '#94a3b8', 8, 'middle'));

    // 45-degree differential pair PCB traces into central lifecycle controller
    const traces = [
      { d: 'M 110 58 L 154 58 L 182 86 L 214 86', color: '#22d3ee' },
      { d: 'M 110 72 L 148 72 L 176 98 L 214 98', color: '#22d3ee' },
      { d: 'M 110 142 L 154 142 L 182 118 L 214 118', color: '#10b981' },
      { d: 'M 110 156 L 160 156 L 188 130 L 214 130', color: '#10b981' },
      { d: 'M 326 84 L 366 84 L 388 62 L 496 62', color: '#fde047' },
      { d: 'M 326 108 L 496 108', color: '#22d3ee' },
      { d: 'M 326 132 L 366 132 L 388 154 L 496 154', color: '#10b981' }
    ];
    traces.forEach((tr, idx) => {
      svg.appendChild(svgEl('path', { d: tr.d, fill: 'none', stroke: tr.color, 'stroke-width': 1.8, opacity: 0.85, class: 'xray-trace-line' }));
      svg.appendChild(svgEl('path', { d: tr.d, fill: 'none', stroke: '#ffffff', 'stroke-width': 2.2, 'stroke-dasharray': '6 44', class: `xray-signal-pulse pulse-${idx % 3}` }));
    });

    // Central 24/7 Display Fleet Controller Die + Pin Pads
    svg.appendChild(svgEl('rect', { x: 214, y: 60, width: 112, height: 96, rx: 6, fill: '#081526', stroke: '#fde047', 'stroke-width': 1.8 }));
    svg.appendChild(svgEl('rect', { x: 228, y: 74, width: 84, height: 68, rx: 3, fill: '#0c1f38', stroke: '#22d3ee', 'stroke-width': 1 }));
    for (let px = 226; px <= 314; px += 12) {
      svg.appendChild(svgEl('line', { x1: px, y1: 53, x2: px, y2: 60, stroke: '#fde047', 'stroke-width': 2 }));
      svg.appendChild(svgEl('line', { x1: px, y1: 156, x2: px, y2: 163, stroke: '#fde047', 'stroke-width': 2 }));
    }
    svg.appendChild(svgLabel(270, 104, '24/7 FLEET', '#fde047', 11, 'middle'));
    svg.appendChild(svgLabel(270, 120, '170 SCREENS', '#22d3ee', 8.5, 'middle'));

    // Right display fleet tier labels
    svg.appendChild(svgLabel(494, 55, 'BEETRONICS 24/7 USB LOOP', '#fde047', 8.5, 'end'));
    svg.appendChild(svgLabel(494, 101, 'SURFACE / ATOM -> UBUNTU', '#22d3ee', 8.5, 'end'));
    svg.appendChild(svgLabel(494, 147, 'LOCKED ANDROID VLC KIOSKS', '#10b981', 8.5, 'end'));

    // Bottom 24/7 Playback Heartbeat Waveform
    svg.appendChild(svgEl('rect', { x: 18, y: 184, width: 484, height: 34, rx: 4, fill: '#050c16', stroke: '#1e3a5f', 'stroke-width': 1 }));
    svg.appendChild(
      svgEl('path', {
        d: 'M 26 201 L 70 201 L 76 190 L 82 212 L 88 201 L 152 201 L 158 190 L 164 212 L 170 201 L 234 201 L 240 190 L 246 212 L 252 201 L 316 201 L 322 190 L 328 212 L 334 201 L 402 201 L 408 190 L 414 212 L 420 201 L 494 201',
        fill: 'none',
        stroke: '#22d3ee',
        'stroke-width': 1.5,
        class: 'xray-scope-wave'
      })
    );
    svg.appendChild(svgLabel(492, 196, '169/170 ACTIVE · 99%+ 24/7 UPTIME', '#22d3ee', 8, 'end'));
  } else if (nodeId === 'node-03') {
    // Concentric Zero-Trust Firewall Ring Gates + Deflected Threat Vectors + Verified Enclave Core
    svg.appendChild(svgLabel(18, 22, 'FLUOROSCOPE // ENDPOINT ISOLATION & STRICT CSP LATTICE', '#22d3ee', 9.5));

    // Concentric security rings
    svg.appendChild(svgEl('circle', { cx: 260, cy: 122, r: 86, fill: 'none', stroke: '#22d3ee', 'stroke-width': 1.4, 'stroke-dasharray': '8 5', opacity: 0.7 }));
    svg.appendChild(svgEl('circle', { cx: 260, cy: 122, r: 60, fill: 'none', stroke: '#10b981', 'stroke-width': 1.5, opacity: 0.85 }));
    svg.appendChild(svgEl('circle', { cx: 260, cy: 122, r: 34, fill: '#091c2b', stroke: '#fde047', 'stroke-width': 2 }));
    svg.appendChild(svgLabel(260, 120, "CSP 'SELF'", '#fde047', 9.5, 'middle'));
    svg.appendChild(svgLabel(260, 133, 'AIR-GAPPED', '#22d3ee', 7.5, 'middle'));

    // Blocked rogue vectors deflecting off outer ring (crimson)
    const blocked = [
      'M 28 62 L 176 96 L 146 52',
      'M 32 178 L 179 148 L 142 192',
      'M 490 66 L 344 96 L 376 50'
    ];
    blocked.forEach((d) => {
      svg.appendChild(svgEl('path', { d, fill: 'none', stroke: '#f87171', 'stroke-width': 1.8 }));
    });
    svg.appendChild(svgEl('circle', { cx: 176, cy: 96, r: 4.5, fill: '#f87171' }));
    svg.appendChild(svgEl('circle', { cx: 179, cy: 148, r: 4.5, fill: '#f87171' }));
    svg.appendChild(svgEl('circle', { cx: 344, cy: 96, r: 4.5, fill: '#f87171' }));
    svg.appendChild(svgLabel(28, 52, 'XSS / INLINE BLOCKED', '#f87171', 8.5));
    svg.appendChild(svgLabel(492, 52, '0 INNERHTML SINKS', '#f87171', 8.5, 'end'));

    // Verified mTLS / signed tunnel piercing cleanly into core
    svg.appendChild(svgEl('path', { d: 'M 492 174 L 352 174 L 294 126', fill: 'none', stroke: '#10b981', 'stroke-width': 2.2 }));
    svg.appendChild(svgEl('path', { d: 'M 492 174 L 352 174 L 294 126', fill: 'none', stroke: '#fde047', 'stroke-width': 2.6, 'stroke-dasharray': '6 34', class: 'xray-signal-pulse pulse-0' }));
    svg.appendChild(svgLabel(492, 166, 'TLS 1.3 + STRICT CSP VERIFIED', '#10b981', 8.5, 'end'));
  } else if (nodeId === 'node-02') {
    // DaedalusX64 Silicon Pipeline: N64 RDP Combiner -> MIPS R4300i -> PSP Allegrex VFPU 4x4 SIMD -> 2MB eDRAM Die
    svg.appendChild(svgLabel(18, 22, 'SILICON DIE MAP // N64 RDP -> ALLEGREX VFPU -> 2,048 KB EDRAM', '#fde047', 9.5));

    const blocks = [
      { x: 18, y: 52, w: 104, h: 112, stroke: '#22d3ee', title: 'N64 RDP', sub1: '2-CYCLE MUX', sub2: '(T0-PRIM)*ENV' },
      { x: 152, y: 52, w: 108, h: 112, stroke: '#fde047', title: 'MIPS DYNAREC', sub1: 'R4300i -> R4000', sub2: 'JIT CODE CACHE' },
      { x: 290, y: 52, w: 106, h: 112, stroke: '#10b981', title: 'PSP VFPU', sub1: '4x4 SIMD FPU', sub2: 'vmmul.q 22 CYC' },
      { x: 424, y: 52, w: 80, h: 112, stroke: '#22d3ee', title: '2MB eDRAM', sub1: 'GU_TFX_BLEND', sub2: '60.0 FPS LOCK' }
    ];

    blocks.forEach((b) => {
      svg.appendChild(svgEl('rect', { x: b.x, y: b.y, width: b.w, height: b.h, rx: 5, fill: '#071424', stroke: b.stroke, 'stroke-width': 1.7 }));
      // Internal silicon register sub-cells
      for (let ry = b.y + 56; ry < b.y + 102; ry += 14) {
        svg.appendChild(svgEl('rect', { x: b.x + 10, y: ry, width: b.w - 20, height: 9, rx: 1.5, fill: '#0d223a', stroke: b.stroke, 'stroke-width': 0.7, opacity: 0.75 }));
      }
      svg.appendChild(svgLabel(b.x + b.w / 2, b.y + 22, b.title, b.stroke, 9.5, 'middle'));
      svg.appendChild(svgLabel(b.x + b.w / 2, b.y + 36, b.sub1, '#e2e8f0', 8, 'middle'));
      svg.appendChild(svgLabel(b.x + b.w / 2, b.y + 49, b.sub2, '#94a3b8', 7.2, 'middle'));
    });

    // High-speed 32-bit / 128-bit parallel silicon buses between dies
    const busX = [
      [122, 152],
      [260, 290],
      [396, 424]
    ];
    busX.forEach(([x1, x2], bIdx) => {
      for (let by = 74; by <= 142; by += 17) {
        svg.appendChild(svgEl('line', { x1, y1: by, x2, y2: by, stroke: '#fde047', 'stroke-width': 1.6 }));
        svg.appendChild(svgEl('line', { x1, y1: by, x2, y2: by, stroke: '#ffffff', 'stroke-width': 2.2, 'stroke-dasharray': '4 18', class: `xray-signal-pulse pulse-${bIdx}` }));
      }
    });

    // Frame-time deterministic clock bar
    svg.appendChild(svgEl('rect', { x: 18, y: 182, width: 486, height: 32, rx: 4, fill: '#050c16', stroke: '#1e3a5f', 'stroke-width': 1 }));
    for (let fx = 28; fx < 492; fx += 24) {
      svg.appendChild(svgEl('path', { d: `M ${fx} 206 L ${fx} 190 L ${fx + 12} 190 L ${fx + 12} 206`, fill: 'none', stroke: '#10b981', 'stroke-width': 1.4 }));
    }
    svg.appendChild(svgLabel(494, 195, 'VSYNC 16.66ms · ZERO EDRAM SPILL', '#fde047', 8, 'end'));
  } else if (nodeId === 'node-rx1') {
    // 24-Hour Burn-In Thermal Curve + VRM Phase Array + Laminar Airflow Vectors
    svg.appendChild(svgLabel(18, 22, 'THERMAL FLUOROSCOPE // 24H PRIME95 + FURMARK EQUILIBRIUM CURVE', '#fde047', 9.5));

    // Graph frame
    svg.appendChild(svgEl('rect', { x: 24, y: 40, width: 312, height: 156, rx: 5, fill: '#06101d', stroke: '#22d3ee', 'stroke-width': 1.4 }));
    // Asymptotic thermal plateau curve (28C -> 71.4C flatline, well below 90C throttle line)
    svg.appendChild(svgEl('line', { x1: 32, y1: 64, x2: 328, y2: 64, stroke: '#f87171', 'stroke-width': 1, 'stroke-dasharray': '4 4' }));
    svg.appendChild(svgLabel(324, 58, '90C THROTTLE CEILING', '#f87171', 7.5, 'end'));

    svg.appendChild(
      svgEl('path', {
        d: 'M 34 176 Q 68 96, 124 94 L 326 94',
        fill: 'none',
        stroke: '#fde047',
        'stroke-width': 2.6
      })
    );
    svg.appendChild(
      svgEl('path', {
        d: 'M 34 182 Q 74 128, 128 124 L 326 124',
        fill: 'none',
        stroke: '#22d3ee',
        'stroke-width': 2
      })
    );
    svg.appendChild(svgLabel(322, 87, 'GPU CORE: 71.4 C @ 24.0H', '#fde047', 8, 'end'));
    svg.appendChild(svgLabel(322, 118, 'VRM MOSFET: 58.2 C · 31.8 dBA', '#22d3ee', 8, 'end'));

    // Right side: 8-Phase VRM Choke Array & PCIe Gen5 x16 Lanes
    svg.appendChild(svgEl('rect', { x: 354, y: 40, width: 146, height: 156, rx: 5, fill: '#071424', stroke: '#10b981', 'stroke-width': 1.5 }));
    svg.appendChild(svgLabel(427, 58, 'VRM 16+2+2 STAGE', '#10b981', 8.5, 'middle'));
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 4; c++) {
        svg.appendChild(svgEl('rect', { x: 368 + c * 30, y: 70 + r * 32, width: 22, height: 22, rx: 3, fill: '#0e243d', stroke: '#22d3ee', 'stroke-width': 1.2 }));
      }
    }
    svg.appendChild(svgLabel(427, 154, 'WHEA ERRORS: 0', '#fde047', 9, 'middle'));
    svg.appendChild(svgLabel(427, 172, 'ECC / XMP VERIFIED', '#94a3b8', 7.8, 'middle'));
  } else {
    // node-rx2: 4x4 4K60 AV Crosspoint Matrix & Self-Healing Watchdog Loop
    svg.appendChild(svgLabel(18, 22, 'MATRIX FLUOROSCOPE // 4K60 4:4:4 CROSSPOINT & WATCHDOG FABRIC', '#22d3ee', 9.5));

    for (let i = 0; i < 4; i++) {
      const y = 58 + i * 36;
      svg.appendChild(svgEl('line', { x1: 78, y1: y, x2: 330, y2: y, stroke: '#22d3ee', 'stroke-width': 1.4, opacity: 0.75 }));
      svg.appendChild(svgLabel(70, y + 3, `IN-${i + 1}`, '#94a3b8', 8.5, 'end'));
    }
    for (let j = 0; j < 4; j++) {
      const x = 126 + j * 56;
      svg.appendChild(svgEl('line', { x1: x, y1: 42, x2: x, y2: 184, stroke: '#10b981', 'stroke-width': 1.4, opacity: 0.75 }));
      svg.appendChild(svgLabel(x, 200, `OUT-${j + 1}`, '#94a3b8', 8.5, 'middle'));
    }
    // Active locked crosspoints
    const locks = [
      [126, 58],
      [182, 94],
      [238, 130],
      [294, 166]
    ];
    locks.forEach(([lx, ly]) => {
      svg.appendChild(svgEl('circle', { cx: lx, cy: ly, r: 6.5, fill: '#071424', stroke: '#fde047', 'stroke-width': 2 }));
      svg.appendChild(svgEl('circle', { cx: lx, cy: ly, r: 2.5, fill: '#fde047' }));
    });

    svg.appendChild(svgEl('rect', { x: 356, y: 50, width: 144, height: 140, rx: 6, fill: '#071424', stroke: '#fde047', 'stroke-width': 1.5 }));
    svg.appendChild(svgLabel(428, 76, 'POE++ 802.3bt', '#fde047', 9.5, 'middle'));
    svg.appendChild(svgLabel(428, 96, '640W / 720W CLEAN', '#22d3ee', 8.2, 'middle'));
    svg.appendChild(svgLabel(428, 126, 'EDID 4K60 LOCK', '#10b981', 8.8, 'middle'));
    svg.appendChild(svgLabel(428, 148, 'HEAL SLA: 8.4s', '#e2e8f0', 8.2, 'middle'));
  }

  return svg;
}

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
// 2. Graphical Fluoroscope "X-Ray Chassis" Lens (Zero Text-Box Overlays)
// =================================================================
const XRAY_NODE_IDS = ['node-01', 'node-03', 'node-02', 'node-rx1', 'node-rx2'];

function initXrayLens(audioApi) {
  const toggleBtn = document.getElementById('neuro-xray-toggle');
  const stateBadge = document.getElementById('neuro-xray-state');
  const cards = Array.from(
    document.querySelectorAll('.interactive-card.is-inspectable[data-node-id]')
  );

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
    if (!XRAY_NODE_IDS.includes(nodeId) || card.querySelector('.card-xray-layer')) return;

    const layer = document.createElement('div');
    layer.className = 'card-xray-layer';
    layer.setAttribute('aria-hidden', 'true');

    const schematicSvg = buildGraphicalSchematicSvg(nodeId);
    layer.appendChild(schematicSvg);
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
// 3. Hero Stage: WebGL2 GLSL Light-Field Backdrop + HDR Curved Arterial Conduit Engine
// =================================================================
function initWebglBackdropShader(gl) {
  const vsSource = `#version 300 es
    in vec2 a_pos;
    out vec2 v_uv;
    void main() {
      v_uv = a_pos * 0.5 + 0.5;
      gl_Position = vec4(a_pos, 0.0, 1.0);
    }`;
  const fsSource = `#version 300 es
    precision highp float;
    in vec2 v_uv;
    uniform float u_time;
    uniform vec2 u_shock;
    uniform float u_shockRadius;
    out vec4 outColor;
    void main() {
      vec2 uv = v_uv;
      float waveA = sin(uv.x * 8.5 + u_time * 0.65) * cos(uv.y * 6.5 - u_time * 0.48);
      float waveB = sin((uv.x + uv.y) * 11.0 - u_time * 0.38);
      float caustic = max(0.0, waveA * 0.65 + waveB * 0.35);
      float cyanPool = smoothstep(0.74, -0.15, length(uv - vec2(0.58, 0.46)));
      float amberPool = smoothstep(0.58, -0.1, length(uv - vec2(0.76, 0.54)));
      vec3 col = vec3(0.015, 0.065, 0.12) * cyanPool
               + vec3(0.11, 0.072, 0.012) * amberPool * 0.65
               + vec3(0.0, 0.14, 0.19) * caustic * 0.28;
      if (u_shockRadius > 0.0) {
        float d = length(uv - u_shock);
        float ringGold = exp(-abs(d - u_shockRadius) * 30.0);
        float ringCyan = exp(-abs(d - u_shockRadius * 0.84) * 36.0);
        col += vec3(0.99, 0.85, 0.24) * ringGold * 0.62 + vec3(0.13, 0.83, 0.93) * ringCyan * 0.34;
      }
      outColor = vec4(col, 1.0);
    }`;

  function compile(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      gl.deleteShader(s);
      return null;
    }
    return s;
  }

  const vs = compile(gl.VERTEX_SHADER, vsSource);
  const fs = compile(gl.FRAGMENT_SHADER, fsSource);
  if (!vs || !fs) return null;

  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
    gl.STATIC_DRAW
  );
  const loc = gl.getAttribLocation(prog, 'a_pos');
  const uTime = gl.getUniformLocation(prog, 'u_time');
  const uShock = gl.getUniformLocation(prog, 'u_shock');
  const uShockRadius = gl.getUniformLocation(prog, 'u_shockRadius');

  return {
    draw(timeSec, shockXNorm, shockYNorm, shockRadNorm, w, h) {
      gl.viewport(0, 0, w, h);
      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      gl.uniform1f(uTime, timeSec);
      gl.uniform2f(uShock, shockXNorm, 1.0 - shockYNorm);
      gl.uniform1f(uShockRadius, shockRadNorm);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    }
  };
}

const EMPTY_DASH = [];
const STANDBY_DASH = [5, 6];
const VRRP_DASH = [3, 4];

const ROLE_PRIMARY_UPLINK = 0;
const ROLE_PRIMARY_DIST = 1;
const ROLE_STANDBY_UPLINK = 2;
const ROLE_STANDBY_DIST = 3;
const ROLE_HA_VRRP = 4;
const ROLE_VLAN_RING = 5;
const ROLE_ACCESS_LEAF = 6;

const WAN_TOPOLOGY_NODES = [
  // Tier 0: Content Loop Sources (Legacy Kiosk Source vs Standardized 24/7 USB Loop)
  { x: 0.49, y: 0.165, tier: 0, label: 'LEGACY EOL', sub: 'SURFACE / ATOM' },
  { x: 0.80, y: 0.165, tier: 0, label: '24/7 USB LOOP', sub: 'BEETRONICS STD' },
  // Tier 1: Fleet Lifecycle Controllers (Linux Rescue & Air-Gap Isolation)
  { x: 0.49, y: 0.34, tier: 1, label: 'LINUX-24.04', sub: 'EOL RESCUE' },
  { x: 0.80, y: 0.34, tier: 1, label: 'FLEET-STD', sub: '24/7 DISPLAYS' },
  // Tier 2: 170-Endpoint Fleet Segments
  { x: 0.31, y: 0.56, tier: 2, label: 'TIER-01', sub: '24/7 SCREENS' },
  { x: 0.50, y: 0.535, tier: 2, label: 'TIER-02', sub: 'UBUNTU 24.04' },
  { x: 0.71, y: 0.535, tier: 2, label: 'TIER-03', sub: 'AIRGAP WIN11' },
  { x: 0.90, y: 0.56, tier: 2, label: 'TIER-04', sub: 'LOCKED KIOSKS' },
  // Tier 3: 170 Commercial Display & Kiosk Endpoints across 4 lifecycle tiers
  // VLAN-10 enclave (indices 8..12)
  { x: 0.16, y: 0.73, tier: 3, label: '', sub: '' },
  { x: 0.21, y: 0.81, tier: 3, label: '', sub: '' },
  { x: 0.27, y: 0.74, tier: 3, label: '', sub: '' },
  { x: 0.33, y: 0.82, tier: 3, label: '', sub: '' },
  { x: 0.38, y: 0.73, tier: 3, label: '', sub: '' },
  // VLAN-20 enclave (indices 13..18)
  { x: 0.43, y: 0.72, tier: 3, label: '', sub: '' },
  { x: 0.46, y: 0.81, tier: 3, label: '', sub: '' },
  { x: 0.495, y: 0.74, tier: 3, label: '', sub: '' },
  { x: 0.53, y: 0.82, tier: 3, label: '', sub: '' },
  { x: 0.565, y: 0.73, tier: 3, label: '', sub: '' },
  { x: 0.60, y: 0.80, tier: 3, label: '', sub: '' },
  // VLAN-30 enclave (indices 19..24)
  { x: 0.645, y: 0.73, tier: 3, label: '', sub: '' },
  { x: 0.675, y: 0.81, tier: 3, label: '', sub: '' },
  { x: 0.705, y: 0.74, tier: 3, label: '', sub: '' },
  { x: 0.735, y: 0.82, tier: 3, label: '', sub: '' },
  { x: 0.765, y: 0.725, tier: 3, label: '', sub: '' },
  { x: 0.795, y: 0.805, tier: 3, label: '', sub: '' },
  // VLAN-40 enclave (indices 25..29)
  { x: 0.835, y: 0.73, tier: 3, label: '', sub: '' },
  { x: 0.865, y: 0.81, tier: 3, label: '', sub: '' },
  { x: 0.90, y: 0.74, tier: 3, label: '', sub: '' },
  { x: 0.93, y: 0.815, tier: 3, label: '', sub: '' },
  { x: 0.955, y: 0.725, tier: 3, label: '', sub: '' }
];

const WAN_TOPOLOGY_EDGES = [
  // Tier 0 -> Tier 1: Dual-WAN Optical Uplinks
  [0, 2, ROLE_PRIMARY_UPLINK, -1],
  [0, 3, ROLE_PRIMARY_UPLINK, 1],
  [1, 3, ROLE_STANDBY_UPLINK, 1],
  [1, 2, ROLE_STANDBY_UPLINK, -1],
  // Tier 1 <-> Tier 1: HA VRRP Heartbeat Sync Cross-Link
  [2, 3, ROLE_HA_VRRP, -1],
  // Tier 1 -> Tier 2: Primary 802.1Q Fiber Trunks (CORE-01 -> VLAN 10..40)
  [2, 4, ROLE_PRIMARY_DIST, -1],
  [2, 5, ROLE_PRIMARY_DIST, -1],
  [2, 6, ROLE_PRIMARY_DIST, 1],
  [2, 7, ROLE_PRIMARY_DIST, 1],
  // Tier 1 -> Tier 2: Redundant Failover Trunks (CORE-02 -> VLAN 10..40)
  [3, 4, ROLE_STANDBY_DIST, -1],
  [3, 5, ROLE_STANDBY_DIST, -1],
  [3, 6, ROLE_STANDBY_DIST, 1],
  [3, 7, ROLE_STANDBY_DIST, 1],
  // Tier 2 <-> Tier 2: East-West LACP / ECMP Ring
  [4, 5, ROLE_VLAN_RING, 1],
  [5, 6, ROLE_VLAN_RING, -1],
  [6, 7, ROLE_VLAN_RING, 1],
  // Tier 2 -> Tier 3: VLAN-10 Endpoint Cluster Drops (44 Nodes)
  [4, 8, ROLE_ACCESS_LEAF, -1],
  [4, 9, ROLE_ACCESS_LEAF, -1],
  [4, 10, ROLE_ACCESS_LEAF, 1],
  [4, 11, ROLE_ACCESS_LEAF, 1],
  [4, 12, ROLE_ACCESS_LEAF, 1],
  [8, 9, ROLE_ACCESS_LEAF, 1],
  [10, 11, ROLE_ACCESS_LEAF, -1],
  // Tier 2 -> Tier 3: VLAN-20 Workstation Cluster Drops (52 Nodes)
  [5, 13, ROLE_ACCESS_LEAF, -1],
  [5, 14, ROLE_ACCESS_LEAF, -1],
  [5, 15, ROLE_ACCESS_LEAF, -1],
  [5, 16, ROLE_ACCESS_LEAF, 1],
  [5, 17, ROLE_ACCESS_LEAF, 1],
  [5, 18, ROLE_ACCESS_LEAF, 1],
  [14, 16, ROLE_ACCESS_LEAF, 1],
  [17, 18, ROLE_ACCESS_LEAF, -1],
  // Tier 2 -> Tier 3: VLAN-30 Compute / AI Cluster Drops (46 Nodes)
  [6, 19, ROLE_ACCESS_LEAF, -1],
  [6, 20, ROLE_ACCESS_LEAF, -1],
  [6, 21, ROLE_ACCESS_LEAF, -1],
  [6, 22, ROLE_ACCESS_LEAF, 1],
  [6, 23, ROLE_ACCESS_LEAF, 1],
  [6, 24, ROLE_ACCESS_LEAF, 1],
  [20, 22, ROLE_ACCESS_LEAF, 1],
  [23, 24, ROLE_ACCESS_LEAF, -1],
  // Tier 2 -> Tier 3: VLAN-40 Isolated AV / IoT Enclave Drops (32 Nodes)
  [7, 25, ROLE_ACCESS_LEAF, -1],
  [7, 26, ROLE_ACCESS_LEAF, -1],
  [7, 27, ROLE_ACCESS_LEAF, 1],
  [7, 28, ROLE_ACCESS_LEAF, 1],
  [7, 29, ROLE_ACCESS_LEAF, 1],
  [25, 26, ROLE_ACCESS_LEAF, 1],
  [27, 28, ROLE_ACCESS_LEAF, -1]
];

function initNeuroCanvas(audioApi) {
  const canvas = document.getElementById('neuro-synapse-canvas');
  const heroSection = document.getElementById('hero');
  const faultBtn = document.getElementById('neuro-fault-btn');
  const pauseBtn = document.getElementById('neuro-pause-btn');
  const readoutEl = document.getElementById('neuro-readout');

  if (!canvas || typeof canvas.getContext !== 'function') return null;

  // High-luminance 4-tier Dual-WAN / 802.1Q VLAN light-transport stage (with optional WebGL2 shader companion)
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const isCompactViewport =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(max-width: 768px)').matches;

  let glShader = null;
  if (!isCompactViewport && typeof document !== 'undefined' && heroSection && !heroSection.querySelector('.neuro-webgl-underlay')) {
    try {
      const glCanvas = document.createElement('canvas');
      glCanvas.className = 'neuro-webgl-underlay';
      glCanvas.setAttribute('aria-hidden', 'true');
      const gl = glCanvas.getContext('webgl2', {
        antialias: false,
        depth: false,
        stencil: false,
        failIfMajorPerformanceCaveat: true
      });
      if (gl && typeof gl.createShader === 'function') {
        const compiled = initWebglBackdropShader(gl);
        if (compiled) {
          heroSection.insertBefore(glCanvas, canvas);
          glShader = { canvas: glCanvas, api: compiled };
        }
      }
    } catch {
      glShader = null;
    }
  }

  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const NODE_COUNT = WAN_TOPOLOGY_NODES.length;
  const MAX_SPIKES = 72;

  const anchorX = new Float32Array(NODE_COUNT);
  const anchorY = new Float32Array(NODE_COUNT);
  const nodeX = new Float32Array(NODE_COUNT);
  const nodeY = new Float32Array(NODE_COUNT);
  const nodePhase = new Float32Array(NODE_COUNT);
  const nodeTier = new Uint8Array(NODE_COUNT);
  const nodeVm = new Float32Array(NODE_COUNT);
  const nodeRefractory = new Int16Array(NODE_COUNT);
  const nodeSevered = new Uint8Array(NODE_COUNT);
  const nodeDegree = new Uint8Array(NODE_COUNT);

  const edgeFrom = [];
  const edgeTo = [];
  const edgeRole = [];
  const edgeCurveSign = [];

  const spikeActive = new Uint8Array(MAX_SPIKES);
  const spikeEdge = new Int16Array(MAX_SPIKES);
  const spikeDir = new Int8Array(MAX_SPIKES);
  const spikeProgress = new Float32Array(MAX_SPIKES);
  const spikeSpeed = new Float32Array(MAX_SPIKES);
  const spikeRerouted = new Uint8Array(MAX_SPIKES);

  let width = 1280;
  let height = 720;
  let pointerX = -9999;
  let pointerY = -9999;
  let userPaused = false;
  let inViewport = true;
  let docVisible = true;
  let rafId = 0;
  let lastFrameTime = 0;
  let faultTimerId = 0;
  let severedNodeIdx = -1;
  let faultCycle = 0;
  let shockwaveProgress = 0;
  let shockwaveOriginX = 0.49;
  let shockwaveOriginY = 0.165;
  let tickCount = 0;

  function isEdgeSevered(eIdx) {
    const a = edgeFrom[eIdx];
    const b = edgeTo[eIdx];
    if (nodeSevered[a] || nodeSevered[b]) return true;
    // If primary WAN-A or CORE-01 is severed, primary WAN-A uplinks lose carrier
    if (severedNodeIdx >= 0 && edgeRole[eIdx] === ROLE_PRIMARY_UPLINK) return true;
    return false;
  }

  function isStandbyRole(role) {
    return role === ROLE_STANDBY_UPLINK || role === ROLE_STANDBY_DIST;
  }

  function isFailoverTrunk(eIdx) {
    if (severedNodeIdx < 0 || isEdgeSevered(eIdx)) return false;
    const role = edgeRole[eIdx];
    return role === ROLE_STANDBY_UPLINK || role === ROLE_STANDBY_DIST || role === ROLE_HA_VRRP;
  }

  function buildTopology() {
    for (let i = 0; i < NODE_COUNT; i++) {
      const spec = WAN_TOPOLOGY_NODES[i];
      const microJitterX = spec.tier === 3 ? (neuroSecureRandom() - 0.5) * 0.012 : 0;
      const microJitterY = spec.tier === 3 ? (neuroSecureRandom() - 0.5) * 0.014 : 0;
      anchorX[i] = spec.x + microJitterX;
      anchorY[i] = spec.y + microJitterY;
      nodeX[i] = anchorX[i];
      nodeY[i] = anchorY[i];
      nodePhase[i] = neuroSecureRandom() * Math.PI * 2;
      nodeTier[i] = spec.tier;
      nodeVm[i] = spec.tier <= 2 ? 0.58 + neuroSecureRandom() * 0.25 : 0.32 + neuroSecureRandom() * 0.38;
      nodeRefractory[i] = 0;
      nodeSevered[i] = 0;
      nodeDegree[i] = 0;
    }

    edgeFrom.length = 0;
    edgeTo.length = 0;
    edgeRole.length = 0;
    edgeCurveSign.length = 0;

    for (let e = 0; e < WAN_TOPOLOGY_EDGES.length; e++) {
      const def = WAN_TOPOLOGY_EDGES[e];
      edgeFrom.push(def[0]);
      edgeTo.push(def[1]);
      edgeRole.push(def[2]);
      edgeCurveSign.push(def[3]);
      nodeDegree[def[0]]++;
      nodeDegree[def[1]]++;
    }

    // Seed initial steady-state WAN-A -> CORE-01 -> VLAN packets so frame 0 is immediately alive
    fireNode(0, false);
    fireNode(2, false);
    for (let v = 4; v <= 7; v++) {
      fireNode(v, false);
    }
    for (let s = 0; s < MAX_SPIKES; s++) {
      if (spikeActive[s]) {
        spikeProgress[s] = neuroSecureRandom() * 0.78;
      }
    }
  }

  function resizeCanvas() {
    if (!heroSection) return;
    const rect = heroSection.getBoundingClientRect();
    width = Math.min(2560, Math.max(320, Math.round(rect.width || window.innerWidth || 1280)));
    height = Math.min(1600, Math.max(360, Math.round(rect.height || window.innerHeight || 720)));
    const dpr = width < 768 ? 1 : Math.min(typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (glShader) {
      const glScale = Math.min(1, dpr * 0.5);
      glShader.canvas.width = Math.max(160, Math.round(width * glScale));
      glShader.canvas.height = Math.max(120, Math.round(height * glScale));
    }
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
        spikeSpeed[s] = isRerouted ? 0.044 : 0.021 + neuroSecureRandom() * 0.013;
        spikeRerouted[s] = isRerouted ? 1 : 0;
        return;
      }
    }
  }

  function fireNode(nIdx, isReroutedBurst) {
    if (nodeSevered[nIdx]) return;
    nodeVm[nIdx] = 1.0;
    // Refractory cap (~24 frames @ 60fps < 2.5 Hz, safely below WCAG 2.3.1 3Hz flash threshold)
    nodeRefractory[nIdx] = 24;
    const edgeTotal = edgeFrom.length;
    let emitted = 0;
    const maxEmit = nodeTier[nIdx] <= 2 ? 5 : 2;

    for (let e = 0; e < edgeTotal && emitted < maxEmit; e++) {
      if (isEdgeSevered(e)) continue;
      const role = edgeRole[e];
      // Keep WAN-B standby trunks quiet during healthy primary WAN-A operation
      if (severedNodeIdx < 0 && isStandbyRole(role)) continue;

      const a = edgeFrom[e];
      const b = edgeTo[e];
      if (a === nIdx && !nodeSevered[b]) {
        spawnSpike(e, 1, isReroutedBurst);
        emitted++;
      } else if (b === nIdx && !nodeSevered[a] && (role === ROLE_HA_VRRP || role === ROLE_VLAN_RING || nodeTier[nIdx] === 3)) {
        spawnSpike(e, -1, isReroutedBurst);
        emitted++;
      }
    }
  }

  function curveControlPoint(ax, ay, bx, by, sign) {
    const mx = (ax + bx) * 0.5;
    const my = (ay + by) * 0.5;
    const dx = bx - ax;
    const dy = by - ay;
    const len = Math.sqrt(dx * dx + dy * dy) || 1;
    const invLen = 1 / len;
    const bend = Math.min(24, len * 0.13) * sign;
    return {
      cx: mx - dy * invLen * bend,
      cy: my + dx * invLen * bend
    };
  }

  function drawGatewayDiamond(cx, cy, r) {
    ctx.beginPath();
    ctx.moveTo(cx, cy - r);
    ctx.lineTo(cx + r, cy);
    ctx.lineTo(cx, cy + r);
    ctx.lineTo(cx - r, cy);
    ctx.closePath();
  }

  function drawCoreHexagon(cx, cy, r) {
    const rx = r * 0.866;
    const ry = r * 0.5;
    ctx.beginPath();
    ctx.moveTo(cx, cy - r);
    ctx.lineTo(cx + rx, cy - ry);
    ctx.lineTo(cx + rx, cy + ry);
    ctx.lineTo(cx, cy + r);
    ctx.lineTo(cx - rx, cy + ry);
    ctx.lineTo(cx - rx, cy - ry);
    ctx.closePath();
  }

  function drawVlanSwitchChassis(cx, cy, halfW, chamfer) {
    ctx.beginPath();
    ctx.moveTo(cx - halfW + chamfer, cy - halfW);
    ctx.lineTo(cx + halfW - chamfer, cy - halfW);
    ctx.lineTo(cx + halfW, cy - halfW + chamfer);
    ctx.lineTo(cx + halfW, cy + halfW - chamfer);
    ctx.lineTo(cx + halfW - chamfer, cy + halfW);
    ctx.lineTo(cx - halfW + chamfer, cy + halfW);
    ctx.lineTo(cx - halfW, cy + halfW - chamfer);
    ctx.lineTo(cx - halfW, cy - halfW + chamfer);
    ctx.closePath();
  }

  function stepSimulation() {
    tickCount++;
    if (shockwaveProgress > 0) {
      shockwaveProgress += 0.025;
      if (shockwaveProgress >= 1) {
        shockwaveProgress = 0;
      }
    }

    const phaseTime = tickCount * 0.018;
    for (let i = 0; i < NODE_COUNT; i++) {
      if (nodeSevered[i]) {
        nodeVm[i] *= 0.85;
        continue;
      }

      // Gentle anchored harmonic breathing so 4-tier enterprise hierarchy stays crisp
      const amp = nodeTier[i] === 3 ? 0.0032 : 0.0014;
      nodeX[i] = anchorX[i] + Math.sin(phaseTime + nodePhase[i]) * amp;
      nodeY[i] = anchorY[i] + Math.cos(phaseTime * 0.85 + nodePhase[i]) * amp;

      if (nodeRefractory[i] > 0) {
        nodeRefractory[i]--;
        nodeVm[i] *= 0.91;
        continue;
      }

      const floorVm = nodeTier[i] <= 2 ? 0.28 : 0.14;
      nodeVm[i] = Math.max(floorVm, nodeVm[i] * 0.978);

      if (pointerX > 0) {
        const dx = nodeX[i] * width - pointerX;
        const dy = nodeY[i] * height - pointerY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 165) {
          nodeVm[i] += (1 - dist / 165) * 0.05;
        }
      }

      if (nodeVm[i] >= 1.0) {
        fireNode(i, severedNodeIdx >= 0);
      }
    }

    // Continuous North-South WAN ingress + BFD 150ms HA heartbeat
    if (tickCount % 11 === 0) {
      if (severedNodeIdx >= 0) {
        // Active BGP/VRRP Failover: drive WAN-B (1) -> CORE-02 (3) -> 4 VLAN switches
        fireNode(1, true);
        if (!nodeSevered[3]) fireNode(3, true);
      } else {
        // Normal Primary SFP+ Carrier: drive WAN-A (0) -> CORE-01 (2)
        fireNode(0, false);
      }
    }

    if (severedNodeIdx < 0 && tickCount % 42 === 0) {
      // Calm BFD 150ms standby heartbeat pulse on WAN-B -> CORE-02 and VRRP cross-link
      spawnSpike(2, 1, false);
      spawnSpike(4, 1, false);
    }

    for (let s = 0; s < MAX_SPIKES; s++) {
      if (!spikeActive[s]) continue;
      const e = spikeEdge[s];
      if (isEdgeSevered(e)) {
        spikeActive[s] = 0;
        continue;
      }
      const a = edgeFrom[e];
      const b = edgeTo[e];
      spikeProgress[s] += spikeSpeed[s];
      if (spikeProgress[s] >= 1) {
        const target = spikeDir[s] === 1 ? b : a;
        const wasRerouted = spikeRerouted[s] === 1 || severedNodeIdx >= 0;
        spikeActive[s] = 0;
        if (!nodeSevered[target]) {
          nodeVm[target] = Math.min(1.0, nodeVm[target] + 0.68);
          if (nodeRefractory[target] === 0 && nodeVm[target] >= 0.92) {
            fireNode(target, wasRerouted);
          }
        }
      }
    }
  }

  function renderFrame() {
    if (glShader) {
      glShader.api.draw(
        tickCount * 0.016,
        shockwaveOriginX,
        shockwaveOriginY,
        shockwaveProgress * 0.55,
        glShader.canvas.width,
        glShader.canvas.height
      );
    }

    ctx.clearRect(0, 0, width, height);
    const prevComp = ctx.globalCompositeOperation;
    if (typeof ctx.globalCompositeOperation === 'string') {
      ctx.globalCompositeOperation = 'lighter';
    }

    const canDash = typeof ctx.setLineDash === 'function';
    const edgeTotal = edgeFrom.length;

    for (let e = 0; e < edgeTotal; e++) {
      const a = edgeFrom[e];
      const b = edgeTo[e];
      const role = edgeRole[e];
      const ax = nodeX[a] * width;
      const ay = nodeY[a] * height;
      const bx = nodeX[b] * width;
      const by = nodeY[b] * height;
      const cp = curveControlPoint(ax, ay, bx, by, edgeCurveSign[e]);
      const severed = isEdgeSevered(e);
      const failoverActive = isFailoverTrunk(e);
      const standbyIdle = severedNodeIdx < 0 && isStandbyRole(role);
      const energy = Math.max(nodeVm[a], nodeVm[b]);

      // Outer optical fiber bloom on active primary or warm golden BGP failover trunks
      if (!severed && !standbyIdle && (failoverActive || energy > 0.42)) {
        if (canDash) ctx.setLineDash(EMPTY_DASH);
        ctx.beginPath();
        if (typeof ctx.quadraticCurveTo === 'function') {
          ctx.moveTo(ax, ay);
          ctx.quadraticCurveTo(cp.cx, cp.cy, bx, by);
        } else {
          ctx.moveTo(ax, ay);
          ctx.lineTo(bx, by);
        }
        ctx.strokeStyle = failoverActive || severedNodeIdx >= 0 ? '#f59e0b' : '#22d3ee';
        ctx.lineWidth = failoverActive ? 5.6 : 3.6 + energy * 2.1;
        ctx.globalAlpha = failoverActive ? 0.19 : 0.045 + energy * 0.085;
        ctx.stroke();
      }

      if (canDash) {
        if (standbyIdle) {
          ctx.setLineDash(STANDBY_DASH);
        } else if (role === ROLE_HA_VRRP && !failoverActive) {
          ctx.setLineDash(VRRP_DASH);
        } else {
          ctx.setLineDash(EMPTY_DASH);
        }
      }

      ctx.beginPath();
      if (typeof ctx.quadraticCurveTo === 'function') {
        ctx.moveTo(ax, ay);
        ctx.quadraticCurveTo(cp.cx, cp.cy, bx, by);
      } else {
        ctx.moveTo(ax, ay);
        ctx.lineTo(bx, by);
      }

      if (severed) {
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 1.75;
        ctx.globalAlpha = 0.56;
      } else if (failoverActive) {
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 2.35;
        ctx.globalAlpha = 0.78;
      } else if (standbyIdle) {
        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = 1.25;
        ctx.globalAlpha = 0.28;
      } else if (role === ROLE_HA_VRRP) {
        ctx.strokeStyle = '#22d3ee';
        ctx.lineWidth = 1.5;
        ctx.globalAlpha = 0.42;
      } else {
        ctx.strokeStyle = severedNodeIdx >= 0 ? '#fde047' : '#06b6d4';
        ctx.lineWidth = (role <= ROLE_STANDBY_DIST ? 1.55 : 1.1) + energy * 0.95;
        ctx.globalAlpha = (role <= ROLE_STANDBY_DIST ? 0.28 : 0.18) + energy * 0.28;
      }
      ctx.stroke();
    }

    if (canDash) {
      ctx.setLineDash(EMPTY_DASH);
    }

    // Multi-ring optical shockwave diffraction on WAN-A fiber cut / BGP failover reroute
    if (shockwaveProgress > 0) {
      const ox = shockwaveOriginX * width;
      const oy = shockwaveOriginY * height;
      const maxR = Math.max(width, height) * 0.46;
      const r = 18 + shockwaveProgress * maxR;
      const fade = 1 - shockwaveProgress;

      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 3.4 * (1 - shockwaveProgress * 0.65);
      ctx.globalAlpha = fade * 0.88;
      ctx.beginPath();
      ctx.arc(ox, oy, r, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 1.6;
      ctx.globalAlpha = fade * 0.48;
      ctx.beginPath();
      ctx.arc(ox, oy, r * 0.85, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 1.4;
      ctx.globalAlpha = fade * 0.58;
      ctx.beginPath();
      ctx.arc(ox, oy, r * 0.68, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Multi-layer HDR telemetry packets + tapering Bezier comet wakes along curved fiber trunks
    for (let s = 0; s < MAX_SPIKES; s++) {
      if (!spikeActive[s]) continue;
      const e = spikeEdge[s];
      const forward = spikeDir[s] === 1;
      const a = forward ? edgeFrom[e] : edgeTo[e];
      const b = forward ? edgeTo[e] : edgeFrom[e];
      const ax = nodeX[a] * width;
      const ay = nodeY[a] * height;
      const bx = nodeX[b] * width;
      const by = nodeY[b] * height;
      const cp = curveControlPoint(
        edgeFrom[e] === a ? ax : bx,
        edgeFrom[e] === a ? ay : by,
        edgeFrom[e] === a ? bx : ax,
        edgeFrom[e] === a ? by : ay,
        edgeCurveSign[e]
      );

      const t = spikeProgress[s];
      const invT = 1 - t;
      const sx = invT * invT * ax + 2 * invT * t * cp.cx + t * t * bx;
      const sy = invT * invT * ay + 2 * invT * t * cp.cy + t * t * by;
      const rerouted = spikeRerouted[s] === 1;

      if (t > 0.04) {
        const t1 = t - 0.045;
        const inv1 = 1 - t1;
        const wx1 = inv1 * inv1 * ax + 2 * inv1 * t1 * cp.cx + t1 * t1 * bx;
        const wy1 = inv1 * inv1 * ay + 2 * inv1 * t1 * cp.cy + t1 * t1 * by;
        ctx.fillStyle = rerouted ? '#f59e0b' : '#22d3ee';
        ctx.globalAlpha = rerouted ? 0.44 : 0.34;
        ctx.beginPath();
        ctx.arc(wx1, wy1, rerouted ? 4.2 : 3.1, 0, Math.PI * 2);
        ctx.fill();

        if (t > 0.088) {
          const t2 = t - 0.088;
          const inv2 = 1 - t2;
          const wx2 = inv2 * inv2 * ax + 2 * inv2 * t2 * cp.cx + t2 * t2 * bx;
          const wy2 = inv2 * inv2 * ay + 2 * inv2 * t2 * cp.cy + t2 * t2 * by;
          ctx.globalAlpha = rerouted ? 0.24 : 0.18;
          ctx.beginPath();
          ctx.arc(wx2, wy2, rerouted ? 2.6 : 2.0, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.fillStyle = rerouted ? '#f59e0b' : '#22d3ee';
      ctx.globalAlpha = rerouted ? 0.34 : 0.23;
      ctx.beginPath();
      ctx.arc(sx, sy, rerouted ? 14.0 : 10.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = rerouted ? '#fde047' : '#67e8f9';
      ctx.globalAlpha = rerouted ? 0.56 : 0.44;
      ctx.beginPath();
      ctx.arc(sx, sy, rerouted ? 6.0 : 4.6, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = rerouted ? '#ffffff' : '#e0f2fe';
      ctx.globalAlpha = 0.97;
      ctx.beginPath();
      ctx.arc(sx, sy, rerouted ? 3.4 : 2.6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Render 4-Tier Hardware Chassis Glyphs (ISP Gateways, HA Core Routers, 802.1Q VLAN Switches, 174 Endpoints)
    for (let i = 0; i < NODE_COUNT; i++) {
      const nx = nodeX[i] * width;
      const ny = nodeY[i] * height;
      const tier = nodeTier[i];

      if (nodeSevered[i]) {
        // Severed WAN-A / Core fiber fault beacon + precision target reticle
        ctx.fillStyle = '#ef4444';
        ctx.globalAlpha = 0.34;
        ctx.beginPath();
        ctx.arc(nx, ny, 24, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#f87171';
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.94;
        ctx.beginPath();
        ctx.arc(nx, ny, 12, 0, Math.PI * 2);
        ctx.moveTo(nx - 18, ny);
        ctx.lineTo(nx - 13.5, ny);
        ctx.moveTo(nx + 13.5, ny);
        ctx.lineTo(nx + 18, ny);
        ctx.moveTo(nx, ny - 18);
        ctx.lineTo(nx, ny - 13.5);
        ctx.moveTo(nx, ny + 13.5);
        ctx.lineTo(nx, ny + 18);
        ctx.stroke();

        ctx.fillStyle = '#ef4444';
        drawGatewayDiamond(nx, ny, 6.5);
        ctx.fill();
        continue;
      }

      const vm = Math.min(1, nodeVm[i]);
      const isStandbyGateway = severedNodeIdx < 0 && (i === 1 || i === 3);
      const isFailoverHero = severedNodeIdx >= 0 && (i === 1 || i === 3 || tier === 2);
      const isWarm = isFailoverHero || vm > 0.72;

      if (tier === 0) {
        // Tier 0: Dual-ISP Optical Uplink Gateway (Machined Diamond + Outer Ring)
        ctx.fillStyle = isFailoverHero ? '#f59e0b' : isStandbyGateway ? '#10b981' : '#06b6d4';
        ctx.globalAlpha = isFailoverHero ? 0.34 : 0.18 + vm * 0.22;
        ctx.beginPath();
        ctx.arc(nx, ny, 15 + vm * 6, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = isFailoverHero ? '#fde047' : isStandbyGateway ? '#10b981' : '#22d3ee';
        ctx.lineWidth = 1.6;
        ctx.globalAlpha = isFailoverHero ? 0.92 : 0.65;
        drawGatewayDiamond(nx, ny, 10.5);
        ctx.stroke();

        ctx.fillStyle = isFailoverHero ? '#fde047' : isStandbyGateway ? '#34d399' : '#67e8f9';
        ctx.globalAlpha = 0.88;
        drawGatewayDiamond(nx, ny, 5.2);
        ctx.fill();
      } else if (tier === 1) {
        // Tier 1: Redundant HA Core Router / Firewall (Multi-Ring Optical Halo + Hex ASIC)
        ctx.fillStyle = isFailoverHero ? '#f59e0b' : isStandbyGateway ? '#10b981' : '#06b6d4';
        ctx.globalAlpha = isFailoverHero ? 0.32 : 0.16 + vm * 0.24;
        ctx.beginPath();
        ctx.arc(nx, ny, 16 + vm * 7, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = isFailoverHero ? '#fde047' : isStandbyGateway ? '#10b981' : '#22d3ee';
        ctx.lineWidth = 1.25;
        ctx.globalAlpha = isFailoverHero ? 0.78 : 0.38 + vm * 0.25;
        ctx.beginPath();
        ctx.arc(nx, ny, 14.5 + vm * 2.5, 0, Math.PI * 2);
        ctx.stroke();

        ctx.lineWidth = 1.65;
        ctx.globalAlpha = 0.88;
        drawCoreHexagon(nx, ny, 9.5);
        ctx.stroke();

        ctx.fillStyle = isFailoverHero ? '#fde047' : '#ffffff';
        ctx.globalAlpha = 0.9;
        ctx.beginPath();
        ctx.arc(nx, ny, 3.2, 0, Math.PI * 2);
        ctx.fill();
      } else if (tier === 2) {
        // Tier 2: 802.1Q VLAN Distribution Switch (Chamfered Machined Square Switch Chassis)
        ctx.fillStyle = isWarm ? '#f59e0b' : '#06b6d4';
        ctx.globalAlpha = 0.15 + vm * 0.24;
        ctx.beginPath();
        ctx.arc(nx, ny, 12 + vm * 6, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = isWarm ? '#fde047' : '#22d3ee';
        ctx.lineWidth = 1.45;
        ctx.globalAlpha = 0.62 + vm * 0.3;
        drawVlanSwitchChassis(nx, ny, 7.2, 2.4);
        ctx.stroke();

        ctx.fillStyle = isWarm ? '#fde047' : '#67e8f9';
        ctx.globalAlpha = 0.82;
        ctx.fillRect(nx - 2.6, ny - 2.6, 5.2, 5.2);
      } else {
        // Tier 3: Enterprise Endpoint / Workstation Cluster Node
        ctx.fillStyle = isWarm ? '#f59e0b' : '#06b6d4';
        ctx.globalAlpha = 0.12 + vm * 0.24;
        ctx.beginPath();
        ctx.arc(nx, ny, 5.8 + vm * 6.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = isWarm ? '#fde047' : '#67e8f9';
        ctx.globalAlpha = 0.62 + vm * 0.36;
        ctx.beginPath();
        ctx.arc(nx, ny, 2.4 + vm * 1.6, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.globalAlpha = 0.55 + vm * 0.4;
        ctx.beginPath();
        ctx.arc(nx, ny, 1.15, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Subtle crisp monospace architectural callouts on desktop/tablet (guarded for unit test mocks)
    if (typeof prevComp === 'string') {
      ctx.globalCompositeOperation = prevComp;
    }
    if (width >= 680 && typeof ctx.fillText === 'function') {
      ctx.textAlign = 'center';
      for (let i = 0; i < 8; i++) {
        const spec = WAN_TOPOLOGY_NODES[i];
        const nx = nodeX[i] * width;
        const ny = nodeY[i] * height;
        const severed = nodeSevered[i] === 1;
        const activeStandby = severedNodeIdx >= 0 && (i === 1 || i === 3);

        ctx.font = '600 9.5px "JetBrains Mono", monospace';
        ctx.fillStyle = severed ? '#f87171' : activeStandby ? '#fde047' : i === 0 || i === 2 ? '#e2e8f0' : '#94a3b8';
        ctx.globalAlpha = severed || activeStandby ? 0.94 : 0.74;
        ctx.fillText(severed ? 'EOL FAULT' : spec.label, nx, ny - 16);

        if (width >= 960 && spec.sub) {
          ctx.font = '600 8px "JetBrains Mono", monospace';
          ctx.fillStyle = severed ? '#ef4444' : activeStandby ? '#f59e0b' : '#67e8f9';
          ctx.globalAlpha = severed || activeStandby ? 0.88 : 0.54;
          ctx.fillText(activeStandby ? '24/7 SWAP ACTIVE' : spec.sub, nx, ny + 23);
        }
      }
    }

    ctx.globalAlpha = 1;
  }

  function shouldAnimate() {
    return !prefersReduced && !userPaused && inViewport && docVisible;
  }

  function loop(now) {
    rafId = 0;
    if (!shouldAnimate()) return;
    const frameInterval = width < 768 ? 50 : 33;
    if (typeof now !== 'number' || !lastFrameTime || now - lastFrameTime >= frameInterval) {
      lastFrameTime = typeof now === 'number' ? now : 0;
      stepSimulation();
      renderFrame();
    }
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

    // Alternate between legacy EOL tablet tier (0) and Linux rescue controller (2)
    const hubIdx = faultCycle++ % 2 === 0 ? 0 : 2;
    severedNodeIdx = hubIdx;
    nodeSevered[hubIdx] = 1;
    shockwaveOriginX = nodeX[hubIdx];
    shockwaveOriginY = nodeY[hubIdx];
    shockwaveProgress = 0.14;

    // Clear retired node spikes and immediately burst standardized 24/7 USB loop telemetry
    for (let s = 0; s < MAX_SPIKES; s++) {
      if (spikeActive[s] && isEdgeSevered(spikeEdge[s])) {
        spikeActive[s] = 0;
      }
    }
    fireNode(1, true);
    fireNode(3, true);
    for (let v = 4; v <= 7; v++) {
      fireNode(v, true);
    }

    if (readoutEl) {
      readoutEl.textContent = `LEGACY TABLET EOL FAULT (NODE-${String(hubIdx).padStart(2, '0')}) // SWAPPED TO 24/7 COMMERCIAL DISPLAY · 99%+ FLEET UPTIME`;
    }
    if (audioApi && typeof audioApi.playRerouteLock === 'function') {
      audioApi.playRerouteLock();
    }
    renderFrame();

    faultTimerId = setTimeout(() => {
      nodeSevered[hubIdx] = 0;
      severedNodeIdx = -1;
      shockwaveProgress = 0;
      faultTimerId = 0;
      if (readoutEl) {
        readoutEl.textContent =
          'FLEET TOPOLOGY // STANDARDIZED · 169/170 ENDPOINTS ACTIVE (99%+ 24/7 UPTIME)';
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
      pauseBtn.textContent = '▶ Resume Topology';
      pauseBtn.setAttribute('aria-label', 'Resume Topology — 170-endpoint fleet background animation');
      pauseBtn.setAttribute('title', 'Resume Topology — 170-endpoint fleet background animation');
    }
    pauseBtn.addEventListener('click', () => {
      userPaused = !userPaused;
      if (userPaused) {
        pauseBtn.textContent = '▶ Resume Topology';
        pauseBtn.setAttribute('aria-label', 'Resume Topology — 170-endpoint fleet background animation');
        pauseBtn.setAttribute('title', 'Resume Topology — 170-endpoint fleet background animation');
        if (readoutEl) {
          readoutEl.textContent = 'FLEET TOPOLOGY // PAUSED BY OPERATOR';
        }
      } else {
        pauseBtn.textContent = '⏸ Pause Topology';
        pauseBtn.setAttribute('aria-label', 'Pause Topology — 170-endpoint fleet background animation');
        pauseBtn.setAttribute('title', 'Pause Topology — 170-endpoint fleet background animation');
        if (readoutEl) {
          readoutEl.textContent =
            'FLEET TOPOLOGY // 170 ENDPOINTS · UBUNTU 24.04 KIOSKS · AIR-GAPPED WIN11 · 24/7 COMMERCIAL DISPLAYS';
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

// =================================================================
// 4. Interactive "Ten Orders of Magnitude" Zoom Instrument (3.0 ns -> 60.0 s)
// =================================================================
const SCALE_DOMAINS = [
  {
    maxVal: 300,
    stopVal: 0,
    expText: '10⁻⁹ s',
    clockText: '3.0 ns // 333 MHz ALLEGREX',
    badge: 'SCALE 01 / 04 · SILICON GATE',
    metric: '3.0 ns',
    liveShort: '3.0 ns — Silicon Gate',
    ariaText: '3.0 nanoseconds — Single MIPS R4000 Vector Instruction',
    title: 'Single MIPS R4000 Vector Instruction',
    desc: 'At age 16 on DaedalusX64, every nanosecond mattered: packing four 32-bit floats into a single Sony PSP VFPU matrix multiply cut transform overhead by 4× without spilling a byte to main RAM.',
    boundary: '32-bit Allegrex Pipeline · 128-bit VFPU Register File',
    impact: 'Engineers trained inside 3 ns hardware budgets spot bottlenecks cloud-only generalists never see.'
  },
  {
    maxVal: 630,
    stopVal: 478,
    expText: '10⁻⁵ s',
    clockText: '42 µs // 2,048 KB EDRAM',
    badge: 'SCALE 02 / 04 · DIE RASTERIZER',
    metric: '42 µs',
    liveShort: '42 µs — 2 MB eDRAM Combiner',
    ariaText: '42 microseconds — N64 RDP Combiner to PSP GU eDRAM Tile',
    title: 'N64 Color Combiner → 2.0 MB PSP eDRAM',
    desc: 'Zooming out 14,000×: two-cycle Nintendo 64 shader math compiles directly into native Sony PSP Graphics Unit blend registers, fitting entire 3D scenes + Z-buffer inside 2 MB of on-die memory.',
    boundary: 'Sony PSP GU Hardware Blender · 16-bit Swizzled Z-Buffer',
    impact: 'Zero-bloat memory discipline translates directly into 100.0 PageSpeed & instant edge Workers.'
  },
  {
    maxVal: 885,
    stopVal: 777,
    expText: '10⁻² s',
    clockText: '16.6 ms // 24H WORKSTATION BURN-IN',
    badge: 'SCALE 03 / 04 · WORKSTATION CHASSIS',
    metric: '16.6 ms',
    liveShort: '16.6 ms — 60 FPS & 24h Burn-In',
    ariaText: '16.6 milliseconds — Locked 60 FPS Frame & 24-Hour Stress-Tested Workstation',
    title: 'Locked 60 FPS & 24-Hour Stress-Tested Compute',
    desc: 'Zooming out 400× from chip die to full workstation: sustained PCIe Gen5 x16 bandwidth, ECC memory verification, and whisper-quiet 71.4°C VRM/GPU thermal equilibrium under 24-hour full-load burn-in.',
    boundary: 'PCIe Gen5 Bus · 16-Phase VRM · 31.8 dBA Laminar Acoustics',
    impact: 'Studios, engineers, and local AI teams get machines that render and train for days without a crash.'
  },
  {
    maxVal: 1000,
    stopVal: 1000,
    expText: '10¹ s',
    clockText: '60.0 s // 170-ENDPOINT 24/7 FLEET LOOP',
    badge: 'SCALE 04 / 04 · 24/7 DISPLAY FLEET',
    metric: '60.0 s',
    liveShort: '60.0 s — 170-Endpoint 24/7 Fleet Loop',
    ariaText: '60.0 seconds — 170-Endpoint 24/7 Commercial Display & Linux Kiosk Fleet',
    title: '170-Endpoint 24/7 Commercial Display Fleet',
    desc: 'Zooming out across a 365-day public venue: 170 commercial screens and kiosks run continuous 60-second USB media loops—combining 24/7 Beetronics displays, Ubuntu 24.04 EOL tablet/PC-stick rescues, and offline air-gapped Windows 11 nodes.',
    boundary: 'High-Endurance USB Loops · Air-Gapped & Ubuntu 24.04 Nodes · 99%+ 24/7 Uptime',
    impact: 'Practical lifecycle engineering keeps 169–170 endpoints running year-round without wasteful rip-and-replace budgets.'
  }
];

const LOG_SCALE_KNOTS = [
  [0.0, Math.log10(3e-9)],
  [0.478, Math.log10(4.2e-5)],
  [0.777, Math.log10(1.66e-2)],
  [1.0, Math.log10(60.0)]
];

function formatLogTime(norm) {
  // Piecewise-logarithmic interpolation calibrated to the 4 physical domain detents (3.0 ns -> 60.0 s)
  const clamped = Math.max(0, Math.min(1, norm));
  let logSec = LOG_SCALE_KNOTS[LOG_SCALE_KNOTS.length - 1][1];
  for (let i = 0; i < LOG_SCALE_KNOTS.length - 1; i++) {
    const [x0, y0] = LOG_SCALE_KNOTS[i];
    const [x1, y1] = LOG_SCALE_KNOTS[i + 1];
    if (clamped <= x1) {
      const t = x1 > x0 ? (clamped - x0) / (x1 - x0) : 0;
      logSec = y0 + t * (y1 - y0);
      break;
    }
  }
  const sec = Math.pow(10, logSec);
  const exp = Math.floor(Math.log10(sec));
  const supMap = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
  const expStr = String(exp)
    .split('')
    .map((ch) => supMap[ch] || ch)
    .join('');

  let human;
  if (sec < 1e-6) {
    human = `${(sec * 1e9).toFixed(1)} ns`;
  } else if (sec < 1e-3) {
    human = `${(sec * 1e6).toFixed(1)} µs`;
  } else if (sec < 1) {
    human = `${(sec * 1e3).toFixed(1)} ms`;
  } else {
    human = `${sec.toFixed(1)} s`;
  }
  return { expLabel: `10${expStr} s`, human };
}

function initScaleInstrument(audioApi) {
  const slider = document.getElementById('scale-scrubber');
  const canvas = document.getElementById('scale-zoom-canvas');
  if (!slider || !canvas || typeof canvas.getContext !== 'function') return null;

  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const hudExp = document.getElementById('scale-hud-exp');
  const hudClock = document.getElementById('scale-hud-clock');
  const domainBadge = document.getElementById('scale-domain-badge');
  const metricPill = document.getElementById('scale-metric-pill');
  const stageTitle = document.getElementById('scale-stage-title');
  const stageDesc = document.getElementById('scale-stage-desc');
  const specBoundary = document.getElementById('scale-spec-boundary');
  const specImpact = document.getElementById('scale-spec-impact');
  const labelLive = document.getElementById('scale-label-live');
  const detentBtns = Array.from(document.querySelectorAll('.scale-detent-btn[data-scale-stop]'));

  let currentNorm = 0;
  let activeDomainIdx = 0;
  let animPhase = 0;

  function syncSliderCssProps() {
    slider.style.setProperty('--attr-min', slider.min || '0');
    slider.style.setProperty('--attr-max', slider.max || '1000');
    slider.style.setProperty('--control-value', slider.value);
  }

  function domainIndexForValue(val) {
    for (let i = 0; i < SCALE_DOMAINS.length; i++) {
      if (val <= SCALE_DOMAINS[i].maxVal) return i;
    }
    return SCALE_DOMAINS.length - 1;
  }

  function renderScaleCanvas(norm, phase) {
    const w = canvas.width || 760;
    const h = canvas.height || 400;
    const cx = w * 0.5;
    const cy = h * 0.52;
    const minDim = Math.min(w, h);

    ctx.clearRect(0, 0, w, h);

    // Deep silicon obsidian backdrop + soft optical core glow
    ctx.fillStyle = '#050a14';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#082036';
    ctx.globalAlpha = 0.34;
    ctx.beginPath();
    ctx.arc(cx, cy, minDim * 0.42, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#164e63';
    ctx.globalAlpha = 0.14;
    ctx.beginPath();
    ctx.arc(cx, cy, minDim * 0.24, 0, Math.PI * 2);
    ctx.fill();

    // Concentric logarithmic optical lens rings
    const zoomCycle = (norm * 3) % 1;
    for (let ring = 1; ring <= 7; ring++) {
      const r = ((ring - zoomCycle) / 7) * minDim * 0.62;
      if (r <= 6) continue;
      const isFocal = ring === 3 || ring === 5;
      ctx.strokeStyle = isFocal ? '#22d3ee' : '#164e63';
      ctx.lineWidth = isFocal ? 1.25 : 0.9;
      ctx.globalAlpha = (isFocal ? 0.28 : 0.18) + (1 - r / (w * 0.44)) * 0.16;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Outer calibrated optical bezel ring + 48-tick Polar Vernier reticle
    const dialR = minDim * 0.455;
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 1.1;
    ctx.globalAlpha = 0.26;
    ctx.beginPath();
    ctx.arc(cx, cy, dialR, 0, Math.PI * 2);
    ctx.stroke();

    const dialOffset = norm * Math.PI * 0.5;
    for (let tIdx = 0; tIdx < 48; tIdx++) {
      const isMajor = tIdx % 6 === 0;
      const ang = (tIdx / 48) * Math.PI * 2 + dialOffset;
      const cosA = Math.cos(ang);
      const sinA = Math.sin(ang);
      const innerTick = dialR - (isMajor ? 10 : 5);
      const outerTick = dialR + (isMajor ? 3 : 0);
      ctx.strokeStyle = isMajor ? '#fde047' : '#22d3ee';
      ctx.lineWidth = isMajor ? 1.5 : 0.9;
      ctx.globalAlpha = isMajor ? 0.46 : 0.22;
      ctx.beginPath();
      ctx.moveTo(cx + cosA * innerTick, cy + sinA * innerTick);
      ctx.lineTo(cx + cosA * outerTick, cy + sinA * outerTick);
      ctx.stroke();
    }

    // Split optical rangefinder crosshair (clear center aperture)
    const apertureGap = 32;
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 0.85;
    ctx.globalAlpha = 0.2;
    ctx.beginPath();
    ctx.moveTo(cx - dialR + 14, cy);
    ctx.lineTo(cx - apertureGap, cy);
    ctx.moveTo(cx + apertureGap, cy);
    ctx.lineTo(cx + dialR - 14, cy);
    ctx.moveTo(cx, cy - dialR + 14);
    ctx.lineTo(cx, cy - apertureGap);
    ctx.moveTo(cx, cy + apertureGap);
    ctx.lineTo(cx, cy + dialR - 14);
    ctx.stroke();

    // Layer 1 (0.00 .. 0.38): MIPS Allegrex ALU + 4x4 VFPU SIMD Register Matrix
    const w1 = Math.max(0, 1 - norm * 2.7);
    if (w1 > 0.01) {
      const scale1 = 1 / (1 + norm * 6.5);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(scale1, scale1);
      ctx.globalAlpha = w1;

      // 4x4 VFPU Vector Register Matrix glowing cells
      const cell = 36;
      const gap = 8;
      const start = -((4 * cell + 3 * gap) / 2);
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          const x = start + c * (cell + gap);
          const y = start + r * (cell + gap);
          const hot = (r + c + Math.floor(phase * 4)) % 4 === 0;
          if (hot) {
            ctx.fillStyle = '#f59e0b';
            ctx.globalAlpha = w1 * 0.2;
            ctx.beginPath();
            ctx.arc(x + cell * 0.5, y + cell * 0.5, 22, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = w1;
          }
          ctx.fillStyle = hot ? '#1e3a5f' : '#0b192c';
          ctx.strokeStyle = hot ? '#fde047' : '#22d3ee';
          ctx.lineWidth = hot ? 2.2 : 1.3;
          ctx.beginPath();
          ctx.rect(x, y, cell, cell);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = hot ? '#fde047' : '#67e8f9';
          ctx.beginPath();
          ctx.arc(x + cell * 0.5, y + cell * 0.5, hot ? 5.2 : 2.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      // Silicon bus traces + optical packet pips radiating from VFPU matrix
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 1.8;
      for (let b = -2; b <= 2; b++) {
        const offset = b * 32;
        ctx.beginPath();
        ctx.moveTo(-290, offset);
        ctx.lineTo(start - 14, offset);
        ctx.moveTo(-start + 14, offset);
        ctx.lineTo(290, offset);
        ctx.stroke();

        const pulseX = 115 + ((Math.abs(b) * 44 + phase * 60) % 150);
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(pulseX, offset, 2.8, 0, Math.PI * 2);
        ctx.arc(-pulseX, offset, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Layer 2 (0.16 .. 0.66): PSP GU 2.0 MB eDRAM Die & Tile Rasterizer
    const w2 = Math.max(0, 1 - Math.abs(norm - 0.36) * 3.4);
    if (w2 > 0.01) {
      const scale2 = 0.55 + (1 - (norm - 0.16) * 1.1);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(Math.max(0.25, scale2), Math.max(0.25, scale2));
      ctx.globalAlpha = w2 * 0.95;

      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 2.2;
      ctx.fillStyle = '#071526';
      ctx.beginPath();
      ctx.rect(-190, -110, 380, 220);
      ctx.fill();
      ctx.stroke();

      // Silicon die perimeter bonding ticks
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.6;
      for (let px = -168; px <= 168; px += 28) {
        ctx.beginPath();
        ctx.moveTo(px, -118);
        ctx.lineTo(px, -110);
        ctx.moveTo(px, 110);
        ctx.lineTo(px, 118);
        ctx.stroke();
      }

      // eDRAM 8x4 memory banks
      for (let br = 0; br < 4; br++) {
        for (let bc = 0; bc < 8; bc++) {
          const bx = -172 + bc * 43.5;
          const by = -92 + br * 47;
          const activeTile = (bc + br * 2 + Math.floor(phase * 3)) % 5 === 0;
          ctx.fillStyle = activeTile ? '#134e4a' : '#0a1e34';
          ctx.strokeStyle = activeTile ? '#fde047' : '#22d3ee';
          ctx.lineWidth = activeTile ? 1.6 : 1.15;
          ctx.beginPath();
          ctx.rect(bx, by, 37, 39);
          ctx.fill();
          ctx.stroke();

          if (activeTile) {
            ctx.fillStyle = '#fde047';
            ctx.beginPath();
            ctx.arc(bx + 18.5, by + 19.5, 3.4, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      ctx.restore();
    }

    // Layer 3 (0.48 .. 0.88): Custom Workstation Chassis, PCIe Gen5 Bus & 71.4C Burn-In Curve
    const w3 = Math.max(0, 1 - Math.abs(norm - 0.67) * 3.5);
    if (w3 > 0.01) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.globalAlpha = w3 * 0.96;

      ctx.fillStyle = '#081322';
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.rect(-230, -124, 460, 248);
      ctx.fill();
      ctx.stroke();

      // Dual GPU / CPU heatsink fins + laminar airflow lines
      for (let fin = -196; fin <= -24; fin += 18) {
        ctx.strokeStyle = '#22d3ee';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(fin, -92);
        ctx.lineTo(fin, 24);
        ctx.stroke();
      }
      // Thermal equilibrium curve on right half + glowing equilibrium lock beacon
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(12, 78);
      ctx.quadraticCurveTo(64, -46, 128, -48);
      ctx.lineTo(206, -48);
      ctx.stroke();

      ctx.fillStyle = '#10b981';
      ctx.globalAlpha = w3 * 0.28;
      ctx.beginPath();
      ctx.arc(168, -48, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = w3 * 0.96;
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(168, -48, 4.2, 0, Math.PI * 2);
      ctx.fill();

      // PCIe Gen5 x16 lane bar at bottom
      ctx.fillStyle = '#0f2942';
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.rect(-196, 56, 402, 36);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Layer 4 (0.72 .. 1.00): 170-Endpoint 24/7 Commercial Display & Kiosk Fleet Ring
    const w4 = Math.max(0, (norm - 0.7) / 0.3);
    if (w4 > 0.01) {
      const alpha4 = Math.min(1, w4);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.globalAlpha = alpha4;

      const sites = [
        { x: 0, y: -112, r: 22, color: '#fde047' },
        { x: -176, y: 78, r: 18, color: '#22d3ee' },
        { x: 176, y: 78, r: 18, color: '#10b981' }
      ];

      // 24/7 Fleet lifecycle loop ring
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(sites[0].x, sites[0].y);
      ctx.lineTo(sites[1].x, sites[1].y);
      ctx.lineTo(sites[2].x, sites[2].y);
      ctx.closePath();
      ctx.stroke();

      // Optical USB loop telemetry beacons traveling along the 3 fleet tiers
      const legT = (phase * 0.55) % 1;
      for (let leg = 0; leg < 3; leg++) {
        const sA = sites[leg];
        const sB = sites[(leg + 1) % 3];
        const px = sA.x + (sB.x - sA.x) * legT;
        const py = sA.y + (sB.y - sA.y) * legT;
        ctx.fillStyle = '#fde047';
        ctx.globalAlpha = alpha4 * 0.32;
        ctx.beginPath();
        ctx.arc(px, py, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.globalAlpha = alpha4 * 0.95;
        ctx.beginPath();
        ctx.arc(px, py, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Satellite endpoint clusters around each tier (representing 170 hardened endpoints)
      for (let sIdx = 0; sIdx < sites.length; sIdx++) {
        const site = sites[sIdx];
        for (let k = 0; k < 8; k++) {
          const ang = (k / 8) * Math.PI * 2 + phase * 0.4;
          const sx = site.x + Math.cos(ang) * 52;
          const sy = site.y + Math.sin(ang) * 38;
          ctx.strokeStyle = site.color;
          ctx.lineWidth = 1;
          ctx.globalAlpha = alpha4 * 0.45;
          ctx.beginPath();
          ctx.moveTo(site.x, site.y);
          ctx.lineTo(sx, sy);
          ctx.stroke();

          ctx.fillStyle = site.color;
          ctx.globalAlpha = alpha4 * 0.9;
          ctx.beginPath();
          ctx.arc(sx, sy, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }

        // Outer optical beacon halo around each core site
        ctx.fillStyle = site.color;
        ctx.globalAlpha = alpha4 * 0.16;
        ctx.beginPath();
        ctx.arc(site.x, site.y, site.r + 10, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = alpha4;
        ctx.fillStyle = '#071426';
        ctx.strokeStyle = site.color;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(site.x, site.y, site.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }

    // 4 Machined Optical Aperture Corner Reticle Brackets
    const pad = 16;
    const arm = 18;
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 1.5;
    ctx.globalAlpha = 0.42;
    ctx.beginPath();
    ctx.moveTo(pad, pad + arm);
    ctx.lineTo(pad, pad);
    ctx.lineTo(pad + arm, pad);
    ctx.moveTo(w - pad - arm, pad);
    ctx.lineTo(w - pad, pad);
    ctx.lineTo(w - pad, pad + arm);
    ctx.moveTo(pad, h - pad - arm);
    ctx.lineTo(pad, h - pad);
    ctx.lineTo(pad + arm, h - pad);
    ctx.moveTo(w - pad - arm, h - pad);
    ctx.lineTo(w - pad, h - pad);
    ctx.lineTo(w - pad, h - pad - arm);
    ctx.stroke();

    ctx.globalAlpha = 1;
  }

  function applyScaleValue(rawVal, playDetentSound) {
    const clamped = Math.max(0, Math.min(1000, Number(rawVal) || 0));
    slider.value = String(clamped);
    syncSliderCssProps();

    currentNorm = clamped / 1000;
    const dIdx = domainIndexForValue(clamped);
    const domain = SCALE_DOMAINS[dIdx];
    const logFmt = formatLogTime(currentNorm);

    if (dIdx !== activeDomainIdx && playDetentSound && audioApi) {
      audioApi.playRelayTick(920, 340, 0.016);
    }
    activeDomainIdx = dIdx;

    slider.setAttribute('aria-valuetext', `${logFmt.human} — ${domain.title}`);
    if (hudExp) hudExp.textContent = logFmt.expLabel;
    if (hudClock) hudClock.textContent = domain.clockText;
    if (domainBadge) domainBadge.textContent = domain.badge;
    if (metricPill) metricPill.textContent = logFmt.human;
    if (stageTitle) stageTitle.textContent = domain.title;
    if (stageDesc) stageDesc.textContent = domain.desc;
    if (specBoundary) specBoundary.textContent = domain.boundary;
    if (specImpact) specImpact.textContent = domain.impact;
    if (labelLive) labelLive.textContent = `${logFmt.human} — ${domain.title}`;

    detentBtns.forEach((btn, idx) => {
      if (idx === dIdx) {
        btn.setAttribute('aria-current', 'true');
      } else {
        btn.removeAttribute('aria-current');
      }
    });

    animPhase += 0.25;
    renderScaleCanvas(currentNorm, animPhase);
  }

  slider.addEventListener('input', () => {
    applyScaleValue(slider.value, true);
  });

  detentBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = Number(btn.getAttribute('data-scale-stop')) || 0;
      applyScaleValue(target, true);
    });
  });

  applyScaleValue(slider.value, false);

  return {
    setScale: (val) => applyScaleValue(val, false),
    getActiveDomainIndex: () => activeDomainIdx
  };
}

function initNeuroSpectacle() {
  const audioApi = initTactileAudio();
  const xrayApi = initXrayLens(audioApi);
  const canvasApi = initNeuroCanvas(audioApi);
  const scaleApi = initScaleInstrument(audioApi);
  return { audioApi, xrayApi, canvasApi, scaleApi };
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
    XRAY_NODE_IDS,
    SCALE_DOMAINS,
    buildGraphicalSchematicSvg,
    neuroSecureRandom,
    initTactileAudio,
    initXrayLens,
    initNeuroCanvas,
    initScaleInstrument,
    initNeuroSpectacle
  };
}
