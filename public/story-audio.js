/**
 * Crônicas do IFJC: O Despertar do Código
 * Motor de Áudio Procedural (Web Audio API) — Zero dependências externas.
 * Expõe window.StoryAudio com trilhas chiptune/synthwave em loop,
 * SFX táteis, blips de voz únicos para os 13 avatares e persistência local.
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

  // Frequências musicais (Hz)
  var NOTE = {
    C2: 65.41, D2: 73.42, E2: 82.41, F2: 87.31, G2: 98.00, A2: 110.00, Bb2: 116.54, B2: 123.47,
    C3: 130.81, D3: 146.83, Eb3: 155.56, E3: 164.81, F3: 174.61, Fs3: 185.00, G3: 196.00, Gs3: 207.65, A3: 220.00, Bb3: 233.08, B3: 246.94,
    C4: 261.63, Cs4: 277.18, D4: 293.66, Eb4: 311.13, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.00, Gs4: 415.30, A4: 440.00, Bb4: 466.16, B4: 493.88,
    C5: 523.25, Cs5: 554.37, D5: 587.33, Eb5: 622.25, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, Gs5: 830.61, A5: 880.00, Bb5: 932.33, B5: 987.77,
    C6: 1046.50, D6: 1174.66, E6: 1318.51, Fs6: 1479.98, G6: 1567.98, A6: 1760.00
  };

  // Perfis vocais únicos para cada um dos 13 avatares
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
    }
  };

  // Aliases curtos (compatíveis com os ids em characters.js)
  var VOICE_ALIASES = {
    criativo: 'criativo_madrugada',
    resolvedor: 'resolvedor_bo',
    curioso: 'curioso_sem_freio',
    analitica: 'mente_analitica',
    cafe: 'cafe_e_foco',
    guardiao: 'guardiao_empatico',
    livre: 'espirito_livre',
    narrador: 'pythos',
    sistema: 'mente_analitica'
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

  // Estado interno
  var ctx = null;
  var masterGain = null;
  var musicBus = null;
  var musicFilter = null;
  var sfxBus = null;
  var noiseBuffer = null;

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
  var activeNodes = [];

  function trackNode(node) {
    activeNodes.push(node);
    if (activeNodes.length > 64) {
      activeNodes.splice(0, activeNodes.length - 64);
    }
    return node;
  }

  function stopTrackedNodes(fadeSeconds) {
    if (!ctx) {
      activeNodes = [];
      return;
    }
    var now = ctx.currentTime;
    var fade = typeof fadeSeconds === 'number' ? fadeSeconds : 0.12;
    for (var i = 0; i < activeNodes.length; i++) {
      var node = activeNodes[i];
      try {
        if (node && node.gain && typeof node.gain.cancelScheduledValues === 'function') {
          node.gain.cancelScheduledValues(now);
          node.gain.setTargetAtTime(0.0001, now, Math.max(0.015, fade / 3));
        }
        if (node && typeof node.stop === 'function') {
          node.stop(now + fade + 0.05);
        }
      } catch (_) {
        // Nó já finalizado
      }
    }
    activeNodes = [];
  }

  function createNoiseBuffer(audioCtx) {
    try {
      var length = Math.floor(audioCtx.sampleRate * 1.0);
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
      compressor.release.value = 0.15;

      masterGain = ctx.createGain();
      masterGain.gain.value = volume;

      musicFilter = ctx.createBiquadFilter();
      musicFilter.type = 'lowpass';
      musicFilter.frequency.value = 3200;
      musicFilter.Q.value = 0.7;

      musicBus = ctx.createGain();
      musicBus.gain.value = musicEnabled ? 0.58 : 0.0001;

      sfxBus = ctx.createGain();
      sfxBus.gain.value = sfxEnabled ? 0.92 : 0.0001;

      musicBus.connect(musicFilter);
      musicFilter.connect(masterGain);
      sfxBus.connect(masterGain);
      masterGain.connect(compressor);
      compressor.connect(ctx.destination);

      noiseBuffer = createNoiseBuffer(ctx);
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

  // Síntese utilitária segura
  function playTone(opts) {
    if (!ctx || !opts || !opts.dest || !isFinite(opts.freq) || opts.freq <= 0) return;
    try {
      var t = opts.time !== undefined ? opts.time : ctx.currentTime;
      var dur = Math.max(0.02, opts.duration || 0.15);
      var attack = Math.max(0.002, opts.attack || 0.008);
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
      env.gain.linearRampToValueAtTime(peak, t + attack);
      if (opts.hold) {
        env.gain.setValueAtTime(peak * (opts.sustainLevel || 0.78), t + attack + opts.hold);
      }
      env.gain.exponentialRampToValueAtTime(0.0001, t + dur);

      var outNode = osc;
      if (opts.filterFreq) {
        var filter = ctx.createBiquadFilter();
        filter.type = opts.filterType || 'lowpass';
        filter.frequency.setValueAtTime(opts.filterFreq, t);
        if (opts.filterEndFreq) {
          filter.frequency.exponentialRampToValueAtTime(Math.max(80, opts.filterEndFreq), t + dur);
        }
        filter.Q.value = opts.filterQ || 0.8;
        osc.connect(filter);
        outNode = filter;
      }

      outNode.connect(env);
      env.connect(opts.dest);

      osc.start(t);
      osc.stop(t + dur + 0.03);

      if (opts.track) {
        trackNode(env);
        trackNode(osc);
      }
    } catch (_) {
      // Sem exceções
    }
  }

  function playNoiseBurst(opts) {
    if (!ctx || !noiseBuffer || !opts || !opts.dest) return;
    try {
      var t = opts.time !== undefined ? opts.time : ctx.currentTime;
      var dur = Math.max(0.015, opts.duration || 0.06);
      var src = ctx.createBufferSource();
      src.buffer = noiseBuffer;

      var filter = ctx.createBiquadFilter();
      filter.type = opts.filterType || 'highpass';
      filter.frequency.setValueAtTime(opts.filterFreq || 3000, t);
      if (opts.filterEndFreq) {
        filter.frequency.exponentialRampToValueAtTime(Math.max(120, opts.filterEndFreq), t + dur);
      }
      filter.Q.value = opts.filterQ || 0.7;

      var env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(Math.max(0.0002, opts.gain || 0.05), t + (opts.attack || 0.003));
      env.gain.exponentialRampToValueAtTime(0.0001, t + dur);

      src.connect(filter);
      filter.connect(env);
      env.connect(opts.dest);

      src.start(t);
      src.stop(t + dur + 0.02);

      if (opts.track) {
        trackNode(env);
        trackNode(src);
      }
    } catch (_) {
      // Sem exceções
    }
  }

  function playKick(dest, t, gain, pitchTop, track) {
    playTone({
      dest: dest,
      time: t,
      wave: 'sine',
      freq: pitchTop || 128,
      endFreq: 42,
      duration: 0.16,
      attack: 0.003,
      gain: gain || 0.24,
      track: track
    });
  }

  function playSoftSnare(dest, t, gain, track) {
    playNoiseBurst({
      dest: dest,
      time: t,
      duration: 0.09,
      attack: 0.002,
      filterType: 'bandpass',
      filterFreq: 1650,
      filterQ: 0.9,
      gain: gain || 0.055,
      track: track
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
      track: track
    });
  }

  function playHat(dest, t, gain, dur, track) {
    playNoiseBurst({
      dest: dest,
      time: t,
      duration: dur || 0.032,
      attack: 0.001,
      filterType: 'highpass',
      filterFreq: 6800,
      gain: gain || 0.025,
      track: track
    });
  }

  // =========================================================================
  // TRILHAS SONORAS PROCEDURAIS (Loop com lookahead scheduler)
  // =========================================================================

  var TRACKS = {
    // 1. Title: tema épico e misterioso em Ré menor (arpejo leve + pad quente)
    title: {
      bpm: 84,
      stepsPerBeat: 2, // colcheias
      totalSteps: 32,  // 4 compassos
      filterCutoff: 2100,
      step: function (step, t, stepDur) {
        var bar = Math.floor(step / 8); // 0..3
        var pos = step % 8;

        var chords = [
          [NOTE.D3, NOTE.F3, NOTE.A3, NOTE.D4],   // Dm
          [NOTE.Bb2, NOTE.D3, NOTE.F3, NOTE.Bb3], // Bb
          [NOTE.F2, NOTE.A2, NOTE.C3, NOTE.F3],   // F
          [NOTE.C3, NOTE.E3, NOTE.G3, NOTE.C4]    // C
        ];
        var basses = [NOTE.D2, NOTE.Bb2 / 2, NOTE.F2, NOTE.C2];
        var arps = [
          [NOTE.D4, NOTE.F4, NOTE.A4, NOTE.D5, NOTE.A4, NOTE.F4, NOTE.E4, NOTE.A4],
          [NOTE.Bb3, NOTE.D4, NOTE.F4, NOTE.Bb4, NOTE.F4, NOTE.D4, NOTE.C4, NOTE.F4],
          [NOTE.F3, NOTE.A3, NOTE.C4, NOTE.F4, NOTE.C4, NOTE.A3, NOTE.G3, NOTE.C4],
          [NOTE.C4, NOTE.E4, NOTE.G4, NOTE.A4, NOTE.G4, NOTE.E4, NOTE.D4, NOTE.E4]
        ];

        // Pad quente no início de cada compasso
        if (pos === 0) {
          var ch = chords[bar];
          for (var i = 0; i < ch.length; i++) {
            playTone({
              dest: musicBus,
              time: t,
              wave: i % 2 === 0 ? 'sawtooth' : 'triangle',
              freq: ch[i],
              detune: i === 1 ? -6 : (i === 2 ? 6 : 0),
              duration: stepDur * 7.8,
              attack: 0.35,
              hold: stepDur * 4.2,
              sustainLevel: 0.72,
              filterFreq: 900,
              filterEndFreq: 1450,
              gain: 0.048,
              track: true
            });
          }
          // Baixo sub-grave
          playTone({
            dest: musicBus,
            time: t,
            wave: 'sine',
            freq: basses[bar],
            duration: stepDur * 7.4,
            attack: 0.08,
            gain: 0.14,
            track: true
          });
        }

        // Arpejo leve misterioso
        var arpFreq = arps[bar][pos];
        if (arpFreq) {
          playTone({
            dest: musicBus,
            time: t,
            wave: 'triangle',
            freq: arpFreq,
            duration: stepDur * 1.65,
            attack: 0.012,
            filterFreq: 2400,
            gain: pos === 3 ? 0.068 : 0.048,
            track: true
          });
        }

        // Brilho celeste ocasional
        if (bar === 1 && pos === 4) {
          playTone({
            dest: musicBus,
            time: t,
            wave: 'sine',
            freq: NOTE.D5,
            duration: stepDur * 3.0,
            attack: 0.05,
            gain: 0.032,
            track: true
          });
        } else if (bar === 3 && pos === 6) {
          playTone({
            dest: musicBus,
            time: t,
            wave: 'sine',
            freq: NOTE.A5,
            duration: stepDur * 2.5,
            attack: 0.04,
            gain: 0.028,
            track: true
          });
        }
      }
    },

    // 2. Chapter 1: lofi-tech noturno no Lab 01 (batida suave + baixo redondo + melodia curiosa)
    chapter1: {
      bpm: 78,
      stepsPerBeat: 2, // colcheias com leve swing
      totalSteps: 32,
      filterCutoff: 1950,
      step: function (step, t, stepDur) {
        var bar = Math.floor(step / 8);
        var pos = step % 8;
        var swing = (pos % 2 === 1) ? stepDur * 0.14 : 0;
        var st = t + swing;

        var chords = [
          [NOTE.A3, NOTE.C4, NOTE.E4, NOTE.G4],  // Am7
          [NOTE.F3, NOTE.A3, NOTE.C4, NOTE.E4],  // Fmaj7
          [NOTE.D3, NOTE.F3, NOTE.A3, NOTE.C4],  // Dm7
          [NOTE.E3, NOTE.Gs3, NOTE.B3, NOTE.D4]  // E7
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
          [NOTE.B4, 0, NOTE.Gs4 || NOTE.Gs3 * 2, 0, NOTE.E4, 0, 0, 0]
        ];

        // Batida lofi suave
        if (pos === 0 || pos === 5) {
          playKick(musicBus, t, 0.18, 108, true);
        }
        if (pos === 2 || pos === 6) {
          playSoftSnare(musicBus, t, 0.042, true);
        }
        if (pos % 2 === 1) {
          playHat(musicBus, st, 0.018, 0.028, true);
        }

        // Acorde elétrico aveludado
        if (pos === 0) {
          var ch = chords[bar];
          for (var i = 0; i < ch.length; i++) {
            playTone({
              dest: musicBus,
              time: t,
              wave: 'triangle',
              freq: ch[i],
              duration: stepDur * 7.2,
              attack: 0.04,
              hold: stepDur * 3.5,
              sustainLevel: 0.5,
              filterFreq: 1100,
              gain: 0.036,
              track: true
            });
          }
        }

        // Baixo redondo
        var bNote = bassLines[bar][pos];
        if (bNote) {
          playTone({
            dest: musicBus,
            time: st,
            wave: 'sine',
            freq: bNote,
            duration: stepDur * 2.1,
            attack: 0.015,
            gain: 0.13,
            track: true
          });
        }

        // Melodia curiosa
        var mNote = melody[bar][pos];
        if (mNote) {
          playTone({
            dest: musicBus,
            time: st,
            wave: 'sine',
            freq: mNote,
            detune: (step % 3 - 1) * 3,
            duration: stepDur * 1.9,
            attack: 0.012,
            gain: 0.058,
            track: true
          });
        }
      }
    },

    // 3. Chapter 2: synth lógico crescente (arpejos cristalinos em Lá menor / Dó maior)
    chapter2: {
      bpm: 108,
      stepsPerBeat: 2,
      totalSteps: 32,
      filterCutoff: 3600,
      step: function (step, t, stepDur) {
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

        // Pulso synthwave sutil
        if (pos === 0 || pos === 4) {
          playKick(musicBus, t, 0.16, 126, true);
        }
        playHat(musicBus, t, pos % 2 === 1 ? 0.022 : 0.011, 0.024, true);

        // Baixo oitavado lógico
        var root = bassRoots[bar];
        var bFreq = (pos % 2 === 1) ? root * 2 : root;
        playTone({
          dest: musicBus,
          time: t,
          wave: 'sawtooth',
          freq: bFreq,
          duration: stepDur * 0.85,
          attack: 0.006,
          filterFreq: 760,
          gain: pos % 2 === 0 ? 0.072 : 0.052,
          track: true
        });

        // Arpejo cristalino
        var aFreq = arps[bar][pos];
        playTone({
          dest: musicBus,
          time: t,
          wave: pos % 2 === 0 ? 'triangle' : 'square',
          freq: aFreq,
          duration: stepDur * 0.92,
          attack: 0.004,
          filterFreq: 2800,
          gain: pos % 2 === 0 ? 0.055 : 0.025,
          track: true
        });

        // Contra-melodia brilhante
        var lFreq = lead[bar][pos];
        if (lFreq) {
          playTone({
            dest: musicBus,
            time: t,
            wave: 'triangle',
            freq: lFreq,
            duration: stepDur * 2.2,
            attack: 0.01,
            filterFreq: 3800,
            gain: 0.048,
            track: true
          });
        }
      }
    },

    // 4. Tension: pulso sutil de desafio durante os minigames
    tension: {
      bpm: 124,
      stepsPerBeat: 2,
      totalSteps: 32,
      filterCutoff: 2400,
      step: function (step, t, stepDur) {
        var bar = Math.floor(step / 8);
        var pos = step % 8;

        var ostinato = [
          NOTE.E2, NOTE.C2, NOTE.A2 / 2, NOTE.B2 / 2
        ];
        var pingNotes = [NOTE.E5, NOTE.C5, NOTE.E5, NOTE.B4];

        // Pulso cardíaco discreto
        if (pos === 0 || pos === 3 || pos === 6) {
          playKick(musicBus, t, pos === 0 ? 0.17 : 0.11, 112, true);
        }
        // Tick de cronômetro sutil
        playHat(musicBus, t, pos % 2 === 0 ? 0.016 : 0.028, 0.018, true);

        // Baixo tenso contínuo em colcheias
        var root = ostinato[bar];
        playTone({
          dest: musicBus,
          time: t,
          wave: 'sawtooth',
          freq: (pos === 7) ? root * 1.5 : root,
          duration: stepDur * 0.65,
          attack: 0.004,
          filterFreq: pos % 2 === 0 ? 640 : 480,
          gain: 0.068,
          track: true
        });

        // Sonar sutil
        if (pos === 0) {
          playTone({
            dest: musicBus,
            time: t,
            wave: 'sine',
            freq: pingNotes[bar],
            duration: stepDur * 2.4,
            attack: 0.01,
            gain: 0.028,
            track: true
          });
        }
      }
    }
  };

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
    stopTrackedNodes(0.14);

    if (musicFilter && def.filterCutoff) {
      try {
        musicFilter.frequency.setTargetAtTime(def.filterCutoff, ctx.currentTime, 0.12);
      } catch (_) {}
    }

    var stepDur = 60 / (def.bpm * def.stepsPerBeat);
    stepIndex = 0;
    nextStepTime = ctx.currentTime + 0.06;

    function tick() {
      if (!ctx || ctx.state !== 'running' || !musicEnabled || currentTrack !== trackName) {
        return;
      }
      var lookahead = 0.18;
      while (nextStepTime < ctx.currentTime + lookahead) {
        def.step(stepIndex, nextStepTime, stepDur);
        stepIndex = (stepIndex + 1) % def.totalSteps;
        nextStepTime += stepDur;
      }
    }

    tick();
    schedulerTimer = global.setInterval(tick, 45);
  }

  function playVictoryFanfare() {
    if (!ctx || !musicEnabled) return;

    clearScheduler();
    clearVictoryReturn();
    stopTrackedNodes(0.12);

    if (musicFilter) {
      try {
        musicFilter.frequency.setTargetAtTime(4800, ctx.currentTime, 0.08);
      } catch (_) {}
    }

    var now = ctx.currentTime + 0.05;
    // Fanfarra dourada triunfante em Ré maior (toca 1x)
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
        dest: musicBus,
        time: now + n.t,
        wave: n.w,
        freq: n.f,
        duration: n.d,
        attack: 0.012,
        filterFreq: n.ff || 3000,
        gain: n.g,
        track: true
      });
    }

    // Acorde dourado sustentado + arpejo brilhante
    var chord = [NOTE.D3, NOTE.Fs3, NOTE.A3, NOTE.D4, NOTE.Fs4];
    for (var c = 0; c < chord.length; c++) {
      playTone({
        dest: musicBus,
        time: now + 1.22,
        wave: c < 2 ? 'triangle' : 'sine',
        freq: chord[c],
        detune: (c - 2) * 3,
        duration: 2.2,
        attack: 0.06,
        hold: 0.9,
        sustainLevel: 0.7,
        gain: 0.065,
        track: true
      });
    }

    var sparkle = [NOTE.D5, NOTE.Fs5, NOTE.A5, NOTE.D6, NOTE.Fs6];
    for (var s = 0; s < sparkle.length; s++) {
      playTone({
        dest: musicBus,
        time: now + 1.45 + s * 0.11,
        wave: 'sine',
        freq: sparkle[s],
        duration: 0.85,
        attack: 0.01,
        gain: 0.055,
        track: true
      });
    }

    // Retorna suavemente para a trilha ambient após a fanfarra
    victoryReturnTimer = global.setTimeout(function () {
      victoryReturnTimer = null;
      if (currentTrack === 'victory' && musicEnabled) {
        var next = TRACKS[ambientFallbackTrack] ? ambientFallbackTrack : 'title';
        currentTrack = next;
        if (canPlayNow()) {
          beginLoop(next);
        }
      }
    }, 3900);
  }

  function startMusic(trackName) {
    try {
      var target = String(trackName || 'title').toLowerCase();
      if (target === 'ambient') target = 'title';
      if (target !== 'victory' && !TRACKS[target]) target = 'title';

      if (target !== 'victory' && target !== 'tension') {
        ambientFallbackTrack = target;
      }

      if (currentTrack === target && target !== 'victory' && schedulerTimer !== null) {
        return;
      }

      currentTrack = target;
      clearVictoryReturn();

      var audioCtx = ensureContext();
      if (!audioCtx || !musicEnabled) return;

      if (audioCtx.state === 'suspended') {
        audioCtx.resume().then(function () {
          if (currentTrack !== target || !musicEnabled) return;
          if (target === 'victory') {
            playVictoryFanfare();
          } else {
            beginLoop(target);
          }
        }).catch(function () {});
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
      stopTrackedNodes(0.18);
    } catch (_) {
      // Sem exceções
    }
  }

  // =========================================================================
  // EFEITOS SONOROS (SFX) RICOS E TÁTEIS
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

      var profile = resolveVoiceProfile(charKey);
      var t = audioCtx.currentTime;
      var rand = 1 + (Math.random() * 2 - 1) * (profile.jitter || 0.04);
      var startF = profile.baseFreq * rand;
      var endF = (profile.endFreq || profile.baseFreq) * rand;

      playTone({
        dest: sfxBus,
        time: t,
        wave: profile.wave,
        freq: startF,
        endFreq: endF,
        duration: profile.duration,
        attack: profile.attack || 0.004,
        filterFreq: profile.filterFreq || 2200,
        gain: profile.gain || 0.12
      });

      if (profile.subWave && profile.harmonicRatio) {
        playTone({
          dest: sfxBus,
          time: t,
          wave: profile.subWave,
          freq: startF * profile.harmonicRatio,
          endFreq: endF * profile.harmonicRatio,
          duration: profile.duration * 0.9,
          attack: profile.attack || 0.005,
          filterFreq: (profile.filterFreq || 2200) * 1.15,
          gain: profile.harmonicGain || 0.04
        });
      }

      if (profile.doubleTap) {
        playTone({
          dest: sfxBus,
          time: t + 0.028,
          wave: profile.wave,
          freq: startF * 1.12,
          endFreq: endF * 1.06,
          duration: profile.duration * 0.72,
          attack: 0.002,
          filterFreq: profile.filterFreq || 2800,
          gain: (profile.gain || 0.09) * 0.55
        });
      }
    } catch (_) {
      // Sem exceções
    }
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
      // Cauda quente mágica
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
      // Acorde final cheio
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

      // Destrava metálica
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
      // Servo hidráulico grave deslizando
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
      // Sopro de ar futurista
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
        stopTrackedNodes(0.12);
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
    playClick: playClick,
    playChoice: playChoice,
    playSuccess: playSuccess,
    playError: playError,
    playArtifact: playArtifact,
    playAchievement: playAchievement,
    playChapterComplete: playChapterComplete,
    playDoorOpen: playDoorOpen,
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
