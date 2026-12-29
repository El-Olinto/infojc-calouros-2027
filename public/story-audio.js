/**
 * Crônicas do IFJC: O Despertar do Código
 * Motor de Áudio Procedural Cinematográfico (Web Audio API) — Zero dependências externas.
 * Expõe window.StoryAudio com trilhas procedurais multicamadas com crossfade suave,
 * textura de chuva/trovão via ruído rosa, temas investigativos e sci-fi plot-twist,
 * suíte completa de SFX táticos/enigmas, blips de voz únicos e persistência local.
 */
(function (global) {
  'use strict';

  var STORAGE_KEYS = {
    music: 'ifjc_story_music_enabled',
    sfx: 'ifjc_story_sfx_enabled',
    volume: 'ifjc_story_volume'
  };

  var DEFAULT_VOLUME = 0.45;
  var VOICE_THROTTLE_MS = 38;
  var HOVER_THROTTLE_MS = 45;
  var CROSSFADE_SECONDS = 0.55;

  // Tabela cromática completa de frequências musicais (Hz) — C1 a B6
  var NOTE = {
    C1: 32.70, Cs1: 34.65, Db1: 34.65, D1: 36.71, Ds1: 38.89, Eb1: 38.89, E1: 41.20,
    F1: 43.65, Fs1: 46.25, Gb1: 46.25, G1: 49.00, Gs1: 51.91, Ab1: 51.91, A1: 55.00, As1: 58.27, Bb1: 58.27, B1: 61.74,

    C2: 65.41, Cs2: 69.30, Db2: 69.30, D2: 73.42, Ds2: 77.78, Eb2: 77.78, E2: 82.41,
    F2: 87.31, Fs2: 92.50, Gb2: 92.50, G2: 98.00, Gs2: 103.83, Ab2: 103.83, A2: 110.00, As2: 116.54, Bb2: 116.54, B2: 123.47,

    C3: 130.81, Cs3: 138.59, Db3: 138.59, D3: 146.83, Ds3: 155.56, Eb3: 155.56, E3: 164.81,
    F3: 174.61, Fs3: 185.00, Gb3: 185.00, G3: 196.00, Gs3: 207.65, Ab3: 207.65, A3: 220.00, As3: 233.08, Bb3: 233.08, B3: 246.94,

    C4: 261.63, Cs4: 277.18, Db4: 277.18, D4: 293.66, Ds4: 311.13, Eb4: 311.13, E4: 329.63,
    F4: 349.23, Fs4: 369.99, Gb4: 369.99, G4: 392.00, Gs4: 415.30, Ab4: 415.30, A4: 440.00, As4: 466.16, Bb4: 466.16, B4: 493.88,

    C5: 523.25, Cs5: 554.37, Db5: 554.37, D5: 587.33, Ds5: 622.25, Eb5: 622.25, E5: 659.25,
    F5: 698.46, Fs5: 739.99, Gb5: 739.99, G5: 783.99, Gs5: 830.61, Ab5: 830.61, A5: 880.00, As5: 932.33, Bb5: 932.33, B5: 987.77,

    C6: 1046.50, Cs6: 1108.73, Db6: 1108.73, D6: 1174.66, Ds6: 1244.51, Eb6: 1244.51, E6: 1318.51,
    F6: 1396.91, Fs6: 1479.98, Gb6: 1479.98, G6: 1567.98, Gs6: 1661.22, Ab6: 1661.22, A6: 1760.00, As6: 1864.66, Bb6: 1864.66, B6: 1975.53
  };

  // Perfis vocais únicos para os 13 avatares + vozes especiais de sistema/plot-twist
  var VOICE_PROFILES = {
    // 1. Pythos — grave místico, oráculo ancestral
    pythos: {
      wave: 'triangle',
      subWave: 'sine',
      baseFreq: 138,
      endFreq: 118,
      duration: 0.095,
      gain: 0.19,
      filterFreq: 520,
      jitter: 0.04,
      harmonicRatio: 1.5,
      harmonicGain: 0.07
    },
    // 2. Criativo da Madrugada — lofi sonhador noturno
    criativo_madrugada: {
      wave: 'triangle',
      baseFreq: 270,
      endFreq: 292,
      duration: 0.075,
      gain: 0.14,
      filterFreq: 1100,
      jitter: 0.07,
      attack: 0.008
    },
    // 3. Resolvedor de B.O. — firme, direto e prático
    resolvedor_bo: {
      wave: 'sawtooth',
      baseFreq: 196,
      endFreq: 172,
      duration: 0.06,
      gain: 0.11,
      filterFreq: 950,
      jitter: 0.045
    },
    // 4. Estrategista — calculado, sereno e exato
    estrategista: {
      wave: 'sine',
      subWave: 'triangle',
      baseFreq: 310,
      endFreq: 302,
      duration: 0.07,
      gain: 0.13,
      filterFreq: 1400,
      jitter: 0.025,
      harmonicRatio: 1.25,
      harmonicGain: 0.04
    },
    // 5. Curioso Sem Freio — saltitante e vibrante
    curioso_sem_freio: {
      wave: 'square',
      baseFreq: 420,
      endFreq: 590,
      duration: 0.052,
      gain: 0.09,
      filterFreq: 2400,
      jitter: 0.11
    },
    // 6. Mente Analítica — digital cristalino
    mente_analitica: {
      wave: 'sine',
      subWave: 'square',
      baseFreq: 680,
      endFreq: 660,
      duration: 0.045,
      gain: 0.11,
      filterFreq: 3600,
      jitter: 0.02,
      harmonicRatio: 2.0,
      harmonicGain: 0.035
    },
    // 7. Comunicador — expressivo e caloroso
    comunicador: {
      wave: 'triangle',
      baseFreq: 375,
      endFreq: 445,
      duration: 0.068,
      gain: 0.14,
      filterFreq: 1800,
      jitter: 0.09
    },
    // 8. Café e Foco — rápido e agudo
    cafe_e_foco: {
      wave: 'square',
      baseFreq: 760,
      endFreq: 860,
      duration: 0.034,
      gain: 0.085,
      filterFreq: 3000,
      jitter: 0.08,
      doubleTap: true
    },
    // 9. Guardião Empático — quente e macio
    guardiao_empatico: {
      wave: 'sine',
      baseFreq: 232,
      endFreq: 246,
      duration: 0.09,
      gain: 0.17,
      filterFreq: 780,
      jitter: 0.04,
      attack: 0.015
    },
    // 10. Espírito Livre — arejado e solto
    espirito_livre: {
      wave: 'sine',
      baseFreq: 495,
      endFreq: 560,
      duration: 0.072,
      gain: 0.12,
      filterFreq: 2600,
      jitter: 0.12,
      attack: 0.008
    },
    // 11. Perfeccionista — metódico e preciso
    perfeccionista: {
      wave: 'triangle',
      baseFreq: 540,
      endFreq: 540,
      duration: 0.042,
      gain: 0.11,
      filterFreq: 2900,
      jitter: 0.012,
      harmonicRatio: 3.0,
      harmonicGain: 0.025
    },
    // 12. Visionário — etéreo e futurista
    visionario: {
      wave: 'triangle',
      subWave: 'sine',
      baseFreq: 440,
      endFreq: 510,
      duration: 0.088,
      gain: 0.12,
      filterFreq: 2800,
      jitter: 0.05,
      harmonicRatio: 1.5,
      harmonicGain: 0.06
    },
    // 13. Diplomata — equilibrado e harmônico
    diplomata: {
      wave: 'sine',
      subWave: 'triangle',
      baseFreq: 294,
      endFreq: 312,
      duration: 0.076,
      gain: 0.14,
      filterFreq: 1350,
      jitter: 0.035,
      harmonicRatio: 1.25,
      harmonicGain: 0.045
    },
    // Perfis extras de narrativa (Terminal CRT & Transmissão 2030 PROTOCOLO_ESPELHO)
    terminal: {
      wave: 'square',
      subWave: 'sine',
      baseFreq: 820,
      endFreq: 780,
      duration: 0.032,
      gain: 0.075,
      filterFreq: 3200,
      jitter: 0.018,
      harmonicRatio: 1.5,
      harmonicGain: 0.025
    },
    espelho: {
      wave: 'sawtooth',
      subWave: 'sine',
      baseFreq: 176,
      endFreq: 164,
      duration: 0.086,
      gain: 0.13,
      filterFreq: 860,
      jitter: 0.03,
      harmonicRatio: 2.04,
      harmonicGain: 0.055
    }
  };

  // Aliases curtos (compatíveis com characters.js e cenas especiais)
  var VOICE_ALIASES = {
    criativo: 'criativo_madrugada',
    resolvedor: 'resolvedor_bo',
    curioso: 'curioso_sem_freio',
    analitica: 'mente_analitica',
    cafe: 'cafe_e_foco',
    guardiao: 'guardiao_empatico',
    livre: 'espirito_livre',
    narrador: 'pythos',
    sistema: 'mente_analitica',
    console: 'terminal',
    protocolo: 'espelho',
    protocolo_espelho: 'espelho',
    voz_2030: 'espelho',
    desconhecido: 'espelho'
  };

  function readStorageBool(key, fallback) {
    try {
      var val = global.localStorage.getItem(key);
      if (val === null || val === undefined) return fallback;
      return val === '1' || val === 'true';
    } catch (_) {
      return fallback;
    }
  }

  function readStorageFloat(key, fallback) {
    try {
      var val = global.localStorage.getItem(key);
      if (val === null || val === undefined) return fallback;
      var parsed = parseFloat(val);
      if (!isFinite(parsed)) return fallback;
      return Math.max(0, Math.min(1, parsed));
    } catch (_) {
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try {
      global.localStorage.setItem(key, String(value));
    } catch (_) {
      // Ignora erros de quota ou modo privado
    }
  }

  // Estado interno do motor Web Audio
  var ctx = null;
  var masterGain = null;
  var musicBus = null;
  var sfxBus = null;
  var voiceBus = null;
  var noiseBuffer = null;
  var pinkNoiseBuffer = null;

  var musicEnabled = readStorageBool(STORAGE_KEYS.music, true);
  var sfxEnabled = readStorageBool(STORAGE_KEYS.sfx, true);
  var volume = readStorageFloat(STORAGE_KEYS.volume, DEFAULT_VOLUME);

  var currentTrack = null;
  var ambientFallbackTrack = 'title';
  var schedulerTimer = null;
  var victoryReturnTimer = null;
  var stepIndex = 0;
  var nextStepTime = 0;
  var lastVoiceTime = 0;
  var lastHoverTime = 0;

  // Gerenciamento de sessões musicais para crossfade sem cliques/pops
  var activeSession = null;
  var fadingSessions = [];
  var activeVoiceNodes = [];

  function unrefTimer(timer) {
    if (timer && typeof timer.unref === 'function') {
      try { timer.unref(); } catch (_) {}
    }
    return timer;
  }

  function createSession(filterCutoff, fadeInSec) {
    if (!ctx || !musicBus) return null;
    try {
      var now = ctx.currentTime;
      var bus = ctx.createGain();
      var filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(filterCutoff || 3200, now);
      filter.Q.value = 0.72;

      var fadeDur = typeof fadeInSec === 'number' ? Math.max(0.015, fadeInSec) : CROSSFADE_SECONDS;
      bus.gain.setValueAtTime(0.0001, now);
      bus.gain.linearRampToValueAtTime(1.0, now + fadeDur);

      bus.connect(filter);
      filter.connect(musicBus);

      return {
        bus: bus,
        filter: filter,
        nodes: [],
        disposed: false,
        disposeTimer: null
      };
    } catch (_) {
      return null;
    }
  }

  function registerSessionNode(session, node) {
    if (!session || session.disposed || !node) return;
    session.nodes.push(node);
    if (session.nodes.length > 110) {
      session.nodes.splice(0, session.nodes.length - 110);
    }
    try {
      node.onended = function () {
        var idx = session.nodes.indexOf(node);
        if (idx !== -1) session.nodes.splice(idx, 1);
        try { node.disconnect(); } catch (_) {}
      };
    } catch (_) {}
  }

  function registerVoiceNode(node) {
    if (!node) return;
    activeVoiceNodes.push(node);
    if (activeVoiceNodes.length > 24) {
      activeVoiceNodes.splice(0, activeVoiceNodes.length - 24);
    }
    try {
      node.onended = function () {
        var idx = activeVoiceNodes.indexOf(node);
        if (idx !== -1) activeVoiceNodes.splice(idx, 1);
        try { node.disconnect(); } catch (_) {}
      };
    } catch (_) {}
  }

  function disposeSessionNow(session) {
    if (!session || session.disposed) return;
    session.disposed = true;
    if (session.disposeTimer) {
      global.clearTimeout(session.disposeTimer);
      session.disposeTimer = null;
    }
    for (var i = 0; i < session.nodes.length; i++) {
      try { session.nodes[i].stop(); } catch (_) {}
      try { session.nodes[i].disconnect(); } catch (_) {}
    }
    session.nodes.length = 0;
    try { session.bus.disconnect(); } catch (_) {}
    try { session.filter.disconnect(); } catch (_) {}
    var idx = fadingSessions.indexOf(session);
    if (idx !== -1) fadingSessions.splice(idx, 1);
  }

  function fadeOutSession(session, fadeSeconds) {
    if (!session || session.disposed) return;
    if (!ctx || ctx.state !== 'running') {
      disposeSessionNow(session);
      return;
    }
    var dur = typeof fadeSeconds === 'number' ? Math.max(0.04, fadeSeconds) : CROSSFADE_SECONDS;
    var now = ctx.currentTime;
    try {
      var g = session.bus.gain;
      var cur = Math.max(0.0001, isFinite(g.value) && g.value > 0 ? g.value : 1.0);
      g.cancelScheduledValues(now);
      g.setValueAtTime(cur, now);
      g.exponentialRampToValueAtTime(0.0001, now + dur);
    } catch (_) {}

    if (fadingSessions.indexOf(session) === -1) {
      fadingSessions.push(session);
    }
    if (session.disposeTimer) {
      global.clearTimeout(session.disposeTimer);
    }
    session.disposeTimer = unrefTimer(global.setTimeout(function () {
      disposeSessionNow(session);
    }, Math.ceil((dur + 0.14) * 1000)));
  }

  function fadeOutActiveMusic(fadeSeconds) {
    if (activeSession) {
      var prev = activeSession;
      activeSession = null;
      fadeOutSession(prev, fadeSeconds);
    }
    if (typeof fadeSeconds === 'number' && fadeSeconds < 0.25 && fadingSessions.length > 0) {
      var snapshot = fadingSessions.slice();
      for (var i = 0; i < snapshot.length; i++) {
        fadeOutSession(snapshot[i], fadeSeconds);
      }
    }
  }

  function createWhiteNoiseBuffer(audioCtx) {
    try {
      var length = Math.floor(audioCtx.sampleRate * 1.5);
      var buffer = audioCtx.createBuffer(1, length, audioCtx.sampleRate);
      var data = buffer.getChannelData(0);
      for (var i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      return buffer;
    } catch (_) {
      return null;
    }
  }

  // Ruído rosa (filtro 7 polos de Paul Kellet) — chuva noturna orgânica e trovão distante
  function createPinkNoiseBuffer(audioCtx) {
    try {
      var length = Math.floor(audioCtx.sampleRate * 3.0);
      var buffer = audioCtx.createBuffer(1, length, audioCtx.sampleRate);
      var data = buffer.getChannelData(0);
      var b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (var i = 0; i < length; i++) {
        var white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
        b6 = white * 0.115926;
      }
      return buffer;
    } catch (_) {
      return null;
    }
  }

  function ensureContext() {
    if (ctx) return ctx;
    try {
      var AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();

      var compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -16;
      compressor.knee.value = 18;
      compressor.ratio.value = 4;
      compressor.attack.value = 0.005;
      compressor.release.value = 0.16;

      masterGain = ctx.createGain();
      masterGain.gain.value = volume;

      musicBus = ctx.createGain();
      musicBus.gain.value = musicEnabled ? 0.58 : 0.0001;

      sfxBus = ctx.createGain();
      sfxBus.gain.value = sfxEnabled ? 0.92 : 0.0001;

      voiceBus = ctx.createGain();
      voiceBus.gain.value = 1.0;

      voiceBus.connect(sfxBus);
      musicBus.connect(masterGain);
      sfxBus.connect(masterGain);
      masterGain.connect(compressor);
      compressor.connect(ctx.destination);

      noiseBuffer = createWhiteNoiseBuffer(ctx);
      pinkNoiseBuffer = createPinkNoiseBuffer(ctx) || noiseBuffer;
      return ctx;
    } catch (_) {
      ctx = null;
      return null;
    }
  }

  function canPlayNow() {
    return !!(ctx && ctx.state === 'running');
  }

  function unlock() {
    try {
      var audioCtx = ensureContext();
      if (!audioCtx) return false;
      if (audioCtx.state === 'suspended') {
        var resumeResult = audioCtx.resume();
        if (resumeResult && typeof resumeResult.then === 'function') {
          resumeResult.then(function () {
            if (musicEnabled && currentTrack && !schedulerTimer && currentTrack !== 'victory') {
              beginLoop(currentTrack);
            }
          }).catch(function () {
            // Silencia bloqueio de autoplay sem erros no console
          });
        }
      } else if (musicEnabled && currentTrack && !schedulerTimer && currentTrack !== 'victory') {
        beginLoop(currentTrack);
      }
      return true;
    } catch (_) {
      return false;
    }
  }

  // =========================================================================
  // SÍNTESE UTILITÁRIA SEGURA (Osciladores, Envelopes Reversos, Pan & Ruído)
  // =========================================================================

  function connectWithOptionalPan(node, dest, pan, t) {
    if (pan && isFinite(pan) && typeof ctx.createStereoPanner === 'function') {
      try {
        var panner = ctx.createStereoPanner();
        panner.pan.setValueAtTime(Math.max(-1, Math.min(1, pan)), t);
        node.connect(panner);
        panner.connect(dest);
        return;
      } catch (_) {}
    }
    node.connect(dest);
  }

  function playTone(opts) {
    if (!ctx || !opts || !opts.dest || !isFinite(opts.freq) || opts.freq <= 0) return;
    if (opts.session && opts.session.disposed) return;
    try {
      var t = opts.time !== undefined ? opts.time : ctx.currentTime;
      var dur = Math.max(0.014, opts.duration || 0.15);
      var peak = Math.max(0.0002, opts.gain || 0.1);

      var osc = ctx.createOscillator();
      osc.type = opts.wave || 'triangle';
      osc.frequency.setValueAtTime(opts.freq, t);
      if (opts.endFreq && isFinite(opts.endFreq) && opts.endFreq > 0) {
        osc.frequency.exponentialRampToValueAtTime(opts.endFreq, t + dur);
      }
      if (opts.detune) {
        osc.detune.setValueAtTime(opts.detune, t);
      }

      var env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, t);

      if (opts.reverseEnvelope) {
        // Envelope reverso sci-fi (incha suavemente até o ápice e corta sem clique)
        var apex = t + dur * 0.85;
        env.gain.exponentialRampToValueAtTime(peak * 0.28, t + dur * 0.45);
        env.gain.linearRampToValueAtTime(peak, apex);
        env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      } else {
        var attack = Math.min(dur * 0.6, Math.max(0.0018, opts.attack || 0.008));
        env.gain.linearRampToValueAtTime(peak, t + attack);
        if (opts.hold && attack + opts.hold < dur) {
          env.gain.setValueAtTime(peak * (opts.sustainLevel || 0.78), t + attack + opts.hold);
        }
        env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      }

      var outNode = osc;
      if (opts.filterFreq) {
        var filter = ctx.createBiquadFilter();
        filter.type = opts.filterType || 'lowpass';
        filter.frequency.setValueAtTime(opts.filterFreq, t);
        if (opts.filterEndFreq) {
          filter.frequency.exponentialRampToValueAtTime(Math.max(45, opts.filterEndFreq), t + dur);
        }
        filter.Q.value = opts.filterQ || 0.8;
        osc.connect(filter);
        outNode = filter;
      }

      outNode.connect(env);
      connectWithOptionalPan(env, opts.dest, opts.pan, t);

      osc.start(t);
      osc.stop(t + dur + 0.03);

      if (opts.session) {
        registerSessionNode(opts.session, osc);
      }
      if (opts.voiceTrack) {
        registerVoiceNode(osc);
      }
    } catch (_) {
      // Silencia qualquer erro de agendamento
    }
  }

  function playNoiseBurst(opts) {
    var buf = opts && opts.pink ? (pinkNoiseBuffer || noiseBuffer) : noiseBuffer;
    if (!ctx || !buf || !opts || !opts.dest) return;
    if (opts.session && opts.session.disposed) return;
    try {
      var t = opts.time !== undefined ? opts.time : ctx.currentTime;
      var dur = Math.max(0.008, opts.duration || 0.06);
      var peak = Math.max(0.0002, opts.gain || 0.05);

      var src = ctx.createBufferSource();
      src.buffer = buf;
      if (dur > buf.duration * 0.85) {
        src.loop = true;
      }

      var filter = ctx.createBiquadFilter();
      filter.type = opts.filterType || 'highpass';
      filter.frequency.setValueAtTime(opts.filterFreq || 3000, t);
      if (opts.filterEndFreq) {
        filter.frequency.exponentialRampToValueAtTime(Math.max(45, opts.filterEndFreq), t + dur);
      }
      filter.Q.value = opts.filterQ || 0.7;

      var env = ctx.createGain();
      var attack = Math.min(dur * 0.5, Math.max(0.0015, opts.attack || 0.003));
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(peak, t + attack);
      if (opts.hold && attack + opts.hold < dur) {
        env.gain.setValueAtTime(peak * (opts.sustainLevel || 0.85), t + attack + opts.hold);
      }
      env.gain.exponentialRampToValueAtTime(0.0001, t + dur);

      src.connect(filter);
      filter.connect(env);
      connectWithOptionalPan(env, opts.dest, opts.pan, t);

      var maxOffset = Math.max(0, buf.duration - Math.min(dur + 0.05, buf.duration));
      var offset = opts.randomOffset && maxOffset > 0.05 ? Math.random() * maxOffset : 0;
      src.start(t, offset);
      src.stop(t + dur + 0.03);

      if (opts.session) {
        registerSessionNode(opts.session, src);
      }
    } catch (_) {
      // Sem exceções
    }
  }

  function playKick(dest, t, gain, pitchTop, session) {
    playTone({
      dest: dest,
      time: t,
      wave: 'sine',
      freq: pitchTop || 128,
      endFreq: 42,
      duration: 0.16,
      attack: 0.003,
      gain: gain || 0.24,
      session: session
    });
  }

  function playSoftSnare(dest, t, gain, session) {
    playNoiseBurst({
      dest: dest,
      time: t,
      duration: 0.09,
      attack: 0.002,
      filterType: 'bandpass',
      filterFreq: 1650,
      filterQ: 0.9,
      gain: gain || 0.055,
      session: session
    });
    playTone({
      dest: dest,
      time: t,
      wave: 'triangle',
      freq: 195,
      endFreq: 120,
      duration: 0.06,
      attack: 0.002,
      gain: (gain || 0.055) * 0.65,
      session: session
    });
  }

  function playHat(dest, t, gain, dur, session, pan) {
    playNoiseBurst({
      dest: dest,
      time: t,
      duration: dur || 0.032,
      attack: 0.0015,
      filterType: 'highpass',
      filterFreq: 6800,
      gain: gain || 0.025,
      pan: pan,
      session: session
    });
  }

  // Marimba / sino cristalino FM-aditivo para temas investigativos (enigma / mystery)
  function playMarimbaBell(dest, t, freq, dur, gain, pan, session) {
    // Corpo quente de madeira/marimba
    playTone({
      dest: dest,
      time: t,
      wave: 'sine',
      freq: freq,
      duration: dur,
      attack: 0.005,
      gain: gain,
      pan: pan,
      session: session
    });
    // Transiente harmônico de baqueta (4º harmônico curto)
    playTone({
      dest: dest,
      time: t,
      wave: 'triangle',
      freq: freq * 4,
      duration: Math.min(0.055, dur * 0.22),
      attack: 0.002,
      filterFreq: 4200,
      gain: gain * 0.24,
      pan: pan,
      session: session
    });
    // Brilho cristalino suave (oitava acima)
    playTone({
      dest: dest,
      time: t + 0.004,
      wave: 'sine',
      freq: freq * 2,
      duration: dur * 0.52,
      attack: 0.008,
      gain: gain * 0.16,
      pan: pan ? -pan * 0.6 : 0,
      session: session
    });
  }

  // Tique-taque mecânico de relógio/engrenagem investigativa
  function playClockTick(dest, t, isAccent, gain, pan, session) {
    var f = isAccent ? 2080 : 1560;
    playTone({
      dest: dest,
      time: t,
      wave: 'triangle',
      freq: f,
      endFreq: f * 0.58,
      duration: 0.022,
      attack: 0.0015,
      filterFreq: 3400,
      gain: gain || 0.02,
      pan: pan,
      session: session
    });
    playNoiseBurst({
      dest: dest,
      time: t,
      duration: 0.012,
      attack: 0.001,
      filterType: 'bandpass',
      filterFreq: isAccent ? 4600 : 3600,
      filterQ: 2.6,
      gain: (gain || 0.02) * 0.55,
      pan: pan,
      session: session
    });
  }

  // =========================================================================
  // TRILHAS SONORAS PROCEDURAIS (Lookahead scheduler + Crossfade por sessão)
  // =========================================================================

  var TRACKS = {
    // 1. Title / Hub: tema épico e misterioso em Ré menor (arpejo + pad analógico quente)
    title: {
      bpm: 84,
      stepsPerBeat: 2,
      totalSteps: 32,
      filterCutoff: 2250,
      step: function (step, t, stepDur, dest, session) {
        var bar = Math.floor(step / 8);
        var pos = step % 8;

        var chords = [
          [NOTE.D3, NOTE.F3, NOTE.A3, NOTE.D4],
          [NOTE.Bb2, NOTE.D3, NOTE.F3, NOTE.Bb3],
          [NOTE.F2, NOTE.A2, NOTE.C3, NOTE.F3],
          [NOTE.C3, NOTE.E3, NOTE.G3, NOTE.C4]
        ];
        var basses = [NOTE.D2, NOTE.Bb1, NOTE.F2, NOTE.C2];
        var arps = [
          [NOTE.D4, NOTE.F4, NOTE.A4, NOTE.D5, NOTE.A4, NOTE.F4, NOTE.E4, NOTE.A4],
          [NOTE.Bb3, NOTE.D4, NOTE.F4, NOTE.Bb4, NOTE.F4, NOTE.D4, NOTE.C4, NOTE.F4],
          [NOTE.F3, NOTE.A3, NOTE.C4, NOTE.F4, NOTE.C4, NOTE.A3, NOTE.G3, NOTE.C4],
          [NOTE.C4, NOTE.E4, NOTE.G4, NOTE.A4, NOTE.G4, NOTE.E4, NOTE.D4, NOTE.E4]
        ];

        if (pos === 0) {
          var ch = chords[bar];
          for (var i = 0; i < ch.length; i++) {
            playTone({
              dest: dest,
              time: t,
              wave: i % 2 === 0 ? 'sawtooth' : 'triangle',
              freq: ch[i],
              detune: i === 1 ? -6 : (i === 2 ? 6 : 0),
              duration: stepDur * 7.8,
              attack: 0.35,
              hold: stepDur * 4.2,
              sustainLevel: 0.72,
              filterFreq: 900,
              filterEndFreq: 1480,
              gain: 0.048,
              pan: (i - 1.5) * 0.14,
              session: session
            });
          }
          playTone({
            dest: dest,
            time: t,
            wave: 'sine',
            freq: basses[bar],
            duration: stepDur * 7.4,
            attack: 0.08,
            gain: 0.14,
            session: session
          });
        }

        var arpFreq = arps[bar][pos];
        if (arpFreq) {
          playTone({
            dest: dest,
            time: t,
            wave: 'triangle',
            freq: arpFreq,
            duration: stepDur * 1.65,
            attack: 0.012,
            filterFreq: 2400,
            gain: pos === 3 ? 0.068 : 0.048,
            pan: (pos % 2 === 0 ? -0.18 : 0.18),
            session: session
          });
        }

        if (bar === 1 && pos === 4) {
          playTone({
            dest: dest,
            time: t,
            wave: 'sine',
            freq: NOTE.D5,
            duration: stepDur * 3.0,
            attack: 0.05,
            gain: 0.034,
            pan: 0.25,
            session: session
          });
        } else if (bar === 3 && pos === 6) {
          playTone({
            dest: dest,
            time: t,
            wave: 'sine',
            freq: NOTE.A5,
            duration: stepDur * 2.5,
            attack: 0.04,
            gain: 0.028,
            pan: -0.25,
            session: session
          });
        }
      }
    },

    // 2. Tutorial: Chuva Noir das 23h57 no Campus João Câmara
    // Pad analógico quente Cm9 -> Abmaj7 -> Fm9 -> G7b9 + arpejo melancólico + chuva de ruído rosa + trovão distante
    tutorial: {
      bpm: 68,
      stepsPerBeat: 2,
      totalSteps: 64, // 8 compassos cinematográficos
      filterCutoff: 2450,
      step: function (step, t, stepDur, dest, session) {
        var bar = Math.floor(step / 8); // 0..7
        var pos = step % 8;
        var rubato = (pos % 2 === 1) ? stepDur * 0.08 : 0;

        var chords = [
          [NOTE.C3, NOTE.Eb3, NOTE.G3, NOTE.Bb3, NOTE.D4],  // Cm9
          [NOTE.Bb2, NOTE.Eb3, NOTE.G3, NOTE.C4, NOTE.D4],  // Cm9/Bb
          [NOTE.Ab2, NOTE.Eb3, NOTE.G3, NOTE.C4, NOTE.Eb4], // Abmaj7
          [NOTE.F2, NOTE.C3, NOTE.Eb3, NOTE.Ab3, NOTE.G4],  // Fm9
          [NOTE.C3, NOTE.Eb3, NOTE.G3, NOTE.Bb3, NOTE.D4],  // Cm9
          [NOTE.D3, NOTE.F3, NOTE.Ab3, NOTE.C4, NOTE.G4],   // Dm7b5(11)
          [NOTE.Ab2, NOTE.C3, NOTE.Eb3, NOTE.G3, NOTE.Bb3], // Abmaj9
          [NOTE.G2, NOTE.D3, NOTE.F3, NOTE.Ab3, NOTE.B3]    // G7b9
        ];
        var basses = [NOTE.C2, NOTE.Bb1, NOTE.Ab1, NOTE.F1, NOTE.C2, NOTE.D2, NOTE.Ab1, NOTE.G1];

        var arps = [
          [0, NOTE.G4, NOTE.D5, NOTE.Eb5, 0, NOTE.C5, NOTE.Bb4, 0],
          [0, NOTE.G4, NOTE.C5, 0, NOTE.D5, 0, NOTE.G4, 0],
          [0, NOTE.Eb4, NOTE.Bb4, NOTE.C5, 0, NOTE.G4, 0, NOTE.Eb4],
          [0, NOTE.F4, NOTE.Ab4, NOTE.C5, NOTE.G5, 0, NOTE.Eb5, 0],
          [0, NOTE.G4, NOTE.D5, NOTE.Eb5, 0, NOTE.G5, NOTE.D5, 0],
          [0, NOTE.Ab4, NOTE.C5, 0, NOTE.F5, 0, NOTE.D5, 0],
          [0, NOTE.Eb4, NOTE.G4, NOTE.Bb4, NOTE.C5, 0, NOTE.D5, 0],
          [0, NOTE.F4, NOTE.Ab4, NOTE.B4, 0, NOTE.D5, 0, 0]
        ];

        // Textura contínua e suave de chuva da meia-noite (camadas cruzadas de ruído rosa)
        if (pos === 0 || pos === 4) {
          playNoiseBurst({
            dest: dest,
            time: t,
            pink: true,
            randomOffset: true,
            duration: stepDur * 5.4,
            attack: stepDur * 1.4,
            hold: stepDur * 2.1,
            sustainLevel: 0.9,
            filterType: 'bandpass',
            filterFreq: pos === 0 ? 1280 : 1620,
            filterQ: 0.45,
            gain: 0.025,
            pan: pos === 0 ? -0.22 : 0.22,
            session: session
          });
        }

        // Gotas delicadas de chuva no beiral do laboratório
        if ((step * 7 + 3) % 5 === 0) {
          playNoiseBurst({
            dest: dest,
            time: t + rubato * 0.5,
            pink: true,
            randomOffset: true,
            duration: 0.024,
            attack: 0.002,
            filterType: 'bandpass',
            filterFreq: 2600 + ((step * 317) % 1400),
            filterQ: 3.2,
            gain: 0.011,
            pan: ((step % 5) - 2) * 0.28,
            session: session
          });
        }

        // Trovão noturno distante rolando sobre João Câmara (compasso 5)
        if (bar === 4 && pos === 2) {
          playNoiseBurst({
            dest: dest,
            time: t,
            pink: true,
            randomOffset: true,
            duration: stepDur * 6.8,
            attack: 0.48,
            hold: stepDur * 1.4,
            sustainLevel: 0.72,
            filterType: 'lowpass',
            filterFreq: 185,
            filterEndFreq: 56,
            filterQ: 1.1,
            gain: 0.13,
            pan: -0.15,
            session: session
          });
          playTone({
            dest: dest,
            time: t + 0.22,
            wave: 'sine',
            freq: 52,
            endFreq: 34,
            duration: stepDur * 4.5,
            attack: 0.35,
            gain: 0.075,
            session: session
          });
        }

        // Pad analógico Vangelis respirando na noite
        if (pos === 0) {
          var ch = chords[bar];
          for (var i = 0; i < ch.length; i++) {
            playTone({
              dest: dest,
              time: t,
              wave: i % 2 === 0 ? 'sawtooth' : 'triangle',
              freq: ch[i],
              detune: (i - 2) * 4.5,
              duration: stepDur * 8.3,
              attack: 0.62,
              hold: stepDur * 3.8,
              sustainLevel: 0.74,
              filterFreq: 540,
              filterEndFreq: 1220,
              gain: 0.033,
              pan: (i - 2) * 0.16,
              session: session
            });
          }
          // Sub-baixo analógico aveludado
          playTone({
            dest: dest,
            time: t,
            wave: 'sine',
            freq: basses[bar],
            duration: stepDur * 7.8,
            attack: 0.18,
            gain: 0.125,
            session: session
          });
        }

        // Arpejo melancólico delicado (piano elétrico / celesta noir)
        var arpNote = arps[bar][pos];
        if (arpNote) {
          playTone({
            dest: dest,
            time: t + rubato,
            wave: 'sine',
            freq: arpNote,
            duration: stepDur * 2.6,
            attack: 0.014,
            gain: 0.052,
            pan: (pos % 3 - 1) * 0.24,
            session: session
          });
          playTone({
            dest: dest,
            time: t + rubato,
            wave: 'triangle',
            freq: arpNote * 2,
            duration: stepDur * 0.65,
            attack: 0.005,
            filterFreq: 2100,
            gain: 0.014,
            pan: (pos % 3 - 1) * 0.24,
            session: session
          });
        }
      }
    },

    // 3. Chapter 1 (Lab / Lab01): lofi-tech noturno no Lab 01
    chapter1: {
      bpm: 78,
      stepsPerBeat: 2,
      totalSteps: 32,
      filterCutoff: 1950,
      step: function (step, t, stepDur, dest, session) {
        var bar = Math.floor(step / 8);
        var pos = step % 8;
        var swing = (pos % 2 === 1) ? stepDur * 0.14 : 0;
        var st = t + swing;

        var chords = [
          [NOTE.A3, NOTE.C4, NOTE.E4, NOTE.G4],
          [NOTE.F3, NOTE.A3, NOTE.C4, NOTE.E4],
          [NOTE.D3, NOTE.F3, NOTE.A3, NOTE.C4],
          [NOTE.E3, NOTE.Gs3, NOTE.B3, NOTE.D4]
        ];
        var bassLines = [
          [NOTE.A2, 0, 0, NOTE.A2, 0, NOTE.C3, 0, 0],
          [NOTE.F2, 0, 0, NOTE.F2, 0, NOTE.A2, 0, 0],
          [NOTE.D2, 0, 0, NOTE.D2, 0, NOTE.F2, 0, 0],
          [NOTE.E2, 0, 0, NOTE.G2, 0, NOTE.E2, 0, 0]
        ];
        var melody = [
          [NOTE.E5, 0, NOTE.C5, 0, NOTE.B4, 0, NOTE.A4, 0],
          [0, 0, NOTE.A4, NOTE.C5, NOTE.E5, 0, NOTE.C5, 0],
          [NOTE.F5, 0, NOTE.D5, 0, NOTE.C5, 0, NOTE.A4, 0],
          [NOTE.B4, 0, NOTE.Gs4, 0, NOTE.E4, 0, 0, 0]
        ];

        if (pos === 0 || pos === 5) {
          playKick(dest, t, 0.18, 108, session);
        }
        if (pos === 2 || pos === 6) {
          playSoftSnare(dest, t, 0.042, session);
        }
        if (pos % 2 === 1) {
          playHat(dest, st, 0.018, 0.028, session, 0.12);
        }

        if (pos === 0) {
          var ch = chords[bar];
          for (var i = 0; i < ch.length; i++) {
            playTone({
              dest: dest,
              time: t,
              wave: 'triangle',
              freq: ch[i],
              duration: stepDur * 7.2,
              attack: 0.04,
              hold: stepDur * 3.5,
              sustainLevel: 0.5,
              filterFreq: 1100,
              gain: 0.036,
              pan: (i - 1.5) * 0.12,
              session: session
            });
          }
        }

        var bNote = bassLines[bar][pos];
        if (bNote) {
          playTone({
            dest: dest,
            time: st,
            wave: 'sine',
            freq: bNote,
            duration: stepDur * 2.1,
            attack: 0.015,
            gain: 0.13,
            session: session
          });
        }

        var mNote = melody[bar][pos];
        if (mNote) {
          playTone({
            dest: dest,
            time: st,
            wave: 'sine',
            freq: mNote,
            detune: (step % 3 - 1) * 3,
            duration: stepDur * 1.9,
            attack: 0.012,
            gain: 0.058,
            pan: 0.15,
            session: session
          });
        }
      }
    },

    // 4. Chapter 2 (Server): synth lógico crescente na sala de servidores
    chapter2: {
      bpm: 108,
      stepsPerBeat: 2,
      totalSteps: 32,
      filterCutoff: 3600,
      step: function (step, t, stepDur, dest, session) {
        var bar = Math.floor(step / 8);
        var pos = step % 8;

        var bassRoots = [NOTE.A2, NOTE.C3, NOTE.G2, NOTE.F2];
        var arps = [
          [NOTE.A3, NOTE.C4, NOTE.E4, NOTE.A4, NOTE.C5, NOTE.A4, NOTE.E4, NOTE.C4],
          [NOTE.C4, NOTE.E4, NOTE.G4, NOTE.C5, NOTE.E5, NOTE.C5, NOTE.G4, NOTE.E4],
          [NOTE.G3, NOTE.B3, NOTE.D4, NOTE.G4, NOTE.B4, NOTE.G4, NOTE.D4, NOTE.B3],
          [NOTE.F3, NOTE.A3, NOTE.C4, NOTE.F4, NOTE.A4, NOTE.G4, NOTE.E4, NOTE.C4]
        ];
        var lead = [
          [0, 0, NOTE.E5, 0, 0, 0, NOTE.D5, 0],
          [NOTE.C5, 0, 0, 0, NOTE.G5, 0, NOTE.E5, 0],
          [0, 0, NOTE.D5, 0, 0, 0, NOTE.B4, 0],
          [NOTE.C5, 0, 0, NOTE.D5, NOTE.E5, 0, 0, 0]
        ];

        if (pos === 0 || pos === 4) {
          playKick(dest, t, 0.16, 126, session);
        }
        playHat(dest, t, pos % 2 === 1 ? 0.022 : 0.011, 0.024, session);

        var root = bassRoots[bar];
        var bFreq = (pos % 2 === 1) ? root * 2 : root;
        playTone({
          dest: dest,
          time: t,
          wave: 'sawtooth',
          freq: bFreq,
          duration: stepDur * 0.85,
          attack: 0.006,
          filterFreq: 760,
          gain: pos % 2 === 0 ? 0.072 : 0.052,
          session: session
        });

        var aFreq = arps[bar][pos];
        playTone({
          dest: dest,
          time: t,
          wave: pos % 2 === 0 ? 'triangle' : 'square',
          freq: aFreq,
          duration: stepDur * 0.92,
          attack: 0.004,
          filterFreq: 2800,
          gain: pos % 2 === 0 ? 0.055 : 0.025,
          pan: (pos % 2 === 0 ? -0.2 : 0.2),
          session: session
        });

        var lFreq = lead[bar][pos];
        if (lFreq) {
          playTone({
            dest: dest,
            time: t,
            wave: 'triangle',
            freq: lFreq,
            duration: stepDur * 2.2,
            attack: 0.01,
            filterFreq: 3800,
            gain: 0.048,
            session: session
          });
        }
      }
    },

    // 5. Mystery / Pythos: atmosfera mística de investigação noturna (Ré dórico / Frígio)
    mystery: {
      bpm: 76,
      stepsPerBeat: 2,
      totalSteps: 32,
      filterCutoff: 2200,
      step: function (step, t, stepDur, dest, session) {
        var bar = Math.floor(step / 8);
        var pos = step % 8;

        var drones = [NOTE.D2, NOTE.Eb2, NOTE.G1, NOTE.A1];
        var pads = [
          [NOTE.D3, NOTE.A3, NOTE.E4, NOTE.F4],
          [NOTE.Eb3, NOTE.Bb3, NOTE.D4, NOTE.G4],
          [NOTE.G2, NOTE.D3, NOTE.Bb3, NOTE.F4],
          [NOTE.A2, NOTE.E3, NOTE.Cs4, NOTE.G4]
        ];
        var oracleMotif = [
          [0, 0, NOTE.A4, 0, NOTE.F4, 0, NOTE.E4, 0],
          [0, 0, 0, NOTE.G4, 0, NOTE.D4, 0, 0],
          [0, NOTE.Bb4, 0, 0, NOTE.A4, 0, NOTE.F4, 0],
          [0, 0, NOTE.E4, 0, 0, NOTE.Cs4, 0, 0]
        ];

        if (pos === 0) {
          playTone({
            dest: dest,
            time: t,
            wave: 'sine',
            freq: drones[bar],
            duration: stepDur * 7.9,
            attack: 0.25,
            gain: 0.135,
            session: session
          });
          var ch = pads[bar];
          for (var i = 0; i < ch.length; i++) {
            playTone({
              dest: dest,
              time: t,
              wave: i < 2 ? 'sawtooth' : 'sine',
              freq: ch[i],
              detune: (i % 2 === 0 ? -5 : 5),
              duration: stepDur * 8.0,
              attack: 0.55,
              hold: stepDur * 3.5,
              sustainLevel: 0.7,
              filterFreq: 720,
              filterEndFreq: 1150,
              gain: 0.032,
              pan: (i - 1.5) * 0.2,
              session: session
            });
          }
        }

        if (pos === 0 || pos === 5) {
          playKick(dest, t, 0.095, 86, session);
        }

        var note = oracleMotif[bar][pos];
        if (note) {
          playMarimbaBell(dest, t, note, stepDur * 2.4, 0.044, (pos % 2 === 0 ? -0.22 : 0.22), session);
        }
      }
    },

    // 6. Enigma: Pulso Investigativo Profundo (foco para quebra-cabeças sem fadiga)
    // Tique-taque mecânico de relógio + drone grave Minor-9th + motivos esparsos de marimba/sino cristalino
    enigma: {
      bpm: 92,
      stepsPerBeat: 2,
      totalSteps: 64, // Ciclo longo de 8 compassos para concentração profunda
      filterCutoff: 2950,
      step: function (step, t, stepDur, dest, session) {
        var bar = Math.floor(step / 8); // 0..7
        var pos = step % 8;

        // Progressão hipnótica Minor-9th: Dm9 | Dm9/C | Gm9 | Asus4 | Dm9 | Bbmaj7#11 | Em7b5 | A7sus4
        var bassDrones = [NOTE.D2, NOTE.C2, NOTE.G1, NOTE.A1, NOTE.D2, NOTE.Bb1, NOTE.E2, NOTE.A1];
        var m9Voicings = [
          [NOTE.F3, NOTE.A3, NOTE.C4, NOTE.E4],  // Dm9
          [NOTE.F3, NOTE.A3, NOTE.D4, NOTE.E4],  // Dm9/C
          [NOTE.Bb2, NOTE.F3, NOTE.A3, NOTE.D4], // Gm9
          [NOTE.E3, NOTE.A3, NOTE.D4, NOTE.E4],  // Asus4
          [NOTE.F3, NOTE.A3, NOTE.C4, NOTE.E4],  // Dm9
          [NOTE.D3, NOTE.F3, NOTE.A3, NOTE.E4],  // Bbmaj7#11
          [NOTE.G3, NOTE.Bb3, NOTE.D4, NOTE.E4], // Em7b5
          [NOTE.E3, NOTE.G3, NOTE.D4, NOTE.E4]   // A7sus4
        ];

        // Motivos esparsos de marimba/sino cristalino (com amplos espaços de respiro para raciocínio)
        var motifs = [
          [0, 0, NOTE.A4, 0, NOTE.E5, 0, NOTE.F5, 0],
          [0, 0, 0, 0, NOTE.D5, 0, 0, 0],
          [0, NOTE.A4, 0, NOTE.D5, 0, 0, NOTE.C5, 0],
          [0, 0, 0, 0, 0, NOTE.E5, 0, 0],
          [0, 0, NOTE.F5, 0, NOTE.E5, 0, NOTE.A4, 0],
          [0, 0, 0, NOTE.E5, 0, NOTE.A5, 0, 0],
          [0, NOTE.D5, 0, 0, NOTE.Bb4, 0, NOTE.A4, 0],
          [0, 0, 0, 0, NOTE.E4, 0, 0, 0]
        ];

        // Tique-taque de relógio/engrenagem investigativa em colcheias precisas
        var isTick = (pos % 2 === 0);
        var tickGain = (pos === 0 || pos === 4) ? 0.022 : (isTick ? 0.015 : 0.011);
        playClockTick(dest, t, isTick, tickGain, isTick ? -0.18 : 0.18, session);

        // Pulso sub-grave suave de concentração nos tempos 1 e 3.5
        if (pos === 0 || pos === 5) {
          playKick(dest, t, pos === 0 ? 0.11 : 0.065, 84, session);
        }

        // Drone grave Minor-9th sustentado sem fadiga
        if (pos === 0) {
          var root = bassDrones[bar];
          playTone({
            dest: dest,
            time: t,
            wave: 'sine',
            freq: root,
            duration: stepDur * 7.9,
            attack: 0.12,
            gain: 0.135,
            session: session
          });
          playTone({
            dest: dest,
            time: t,
            wave: 'sawtooth',
            freq: root * 2,
            duration: stepDur * 7.6,
            attack: 0.35,
            filterFreq: 340,
            filterEndFreq: 480,
            gain: 0.036,
            session: session
          });

          var chord = m9Voicings[bar];
          for (var i = 0; i < chord.length; i++) {
            playTone({
              dest: dest,
              time: t,
              wave: 'triangle',
              freq: chord[i],
              detune: (i % 2 === 0 ? -4 : 4),
              duration: stepDur * 7.8,
              attack: 0.45,
              hold: stepDur * 4.0,
              sustainLevel: 0.68,
              filterFreq: 980,
              gain: 0.022,
              pan: (i - 1.5) * 0.15,
              session: session
            });
          }
        }

        // Marimba & sino cristalino esparso
        var mFreq = motifs[bar][pos];
        if (mFreq) {
          var pan = ((bar + pos) % 2 === 0) ? -0.26 : 0.26;
          playMarimbaBell(dest, t, mFreq, stepDur * 2.8, 0.048, pan, session);
        }
      }
    },

    // 7. Twist: Revelação Sci-Fi Arrepiante (PROTOCOLO_ESPELHO — 2030)
    // Brilho vítreo dissonante de segunda menor + batimento cardíaco sub-grave + swells reversos
    twist: {
      bpm: 66,
      stepsPerBeat: 2,
      totalSteps: 32,
      filterCutoff: 3300,
      step: function (step, t, stepDur, dest, session) {
        var bar = Math.floor(step / 8); // 0..3
        var pos = step % 8;

        // Acordes sci-fi de tensão temporal (Em(maj9)/F -> Cmaj7#11 -> Fm(maj7) -> B7(b9))
        var swellChords = [
          [NOTE.E3, NOTE.B3, NOTE.F4, NOTE.G4],
          [NOTE.C3, NOTE.G3, NOTE.B3, NOTE.Fs4],
          [NOTE.F2, NOTE.C3, NOTE.E4, NOTE.Ab4],
          [NOTE.B2, NOTE.Fs3, NOTE.C4, NOTE.Eb4]
        ];
        var subRoots = [NOTE.E1, NOTE.C1, NOTE.F1, NOTE.B1 / 2];

        // Batimento cardíaco sub-grave ("lub-dub") a cada meio compasso (pos 0 e pos 4)
        if (pos === 0 || pos === 4) {
          // Lub
          playTone({
            dest: dest,
            time: t,
            wave: 'sine',
            freq: 56,
            endFreq: 31,
            duration: 0.22,
            attack: 0.008,
            gain: pos === 0 ? 0.23 : 0.17,
            session: session
          });
          // Dub
          playTone({
            dest: dest,
            time: t + stepDur * 0.66,
            wave: 'sine',
            freq: 48,
            endFreq: 27,
            duration: 0.26,
            attack: 0.01,
            gain: pos === 0 ? 0.16 : 0.12,
            session: session
          });
        }

        // Swells de sintetizador com envelope reverso (sugando o ar antes da revelação)
        if (pos === 0) {
          var ch = swellChords[bar];
          for (var i = 0; i < ch.length; i++) {
            playTone({
              dest: dest,
              time: t + stepDur * 0.25,
              wave: i % 2 === 0 ? 'sawtooth' : 'triangle',
              freq: ch[i],
              detune: (i - 1.5) * 7,
              duration: stepDur * 7.2,
              reverseEnvelope: true,
              filterFreq: 380,
              filterEndFreq: 1950,
              gain: 0.044,
              pan: (i - 1.5) * 0.22,
              session: session
            });
          }
          // Drone abissal 2030
          playTone({
            dest: dest,
            time: t,
            wave: 'sine',
            freq: subRoots[bar],
            duration: stepDur * 7.8,
            attack: 0.4,
            gain: 0.12,
            session: session
          });
          // Sopro reverso fantasmagórico
          playNoiseBurst({
            dest: dest,
            time: t + stepDur * 3.5,
            pink: true,
            randomOffset: true,
            duration: stepDur * 4.0,
            attack: stepDur * 3.3,
            filterType: 'bandpass',
            filterFreq: 520,
            filterEndFreq: 2100,
            filterQ: 2.0,
            gain: 0.024,
            session: session
          });
        }

        // Brilho vítreo dissonante de 2ª menor (E5 + F5 / B5 + C6 batendo no estéreo)
        if ((bar === 0 && pos === 5) || (bar === 2 && pos === 5)) {
          var fLow = bar === 0 ? NOTE.E5 : NOTE.B5;
          var fHigh = bar === 0 ? NOTE.F5 : NOTE.C6;
          playTone({
            dest: dest,
            time: t,
            wave: 'sine',
            freq: fLow,
            duration: stepDur * 3.4,
            attack: 0.08,
            gain: 0.036,
            pan: -0.38,
            session: session
          });
          playTone({
            dest: dest,
            time: t + 0.09,
            wave: 'sine',
            freq: fHigh,
            detune: 6,
            duration: stepDur * 3.2,
            attack: 0.12,
            gain: 0.032,
            pan: 0.38,
            session: session
          });
          // Harmônico metálico inarmônico de espelho quebrado
          playTone({
            dest: dest,
            time: t + 0.09,
            wave: 'triangle',
            freq: fLow * 2.76,
            duration: stepDur * 1.4,
            attack: 0.03,
            filterFreq: 4800,
            gain: 0.011,
            session: session
          });
        }
      }
    },

    // 8. Tension: pulso sutil de desafio durante os minigames
    tension: {
      bpm: 124,
      stepsPerBeat: 2,
      totalSteps: 32,
      filterCutoff: 2400,
      step: function (step, t, stepDur, dest, session) {
        var bar = Math.floor(step / 8);
        var pos = step % 8;

        var ostinato = [NOTE.E2, NOTE.C2, NOTE.A1, NOTE.B1];
        var pingNotes = [NOTE.E5, NOTE.C5, NOTE.E5, NOTE.B4];

        if (pos === 0 || pos === 3 || pos === 6) {
          playKick(dest, t, pos === 0 ? 0.17 : 0.11, 112, session);
        }
        playHat(dest, t, pos % 2 === 0 ? 0.016 : 0.028, 0.018, session);

        var root = ostinato[bar];
        playTone({
          dest: dest,
          time: t,
          wave: 'sawtooth',
          freq: (pos === 7) ? root * 1.5 : root,
          duration: stepDur * 0.65,
          attack: 0.004,
          filterFreq: pos % 2 === 0 ? 640 : 480,
          gain: 0.068,
          session: session
        });

        if (pos === 0) {
          playTone({
            dest: dest,
            time: t,
            wave: 'sine',
            freq: pingNotes[bar],
            duration: stepDur * 2.4,
            attack: 0.01,
            gain: 0.028,
            session: session
          });
        }
      }
    },

    // 9. Action / Climax: propulsão cyberpunk de alta energia
    action: {
      bpm: 132,
      stepsPerBeat: 2,
      totalSteps: 32,
      filterCutoff: 3900,
      step: function (step, t, stepDur, dest, session) {
        var bar = Math.floor(step / 8);
        var pos = step % 8;

        var roots = [NOTE.D2, NOTE.Bb1, NOTE.C2, NOTE.A1];
        var arps = [
          [NOTE.D4, NOTE.F4, NOTE.A4, NOTE.D5, NOTE.F5, NOTE.D5, NOTE.A4, NOTE.F4],
          [NOTE.Bb3, NOTE.D4, NOTE.F4, NOTE.Bb4, NOTE.D5, NOTE.Bb4, NOTE.F4, NOTE.D4],
          [NOTE.C4, NOTE.E4, NOTE.G4, NOTE.C5, NOTE.E5, NOTE.C5, NOTE.G4, NOTE.E4],
          [NOTE.A3, NOTE.Cs4, NOTE.E4, NOTE.A4, NOTE.E5, NOTE.Cs5, NOTE.A4, NOTE.E4]
        ];

        if (pos === 0 || pos === 4) {
          playKick(dest, t, 0.21, 136, session);
        }
        if (pos === 2 || pos === 6) {
          playSoftSnare(dest, t, 0.065, session);
        }
        playHat(dest, t, pos % 2 === 1 ? 0.028 : 0.014, 0.022, session);

        var r = roots[bar];
        playTone({
          dest: dest,
          time: t,
          wave: 'sawtooth',
          freq: (pos % 2 === 1) ? r * 2 : r,
          duration: stepDur * 0.78,
          attack: 0.004,
          filterFreq: 980,
          gain: 0.085,
          session: session
        });

        playTone({
          dest: dest,
          time: t,
          wave: 'square',
          freq: arps[bar][pos],
          duration: stepDur * 0.72,
          attack: 0.004,
          filterFreq: 2900,
          gain: 0.042,
          pan: (pos % 2 === 0 ? -0.22 : 0.22),
          session: session
        });
      }
    },

    // 10. Calm / Hopeful: respiro luminoso e acolhedor após revelações e desafios
    calm: {
      bpm: 72,
      stepsPerBeat: 2,
      totalSteps: 32,
      filterCutoff: 2400,
      step: function (step, t, stepDur, dest, session) {
        var bar = Math.floor(step / 8);
        var pos = step % 8;

        var chords = [
          [NOTE.F3, NOTE.A3, NOTE.C4, NOTE.E4, NOTE.G4], // Fmaj9
          [NOTE.C3, NOTE.G3, NOTE.B3, NOTE.E4, NOTE.G4], // Cmaj7
          [NOTE.D3, NOTE.F3, NOTE.A3, NOTE.C4, NOTE.E4], // Dm9
          [NOTE.Bb2, NOTE.F3, NOTE.A3, NOTE.D4, NOTE.F4] // Bbmaj7
        ];
        var basses = [NOTE.F2, NOTE.C2, NOTE.D2, NOTE.Bb1];
        var bells = [
          [NOTE.A4, 0, NOTE.C5, 0, NOTE.G5, 0, NOTE.E5, 0],
          [NOTE.G4, 0, NOTE.C5, 0, NOTE.E5, 0, 0, 0],
          [NOTE.A4, 0, NOTE.D5, 0, NOTE.F5, 0, NOTE.E5, 0],
          [NOTE.D5, 0, NOTE.C5, 0, NOTE.A4, 0, 0, 0]
        ];

        if (pos === 0) {
          var ch = chords[bar];
          for (var i = 0; i < ch.length; i++) {
            playTone({
              dest: dest,
              time: t,
              wave: i % 2 === 0 ? 'triangle' : 'sine',
              freq: ch[i],
              detune: (i - 2) * 3,
              duration: stepDur * 8.0,
              attack: 0.45,
              hold: stepDur * 4.2,
              sustainLevel: 0.76,
              filterFreq: 1350,
              gain: 0.036,
              pan: (i - 2) * 0.14,
              session: session
            });
          }
          playTone({
            dest: dest,
            time: t,
            wave: 'sine',
            freq: basses[bar],
            duration: stepDur * 7.6,
            attack: 0.14,
            gain: 0.115,
            session: session
          });
        }

        var b = bells[bar][pos];
        if (b) {
          playTone({
            dest: dest,
            time: t,
            wave: 'sine',
            freq: b,
            duration: stepDur * 2.6,
            attack: 0.015,
            gain: 0.045,
            pan: (pos % 4 === 0 ? -0.2 : 0.2),
            session: session
          });
        }
      }
    },

    // 11. Epic: tema grandioso de horizonte synthwave para desfechos de capítulo
    epic: {
      bpm: 98,
      stepsPerBeat: 2,
      totalSteps: 32,
      filterCutoff: 3400,
      step: function (step, t, stepDur, dest, session) {
        var bar = Math.floor(step / 8);
        var pos = step % 8;

        var chords = [
          [NOTE.D3, NOTE.F3, NOTE.A3, NOTE.D4],
          [NOTE.Bb2, NOTE.D3, NOTE.F3, NOTE.A3],
          [NOTE.F3, NOTE.A3, NOTE.C4, NOTE.F4],
          [NOTE.C3, NOTE.E3, NOTE.G3, NOTE.C4]
        ];
        var basses = [NOTE.D2, NOTE.Bb1, NOTE.F2, NOTE.C2];
        var anthem = [
          [NOTE.A4, 0, NOTE.D5, 0, NOTE.E5, 0, NOTE.F5, 0],
          [NOTE.F5, 0, NOTE.E5, 0, NOTE.D5, 0, NOTE.A4, 0],
          [NOTE.C5, 0, NOTE.F5, 0, NOTE.G5, 0, NOTE.A5, 0],
          [NOTE.G5, 0, NOTE.E5, 0, NOTE.C5, 0, NOTE.E5, 0]
        ];

        if (pos === 0 || pos === 5) {
          playKick(dest, t, 0.19, 122, session);
        }
        if (pos === 4) {
          playSoftSnare(dest, t, 0.058, session);
        }

        if (pos === 0) {
          var ch = chords[bar];
          for (var i = 0; i < ch.length; i++) {
            playTone({
              dest: dest,
              time: t,
              wave: 'sawtooth',
              freq: ch[i],
              detune: (i - 1.5) * 6,
              duration: stepDur * 7.8,
              attack: 0.18,
              hold: stepDur * 4.2,
              sustainLevel: 0.75,
              filterFreq: 1650,
              gain: 0.044,
              pan: (i - 1.5) * 0.18,
              session: session
            });
          }
        }

        playTone({
          dest: dest,
          time: t,
          wave: 'sawtooth',
          freq: basses[bar],
          duration: stepDur * 0.85,
          attack: 0.008,
          filterFreq: 620,
          gain: pos % 2 === 0 ? 0.08 : 0.05,
          session: session
        });

        var leadNote = anthem[bar][pos];
        if (leadNote) {
          playTone({
            dest: dest,
            time: t,
            wave: 'triangle',
            freq: leadNote,
            duration: stepDur * 2.1,
            attack: 0.012,
            filterFreq: 3400,
            gain: 0.062,
            session: session
          });
        }
      }
    }
  };

  // Aliases semânticos 100% retrocompatíveis (apontam para os arranjos correspondentes)
  TRACKS.hub = TRACKS.title;
  TRACKS.lab = TRACKS.chapter1;
  TRACKS.lab01 = TRACKS.chapter1;
  TRACKS.server = TRACKS.chapter2;
  TRACKS.pythos = TRACKS.mystery;
  TRACKS.hopeful = TRACKS.calm;
  TRACKS.climax = TRACKS.action;
  TRACKS.chapter0 = TRACKS.tutorial;
  TRACKS.noir = TRACKS.tutorial;
  TRACKS.rain = TRACKS.tutorial;
  TRACKS.puzzle = TRACKS.enigma;
  TRACKS.cipher = TRACKS.enigma;
  TRACKS.chapter3 = TRACKS.twist;
  TRACKS.espelho = TRACKS.twist;

  function clearScheduler() {
    if (schedulerTimer !== null) {
      global.clearInterval(schedulerTimer);
      schedulerTimer = null;
    }
  }

  function clearVictoryReturn() {
    if (victoryReturnTimer !== null) {
      global.clearTimeout(victoryReturnTimer);
      victoryReturnTimer = null;
    }
  }

  function beginLoop(trackName) {
    var def = TRACKS[trackName];
    if (!def || !ctx || !musicEnabled) return;

    clearScheduler();
    var hadPreviousSession = !!activeSession;
    fadeOutActiveMusic(CROSSFADE_SECONDS);

    var session = createSession(def.filterCutoff || 3000, hadPreviousSession ? CROSSFADE_SECONDS : 0.25);
    if (!session) return;
    activeSession = session;

    var stepDur = 60 / (def.bpm * def.stepsPerBeat);
    stepIndex = 0;
    nextStepTime = ctx.currentTime + 0.04;

    function tick() {
      if (!ctx || ctx.state !== 'running' || !musicEnabled || activeSession !== session || session.disposed) {
        return;
      }
      var lookahead = 0.18;
      while (nextStepTime < ctx.currentTime + lookahead) {
        def.step(stepIndex, nextStepTime, stepDur, session.bus, session);
        stepIndex = (stepIndex + 1) % def.totalSteps;
        nextStepTime += stepDur;
      }
    }

    tick();
    schedulerTimer = unrefTimer(global.setInterval(tick, 45));
  }

  function playVictoryFanfare() {
    if (!ctx || !musicEnabled) return;

    clearScheduler();
    clearVictoryReturn();
    fadeOutActiveMusic(0.22);

    var session = createSession(4800, 0.02);
    if (!session) return;
    activeSession = session;

    var now = ctx.currentTime + 0.04;
    var fanfare = [
      { t: 0.00, f: NOTE.D4, d: 0.14, g: 0.11, w: 'triangle' },
      { t: 0.13, f: NOTE.D4, d: 0.14, g: 0.11, w: 'triangle' },
      { t: 0.26, f: NOTE.D4, d: 0.14, g: 0.11, w: 'triangle' },
      { t: 0.40, f: NOTE.Fs4, d: 0.36, g: 0.13, w: 'sawtooth', ff: 2200 },
      { t: 0.72, f: NOTE.A4, d: 0.24, g: 0.12, w: 'triangle' },
      { t: 0.96, f: NOTE.B4, d: 0.24, g: 0.12, w: 'triangle' },
      { t: 1.22, f: NOTE.D5, d: 1.35, g: 0.14, w: 'sawtooth', ff: 2600 }
    ];

    for (var i = 0; i < fanfare.length; i++) {
      var n = fanfare[i];
      playTone({
        dest: session.bus,
        time: now + n.t,
        wave: n.w,
        freq: n.f,
        duration: n.d,
        attack: 0.012,
        filterFreq: n.ff || 3000,
        gain: n.g,
        session: session
      });
    }

    var chord = [NOTE.D3, NOTE.Fs3, NOTE.A3, NOTE.D4, NOTE.Fs4];
    for (var c = 0; c < chord.length; c++) {
      playTone({
        dest: session.bus,
        time: now + 1.22,
        wave: c < 2 ? 'triangle' : 'sine',
        freq: chord[c],
        detune: (c - 2) * 3,
        duration: 2.2,
        attack: 0.06,
        hold: 0.9,
        sustainLevel: 0.7,
        gain: 0.065,
        pan: (c - 2) * 0.15,
        session: session
      });
    }

    var sparkle = [NOTE.D5, NOTE.Fs5, NOTE.A5, NOTE.D6, NOTE.Fs6];
    for (var s = 0; s < sparkle.length; s++) {
      playTone({
        dest: session.bus,
        time: now + 1.45 + s * 0.11,
        wave: 'sine',
        freq: sparkle[s],
        duration: 0.85,
        attack: 0.01,
        gain: 0.055,
        pan: (s - 2) * 0.2,
        session: session
      });
    }

    victoryReturnTimer = unrefTimer(global.setTimeout(function () {
      victoryReturnTimer = null;
      if (currentTrack === 'victory' && musicEnabled) {
        var next = TRACKS[ambientFallbackTrack] ? ambientFallbackTrack : 'title';
        currentTrack = next;
        if (canPlayNow()) {
          beginLoop(next);
        }
      }
    }, 3900));
  }

  function startMusic(trackName) {
    try {
      var target = String(trackName || 'title').toLowerCase().trim();
      if (target === 'ambient') target = 'title';
      if (target !== 'victory' && !TRACKS[target]) target = 'title';

      if (target !== 'victory' && target !== 'tension') {
        ambientFallbackTrack = target;
      }

      // Se já está tocando o mesmo arranjo (mesma trilha ou alias equivalente), mantém o groove contínuo
      if (
        target !== 'victory' &&
        schedulerTimer !== null &&
        currentTrack &&
        TRACKS[currentTrack] &&
        TRACKS[currentTrack] === TRACKS[target]
      ) {
        currentTrack = target;
        return;
      }

      currentTrack = target;
      clearVictoryReturn();

      var audioCtx = ensureContext();
      if (!audioCtx || !musicEnabled) return;

      if (audioCtx.state === 'suspended') {
        var p = audioCtx.resume();
        if (p && typeof p.then === 'function') {
          p.then(function () {
            if (currentTrack !== target || !musicEnabled) return;
            if (target === 'victory') {
              playVictoryFanfare();
            } else {
              beginLoop(target);
            }
          }).catch(function () {});
        }
        return;
      }

      if (target === 'victory') {
        playVictoryFanfare();
      } else {
        beginLoop(target);
      }
    } catch (_) {
      // Sem exceções
    }
  }

  function stopMusic() {
    try {
      clearScheduler();
      clearVictoryReturn();
      currentTrack = null;
      fadeOutActiveMusic(0.28);
    } catch (_) {
      // Sem exceções
    }
  }

  // =========================================================================
  // SUÍTE COMPLETA DE VOZES & EFEITOS SONOROS TÁTICOS / INVESTIGATIVOS
  // =========================================================================

  function resolveVoiceProfile(charKey) {
    var key = String(charKey || 'pythos').toLowerCase().trim();
    if (VOICE_PROFILES[key]) return VOICE_PROFILES[key];
    if (VOICE_ALIASES[key]) return VOICE_PROFILES[VOICE_ALIASES[key]];
    return VOICE_PROFILES.pythos;
  }

  function playVoice(charKey) {
    try {
      if (!sfxEnabled) return;
      var audioCtx = ensureContext();
      if (!audioCtx || audioCtx.state !== 'running') return;

      var nowMs = Date.now();
      if (nowMs - lastVoiceTime < VOICE_THROTTLE_MS) return;
      lastVoiceTime = nowMs;

      var t = audioCtx.currentTime;
      if (voiceBus) {
        try {
          var cur = Math.max(0.0001, isFinite(voiceBus.gain.value) ? voiceBus.gain.value : 1.0);
          voiceBus.gain.cancelScheduledValues(t);
          if (cur < 0.98) {
            voiceBus.gain.setValueAtTime(cur, t);
            voiceBus.gain.linearRampToValueAtTime(1.0, t + 0.005);
          } else {
            voiceBus.gain.setValueAtTime(1.0, t);
          }
        } catch (_) {}
      }

      var outDest = voiceBus || sfxBus;
      var profile = resolveVoiceProfile(charKey);
      var rand = 1 + (Math.random() * 2 - 1) * (profile.jitter || 0.04);
      var startF = profile.baseFreq * rand;
      var endF = (profile.endFreq || profile.baseFreq) * rand;

      playTone({
        dest: outDest,
        time: t,
        wave: profile.wave,
        freq: startF,
        endFreq: endF,
        duration: profile.duration,
        attack: profile.attack || 0.004,
        filterFreq: profile.filterFreq || 2200,
        gain: profile.gain || 0.12,
        voiceTrack: true
      });

      if (profile.subWave && profile.harmonicRatio) {
        playTone({
          dest: outDest,
          time: t,
          wave: profile.subWave,
          freq: startF * profile.harmonicRatio,
          endFreq: endF * profile.harmonicRatio,
          duration: profile.duration * 0.9,
          attack: profile.attack || 0.005,
          filterFreq: (profile.filterFreq || 2200) * 1.15,
          gain: profile.harmonicGain || 0.04,
          voiceTrack: true
        });
      }

      if (profile.doubleTap) {
        playTone({
          dest: outDest,
          time: t + 0.028,
          wave: profile.wave,
          freq: startF * 1.12,
          endFreq: endF * 1.06,
          duration: profile.duration * 0.72,
          attack: 0.002,
          filterFreq: profile.filterFreq || 2800,
          gain: (profile.gain || 0.09) * 0.55,
          voiceTrack: true
        });
      }
    } catch (_) {
      // Sem exceções
    }
  }

  // Silencia imediatamente qualquer envelope de voz ativo ao encerrar o typewriter
  function stopVoice() {
    try {
      lastVoiceTime = 0;
      if (!ctx || !voiceBus) {
        activeVoiceNodes = [];
        return;
      }
      if (ctx.state === 'running') {
        var now = ctx.currentTime;
        var cur = Math.max(0.0001, isFinite(voiceBus.gain.value) && voiceBus.gain.value > 0 ? voiceBus.gain.value : 1.0);
        voiceBus.gain.cancelScheduledValues(now);
        voiceBus.gain.setValueAtTime(cur, now);
        voiceBus.gain.exponentialRampToValueAtTime(0.0001, now + 0.016);
        for (var i = 0; i < activeVoiceNodes.length; i++) {
          try { activeVoiceNodes[i].stop(now + 0.022); } catch (_) {}
        }
      }
      activeVoiceNodes = [];
    } catch (_) {
      activeVoiceNodes = [];
    }
  }

  // Micro-tick high-tech ultra sutil para hover em botões (throttled a 45ms)
  function playHover() {
    try {
      if (!sfxEnabled) return;
      var nowMs = Date.now();
      if (nowMs - lastHoverTime < HOVER_THROTTLE_MS) return;
      lastHoverTime = nowMs;

      var audioCtx = ensureContext();
      if (!audioCtx || audioCtx.state !== 'running') return;
      var t = audioCtx.currentTime;

      playTone({
        dest: sfxBus,
        time: t,
        wave: 'sine',
        freq: 2420,
        endFreq: 1680,
        duration: 0.016,
        attack: 0.0018,
        gain: 0.026
      });
      playNoiseBurst({
        dest: sfxBus,
        time: t,
        duration: 0.009,
        attack: 0.001,
        filterType: 'highpass',
        filterFreq: 7200,
        gain: 0.01
      });
    } catch (_) {}
  }

  // Clique mecânico de tecla de terminal / rotor de Cifra de César / célula de matriz 3x3
  function playKeyClick() {
    try {
      if (!sfxEnabled) return;
      var audioCtx = ensureContext();
      if (!audioCtx || audioCtx.state !== 'running') return;
      var t = audioCtx.currentTime;
      var jitter = 1 + (Math.random() * 2 - 1) * 0.045;

      // Estalo preciso do atuador mecânico / dente do rotor
      playTone({
        dest: sfxBus,
        time: t,
        wave: 'triangle',
        freq: 1180 * jitter,
        endFreq: 410 * jitter,
        duration: 0.024,
        attack: 0.0015,
        filterFreq: 3400,
        gain: 0.095
      });
      // Corpo grave ("thock") da tecla/engrenagem
      playTone({
        dest: sfxBus,
        time: t + 0.003,
        wave: 'sine',
        freq: 215 * jitter,
        endFreq: 112,
        duration: 0.034,
        attack: 0.002,
        gain: 0.085
      });
      // Transiente tátil metálico
      playNoiseBurst({
        dest: sfxBus,
        time: t,
        duration: 0.013,
        attack: 0.001,
        filterType: 'bandpass',
        filterFreq: 3600 * jitter,
        filterQ: 2.1,
        gain: 0.048
      });
    } catch (_) {}
  }

  // Chime detetivesco misterioso de 3 notas (arpejo ascendente Minor-add9 em harpa/sino) para nova pista no Dossiê
  function playClue() {
    try {
      if (!sfxEnabled) return;
      var audioCtx = ensureContext();
      if (!audioCtx || audioCtx.state !== 'running') return;
      var t = audioCtx.currentTime;

      // Am(add9): A4 -> C5 -> B5 (com ressonância etérea de E5)
      var notes = [
        { f: NOTE.A4, dt: 0.00, dur: 0.62, g: 0.11, pan: -0.22 },
        { f: NOTE.C5, dt: 0.095, dur: 0.68, g: 0.115, pan: 0.0 },
        { f: NOTE.B5, dt: 0.195, dur: 0.92, g: 0.105, pan: 0.24 }
      ];

      for (var i = 0; i < notes.length; i++) {
        var n = notes[i];
        // Fundamental cristalina
        playTone({
          dest: sfxBus,
          time: t + n.dt,
          wave: 'sine',
          freq: n.f,
          duration: n.dur,
          attack: 0.006,
          gain: n.g,
          pan: n.pan
        });
        // Dedilhado de harpa suave
        playTone({
          dest: sfxBus,
          time: t + n.dt,
          wave: 'triangle',
          freq: n.f * 2,
          duration: n.dur * 0.36,
          attack: 0.003,
          filterFreq: 3600,
          filterEndFreq: 1100,
          gain: n.g * 0.28,
          pan: n.pan
        });
      }

      // Cauda harmônica misteriosa de 5ª justa (E5)
      playTone({
        dest: sfxBus,
        time: t + 0.195,
        wave: 'sine',
        freq: NOTE.E5,
        duration: 0.85,
        attack: 0.04,
        gain: 0.055
      });
    } catch (_) {}
  }

  // Fanfarra triunfante de desbloqueio criptográfico (pinos de cofre destravando + acorde brass/FM)
  function playEnigmaSolved() {
    try {
      if (!sfxEnabled) return;
      var audioCtx = ensureContext();
      if (!audioCtx || audioCtx.state !== 'running') return;
      var t = audioCtx.currentTime;

      // Estágio 1: 3 pinos mecânicos da trava criptográfica encaixando em sequência rápida
      var pins = [940, 1280, 1720];
      for (var p = 0; p < pins.length; p++) {
        var pt = t + p * 0.052;
        playTone({
          dest: sfxBus,
          time: pt,
          wave: 'square',
          freq: pins[p],
          endFreq: pins[p] * 0.55,
          duration: 0.028,
          attack: 0.0015,
          filterFreq: 3200,
          gain: 0.068
        });
        playNoiseBurst({
          dest: sfxBus,
          time: pt,
          duration: 0.014,
          attack: 0.001,
          filterType: 'bandpass',
          filterFreq: 4400,
          filterQ: 2.5,
          gain: 0.04
        });
      }

      // Engate pesado do ferrolho + sopro pneumático curto
      playTone({
        dest: sfxBus,
        time: t + 0.145,
        wave: 'sine',
        freq: 155,
        endFreq: 62,
        duration: 0.14,
        attack: 0.004,
        gain: 0.14
      });

      // Estágio 2: Resolução harmônica luminosa (Dadd9 / Dmaj9 em metais analógicos + sino FM)
      var brassChord = [NOTE.D3, NOTE.A3, NOTE.D4, NOTE.Fs4, NOTE.A4, NOTE.E5];
      for (var i = 0; i < brassChord.length; i++) {
        playTone({
          dest: sfxBus,
          time: t + 0.18 + i * 0.018,
          wave: i < 4 ? 'sawtooth' : 'triangle',
          freq: brassChord[i],
          detune: (i - 2.5) * 4.5,
          duration: 1.15,
          attack: 0.035,
          hold: 0.35,
          sustainLevel: 0.72,
          filterFreq: 750,
          filterEndFreq: 2650,
          gain: 0.068,
          pan: (i - 2.5) * 0.14
        });
      }

      // Cintilação FM cristalina de desbloqueio
      var chimes = [NOTE.A5, NOTE.D6, NOTE.Fs6];
      for (var c = 0; c < chimes.length; c++) {
        playTone({
          dest: sfxBus,
          time: t + 0.24 + c * 0.07,
          wave: 'sine',
          freq: chimes[c],
          duration: 0.72,
          attack: 0.006,
          gain: 0.065,
          pan: (c - 1) * 0.25
        });
      }
    } catch (_) {}
  }

  // Rajada cyberpunk curta de corrupção de dados para cenas com glitch: true
  function playGlitch() {
    try {
      if (!sfxEnabled) return;
      var audioCtx = ensureContext();
      if (!audioCtx || audioCtx.state !== 'running') return;
      var t = audioCtx.currentTime;

      var steps = [1480, 290, 2740, 175, 1980, 460];
      for (var i = 0; i < steps.length; i++) {
        var st = t + i * 0.028;
        playTone({
          dest: sfxBus,
          time: st,
          wave: i % 2 === 0 ? 'square' : 'sawtooth',
          freq: steps[i],
          endFreq: steps[(i + 2) % steps.length],
          duration: 0.025,
          attack: 0.0015,
          filterType: 'bandpass',
          filterFreq: 1800 + (i % 3) * 1100,
          filterQ: 2.4,
          gain: 0.075,
          pan: (i % 2 === 0 ? -0.35 : 0.35)
        });
      }

      // Estática digital fragmentada em 2 cortes
      playNoiseBurst({
        dest: sfxBus,
        time: t,
        duration: 0.055,
        attack: 0.002,
        filterType: 'bandpass',
        filterFreq: 3200,
        filterEndFreq: 950,
        filterQ: 3.2,
        gain: 0.075,
        pan: -0.25
      });
      playNoiseBurst({
        dest: sfxBus,
        time: t + 0.095,
        duration: 0.07,
        attack: 0.002,
        filterType: 'bandpass',
        filterFreq: 5400,
        filterEndFreq: 1600,
        filterQ: 2.8,
        gain: 0.068,
        pan: 0.25
      });

      // Sub-drop curto de falha de fita/sinal
      playTone({
        dest: sfxBus,
        time: t + 0.02,
        wave: 'sine',
        freq: 108,
        endFreq: 38,
        duration: 0.09,
        attack: 0.003,
        gain: 0.11
      });
    } catch (_) {}
  }

  function playClick() {
    try {
      if (!sfxEnabled) return;
      var audioCtx = ensureContext();
      if (!audioCtx || audioCtx.state !== 'running') return;
      var t = audioCtx.currentTime;
      playTone({
        dest: sfxBus,
        time: t,
        wave: 'triangle',
        freq: 620,
        endFreq: 260,
        duration: 0.045,
        attack: 0.002,
        filterFreq: 2600,
        gain: 0.14
      });
      playNoiseBurst({
        dest: sfxBus,
        time: t,
        duration: 0.018,
        filterType: 'highpass',
        filterFreq: 4200,
        gain: 0.035
      });
    } catch (_) {}
  }

  function playChoice() {
    try {
      if (!sfxEnabled) return;
      var audioCtx = ensureContext();
      if (!audioCtx || audioCtx.state !== 'running') return;
      var t = audioCtx.currentTime;
      playTone({
        dest: sfxBus,
        time: t,
        wave: 'triangle',
        freq: NOTE.E4,
        duration: 0.08,
        attack: 0.005,
        gain: 0.13
      });
      playTone({
        dest: sfxBus,
        time: t + 0.055,
        wave: 'sine',
        freq: NOTE.B4,
        duration: 0.12,
        attack: 0.005,
        gain: 0.12
      });
    } catch (_) {}
  }

  function playSuccess() {
    try {
      if (!sfxEnabled) return;
      var audioCtx = ensureContext();
      if (!audioCtx || audioCtx.state !== 'running') return;
      var t = audioCtx.currentTime;
      var notes = [NOTE.C5, NOTE.E5, NOTE.G5];
      for (var i = 0; i < notes.length; i++) {
        playTone({
          dest: sfxBus,
          time: t + i * 0.075,
          wave: 'triangle',
          freq: notes[i],
          duration: 0.24,
          attack: 0.006,
          gain: 0.14
        });
      }
      playTone({
        dest: sfxBus,
        time: t + 0.16,
        wave: 'sine',
        freq: NOTE.C6,
        duration: 0.35,
        attack: 0.01,
        gain: 0.09
      });
    } catch (_) {}
  }

  function playError() {
    try {
      if (!sfxEnabled) return;
      var audioCtx = ensureContext();
      if (!audioCtx || audioCtx.state !== 'running') return;
      var t = audioCtx.currentTime;
      playTone({
        dest: sfxBus,
        time: t,
        wave: 'sawtooth',
        freq: 190,
        endFreq: 138,
        duration: 0.14,
        attack: 0.005,
        filterFreq: 680,
        gain: 0.13
      });
      playTone({
        dest: sfxBus,
        time: t + 0.11,
        wave: 'square',
        freq: 145,
        endFreq: 108,
        duration: 0.18,
        attack: 0.005,
        filterFreq: 520,
        gain: 0.1
      });
    } catch (_) {}
  }

  function playArtifact() {
    try {
      if (!sfxEnabled) return;
      var audioCtx = ensureContext();
      if (!audioCtx || audioCtx.state !== 'running') return;
      var t = audioCtx.currentTime;
      var arp = [NOTE.D5, NOTE.Fs5, NOTE.A5, NOTE.D6, NOTE.Fs6, NOTE.A6];
      for (var i = 0; i < arp.length; i++) {
        playTone({
          dest: sfxBus,
          time: t + i * 0.068,
          wave: i % 2 === 0 ? 'triangle' : 'sine',
          freq: arp[i],
          duration: 0.55 + i * 0.08,
          attack: 0.008,
          gain: 0.12 - i * 0.01
        });
      }
      playTone({
        dest: sfxBus,
        time: t + 0.08,
        wave: 'sine',
        freq: NOTE.D4,
        duration: 1.05,
        attack: 0.08,
        gain: 0.09
      });
      playTone({
        dest: sfxBus,
        time: t + 0.14,
        wave: 'sine',
        freq: NOTE.A4,
        duration: 0.95,
        attack: 0.08,
        gain: 0.075
      });
    } catch (_) {}
  }

  function playAchievement() {
    try {
      if (!sfxEnabled) return;
      var audioCtx = ensureContext();
      if (!audioCtx || audioCtx.state !== 'running') return;
      var t = audioCtx.currentTime;
      var seq = [
        { f: NOTE.G4, dt: 0.00, d: 0.12 },
        { f: NOTE.B4, dt: 0.08, d: 0.12 },
        { f: NOTE.D5, dt: 0.16, d: 0.15 },
        { f: NOTE.G5, dt: 0.25, d: 0.42 }
      ];
      for (var i = 0; i < seq.length; i++) {
        playTone({
          dest: sfxBus,
          time: t + seq[i].dt,
          wave: 'square',
          freq: seq[i].f,
          duration: seq[i].d,
          attack: 0.005,
          filterFreq: 2600,
          gain: 0.075
        });
        playTone({
          dest: sfxBus,
          time: t + seq[i].dt,
          wave: 'triangle',
          freq: seq[i].f,
          duration: seq[i].d * 1.1,
          attack: 0.006,
          gain: 0.085
        });
      }
      playTone({
        dest: sfxBus,
        time: t + 0.34,
        wave: 'sine',
        freq: NOTE.D6,
        duration: 0.48,
        attack: 0.01,
        gain: 0.07
      });
    } catch (_) {}
  }

  function playChapterComplete() {
    try {
      if (!sfxEnabled) return;
      var audioCtx = ensureContext();
      if (!audioCtx || audioCtx.state !== 'running') return;
      var t = audioCtx.currentTime;
      var notes = [NOTE.D4, NOTE.A4, NOTE.D5, NOTE.Fs5, NOTE.A5, NOTE.D6];
      for (var i = 0; i < notes.length; i++) {
        playTone({
          dest: sfxBus,
          time: t + i * 0.1,
          wave: i < 2 ? 'triangle' : 'sine',
          freq: notes[i],
          duration: 0.85,
          attack: 0.015,
          gain: 0.12
        });
      }
      var chord = [NOTE.D3, NOTE.Fs3, NOTE.A3, NOTE.D4];
      for (var c = 0; c < chord.length; c++) {
        playTone({
          dest: sfxBus,
          time: t + 0.48,
          wave: 'triangle',
          freq: chord[c],
          duration: 1.5,
          attack: 0.08,
          gain: 0.065
        });
      }
    } catch (_) {}
  }

  function playDoorOpen() {
    try {
      if (!sfxEnabled) return;
      var audioCtx = ensureContext();
      if (!audioCtx || audioCtx.state !== 'running') return;
      var t = audioCtx.currentTime;

      playTone({
        dest: sfxBus,
        time: t,
        wave: 'square',
        freq: 880,
        endFreq: 420,
        duration: 0.055,
        attack: 0.002,
        filterFreq: 2000,
        gain: 0.07
      });
      playTone({
        dest: sfxBus,
        time: t + 0.04,
        wave: 'sawtooth',
        freq: 105,
        endFreq: 185,
        duration: 0.46,
        attack: 0.06,
        filterFreq: 380,
        filterEndFreq: 950,
        gain: 0.095
      });
      playNoiseBurst({
        dest: sfxBus,
        time: t + 0.05,
        duration: 0.48,
        attack: 0.08,
        filterType: 'bandpass',
        filterFreq: 720,
        filterEndFreq: 1950,
        filterQ: 1.2,
        gain: 0.06
      });
    } catch (_) {}
  }

  function playReveal() {
    try {
      if (!sfxEnabled) return;
      var audioCtx = ensureContext();
      if (!audioCtx || audioCtx.state !== 'running') return;
      var t = audioCtx.currentTime;
      var notes = [NOTE.E4, NOTE.B4, NOTE.E5, NOTE.Gs5, NOTE.B5];
      for (var i = 0; i < notes.length; i++) {
        playTone({
          dest: sfxBus,
          time: t + i * 0.065,
          wave: i % 2 === 0 ? 'sine' : 'triangle',
          freq: notes[i],
          duration: 0.65 - i * 0.04,
          attack: 0.015,
          gain: 0.11 - i * 0.012
        });
      }
      playNoiseBurst({
        dest: sfxBus,
        time: t + 0.02,
        duration: 0.35,
        attack: 0.05,
        filterType: 'highpass',
        filterFreq: 1800,
        filterEndFreq: 3400,
        gain: 0.04
      });
    } catch (_) {}
  }

  var SFX_DISPATCH = {
    artifact: playArtifact,
    door: playDoorOpen,
    door_open: playDoorOpen,
    reveal: playReveal,
    clue: playClue,
    glitch: playGlitch,
    enigma: playEnigmaSolved,
    enigma_solved: playEnigmaSolved,
    click: playClick,
    choice: playChoice,
    success: playSuccess,
    error: playError,
    achievement: playAchievement,
    chapter_complete: playChapterComplete
  };

  function playSfx(name) {
    if (!sfxEnabled || !name) return;
    var fn = SFX_DISPATCH[String(name).trim().toLowerCase()];
    if (typeof fn === 'function') fn();
  }

  // =========================================================================
  // CONTROLES PERSISTENTES
  // =========================================================================

  function setMusicEnabled(enabled) {
    musicEnabled = !!enabled;
    writeStorage(STORAGE_KEYS.music, musicEnabled ? '1' : '0');
    try {
      if (ctx && musicBus) {
        musicBus.gain.setTargetAtTime(musicEnabled ? 0.58 : 0.0001, ctx.currentTime, 0.06);
      }
      if (!musicEnabled) {
        clearScheduler();
        clearVictoryReturn();
        fadeOutActiveMusic(0.18);
      } else if (currentTrack) {
        unlock();
        if (canPlayNow()) {
          if (currentTrack === 'victory') {
            playVictoryFanfare();
          } else {
            beginLoop(currentTrack);
          }
        }
      }
    } catch (_) {}
  }

  function setSfxEnabled(enabled) {
    sfxEnabled = !!enabled;
    writeStorage(STORAGE_KEYS.sfx, sfxEnabled ? '1' : '0');
    try {
      if (!sfxEnabled) {
        stopVoice();
      }
      if (ctx && sfxBus) {
        sfxBus.gain.setTargetAtTime(sfxEnabled ? 0.92 : 0.0001, ctx.currentTime, 0.04);
      }
    } catch (_) {}
  }

  function setVolume(nextVol) {
    var parsed = parseFloat(nextVol);
    if (!isFinite(parsed)) return;
    volume = Math.max(0, Math.min(1, parsed));
    writeStorage(STORAGE_KEYS.volume, volume.toFixed(2));
    try {
      if (ctx && masterGain) {
        masterGain.gain.setTargetAtTime(volume, ctx.currentTime, 0.04);
      }
    } catch (_) {}
  }

  function isMusicEnabled() {
    return musicEnabled;
  }

  function isSfxEnabled() {
    return sfxEnabled;
  }

  function getVolume() {
    return volume;
  }

  function getCurrentTrack() {
    return currentTrack;
  }

  // Desbloqueio automático silencioso na primeira interação do usuário
  if (typeof global.addEventListener === 'function') {
    var onFirstGesture = function () {
      unlock();
      global.removeEventListener('pointerdown', onFirstGesture, true);
      global.removeEventListener('keydown', onFirstGesture, true);
    };
    try {
      global.addEventListener('pointerdown', onFirstGesture, { once: true, capture: true, passive: true });
      global.addEventListener('keydown', onFirstGesture, { once: true, capture: true, passive: true });
    } catch (_) {}
  }

  global.StoryAudio = {
    // Trilhas
    startMusic: startMusic,
    stopMusic: stopMusic,
    getCurrentTrack: getCurrentTrack,
    // Voz & SFX
    playVoice: playVoice,
    stopVoice: stopVoice,
    playHover: playHover,
    playKeyClick: playKeyClick,
    playClue: playClue,
    playEnigmaSolved: playEnigmaSolved,
    playGlitch: playGlitch,
    playClick: playClick,
    playChoice: playChoice,
    playSuccess: playSuccess,
    playError: playError,
    playArtifact: playArtifact,
    playAchievement: playAchievement,
    playChapterComplete: playChapterComplete,
    playDoorOpen: playDoorOpen,
    playReveal: playReveal,
    playSfx: playSfx,
    // Controles persistentes
    setMusicEnabled: setMusicEnabled,
    setSfxEnabled: setSfxEnabled,
    setVolume: setVolume,
    isMusicEnabled: isMusicEnabled,
    isSfxEnabled: isSfxEnabled,
    getVolume: getVolume,
    unlock: unlock
  };
})(typeof window !== 'undefined' ? window : globalThis);
