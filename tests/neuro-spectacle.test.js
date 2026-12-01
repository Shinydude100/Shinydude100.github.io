const fs = require('fs');
const path = require('path');

const {
  XRAY_SCHEMATICS,
  initTactileAudio,
  initXrayLens,
  initNeuroCanvas
} = require('../neuro-spectacle.js');

describe('Neuroscience UI Spectacle Engine (LIF Canvas, Foveal X-Ray Lens & Tactile Web Audio)', () => {
  let mockCtx;

  beforeEach(() => {
    jest.useFakeTimers();

    mockCtx = {
      clearRect: jest.fn(),
      beginPath: jest.fn(),
      moveTo: jest.fn(),
      lineTo: jest.fn(),
      stroke: jest.fn(),
      arc: jest.fn(),
      fill: jest.fn(),
      setTransform: jest.fn(),
      strokeStyle: '',
      fillStyle: '',
      globalAlpha: 1,
      lineWidth: 1
    };

    HTMLCanvasElement.prototype.getContext = jest.fn(() => mockCtx);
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

  it('mounts X-Ray schematic layers on all 5 inspectable nodes, updates foveal coordinates on pointermove, and toggles Full X-Ray mode', () => {
    const ids = ['node-01', 'node-03', 'node-02', 'node-rx1', 'node-rx2'];
    ids.forEach((id) => {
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
    const layers = document.querySelectorAll('.card-xray-layer');
    expect(layers).toHaveLength(5);
    layers.forEach((layer) => {
      expect(layer.getAttribute('aria-hidden')).toBe('true');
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
    expect(xrayBtn.getAttribute('aria-pressed')).toBe('true');
    expect(document.body.getAttribute('data-xray-mode')).toBe('full');
    expect(xrayBadge.textContent).toBe('FULL');

    xrayBtn.click();
    expect(api.isFullMode()).toBe(false);
    expect(document.body.hasAttribute('data-xray-mode')).toBe(false);
    expect(Object.keys(XRAY_SCHEMATICS)).toHaveLength(5);
  });

  it('supports WCAG 2.2.2 Pause/Resume without aria-pressed collision and heals injected network faults automatically', () => {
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
    pauseBtn.textContent = '⏸ Pause Mesh';
    const readout = document.createElement('span');
    readout.id = 'neuro-readout';

    document.body.append(hero, faultBtn, pauseBtn, readout);

    const api = initNeuroCanvas();
    expect(api.isPaused()).toBe(false);
    expect(pauseBtn.hasAttribute('aria-pressed')).toBe(false);

    // Trigger fault injection and verify immediate synaptic reroute readout + 4.2s auto-heal
    faultBtn.click();
    expect(api.getSeveredNode()).toBeGreaterThanOrEqual(0);
    expect(readout.textContent).toContain('SYNAPTIC REROUTE IN 14ms');

    jest.advanceTimersByTime(4300);
    expect(api.getSeveredNode()).toBe(-1);
    expect(readout.textContent).toContain('HEALED');

    // Verify WCAG 2.2.2 Pause/Resume updates button label without aria-pressed
    pauseBtn.click();
    expect(api.isPaused()).toBe(true);
    expect(pauseBtn.textContent).toContain('Resume Mesh');
    expect(pauseBtn.hasAttribute('aria-pressed')).toBe(false);
  });

  it('keeps Web Audio muted by default and synthesizes tactile relay ticks only after explicit user opt-in', () => {
    const mockOsc = {
      type: 'sine',
      frequency: { setValueAtTime: jest.fn(), exponentialRampToValueAtTime: jest.fn() },
      connect: jest.fn(),
      start: jest.fn(),
      stop: jest.fn()
    };
    const mockGain = {
      gain: { setValueAtTime: jest.fn(), exponentialRampToValueAtTime: jest.fn() },
      connect: jest.fn()
    };
    window.AudioContext = jest.fn(() => ({
      state: 'running',
      currentTime: 0,
      destination: {},
      createOscillator: () => mockOsc,
      createGain: () => mockGain
    }));

    const audioBtn = document.createElement('button');
    audioBtn.id = 'neuro-audio-toggle';
    audioBtn.setAttribute('aria-pressed', 'false');
    const audioState = document.createElement('span');
    audioState.id = 'neuro-audio-state';
    audioState.textContent = 'OFF';
    audioBtn.appendChild(audioState);

    const sampleActionBtn = document.createElement('button');
    sampleActionBtn.textContent = 'Test Action';
    document.body.append(audioBtn, sampleActionBtn);

    const audio = initTactileAudio();
    expect(audio.isEnabled()).toBe(false);
    expect(audio.playRelayTick()).toBe(false);
    expect(window.AudioContext).not.toHaveBeenCalled();

    audioBtn.click();
    expect(audio.isEnabled()).toBe(true);
    expect(audioBtn.getAttribute('aria-pressed')).toBe('true');
    expect(audioState.textContent).toBe('ON');
    expect(window.AudioContext).toHaveBeenCalledTimes(1);

    sampleActionBtn.click();
    expect(mockOsc.start).toHaveBeenCalled();
  });

  it('registers top-level @property --xray-inner/--xray-outer, linear() springs, and @supports scroll-driven view-timeline rules in CSS', () => {
    const homeCss = fs.readFileSync(path.join(__dirname, '..', 'assets/home.css'), 'utf8');
    const coreCss = fs.readFileSync(path.join(__dirname, '..', 'assets/core.css'), 'utf8');

    expect(coreCss).toContain('--spring-snappy: linear(');
    expect(homeCss).toContain('@property --xray-inner');
    expect(homeCss).toContain('@property --xray-outer');
    expect(homeCss).toContain('@supports ((animation-timeline: scroll()) and (animation-range: 0% 100%))');
    expect(homeCss).toContain('timeline-scope:');
  });
});
