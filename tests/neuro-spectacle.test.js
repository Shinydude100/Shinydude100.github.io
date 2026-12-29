const fs = require('fs');
const path = require('path');

const {
  XRAY_NODE_IDS,
  SCALE_DOMAINS,
  initTactileAudio,
  initXrayLens,
  initNeuroCanvas,
  initScaleInstrument
} = require('../neuro-spectacle.js');

describe('Silicon, Light-Transport & 9-Magnitude Scale Spectacle Engine', () => {
  let mockCtx;

  beforeEach(() => {
    jest.useFakeTimers();

    mockCtx = {
      clearRect: jest.fn(),
      fillRect: jest.fn(),
      fillText: jest.fn(),
      setLineDash: jest.fn(),
      beginPath: jest.fn(),
      moveTo: jest.fn(),
      lineTo: jest.fn(),
      quadraticCurveTo: jest.fn(),
      closePath: jest.fn(),
      rect: jest.fn(),
      stroke: jest.fn(),
      arc: jest.fn(),
      fill: jest.fn(),
      save: jest.fn(),
      restore: jest.fn(),
      translate: jest.fn(),
      scale: jest.fn(),
      setTransform: jest.fn(),
      strokeStyle: '',
      fillStyle: '',
      font: '',
      textAlign: 'center',
      globalAlpha: 1,
      globalCompositeOperation: 'source-over',
      lineWidth: 1
    };

    HTMLCanvasElement.prototype.getContext = jest.fn((type) => {
      if (type === '2d') return mockCtx;
      return null;
    });
    window.matchMedia = jest.fn().mockImplementation((query) => ({
      matches: false,
      media: query,
      addEventListener: jest.fn(),
      removeEventListener: jest.fn()
    }));
    window.requestAnimationFrame = jest.fn(() => 1);
    window.cancelAnimationFrame = jest.fn();

    document.body.textContent = '';
    document.body.removeAttribute('data-xray-mode');
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it('mounts graphical SVG fluoroscope schematics (IC dies, PCB traces, waveforms) with zero text-box divs on all 5 inspectable nodes', () => {
    XRAY_NODE_IDS.forEach((id) => {
      const article = document.createElement('article');
      article.className = 'interactive-card is-inspectable';
      article.setAttribute('data-node-id', id);
      article.getBoundingClientRect = () => ({ left: 0, top: 0, width: 200, height: 100 });
      document.body.appendChild(article);
    });

    const xrayBtn = document.createElement('button');
    xrayBtn.id = 'neuro-xray-toggle';
    xrayBtn.setAttribute('aria-pressed', 'false');
    const xrayBadge = document.createElement('span');
    xrayBadge.id = 'neuro-xray-state';
    xrayBadge.textContent = 'FOVEAL';
    xrayBtn.appendChild(xrayBadge);
    document.body.appendChild(xrayBtn);

    const api = initXrayLens();
    const svgs = document.querySelectorAll('.card-xray-layer > svg.xray-svg-schematic');
    expect(svgs).toHaveLength(5);
    expect(document.querySelectorAll('.xray-register-list')).toHaveLength(0);

    svgs.forEach((svg) => {
      expect(svg.namespaceURI).toBe('http://www.w3.org/2000/svg');
      expect(svg.querySelectorAll('path, rect, circle, line').length).toBeGreaterThan(8);
    });

    const firstCard = document.querySelector('[data-node-id="node-01"]');
    const moveEvt = new Event('pointermove');
    moveEvt.clientX = 50;
    moveEvt.clientY = 25;
    firstCard.dispatchEvent(moveEvt);
    expect(firstCard.style.getPropertyValue('--xray-x')).toBe('25.0%');
    expect(firstCard.style.getPropertyValue('--xray-y')).toBe('25.0%');

    xrayBtn.click();
    expect(api.isFullMode()).toBe(true);
    expect(document.body.getAttribute('data-xray-mode')).toBe('full');
  });

  it('scrubs continuously across 10 orders of magnitude (3.0 ns -> 60.0 s), updates aria-valuetext & --control-value, and syncs detent buttons', () => {
    const canvas = document.createElement('canvas');
    canvas.id = 'scale-zoom-canvas';
    canvas.width = 760;
    canvas.height = 400;

    const slider = document.createElement('input');
    slider.type = 'range';
    slider.id = 'scale-scrubber';
    slider.min = '0';
    slider.max = '1000';
    slider.value = '0';

    const stageTitle = document.createElement('h3');
    stageTitle.id = 'scale-stage-title';
    const hudExp = document.createElement('span');
    hudExp.id = 'scale-hud-exp';

    const stops = [0, 478, 777, 1000];
    const btns = stops.map((s) => {
      const b = document.createElement('button');
      b.className = 'scale-detent-btn';
      b.setAttribute('data-scale-stop', String(s));
      document.body.appendChild(b);
      return b;
    });

    document.body.append(canvas, slider, stageTitle, hudExp);

    const scaleApi = initScaleInstrument();
    expect(SCALE_DOMAINS).toHaveLength(4);
    expect(scaleApi.getActiveDomainIndex()).toBe(0);
    expect(slider.style.getPropertyValue('--control-value')).toBe('0');
    expect(slider.getAttribute('aria-valuetext')).toContain('3.0 ns');

    // Click 4th detent (60.0 s 170-Endpoint 24/7 Commercial Display Fleet)
    btns[3].click();
    expect(scaleApi.getActiveDomainIndex()).toBe(3);
    expect(slider.value).toBe('1000');
    expect(slider.style.getPropertyValue('--control-value')).toBe('1000');
    expect(slider.getAttribute('aria-valuetext')).toContain('60.0 s');
    expect(stageTitle.textContent).toContain('24/7 Commercial Display');
    expect(btns[3].getAttribute('aria-current')).toBe('true');
    expect(btns[0].hasAttribute('aria-current')).toBe(false);
  });

  it('supports WCAG 2.2.2 Pause/Resume without aria-pressed collision and renders curved 4-tier fleet trunks + EOL display swap rerouting', () => {
    const hero = document.createElement('section');
    hero.id = 'hero';
    hero.getBoundingClientRect = () => ({ width: 1280, height: 720, left: 0, top: 0 });

    const canvas = document.createElement('canvas');
    canvas.id = 'neuro-synapse-canvas';
    hero.appendChild(canvas);

    const faultBtn = document.createElement('button');
    faultBtn.id = 'neuro-fault-btn';
    const pauseBtn = document.createElement('button');
    pauseBtn.id = 'neuro-pause-btn';
    const readout = document.createElement('span');
    readout.id = 'neuro-readout';
    document.body.append(hero, faultBtn, pauseBtn, readout);

    const api = initNeuroCanvas();
    expect(mockCtx.quadraticCurveTo).toHaveBeenCalled();
    expect(mockCtx.fillText).toHaveBeenCalledWith('LEGACY EOL', expect.any(Number), expect.any(Number));
    expect(mockCtx.fillText).toHaveBeenCalledWith('FLEET-STD', expect.any(Number), expect.any(Number));

    faultBtn.click();
    expect(api.getSeveredNode()).toBeGreaterThanOrEqual(0);
    expect(faultBtn.getAttribute('data-simulating')).toBe('true');
    expect(faultBtn.textContent).toContain('Swapping EOL Node');
    expect(readout.textContent).toContain('SWAPPED TO 24/7 COMMERCIAL DISPLAY');

    jest.advanceTimersByTime(4300);
    expect(api.getSeveredNode()).toBe(-1);
    expect(faultBtn.hasAttribute('data-simulating')).toBe(false);
    expect(faultBtn.textContent).toContain('Simulate EOL Display Swap');
    expect(readout.textContent).toContain('STANDARDIZED');
    expect(readout.textContent).toContain('24/7 DISPLAY FLEET ACTIVE');

    pauseBtn.click();
    expect(api.isPaused()).toBe(true);
    expect(pauseBtn.textContent).toBe('▶ Resume Topology');
    expect(pauseBtn.hasAttribute('aria-pressed')).toBe(false);
    expect(readout.textContent).toContain('DEMO TOPOLOGY // PAUSED BY OPERATOR');
  });

  it('keeps Web Audio muted by default and separates WebKit & Firefox slider pseudo-selectors in CSS', () => {
    const audioBtn = document.createElement('button');
    audioBtn.id = 'neuro-audio-toggle';
    document.body.appendChild(audioBtn);
    const audio = initTactileAudio();
    expect(audio.isEnabled()).toBe(false);

    const homeCss = fs.readFileSync(path.join(__dirname, '..', 'assets/home.css'), 'utf8');
    expect(homeCss).toContain('.scale-range-input::-webkit-slider-runnable-track');
    expect(homeCss).toContain('.scale-range-input::-moz-range-track');
    expect(homeCss).not.toMatch(/::-webkit-slider-thumb\s*,\s*[^\n{]*::-moz-range-thumb/);
  });
});
