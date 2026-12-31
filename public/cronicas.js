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
  const STORAGE_KEY_8BIT = 'cronicas_8bit_progress_v3';
  const STORAGE_KEY_PLAYER_ID = 'cronicas_player_id';
  const STORAGE_KEY_PREVIEW = 'infojc_story_preview';
  const STORAGE_KEY_PREVIEW_EXP = 'infojc_story_preview_exp';
  const PREVIEW_TTL_MS = 24 * 60 * 60 * 1000;
  const SHARE_URL = 'https://infojc-calouros-2027.vercel.app/cronicas';
  const TOTAL_ARTIFACTS = 13;
  const TOTAL_CHAPTERS = 5;
  const TOTAL_ENIGMAS = 8;
  const TOTAL_EGGS = 5;
  const TOTAL_SAGA_PHASES = 6; // Prólogo (ch0) + Capítulos 1 a 5
  const XP_PER_LEVEL = 500;
  const TYPEWRITER_MS = 22;

  function getPreviewKey() {
    try {
      const q = new URLSearchParams(window.location.search).get('preview');
      if (q) {
        localStorage.setItem(STORAGE_KEY_PREVIEW, q);
        localStorage.setItem(STORAGE_KEY_PREVIEW_EXP, String(Date.now() + PREVIEW_TTL_MS));
        return q;
      }
      const exp = Number(localStorage.getItem(STORAGE_KEY_PREVIEW_EXP) || 0);
      if (!exp || Date.now() > exp) {
        localStorage.removeItem(STORAGE_KEY_PREVIEW);
        localStorage.removeItem(STORAGE_KEY_PREVIEW_EXP);
        return '';
      }
      return localStorage.getItem(STORAGE_KEY_PREVIEW) || '';
    } catch (_) {
      return '';
    }
  }

  function buildGameUrl(chapterId) {
    const ch = chapterId || 'ch0';
    const pv = getPreviewKey();
    const params = new URLSearchParams({ chapter: ch });
    if (pv) params.set('preview', pv);
    return `/cronicas/index.html?${params.toString()}`;
  }

  const CH2_RELEASE_MS = Date.parse('2027-01-09T09:00:00-03:00');
  let ch2ServerReleased = null;
  let ch2ServerOffsetMs = 0;
  let ch2CountdownTimer = null;

  function isCh2Released() {
    if (ch2ServerReleased === true) return true;
    const nowMs = Date.now() + ch2ServerOffsetMs;
    if (ch2ServerReleased === false) return nowMs >= CH2_RELEASE_MS;
    return Date.now() >= CH2_RELEASE_MS;
  }

  function formatCh2Countdown() {
    const rem = Math.max(0, Math.floor((CH2_RELEASE_MS - (Date.now() + ch2ServerOffsetMs)) / 1000));
    const d = Math.floor(rem / 86400);
    const h = Math.floor((rem % 86400) / 3600);
    const m = Math.floor((rem % 3600) / 60);
    const s = rem % 60;
    const pad = (n) => String(n).padStart(2, '0');
    return d > 0 ? `${d}d ${pad(h)}h ${pad(m)}m ${pad(s)}s` : `${pad(h)}h ${pad(m)}m ${pad(s)}s`;
  }

  function updateCh2CountdownEls() {
    const text = isCh2Released() ? 'Liberado!' : formatCh2Countdown();
    document.querySelectorAll('[data-ch2-countdown]').forEach((el) => {
      el.textContent = text;
    });
  }

  function syncCh2ReleaseStatus() {
    const pv = getPreviewKey();
    const url = '/api/games/story/release' + (pv ? `?preview=${encodeURIComponent(pv)}` : '');
    fetch(url, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data || typeof data !== 'object') return;
        ch2ServerReleased = Boolean(data.ch2_released);
        if (typeof data.ch2_seconds_left === 'number') {
          ch2ServerOffsetMs = CH2_RELEASE_MS - data.ch2_seconds_left * 1000 - Date.now();
        }
        updateCh2CountdownEls();
        renderMapTab();
        updateStats();
      })
      .catch(() => {});

    if (!ch2CountdownTimer) {
      ch2CountdownTimer = setInterval(() => {
        updateCh2CountdownEls();
        if (!ch2ServerReleased && isCh2Released()) {
          ch2ServerReleased = true;
          renderMapTab();
          updateStats();
        }
      }, 1000);
    }
  }

  function get8BitPlayerId() {
    try {
      return localStorage.getItem(STORAGE_KEY_PLAYER_ID) || '';
    } catch (_) {
      return '';
    }
  }

  function compute8BitXp(raw) {
    if (!raw || typeof raw !== 'object') return 0;
    const enigmas = Array.isArray(raw.enigmas_resolvidos) ? raw.enigmas_resolvidos.length : 0;
    const clues = Array.isArray(raw.pistas) ? raw.pistas.length : 0;
    const eggs = Array.isArray(raw.easterEggs) ? raw.easterEggs.length : 0;
    const inv = Array.isArray(raw.inventory) ? raw.inventory.length : 0;
    const done = Array.isArray(raw.completedChapters) ? raw.completedChapters.length : (Array.isArray(raw.sharedChapters) ? raw.sharedChapters.length : 0);
    const calc = enigmas * 150 + clues * 35 + eggs * 100 + inv * 80 + done * 250;
    return Math.max(Number(raw.xp) || 0, calc);
  }

  const ITEM_TO_CODEX_ARTIFACT = {
    cracha_lab: 'chave_lab01',
    bilhete_cifra: 'fita_dourada',
    chave_armario: 'xicara_obsidiana',
    cabo_rede: 'antena_turma',
    cartao_hex: 'prisma_logico',
    egg_infojc_cafe: 'xicara_obsidiana',
    egg_infojc_css: 'pincel_neon',
    ch0_porta_corredor: 'bussola_livre',
    ch1_reles_logicos: 'xadrez_real',
    ch2_matriz_subpixel: 'regua_prata',
    ch2_assinatura_espelho: 'reliquia_pythos',
  };

  let liveEggsCount = 0;
  function merge8BitProgressIntoState(raw) {
    if (!raw || typeof raw !== 'object') return false;
    let changed = false;
    const validArtifactIds = new Set(getArtifactsList().map((a) => a.id));
    const mapArtifact = (rawId) => {
      if (!rawId) return null;
      if (validArtifactIds.has(rawId)) return rawId;
      return ITEM_TO_CODEX_ARTIFACT[rawId] || null;
    };

    const enigmas = Array.isArray(raw.enigmas_resolvidos) ? raw.enigmas_resolvidos : [];
    enigmas.forEach((id) => {
      if (id && !state.enigmasSolved.includes(id)) {
        state.enigmasSolved.push(id);
        changed = true;
      }
      const artId = mapArtifact(id);
      if (artId && !state.artifacts.includes(artId)) {
        state.artifacts.push(artId);
        changed = true;
      }
    });
    const clues = normalizeClues(Array.isArray(raw.pistas) ? raw.pistas : []);
    clues.forEach((c) => {
      if (!state.clues.some((x) => x.id === c.id)) {
        state.clues.push(c);
        changed = true;
      }
    });
    const inv = Array.isArray(raw.inventory) ? raw.inventory : [];
    inv.forEach((it) => {
      const aid = typeof it === 'string' ? it : (it && it.id);
      const mapped = mapArtifact(aid);
      if (mapped && !state.artifacts.includes(mapped)) {
        state.artifacts.push(mapped);
        changed = true;
      }
    });
    const eggs = Array.isArray(raw.easterEggs) ? raw.easterEggs : [];
    eggs.forEach((eg) => {
      const eid = typeof eg === 'string' ? eg : (eg && eg.id);
      const mapped = mapArtifact(eid);
      if (mapped && !state.artifacts.includes(mapped)) {
        state.artifacts.push(mapped);
        changed = true;
      }
    });
    if (eggs.length !== liveEggsCount) {
      liveEggsCount = eggs.length;
      changed = true;
    }
    const shared = Array.isArray(raw.sharedChapters) ? raw.sharedChapters : [];
    const completed = Array.isArray(raw.completedChapters) ? raw.completedChapters : [];
    const rooms = Array.isArray(raw.unlockedRooms) ? raw.unlockedRooms : [];
    const ch0Done = shared.includes('prologo') || completed.includes('ch0') || enigmas.includes('ch0_porta_corredor') || rooms.includes('corridor') || rooms.includes('lab01');
    const ch1Done = shared.includes('cap1') || completed.includes('ch1') || enigmas.includes('ch1_reles_logicos') || rooms.includes('server');
    const ch2Done = shared.includes('cap2') || completed.includes('ch2') || enigmas.includes('ch2_assinatura_espelho');
    if (ch0Done && !state.chaptersCompleted.includes('ch0')) {
      state.chaptersCompleted.push('ch0');
      state.tutorialDone = true;
      changed = true;
    }
    if (ch1Done && !state.chaptersCompleted.includes('ch1')) {
      state.chaptersCompleted.push('ch1');
      changed = true;
    }
    if (ch2Done && !state.chaptersCompleted.includes('ch2')) {
      state.chaptersCompleted.push('ch2');
      changed = true;
    }
    // Remove quaisquer IDs legados crus não mapeados no Codex para manter contador == cards acesos
    if (validArtifactIds.size > 0) {
      const cleaned = state.artifacts.filter((id) => validArtifactIds.has(id));
      if (cleaned.length !== state.artifacts.length) {
        state.artifacts = cleaned;
        changed = true;
      }
    }
    const newXp = compute8BitXp(raw);
    if (newXp > state.xp) {
      state.xp = newXp;
      changed = true;
    }
    if (changed) {
      checkAchievements('sync_8bit');
      saveLocalState();
    }
    return changed;
  }

  function sync8BitLocal() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_8BIT);
      if (raw) return merge8BitProgressIntoState(JSON.parse(raw));
    } catch (_) {}
    return false;
  }

  async function sync8BitFromServer() {
    const pid = get8BitPlayerId();
    if (!pid) return false;
    const pv = getPreviewKey();
    const headers = { 'X-Player-Id': pid };
    if (pv) headers['X-Story-Preview'] = pv;
    const url = '/api/cronicas/progress?player_id=' + encodeURIComponent(pid) + (pv ? '&preview=' + encodeURIComponent(pv) : '');
    try {
      const res = await fetch(url, { headers, cache: 'no-store' });
      if (!res.ok) return false;
      const data = await res.json();
      const prog = data && data.progress;
      if (prog) {
        const changed = merge8BitProgressIntoState(prog);
        if (changed) {
          updateStats();
          renderAllTabs();
          renderDossier(dom.dossierSearch ? dom.dossierSearch.value : '');
        }
        return changed;
      }
    } catch (_) {}
    return false;
  }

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

  function generateSessionId() {
    try {
      if (window.crypto && typeof window.crypto.randomUUID === 'function') {
        return window.crypto.randomUUID();
      }
    } catch (_) {}
    return `sess_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
  }

  function normalizeClues(arr) {
    const out = [];
    const seen = new Set();
    if (!Array.isArray(arr)) return out;
    for (const item of arr) {
      if (!item || typeof item !== 'object') continue;
      const id = String(item.id || item.key || '').trim();
      if (!id || seen.has(id)) continue;
      seen.add(id);
      out.push({
        id,
        title: String(item.title || id).trim(),
        text: String(item.text || item.description || '').trim(),
        chapter: String(item.chapter || 'ch0').trim(),
        sceneId: item.sceneId ? String(item.sceneId) : null,
      });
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
    btnOpenDossier: $('btn-open-dossier'),
    dossierCountBadge: $('dossier-count-badge'),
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
    statLevelLabel: $('stat-level-label'),
    statXpLabel: $('stat-xp-label'),
    statXpFill: $('stat-xp-fill'),
    statSagaLabel: $('stat-saga-label'),
    statSagaFill: $('stat-saga-fill'),
    statArtifacts: $('stat-artifacts'),
    statEnigmas: $('stat-enigmas'),
    statEggs: $('stat-eggs'),
    statChapters: $('stat-chapters'),
    btnHeroStart: $('btn-hero-start'),
    btnHeroDossier: $('btn-hero-dossier'),
    chapterGrid: $('chapter-grid'),

    btnBackHub: $('btn-back-hub'),
    btnPlayDossier: $('btn-play-dossier'),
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
    storyEnigmaMount: $('story-enigma-mount'),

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

    dossierModal: $('story-dossier-modal'),
    dossierClose: $('story-dossier-close'),
    dossierSearch: $('story-dossier-search'),
    dossierList: $('story-dossier-list'),
    clueToast: $('story-clue-toast'),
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
    if (Array.isArray(raw) && raw.length) {
      return raw.map((val, idx) => {
        const obj = val && typeof val === 'object' ? val : {};
        const id = obj.id || obj.key || `ch${obj.num != null ? obj.num : obj.number != null ? obj.number : idx}`;
        const number = obj.num != null ? obj.num : obj.number != null ? obj.number : parseInt(String(id).replace(/\D/g, ''), 10) || 0;
        return { ...obj, id, number };
      });
    }
    if (raw && typeof raw === 'object') {
      return Object.entries(raw)
        .map(([key, val]) => {
          const obj = val && typeof val === 'object' ? val : {};
          const id = obj.id || obj.key || (/^\d+$/.test(key) ? `ch${key}` : key);
          const number = obj.num != null ? obj.num : obj.number != null ? obj.number : (/^\d+$/.test(key) ? Number(key) : parseInt(String(id).replace(/\D/g, ''), 10) || 0);
          return { ...obj, id, number };
        })
        .sort((a, b) => a.number - b.number);
    }
    return [
      { id: 'ch0', number: 0, title: 'Prólogo: 23h57 — O Eco no Terminal', description: 'Tutorial investigativo sob tempestade no pátio do Campus João Câmara.' },
      { id: 'ch1', number: 1, title: 'Capítulo 1: O Sinal da Meia-Noite', description: 'Seu primeiro dia no Campus João Câmara começa com um sinal misterioso no laboratório.' },
      { id: 'ch2', number: 2, title: 'Capítulo 2: O Labirinto dos Dados', description: 'Algo prendeu os sistemas do IFJC em repetição. Quebre o loop com a turma!' },
      { id: 'ch3', number: 3, title: 'Capítulo 3: A Ponte da Matrícula', teaser: 'Em breve — Desvende os registros da turma.' },
      { id: 'ch4', number: 4, title: 'Capítulo 4: Noite da SEMADEC', teaser: 'Em breve — Um surto ameaça o placar oficial.' },
      { id: 'ch5', number: 5, title: 'Capítulo 5: O Primeiro Commit Eterno', teaser: 'Em breve — O clímax da turma INFOJC 2027.1.' },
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
      version: 2,
      sessionId: generateSessionId(),
      tutorialDone: false,
      currentChapter: 'ch0',
      currentSceneId: null,
      currentSceneIndex: 0,
      artifacts: [],
      clues: [],
      enigmasSolved: [],
      chaptersCompleted: [],
      endings: [],
      achievements: [],
      choices: {},
      flags: {},
      xp: 0,
      updatedAt: null,
    };
  }

  function hasVeteranProgress(raw) {
    if (!raw || typeof raw !== 'object') return false;
    const done = uniqueStrings(raw.chaptersCompleted || raw.chapters_completed);
    const arts = uniqueStrings(raw.artifacts);
    const cur = typeof raw.currentChapter === 'string'
      ? raw.currentChapter
      : typeof raw.current_chapter === 'string'
        ? raw.current_chapter
        : '';
    const idx = Number(raw.currentSceneIndex || raw.current_scene_index || 0);
    return (
      done.includes('ch1') ||
      done.includes('ch2') ||
      arts.length > 0 ||
      ((cur === 'ch1' || cur === 'ch2') && idx > 0)
    );
  }

  function sanitizeState(raw) {
    const base = createDefaultState();
    if (!raw || typeof raw !== 'object') return base;
    const chaptersCompleted = uniqueStrings(raw.chaptersCompleted || raw.chapters_completed);
    const veteran = hasVeteranProgress(raw);
    const tutorialDone = Boolean(
      raw.tutorialDone ||
        raw.tutorial_done ||
        chaptersCompleted.includes('ch0') ||
        (raw.flags && raw.flags.tutorialDone)
    );
    const rawChapter =
      typeof raw.currentChapter === 'string' && raw.currentChapter
        ? raw.currentChapter
        : typeof raw.current_chapter === 'string' && raw.current_chapter
          ? raw.current_chapter
          : '';
    const defaultChapter = veteran && !rawChapter ? 'ch1' : base.currentChapter;
    const totalXp =
      raw.xp != null
        ? raw.xp
        : raw.total_xp != null
          ? raw.total_xp
          : 0;
    return {
      version: 2,
      sessionId:
        typeof raw.sessionId === 'string' && raw.sessionId
          ? raw.sessionId
          : typeof raw.session_id === 'string' && raw.session_id
            ? raw.session_id
            : base.sessionId,
      tutorialDone,
      currentChapter: rawChapter || defaultChapter,
      currentSceneId:
        typeof raw.currentSceneId === 'string'
          ? raw.currentSceneId
          : typeof raw.current_scene_id === 'string'
            ? raw.current_scene_id
            : null,
      currentSceneIndex: Number.isFinite(Number(raw.currentSceneIndex ?? raw.current_scene_index))
        ? Math.max(0, Number(raw.currentSceneIndex ?? raw.current_scene_index))
        : 0,
      artifacts: uniqueStrings(raw.artifacts),
      clues: normalizeClues(raw.clues),
      enigmasSolved: uniqueStrings(raw.enigmasSolved || raw.enigmas_solved),
      chaptersCompleted,
      endings: uniqueStrings(raw.endings),
      achievements: uniqueStrings(raw.achievements),
      choices: raw.choices && typeof raw.choices === 'object' && !Array.isArray(raw.choices) ? { ...raw.choices } : {},
      flags: raw.flags && typeof raw.flags === 'object' && !Array.isArray(raw.flags) ? { ...raw.flags } : {},
      xp: Number.isFinite(Number(totalXp)) ? Math.max(0, Math.round(Number(totalXp))) : 0,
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

  function mergeClues(localClues, remoteClues) {
    return normalizeClues([...(Array.isArray(localClues) ? localClues : []), ...(Array.isArray(remoteClues) ? remoteClues : [])]);
  }

  function mergeStates(local, remote) {
    const l = sanitizeState(local);
    const r = sanitizeState(remote);
    const lTime = l.updatedAt ? Date.parse(l.updatedAt) || 0 : 0;
    const rTime = r.updatedAt ? Date.parse(r.updatedAt) || 0 : 0;
    const preferRemote = rTime > lTime;

    return {
      version: 2,
      sessionId: l.sessionId || r.sessionId || generateSessionId(),
      tutorialDone: Boolean(l.tutorialDone || r.tutorialDone),
      currentChapter: preferRemote ? r.currentChapter : l.currentChapter,
      currentSceneId: preferRemote ? r.currentSceneId : l.currentSceneId,
      currentSceneIndex: preferRemote ? r.currentSceneIndex : l.currentSceneIndex,
      artifacts: uniqueStrings([...l.artifacts, ...r.artifacts]),
      clues: mergeClues(l.clues, r.clues),
      enigmasSolved: uniqueStrings([...l.enigmasSolved, ...r.enigmasSolved]),
      chaptersCompleted: uniqueStrings([...l.chaptersCompleted, ...r.chaptersCompleted]),
      endings: uniqueStrings([...l.endings, ...r.endings]),
      achievements: uniqueStrings([...l.achievements, ...r.achievements]),
      choices: { ...r.choices, ...l.choices },
      flags: { ...r.flags, ...l.flags },
      xp: Math.max(l.xp, r.xp),
      updatedAt: new Date(Math.max(lTime, rTime, Date.now())).toISOString(),
    };
  }

  function getChapterUnlocked() {
    if (isCh2Released() && (state.chaptersCompleted.includes('ch2') || state.chaptersCompleted.includes('ch1'))) return 2;
    if (state.tutorialDone || state.chaptersCompleted.includes('ch0') || hasVeteranProgress(state)) return 1;
    return 0;
  }

  function isChapterUnlocked(chId) {
    if (chId === 'ch0') return true;
    if (!getChapterData(chId)) return false;
    if (chId === 'ch2' && !isCh2Released()) return false;
    if (hasVeteranProgress(state)) return true;
    if (chId === 'ch1') return Boolean(state.tutorialDone || state.chaptersCompleted.includes('ch0'));
    if (chId === 'ch2') return state.chaptersCompleted.includes('ch1') || state.chaptersCompleted.includes('ch2');
    return true;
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
  let activeEnigma = false;
  let enigmaHandle = null;
  let toastTimer = null;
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
    if (
      Array.isArray(payload.artifacts) ||
      Array.isArray(payload.chaptersCompleted) ||
      Array.isArray(payload.chapters_completed) ||
      Array.isArray(payload.clues) ||
      typeof payload.xp === 'number' ||
      typeof payload.total_xp === 'number'
    ) {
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
    const chapterUnlocked = getChapterUnlocked();
    try {
      const res = await fetch('/api/games/story/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          player_name: playerName,
          session_id: state.sessionId,
          reason,
          chapter_unlocked: chapterUnlocked,
          tutorial_done: Boolean(state.tutorialDone),
          chapters_completed: state.chaptersCompleted,
          chapters_count: state.chaptersCompleted.length,
          enigmas_solved: state.enigmasSolved,
          clues: state.clues,
          artifacts: state.artifacts,
          artifacts_count: state.artifacts.length,
          endings: state.endings,
          achievements: state.achievements,
          total_xp: state.xp,
          xp: state.xp,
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

  // --- Toast não-bloqueante (Pistas & Artefatos) ---
  function showToast({ badge = 'PISTA', title = '', desc = '', icon = '📓', kind = 'clue', duration = 4200 } = {}) {
    const el = dom.clueToast;
    if (!el) return;
    if (toastTimer) {
      clearTimeout(toastTimer);
      toastTimer = null;
    }
    el.className = `story-clue-toast is-${kind}`;
    el.innerHTML = `
      <div class="story-clue-toast-icon" aria-hidden="true">${escapeHtml(icon)}</div>
      <div class="story-clue-toast-body">
        <span class="story-clue-toast-badge">${escapeHtml(badge)}</span>
        <strong class="story-clue-toast-title">${escapeHtml(title)}</strong>
        ${desc ? `<p class="story-clue-toast-desc">${escapeHtml(desc)}</p>` : ''}
      </div>
      <button type="button" class="story-clue-toast-close" aria-label="Fechar aviso">×</button>
    `;
    const closeBtn = el.querySelector('.story-clue-toast-close');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        el.hidden = true;
        if (toastTimer) {
          clearTimeout(toastTimer);
          toastTimer = null;
        }
      });
    }
    el.hidden = false;
    toastTimer = setTimeout(() => {
      if (dom.clueToast) dom.clueToast.hidden = true;
      toastTimer = null;
    }, duration);
  }

  // --- Dossiê de Pistas ---
  function recordClue(clueObj, chapterId, sceneId = null) {
    if (!clueObj || typeof clueObj !== 'object') return false;
    const id = String(clueObj.id || clueObj.key || '').trim();
    if (!id) return false;
    if (state.clues.some((c) => c.id === id)) return false;

    const entry = {
      id,
      title: String(clueObj.title || id).trim(),
      text: String(clueObj.text || clueObj.description || '').trim(),
      chapter: String(clueObj.chapter || chapterId || state.currentChapter || 'ch0').trim(),
      sceneId: sceneId || (currentScene && currentScene.id) || null,
    };
    state.clues.push(entry);
    updateStats();
    renderDossier(dom.dossierSearch ? dom.dossierSearch.value : '');

    if (sfxEnabled) safeCall(window.StoryAudio, 'playClue');
    safeCall(window.StoryFX, 'pulseClue');
    if (dom.storyStage) {
      dom.storyStage.classList.remove('is-clue-pulse');
      void dom.storyStage.offsetWidth;
      dom.storyStage.classList.add('is-clue-pulse');
      setTimeout(() => dom.storyStage && dom.storyStage.classList.remove('is-clue-pulse'), 800);
    }

    showToast({
      badge: 'NOVA PISTA NO DOSSIÊ',
      title: entry.title,
      desc: entry.text.length > 110 ? `${entry.text.slice(0, 107)}…` : entry.text,
      icon: '📓',
      kind: 'clue',
      duration: 5000,
    });

    checkAchievements('clue');
    saveToServer('clue');
    return true;
  }

  function getChapterDisplayLabel(chId) {
    const meta = getChaptersMeta().find((c) => c.id === chId);
    if (meta && meta.title) return meta.title;
    if (chId === 'ch0') return 'Prólogo: 23h57 — O Eco no Terminal';
    return String(chId || 'OUTROS').toUpperCase();
  }

  function renderDossier(query = '') {
    if (!dom.dossierList) return;
    const q = String(query || '').trim().toLowerCase();
    const filtered = q
      ? state.clues.filter((c) => {
          const chLabel = getChapterDisplayLabel(c.chapter).toLowerCase();
          return (
            c.title.toLowerCase().includes(q) ||
            c.text.toLowerCase().includes(q) ||
            c.chapter.toLowerCase().includes(q) ||
            chLabel.includes(q)
          );
        })
      : state.clues;

    if (!state.clues.length) {
      dom.dossierList.innerHTML =
        '<p class="story-empty">Nenhuma pista catalogada ainda. Explore o Prólogo e os capítulos para registrar evidências aqui.</p>';
      return;
    }
    if (!filtered.length) {
      dom.dossierList.innerHTML = `<p class="story-empty">Nenhuma pista encontrada para “${escapeHtml(query)}”.</p>`;
      return;
    }

    const groups = new Map();
    for (const clue of filtered) {
      const key = clue.chapter || 'ch0';
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(clue);
    }

    const order = Array.from(groups.keys()).sort((a, b) => {
      const na = parseInt(String(a).replace(/\D/g, ''), 10);
      const nb = parseInt(String(b).replace(/\D/g, ''), 10);
      if (Number.isFinite(na) && Number.isFinite(nb)) return na - nb;
      return String(a).localeCompare(String(b));
    });

    dom.dossierList.innerHTML = order
      .map((chId) => {
        const items = groups.get(chId) || [];
        return `
          <section class="dossier-group">
            <h3 class="dossier-group-title">${escapeHtml(getChapterDisplayLabel(chId))} <span>(${items.length})</span></h3>
            <div class="dossier-group-items">
              ${items
                .map(
                  (c) => `
                  <article class="dossier-clue-card">
                    <h4>${escapeHtml(c.title)}</h4>
                    <p>${escapeHtml(c.text)}</p>
                  </article>
                `
                )
                .join('')}
            </div>
          </section>
        `;
      })
      .join('');
  }

  function openDossier() {
    if (!dom.dossierModal) return;
    renderDossier(dom.dossierSearch ? dom.dossierSearch.value : '');
    dom.dossierModal.hidden = false;
    if (sfxEnabled) safeCall(window.StoryAudio, 'playClick');
    if (dom.dossierSearch) {
      setTimeout(() => {
        try { dom.dossierSearch.focus(); } catch (_) {}
      }, 40);
    }
  }

  function closeDossier() {
    if (dom.dossierModal) dom.dossierModal.hidden = true;
  }

  if (dom.dossierModal) {
    dom.dossierModal.querySelectorAll('[data-dossier-close]').forEach((el) => {
      el.addEventListener('click', closeDossier);
    });
  }
  if (dom.dossierSearch) {
    dom.dossierSearch.addEventListener('input', () => {
      renderDossier(dom.dossierSearch.value);
    });
  }
  if (dom.btnOpenDossier) dom.btnOpenDossier.addEventListener('click', openDossier);
  if (dom.btnHeroDossier) dom.btnHeroDossier.addEventListener('click', openDossier);
  if (dom.btnPlayDossier) dom.btnPlayDossier.addEventListener('click', openDossier);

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

    showToast({
      badge: `ARTEFATO COLETADO • +${xpBonus} XP`,
      title: art.name || artifactId,
      desc: art.description || art.lore || '',
      icon: art.icon || '💎',
      kind: 'artifact',
      duration: 5200,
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
    if (sfxEnabled) safeCall(window.StoryAudio, 'playAchievement');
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

    if (state.tutorialDone || state.chaptersCompleted.includes('ch0')) unlockAchievement('tutorial_clear', 'Iniciado das 23h57');
    if (state.enigmasSolved.length >= 1) unlockAchievement('first_enigma', 'Quebrador de Cifras');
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

  // --- Smart Hero CTA ---
  function getHeroAction() {
    const ch0Done = Boolean(state.tutorialDone || state.chaptersCompleted.includes('ch0'));
    const ch1Done = state.chaptersCompleted.includes('ch1');
    const ch2Done = state.chaptersCompleted.includes('ch2');
    const veteran = hasVeteranProgress(state);

    if (!ch0Done && !veteran) {
      const resumeCh0 = state.currentChapter === 'ch0' && state.currentSceneIndex > 0;
      return {
        label: resumeCh0 ? 'Continuar Prólogo →' : 'Começar Prólogo →',
        chapterId: 'ch0',
        resume: resumeCh0,
      };
    }
    if (!ch1Done && getChapterData('ch1')) {
      const resumeCh1 = state.currentChapter === 'ch1' && state.currentSceneIndex > 0;
      return {
        label: resumeCh1 ? 'Continuar Capítulo 1 →' : 'Iniciar Capítulo 1 →',
        chapterId: 'ch1',
        resume: resumeCh1,
      };
    }
    if (!ch2Done && getChapterData('ch2') && isCh2Released()) {
      const resumeCh2 = state.currentChapter === 'ch2' && state.currentSceneIndex > 0;
      return {
        label: resumeCh2 ? 'Continuar Capítulo 2 →' : 'Iniciar Capítulo 2 →',
        chapterId: 'ch2',
        resume: resumeCh2,
      };
    }
    const sampleOnly = !getChapterData('ch1') && !getChapterData('ch2');
    return {
      label: sampleOnly ? 'Rejogar Amostra (Prólogo) →' : ch1Done && !isCh2Released() ? 'Rejogar Capítulo 1 →' : 'Explorar Novamente →',
      chapterId: ch1Done && !isCh2Released() ? 'ch1' : 'ch0',
      resume: false,
    };
  }

  if (dom.btnHeroStart) {
    dom.btnHeroStart.addEventListener('click', (e) => {
      const action = getHeroAction();
      const url = buildGameUrl(action.chapterId);
      if (dom.btnHeroStart.tagName === 'A') {
        dom.btnHeroStart.href = url;
        if (sfxEnabled) safeCall(window.StoryAudio, 'playClick');
        return;
      }
      e.preventDefault();
      if (sfxEnabled) safeCall(window.StoryAudio, 'playClick');
      window.open(url, '_blank', 'noopener');
    });
  }

  // --- HUD & Stats ---
  function updateStats() {
    const sagaIds = ['ch0', 'ch1', 'ch2', 'ch3', 'ch4', 'ch5'];
    const donePhases = sagaIds.filter((id) => state.chaptersCompleted.includes(id) || (id === 'ch0' && state.tutorialDone)).length;
    const sagaPct = Math.min(100, Math.round((donePhases / TOTAL_SAGA_PHASES) * 100));
    const level = Math.floor(state.xp / XP_PER_LEVEL) + 1;
    const xpInLevel = state.xp % XP_PER_LEVEL;
    const xpPct = Math.min(100, Math.round((xpInLevel / XP_PER_LEVEL) * 100));

    if (dom.statXp) dom.statXp.textContent = String(state.xp);
    if (dom.statSagaLabel) dom.statSagaLabel.textContent = `${donePhases}/${TOTAL_SAGA_PHASES} fases • ${sagaPct}%`;
    if (dom.statSagaFill) dom.statSagaFill.style.width = `${sagaPct}%`;
    if (dom.statLevelLabel) dom.statLevelLabel.textContent = `NÍVEL ${level} • XP`;
    if (dom.statXpLabel) dom.statXpLabel.textContent = `${xpInLevel} / ${XP_PER_LEVEL} XP (total: ${state.xp})`;
    if (dom.statXpFill) dom.statXpFill.style.width = `${xpPct}%`;
    if (dom.statArtifacts) dom.statArtifacts.textContent = `${state.artifacts.length}/${TOTAL_ARTIFACTS}`;
    if (dom.statEnigmas) dom.statEnigmas.textContent = `${state.enigmasSolved.length}/${TOTAL_ENIGMAS}`;
    if (dom.statEggs) dom.statEggs.textContent = `${liveEggsCount}/${TOTAL_EGGS}`;
    if (dom.statChapters) dom.statChapters.textContent = `${donePhases}/${TOTAL_SAGA_PHASES}`;
    if (dom.dossierCountBadge) dom.dossierCountBadge.textContent = String(state.clues.length);
    if (dom.btnHeroStart) {
      const action = getHeroAction();
      dom.btnHeroStart.textContent = action.label;
      if (dom.btnHeroStart.tagName === 'A') dom.btnHeroStart.href = buildGameUrl(action.chapterId);
    }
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

  function renderPortrait(speakerId, charObj, emotion) {
    const img = dom.storyPortraitImg;
    if (!img) return;
    const frame = img.closest('.story-portrait-frame');
    if (frame) {
      if (emotion) {
        frame.setAttribute('data-emotion', String(emotion));
      } else {
        frame.removeAttribute('data-emotion');
      }
    }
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
    if (enigmaHandle && typeof enigmaHandle.unmount === 'function') {
      try { enigmaHandle.unmount(); } catch (_) {}
      enigmaHandle = null;
    }
    if (dom.storyEnigmaMount) {
      dom.storyEnigmaMount.innerHTML = '';
      dom.storyEnigmaMount.hidden = true;
    }
    activeMinigame = false;
    activeEnigma = false;
  }

  let transitionTimer = null;
  function showTransitionCard(kicker, title, onDone) {
    let card = document.getElementById('story-transition-card');
    if (!card) {
      card = document.createElement('div');
      card.id = 'story-transition-card';
      card.className = 'story-transition-card';
      card.innerHTML = '<span class="story-transition-kicker"></span><h2 class="story-transition-title"></h2>';
      document.body.appendChild(card);
    }
    card.querySelector('.story-transition-kicker').textContent = kicker || '';
    card.querySelector('.story-transition-title').textContent = title || '';
    card.classList.add('is-visible');
    if (transitionTimer) clearTimeout(transitionTimer);
    transitionTimer = setTimeout(() => {
      card.classList.remove('is-visible');
      if (typeof onDone === 'function') onDone();
    }, 1200);
  }

  function startChapter(chapterId, startSceneId = null, startIndex = 0) {
    const data = getChapterData(chapterId);
    if (!data || !data.scenes.length) return false;
    currentChapterData = data;
    state.currentChapter = chapterId;

    let idx = 0;
    const preferredStart = startSceneId || null;
    if (preferredStart) {
      const found = findSceneIndexById(data, preferredStart);
      idx = found >= 0 ? found : 0;
    } else if (Number.isFinite(startIndex) && startIndex >= 0 && startIndex < data.scenes.length) {
      idx = startIndex;
    } else if (data.startScene) {
      const found = findSceneIndexById(data, data.startScene);
      idx = found >= 0 ? found : 0;
    }

    switchView('play');
    if (dom.storyFxCanvas) {
      safeCall(window.StoryFX, 'init', dom.storyFxCanvas);
    }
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
    const xpReward = chId === 'ch0' ? 150 : 250;
    if (chId === 'ch0') {
      state.tutorialDone = true;
      state.flags.tutorialDone = true;
    }
    if (!state.chaptersCompleted.includes(chId)) {
      state.chaptersCompleted.push(chId);
      addXp(xpReward);
    }
    if (sfxEnabled) safeCall(window.StoryAudio, 'playChapterComplete');
    safeCall(window.StoryFX, 'burstConfetti');
    checkAchievements('chapter_complete');
    saveToServer('chapter_complete');
    renderMapTab();
    updateStats();

    const defaultNext = chId === 'ch0' ? 'ch1' : chId === 'ch1' ? 'ch2' : null;
    const nextChapter = explicitNext || defaultNext;
    const nextLockedByDate = nextChapter === 'ch2' && !isCh2Released();
    const hasNext = Boolean(nextChapter && getChapterData(nextChapter) && !nextLockedByDate);

    const nextBtnLabel =
      nextChapter === 'ch1'
        ? 'Ir para Capítulo 1 →'
        : nextChapter === 'ch2'
          ? 'Ir para Capítulo 2 →'
          : 'Próximo Capítulo →';

    const isSampleComplete = chId === 'ch0' && !hasNext;
    openModal({
      badge: isSampleComplete
        ? 'AMOSTRA CONCLUÍDA'
        : chId === 'ch0'
          ? 'PRÓLOGO CONCLUÍDO'
          : 'CAPÍTULO CONCLUÍDO',
      title: (currentChapterData && currentChapterData.title) || `${chId.toUpperCase()} Completo!`,
      desc: isSampleComplete
        ? 'Você concluiu o Tutorial / Amostra! Seu progresso e suas pistas já estão salvos.'
        : hasNext
          ? chId === 'ch0'
            ? 'Calibração concluída! As portas do Laboratório 01 estão abertas para o Capítulo 1.'
            : 'Excelente jornada! Você está pronto para avançar para o próximo capítulo da saga.'
          : nextLockedByDate
            ? 'Capítulo 1 concluído! O Capítulo 2 (O Labirinto dos Dados) será liberado no dia 09/01/2027 às 09h00 (horário de Brasília).'
            : 'Você concluiu todos os capítulos disponíveis! Os Capítulos 3 a 5 chegam em breve.',
      rewardHtml: `<p><strong>+${xpReward} XP</strong> • Artefatos: ${state.artifacts.length}/${TOTAL_ARTIFACTS} • Pistas: ${state.clues.length}</p>${nextLockedByDate ? `<p>⏳ Liberação do Cap. 2: <strong data-ch2-countdown>${formatCh2Countdown()}</strong></p>` : ''}`,
      nextChapterId: hasNext ? nextChapter : null,
      nextBtnLabel,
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
        if (sfxEnabled) safeCall(window.StoryAudio, 'playChoice');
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
          const gainedXp = (result && (result.xp ?? result.bonusXp)) ?? cfg.xp ?? 80;
          addXp(gainedXp);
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

  function renderEnigma(cfg, scene) {
    const mount = dom.storyEnigmaMount;
    if (!mount) return;
    const eng = window.StoryEnigmas;
    if (!eng || typeof eng.mount !== 'function') {
      if (dom.storyNextBtn) dom.storyNextBtn.hidden = false;
      return;
    }

    activeEnigma = true;
    mount.innerHTML = '';
    mount.hidden = false;
    if (dom.storyNextBtn) dom.storyNextBtn.hidden = true;

    const context = {
      clues: state.clues.slice(),
      sessionId: state.sessionId,
      onOpenDossier: openDossier,
    };

    try {
      enigmaHandle = eng.mount(mount, cfg, context, (result) => {
        activeEnigma = false;
        enigmaHandle = null;
        mount.hidden = true;

        const enigmaId = (result && result.enigmaId) || cfg.id;
        const bypassed = Boolean(result && result.bypassed);
        const alreadySolved = enigmaId && state.enigmasSolved.includes(enigmaId);

        if (enigmaId && !alreadySolved) {
          state.enigmasSolved.push(enigmaId);
          if (!bypassed) {
            const xpAward =
              result && typeof result.xpAwarded === 'number'
                ? result.xpAwarded
                : Number(cfg.xp) || 120;
            addXp(xpAward);
          }
        }

        if (sfxEnabled) safeCall(window.StoryAudio, 'playEnigmaSolved');
        if (cfg.artifact) awardArtifact(cfg.artifact);
        if (cfg.achievement) unlockAchievement(cfg.achievement, cfg.achievement);
        checkAchievements('enigma_solved');
        saveToServer('enigma_solved');
        updateStats();

        const nextId = (result && result.next) || cfg.onSolveNext || cfg.next || (scene && scene.next);
        goToNextTarget(nextId);
      });
    } catch (_) {
      activeEnigma = false;
      enigmaHandle = null;
      mount.hidden = true;
      if (dom.storyNextBtn) dom.storyNextBtn.hidden = false;
    }
  }

  function triggerGlitchEffect() {
    if (sfxEnabled) safeCall(window.StoryAudio, 'playGlitch');
    safeCall(window.StoryFX, 'triggerGlitch');
    if (dom.storyStage && !prefersReducedMotion) {
      dom.storyStage.classList.remove('is-glitching');
      void dom.storyStage.offsetWidth;
      dom.storyStage.classList.add('is-glitching');
      setTimeout(() => {
        if (dom.storyStage) dom.storyStage.classList.remove('is-glitching');
      }, 650);
    }
  }

  function renderScene(index) {
    if (!currentChapterData || !currentChapterData.scenes.length) return;
    const safeIdx = Math.max(0, Math.min(index, currentChapterData.scenes.length - 1));
    const scene = currentChapterData.scenes[safeIdx];
    currentScene = scene;

    state.currentSceneIndex = safeIdx;
    state.currentSceneId = scene.id || null;
    if (scene.xp && scene.id && !state.flags[`xp_scene_${scene.id}`]) {
      state.flags[`xp_scene_${scene.id}`] = true;
      addXp(scene.xp);
    }
    saveLocalState();
    clearInteractivePanels();

    if (dom.storyStage && scene.bg) {
      dom.storyStage.setAttribute('data-bg', scene.bg);
      safeCall(window.StoryFX, 'setSceneBg', scene.bg);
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
    renderPortrait(speakerId, charObj, scene.emotion);
    startTypewriter(scene.text || scene.dialogue || '', speakerId);

    if (scene.glitch || scene.twist) {
      triggerGlitchEffect();
    }
    if (scene.clue) {
      recordClue(scene.clue, currentChapterData.id, scene.id);
    }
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
    } else if (scene.enigma) {
      renderEnigma(scene.enigma, scene);
    } else if (scene.minigame) {
      renderMinigame(scene.minigame, scene);
    } else if (dom.storyNextBtn) {
      dom.storyNextBtn.hidden = false;
      dom.storyNextBtn.textContent =
        safeIdx === currentChapterData.scenes.length - 1
          ? currentChapterData.id === 'ch0'
            ? 'Concluir Prólogo →'
            : 'Concluir capítulo →'
          : 'Continuar →';
    }

    updateStats();
  }

  function handleAdvance() {
    if (activeMinigame || activeEnigma) return;
    if (isTyping) {
      finishTypewriter();
      return;
    }
    if (!currentScene) return;
    if (Array.isArray(currentScene.choices) && currentScene.choices.length > 0) return;
    if (currentScene.minigame || currentScene.enigma) return;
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
        const completed = state.chaptersCompleted.includes(id) || (id === 'ch0' && state.tutorialDone);
        const playable = Boolean(getChapterData(id));
        const ch2Waiting = id === 'ch2' && !isCh2Released();
        const unlocked = playable && isChapterUnlocked(id);
        const isCurrent = state.currentChapter === id && state.currentSceneIndex > 0;
        const badge = ch2Waiting
          ? '⏳ Libera em 09/01'
          : completed
            ? '✅ Concluído'
            : unlocked
              ? isCurrent
                ? '▶️ Em andamento'
                : '🔓 Disponível'
              : playable
                ? '🔒 Conclua o Prólogo'
                : '🔒 Em breve';
        const numLabel = id === 'ch0' ? 'PRÓLOGO' : `CAPÍTULO ${escapeHtml(ch.number ?? id.replace('ch', ''))}`;
        const ctaLabel = isCurrent
          ? 'Continuar'
          : completed
            ? 'Jogar novamente'
            : id === 'ch0'
              ? 'Começar Prólogo'
              : 'Jogar';
        return `
          <article class="chapter-card ${completed && !ch2Waiting ? 'is-done' : ''} ${unlocked ? 'is-playable' : 'is-locked'}">
            <div class="chapter-card-head">
              <span class="chapter-num">${numLabel}</span>
              <span class="chapter-status">${badge}</span>
            </div>
            <h3>${escapeHtml(ch.title || id)}</h3>
            <p>${escapeHtml(ch.description || ch.teaser || 'Novos mistérios do IFJC aguardam por você.')}</p>
            ${
              ch2Waiting
                ? `<p class="chapter-countdown-note" style="margin-top:8px;font-size:.85rem;color:#fbbf24;">🔒 Libera em 09/01/2027 às 09h00: <strong data-ch2-countdown>${formatCh2Countdown()}</strong></p>`
                : unlocked
                  ? `<a href="${escapeHtml(buildGameUrl(id))}" target="_blank" rel="noopener" class="btn btn-gold btn-sm" data-play-ch="${escapeHtml(id)}">${ctaLabel} ↗</a>`
                  : ''
            }
          </article>
        `;
      })
      .join('');

    dom.chapterGrid.querySelectorAll('[data-play-ch]').forEach((el) => {
      el.addEventListener('click', () => {
        if (el.tagName === 'A') {
          el.href = buildGameUrl(el.dataset.playCh);
          return;
        }
        window.open(buildGameUrl(el.dataset.playCh), '_blank', 'noopener');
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
    const unlockedCount = items.filter((a) => state.achievements.includes(a.id)).length;
    const achPct = items.length ? Math.round((unlockedCount / items.length) * 100) : 0;

    let summaryEl = document.getElementById('ach-summary-bar');
    if (!summaryEl && dom.achievementsGrid.parentNode) {
      summaryEl = document.createElement('div');
      summaryEl.id = 'ach-summary-bar';
      summaryEl.className = 'ach-summary-bar';
      dom.achievementsGrid.parentNode.insertBefore(summaryEl, dom.achievementsGrid);
    }
    if (summaryEl) {
      summaryEl.innerHTML = `
        <div class="ach-summary-head">
          <strong>🏅 ${unlockedCount}/${items.length} conquistas desbloqueadas</strong>
          <span>${achPct}%</span>
        </div>
        <div class="wm-bar"><span style="width:${achPct}%"></span></div>
      `;
    }

    dom.achievementsGrid.innerHTML = items
      .map((a) => {
        const unlocked = state.achievements.includes(a.id);
        const xpVal = Number(a.xp) || 50;
        return `
          <article class="ach-card achievement-card ${unlocked ? 'is-unlocked' : 'is-locked'}">
            <div class="ach-icon-wrap" aria-hidden="true">
              <span class="ach-icon">${unlocked ? escapeHtml(a.icon || '🏅') : '🔒'}</span>
            </div>
            <div class="ach-body">
              <div class="ach-top-row">
                <span class="ach-status-pill ${unlocked ? 'is-open' : 'is-closed'}">${unlocked ? 'DESBLOQUEADA' : 'BLOQUEADA'}</span>
                <span class="ach-xp-pill">+${xpVal} XP</span>
              </div>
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
        dom.storyRankList.innerHTML = data.ranking_locked
          ? '<li class="rank-empty">🔒 Ranking oficial zerado! Abre na estreia em <strong>02/01/2027 às 09h00 (BRT)</strong> — testes antecipados não entram no placar.</li>'
          : '<li class="rank-empty">Nenhum explorador no ranking ainda. Seja o primeiro!</li>';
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

  // --- Atalhos de Teclado ---
  function isTypingTarget(target) {
    if (!target || typeof target !== 'object') return false;
    const tag = String(target.tagName || '').toLowerCase();
    return tag === 'input' || tag === 'textarea' || tag === 'select' || Boolean(target.isContentEditable);
  }

  document.addEventListener('keydown', (e) => {
    const typing = isTypingTarget(e.target);

    if (e.key === 'Escape') {
      if (dom.dossierModal && !dom.dossierModal.hidden) {
        e.preventDefault();
        closeDossier();
        return;
      }
      if (dom.modal && !dom.modal.hidden) {
        e.preventDefault();
        closeModal();
        return;
      }
    }

    if (typing || e.ctrlKey || e.metaKey || e.altKey) return;

    if (e.key === 'd' || e.key === 'D') {
      if (dom.dossierModal) {
        e.preventDefault();
        if (dom.dossierModal.hidden) openDossier();
        else closeDossier();
      }
      return;
    }

    const inPlayView = dom.views.play && !dom.views.play.hidden;
    const modalOpen =
      (dom.modal && !dom.modal.hidden) || (dom.dossierModal && !dom.dossierModal.hidden);
    if (inPlayView && !modalOpen && (e.key === ' ' || e.key === 'Enter')) {
      const targetTag = String((e.target && e.target.tagName) || '').toLowerCase();
      if (targetTag === 'button' || targetTag === 'a') return;
      if (!activeMinigame && !activeEnigma) {
        if (isTyping || (currentScene && !(Array.isArray(currentScene.choices) && currentScene.choices.length) && !currentScene.minigame && !currentScene.enigma)) {
          e.preventDefault();
          handleAdvance();
        }
      }
    }
  });

  // --- API Pública ---
  window.StoryEngine = {
    getState: () => ({ ...state }),
    startChapter,
    renderScene,
    switchView,
    awardArtifact,
    recordClue,
    openDossier,
    closeDossier,
    unlockAchievement,
    syncFromServer,
    saveToServer,
    loadLeaderboard,
    getShareText: buildShareText,
  };

  // --- Inicialização + Sincronização em tempo real com a aba do jogo 8-bit ---
  function refreshLiveProgress() {
    const changed = sync8BitLocal();
    if (changed) {
      updateStats();
      renderAllTabs();
      renderDossier(dom.dossierSearch ? dom.dossierSearch.value : '');
    }
    sync8BitFromServer();
  }

  function init() {
    getPreviewKey();
    syncCh2ReleaseStatus();
    syncAudioSettings();
    sync8BitLocal();
    updateStats();
    renderAllTabs();
    renderDossier('');
    switchView('hub');

    const savedName = getPlayerName();
    if (savedName) {
      syncFromServer(savedName);
    }
    sync8BitFromServer();

    window.addEventListener('storage', (e) => {
      if (e.key === STORAGE_KEY_8BIT || e.key === STORAGE_KEY_PROGRESS) {
        if (e.key === STORAGE_KEY_PROGRESS) {
          state = loadLocalState();
        }
        sync8BitLocal();
        updateStats();
        renderAllTabs();
        renderDossier(dom.dossierSearch ? dom.dossierSearch.value : '');
      }
    });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) refreshLiveProgress();
    });
    window.addEventListener('focus', refreshLiveProgress);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
