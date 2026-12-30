/* Crônicas do IFJC — Fase 2: Áudio (+50% Volume), Vozes PT-BR & Acessibilidade */
(function () {
  'use strict';

  const STORAGE_KEY = 'cronicas_audio_engine_state';
  const MASTER_BOOST = 2.25; // +50% acima do boost anterior (alto e limpo com compressor)
  const DEFAULT_VOLUME = 0.85;
  const DEFAULT_CAPTION_MS = 2400;
  const CLOCK_TICK_CAPTION_THROTTLE_MS = 900;

  // Compressor dinâmico para manter o volume alto e limpo, sem distorção/clipping
  const COMPRESSOR_CONFIG = Object.freeze({
    threshold: -8,
    knee: 20,
    ratio: 4,
    attack: 0.003,
    release: 0.12,
  });

  // Perfis de voz PT-BR (Web Speech API)
  const VOICE_ARCHETYPES = Object.freeze({
    pythos: Object.freeze({ rate: 0.95, pitch: 0.85, desc: 'misteriosa, provocadora' }),
    narrador: Object.freeze({ rate: 1.0, pitch: 0.96, desc: 'firme, limpa' }),
    tecnico: Object.freeze({ rate: 1.05, pitch: 1.02, desc: 'ágil, clara' }),
    criativo: Object.freeze({ rate: 1.05, pitch: 1.12, desc: 'expressiva, descontraída' }),
    serio: Object.freeze({ rate: 0.95, pitch: 0.82, desc: 'grave, segura' }),
  });

  // Mapeamento automático de SFX para legendas reforçadas
  const SFX_CAPTIONS = Object.freeze({
    door: '[Porta destrancada]',
    unlock: '[Porta destrancada]',
    success: '[Acesso liberado]',
    doorLocked: '[Porta trancada]',
    error: '[Acesso negado]',
    clockTick: '[Tique-taque no relógio]',
    glitch: '[Glitch detectado]',
    trap: '[Armadilha ativada]',
    clue: '[Evidência coletada]',
    item: '[Item coletado]',
    easterEgg: '[Easter Egg!]',
    locker: '[Armário remexido]',
    roomEnter: '[Nova sala acessada]',
  });

  // Estado interno
  let volume = DEFAULT_VOLUME;
  let muted = false;
  let silentMode = false;
  let speechEnabled = false; // Narração TTS desligada por padrão (foco em SFX + interação visual)
  let speechSpeed = 1.5; // Velocidade padrão 1.5x (ajustável pelo usuário)

  // Nós Web Audio
  let ctx = null;
  let masterGain = null;
  let compressor = null;

  // Estado de legendas
  let captionEl = null;
  let captionTimer = null;
  let lastClockCaptionAt = 0;

  // Estado de síntese de voz
  let cachedVoices = [];
  let selectedPtBrVoice = null;
  let speechListenersAttached = false;

  // Autoplay unlock
  let unlockListenersAttached = false;
  const UNLOCK_EVENTS = ['click', 'pointerdown', 'touchstart', 'keydown'];

  // Carrega preferências salvas
  function loadState() {
    try {
      if (!window.localStorage) return;
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (typeof parsed.volume === 'number' && Number.isFinite(parsed.volume)) {
        volume = Math.max(0.25, clamp01(parsed.volume));
      }
      // Nunca iniciar mudo ou em modo silencioso por estado antigo salvo no localStorage
      muted = false;
      silentMode = false;
      if (typeof parsed.speechSpeed === 'number' && Number.isFinite(parsed.speechSpeed)) {
        speechSpeed = Math.max(0.75, Math.min(2.5, parsed.speechSpeed));
      }
    } catch (_) {
      // Ignora erros de storage em modo privado/sandbox
    }
  }

  function persistState() {
    try {
      if (!window.localStorage) return;
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ volume, muted, silentMode, speechEnabled })
      );
    } catch (_) {}
  }

  function clamp01(value) {
    const num = Number(value);
    if (!Number.isFinite(num)) return 0;
    return Math.max(0, Math.min(1, num));
  }

  function normalizeText(value) {
    return String(value || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim();
  }

  function isEffectivelyMuted() {
    return muted || silentMode;
  }

  // ===== Master Audio (+50% + DynamicsCompressorNode) =====

  function applyMasterGain(immediate) {
    if (!ctx || !masterGain) return;
    const target = isEffectivelyMuted() ? 0 : volume * MASTER_BOOST;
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
      masterGain.gain.value = isEffectivelyMuted() ? 0 : volume * MASTER_BOOST;

      compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = COMPRESSOR_CONFIG.threshold;
      compressor.knee.value = COMPRESSOR_CONFIG.knee;
      compressor.ratio.value = COMPRESSOR_CONFIG.ratio;
      compressor.attack.value = COMPRESSOR_CONFIG.attack;
      compressor.release.value = COMPRESSOR_CONFIG.release;

      masterGain.connect(compressor);
      compressor.connect(ctx.destination);
    }
    return ctx;
  }

  function removeUnlockListeners() {
    if (!unlockListenersAttached || typeof document === 'undefined') return;
    UNLOCK_EVENTS.forEach((evt) => {
      document.removeEventListener(evt, handleFirstGesture, true);
    });
    unlockListenersAttached = false;
  }

  function handleFirstGesture() {
    const audioCtx = unlock();
    if (audioCtx && audioCtx.state === 'running') {
      removeUnlockListeners();
    }
  }

  function attachUnlockListeners() {
    if (unlockListenersAttached || typeof document === 'undefined') return;
    UNLOCK_EVENTS.forEach((evt) => {
      document.addEventListener(evt, handleFirstGesture, { capture: true, passive: true });
    });
    unlockListenersAttached = true;
  }

  function unlock() {
    const audioCtx = ensureContext();
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().then(() => {
        if (audioCtx.state === 'running') removeUnlockListeners();
      }).catch(() => {});
    } else if (audioCtx && audioCtx.state === 'running') {
      removeUnlockListeners();
    }
    applyMasterGain(true);

    // Garante desbloqueio dos módulos legados sem recursão
    const sound = window.CronicasSound;
    if (sound) {
      const origUnlock = sound.__cronicasOrigUnlock || sound.unlock;
      if (typeof origUnlock === 'function') {
        try { origUnlock(); } catch (_) {}
      }
    }
    if (window.CronicasVoices && typeof window.CronicasVoices.unlock === 'function') {
      try { window.CronicasVoices.unlock(); } catch (_) {}
    }

    return audioCtx;
  }

  function setVolume(value) {
    const num = Number(value);
    if (!Number.isFinite(num)) return;
    volume = clamp01(num);
    persistState();
    applyMasterGain(false);

    // Propaga ganho escalado com boost +50% para CronicasSound (limitado ao teto 1.0 interno dele)
    const sound = window.CronicasSound;
    if (sound) {
      const origSetVolume = sound.__cronicasOrigSetVolume || sound.setVolume;
      if (typeof origSetVolume === 'function') {
        origSetVolume(Math.min(1, volume * MASTER_BOOST));
      }
    }
  }

  function getVolume() {
    return volume;
  }

  function setMuted(flag) {
    muted = Boolean(flag);
    if (muted) stopSpeech();
    persistState();
    applyMasterGain(false);

    const sound = window.CronicasSound;
    if (sound) {
      const origSetMuted = sound.__cronicasOrigSetMuted || sound.setMuted;
      if (typeof origSetMuted === 'function') {
        origSetMuted(isEffectivelyMuted());
      }
    }
  }

  function isMuted() {
    return muted;
  }

  // ===== Modo Silencioso & Legendas Reforçadas (#sfx-caption) =====

  function injectCaptionStyles() {
    if (typeof document === 'undefined') return;
    if (document.getElementById('sfx-caption-style')) return;
    const style = document.createElement('style');
    style.id = 'sfx-caption-style';
    style.textContent = [
      '.sfx-caption {',
      '  position: absolute;',
      '  left: 50%;',
      '  bottom: 14px;',
      '  transform: translate(-50%, 10px);',
      '  z-index: 60;',
      '  max-width: min(92%, 460px);',
      '  padding: 7px 14px;',
      '  border-radius: 999px;',
      '  border: 1.5px solid rgba(230, 182, 65, 0.85);',
      '  background: rgba(9, 26, 61, 0.94);',
      '  color: #f8d872;',
      '  font-family: "Space Mono", "Courier New", monospace;',
      '  font-size: 12px;',
      '  font-weight: 700;',
      '  letter-spacing: 0.04em;',
      '  text-align: center;',
      '  box-shadow: 0 8px 22px rgba(0, 0, 0, 0.45);',
      '  pointer-events: none;',
      '  opacity: 0;',
      '  visibility: hidden;',
      '  transition: opacity 0.18s ease, transform 0.18s ease, visibility 0.18s ease;',
      '}',
      'body > .sfx-caption {',
      '  position: fixed;',
      '  bottom: 24px;',
      '}',
      '.sfx-caption.is-visible {',
      '  opacity: 1;',
      '  visibility: visible;',
      '  transform: translate(-50%, 0);',
      '}',
      '.sfx-caption[data-silent-mode="true"] {',
      '  border-color: #f8d872;',
      '  box-shadow: 0 0 0 1px rgba(248, 216, 114, 0.35), 0 8px 24px rgba(0, 0, 0, 0.55);',
      '}',
      '@media (max-width: 600px) {',
      '  .sfx-caption { font-size: 11px; padding: 6px 12px; bottom: 10px; }',
      '}',
    ].join('\n');
    (document.head || document.documentElement).appendChild(style);
  }

  function ensureCaptionElement() {
    if (typeof document === 'undefined') return null;
    if (captionEl && captionEl.isConnected) return captionEl;

    injectCaptionStyles();
    let el = document.getElementById('sfx-caption');
    if (!el) {
      el = document.createElement('div');
      el.id = 'sfx-caption';
      el.className = 'sfx-caption';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      el.setAttribute('aria-atomic', 'true');
      const container = document.querySelector('.game-frame') || document.body;
      if (container) container.appendChild(el);
    }
    el.setAttribute('data-silent-mode', silentMode ? 'true' : 'false');
    captionEl = el;
    return captionEl;
  }

  function hideCaption() {
    if (captionTimer !== null) {
      window.clearTimeout(captionTimer);
      captionTimer = null;
    }
    if (captionEl) {
      captionEl.classList.remove('is-visible');
    }
  }

  function showCaption(text, durationMs) {
    const content = String(text || '').trim();
    if (!content) return;
    const el = ensureCaptionElement();
    if (!el) return;

    if (captionTimer !== null) {
      window.clearTimeout(captionTimer);
      captionTimer = null;
    }

    el.textContent = content;
    el.setAttribute('data-silent-mode', silentMode ? 'true' : 'false');
    // Força reflow leve para reanimar quando legendas se repetem em sequência
    el.classList.remove('is-visible');
    void el.offsetWidth;
    el.classList.add('is-visible');

    const ttl = Number.isFinite(Number(durationMs))
      ? Math.max(400, Number(durationMs))
      : DEFAULT_CAPTION_MS;
    captionTimer = window.setTimeout(() => {
      el.classList.remove('is-visible');
      captionTimer = null;
    }, ttl);
  }

  function getCaptionForSfx(name) {
    if (!name) return null;
    return Object.prototype.hasOwnProperty.call(SFX_CAPTIONS, name)
      ? SFX_CAPTIONS[name]
      : null;
  }

  function triggerAutoCaptionForSfx(name) {
    if (!silentMode) return;
    const caption = getCaptionForSfx(name);
    if (!caption) return;
    if (name === 'clockTick') {
      const now = Date.now();
      if (now - lastClockCaptionAt < CLOCK_TICK_CAPTION_THROTTLE_MS) return;
      lastClockCaptionAt = now;
    }
    showCaption(caption);
  }

  function setSilentMode(flag) {
    silentMode = Boolean(flag);
    persistState();

    if (typeof document !== 'undefined') {
      if (document.documentElement) {
        document.documentElement.classList.toggle('cronicas-silent-mode', silentMode);
      }
      if (document.body) {
        document.body.classList.toggle('cronicas-silent-mode', silentMode);
      }
    }

    const el = ensureCaptionElement();
    if (el) {
      el.setAttribute('data-silent-mode', silentMode ? 'true' : 'false');
    }

    applyMasterGain(false);
    const sound = window.CronicasSound;
    if (sound) {
      const origSetMuted = sound.__cronicasOrigSetMuted || sound.setMuted;
      if (typeof origSetMuted === 'function') {
        origSetMuted(isEffectivelyMuted());
      }
    }

    if (silentMode) {
      stopSpeech();
      showCaption('[Modo Silencioso ativado — legendas reforçadas]', 2800);
    } else {
      hideCaption();
    }
  }

  function getSilentMode() {
    return silentMode;
  }

  // ===== Vozes Personalizadas PT-BR (Web Speech API fallback) =====

  function getSpeechSynth() {
    try {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
      return window.speechSynthesis || null;
    } catch (_) {
      return null;
    }
  }

  function refreshVoices() {
    const synth = getSpeechSynth();
    if (!synth || typeof synth.getVoices !== 'function') {
      cachedVoices = [];
      selectedPtBrVoice = null;
      return null;
    }
    try {
      cachedVoices = synth.getVoices() || [];
    } catch (_) {
      cachedVoices = [];
    }

    if (!cachedVoices.length) {
      selectedPtBrVoice = null;
      return null;
    }

    const isPtBr = (v) => /^pt[-_]br$/i.test(String(v && v.lang || ''));
    const isPt = (v) => /^pt\b/i.test(String(v && v.lang || ''));
    const isPreferredQuality = (v) => /natural|neural|google|microsoft|luciana|maria|daniel/i.test(String(v && v.name || ''));

    selectedPtBrVoice =
      cachedVoices.find((v) => isPtBr(v) && isPreferredQuality(v)) ||
      cachedVoices.find(isPtBr) ||
      cachedVoices.find(isPt) ||
      null;

    return selectedPtBrVoice;
  }

  function ensureSpeechListeners() {
    if (speechListenersAttached) return;
    const synth = getSpeechSynth();
    if (!synth) return;
    try {
      if (typeof synth.addEventListener === 'function') {
        synth.addEventListener('voiceschanged', refreshVoices);
      } else if ('onvoiceschanged' in synth) {
        const prev = synth.onvoiceschanged;
        synth.onvoiceschanged = function (ev) {
          refreshVoices();
          if (typeof prev === 'function') prev.call(this, ev);
        };
      }
      speechListenersAttached = true;
    } catch (_) {}
    refreshVoices();
  }

  function resolveArchetype(speaker, archetype) {
    const explicit = normalizeText(archetype);
    if (explicit && Object.prototype.hasOwnProperty.call(VOICE_ARCHETYPES, explicit)) {
      return explicit;
    }

    const who = normalizeText(speaker);
    if (!who) return 'narrador';
    if (who.includes('pythos') || who.includes('cobra') || who.includes('oraculo') || who.includes('2030') || who.includes('eco')) {
      return 'pythos';
    }
    if (who.includes('narrador')) {
      return 'narrador';
    }
    if (
      who.includes('tecnic') || who.includes('terminal') || who.includes('console') ||
      who.includes('sistema') || who.includes('painel') || who.includes('alfa') ||
      who.includes('bot') || who.includes('dev')
    ) {
      return 'tecnico';
    }
    if (
      who.includes('criativ') || who.includes('beta') || who.includes('arte') ||
      who.includes('design') || who.includes('calour') || who.includes('player') ||
      who.includes('voce')
    ) {
      return 'criativo';
    }
    if (
      who.includes('seri') || who.includes('gama') || who.includes('diretor') ||
      who.includes('guardia') || who.includes('coord') || who.includes('seguranca') ||
      who.includes('mural') || who.includes('placa')
    ) {
      return 'serio';
    }
    return 'narrador';
  }

  function stopSpeech() {
    const synth = getSpeechSynth();
    if (!synth || typeof synth.cancel !== 'function') return;
    try {
      synth.cancel();
    } catch (_) {}
  }

  function setSpeechEnabled(flag) {
    speechEnabled = Boolean(flag);
    persistState();
    if (!speechEnabled) stopSpeech();
  }

  function setSpeechSpeed(mult) {
    const n = Number(mult);
    if (!Number.isFinite(n)) return speechSpeed;
    speechSpeed = Math.max(0.75, Math.min(2.5, n));
    persistState();
    return speechSpeed;
  }

  function getSpeechSpeed() {
    return speechSpeed;
  }

  function getSpeechEnabled() {
    return speechEnabled;
  }

  function sanitizeSpeechText(text) {
    return String(text || '')
      .replace(/<[^>]*>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function speak(speaker, text, archetype) {
    if (!speechEnabled || isEffectivelyMuted()) return false;
    const cleanText = sanitizeSpeechText(text);
    if (!cleanText) return false;

    const synth = getSpeechSynth();
    if (!synth || typeof window.SpeechSynthesisUtterance !== 'function') return false;

    try {
      ensureSpeechListeners();
      const voice = selectedPtBrVoice || refreshVoices();
      const archKey = resolveArchetype(speaker, archetype);
      const profile = VOICE_ARCHETYPES[archKey] || VOICE_ARCHETYPES.narrador;

      stopSpeech();

      const utterance = new window.SpeechSynthesisUtterance(cleanText);
      utterance.lang = (voice && voice.lang) ? voice.lang : 'pt-BR';
      utterance.rate = Math.max(0.5, Math.min(2.5, profile.rate * speechSpeed));
      utterance.pitch = profile.pitch;
      utterance.volume = isEffectivelyMuted() ? 0 : Math.min(1, volume * MASTER_BOOST);
      if (voice) utterance.voice = voice;

      utterance.onerror = function () {};
      synth.speak(utterance);
      return true;
    } catch (_) {
      return false;
    }
  }

  // ===== Wrapper para window.CronicasSound =====

  function wrapCronicasSound() {
    const sound = window.CronicasSound;
    if (!sound || sound.__cronicasWrappedByEngine) return Boolean(sound);

    const origUnlock = typeof sound.unlock === 'function' ? sound.unlock.bind(sound) : null;
    const origSetVolume = typeof sound.setVolume === 'function' ? sound.setVolume.bind(sound) : null;
    const origSetMuted = typeof sound.setMuted === 'function' ? sound.setMuted.bind(sound) : null;
    const origPlaySfx = typeof sound.playSfx === 'function' ? sound.playSfx.bind(sound) : null;
    const origGetState = typeof sound.getState === 'function' ? sound.getState.bind(sound) : null;

    // Preserva referências originais para evitar recursão
    sound.__cronicasOrigUnlock = origUnlock;
    sound.__cronicasOrigSetVolume = origSetVolume;
    sound.__cronicasOrigSetMuted = origSetMuted;
    sound.__cronicasOrigPlaySfx = origPlaySfx;
    sound.__cronicasOrigGetState = origGetState;
    sound.__cronicasWrappedByEngine = true;

    sound.unlock = function () {
      const audioCtx = ensureContext();
      if (audioCtx && audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }
      applyMasterGain(true);
      return origUnlock ? origUnlock() : Boolean(audioCtx);
    };

    sound.setVolume = function (v) {
      const num = Number(v);
      if (!Number.isFinite(num)) return;
      volume = clamp01(num);
      persistState();
      applyMasterGain(false);
      if (origSetVolume) {
        origSetVolume(Math.min(1, volume * MASTER_BOOST));
      }
    };

    sound.setMuted = function (flag) {
      muted = Boolean(flag);
      if (muted) stopSpeech();
      persistState();
      applyMasterGain(false);
      if (origSetMuted) {
        origSetMuted(isEffectivelyMuted());
      }
    };

    sound.playSfx = function (name) {
      triggerAutoCaptionForSfx(name);
      if (isEffectivelyMuted()) return;
      if (origPlaySfx) return origPlaySfx(name);
    };

    sound.getState = function () {
      const base = origGetState ? origGetState() : {};
      return Object.assign({}, base, {
        logicalVolume: volume,
        boost: MASTER_BOOST,
        boostedVolume: Math.min(1, volume * MASTER_BOOST),
        silentMode,
        speechEnabled,
      });
    };

    // Sincroniza estado inicial no CronicasSound existente
    if (origSetVolume) origSetVolume(Math.min(1, volume * MASTER_BOOST));
    if (origSetMuted) origSetMuted(isEffectivelyMuted());

    return true;
  }

  function getState() {
    return {
      volume,
      boost: MASTER_BOOST,
      effectiveGain: isEffectivelyMuted() ? 0 : volume * MASTER_BOOST,
      muted,
      silentMode,
      speechEnabled,
      unlocked: Boolean(ctx && ctx.state === 'running'),
      ptBrVoice: selectedPtBrVoice ? selectedPtBrVoice.name : null,
      soundWrapped: Boolean(window.CronicasSound && window.CronicasSound.__cronicasWrappedByEngine),
    };
  }

  // Inicialização
  loadState();
  attachUnlockListeners();
  ensureSpeechListeners();
  wrapCronicasSound();

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => {
        ensureCaptionElement();
        if (silentMode && document.documentElement) {
          document.documentElement.classList.add('cronicas-silent-mode');
        }
        if (silentMode && document.body) {
          document.body.classList.add('cronicas-silent-mode');
        }
        wrapCronicasSound();
      });
    } else {
      ensureCaptionElement();
      if (silentMode && document.documentElement) {
        document.documentElement.classList.add('cronicas-silent-mode');
      }
      if (silentMode && document.body) {
        document.body.classList.add('cronicas-silent-mode');
      }
    }
  }

  window.CronicasAudioEngine = {
    MASTER_BOOST,
    COMPRESSOR_CONFIG,
    VOICE_ARCHETYPES,
    SFX_CAPTIONS,
    unlock,
    getContext: () => ctx,
    getMasterGain: () => masterGain,
    getCompressor: () => compressor,
    setVolume,
    getVolume,
    setMuted,
    isMuted,
    setSilentMode,
    getSilentMode,
    showCaption,
    hideCaption,
    getCaptionForSfx,
    playSfx: (name) => {
      triggerAutoCaptionForSfx(name);
      if (isEffectivelyMuted()) return;
      const sound = window.CronicasSound;
      if (sound && typeof sound.__cronicasOrigPlaySfx === 'function') {
        return sound.__cronicasOrigPlaySfx(name);
      }
    },
    speak,
    stopSpeech,
    setSpeechEnabled,
    getSpeechEnabled,
    setSpeechSpeed,
    getSpeechSpeed,
    resolveArchetype,
    wrapCronicasSound,
    getState,
  };
})();
