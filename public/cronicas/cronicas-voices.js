/* Crônicas do IFJC — SFX 8-Bit Únicos por Personagem (incluindo Cobra Pythos) */
(function () {
  'use strict';

  let audioCtx = null;
  let noiseBuffer = null;

  function ensureCtx() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      audioCtx = new AC();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    if (!noiseBuffer && audioCtx) {
      const len = Math.floor(audioCtx.sampleRate * 0.45);
      noiseBuffer = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
    }
    return audioCtx;
  }

  function getMasterMultiplier() {
    try {
      if (window.CronicasAudioEngine) {
        if (window.CronicasAudioEngine.getSilentMode && window.CronicasAudioEngine.getSilentMode()) return 0;
        if (window.CronicasAudioEngine.isMuted && window.CronicasAudioEngine.isMuted()) return 0;
        const vol = typeof window.CronicasAudioEngine.getVolume === 'function' ? window.CronicasAudioEngine.getVolume() : 0.85;
        return Math.max(0, Math.min(2.4, vol * 1.8));
      }
    } catch (_) {}
    return 1.35;
  }

  // Perfis 8-bit únicos — bem audíveis e distintos para cada personagem
  const VOICE_PROFILES = {
    pythos: { wave: 'triangle', baseFreq: 210, range: 70, dur: 0.08, gain: 0.19, slide: -0.22, filter: 1650, vib: 11, hiss: true },
    narrador: { wave: 'sine', baseFreq: 165, range: 26, dur: 0.06, gain: 0.16, slide: 0.02, filter: 980, vib: 0 },
    player_male: { wave: 'square', baseFreq: 195, range: 42, dur: 0.048, gain: 0.09, slide: 0.07, filter: 1400, vib: 0 },
    player_female: { wave: 'triangle', baseFreq: 370, range: 64, dur: 0.052, gain: 0.14, slide: 0.1, filter: 2400, vib: 4 },
    sistema: { wave: 'sawtooth', baseFreq: 520, range: 110, dur: 0.042, gain: 0.075, slide: -0.06, filter: 2900, vib: 0 },
    terminal: { wave: 'square', baseFreq: 720, range: 130, dur: 0.036, gain: 0.065, slide: 0.0, filter: 3400, vib: 0 },
    oraculo: { wave: 'sine', baseFreq: 128, range: 54, dur: 0.11, gain: 0.2, slide: -0.14, filter: 850, vib: 14 },
    eco_2030: { wave: 'triangle', baseFreq: 460, range: 95, dur: 0.09, gain: 0.14, slide: 0.15, filter: 2150, vib: 10 },
    alfa: { wave: 'square', baseFreq: 295, range: 45, dur: 0.044, gain: 0.08, slide: -0.09, filter: 1600, vib: 0 },
    beta: { wave: 'sawtooth', baseFreq: 255, range: 52, dur: 0.048, gain: 0.08, slide: 0.1, filter: 1400, vib: 4 },
    gama: { wave: 'triangle', baseFreq: 325, range: 74, dur: 0.052, gain: 0.12, slide: -0.11, filter: 1850, vib: 6 },
    mural: { wave: 'sine', baseFreq: 280, range: 35, dur: 0.05, gain: 0.11, slide: 0.04, filter: 1200, vib: 0 },
    capsula: { wave: 'sine', baseFreq: 610, range: 130, dur: 0.085, gain: 0.12, slide: 0.2, filter: 2600, vib: 8 },
    comissao: { wave: 'square', baseFreq: 390, range: 140, dur: 0.05, gain: 0.08, slide: 0.12, filter: 2200, vib: 5 },
  };

  function hashString(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h);
  }

  function resolveKey(speakerKey, gender) {
    const raw = String(speakerKey || 'narrador').toLowerCase().trim();
    if (raw === 'player' || raw === 'voce' || raw === 'você') {
      return gender === 'female' ? 'player_female' : 'player_male';
    }
    if (raw.includes('pythos') || raw.includes('cobra')) return 'pythos';
    if (raw.includes('narrador')) return 'narrador';
    if (raw.includes('oráculo') || raw.includes('oraculo')) return 'oraculo';
    if (raw.includes('2030') || raw.includes('eco')) return 'eco_2030';
    if (raw.includes('terminal') || raw.includes('console')) return 'terminal';
    if (raw.includes('sistema') || raw.includes('painel') || raw.includes('porta')) return 'sistema';
    if (raw.includes('comissão') || raw.includes('comissao')) return 'comissao';
    if (raw.includes('alfa')) return 'alfa';
    if (raw.includes('beta')) return 'beta';
    if (raw.includes('gama')) return 'gama';
    if (raw.includes('mural') || raw.includes('caderno') || raw.includes('placa')) return 'mural';
    if (raw.includes('cápsula') || raw.includes('capsula')) return 'capsula';
    return raw;
  }

  function resolveProfile(speakerKey, gender) {
    const key = resolveKey(speakerKey, gender);
    if (VOICE_PROFILES[key]) return VOICE_PROFILES[key];
    const h = hashString(key);
    const waves = ['sine', 'triangle', 'square', 'sawtooth'];
    return {
      wave: waves[h % waves.length],
      baseFreq: 180 + (h % 340),
      range: 30 + (h % 75),
      dur: 0.042 + ((h % 30) / 1000),
      gain: waves[h % waves.length] === 'sine' || waves[h % waves.length] === 'triangle' ? 0.14 : 0.075,
      slide: ((h % 20) - 10) * 0.015,
      filter: 1100 + (h % 1800),
      vib: h % 9,
    };
  }

  // SFX 8-bit exclusivo de sibilo de cobra (Pythos): ruído bandpass + varredura "Sssss..."
  function playSnakeHiss(intensity) {
    const ctx = ensureCtx();
    if (!ctx || !noiseBuffer) return;
    const mult = getMasterMultiplier();
    if (mult <= 0) return;

    const now = ctx.currentTime;
    const dur = 0.24;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.setValueAtTime(5.2, now);
    bp.frequency.setValueAtTime(4800, now);
    bp.frequency.exponentialRampToValueAtTime(2200, now + dur * 0.65);
    bp.frequency.exponentialRampToValueAtTime(3400, now + dur);

    // Bit-step tremolo 8-bit para dar textura retrô de cobra pixelada
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.type = 'square';
    lfo.frequency.setValueAtTime(22, now);
    lfoGain.gain.setValueAtTime(0.06 * mult * (intensity || 1), now);

    const g = ctx.createGain();
    const peak = 0.18 * mult * (intensity || 1);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(peak, now + 0.025);
    g.gain.exponentialRampToValueAtTime(peak * 0.45, now + dur * 0.6);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    lfo.connect(lfoGain);
    lfoGain.connect(g.gain);
    src.connect(bp);
    bp.connect(g);
    g.connect(ctx.destination);

    src.start(now);
    src.stop(now + dur + 0.02);
    lfo.start(now);
    lfo.stop(now + dur + 0.02);

    // Tom 8-bit rastejante (slither descend-ascend)
    const osc = ctx.createOscillator();
    const og = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(290, now);
    osc.frequency.exponentialRampToValueAtTime(175, now + 0.11);
    osc.frequency.exponentialRampToValueAtTime(230, now + 0.2);
    og.gain.setValueAtTime(0.0001, now);
    og.gain.linearRampToValueAtTime(0.11 * mult, now + 0.015);
    og.gain.exponentialRampToValueAtTime(0.0001, now + 0.21);
    osc.connect(og);
    og.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.22);
  }

  function playBlip(speakerKey, charCode, gender) {
    const ctx = ensureCtx();
    if (!ctx) return;
    const mult = getMasterMultiplier();
    if (mult <= 0) return;

    const p = resolveProfile(speakerKey, gender);
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    const code = typeof charCode === 'number' ? charCode : 65;
    const pitchOffset = ((code * 17) % 100) / 100;
    const f0 = p.baseFreq + pitchOffset * p.range;
    const f1 = Math.max(65, f0 * (1 + p.slide));

    osc.type = p.wave;
    osc.frequency.setValueAtTime(f0, now);
    osc.frequency.exponentialRampToValueAtTime(f1, now + p.dur);

    if (p.vib > 0) {
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.setValueAtTime(p.vib, now);
      lfoGain.gain.setValueAtTime(7, now);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      lfo.start(now);
      lfo.stop(now + p.dur + 0.02);
    }

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(p.filter, now);

    const amp = Math.min(0.45, p.gain * mult);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(amp, now + 0.007);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + p.dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + p.dur + 0.02);

    // Sibilinho discreto sincronizado em alguns blips da Pythos
    if (p.hiss && code % 5 === 0) {
      const n = ctx.createBufferSource();
      n.buffer = noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.Q.setValueAtTime(4.5, now);
      bp.frequency.setValueAtTime(3800, now);
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.0001, now);
      ng.gain.linearRampToValueAtTime(0.065 * mult, now + 0.01);
      ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
      n.connect(bp);
      bp.connect(ng);
      ng.connect(ctx.destination);
      n.start(now);
      n.stop(now + 0.065);
    }
  }

  function playSpeakBurst(speakerKey, text, gender) {
    const key = resolveKey(speakerKey, gender);
    if (key === 'pythos') {
      playSnakeHiss(1.0);
      setTimeout(() => playSnakeHiss(0.55), 210);
      return;
    }
    const sample = String(text || '').slice(0, 6);
    for (let i = 0; i < sample.length; i++) {
      const ch = sample[i];
      if (ch === ' ' || ch === '.' || ch === ',') continue;
      setTimeout(() => playBlip(speakerKey, ch.charCodeAt(0), gender), i * 50);
    }
  }

  window.CronicasVoices = {
    VOICE_PROFILES,
    resolveProfile,
    playSnakeHiss,
    playBlip,
    playSpeakBurst,
    unlock: ensureCtx,
  };
})();
