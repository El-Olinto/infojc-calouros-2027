/* Crônicas do IFJC — Vozes Únicas por Personagem (Web Audio API) */
(function () {
  'use strict';

  let audioCtx = null;

  function ensureCtx() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      audioCtx = new AC();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  // Perfis únicos — nenhum personagem repete waveform + pitch + timbre + cadência
  const VOICE_PROFILES = {
    pythos: { wave: 'triangle', baseFreq: 215, range: 65, dur: 0.068, gain: 0.075, slide: -0.18, filter: 1400, vib: 8 },
    narrador: { wave: 'sine', baseFreq: 148, range: 22, dur: 0.055, gain: 0.06, slide: 0.02, filter: 900, vib: 0 },
    player_male: { wave: 'square', baseFreq: 185, range: 35, dur: 0.042, gain: 0.032, slide: 0.06, filter: 1200, vib: 0 },
    player_female: { wave: 'triangle', baseFreq: 355, range: 58, dur: 0.046, gain: 0.055, slide: 0.09, filter: 2200, vib: 3 },
    sistema: { wave: 'sawtooth', baseFreq: 520, range: 90, dur: 0.036, gain: 0.025, slide: -0.05, filter: 2800, vib: 0 },
    terminal: { wave: 'square', baseFreq: 680, range: 110, dur: 0.03, gain: 0.02, slide: 0.0, filter: 3200, vib: 0 },
    oraculo: { wave: 'sine', baseFreq: 120, range: 48, dur: 0.095, gain: 0.075, slide: -0.12, filter: 780, vib: 14 },
    eco_2030: { wave: 'triangle', baseFreq: 440, range: 85, dur: 0.085, gain: 0.05, slide: 0.14, filter: 1950, vib: 11 },
    alfa: { wave: 'square', baseFreq: 290, range: 40, dur: 0.038, gain: 0.028, slide: -0.08, filter: 1500, vib: 0 },
    beta: { wave: 'sawtooth', baseFreq: 255, range: 50, dur: 0.044, gain: 0.028, slide: 0.1, filter: 1300, vib: 4 },
    gama: { wave: 'triangle', baseFreq: 315, range: 70, dur: 0.048, gain: 0.04, slide: -0.1, filter: 1700, vib: 6 },
    mural: { wave: 'sine', baseFreq: 270, range: 30, dur: 0.045, gain: 0.04, slide: 0.04, filter: 1100, vib: 0 },
    capsula: { wave: 'sine', baseFreq: 590, range: 120, dur: 0.08, gain: 0.045, slide: 0.18, filter: 2400, vib: 7 },
  };

  function hashString(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h);
  }

  function resolveProfile(speakerKey, gender) {
    const raw = String(speakerKey || 'narrador').toLowerCase().trim();
    if (raw === 'player' || raw === 'voce' || raw === 'você') {
      return gender === 'female' ? VOICE_PROFILES.player_female : VOICE_PROFILES.player_male;
    }
    if (raw.includes('pythos') || raw.includes('cobra')) return VOICE_PROFILES.pythos;
    if (raw.includes('narrador')) return VOICE_PROFILES.narrador;
    if (raw.includes('oráculo') || raw.includes('oraculo')) return VOICE_PROFILES.oraculo;
    if (raw.includes('2030') || raw.includes('eco')) return VOICE_PROFILES.eco_2030;
    if (raw.includes('terminal') || raw.includes('console')) return VOICE_PROFILES.terminal;
    if (raw.includes('sistema') || raw.includes('painel') || raw.includes('porta')) return VOICE_PROFILES.sistema;
    if (raw.includes('alfa')) return VOICE_PROFILES.alfa;
    if (raw.includes('beta')) return VOICE_PROFILES.beta;
    if (raw.includes('gama')) return VOICE_PROFILES.gama;
    if (raw.includes('mural') || raw.includes('caderno') || raw.includes('placa')) return VOICE_PROFILES.mural;
    if (raw.includes('cápsula') || raw.includes('capsula')) return VOICE_PROFILES.capsula;

    // Fallback determinístico único por nome
    const h = hashString(raw);
    const waves = ['sine', 'triangle', 'square', 'sawtooth'];
    return {
      wave: waves[h % waves.length],
      baseFreq: 160 + (h % 360),
      range: 25 + (h % 75),
      dur: 0.036 + ((h % 35) / 1000),
      gain: waves[h % waves.length] === 'sine' || waves[h % waves.length] === 'triangle' ? 0.05 : 0.024,
      slide: ((h % 20) - 10) * 0.015,
      filter: 900 + (h % 1800),
      vib: h % 9,
    };
  }

  function playBlip(speakerKey, charCode, gender) {
    const ctx = ensureCtx();
    if (!ctx) return;
    const p = resolveProfile(speakerKey, gender);
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    const code = typeof charCode === 'number' ? charCode : 65;
    const pitchOffset = ((code * 17) % 100) / 100;
    const f0 = p.baseFreq + pitchOffset * p.range;
    const f1 = Math.max(60, f0 * (1 + p.slide));

    osc.type = p.wave;
    osc.frequency.setValueAtTime(f0, now);
    osc.frequency.exponentialRampToValueAtTime(f1, now + p.dur);

    if (p.vib > 0) {
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.setValueAtTime(p.vib, now);
      lfoGain.gain.setValueAtTime(6, now);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      lfo.start(now);
      lfo.stop(now + p.dur + 0.02);
    }

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(p.filter, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(p.gain, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + p.dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + p.dur + 0.02);
  }

  function playSpeakBurst(speakerKey, text, gender) {
    const sample = String(text || '').slice(0, 6);
    for (let i = 0; i < sample.length; i++) {
      const ch = sample[i];
      if (ch === ' ' || ch === '.' || ch === ',') continue;
      setTimeout(() => playBlip(speakerKey, ch.charCodeAt(0), gender), i * 52);
    }
  }

  window.CronicasVoices = {
    VOICE_PROFILES,
    resolveProfile,
    playBlip,
    playSpeakBurst,
    unlock: ensureCtx,
  };
})();
