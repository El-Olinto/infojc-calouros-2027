/* Crônicas do IFJC — Trilha Synthwave 8-bit & SFX (Web Audio API) */
(function () {
  'use strict';

  const STORAGE_KEY = 'cronicas_sound_state';
  const SCHEDULE_AHEAD_TIME = 0.14;
  const LOOKAHEAD_MS = 28;

  // Estados persistidos
  let volume = 0.55;
  let muted = false;
  let mode = 'explore';

  // Nós Web Audio
  let ctx = null;
  let masterGain = null;
  let bgmGain = null;
  let bgmFilter = null;
  let sfxGain = null;
  let noiseBuffer = null;
  let tickToggle = false;

  // Scheduler da BGM
  let bgmRunning = false;
  let bgmTimer = null;
  let nextNoteTime = 0;
  let stepIndex = 0;
  let activePadNodes = [];

  // Carrega preferências salvas
  try {
    const raw = window.localStorage && window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (typeof parsed.volume === 'number' && Number.isFinite(parsed.volume)) {
        volume = Math.max(0, Math.min(1, parsed.volume));
      }
      if (typeof parsed.muted === 'boolean') {
        muted = parsed.muted;
      }
    }
  } catch (_) {
    // Ignora erros de storage em modo privado/sandbox
  }

  function persistState() {
    try {
      if (window.localStorage) {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ volume, muted }));
      }
    } catch (_) {}
  }

  // Converte nota MIDI em frequência (Hz)
  function midiToFreq(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  // Cria buffer de ruído branco reutilizável (2s)
  function ensureNoiseBuffer(audioCtx) {
    if (noiseBuffer) return noiseBuffer;
    const sampleRate = audioCtx.sampleRate;
    const length = Math.floor(sampleRate * 2.0);
    const buffer = audioCtx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    noiseBuffer = buffer;
    return buffer;
  }

  // Cria buffer bitcrushed (stepped/quantizado) para efeito glitch
  function createGlitchBuffer(audioCtx, duration, crushFactor, bits) {
    const sampleRate = audioCtx.sampleRate;
    const length = Math.max(1, Math.floor(sampleRate * duration));
    const buffer = audioCtx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    const steps = Math.max(2, Math.pow(2, bits));
    let held = 0;
    for (let i = 0; i < length; i++) {
      if (i % crushFactor === 0) {
        const n = Math.random() * 2 - 1;
        held = Math.round(n * steps) / steps;
      }
      data[i] = held;
    }
    return buffer;
  }

  function applyMasterGain(immediate) {
    if (!ctx || !masterGain) return;
    const target = muted ? 0 : volume;
    const now = ctx.currentTime;
    if (immediate) {
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setValueAtTime(target, now);
    } else {
      masterGain.gain.setTargetAtTime(target, now, 0.03);
    }
  }

  function ensureContext() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();

      masterGain = ctx.createGain();
      masterGain.gain.value = muted ? 0 : volume;
      masterGain.connect(ctx.destination);

      bgmFilter = ctx.createBiquadFilter();
      bgmFilter.type = 'lowpass';
      bgmFilter.frequency.value = BGM_MODES[mode].cutoff;
      bgmFilter.Q.value = BGM_MODES[mode].q;

      bgmGain = ctx.createGain();
      bgmGain.gain.value = 0.0001;
      bgmFilter.connect(bgmGain);
      bgmGain.connect(masterGain);

      sfxGain = ctx.createGain();
      sfxGain.gain.value = 0.9;
      sfxGain.connect(masterGain);

      ensureNoiseBuffer(ctx);
    }
    return ctx;
  }

  // Modos musicais: 8-bit / synthwave investigativo
  const BGM_MODES = {
    explore: {
      bpm: 102,
      cutoff: 1380,
      q: 1.6,
      bgmLevel: 0.34,
      bassWave: 'triangle',
      arpWave: 'square',
      leadWave: 'triangle',
      padLevel: 0.085,
      arpLevel: 0.052,
      bassLevel: 0.19,
      leadLevel: 0.068,
      percLevel: 0.04,
      // Progressão: Dm9 - Bbmaj7 - Gm7 - A7sus4 (em MIDI)
      bass: [
        38, 38, 50, 38,  38, 45, 38, 50,
        34, 34, 46, 34,  34, 41, 34, 46,
        43, 43, 55, 43,  43, 50, 43, 55,
        33, 33, 45, 33,  33, 40, 43, 45,
      ],
      arp: [
        57, 62, 65, 69,  65, 62, 57, 64,
        58, 62, 65, 69,  65, 62, 58, 65,
        55, 58, 62, 65,  62, 58, 55, 62,
        55, 57, 62, 64,  62, 57, 55, 61,
      ],
      lead: [
        null, null, 74, null,  null, 72, null, 69,
        null, null, 70, null,  null, null, 69, null,
        null, null, 67, null,  69, null, 70, null,
        null, 69, null, 64,    null, null, null, null,
      ],
      pads: [
        [50, 57, 62, 65],
        [46, 53, 58, 62],
        [43, 50, 55, 58],
        [45, 52, 57, 64],
      ],
    },
    tension: {
      bpm: 124,
      cutoff: 960,
      q: 3.1,
      bgmLevel: 0.36,
      bassWave: 'sawtooth',
      arpWave: 'square',
      leadWave: 'sawtooth',
      padLevel: 0.06,
      arpLevel: 0.048,
      bassLevel: 0.16,
      leadLevel: 0.046,
      percLevel: 0.095,
      // Progressão mais tensa (D frígio / menor)
      bass: [
        38, 38, 38, 39,  38, 38, 45, 38,
        38, 38, 38, 39,  41, 39, 38, 38,
        34, 34, 34, 38,  34, 34, 41, 34,
        33, 33, 33, 34,  33, 33, 40, 39,
      ],
      arp: [
        50, 57, 58, 57,  50, 57, 62, 58,
        50, 57, 58, 57,  63, 62, 58, 57,
        46, 53, 58, 53,  46, 53, 62, 58,
        45, 52, 57, 52,  58, 57, 52, 50,
      ],
      lead: [
        74, null, null, null,  75, null, 74, null,
        null, null, 69, null,  null, 70, null, null,
        70, null, null, null,  69, null, 65, null,
        null, null, 64, null,  null, null, 62, null,
      ],
      pads: [
        [50, 57, 58],
        [50, 55, 58],
        [46, 53, 58],
        [45, 52, 58],
      ],
    },
    rooftop: {
      bpm: 88,
      cutoff: 2250,
      q: 1.0,
      bgmLevel: 0.35,
      bassWave: 'triangle',
      arpWave: 'sine',
      leadWave: 'triangle',
      padLevel: 0.115,
      arpLevel: 0.06,
      bassLevel: 0.15,
      leadLevel: 0.075,
      percLevel: 0.025,
      // Atmosfera aberta e noturna: Fmaj7 - Dm9 - Am7 - Em7/G
      bass: [
        41, 41, 53, 41,  41, 48, 41, 53,
        38, 38, 50, 38,  38, 45, 38, 50,
        45, 45, 57, 45,  45, 52, 45, 57,
        43, 43, 55, 43,  43, 50, 43, 52,
      ],
      arp: [
        60, 64, 69, 72,  69, 64, 60, 67,
        62, 65, 69, 72,  69, 65, 62, 64,
        60, 64, 67, 71,  67, 64, 60, 69,
        59, 62, 67, 71,  67, 62, 59, 64,
      ],
      lead: [
        76, null, null, 74,  72, null, null, null,
        null, 74, null, 76,  72, null, null, null,
        79, null, null, 76,  74, null, 72, null,
        null, 71, null, null,  null, null, 74, null,
      ],
      pads: [
        [53, 57, 60, 64],
        [50, 57, 62, 65],
        [52, 55, 60, 64],
        [50, 55, 59, 62],
      ],
    },
  };

  function clearActivePads() {
    if (!ctx) return;
    const now = ctx.currentTime;
    while (activePadNodes.length > 0) {
      const node = activePadNodes.pop();
      try {
        node.gain.gain.cancelScheduledValues(now);
        node.gain.gain.setTargetAtTime(0.0001, now, 0.12);
        node.osc.stop(now + 0.5);
      } catch (_) {}
    }
  }

  function triggerPadChord(chord, time, duration, level) {
    if (!ctx || !bgmFilter) return;
    const perNote = level / Math.max(1, chord.length);
    chord.forEach((midi, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(midiToFreq(midi), time);
      osc.detune.setValueAtTime((idx - 1.5) * 4.5, time);

      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(perNote, time + Math.min(0.45, duration * 0.35));
      gain.gain.setValueAtTime(perNote * 0.85, time + duration * 0.72);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

      osc.connect(gain);
      gain.connect(bgmFilter);
      osc.start(time);
      osc.stop(time + duration + 0.05);

      activePadNodes.push({ osc, gain });
      if (activePadNodes.length > 16) {
        activePadNodes.shift();
      }
    });
  }

  function triggerSynthNote(wave, midi, time, dur, level, filterMul) {
    if (!ctx || !bgmFilter || midi == null) return;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(midiToFreq(midi), time);

    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(level, time + 0.01);
    env.gain.exponentialRampToValueAtTime(0.0001, time + dur);

    if (filterMul) {
      const nf = ctx.createBiquadFilter();
      nf.type = 'lowpass';
      nf.frequency.setValueAtTime(Math.min(7000, BGM_MODES[mode].cutoff * filterMul), time);
      osc.connect(nf);
      nf.connect(env);
    } else {
      osc.connect(env);
    }
    env.connect(bgmFilter);
    osc.start(time);
    osc.stop(time + dur + 0.03);
  }

  function triggerBgmPulse(time, isDownbeat, level) {
    if (!ctx || !bgmFilter || level <= 0) return;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = 'sine';
    const startFreq = isDownbeat ? 112 : 84;
    osc.frequency.setValueAtTime(startFreq, time);
    osc.frequency.exponentialRampToValueAtTime(38, time + 0.09);

    env.gain.setValueAtTime(level * (isDownbeat ? 1 : 0.65), time);
    env.gain.exponentialRampToValueAtTime(0.0001, time + 0.11);

    osc.connect(env);
    env.connect(bgmFilter);
    osc.start(time);
    osc.stop(time + 0.13);
  }

  function scheduleStep(idx, time) {
    const cfg = BGM_MODES[mode];
    const eighthSec = 60 / cfg.bpm / 2;
    const barStep = idx % 32;

    // Pad a cada 8 colcheias (1 compasso)
    if (barStep % 8 === 0) {
      const chordIdx = Math.floor(barStep / 8) % cfg.pads.length;
      triggerPadChord(cfg.pads[chordIdx], time, eighthSec * 8.4, cfg.padLevel);
    }

    // Baixo pulsante
    const bassNote = cfg.bass[barStep % cfg.bass.length];
    triggerSynthNote(cfg.bassWave, bassNote, time, eighthSec * 0.88, cfg.bassLevel, 1.3);

    // Arpejo synthwave suave
    const arpNote = cfg.arp[barStep % cfg.arp.length];
    triggerSynthNote(cfg.arpWave, arpNote, time, eighthSec * 0.62, cfg.arpLevel, 1.7);

    // Melodia/lead esparsa
    const leadNote = cfg.lead[barStep % cfg.lead.length];
    if (leadNote != null) {
      triggerSynthNote(cfg.leadWave, leadNote, time, eighthSec * 1.65, cfg.leadLevel, 2.2);
    }

    // Pulso rítmico sutil
    if (mode === 'tension') {
      if (barStep % 2 === 0) triggerBgmPulse(time, barStep % 8 === 0, cfg.percLevel);
    } else if (barStep % 4 === 0) {
      triggerBgmPulse(time, barStep % 8 === 0, cfg.percLevel);
    }
  }

  function schedulerTick() {
    if (!bgmRunning || !ctx) return;
    if (ctx.state === 'suspended') return;

    const cfg = BGM_MODES[mode];
    const eighthSec = 60 / cfg.bpm / 2;

    // Se o relógio ficou muito atrás (aba inativa), resincroniza
    if (nextNoteTime < ctx.currentTime - 0.25) {
      nextNoteTime = ctx.currentTime + 0.04;
    }

    while (nextNoteTime < ctx.currentTime + SCHEDULE_AHEAD_TIME) {
      scheduleStep(stepIndex, nextNoteTime);
      nextNoteTime += eighthSec;
      stepIndex = (stepIndex + 1) % 32;
    }
  }

  // ===== API Pública =====

  function unlock() {
    const audioCtx = ensureContext();
    if (!audioCtx) return false;
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    applyMasterGain(true);
    return true;
  }

  function setVolume(value) {
    const num = Number(value);
    if (!Number.isFinite(num)) return;
    volume = Math.max(0, Math.min(1, num));
    persistState();
    applyMasterGain(false);
  }

  function setMuted(flag) {
    muted = Boolean(flag);
    persistState();
    applyMasterGain(false);
  }

  function getState() {
    return {
      volume,
      muted,
      mode,
      bgmRunning,
      unlocked: Boolean(ctx && ctx.state === 'running'),
    };
  }

  function startBgm() {
    const audioCtx = ensureContext();
    if (!audioCtx) return;
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }

    const cfg = BGM_MODES[mode];
    const now = audioCtx.currentTime;
    bgmFilter.frequency.setTargetAtTime(cfg.cutoff, now, 0.2);
    bgmFilter.Q.setTargetAtTime(cfg.q, now, 0.2);
    bgmGain.gain.cancelScheduledValues(now);
    bgmGain.gain.setTargetAtTime(cfg.bgmLevel, now, 0.35);

    if (bgmRunning) return;
    bgmRunning = true;
    stepIndex = 0;
    nextNoteTime = now + 0.05;
    bgmTimer = window.setInterval(schedulerTick, LOOKAHEAD_MS);
  }

  function stopBgm() {
    bgmRunning = false;
    if (bgmTimer !== null) {
      window.clearInterval(bgmTimer);
      bgmTimer = null;
    }
    clearActivePads();
    if (ctx && bgmGain) {
      const now = ctx.currentTime;
      bgmGain.gain.cancelScheduledValues(now);
      bgmGain.gain.setTargetAtTime(0.0001, now, 0.18);
    }
  }

  function setMode(nextMode) {
    if (!Object.prototype.hasOwnProperty.call(BGM_MODES, nextMode)) return;
    if (mode === nextMode) return;
    mode = nextMode;
    if (ctx && bgmFilter && bgmGain) {
      const cfg = BGM_MODES[mode];
      const now = ctx.currentTime;
      bgmFilter.frequency.setTargetAtTime(cfg.cutoff, now, 0.35);
      bgmFilter.Q.setTargetAtTime(cfg.q, now, 0.35);
      if (bgmRunning) {
        bgmGain.gain.setTargetAtTime(cfg.bgmLevel, now, 0.35);
      }
    }
  }

  // Helpers internos para SFX
  function playTone(opts) {
    const {
      freq = 440,
      endFreq = null,
      type = 'sine',
      dur = 0.1,
      gain = 0.12,
      attack = 0.005,
      delay = 0,
      filterFreq = null,
      filterType = 'lowpass',
    } = opts;

    const audioCtx = ctx;
    if (!audioCtx || !sfxGain) return;
    const t0 = audioCtx.currentTime + delay;
    const osc = audioCtx.createOscillator();
    const env = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t0 + dur);
    }

    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(gain, t0 + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    if (filterFreq) {
      const f = audioCtx.createBiquadFilter();
      f.type = filterType;
      f.frequency.setValueAtTime(filterFreq, t0);
      osc.connect(f);
      f.connect(env);
    } else {
      osc.connect(env);
    }
    env.connect(sfxGain);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  function playNoise(opts) {
    const {
      dur = 0.1,
      gain = 0.1,
      delay = 0,
      filterType = 'bandpass',
      freq = 1000,
      endFreq = null,
      q = 1.2,
      buffer = null,
    } = opts;

    const audioCtx = ctx;
    if (!audioCtx || !sfxGain) return;
    const src = audioCtx.createBufferSource();
    src.buffer = buffer || ensureNoiseBuffer(audioCtx);
    const filter = audioCtx.createBiquadFilter();
    filter.type = filterType;
    const t0 = audioCtx.currentTime + delay;
    filter.frequency.setValueAtTime(freq, t0);
    if (endFreq !== null) {
      filter.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), t0 + dur);
    }
    filter.Q.setValueAtTime(q, t0);

    const env = audioCtx.createGain();
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(gain, t0 + Math.min(0.012, dur * 0.25));
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    src.connect(filter);
    filter.connect(env);
    env.connect(sfxGain);
    src.start(t0);
    src.stop(t0 + dur + 0.03);
  }

  function playSfx(name) {
    const audioCtx = ensureContext();
    if (!audioCtx || muted) return;
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }

    switch (name) {
      case 'step': {
        const jitter = 0.92 + Math.random() * 0.16;
        playNoise({ dur: 0.048, gain: 0.08, filterType: 'lowpass', freq: 520 * jitter, q: 1.0 });
        playTone({ freq: 115 * jitter, endFreq: 52, type: 'sine', dur: 0.05, gain: 0.075 });
        break;
      }

      case 'click': {
        playTone({ freq: 980, endFreq: 620, type: 'triangle', dur: 0.042, gain: 0.11, attack: 0.002 });
        playTone({ freq: 1520, type: 'square', dur: 0.018, gain: 0.028, attack: 0.002 });
        break;
      }

      case 'blip': {
        playTone({ freq: 640, endFreq: 760, type: 'square', dur: 0.045, gain: 0.04, filterFreq: 1900 });
        break;
      }

      case 'door': {
        // Destrava + deslize hidráulico/madeira
        playTone({ freq: 140, endFreq: 58, type: 'triangle', dur: 0.14, gain: 0.16 });
        playNoise({ dur: 0.28, gain: 0.095, delay: 0.03, filterType: 'bandpass', freq: 340, endFreq: 180, q: 2.0 });
        playTone({ freq: 92, endFreq: 132, type: 'sawtooth', dur: 0.18, delay: 0.04, gain: 0.035, filterFreq: 420 });
        break;
      }

      case 'doorLocked':
      case 'error': {
        playTone({ freq: 165, endFreq: 130, type: 'sawtooth', dur: 0.09, gain: 0.09, filterFreq: 620 });
        playTone({ freq: 138, endFreq: 98, type: 'sawtooth', dur: 0.12, delay: 0.12, gain: 0.1, filterFreq: 540 });
        break;
      }

      case 'locker': {
        // Chocalho metálico de armário
        playNoise({ dur: 0.06, gain: 0.11, filterType: 'bandpass', freq: 1800, q: 5.5 });
        playTone({ freq: 420, endFreq: 310, type: 'square', dur: 0.055, gain: 0.04, filterFreq: 1600 });
        playNoise({ dur: 0.08, gain: 0.09, delay: 0.065, filterType: 'bandpass', freq: 2400, endFreq: 1200, q: 6.0 });
        playTone({ freq: 610, endFreq: 390, type: 'triangle', dur: 0.09, delay: 0.07, gain: 0.05 });
        break;
      }

      case 'clockTick': {
        tickToggle = !tickToggle;
        const base = tickToggle ? 2150 : 1780;
        playNoise({ dur: 0.016, gain: 0.065, filterType: 'highpass', freq: base, q: 3.0 });
        playTone({ freq: base * 0.55, type: 'triangle', dur: 0.014, gain: 0.025 });
        break;
      }

      case 'clue': {
        // Sino brilhante de descoberta
        const notes = [659.25, 880, 1174.66];
        notes.forEach((f, i) => {
          playTone({ freq: f, type: 'triangle', dur: 0.28, delay: i * 0.065, gain: 0.11, attack: 0.006 });
          playTone({ freq: f * 2, type: 'sine', dur: 0.22, delay: i * 0.065, gain: 0.045, attack: 0.006 });
        });
        break;
      }

      case 'item': {
        // Arpejo sparkle de coleta
        const notes = [587.33, 739.99, 880, 1174.66];
        notes.forEach((f, i) => {
          playTone({ freq: f, type: 'square', dur: 0.11, delay: i * 0.048, gain: 0.042, filterFreq: 2600 });
          playTone({ freq: f, type: 'sine', dur: 0.18, delay: i * 0.048, gain: 0.07 });
        });
        break;
      }

      case 'easterEgg': {
        // Jingle secreto 8-bit divertido!
        const seq = [
          { f: 523.25, d: 0.075, t: 0.0 },
          { f: 659.25, d: 0.075, t: 0.075 },
          { f: 783.99, d: 0.075, t: 0.15 },
          { f: 1046.5, d: 0.11, t: 0.225 },
          { f: 880.0, d: 0.09, t: 0.34 },
          { f: 1174.66, d: 0.28, t: 0.43 },
        ];
        seq.forEach((n) => {
          playTone({ freq: n.f, type: 'square', dur: n.d, delay: n.t, gain: 0.055, filterFreq: 2800 });
          playTone({ freq: n.f / 2, type: 'triangle', dur: n.d * 1.15, delay: n.t, gain: 0.06 });
        });
        break;
      }

      case 'glitch': {
        // Rajada de ruído bitcrushed + blips erráticos
        const buf = createGlitchBuffer(audioCtx, 0.24, 14, 3);
        playNoise({ dur: 0.22, gain: 0.13, filterType: 'bandpass', freq: 1400, endFreq: 420, q: 1.5, buffer: buf });
        playTone({ freq: 920, endFreq: 180, type: 'square', dur: 0.055, delay: 0.02, gain: 0.06 });
        playTone({ freq: 260, endFreq: 1480, type: 'sawtooth', dur: 0.045, delay: 0.08, gain: 0.055 });
        playTone({ freq: 1320, endFreq: 220, type: 'square', dur: 0.05, delay: 0.135, gain: 0.05 });
        break;
      }

      case 'unlock':
      case 'success': {
        // Acorde triunfante synthwave
        const chord = [293.66, 369.99, 440, 587.33, 659.25];
        chord.forEach((f, i) => {
          playTone({ freq: f, type: 'triangle', dur: 0.58, delay: i * 0.035, gain: 0.085, attack: 0.02 });
        });
        playTone({ freq: 880, type: 'sine', dur: 0.42, delay: 0.14, gain: 0.06, attack: 0.02 });
        playTone({ freq: 1174.66, type: 'sine', dur: 0.52, delay: 0.21, gain: 0.055, attack: 0.02 });
        break;
      }

      case 'roomEnter': {
        // Whoosh suave de transição de sala
        playNoise({ dur: 0.26, gain: 0.075, filterType: 'bandpass', freq: 260, endFreq: 1150, q: 1.4 });
        playTone({ freq: 180, endFreq: 280, type: 'sine', dur: 0.16, gain: 0.035 });
        break;
      }

      default:
        break;
    }
  }

  window.CronicasSound = {
    unlock,
    setVolume,
    setMuted,
    getState,
    startBgm,
    stopBgm,
    setMode,
    playSfx,
  };
})();
