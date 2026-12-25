/* ==========================================================================
   CRÔNICAS DO IFJC: O DESPERTAR DO CÓDIGO
   Motor Narrativo (Agente 10)
   - IDs exatos de public/cronicas.html
   - Integração defensiva com:
     window.StoryAudio, window.StoryCodex, window.StoryChapters (.ch1/.ch2),
     window.StoryMinigames.mount(el, cfg, cb), window.StoryFX, window.StoryAchievements
   - Estado persistente em localStorage (infojc_story_progress_v1 + infojc_player_name)
   - Sincronização real: GET /api/games/story/progress, POST /api/games/story/save,
     GET /api/games/story/leaderboard
   ========================================================================== */

(() => {
  'use strict';

  const STORAGE_KEY_PROGRESS = 'infojc_story_progress_v1';
  const STORAGE_KEY_NAME = 'infojc_player_name';
  const STORAGE_KEY_MUSIC = 'infojc_story_music';
  const STORAGE_KEY_SFX = 'infojc_story_sfx';
  const STORAGE_KEY_VOL = 'infojc_story_volume';
  const SHARE_URL = 'https://infojc-calouros-2027.onrender.com/cronicas';
  const TOTAL_ARTIFACTS = 13;
  const TOTAL_CHAPTERS = 5;
  const TYPEWRITER_MS = 22;

  const prefersReducedMotion =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // --- Helpers ---
  function $(id) {
    return document.getElementById(id);
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeCall(obj, fnName, ...args) {
    try {
      if (obj && typeof obj[fnName] === 'function') {
        return obj[fnName](...args);
      }
    } catch (_) {
      // Programação defensiva: módulos opcionais nunca quebram o motor
    }
    return undefined;
  }

  function uniqueStrings(arr) {
    const out = [];
    const seen = new Set();
    if (!Array.isArray(arr)) return out;
    for (const item of arr) {
      const val = String(item || '').trim();
      if (val && !seen.has(val)) {
        seen.add(val);
        out.push(val);
      }
    }
    return out;
  }

  // --- Referências DOM exatas de public/cronicas.html ---
  const dom = {
    navToggle: $('nav-toggle'),
    navLinks: $('nav-links'),

    btnMusicToggle: $('btn-music-toggle'),
    btnSfxToggle: $('btn-sfx-toggle'),
    audioVolume: $('audio-volume'),
    playerNameInput: $('player-name-input'),
    btnSavePlayer: $('btn-save-player'),

    tabs: Array.from(document.querySelectorAll('.story-tab[data-tab]')),
    views: {
      hub: $('view-hub'),
      play: $('view-play'),
      artifacts: $('view-artifacts'),
      codex: $('view-codex'),
      achievements: $('view-achievements'),
      ranking: $('view-ranking'),
    },

    statXp: $('stat-xp'),
    statArtifacts: $('stat-artifacts'),
    statChapters: $('stat-chapters'),
    chapterGrid: $('chapter-grid'),

    btnBackHub: $('btn-back-hub'),
    hudChapterLabel: $('hud-chapter-label'),
    hudXpLabel: $('hud-xp-label'),
    hudProgressLabel: $('hud-progress-label'),

    storyStage: $('story-stage'),
    storyFxCanvas: $('story-fx-canvas'),
    storyObjectivePill: $('story-objective-pill'),
    storyPortraitImg: $('story-portrait-img'),
    storyDialogueBox: $('story-dialogue-box'),
    storySpeakerName: $('story-speaker-name'),
    storyText: $('story-text'),
    storyNextBtn: $('story-next-btn'),
    storyChoices: $('story-choices'),
    storyMinigameMount: $('story-minigame-mount'),

    artifactGrid: $('artifact-grid'),
    codexGrid: $('codex-grid'),
    achievementsGrid: $('achievements-grid'),
    storyRankList: $('story-rank-list'),

    modal: $('story-modal'),
    modalClose: $('story-modal-close'),
    modalBadge: $('story-modal-badge'),
    modalTitle: $('story-modal-title'),
    modalDesc: $('story-modal-desc'),
    modalReward: $('story-modal-reward'),
    modalNext: $('story-modal-next'),
    modalHub: $('story-modal-hub'),
    modalCopy: $('story-modal-copy'),
    waLink: $('story-wa-link'),
  };

  // --- Menu Mobile ---
  if (dom.navToggle && dom.navLinks) {
    dom.navToggle.addEventListener('click', () => {
      const open = dom.navLinks.classList.toggle('open');
      dom.navToggle.setAttribute('aria-expanded', String(open));
    });
    dom.navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        dom.navLinks.classList.remove('open');
        dom.navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // --- Normalização dos módulos globais ---
  function getCodex() {
    return window.StoryCodex || {};
  }

  function getCharactersList() {
    const raw = getCodex().CHARACTERS;
    if (Array.isArray(raw)) return raw;
    if (raw && typeof raw === 'object') {
      return Object.entries(raw).map(([id, val]) => ({ id, ...(val || {}) }));
    }
    return [];
  }

  function getCharacterById(id) {
    if (!id) return null;
    const raw = getCodex().CHARACTERS;
    if (raw && !Array.isArray(raw) && typeof raw === 'object' && raw[id]) {
      return { id, ...raw[id] };
    }
    const list = getCharactersList();
    return (
      list.find((c) => c.id === id || c.key === id || c.slug === id) ||
      list.find((c) => String(c.name || '').toLowerCase() === String(id).toLowerCase()) ||
      null
    );
  }

  function getArtifactsList() {
    const raw = getCodex().ARTIFACTS;
    if (Array.isArray(raw)) return raw;
    if (raw && typeof raw === 'object') {
      return Object.entries(raw).map(([id, val]) => ({ id, ...(val || {}) }));
    }
    return [];
  }

  function getArtifactById(id) {
    if (!id) return null;
    const raw = getCodex().ARTIFACTS;
    if (raw && !Array.isArray(raw) && typeof raw === 'object' && raw[id]) {
      return { id, ...raw[id] };
    }
    return getArtifactsList().find((a) => a.id === id || a.key === id) || null;
  }

  function getChaptersMeta() {
    const raw = getCodex().CHAPTERS;
    if (Array.isArray(raw) && raw.length) return raw;
    if (raw && typeof raw === 'object') {
      return Object.entries(raw).map(([id, val]) => ({ id, ...(val || {}) }));
    }
    return [
      { id: 'ch1', number: 1, title: 'Capítulo 1: O Portão do Código', description: 'Seu primeiro dia no Campus João Câmara começa com um sinal misterioso no laboratório.' },
      { id: 'ch2', number: 2, title: 'Capítulo 2: A Sombra do Loop Infinito', description: 'Algo prendeu os sistemas do IFJC em repetição. Quebre o loop com a turma!' },
      { id: 'ch3', number: 3, title: 'Capítulo 3: A Biblioteca dos Ponteiros', teaser: 'Em breve — Desvende o labirinto da memória.' },
      { id: 'ch4', number: 4, title: 'Capítulo 4: O Tribunal do Compilador', teaser: 'Em breve — Um erro de sintaxe pode mudar tudo.' },
      { id: 'ch5', number: 5, title: 'Capítulo 5: O Despertar do Núcleo', teaser: 'Em breve — O clímax da turma INFOJC 2027.1.' },
    ];
  }

  function getChapterData(chapterId) {
    const chapters = window.StoryChapters || {};
    const raw = chapters[chapterId];
    if (!raw) return null;
    if (Array.isArray(raw)) {
      return { id: chapterId, scenes: raw };
    }
    if (typeof raw === 'object') {
      const normalizedScenes = Array.isArray(raw.scenes)
        ? raw.scenes
        : raw.scenes && typeof raw.scenes === 'object'
          ? Object.values(raw.scenes)
          : [];
      return { id: chapterId, ...raw, scenes: normalizedScenes };
    }
    return null;
  }

  function getAchievementsList() {
    const mod = window.StoryAchievements;
    if (!mod) return [];
    if (Array.isArray(mod.LIST)) return mod.LIST;
    if (Array.isArray(mod.ACHIEVEMENTS)) return mod.ACHIEVEMENTS;
    if (Array.isArray(mod.achievements)) return mod.achievements;
    if (typeof mod.getAll === 'function') {
      try {
        const res = mod.getAll();
        if (Array.isArray(res)) return res;
      } catch (_) {}
    }
    if (Array.isArray(mod)) return mod;
    return [];
  }

  // --- Estado Persistente ---
  function createDefaultState() {
    return {
      version: 1,
      currentChapter: 'ch1',
      currentSceneId: null,
      currentSceneIndex: 0,
      artifacts: [],
      chaptersCompleted: [],
      endings: [],
      achievements: [],
      choices: {},
      flags: {},
      xp: 0,
      updatedAt: null,
    };
  }

  function sanitizeState(raw) {
    const base = createDefaultState();
    if (!raw || typeof raw !== 'object') return base;
    return {
      version: 1,
      currentChapter: typeof raw.currentChapter === 'string' && raw.currentChapter ? raw.currentChapter : base.currentChapter,
      currentSceneId: typeof raw.currentSceneId === 'string' ? raw.currentSceneId : null,
      currentSceneIndex: Number.isFinite(Number(raw.currentSceneIndex)) ? Math.max(0, Number(raw.currentSceneIndex)) : 0,
      artifacts: uniqueStrings(raw.artifacts),
      chaptersCompleted: uniqueStrings(raw.chaptersCompleted),
      endings: uniqueStrings(raw.endings),
      achievements: uniqueStrings(raw.achievements),
      choices: raw.choices && typeof raw.choices === 'object' && !Array.isArray(raw.choices) ? { ...raw.choices } : {},
      flags: raw.flags && typeof raw.flags === 'object' && !Array.isArray(raw.flags) ? { ...raw.flags } : {},
      xp: Number.isFinite(Number(raw.xp)) ? Math.max(0, Math.round(Number(raw.xp))) : 0,
      updatedAt: raw.updatedAt || null,
    };
  }

  function loadLocalState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_PROGRESS);
      return raw ? sanitizeState(JSON.parse(raw)) : createDefaultState();
    } catch (_) {
      return createDefaultState();
    }
  }

  function saveLocalState() {
    try {
      state.updatedAt = new Date().toISOString();
      localStorage.setItem(STORAGE_KEY_PROGRESS, JSON.stringify(state));
    } catch (_) {}
  }

  function getPlayerName() {
    try {
      return (localStorage.getItem(STORAGE_KEY_NAME) || '').trim();
    } catch (_) {
      return '';
    }
  }

  function setPlayerName(name) {
    const clean = String(name || '').trim().slice(0, 28);
    try {
      if (clean) localStorage.setItem(STORAGE_KEY_NAME, clean);
      else localStorage.removeItem(STORAGE_KEY_NAME);
    } catch (_) {}
    return clean;
  }

  function mergeStates(local, remote) {
    const l = sanitizeState(local);
    const r = sanitizeState(remote);
    const lTime = l.updatedAt ? Date.parse(l.updatedAt) || 0 : 0;
    const rTime = r.updatedAt ? Date.parse(r.updatedAt) || 0 : 0;
    const preferRemote = rTime > lTime;

    return {
      version: 1,
      currentChapter: preferRemote ? r.currentChapter : l.currentChapter,
      currentSceneId: preferRemote ? r.currentSceneId : l.currentSceneId,
      currentSceneIndex: preferRemote ? r.currentSceneIndex : l.currentSceneIndex,
      artifacts: uniqueStrings([...l.artifacts, ...r.artifacts]),
      chaptersCompleted: uniqueStrings([...l.chaptersCompleted, ...r.chaptersCompleted]),
      endings: uniqueStrings([...l.endings, ...r.endings]),
      achievements: uniqueStrings([...l.achievements, ...r.achievements]),
      choices: { ...r.choices, ...l.choices },
      flags: { ...r.flags, ...l.flags },
      xp: Math.max(l.xp, r.xp),
      updatedAt: new Date(Math.max(lTime, rTime, Date.now())).toISOString(),
    };
  }

  // --- Estado em execução ---
  let state = loadLocalState();
  let musicEnabled = (() => {
    try { return localStorage.getItem(STORAGE_KEY_MUSIC) !== 'off'; } catch (_) { return true; }
  })();
  let sfxEnabled = (() => {
    try { return localStorage.getItem(STORAGE_KEY_SFX) !== 'off'; } catch (_) { return true; }
  })();
  let audioVol = (() => {
    try {
      const v = Number(localStorage.getItem(STORAGE_KEY_VOL));
      return Number.isFinite(v) && v >= 0 && v <= 100 ? v : 65;
    } catch (_) { return 65; }
  })();

  let currentChapterData = null;
  let currentScene = null;
  let isTyping = false;
  let fullTextBuffer = '';
  let typeTimer = null;
  let currentSpeakerId = 'narrator';
  let activeMinigame = false;
  let modalNextChapterId = null;

  // --- Áudio ---
  function syncAudioSettings() {
    if (dom.btnMusicToggle) {
      dom.btnMusicToggle.setAttribute('aria-pressed', String(musicEnabled));
      dom.btnMusicToggle.classList.toggle('is-muted', !musicEnabled);
    }
    if (dom.btnSfxToggle) {
      dom.btnSfxToggle.setAttribute('aria-pressed', String(sfxEnabled));
      dom.btnSfxToggle.classList.toggle('is-muted', !sfxEnabled);
    }
    if (dom.audioVolume) {
      dom.audioVolume.value = String(audioVol);
    }
    safeCall(window.StoryAudio, 'setMusicEnabled', musicEnabled);
    safeCall(window.StoryAudio, 'setSfxEnabled', sfxEnabled);
    safeCall(window.StoryAudio, 'setVolume', audioVol / 100);
  }

  if (dom.btnMusicToggle) {
    dom.btnMusicToggle.addEventListener('click', () => {
      musicEnabled = !musicEnabled;
      try { localStorage.setItem(STORAGE_KEY_MUSIC, musicEnabled ? 'on' : 'off'); } catch (_) {}
      syncAudioSettings();
      if (musicEnabled && currentScene && currentScene.music) {
        safeCall(window.StoryAudio, 'startMusic', currentScene.music);
      } else if (!musicEnabled) {
        safeCall(window.StoryAudio, 'stopMusic');
      }
    });
  }

  if (dom.btnSfxToggle) {
    dom.btnSfxToggle.addEventListener('click', () => {
      sfxEnabled = !sfxEnabled;
      try { localStorage.setItem(STORAGE_KEY_SFX, sfxEnabled ? 'on' : 'off'); } catch (_) {}
      syncAudioSettings();
    });
  }

  if (dom.audioVolume) {
    dom.audioVolume.addEventListener('input', () => {
      audioVol = Number(dom.audioVolume.value) || 0;
      try { localStorage.setItem(STORAGE_KEY_VOL, String(audioVol)); } catch (_) {}
      safeCall(window.StoryAudio, 'setVolume', audioVol / 100);
    });
  }

  // --- Sincronização com Backend (PostgreSQL Render / SQLite local) ---
  function extractRemoteProgress(payload) {
    if (!payload || typeof payload !== 'object') return null;
    if (payload.progress && typeof payload.progress === 'object') return payload.progress;
    if (payload.state && typeof payload.state === 'object') return payload.state;
    if (payload.data && typeof payload.data === 'object') return payload.data;
    if (Array.isArray(payload.artifacts) || Array.isArray(payload.chaptersCompleted) || typeof payload.xp === 'number') {
      return payload;
    }
    return null;
  }

  async function syncFromServer(playerName) {
    const clean = String(playerName || getPlayerName()).trim();
    if (!clean) return false;
    try {
      const res = await fetch(`/api/games/story/progress?player_name=${encodeURIComponent(clean)}`, {
        cache: 'no-store',
      });
      if (!res.ok) return false;
      const data = await res.json();
      const remote = extractRemoteProgress(data);
      if (remote) {
        state = mergeStates(state, remote);
        saveLocalState();
        updateStats();
        renderAllTabs();
      }
      return true;
    } catch (_) {
      return false;
    }
  }

  async function saveToServer(reason = 'auto') {
    saveLocalState();
    const playerName = getPlayerName();
    if (!playerName) return false;
    try {
      const res = await fetch('/api/games/story/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          player_name: playerName,
          reason,
          xp: state.xp,
          artifacts: state.artifacts,
          artifacts_count: state.artifacts.length,
          chapters_completed: state.chaptersCompleted,
          chapters_count: state.chaptersCompleted.length,
          endings: state.endings,
          achievements: state.achievements,
          current_chapter: state.currentChapter,
          current_scene_id: state.currentSceneId,
          current_scene_index: state.currentSceneIndex,
          choices: state.choices,
          flags: state.flags,
          progress: state,
        }),
      });
      return res.ok;
    } catch (_) {
      return false;
    }
  }

  // --- Nome do Jogador ---
  async function handleSavePlayerName() {
    if (!dom.playerNameInput) return;
    const clean = setPlayerName(dom.playerNameInput.value);
    dom.playerNameInput.value = clean;
    if (clean) {
      await syncFromServer(clean);
      await saveToServer('name_change');
      loadLeaderboard();
    }
    if (dom.btnSavePlayer) {
      const orig = dom.btnSavePlayer.textContent;
      dom.btnSavePlayer.textContent = clean ? 'Salvo ✓' : 'Salvar';
      setTimeout(() => {
        if (dom.btnSavePlayer) dom.btnSavePlayer.textContent = orig;
      }, 1600);
    }
  }

  if (dom.btnSavePlayer) {
    dom.btnSavePlayer.addEventListener('click', handleSavePlayerName);
  }
  if (dom.playerNameInput) {
    dom.playerNameInput.value = getPlayerName();
    dom.playerNameInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleSavePlayerName();
      }
    });
  }

  // --- Modal de Artefato / Conquista / Fim de Capítulo ---
  function buildShareText() {
    return [
      `🎮 Crônicas do IFJC: O Despertar do Código`,
      `💎 Artefatos: ${state.artifacts.length}/${TOTAL_ARTIFACTS}`,
      `📖 Capítulos: ${state.chaptersCompleted.length}/${TOTAL_CHAPTERS}`,
      `⚡ XP: ${state.xp}`,
      `🏅 Conquistas: ${state.achievements.length}`,
      `Jogue também: ${SHARE_URL}`,
    ].join('\n');
  }

  function updateModalShareLinks() {
    if (dom.waLink) {
      dom.waLink.href = `https://wa.me/?text=${encodeURIComponent(buildShareText())}`;
    }
  }

  function openModal({ badge, title, desc, rewardHtml, nextChapterId = null, nextBtnLabel = 'Continuar →' }) {
    if (!dom.modal) return;
    modalNextChapterId = nextChapterId;
    if (dom.modalBadge) {
      dom.modalBadge.innerHTML = `<span class="pixel-tag tag-gold">${escapeHtml(badge || 'RECOMPENSA')}</span>`;
    }
    if (dom.modalTitle) dom.modalTitle.textContent = title || 'Parabéns!';
    if (dom.modalDesc) dom.modalDesc.textContent = desc || '';
    if (dom.modalReward) dom.modalReward.innerHTML = rewardHtml || '';
    if (dom.modalNext) {
      dom.modalNext.hidden = !nextChapterId;
      dom.modalNext.textContent = nextBtnLabel;
    }
    updateModalShareLinks();
    dom.modal.hidden = false;
  }

  function closeModal() {
    if (dom.modal) dom.modal.hidden = true;
    modalNextChapterId = null;
  }

  if (dom.modal) {
    dom.modal.querySelectorAll('[data-modal-close]').forEach((el) => {
      el.addEventListener('click', closeModal);
    });
  }
  if (dom.modalHub) {
    dom.modalHub.addEventListener('click', () => {
      closeModal();
      switchView('hub');
    });
  }
  if (dom.modalNext) {
    dom.modalNext.addEventListener('click', () => {
      const target = modalNextChapterId;
      closeModal();
      if (target && getChapterData(target)) {
        startChapter(target, null, 0);
      }
    });
  }
  if (dom.modalCopy) {
    dom.modalCopy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(buildShareText());
        const orig = dom.modalCopy.textContent;
        dom.modalCopy.textContent = '✅ Copiado!';
        setTimeout(() => {
          if (dom.modalCopy) dom.modalCopy.textContent = orig;
        }, 1800);
      } catch (_) {}
    });
  }

  // --- XP, Artefatos e Conquistas ---
  function addXp(amount) {
    const delta = Math.round(Number(amount) || 0);
    if (delta > 0) {
      state.xp += delta;
      updateStats();
    }
  }

  function awardArtifact(artifactId, xpBonus = 100) {
    if (!artifactId || state.artifacts.includes(artifactId)) return false;
    state.artifacts.push(artifactId);
    addXp(xpBonus);

    const art = getArtifactById(artifactId) || {
      id: artifactId,
      name: artifactId,
      icon: '💎',
      description: 'Uma relíquia lendária do IFJC foi guardada na sua mochila!',
    };

    if (sfxEnabled) safeCall(window.StoryAudio, 'playArtifact');
    safeCall(window.StoryFX, 'burstArtifact', dom.storyFxCanvas || dom.storyStage);

    openModal({
      badge: 'ARTEFATO COLETADO',
      title: art.name || artifactId,
      desc: art.description || art.lore || '',
      rewardHtml: `<div class="modal-artifact-glow">${escapeHtml(art.icon || '💎')}</div><p>+${xpBonus} XP</p>`,
      nextChapterId: null,
    });

    checkAchievements('artifact');
    saveToServer('artifact');
    renderArtifactsTab();
    updateStats();
    return true;
  }

  function unlockAchievement(achId, title = '', desc = '') {
    if (!achId || state.achievements.includes(achId)) return false;
    state.achievements.push(achId);
    addXp(50);
    saveToServer('achievement');
    renderAchievementsTab();
    updateStats();
    if (title && dom.storyObjectivePill) {
      dom.storyObjectivePill.textContent = `🏅 Conquista: ${title}`;
    }
    return true;
  }

  function checkAchievements(eventName) {
    const mod = window.StoryAchievements;
    if (mod && typeof mod.check === 'function') {
      try {
        const res = mod.check(state, eventName);
        if (Array.isArray(res)) {
          res.forEach((item) => {
            const id = typeof item === 'string' ? item : item && item.id;
            const title = typeof item === 'object' && item ? item.title || item.name || id : id;
            const desc = typeof item === 'object' && item ? item.desc || item.description || '' : '';
            if (id) unlockAchievement(id, title, desc);
          });
        }
      } catch (_) {}
    }

    if (state.artifacts.length >= 1) unlockAchievement('first_artifact', 'Primeiro Artefato');
    if (state.artifacts.length >= 5) unlockAchievement('collector_5', 'Colecionador do IFJC');
    if (state.artifacts.length >= TOTAL_ARTIFACTS) unlockAchievement('all_artifacts', 'Mestre dos 13 Artefatos');
    if (state.chaptersCompleted.includes('ch1')) unlockAchievement('clear_ch1', 'Portão Desvendado');
    if (state.chaptersCompleted.includes('ch2')) unlockAchievement('clear_ch2', 'Quebrador de Loops');
    if (state.endings.length >= 1) unlockAchievement('first_ending', 'Caminho Traçado');
    if (state.endings.length >= 2) unlockAchievement('multi_ending', 'Explorador de Finais');
  }

  // --- Navegação entre Views / Abas ---
  function switchView(viewName) {
    Object.entries(dom.views).forEach(([key, el]) => {
      if (el) el.hidden = key !== viewName;
    });
    dom.tabs.forEach((btn) => {
      const active = btn.dataset.tab === viewName;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    if (viewName === 'hub') renderMapTab();
    if (viewName === 'artifacts') renderArtifactsTab();
    if (viewName === 'codex') renderCodexTab();
    if (viewName === 'achievements') renderAchievementsTab();
    if (viewName === 'ranking') loadLeaderboard();
  }

  dom.tabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.tab;
      if (target) switchView(target);
    });
  });

  if (dom.btnBackHub) {
    dom.btnBackHub.addEventListener('click', () => {
      clearTypeTimer();
      switchView('hub');
    });
  }

  // --- HUD & Stats ---
  function updateStats() {
    if (dom.statXp) dom.statXp.textContent = String(state.xp);
    if (dom.statArtifacts) dom.statArtifacts.textContent = `${state.artifacts.length}/${TOTAL_ARTIFACTS}`;
    if (dom.statChapters) dom.statChapters.textContent = `${state.chaptersCompleted.length}/${TOTAL_CHAPTERS}`;
    if (dom.hudXpLabel) dom.hudXpLabel.textContent = `${state.xp} XP`;
    if (dom.hudChapterLabel && currentChapterData) {
      dom.hudChapterLabel.textContent = currentChapterData.title || currentChapterData.id.toUpperCase();
    }
    if (dom.hudProgressLabel && currentChapterData && currentChapterData.scenes.length) {
      const pct = Math.round(((state.currentSceneIndex + 1) / currentChapterData.scenes.length) * 100);
      dom.hudProgressLabel.textContent = `${pct}%`;
    }
  }

  // --- Retrato animado (GIF falando / PNG repouso / fallback elegante) ---
  function resolvePortraitUrls(speakerId, charObj) {
    const baseId = (charObj && (charObj.avatar || charObj.sprite || charObj.id)) || speakerId || '';
    if (!baseId || baseId === 'narrator' || baseId === 'narrador') {
      return { gif: '/assets/avatars/pythos_anim.gif', png: '/assets/avatars/pythos.png' };
    }
    if (baseId.startsWith('http') || baseId.startsWith('/')) {
      return {
        gif: (charObj && charObj.gif) || baseId,
        png: (charObj && charObj.png) || baseId,
      };
    }
    const clean = baseId.replace(/\.(png|gif|jpg|webp)$/i, '');
    return {
      gif: `/assets/avatars/${clean}_anim.gif`,
      png: `/assets/avatars/${clean}.png`,
    };
  }

  function setPortraitSpeaking(speaking) {
    const img = dom.storyPortraitImg;
    if (!img) return;
    const gif = img.dataset.gif;
    const png = img.dataset.png;
    const target = speaking ? gif || png : png || gif;
    if (target && img.getAttribute('src') !== target) {
      img.setAttribute('src', target);
    }
    img.classList.toggle('is-speaking', Boolean(speaking));
  }

  function renderPortrait(speakerId, charObj) {
    const img = dom.storyPortraitImg;
    if (!img) return;
    const urls = resolvePortraitUrls(speakerId, charObj);
    img.dataset.gif = urls.gif;
    img.dataset.png = urls.png;
    img.dataset.fallbackStep = '';
    img.alt = (charObj && charObj.name) || speakerId || 'Personagem';
    img.onerror = () => {
      if (!img.dataset.fallbackStep) {
        img.dataset.fallbackStep = 'png';
        img.src = urls.png;
      } else if (img.dataset.fallbackStep === 'png') {
        img.dataset.fallbackStep = 'pythos';
        img.src = '/assets/avatars/pythos.png';
      }
    };
    setPortraitSpeaking(true);
  }

  // --- Typewriter ---
  function clearTypeTimer() {
    if (typeTimer) {
      clearTimeout(typeTimer);
      typeTimer = null;
    }
  }

  function finishTypewriter() {
    clearTypeTimer();
    isTyping = false;
    if (dom.storyText) dom.storyText.textContent = fullTextBuffer;
    setPortraitSpeaking(false);
    safeCall(window.StoryAudio, 'stopVoice');
    if (dom.storyDialogueBox) dom.storyDialogueBox.classList.remove('is-typing');
  }

  function startTypewriter(text, speakerId) {
    clearTypeTimer();
    fullTextBuffer = String(text || '');
    currentSpeakerId = speakerId || 'narrator';
    if (!dom.storyText) return;

    if (prefersReducedMotion || !fullTextBuffer) {
      dom.storyText.textContent = fullTextBuffer;
      isTyping = false;
      setPortraitSpeaking(false);
      return;
    }

    dom.storyText.textContent = '';
    isTyping = true;
    if (dom.storyDialogueBox) dom.storyDialogueBox.classList.add('is-typing');
    setPortraitSpeaking(true);

    let i = 0;
    const tick = () => {
      if (!isTyping) return;
      i += 1;
      dom.storyText.textContent = fullTextBuffer.slice(0, i);
      const ch = fullTextBuffer[i - 1];
      if (sfxEnabled && ch && ch !== ' ' && i % 3 === 1) {
        safeCall(window.StoryAudio, 'playVoice', currentSpeakerId);
      }
      if (i < fullTextBuffer.length) {
        const delay =
          ch === '.' || ch === '!' || ch === '?'
            ? TYPEWRITER_MS * 5
            : ch === ','
            ? TYPEWRITER_MS * 2.5
            : TYPEWRITER_MS;
        typeTimer = setTimeout(tick, delay);
      } else {
        finishTypewriter();
      }
    };
    tick();
  }

  // --- Motor Visual Novel ---
  function findSceneIndexById(chapterData, sceneId) {
    if (!chapterData || !Array.isArray(chapterData.scenes) || !sceneId) return -1;
    return chapterData.scenes.findIndex((s) => s && s.id === sceneId);
  }

  function clearInteractivePanels() {
    if (dom.storyChoices) {
      dom.storyChoices.innerHTML = '';
      dom.storyChoices.hidden = true;
    }
    if (dom.storyMinigameMount) {
      dom.storyMinigameMount.innerHTML = '';
      dom.storyMinigameMount.hidden = true;
    }
    activeMinigame = false;
  }

  function startChapter(chapterId, startSceneId = null, startIndex = 0) {
    const data = getChapterData(chapterId);
    if (!data || !data.scenes.length) return false;
    currentChapterData = data;
    state.currentChapter = chapterId;

    let idx = 0;
    const preferredStart = startSceneId || data.startScene || null;
    if (preferredStart) {
      const found = findSceneIndexById(data, preferredStart);
      idx = found >= 0 ? found : 0;
    } else if (Number.isFinite(startIndex) && startIndex >= 0 && startIndex < data.scenes.length) {
      idx = startIndex;
    }

    switchView('play');
    renderScene(idx);
    return true;
  }

  function goToNextTarget(nextId) {
    if (!currentChapterData) return;
    if (nextId === 'END_CHAPTER' || nextId === 'CHAPTER_END') {
      completeCurrentChapter();
      return;
    }
    if (nextId && typeof nextId === 'string') {
      if (window.StoryChapters && window.StoryChapters[nextId]) {
        completeCurrentChapter(nextId);
        return;
      }
      const idx = findSceneIndexById(currentChapterData, nextId);
      if (idx >= 0) {
        renderScene(idx);
        return;
      }
    }
    if (currentScene && currentScene.ending) {
      completeCurrentChapter();
      return;
    }
    const nextIdx = state.currentSceneIndex + 1;
    if (nextIdx < currentChapterData.scenes.length) {
      renderScene(nextIdx);
    } else {
      completeCurrentChapter();
    }
  }

  function completeCurrentChapter(explicitNext = null) {
    const chId = state.currentChapter;
    if (!state.chaptersCompleted.includes(chId)) {
      state.chaptersCompleted.push(chId);
      addXp(250);
    }
    checkAchievements('chapter_complete');
    saveToServer('chapter_complete');
    renderMapTab();
    updateStats();

    const nextChapter = explicitNext || (chId === 'ch1' ? 'ch2' : null);
    const hasNext = Boolean(nextChapter && getChapterData(nextChapter));

    openModal({
      badge: 'CAPÍTULO CONCLUÍDO',
      title: (currentChapterData && currentChapterData.title) || `${chId.toUpperCase()} Completo!`,
      desc: hasNext
        ? `Excelente jornada! Você está pronto para avançar para o próximo capítulo da saga.`
        : `Você concluiu todos os capítulos disponíveis! Os Capítulos 3 a 5 chegam em breve.`,
      rewardHtml: `<p><strong>+${250} XP</strong> • Artefatos: ${state.artifacts.length}/${TOTAL_ARTIFACTS}</p>`,
      nextChapterId: hasNext ? nextChapter : null,
      nextBtnLabel: nextChapter === 'ch2' ? 'Ir para Capítulo 2 →' : 'Próximo Capítulo →',
    });
  }

  function renderChoices(choices) {
    if (!dom.storyChoices || !Array.isArray(choices) || !choices.length) return;
    dom.storyChoices.innerHTML = '';
    dom.storyChoices.hidden = false;
    if (dom.storyNextBtn) dom.storyNextBtn.hidden = true;

    choices.forEach((choice, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'story-choice-btn';
      btn.textContent = choice.label || choice.text || `Opção ${idx + 1}`;
      btn.addEventListener('click', () => {
        if (sfxEnabled) safeCall(window.StoryAudio, 'playClick');
        const key = (currentScene && currentScene.id) || `${state.currentChapter}_${state.currentSceneIndex}`;
        state.choices[key] = choice.id || choice.value || choice.label || idx;
        if (choice.flag) state.flags[choice.flag] = true;
        if (choice.xp) addXp(choice.xp);
        if (choice.artifact) awardArtifact(choice.artifact);
        if (choice.endingKey) {
          if (!state.endings.includes(choice.endingKey)) {
            state.endings.push(choice.endingKey);
            addXp(150);
          }
          checkAchievements('ending');
          saveToServer('ending');
        } else {
          saveLocalState();
        }
        goToNextTarget(choice.next);
      });
      dom.storyChoices.appendChild(btn);
    });
  }

  function renderMinigame(cfg, scene) {
    const mount = dom.storyMinigameMount;
    if (!mount) return;
    const mg = window.StoryMinigames;
    if (!mg || typeof mg.mount !== 'function') {
      if (dom.storyNextBtn) dom.storyNextBtn.hidden = false;
      return;
    }

    activeMinigame = true;
    mount.innerHTML = '';
    mount.hidden = false;
    if (dom.storyNextBtn) dom.storyNextBtn.hidden = true;

    try {
      mg.mount(mount, cfg, (result) => {
        activeMinigame = false;
        mount.hidden = true;
        const ok = result === true || (result && result.success !== false);
        if (ok) {
          addXp((result && result.xp) || cfg.xp || 80);
          if (cfg.artifact) awardArtifact(cfg.artifact);
          if (cfg.achievement) unlockAchievement(cfg.achievement, cfg.achievement);
          saveToServer('minigame');
        }
        const nextId = (result && result.next) || cfg.next || (scene && scene.next);
        goToNextTarget(nextId);
      });
    } catch (_) {
      activeMinigame = false;
      mount.hidden = true;
      if (dom.storyNextBtn) dom.storyNextBtn.hidden = false;
    }
  }

  function renderScene(index) {
    if (!currentChapterData || !currentChapterData.scenes.length) return;
    const safeIdx = Math.max(0, Math.min(index, currentChapterData.scenes.length - 1));
    const scene = currentChapterData.scenes[safeIdx];
    currentScene = scene;

    state.currentSceneIndex = safeIdx;
    state.currentSceneId = scene.id || null;
    saveLocalState();
    clearInteractivePanels();

    if (dom.storyStage && scene.bg) {
      dom.storyStage.setAttribute('data-bg', scene.bg);
    }
    if (scene.music && musicEnabled) {
      safeCall(window.StoryAudio, 'startMusic', scene.music);
    }
    if (dom.storyObjectivePill) {
      dom.storyObjectivePill.textContent =
        scene.objective || currentChapterData.objective || 'Explore o Campus João Câmara';
    }

    const speakerId = scene.speaker || scene.character || 'narrator';
    const charObj = getCharacterById(speakerId);
    if (dom.storySpeakerName) {
      dom.storySpeakerName.textContent =
        scene.speakerName || (charObj && charObj.name) || (speakerId === 'narrator' ? 'Narrador' : speakerId);
    }
    renderPortrait(speakerId, charObj);
    startTypewriter(scene.text || scene.dialogue || '', speakerId);

    if (scene.artifact) {
      awardArtifact(scene.artifact);
    }
    if (scene.endingKey) {
      if (!state.endings.includes(scene.endingKey)) {
        state.endings.push(scene.endingKey);
        addXp(200);
      }
      checkAchievements('ending');
      saveToServer('ending');
    }

    if (Array.isArray(scene.choices) && scene.choices.length > 0) {
      renderChoices(scene.choices);
    } else if (scene.minigame) {
      renderMinigame(scene.minigame, scene);
    } else if (dom.storyNextBtn) {
      dom.storyNextBtn.hidden = false;
      dom.storyNextBtn.textContent =
        safeIdx === currentChapterData.scenes.length - 1 ? 'Concluir capítulo →' : 'Continuar →';
    }

    updateStats();
  }

  function handleAdvance() {
    if (activeMinigame) return;
    if (isTyping) {
      finishTypewriter();
      return;
    }
    if (!currentScene) return;
    if (Array.isArray(currentScene.choices) && currentScene.choices.length > 0) return;
    if (currentScene.minigame) return;
    if (sfxEnabled) safeCall(window.StoryAudio, 'playClick');
    goToNextTarget(currentScene.next);
  }

  if (dom.storyNextBtn) dom.storyNextBtn.addEventListener('click', handleAdvance);
  if (dom.storyDialogueBox) {
    dom.storyDialogueBox.addEventListener('click', (e) => {
      if (e.target && e.target.closest('button')) return;
      if (isTyping) finishTypewriter();
    });
  }

  // --- Abas ---
  function renderMapTab() {
    if (!dom.chapterGrid) return;
    const chapters = getChaptersMeta();
    dom.chapterGrid.innerHTML = chapters
      .map((ch) => {
        const id = ch.id || `ch${ch.number}`;
        const completed = state.chaptersCompleted.includes(id);
        const playable = Boolean(getChapterData(id));
        const isCurrent = state.currentChapter === id && state.currentSceneIndex > 0;
        const badge = completed
          ? '✅ Concluído'
          : playable
          ? isCurrent
            ? '▶️ Em andamento'
            : '🔓 Disponível'
          : '🔒 Em breve';
        return `
          <article class="chapter-card ${completed ? 'is-done' : ''} ${playable ? 'is-playable' : 'is-locked'}">
            <div class="chapter-card-head">
              <span class="chapter-num">CAPÍTULO ${escapeHtml(ch.number || id.replace('ch', ''))}</span>
              <span class="chapter-status">${badge}</span>
            </div>
            <h3>${escapeHtml(ch.title || id)}</h3>
            <p>${escapeHtml(ch.description || ch.teaser || 'Novos mistérios do IFJC aguardam por você.')}</p>
            ${
              playable
                ? `<button type="button" class="btn btn-gold btn-sm" data-play-ch="${escapeHtml(id)}">${
                    isCurrent ? 'Continuar' : completed ? 'Jogar novamente' : 'Jogar'
                  }</button>`
                : ''
            }
          </article>
        `;
      })
      .join('');

    dom.chapterGrid.querySelectorAll('[data-play-ch]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const chId = btn.dataset.playCh;
        const resume = state.currentChapter === chId && state.currentSceneIndex > 0;
        startChapter(chId, resume ? state.currentSceneId : null, resume ? state.currentSceneIndex : 0);
      });
    });
  }

  function renderArtifactsTab() {
    if (!dom.artifactGrid) return;
    const list = getArtifactsList();
    if (!list.length) {
      dom.artifactGrid.innerHTML = `<p class="story-empty">Você coletou ${state.artifacts.length}/${TOTAL_ARTIFACTS} artefatos até agora.</p>`;
      return;
    }
    dom.artifactGrid.innerHTML = list
      .map((art) => {
        const unlocked = state.artifacts.includes(art.id);
        return `
          <article class="artifact-card ${unlocked ? 'is-unlocked' : 'is-locked'}">
            <div class="artifact-icon" aria-hidden="true">${unlocked ? escapeHtml(art.icon || '💎') : '❓'}</div>
            <h4>${unlocked ? escapeHtml(art.name || art.id) : 'Artefato Bloqueado'}</h4>
            <p>${unlocked ? escapeHtml(art.description || art.lore || '') : 'Avance na saga para desbloquear esta relíquia.'}</p>
          </article>
        `;
      })
      .join('');
  }

  function renderCodexTab() {
    if (!dom.codexGrid) return;
    const list = getCharactersList();
    if (!list.length) {
      dom.codexGrid.innerHTML = '<p class="story-empty">Enciclopédia dos 13 personagens carregando...</p>';
      return;
    }
    dom.codexGrid.innerHTML = list
      .map((c) => {
        const urls = resolvePortraitUrls(c.id, c);
        return `
          <article class="codex-card">
            <div class="codex-portrait-wrap">
              <img src="${escapeHtml(urls.png)}" alt="${escapeHtml(c.name || c.id)}" loading="lazy" onerror="this.src='/assets/avatars/pythos.png'" />
            </div>
            <div class="codex-body">
              <h4>${escapeHtml(c.name || c.id)}</h4>
              ${c.role || c.title ? `<span class="codex-role">${escapeHtml(c.role || c.title)}</span>` : ''}
              ${c.bio ? `<p class="codex-bio">${escapeHtml(c.bio)}</p>` : ''}
              ${c.power ? `<p class="codex-power"><strong>Poder:</strong> ${escapeHtml(c.power)}</p>` : ''}
              ${c.quote ? `<blockquote class="codex-quote">“${escapeHtml(c.quote)}”</blockquote>` : ''}
            </div>
          </article>
        `;
      })
      .join('');
  }

  function renderAchievementsTab() {
    if (!dom.achievementsGrid) return;
    const list = getAchievementsList();
    const fallback = [
      { id: 'first_artifact', icon: '💎', title: 'Primeiro Artefato', desc: 'Encontre seu primeiro artefato.' },
      { id: 'collector_5', icon: '🎒', title: 'Colecionador do IFJC', desc: 'Reúna 5 artefatos.' },
      { id: 'all_artifacts', icon: '👑', title: 'Mestre dos 13', desc: 'Desbloqueie todos os 13 artefatos.' },
      { id: 'clear_ch1', icon: '🚪', title: 'Portão Desvendado', desc: 'Conclua o Capítulo 1.' },
      { id: 'clear_ch2', icon: '🔁', title: 'Quebrador de Loops', desc: 'Conclua o Capítulo 2.' },
      { id: 'first_ending', icon: '🌟', title: 'Caminho Traçado', desc: 'Alcance um final alternativo.' },
      { id: 'multi_ending', icon: '🧭', title: 'Explorador de Finais', desc: 'Descubra 2 ou mais finais.' },
      { id: 'minigame_win', icon: '🎮', title: 'Mente Rápida', desc: 'Vença um minigame narrativo.' },
      { id: 'curious_mind', icon: '⚡', title: 'Curioso Sem Freio', desc: 'Leia o Codex dos 13 personagens.' },
      { id: 'legend_ifjc', icon: '🏆', title: 'Lenda 2027.1', desc: 'Entre no Top 3 do Ranking da Turma.' },
    ];
    const items = list.length ? list : fallback;
    dom.achievementsGrid.innerHTML = items
      .map((a) => {
        const unlocked = state.achievements.includes(a.id);
        return `
          <article class="ach-card ${unlocked ? 'is-unlocked' : 'is-locked'}">
            <span class="ach-icon" aria-hidden="true">${unlocked ? escapeHtml(a.icon || '🏅') : '🔒'}</span>
            <div>
              <h4>${escapeHtml(a.title || a.name || a.id)}</h4>
              <p>${escapeHtml(a.desc || a.description || '')}</p>
            </div>
          </article>
        `;
      })
      .join('');
  }

  function renderAllTabs() {
    renderMapTab();
    renderArtifactsTab();
    renderCodexTab();
    renderAchievementsTab();
  }

  // --- Ranking ---
  async function loadLeaderboard() {
    if (!dom.storyRankList) return;
    dom.storyRankList.innerHTML = '<li class="rank-loading">Carregando ranking da turma...</li>';
    try {
      const res = await fetch('/api/games/story/leaderboard', { cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      const rows = Array.isArray(data)
        ? data
        : Array.isArray(data.leaderboard)
        ? data.leaderboard
        : Array.isArray(data.entries)
        ? data.entries
        : [];
      if (!rows.length) {
        dom.storyRankList.innerHTML = '<li class="rank-empty">Nenhum explorador no ranking ainda. Seja o primeiro!</li>';
        return;
      }
      const medals = ['🥇', '🥈', '🥉'];
      dom.storyRankList.innerHTML = rows
        .map((row, idx) => {
          const name = row.player_name || row.name || 'Calouro(a)';
          const arts =
            row.artifacts_count != null
              ? row.artifacts_count
              : Array.isArray(row.artifacts)
              ? row.artifacts.length
              : 0;
          const chs =
            row.chapters_count != null
              ? row.chapters_count
              : Array.isArray(row.chapters_completed)
              ? row.chapters_completed.length
              : 0;
          const xp = Number(row.xp || 0);
          const pos = idx < 3 ? medals[idx] : `#${idx + 1}`;
          return `
            <li class="rank-row ${idx < 3 ? 'is-top' : ''}">
              <span class="rank-pos">${pos}</span>
              <span class="rank-name">${escapeHtml(name)}</span>
              <span class="rank-stat">💎 ${arts}/${TOTAL_ARTIFACTS}</span>
              <span class="rank-stat">📖 ${chs}/${TOTAL_CHAPTERS}</span>
              <span class="rank-xp">${xp} XP</span>
            </li>
          `;
        })
        .join('');
    } catch (_) {
      dom.storyRankList.innerHTML = '<li class="rank-empty">Não foi possível carregar o ranking agora.</li>';
    }
  }

  // --- API Pública ---
  window.StoryEngine = {
    getState: () => ({ ...state }),
    startChapter,
    renderScene,
    switchView,
    awardArtifact,
    unlockAchievement,
    syncFromServer,
    saveToServer,
    loadLeaderboard,
    getShareText: buildShareText,
  };

  // --- Inicialização ---
  function init() {
    syncAudioSettings();
    updateStats();
    renderAllTabs();
    switchView('hub');

    const savedName = getPlayerName();
    if (savedName) {
      syncFromServer(savedName);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
