/* Crônicas do IFJC: Protocolo Espelho — Build Definitiva (HD Top-Down) */
(function () {
  'use strict';

  const W = 480;
  const H = 270;
  const RENDER_SCALE = 2; // 960x540 HD
  const STORAGE_KEY = 'cronicas_8bit_progress_v3';
  const PLAYER_ID_KEY = 'cronicas_player_id';
  const PLAYER_SPEED = 122;
  const TOTAL_STEPS = 8;
  const TOTAL_EGGS = 5;
  const PREVIEW_KEY_STORAGE = 'infojc_story_preview';
  const PREVIEW_EXP_STORAGE = 'infojc_story_preview_exp';
  const PREVIEW_TTL_MS = 24 * 60 * 60 * 1000;

  function getPreviewKey() {
    try {
      const q = new URLSearchParams(window.location.search).get('preview');
      if (q) {
        localStorage.setItem(PREVIEW_KEY_STORAGE, q);
        localStorage.setItem(PREVIEW_EXP_STORAGE, String(Date.now() + PREVIEW_TTL_MS));
        return q;
      }
      const exp = Number(localStorage.getItem(PREVIEW_EXP_STORAGE) || 0);
      if (!exp || Date.now() > exp) {
        localStorage.removeItem(PREVIEW_KEY_STORAGE);
        localStorage.removeItem(PREVIEW_EXP_STORAGE);
        return '';
      }
      return localStorage.getItem(PREVIEW_KEY_STORAGE) || '';
    } catch (_) {
      return '';
    }
  }

  function buildCompletedChapters() {
    const out = [];
    if (state.sharedChapters.includes('prologo') || state.solvedEnigmas.includes('ch0_porta_corredor') || state.unlockedRooms.includes('corridor') || state.unlockedRooms.includes('lab01')) {
      out.push('ch0');
    }
    if (state.sharedChapters.includes('cap1') || state.solvedEnigmas.includes('ch1_reles_logicos') || state.unlockedRooms.includes('server')) {
      out.push('ch1');
    }
    if (state.sharedChapters.includes('cap2') || state.solvedEnigmas.includes('ch2_assinatura_espelho')) {
      out.push('ch2');
    }
    return out;
  }

  function computeXp(completed) {
    const doneCount = Array.isArray(completed) ? completed.length : 0;
    return (
      state.solvedEnigmas.length * 150 +
      state.clues.length * 35 +
      state.easterEggs.length * 100 +
      state.inventory.length * 80 +
      doneCount * 250
    );
  }

  function currentChapterIdFromRoom(roomId) {
    if (roomId === 'campus' || roomId === 'corridor') return 'ch0';
    if (roomId === 'lab01') return 'ch1';
    return 'ch2';
  }

  const CH2_RELEASE_MS = Date.parse('2027-01-09T09:00:00-03:00');
  let ch2ServerReleased = null;
  let ch2ServerOffsetMs = 0;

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
    const pad = n => String(n).padStart(2, '0');
    return d > 0 ? `${d}d ${pad(h)}h ${pad(m)}m ${pad(s)}s` : `${pad(h)}h ${pad(m)}m ${pad(s)}s`;
  }

  async function syncCh2ReleaseStatus() {
    try {
      const pv = getPreviewKey();
      const url = '/api/games/story/release' + (pv ? `?preview=${encodeURIComponent(pv)}` : '');
      const res = await fetch(url, { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      if (!data || typeof data !== 'object') return;
      ch2ServerReleased = Boolean(data.ch2_released);
      if (typeof data.ch2_seconds_left === 'number') {
        ch2ServerOffsetMs = CH2_RELEASE_MS - data.ch2_seconds_left * 1000 - Date.now();
      }
    } catch (_) {}
  }

  function isCap1Unlocked() {
    return (
      state.solvedEnigmas.includes('ch0_porta_corredor') ||
      state.sharedChapters.includes('prologo') ||
      state.unlockedRooms.includes('corridor') ||
      state.unlockedRooms.includes('lab01')
    );
  }

  function isCap2Unlocked() {
    if (!isCh2Released()) return false;
    return (
      state.sharedChapters.includes('cap1') ||
      state.solvedEnigmas.includes('ch1_reles_logicos') ||
      state.unlockedRooms.includes('server') ||
      state.unlockedRooms.includes('gallery') ||
      state.unlockedRooms.includes('vault') ||
      state.unlockedRooms.includes('rooftop')
    );
  }

  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const gameShell = document.getElementById('game-shell');
  const gameFrame = document.querySelector('.game-frame');
  const roomFade = document.getElementById('room-fade');

  const ROOMS = Object.assign(
    {},
    window.CRONICAS_ROOMS_CH01 || {},
    window.CRONICAS_ROOMS_CH2 || {}
  );
  const ROOM_ORDER = ['campus', 'corridor', 'lab01', 'server', 'gallery', 'vault', 'rooftop'];

  // HUD
  const hudRoomName = document.getElementById('hud-room-name');
  const hudObjectiveText = document.getElementById('hud-objective-text');
  const hudStepCounter = document.getElementById('hud-step-counter');
  const hudEggsCounter = document.getElementById('hud-eggs-counter');
  const hudPlayerName = document.getElementById('hud-player-name');
  const btnChangeChar = document.getElementById('btn-change-char');
  const btnFullscreen = document.getElementById('btn-fullscreen');
  const btnAudio = document.getElementById('btn-audio');
  const volumeSlider = document.getElementById('volume-slider');
  const btnDossierDesktop = document.getElementById('btn-dossier-desktop');
  const btnDossierMobile = document.getElementById('btn-dossier-mobile');
  const hudClueCount = document.getElementById('hud-clue-count');
  const mobileClueCount = document.getElementById('mobile-clue-count');
  const invSlots = Array.from(document.querySelectorAll('#inventory-bar .inv-slot'));

  // Seleção de personagem
  const charOverlay = document.getElementById('char-select-overlay');
  const genderButtons = Array.from(document.querySelectorAll('[data-gender]'));
  const previewMale = document.getElementById('preview-male');
  const previewFemale = document.getElementById('preview-female');
  const playerNameInput = document.getElementById('player-name-input');
  const btnStartGame = document.getElementById('btn-start-game');

  // Diálogo / Enigma
  const dlgOverlay = document.getElementById('dialogue-overlay');
  const dlgSpeaker = document.getElementById('dlg-speaker');
  const dlgTag = document.getElementById('dlg-tag');
  const dlgBody = document.getElementById('dlg-body');
  const dlgChoices = document.getElementById('dlg-choices');
  const dlgEnigma = document.getElementById('dlg-enigma');
  const enigmaPrompt = document.getElementById('enigma-prompt');
  const enigmaInput = document.getElementById('enigma-input');
  const enigmaSubmit = document.getElementById('enigma-submit');
  const enigmaFeedback = document.getElementById('enigma-feedback');
  const dlgNext = document.getElementById('dlg-next');
  const dlgClose = document.getElementById('dlg-close');

  // Dossiê 3 Abas
  const dossierOverlay = document.getElementById('dossier-overlay');
  const dossierClose = document.getElementById('dossier-close');
  const dossierTabButtons = Array.from(document.querySelectorAll('[data-dossier-tab]'));
  const dossierPanelClues = document.getElementById('dossier-panel-clues');
  const dossierPanelMap = document.getElementById('dossier-panel-map');
  const dossierPanelNotes = document.getElementById('dossier-panel-notes');
  const dossierClues = document.getElementById('dossier-clues');
  const dossierMinimap = document.getElementById('dossier-minimap');
  const dossierNotes = document.getElementById('dossier-notes');

  // Tela de Conclusão
  const completionOverlay = document.getElementById('completion-overlay');
  const compTime = document.getElementById('comp-time');
  const compEnigmas = document.getElementById('comp-enigmas');
  const compEggs = document.getElementById('comp-eggs');
  const compMedal = document.getElementById('comp-medal');
  const btnCompReplay = document.getElementById('btn-comp-replay');

  // Sprite PNG transparente da cobra Pythos
  const pythosImg = new Image();
  let pythosImgLoaded = false;
  pythosImg.onload = () => { pythosImgLoaded = true; };
  pythosImg.onerror = () => { pythosImgLoaded = false; };
  pythosImg.src = 'assets/pythos-snake.png';

  // Estado (Anti-Skip estrito: apenas Pátio Inicial começa desbloqueado)
  const state = {
    room: 'campus',
    playerGender: 'male',
    playerName: '',
    charSelected: false,
    betaWelcomeSeen: false,
    unlockedRooms: ['campus'],
    visitedRooms: [],
    solvedEnigmas: [],
    clues: [],
    inventory: [],
    easterEggs: [],
    sharedChapters: [],
    survivals: 0,
    checkpoint: { room: 'campus', x: 112, y: 168 },
    notes: '',
    startedAt: Date.now(),
    objective: 'Explore o Pátio Inicial e investigue as pistas.',
    audioEnabled: true,
    silentMode: false,
    player: { x: 112, y: 168, facing: 1, walkPhase: 0, isMoving: false },
    path: [],
    pathIndex: 0,
    targetMarker: null,
    pendingInteract: null,
    hoveredObjId: null,
    activeDlg: null,
    activeTrap: null,
    quizState: null,
    typeTimer: null,
    fullLineText: '',
    isTyping: false,
    isTransitioning: false,
    shakeTime: 0,
    shakeMag: 0,
    stepTimer: 0,
    clockTimer: 0,
    time: 0,
  };

  function isHidden(el) {
    return !el || el.hidden || el.classList.contains('hidden');
  }

  function setHidden(el, hide) {
    if (!el) return;
    el.hidden = hide;
    el.classList.toggle('hidden', hide);
  }

  function getPlayerId() {
    try {
      let pid = localStorage.getItem(PLAYER_ID_KEY);
      if (!pid) {
        pid = 'p_' + Math.random().toString(36).slice(2) + Date.now().toString(36);
        localStorage.setItem(PLAYER_ID_KEY, pid);
      }
      return pid;
    } catch (_) {
      return 'p_anon';
    }
  }

  function hasId(id) {
    if (!id) return true;
    return state.solvedEnigmas.includes(id) || state.clues.some(c => c.id === id);
  }

  function isObjectUnlocked(obj) {
    if (!obj || !Array.isArray(obj.requires) || obj.requires.length === 0) return true;
    return obj.requires.every(hasId);
  }

  function isDoorUnlocked(obj) {
    if (!obj) return false;
    return isObjectUnlocked(obj);
  }

  function playSfx(name) {
    if (window.CronicasAudioEngine && typeof window.CronicasAudioEngine.getCaptionForSfx === 'function') {
      const cap = window.CronicasAudioEngine.getCaptionForSfx(name);
      if (cap && state.silentMode) window.CronicasAudioEngine.showCaption(cap);
    }
    if (!state.audioEnabled || state.silentMode) return;
    try {
      if (window.CronicasAudioEngine && typeof window.CronicasAudioEngine.playSfx === 'function') {
        window.CronicasAudioEngine.playSfx(name);
      } else if (window.CronicasSound && typeof window.CronicasSound.playSfx === 'function') {
        window.CronicasSound.playSfx(name);
      } else if (window.StoryAudio && typeof window.StoryAudio.playSfx === 'function') {
        window.StoryAudio.playSfx(name);
      }
    } catch (_) {}
  }

  function unlockAudio() {
    if (window.CronicasAudioEngine && typeof window.CronicasAudioEngine.unlock === 'function') {
      window.CronicasAudioEngine.unlock();
    }
    if (window.CronicasSound) {
      window.CronicasSound.unlock();
      if (state.audioEnabled && !state.silentMode) {
        window.CronicasSound.setMuted(false);
        window.CronicasSound.startBgm();
      }
    }
    if (window.CronicasVoices) window.CronicasVoices.unlock();
  }

  // Garante desbloqueio automático do áudio e BGM no PRIMEIRO toque/clique/tecla em qualquer lugar
  ['pointerdown', 'click', 'touchstart', 'keydown'].forEach(evt => {
    window.addEventListener(evt, function firstAudioUnlock() {
      unlockAudio();
      window.removeEventListener(evt, firstAudioUnlock, true);
    }, { capture: true, passive: true });
  });

  function updateBgmMode(roomId) {
    if (!window.CronicasSound || typeof window.CronicasSound.setMode !== 'function') return;
    if (roomId === 'rooftop') window.CronicasSound.setMode('rooftop');
    else if (roomId === 'server' || roomId === 'vault') window.CronicasSound.setMode('tension');
    else window.CronicasSound.setMode('explore');
  }

  function triggerShake(duration, magnitude) {
    state.shakeTime = Math.max(state.shakeTime, duration || 0.22);
    state.shakeMag = Math.max(state.shakeMag, magnitude || 3);
  }

  function playVoiceBlip(speaker, charCode) {
    if (!state.audioEnabled) return;
    try {
      if (window.CronicasVoices && typeof window.CronicasVoices.playBlip === 'function') {
        window.CronicasVoices.playBlip(speaker, charCode, state.playerGender);
      }
    } catch (_) {}
  }

  // Persistência híbrida
  function saveProgress() {
    const completedChapters = buildCompletedChapters();
    const xp = computeXp(completedChapters);
    const payload = {
      capitulo: state.room === 'campus' || state.room === 'corridor' ? 0 : (state.room === 'lab01' ? 1 : 2),
      sala_atual: state.room,
      pos_x: Math.round(state.player.x),
      pos_y: Math.round(state.player.y),
      pistas: state.clues,
      enigmas_resolvidos: state.solvedEnigmas,
      inventory: state.inventory,
      artifacts: state.inventory.map(it => it && it.id).filter(Boolean),
      completedChapters,
      xp,
      selectedItemId: state.selectedItemId || null,
      unlockedByItem: state.unlockedByItem || [],
      easterEggs: state.easterEggs,
      sharedChapters: state.sharedChapters,
      survivals: state.survivals,
      checkpoint: state.checkpoint,
      notes: state.notes,
      visitedRooms: state.visitedRooms,
      startedAt: state.startedAt,
      playerGender: state.playerGender,
      playerName: state.playerName,
      charSelected: state.charSelected,
      betaWelcomeSeen: state.betaWelcomeSeen,
      unlockedRooms: state.unlockedRooms,
      objective: state.objective,
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (_) {}
    const pv = getPreviewKey();
    const headers = {
      'Content-Type': 'application/json',
      'X-Player-Id': getPlayerId(),
    };
    if (pv) headers['X-Story-Preview'] = pv;
    fetch('/api/cronicas/progress' + (pv ? '?preview=' + encodeURIComponent(pv) : ''), {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    }).catch(() => {});
    if (typeof updateChapterMenu === 'function') updateChapterMenu();
  }

  function applyProgress(data) {
    if (!data || typeof data !== 'object') return;
    const room = data.sala_atual || data.room;
    if (room && ROOMS[room]) state.room = room;
    if (typeof data.pos_x === 'number') state.player.x = data.pos_x;
    if (typeof data.pos_y === 'number') state.player.y = data.pos_y;
    if (Array.isArray(data.pistas)) state.clues = data.pistas;
    if (Array.isArray(data.enigmas_resolvidos)) state.solvedEnigmas = data.enigmas_resolvidos;
    const LEGACY_ITEM_IDS = new Set([
      'item_cracha_info', 'item_caderno_chuva', 'item_cartao_led',
      'item_fita_log', 'item_cartao_ascii', 'item_chave_2030',
    ]);
    if (Array.isArray(data.inventory)) {
      const seen = new Set();
      state.inventory = data.inventory.filter(it => {
        if (!it || !it.id || LEGACY_ITEM_IDS.has(it.id) || seen.has(it.id)) return false;
        seen.add(it.id);
        if (it.icon === '🪪') it.icon = '🎫';
        return true;
      }).slice(0, 5);
    }
    if (typeof data.selectedItemId === 'string' || data.selectedItemId === null) {
      state.selectedItemId = data.selectedItemId;
    }
    if (Array.isArray(data.unlockedByItem)) state.unlockedByItem = data.unlockedByItem;
    if (Array.isArray(data.easterEggs)) state.easterEggs = data.easterEggs;
    if (typeof data.notes === 'string') state.notes = data.notes;
    if (Array.isArray(data.visitedRooms)) state.visitedRooms = data.visitedRooms;
    if (Array.isArray(data.sharedChapters)) state.sharedChapters = data.sharedChapters;
    if (typeof data.survivals === 'number') state.survivals = data.survivals;
    if (data.checkpoint && typeof data.checkpoint === 'object') state.checkpoint = data.checkpoint;
    if (typeof data.startedAt === 'number') state.startedAt = data.startedAt;
    if (Array.isArray(data.unlockedRooms) && data.unlockedRooms.length > 0) state.unlockedRooms = data.unlockedRooms;
    if (typeof data.betaWelcomeSeen === 'boolean') state.betaWelcomeSeen = data.betaWelcomeSeen;
    if (data.playerGender === 'male' || data.playerGender === 'female') {
      state.playerGender = data.playerGender;
    }
    if (typeof data.playerName === 'string') state.playerName = data.playerName;
    if (typeof data.charSelected === 'boolean') state.charSelected = data.charSelected;
    if (typeof data.objective === 'string' && data.objective) state.objective = data.objective;
  }

  async function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) applyProgress(JSON.parse(raw));
    } catch (_) {}
    try {
      const pv = getPreviewKey();
      const headers = { 'X-Player-Id': getPlayerId() };
      if (pv) headers['X-Story-Preview'] = pv;
      const res = await fetch('/api/cronicas/progress' + (pv ? '?preview=' + encodeURIComponent(pv) : ''), {
        headers,
        cache: 'no-store',
      });
      if (res.ok) {
        const data = await res.json();
        const prog = (data && data.progress) || data;
        if (prog && (prog.sala_atual || prog.room)) applyProgress(prog);
      }
    } catch (_) {}
    if (dossierNotes) dossierNotes.value = state.notes || '';
  }

  function addClue(clue) {
    if (!clue || !clue.id) return false;
    if (state.clues.some(c => c.id === clue.id)) return false;
    state.clues.push({ id: clue.id, title: clue.title || clue.id, text: clue.text || '' });
    playSfx('clue');
    try { window.InfoJCMissions?.emit('cronicas:clue_or_chapter', 1); } catch (_) {}
    updateHud();
    saveProgress();
    return true;
  }

  function addItem(item) {
    if (!item || !item.id) return false;
    if (state.inventory.some(i => i.id === item.id)) return false;
    if (state.inventory.length >= 5) return false;
    state.inventory.push(item);
    playSfx('item');
    updateHud();
    saveProgress();
    return true;
  }

  function addEasterEgg(egg) {
    if (!egg || !egg.id) return false;
    if (state.easterEggs.some(e => e.id === egg.id)) return false;
    state.easterEggs.push(egg);
    playSfx('easterEgg');
    updateHud();
    saveProgress();
    return true;
  }

  function markEnigmaSolved(id) {
    if (!id || state.solvedEnigmas.includes(id)) return;
    state.solvedEnigmas.push(id);
    playSfx('unlock');
    if (id === 'ch1_reles_logicos' && isCh2Released() && !state.unlockedRooms.includes('server')) {
      state.unlockedRooms.push('server');
    }
    if (id === 'ch2_sequencia_arquivos' && !state.unlockedRooms.includes('gallery')) {
      state.unlockedRooms.push('gallery');
    }
    if (id === 'ch2_matriz_subpixel' && !state.unlockedRooms.includes('vault')) {
      state.unlockedRooms.push('vault');
    }
    if (id === 'ch2_assinatura_espelho' && !state.unlockedRooms.includes('rooftop')) {
      state.unlockedRooms.push('rooftop');
    }
    updateHud();
    saveProgress();
  }

  function currentRoom() {
    return ROOMS[state.room] || ROOMS.campus;
  }

  function computeNextStepObject(room) {
    if (!room || !Array.isArray(room.objects)) return null;
    for (const obj of room.objects) {
      if (obj.type === 'clue' && obj.clue && !hasId(obj.clue.id) && isObjectUnlocked(obj)) return obj;
      if (obj.type === 'enigma' && obj.enigma && !hasId(obj.enigma.id) && isObjectUnlocked(obj)) return obj;
      if (obj.type === 'npc' && obj.clue && !hasId(obj.clue.id)) return obj;
    }
    return room.objects.find(o => o.type === 'door' && isDoorUnlocked(o)) || null;
  }

  function updateHud() {
    const room = currentRoom();
    if (hudRoomName && room) hudRoomName.textContent = room.name || state.room.toUpperCase();
    if (hudObjectiveText) hudObjectiveText.textContent = state.objective;
    const count = String(state.clues.length);
    if (hudClueCount) hudClueCount.textContent = count;
    if (mobileClueCount) mobileClueCount.textContent = count;
    if (hudStepCounter) {
      hudStepCounter.textContent = `${Math.min(TOTAL_STEPS, state.solvedEnigmas.length)}/${TOTAL_STEPS}`;
    }
    if (hudEggsCounter) {
      hudEggsCounter.textContent = `${state.easterEggs.length}/${TOTAL_EGGS}`;
    }
    if (hudPlayerName) {
      hudPlayerName.textContent = state.playerName || (state.playerGender === 'female' ? 'Caloura' : 'Calouro');
    }
  // Renderiza 5 slots interativos do inventário 8-bit + item equipado
    invSlots.forEach((slot, idx) => {
      const item = state.inventory[idx];
      if (item) {
        slot.textContent = item.icon || '📦';
        slot.title = `${item.name} (clique para inspecionar/equipar)`;
        slot.classList.add('has-item');
        slot.classList.toggle('is-selected', state.selectedItemId === item.id);
      } else {
        slot.textContent = '';
        slot.title = 'Slot vazio';
        slot.classList.remove('has-item', 'is-selected');
      }
    });
    const selBadge = document.getElementById('selected-item-badge');
    if (selBadge) {
      const eq = state.inventory.find(i => i.id === state.selectedItemId);
      if (eq) {
        selBadge.textContent = `Equipado: ${eq.icon || ''} ${eq.name}`;
        setHidden(selBadge, false);
      } else {
        selBadge.textContent = '';
        setHidden(selBadge, true);
      }
    }
  }

  function clientToLogical(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return { x: W / 2, y: H / 2 };
    const nx = (clientX - rect.left) / rect.width;
    const ny = (clientY - rect.top) / rect.height;
    return {
      x: Math.max(0, Math.min(W, nx * W)),
      y: Math.max(0, Math.min(H, ny * H)),
    };
  }

  function findObjectAt(room, x, y) {
    if (!room || !Array.isArray(room.objects)) return null;
    const pad = 6;
    for (let i = room.objects.length - 1; i >= 0; i--) {
      const o = room.objects[i];
      if (x >= o.x - pad && x <= o.x + o.w + pad && y >= o.y - pad && y <= o.y + o.h + pad) {
        return o;
      }
    }
    return null;
  }

  function navigateTo(goalX, goalY, interactObj) {
    const room = currentRoom();
    let path = [{ x: goalX, y: goalY }];
    if (window.CronicasPath && typeof window.CronicasPath.findPath === 'function') {
      const computed = window.CronicasPath.findPath(
        room,
        state.player.x,
        state.player.y,
        goalX,
        goalY,
        { cellSize: 10, padding: 6, smooth: true }
      );
      if (Array.isArray(computed) && computed.length > 0) path = computed;
    }
    state.path = path;
    state.pathIndex = 0;
    state.pendingInteract = interactObj || null;
    const finalPt = path[path.length - 1];
    state.targetMarker = { x: finalPt.x, y: finalPt.y, alpha: 1 };
    playSfx('click');
  }

  function triggerEntryNarration(room) {
    if (!room || !Array.isArray(room.entryNarration) || room.entryNarration.length === 0) return;
    if (state.visitedRooms.includes(room.id || state.room)) return;
    state.visitedRooms.push(room.id || state.room);
    saveProgress();
    state.activeDlg = {
      obj: { label: room.name || 'CENA' },
      lines: room.entryNarration.slice(),
      idx: 0,
      showEnigmaAtEnd: false,
      triggerFinale: false,
    };
    setHidden(dlgOverlay, false);
    setHidden(dlgEnigma, true);
    setHidden(dlgChoices, true);
    if (dlgNext) dlgNext.hidden = false;
    const first = room.entryNarration[0];
    showLine(first.speaker, first.text, room.name || 'CENA');
  }

  function enterRoom(roomId, spawnX, spawnY) {
    if (!ROOMS[roomId] || state.isTransitioning) return;
    if (ROOMS[roomId].chapter === 'ch2' && !isCh2Released()) {
      const msg = `A Sala dos Servidores (Capítulo 2) ainda está bloqueada. Liberação no dia 09/01/2027 às 09h00 (Brasília) — faltam ${formatCh2Countdown()}.`;
      state.activeDlg = {
        obj: { label: 'CAPÍTULO 2 BLOQUEADO' },
        lines: [{ speaker: 'Pythos', text: msg }],
        idx: 0,
        showEnigmaAtEnd: false,
        triggerFinale: false,
      };
      setHidden(dlgOverlay, false);
      setHidden(dlgEnigma, true);
      setHidden(dlgChoices, true);
      if (dlgNext) dlgNext.hidden = false;
      showLine('Pythos', msg, 'EM BREVE');
      playSfx('doorLocked');
      triggerShake(0.24, 4);
      return;
    }
    state.isTransitioning = true;
    playSfx('door');
    if (roomFade) roomFade.classList.add('is-active');

    setTimeout(() => {
      state.room = roomId;
      if (!state.unlockedRooms.includes(roomId)) state.unlockedRooms.push(roomId);
      if (roomId === 'corridor' && !state.unlockedRooms.includes('lab01')) state.unlockedRooms.push('lab01');
      const r = ROOMS[roomId];
      state.player.x = typeof spawnX === 'number' ? spawnX : (r.spawn ? r.spawn.x : 120);
      state.player.y = typeof spawnY === 'number' ? spawnY : (r.spawn ? r.spawn.y : 160);
      state.checkpoint = { room: roomId, x: state.player.x, y: state.player.y };
      state.path = [];
      state.pathIndex = 0;
      state.targetMarker = null;
      state.pendingInteract = null;
      if (r.objective) state.objective = r.objective;
      updateBgmMode(roomId);
      playSfx('roomEnter');
      updateHud();
      saveProgress();

      setTimeout(() => {
        if (roomFade) roomFade.classList.remove('is-active');
        state.isTransitioning = false;
        if (roomId === 'corridor' && !state.sharedChapters.includes('prologo')) {
          openChapterShare('prologo', 'Prólogo — Pátio Inicial');
        } else {
          triggerEntryNarration(r);
        }
      }, 280);
    }, 280);
  }

  // Diálogo com typewriter e voz única por personagem
  function clearTyping() {
    if (state.typeTimer) {
      clearInterval(state.typeTimer);
      state.typeTimer = null;
    }
    state.isTyping = false;
    if (dlgAvatarWrap) dlgAvatarWrap.classList.remove('is-talking');
  }

  const dlgAvatarWrap = document.getElementById('dlg-avatar-wrap');
  const dlgAvatarImg = document.getElementById('dlg-avatar-img');
  const dlgAvatarBadge = document.getElementById('dlg-avatar-badge');

  const ARCHETYPE_GIFS = {
    oraculo: 'assets/avatars/visionario_anim.gif',
    narrador: 'assets/avatars/estrategista_anim.gif',
    comissao: 'assets/avatars/criativo_madrugada_anim.gif',
    alfa: 'assets/avatars/mente_analitica_anim.gif',
    beta: 'assets/avatars/resolvedor_bo_anim.gif',
    gama: 'assets/avatars/guardiao_empatico_anim.gif',
    '2030': 'assets/avatars/diplomata_anim.gif',
    capsula: 'assets/avatars/curioso_sem_freio_anim.gif',
    sistema: 'assets/avatars/perfeccionista_anim.gif',
    terminal: 'assets/avatars/cafe_e_foco_anim.gif',
    player_male: 'assets/avatars/curioso_sem_freio_anim.gif',
    player_female: 'assets/avatars/comunicador_anim.gif',
  };

  function updateDialogueAvatar(speaker) {
    if (!dlgAvatarWrap) return;
    const raw = String(speaker || '').toLowerCase();
    const isPythos = raw.includes('pythos') || raw.includes('cobra');
    dlgAvatarWrap.classList.toggle('is-pythos', isPythos);

    if (isPythos && dlgAvatarImg) {
      dlgAvatarWrap.classList.remove('is-archetype');
      dlgAvatarImg.src = 'assets/avatars/pythos_anim.gif';
      setHidden(dlgAvatarImg, false);
      if (dlgAvatarBadge) {
        dlgAvatarBadge.textContent = '';
        setHidden(dlgAvatarBadge, true);
      }
      return;
    }

    let gif = null;
    if (raw.includes('oráculo') || raw.includes('oraculo')) gif = ARCHETYPE_GIFS.oraculo;
    else if (raw.includes('comissão') || raw.includes('comissao')) gif = ARCHETYPE_GIFS.comissao;
    else if (raw.includes('alfa')) gif = ARCHETYPE_GIFS.alfa;
    else if (raw.includes('beta')) gif = ARCHETYPE_GIFS.beta;
    else if (raw.includes('gama')) gif = ARCHETYPE_GIFS.gama;
    else if (raw.includes('2030')) gif = ARCHETYPE_GIFS['2030'];
    else if (raw.includes('cápsula') || raw.includes('capsula')) gif = ARCHETYPE_GIFS.capsula;
    else if (raw.includes('terminal') || raw.includes('console')) gif = ARCHETYPE_GIFS.terminal;
    else if (raw.includes('sistema') || raw.includes('painel')) gif = ARCHETYPE_GIFS.sistema;
    else if (raw.includes('narrador')) gif = ARCHETYPE_GIFS.narrador;
    else if (raw.includes('player') || raw.includes('você') || raw.includes('voce')) {
      gif = state.playerGender === 'female' ? ARCHETYPE_GIFS.player_female : ARCHETYPE_GIFS.player_male;
    }

    if (gif && dlgAvatarImg) {
      dlgAvatarWrap.classList.add('is-archetype');
      dlgAvatarImg.src = gif;
      setHidden(dlgAvatarImg, false);
      if (dlgAvatarBadge) {
        dlgAvatarBadge.textContent = '';
        setHidden(dlgAvatarBadge, true);
      }
      return;
    }

    dlgAvatarWrap.classList.remove('is-archetype');
    if (dlgAvatarImg) setHidden(dlgAvatarImg, true);
    if (dlgAvatarBadge) {
      setHidden(dlgAvatarBadge, false);
      dlgAvatarBadge.textContent = state.playerGender === 'female' ? '🕵️‍♀️' : '🕵️';
    }
  }

  function showLine(speaker, text, tag) {
    clearTyping();
    if (window.CronicasAudioEngine && typeof window.CronicasAudioEngine.stopSpeech === 'function') {
      window.CronicasAudioEngine.stopSpeech();
    }
    const displaySpeaker = speaker || 'Narrador';
    if (dlgSpeaker) dlgSpeaker.textContent = displaySpeaker;
    if (dlgTag) dlgTag.textContent = tag || currentRoom().name || '';
    updateDialogueAvatar(displaySpeaker);
    state.fullLineText = String(text || '');
    if (!dlgBody) return;
    dlgBody.textContent = '';
    if (!state.silentMode && state.audioEnabled && window.CronicasVoices && typeof window.CronicasVoices.playSpeakBurst === 'function') {
      window.CronicasVoices.playSpeakBurst(displaySpeaker, state.fullLineText, state.playerGender);
    }
    state.isTyping = true;
    if (dlgAvatarWrap) dlgAvatarWrap.classList.add('is-talking');
    let i = 0;
    state.typeTimer = setInterval(() => {
      if (i >= state.fullLineText.length) {
        clearTyping();
        return;
      }
      const ch = state.fullLineText[i];
      dlgBody.textContent += ch;
      if (i % 2 === 0 && ch !== ' ' && ch !== '\n') {
        playVoiceBlip(displaySpeaker, ch.charCodeAt(0));
      }
      i++;
    }, 18);
  }

  function finishTypingNow() {
    if (!state.isTyping) return false;
    clearTyping();
    if (dlgBody) dlgBody.textContent = state.fullLineText;
    return true;
  }

  function formatDuration(ms) {
    const totalSec = Math.max(0, Math.floor(ms / 1000));
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function openCompletionScreen() {
    if (!completionOverlay) return;
    const elapsed = Date.now() - (state.startedAt || Date.now());
    if (compTime) compTime.textContent = formatDuration(elapsed);
    if (compEnigmas) compEnigmas.textContent = `${state.solvedEnigmas.length}/${TOTAL_STEPS}`;
    if (compEggs) compEggs.textContent = `${state.easterEggs.length}/${TOTAL_EGGS}`;
    let medal = 'Investigador(a) do IFJC';
    if (state.easterEggs.length >= TOTAL_EGGS) medal = 'Detetive Supremo da Comissão';
    else if (state.solvedEnigmas.length >= TOTAL_STEPS) medal = 'Guardião(ã) do Protocolo 2030';
    if (compMedal) compMedal.textContent = medal;
    playSfx('unlock');
    setHidden(completionOverlay, false);
  }

  function closeDialogue() {
    const shouldFinish = state.activeDlg && state.activeDlg.triggerFinale;
    const enterDoor = state.activeDlg && state.activeDlg.enterDoorAfterSolve;
    const doorObj = state.activeDlg && state.activeDlg.obj;
    const doorSolved = enterDoor && doorObj && doorObj.enigma && hasId(doorObj.enigma.id);
    clearTyping();
    if (window.CronicasAudioEngine && typeof window.CronicasAudioEngine.stopSpeech === 'function') {
      window.CronicasAudioEngine.stopSpeech();
    }
    state.activeDlg = null;
    setHidden(dlgOverlay, true);
    setHidden(dlgEnigma, true);
    if (dlgChoices) {
      dlgChoices.innerHTML = '';
      setHidden(dlgChoices, true);
    }
    if (enigmaFeedback) enigmaFeedback.textContent = '';
    if (shouldFinish) openCompletionScreen();
    else if (doorSolved) {
      enterRoom(enterDoor.room, enterDoor.x, enterDoor.y);
    }
  }

  function checkItemGate(obj) {
    if (!obj || !obj.requiresItem) return true;
    state.unlockedByItem = state.unlockedByItem || [];
    if (state.unlockedByItem.includes(obj.id)) return true;
    if (state.selectedItemId === obj.requiresItem) {
      state.unlockedByItem.push(obj.id);
      playSfx('unlock');
      if (window.CronicasAudioEngine) window.CronicasAudioEngine.showCaption('[Item utilizado!]');
      saveProgress();
      return true;
    }
    const ownsIt = state.inventory.some(i => i.id === obj.requiresItem);
    const msg = obj.missingItemText || 'Preciso equipar o item correto para usar isto.';
    const fullMsg = ownsIt ? `${msg} (Selecione-o na barra de inventário abaixo!)` : msg;
    state.activeDlg = { obj, lines: [{ speaker: 'Narrador', text: fullMsg }], idx: 0 };
    setHidden(dlgOverlay, false);
    setHidden(dlgEnigma, true);
    setHidden(dlgChoices, true);
    if (dlgNext) dlgNext.hidden = false;
    showLine('Narrador', fullMsg, 'ITEM NECESSÁRIO');
    playSfx('doorLocked');
    triggerShake(0.24, 4);
    return false;
  }

  function openObjectDialogue(obj) {
    if (!obj) return;
    unlockAudio();

    if (obj.requiresItem && !checkItemGate(obj)) return;

    if (obj.type === 'door' && !isDoorUnlocked(obj)) {
      const reqText = obj.pythosHint || 'Porta trancada. Investigue outras pistas antes de continuar.';
      state.activeDlg = {
        obj,
        lines: [{ speaker: 'Pythos', text: reqText }],
        idx: 0,
      };
      setHidden(dlgOverlay, false);
      setHidden(dlgEnigma, true);
      setHidden(dlgChoices, true);
      if (dlgNext) dlgNext.hidden = false;
      showLine('Pythos', reqText, 'BLOQUEADO');
      playSfx('doorLocked');
      triggerShake(0.28, 4.5);
      return;
    }

    if (obj.type === 'trap' && obj.trapData) {
      triggerTrap(obj.trapData);
      return;
    }

    if (obj.type === 'door' && obj.enigma && !hasId(obj.enigma.id)) {
      const lines = Array.isArray(obj.dialogue) && obj.dialogue.length > 0
        ? obj.dialogue.slice()
        : [{ speaker: 'Sistema', text: obj.pythosHint || 'Digite o código de acesso para destrancar esta porta.' }];
      state.activeDlg = {
        obj,
        lines,
        idx: 0,
        showEnigmaAtEnd: true,
        enterDoorAfterSolve: obj.targetRoom ? { room: obj.targetRoom, x: obj.spawnX, y: obj.spawnY } : null,
      };
      setHidden(dlgOverlay, false);
      setHidden(dlgEnigma, true);
      if (dlgChoices) { dlgChoices.innerHTML = ''; setHidden(dlgChoices, true); }
      if (dlgNext) dlgNext.hidden = false;
      if (enigmaFeedback) enigmaFeedback.textContent = '';
      showLine(lines[0].speaker, lines[0].text, obj.label);
      return;
    }

    if (obj.type === 'door' && obj.targetRoom) {
      enterRoom(obj.targetRoom, obj.spawnX, obj.spawnY);
      return;
    }

    if (String(obj.id).includes('locker')) playSfx('locker');
    if (obj.clue) addClue(obj.clue);
    if (obj.givesItem) addItem(obj.givesItem);

    let extraLines = [];
    if (obj.easterEgg) {
      const isNew = addEasterEgg(obj.easterEgg);
      extraLines.push({
        speaker: 'Comissão INFO',
        text: `${isNew ? '🥚 EASTER EGG DESCOBERTO! ' : ''}${obj.easterEgg.title}: ${obj.easterEgg.text}`,
      });
    }

    const baseLines = Array.isArray(obj.dialogue) && obj.dialogue.length > 0
      ? obj.dialogue.slice()
      : [{ speaker: obj.label || 'Objeto', text: obj.clue ? obj.clue.text : (obj.pythosHint || 'Nada fora do comum aqui.') }];

    const lines = baseLines.concat(extraLines);
    const hasUnsolvedEnigma = obj.enigma && !hasId(obj.enigma.id);
    if (obj.pythosHint) {
      state.objective = obj.pythosHint;
      updateHud();
    }

    state.activeDlg = {
      obj,
      lines,
      idx: 0,
      showEnigmaAtEnd: !!hasUnsolvedEnigma,
      triggerFinale: !!obj.isFinale,
    };

    setHidden(dlgOverlay, false);
    setHidden(dlgEnigma, true);
    if (dlgChoices) {
      dlgChoices.innerHTML = '';
      setHidden(dlgChoices, true);
    }
    if (dlgNext) dlgNext.hidden = false;
    if (enigmaFeedback) enigmaFeedback.textContent = '';

    const first = lines[0];
    showLine(first.speaker, first.text, obj.label);
  }

  function advanceDialogue() {
    if (!state.activeDlg) return;
    if (finishTypingNow()) return;

    const d = state.activeDlg;
    d.idx++;
    if (d.idx < d.lines.length) {
      const line = d.lines[d.idx];
      showLine(line.speaker, line.text, d.obj.label);
      return;
    }
    if (d.showEnigmaAtEnd && d.obj.enigma) {
      d.showEnigmaAtEnd = false;
      if (dlgNext) dlgNext.hidden = true;
      setHidden(dlgEnigma, false);
      if (enigmaPrompt) enigmaPrompt.textContent = d.obj.enigma.prompt || '';
      if (enigmaInput) {
        enigmaInput.value = '';
        enigmaInput.focus();
      }
      playSfx('glitch');
      return;
    }
    closeDialogue();
  }

  function submitEnigma() {
    if (!state.activeDlg || !state.activeDlg.obj || !state.activeDlg.obj.enigma) return;
    const en = state.activeDlg.obj.enigma;
    const raw = (enigmaInput ? enigmaInput.value : '').trim().toUpperCase();
    const accepted = [
      ...(en.answer !== undefined && en.answer !== null ? [en.answer] : []),
      ...(Array.isArray(en.altAnswers) ? en.altAnswers : []),
      ...(Array.isArray(en.answers) ? en.answers : []),
    ]
      .map(a => String(a).trim().toUpperCase())
      .filter(Boolean);

    if (!raw) {
      if (enigmaFeedback) enigmaFeedback.textContent = 'Digite uma resposta.';
      return;
    }
    if (accepted.includes(raw)) {
      markEnigmaSolved(en.id);
      if (en.rewardClue) addClue(en.rewardClue);
      if (enigmaFeedback) enigmaFeedback.textContent = '✓ Código aceito!';
      setHidden(dlgEnigma, true);
      if (dlgNext) dlgNext.hidden = false;
      showLine('Sistema', en.successText || 'Enigma resolvido! Nova sala liberada.', 'DESBLOQUEADO');
      if (en.id === 'ch1_reles_logicos' && !state.sharedChapters.includes('cap1')) {
        state.checkpoint = { room: state.room, x: state.player.x, y: state.player.y };
        setTimeout(() => openChapterShare('cap1', 'Capítulo 1 — Laboratório 01'), 1800);
      } else if (en.id === 'ch2_assinatura_espelho' && !state.sharedChapters.includes('cap2')) {
        state.checkpoint = { room: state.room, x: state.player.x, y: state.player.y };
        setTimeout(() => openChapterShare('cap2', 'Capítulo 2 — Protocolo Espelho'), 1800);
      }
    } else {
      playSfx('error');
      triggerShake(0.24, 4);
      if (enigmaFeedback) {
        enigmaFeedback.textContent = en.hint ? `Acesso negado. ${en.hint}` : 'Acesso negado. Revise suas evidências no Dossiê.';
      }
    }
  }

  // Dossiê de 3 abas
  function switchDossierTab(tabName) {
    dossierTabButtons.forEach(btn => {
      const active = btn.dataset.dossierTab === tabName;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    if (dossierPanelClues) setHidden(dossierPanelClues, tabName !== 'clues');
    if (dossierPanelMap) setHidden(dossierPanelMap, tabName !== 'map');
    if (dossierPanelNotes) setHidden(dossierPanelNotes, tabName !== 'notes');
  }

  function renderDossier() {
    if (dossierClues) {
      dossierClues.innerHTML = '';
      if (state.clues.length === 0) {
        const li = document.createElement('li');
        li.textContent = 'Nenhuma evidência coletada ainda. Investigue os objetos pelo campus.';
        dossierClues.appendChild(li);
      } else {
        for (const c of state.clues) {
          const li = document.createElement('li');
          const strong = document.createElement('strong');
          strong.textContent = c.title;
          const span = document.createElement('span');
          span.textContent = c.text;
          li.appendChild(strong);
          li.appendChild(span);
          dossierClues.appendChild(li);
        }
      }
    }

    if (dossierMinimap) {
      dossierMinimap.innerHTML = '';
      for (const id of ROOM_ORDER) {
        const r = ROOMS[id];
        if (!r) continue;
        const cell = document.createElement('button');
        cell.type = 'button';
        const unlocked = state.unlockedRooms.includes(id);
        const visited = state.visitedRooms.includes(id) || id === state.room;
        cell.className = 'minimap-room'
          + (state.room === id ? ' is-current' : '')
          + (!unlocked ? ' is-locked' : '');
        cell.textContent = unlocked ? (r.shortName || r.name || id) : '🔒 ???';
        cell.addEventListener('click', () => {
          if (!unlocked) {
            playSfx('doorLocked');
            triggerShake(0.2, 3);
            if (window.CronicasAudioEngine) {
              window.CronicasAudioEngine.showCaption('Área bloqueada — explore o local atual para descobrir como avançar.');
            }
            return;
          }
          if (visited && id !== state.room) {
            enterRoom(id);
            toggleDossier(false);
          } else if (id !== state.room) {
            playSfx('doorLocked');
            if (window.CronicasAudioEngine) {
              window.CronicasAudioEngine.showCaption('Abra fisicamente a porta para entrar nesta sala.');
            }
          }
        });
        dossierMinimap.appendChild(cell);
      }
    }
    const mapVisitedEl = document.getElementById('map-visited-counter');
    const mapEggsEl = document.getElementById('map-eggs-counter');
    const mapLivesEl = document.getElementById('map-lives-counter');
    if (mapVisitedEl) mapVisitedEl.textContent = `Salas visitadas: ${Math.min(ROOM_ORDER.length, Math.max(1, state.visitedRooms.length))}/${ROOM_ORDER.length}`;
    if (mapEggsEl) mapEggsEl.textContent = `Easter Eggs: ${state.easterEggs.length}/${TOTAL_EGGS}`;
    if (mapLivesEl) mapLivesEl.textContent = `Sobrevivências: ${state.survivals}`;

    if (dossierNotes && document.activeElement !== dossierNotes) {
      dossierNotes.value = state.notes || '';
    }
  }

  function toggleDossier(forceState) {
    if (!dossierOverlay) return;
    const willOpen = typeof forceState === 'boolean' ? forceState : isHidden(dossierOverlay);
    setHidden(dossierOverlay, !willOpen);
    if (willOpen) {
      renderDossier();
      playSfx('click');
    }
  }

  function updateGenderUI() {
    genderButtons.forEach(btn => {
      const active = btn.dataset.gender === state.playerGender;
      btn.classList.toggle('is-selected', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  function openCharSelect() {
    if (!charOverlay) return;
    setHidden(charOverlay, false);
    if (playerNameInput) playerNameInput.value = state.playerName || '';
    updateGenderUI();
  }

  function confirmCharSelect() {
    unlockAudio();
    state.playerName = playerNameInput ? playerNameInput.value.trim().slice(0, 18) : '';
    state.charSelected = true;
    setHidden(charOverlay, true);
    updateHud();
    saveProgress();
    playSfx('unlock');
    triggerEntryNarration(currentRoom());
  }

  // Eventos
  canvas.addEventListener('pointerdown', (e) => {
    if (!state.charSelected && !isHidden(charOverlay)) return;
    if (state.activeDlg || !isHidden(dossierOverlay) || !isHidden(completionOverlay)) return;
    unlockAudio();
    const pt = clientToLogical(e.clientX, e.clientY);
    const room = currentRoom();
    const hit = findObjectAt(room, pt.x, pt.y);
    if (hit) {
      navigateTo(hit.x + hit.w / 2, hit.y + hit.h + 6, hit);
    } else {
      navigateTo(pt.x, pt.y, null);
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    if (state.activeDlg || !isHidden(dossierOverlay)) {
      state.hoveredObjId = null;
      return;
    }
    const pt = clientToLogical(e.clientX, e.clientY);
    const hit = findObjectAt(currentRoom(), pt.x, pt.y);
    state.hoveredObjId = hit ? hit.id : null;
    canvas.style.cursor = hit ? 'pointer' : 'crosshair';
  });

  if (dlgNext) dlgNext.addEventListener('click', advanceDialogue);
  if (dlgClose) dlgClose.addEventListener('click', closeDialogue);
  if (enigmaSubmit) enigmaSubmit.addEventListener('click', submitEnigma);
  if (enigmaInput) {
    enigmaInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        submitEnigma();
      }
    });
  }

  if (btnDossierDesktop) btnDossierDesktop.addEventListener('click', () => toggleDossier());
  if (btnDossierMobile) btnDossierMobile.addEventListener('click', () => toggleDossier());
  if (dossierClose) dossierClose.addEventListener('click', () => toggleDossier(false));
  dossierTabButtons.forEach(btn => {
    btn.addEventListener('click', () => switchDossierTab(btn.dataset.dossierTab));
  });
  if (dossierNotes) {
    dossierNotes.addEventListener('input', () => {
      state.notes = dossierNotes.value;
      saveProgress();
    });
  }

  if (btnAudio) {
    btnAudio.addEventListener('click', () => {
      unlockAudio();
      state.audioEnabled = !state.audioEnabled;
      btnAudio.textContent = state.audioEnabled ? '🔊' : '🔇';
      if (window.CronicasSound) window.CronicasSound.setMuted(!state.audioEnabled);
    });
  }

  if (volumeSlider) {
    if (window.CronicasSound && typeof window.CronicasSound.getState === 'function') {
      const st = window.CronicasSound.getState();
      if (typeof st.volume === 'number') volumeSlider.value = String(Math.round(Math.min(1, st.volume) * 100));
    }
    volumeSlider.addEventListener('input', () => {
      unlockAudio();
      const v = Math.max(0, Math.min(1, Number(volumeSlider.value) / 100));
      if (window.CronicasAudioEngine && typeof window.CronicasAudioEngine.setVolume === 'function') {
        window.CronicasAudioEngine.setVolume(v);
      }
      if (window.CronicasSound) window.CronicasSound.setVolume(v);
    });
  }

  if (btnFullscreen) {
    btnFullscreen.addEventListener('click', () => {
      const target = gameShell || document.documentElement;
      if (!document.fullscreenElement && target.requestFullscreen) {
        target.requestFullscreen().catch(() => {});
      } else if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    });
  }

  if (btnChangeChar) btnChangeChar.addEventListener('click', openCharSelect);
  genderButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      state.playerGender = btn.dataset.gender === 'female' ? 'female' : 'male';
      updateGenderUI();
      playVoiceBlip('player', state.playerGender === 'female' ? 79 : 65);
    });
  });
  if (btnStartGame) btnStartGame.addEventListener('click', confirmCharSelect);

  if (btnCompReplay) {
    btnCompReplay.addEventListener('click', () => {
      try { localStorage.removeItem(STORAGE_KEY); } catch (_) {}
      location.reload();
    });
  }

  window.addEventListener('keydown', (e) => {
    const typingInInput = document.activeElement && (
      document.activeElement.tagName === 'INPUT' ||
      document.activeElement.tagName === 'TEXTAREA'
    );
    if (e.key === 'Escape') {
      const inspectEl = document.getElementById('item-inspect-overlay');
      if (inspectEl && !isHidden(inspectEl)) {
        setHidden(inspectEl, true);
        return;
      }
      if (!isHidden(dossierOverlay)) {
        toggleDossier(false);
        return;
      }
      if (state.activeDlg) {
        closeDialogue();
        return;
      }
    }
    if (typingInInput) return;
    if (e.key === 'Tab' || e.key === 'd' || e.key === 'D') {
      e.preventDefault();
      toggleDossier();
    } else if (e.key === 'Enter' || e.key === ' ') {
      if (state.activeDlg && isHidden(dlgEnigma)) {
        e.preventDefault();
        advanceDialogue();
      }
    }
  });

  // Loop
  let lastTs = performance.now();

  function update(dt) {
    state.time += dt;
    if (state.shakeTime > 0) state.shakeTime = Math.max(0, state.shakeTime - dt);

    if (state.path.length > 0 && state.pathIndex < state.path.length) {
      const target = state.path[state.pathIndex];
      const dx = target.x - state.player.x;
      const dy = target.y - state.player.y;
      const dist = Math.hypot(dx, dy);
      if (dist <= 3.5) {
        state.player.x = target.x;
        state.player.y = target.y;
        state.pathIndex++;
        if (state.pathIndex >= state.path.length) {
          state.path = [];
          state.pathIndex = 0;
          state.player.isMoving = false;
          if (state.pendingInteract) {
            const obj = state.pendingInteract;
            state.pendingInteract = null;
            openObjectDialogue(obj);
          }
        }
      } else {
        const step = Math.min(dist, PLAYER_SPEED * dt);
        state.player.x += (dx / dist) * step;
        state.player.y += (dy / dist) * step;
        state.player.facing = dx >= -0.2 ? 1 : -1;
        state.player.walkPhase += dt * 11;
        state.player.isMoving = true;
        state.stepTimer -= dt;
        if (state.stepTimer <= 0) {
          playSfx('step');
          state.stepTimer = 0.28;
        }
      }
    } else {
      state.player.isMoving = false;
    }

    // Tique-taque sutil perto do relógio do corredor
    if (state.room === 'corridor' && !state.activeDlg) {
      const clockObj = (currentRoom().objects || []).find(o => o.id === 'corridor_clock');
      if (clockObj && Math.hypot(state.player.x - clockObj.x, state.player.y - clockObj.y) < 90) {
        state.clockTimer -= dt;
        if (state.clockTimer <= 0) {
          playSfx('clockTick');
          state.clockTimer = 1.0;
        }
      }
    }

    if (state.targetMarker) {
      state.targetMarker.alpha = Math.max(0, state.targetMarker.alpha - dt * 0.65);
      if (state.targetMarker.alpha <= 0.02) state.targetMarker = null;
    }

    if (!isHidden(charOverlay) && window.CronicasArt && window.CronicasArt.drawCharPreview) {
      if (previewMale) window.CronicasArt.drawCharPreview(previewMale, 'male', state.time);
      if (previewFemale) window.CronicasArt.drawCharPreview(previewFemale, 'female', state.time);
    }

    // Botão contextual "INVESTIGAR / USAR" (Among Us mobile-first)
    const btnUseCtx = document.getElementById('btn-use-context');
    if (btnUseCtx) {
      const canShow = !state.activeDlg && isHidden(dossierOverlay) && isHidden(charOverlay) && isHidden(completionOverlay) && isHidden(document.getElementById('item-inspect-overlay'));
      let best = null;
      let bestDist = 62;
      if (canShow) {
        const objs = currentRoom().objects || [];
        for (const o of objs) {
          const d = Math.hypot(state.player.x - (o.x + o.w / 2), state.player.y - (o.y + o.h / 2));
          if (d < bestDist) {
            bestDist = d;
            best = o;
          }
        }
      }
      state.nearbyObj = best;
      if (best) {
        const verb = (best.type === 'door' || best.type === 'enigma') ? 'USAR' : 'INVESTIGAR';
        btnUseCtx.textContent = `${verb}: ${best.label || 'Objeto'}`;
        setHidden(btnUseCtx, false);
      } else {
        setHidden(btnUseCtx, true);
      }
    }
  }

  function render() {
    const room = currentRoom();
    if (!room) return;
    let sx = 0;
    let sy = 0;
    if (state.shakeTime > 0) {
      sx = (Math.random() - 0.5) * 2 * state.shakeMag;
      sy = (Math.random() - 0.5) * 2 * state.shakeMag;
    }
    ctx.setTransform(RENDER_SCALE, 0, 0, RENDER_SCALE, sx * RENDER_SCALE, sy * RENDER_SCALE);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.clearRect(-10, -10, W + 20, H + 20);

    if (window.CronicasArt && window.CronicasArt.drawRoomBackground) {
      window.CronicasArt.drawRoomBackground(ctx, room, W, H, state.time);
    }

    if (state.path.length > 0 && window.CronicasPath && window.CronicasPath.drawPathBreadcrumbs) {
      window.CronicasPath.drawPathBreadcrumbs(ctx, state.path, state.pathIndex, state.time);
    }

    if (state.targetMarker && window.CronicasArt && window.CronicasArt.drawTargetMarker) {
      window.CronicasArt.drawTargetMarker(ctx, state.targetMarker, state.time);
    }

    // Y-Sorting dinâmico (estilo Among Us 2.5D): ordena jogador, obstáculos e objetos pelo eixo Y dos pés
    const nextObj = computeNextStepObject(room);
    const drawList = [];

    if (Array.isArray(room.obstacles)) {
      for (const obs of room.obstacles) {
        drawList.push({
          sortY: obs.y + obs.h,
          draw: () => {
            if (window.CronicasArt && window.CronicasArt.drawObstacle) {
              window.CronicasArt.drawObstacle(ctx, room.id || state.room, obs, state.time);
            }
          },
        });
      }
    }

    if (Array.isArray(room.objects)) {
      for (const obj of room.objects) {
        const isWallBack = obj.type === 'door' || obj.y < 105;
        drawList.push({
          sortY: isWallBack ? obj.y : (obj.y + obj.h),
          draw: () => {
            if (obj.type === 'npc' && String(obj.id).includes('pythos')) {
              const px = obj.x + obj.w / 2;
              const py = obj.y + obj.h / 2;
              if (window.CronicasArt && window.CronicasArt.drawPythos) {
                window.CronicasArt.drawPythos(ctx, pythosImg, pythosImgLoaded, px, py, state.time, '');
              }
            }
            const isHovered = state.hoveredObjId === obj.id;
            const isNext = nextObj && nextObj.id === obj.id;
            const near = state.nearbyObj && state.nearbyObj.id === obj.id;
            if (window.CronicasArt && window.CronicasArt.drawInteractiveHighlight) {
              const unlocked = obj.type === 'door' ? isDoorUnlocked(obj) : isObjectUnlocked(obj);
              window.CronicasArt.drawInteractiveHighlight(
                ctx,
                Object.assign({}, obj, { locked: !unlocked }),
                isHovered || near,
                isNext,
                state.time
              );
            }
          },
        });
      }
    }

    drawList.push({
      sortY: state.player.y + 4,
      draw: () => {
        if (window.CronicasArt && window.CronicasArt.drawPlayer) {
          window.CronicasArt.drawPlayer(
            ctx,
            state.player.x,
            state.player.y,
            state.playerGender,
            state.player.facing,
            state.player.walkPhase,
            state.player.isMoving
          );
        }
      },
    });

    drawList.sort((a, b) => a.sortY - b.sortY);
    for (const entry of drawList) entry.draw();

    if (window.CronicasArt && window.CronicasArt.drawParticles) {
      window.CronicasArt.drawParticles(ctx, room.id || state.room, W, H, state.time);
    }
  }

  function loop(ts) {
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  // ── Fases 1.3, 2 e 3: Armadilhas, Quiz de Sobrevivência, Compartilhamento e Beta ──
  const trapOverlay = document.getElementById('trap-overlay');
  const trapTitle = document.getElementById('trap-title');
  const trapMessage = document.getElementById('trap-message');
  const trapEasterEgg = document.getElementById('trap-easter-egg');
  const btnStartQuiz = document.getElementById('btn-start-quiz');

  const quizOverlay = document.getElementById('quiz-overlay');
  const quizProgress = document.getElementById('quiz-progress');
  const quizQuestion = document.getElementById('quiz-question');
  const quizOptions = document.getElementById('quiz-options');
  const quizComment = document.getElementById('quiz-comment');
  const btnQuizNext = document.getElementById('btn-quiz-next');

  const chapterShareOverlay = document.getElementById('chapter-share-overlay');
  const shareSummary = document.getElementById('share-summary');
  const btnCopyChapterResult = document.getElementById('btn-copy-chapter-result');
  const btnChapterContinue = document.getElementById('btn-chapter-continue');

  const btnSilentMode = document.getElementById('btn-silent-mode');
  const btnVoiceSpeed = document.getElementById('btn-voice-speed');
  if (btnVoiceSpeed) {
    const SPEEDS = [1.0, 1.25, 1.5, 2.0];
    let speedIdx = 2; // padrão 1.5x
    if (window.CronicasAudioEngine && typeof window.CronicasAudioEngine.getSpeechSpeed === 'function') {
      const saved = window.CronicasAudioEngine.getSpeechSpeed();
      const found = SPEEDS.indexOf(saved);
      if (found >= 0) speedIdx = found;
      btnVoiceSpeed.textContent = `${SPEEDS[speedIdx]}×`;
    }
    btnVoiceSpeed.addEventListener('click', () => {
      speedIdx = (speedIdx + 1) % SPEEDS.length;
      const mult = SPEEDS[speedIdx];
      if (window.CronicasAudioEngine && typeof window.CronicasAudioEngine.setSpeechSpeed === 'function') {
        window.CronicasAudioEngine.setSpeechSpeed(mult);
        window.CronicasAudioEngine.showCaption(`Velocidade da voz: ${mult}×`);
      }
      btnVoiceSpeed.textContent = `${mult}×`;
    });
  }
  const betaWelcomeOverlay = document.getElementById('beta-welcome-overlay');
  const btnBetaStart = document.getElementById('btn-beta-start');

  function buildShareText(chapterLabel) {
    const elapsed = formatDuration(Date.now() - (state.startedAt || Date.now()));
    const cluePct = Math.min(100, Math.round((state.clues.length / 10) * 100));
    return [
      `🐍 Crônicas do IFJC — ${chapterLabel}`,
      `⏱️ Tempo: ${elapsed}`,
      `🔎 Pistas: ${cluePct}%`,
      `🥚 Easter Eggs: ${state.easterEggs.length}/${TOTAL_EGGS}`,
      `❤️ Sobrevivências em armadilhas: ${state.survivals}`,
      `Jogue em: https://infojc-calouros-2027.vercel.app/cronicas`,
    ].join('\n');
  }

  function openChapterShare(chapterKey, chapterLabel) {
    if (!chapterShareOverlay) return;
    if (!state.sharedChapters.includes(chapterKey)) {
      state.sharedChapters.push(chapterKey);
      try { window.InfoJCMissions?.emit('cronicas:clue_or_chapter', 3); } catch (_) {}
      saveProgress();
    }
    if (shareSummary) shareSummary.textContent = buildShareText(chapterLabel);
    setHidden(chapterShareOverlay, false);
  }

  function triggerTrap(trap) {
    if (!trap) return;
    state.activeTrap = trap;
    triggerShake(0.35, 6);
    playSfx(trap.sfx || 'glitch');
    if (window.CronicasAudioEngine) window.CronicasAudioEngine.showCaption('[Armadilha ativada]');
    if (trapTitle) trapTitle.textContent = trap.deathTitle || 'ARMADILHA ATIVADA';
    if (trapMessage) trapMessage.textContent = trap.deathMessage || '';
    if (trapEasterEgg) trapEasterEgg.textContent = trap.easterEgg || '';
    setHidden(trapOverlay, false);
  }

  function startSurvivalQuiz() {
    setHidden(trapOverlay, true);
    const bank = Array.isArray(window.SURVIVAL_QUIZ_BANK) ? window.SURVIVAL_QUIZ_BANK.slice() : [];
    for (let i = bank.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [bank[i], bank[j]] = [bank[j], bank[i]];
    }
    const questions = bank.slice(0, 5);
    if (questions.length === 0) {
      setHidden(quizOverlay, true);
      return;
    }
    state.quizState = { questions, idx: 0, correct: 0, answered: false, savedPos: { room: state.room, x: state.player.x, y: state.player.y } };
    setHidden(quizOverlay, false);
    renderQuizQuestion();
  }

  function renderQuizQuestion() {
    const q = state.quizState;
    if (!q) return;
    const item = q.questions[q.idx];
    if (quizProgress) quizProgress.textContent = `Pergunta ${q.idx + 1}/${q.questions.length} • Acertos: ${q.correct}`;
    if (quizQuestion) quizQuestion.textContent = item.question;
    if (quizComment) quizComment.textContent = '';
    if (btnQuizNext) {
      btnQuizNext.textContent = 'Próxima';
      btnQuizNext.hidden = true;
    }
    q.answered = false;
    if (quizOptions) {
      quizOptions.innerHTML = '';
      item.options.forEach((opt, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'choice-btn';
        b.textContent = opt;
        b.addEventListener('click', () => {
          if (q.answered) return;
          q.answered = true;
          const ok = i === item.correctIndex;
          if (ok) { q.correct++; playSfx('success'); }
          else { playSfx('error'); triggerShake(0.2, 4); }
          if (quizComment) quizComment.textContent = (ok ? '✓ ' : '✕ ') + (item.pythosComment || '');
          Array.from(quizOptions.children).forEach((el, idx) => {
            el.disabled = true;
            if (idx === item.correctIndex) el.style.borderColor = '#10b981';
          });
          if (btnQuizNext) {
            btnQuizNext.textContent = q.idx + 1 < q.questions.length ? 'Próxima ▶' : 'Ver Resultado';
            btnQuizNext.hidden = false;
          }
        });
        quizOptions.appendChild(b);
      });
    }
  }

  if (btnStartQuiz) btnStartQuiz.addEventListener('click', startSurvivalQuiz);
  if (btnQuizNext) {
    btnQuizNext.addEventListener('click', () => {
      const q = state.quizState;
      if (!q) return;
      if (q.showingVerdict) {
        setHidden(quizOverlay, true);
        if (q.passed) {
          state.survivals++;
          saveProgress();
          updateHud();
          if (window.CronicasAudioEngine) window.CronicasAudioEngine.showCaption(`Sobreviveu! (${q.correct}/${q.questions.length} acertos)`);
        } else {
          const cp = state.checkpoint || { room: 'campus', x: 112, y: 168 };
          enterRoom(cp.room, cp.x, cp.y);
          if (window.CronicasAudioEngine) window.CronicasAudioEngine.showCaption(`Voltou ao checkpoint (${q.correct}/${q.questions.length} acertos).`);
        }
        state.quizState = null;
        return;
      }
      if (q.idx + 1 < q.questions.length) {
        q.idx++;
        renderQuizQuestion();
      } else {
        q.showingVerdict = true;
        q.passed = q.correct >= 3;
        if (quizOptions) quizOptions.innerHTML = '';
        if (quizProgress) quizProgress.textContent = `VEREDITO FINAL — ${q.correct}/${q.questions.length} acertos`;
        if (quizQuestion) {
          quizQuestion.textContent = q.passed
            ? '✅ SOBREVIVEU! Você continua exatamente de onde parou.'
            : '❌ DERROTADO! Você voltará ao último checkpoint salvo.';
          quizQuestion.className = q.passed ? 'quiz-verdict-ok' : 'quiz-verdict-fail';
        }
        if (quizComment) {
          quizComment.textContent = q.passed
            ? 'Pythos sibila: "Impressivo... por enquanto você escapou."'
            : 'Pythos sibila: "Volte ao checkpoint e pense melhor da próxima vez."';
        }
        btnQuizNext.textContent = q.passed ? 'Continuar de onde parei ▶' : 'Voltar ao checkpoint ↺';
        btnQuizNext.hidden = false;
        playSfx(q.passed ? 'success' : 'error');
      }
    });
  }

  if (btnCopyChapterResult) {
    btnCopyChapterResult.addEventListener('click', () => {
      const txt = shareSummary ? shareSummary.textContent : '';
      if (navigator.clipboard && txt) navigator.clipboard.writeText(txt).catch(() => {});
      btnCopyChapterResult.textContent = '✓ Copiado!';
      setTimeout(() => { btnCopyChapterResult.textContent = 'Copiar Resultado'; }, 1800);
    });
  }
  if (btnChapterContinue) {
    btnChapterContinue.addEventListener('click', () => {
      setHidden(chapterShareOverlay, true);
      triggerEntryNarration(currentRoom());
    });
  }

  if (btnSilentMode) {
    btnSilentMode.addEventListener('click', () => {
      unlockAudio();
      state.silentMode = !state.silentMode;
      btnSilentMode.classList.toggle('is-active', state.silentMode);
      if (window.CronicasAudioEngine) {
        window.CronicasAudioEngine.setSilentMode(state.silentMode);
        window.CronicasAudioEngine.showCaption(state.silentMode ? '[Modo Silencioso ativado — legendas ON]' : '[Áudio reativado]');
      }
    });
  }

  function injectTrapsIntoRooms() {
    const traps = Array.isArray(window.TRAPS_DATA) ? window.TRAPS_DATA : [];
    const trapCoords = {
      campus: { x: 400, y: 196 },
      corridor: { x: 402, y: 190 },
      lab01: { x: 406, y: 186 },
      server: { x: 396, y: 196 },
      gallery: { x: 396, y: 192 },
    };
    traps.forEach(t => {
      const r = ROOMS[t.room];
      const pos = trapCoords[t.room];
      if (!r || !pos || !Array.isArray(r.objects)) return;
      if (r.objects.some(o => o.id === t.id)) return;
      r.objects.push({
        id: t.id,
        type: 'trap',
        x: pos.x,
        y: pos.y,
        w: 24,
        h: 22,
        label: t.objectName,
        icon: '⚠️',
        trapData: t,
      });
    });
  }

  if (btnBetaStart) {
    btnBetaStart.addEventListener('click', () => {
      state.betaWelcomeSeen = true;
      setHidden(betaWelcomeOverlay, true);
      saveProgress();
      if (!state.charSelected) openCharSelect();
    });
  }

  // ── Inventário Funcional: Inspecionar / Equipar / Usar ──
  const itemInspectOverlay = document.getElementById('item-inspect-overlay');
  const inspectIcon = document.getElementById('inspect-icon');
  const inspectName = document.getElementById('inspect-name');
  const inspectDesc = document.getElementById('inspect-desc');
  const btnInspectEquip = document.getElementById('btn-inspect-equip');
  const inspectClose = document.getElementById('inspect-close');
  const btnUseContext = document.getElementById('btn-use-context');
  let inspectedItemId = null;

  function openItemInspect(item) {
    if (!item || !itemInspectOverlay) return;
    inspectedItemId = item.id;
    if (inspectIcon) inspectIcon.textContent = item.icon || '📦';
    if (inspectName) inspectName.textContent = item.name || item.id;
    if (inspectDesc) inspectDesc.textContent = item.desc || 'Nenhuma inscrição visível.';
    if (btnInspectEquip) {
      const equipped = state.selectedItemId === item.id;
      btnInspectEquip.textContent = equipped ? 'DESEQUIPAR' : 'EQUIPAR / USAR NO CENÁRIO';
      btnInspectEquip.classList.toggle('is-equipped', equipped);
    }
    setHidden(itemInspectOverlay, false);
    playSfx('click');
  }

  invSlots.forEach((slot, idx) => {
    slot.addEventListener('click', () => {
      const item = state.inventory[idx];
      if (item) openItemInspect(item);
    });
  });

  if (btnInspectEquip) {
    btnInspectEquip.addEventListener('click', () => {
      if (!inspectedItemId) return;
      state.selectedItemId = state.selectedItemId === inspectedItemId ? null : inspectedItemId;
      updateHud();
      setHidden(itemInspectOverlay, true);
      playSfx('item');
    });
  }
  if (inspectClose) inspectClose.addEventListener('click', () => setHidden(itemInspectOverlay, true));

  if (btnUseContext) {
    btnUseContext.addEventListener('click', () => {
      if (state.nearbyObj) openObjectDialogue(state.nearbyObj);
    });
  }

  // ── Seletor discreto de capítulos + contexto para Feedback ──
  const chapterMenuBtn = document.getElementById('chapter-menu-btn');
  const chapterMenuPanel = document.getElementById('chapter-menu-panel');
  const chapterMenuStatus = document.getElementById('chapter-menu-status');
  const chMeta0 = document.getElementById('ch-meta-ch0');
  const chMeta1 = document.getElementById('ch-meta-ch1');
  const chMeta2 = document.getElementById('ch-meta-ch2');
  const chapterJumpButtons = Array.from(document.querySelectorAll('[data-jump-chapter]'));

  function updateChapterMenu() {
    if (!chapterMenuPanel) return;
    const curCh = currentChapterIdFromRoom(state.room);
    const ch0Solved = state.solvedEnigmas.includes('ch0_porta_corredor') ? 1 : 0;
    const ch1List = ['ch1_painel_relogio', 'ch1_cifra_fita', 'ch1_reles_logicos'];
    const ch1Solved = ch1List.filter(id => state.solvedEnigmas.includes(id)).length;
    const ch2List = ['ch2_sequencia_arquivos', 'ch2_rota_fantasma', 'ch2_matriz_subpixel', 'ch2_assinatura_espelho'];
    const ch2Solved = ch2List.filter(id => state.solvedEnigmas.includes(id)).length;
    const cap1Open = isCap1Unlocked();
    const cap2Open = isCap2Unlocked();
    const xp = computeXp(buildCompletedChapters());

    if (chapterMenuStatus) {
      chapterMenuStatus.textContent = `${xp} XP • ${state.solvedEnigmas.length}/${TOTAL_STEPS} enigmas • ${state.easterEggs.length}/${TOTAL_EGGS} eggs`;
    }
    if (chMeta0) chMeta0.textContent = ch0Solved ? '✓ Concluído — clique para rejogar' : '0/1 enigma • Pátio Inicial';
    if (chMeta1) {
      chMeta1.textContent = cap1Open
        ? `${ch1Solved}/3 enigmas • ${ch1Solved >= 3 ? 'Concluído — rejogar' : 'Laboratório 01'}`
        : 'Bloqueado — conclua o Prólogo primeiro';
    }
    if (chMeta2) {
      chMeta2.textContent = !isCh2Released()
        ? `Libera em 09/01 às 09h00 (${formatCh2Countdown()})`
        : cap2Open
          ? `${ch2Solved}/4 enigmas • Desbloqueado`
          : `Bloqueado — faltam ${Math.max(0, 3 - ch1Solved)} enigma(s) do Cap. 1`;
    }
    chapterJumpButtons.forEach(btn => {
      const target = btn.getAttribute('data-jump-chapter');
      btn.classList.toggle('is-current', target === curCh);
      if (target === 'ch1') btn.disabled = !cap1Open;
      else if (target === 'ch2') btn.disabled = !cap2Open;
      else btn.disabled = false;
    });
  }

  function jumpToChapter(chId) {
    if (chId === 'ch0') {
      enterRoom('campus', 84, 176);
    } else if (chId === 'ch1') {
      if (!isCap1Unlocked()) return;
      if (!state.unlockedRooms.includes('lab01')) state.unlockedRooms.push('lab01');
      enterRoom('lab01', 240, 200);
    } else if (chId === 'ch2') {
      if (!isCap2Unlocked()) return;
      if (!state.unlockedRooms.includes('server')) state.unlockedRooms.push('server');
      enterRoom('server', 240, 196);
    }
    if (chapterMenuPanel) {
      chapterMenuPanel.hidden = true;
      if (chapterMenuBtn) chapterMenuBtn.setAttribute('aria-expanded', 'false');
    }
  }

  if (chapterMenuBtn && chapterMenuPanel) {
    chapterMenuBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = chapterMenuPanel.hidden;
      if (willOpen) updateChapterMenu();
      chapterMenuPanel.hidden = !willOpen;
      chapterMenuBtn.setAttribute('aria-expanded', String(willOpen));
    });
    document.addEventListener('click', (e) => {
      if (!chapterMenuPanel.hidden && !chapterMenuPanel.contains(e.target) && e.target !== chapterMenuBtn) {
        chapterMenuPanel.hidden = true;
        chapterMenuBtn.setAttribute('aria-expanded', 'false');
      }
    });
    chapterJumpButtons.forEach(btn => {
      btn.addEventListener('click', () => jumpToChapter(btn.getAttribute('data-jump-chapter')));
    });
  }

  // ── Preloader (Assets + Fontes + Sync Neon PostgreSQL) ──
  const loadingOverlay = document.getElementById('game-loading-overlay');
  const loadingBar = document.getElementById('game-loading-bar');
  const loadingText = document.getElementById('game-loading-text');
  const loadingPct = document.getElementById('game-loading-pct');
  const loadingSkipBtn = document.getElementById('game-loading-skip');

  const PRELOAD_ASSETS = [
    '/assets/logo-info.svg',
    'assets/pythos-snake.png',
    'assets/avatars/cafe_e_foco_anim.gif',
    'assets/avatars/comunicador_anim.gif',
    'assets/avatars/criativo_madrugada_anim.gif',
    'assets/avatars/curioso_sem_freio_anim.gif',
    'assets/avatars/diplomata_anim.gif',
    'assets/avatars/espirito_livre_anim.gif',
    'assets/avatars/estrategista_anim.gif',
    'assets/avatars/guardiao_empatico_anim.gif',
    'assets/avatars/mente_analitica_anim.gif',
    'assets/avatars/perfeccionista_anim.gif',
    'assets/avatars/pythos_anim.gif',
    'assets/avatars/resolvedor_bo_anim.gif',
    'assets/avatars/visionario_anim.gif',
  ];

  function setLoadingProgress(pct, label) {
    const safePct = Math.max(0, Math.min(100, Math.round(pct)));
    if (loadingBar) loadingBar.style.width = `${safePct}%`;
    if (loadingPct) loadingPct.textContent = `${safePct}%`;
    if (loadingText && label) loadingText.textContent = label;
  }

  function preloadImage(src) {
    return new Promise((resolve) => {
      const img = new Image();
      const done = () => resolve(src);
      img.onload = done;
      img.onerror = done;
      img.src = src;
    });
  }

  function hideLoadingOverlay() {
    if (!loadingOverlay || loadingOverlay.classList.contains('is-done')) return;
    setLoadingProgress(100, 'Tudo pronto!');
    setTimeout(() => {
      loadingOverlay.classList.add('is-done');
      setTimeout(() => {
        if (loadingOverlay) loadingOverlay.hidden = true;
      }, 380);
    }, 180);
  }

  async function waitForAllResources() {
    const totalSteps = PRELOAD_ASSETS.length + 2; // +1 banco/progresso, +1 fontes
    let completed = 0;
    const bump = (label) => {
      completed += 1;
      setLoadingProgress((completed / totalSteps) * 100, label);
    };

    const skipTimer = setTimeout(() => {
      if (loadingSkipBtn) loadingSkipBtn.hidden = false;
      if (loadingText) loadingText.textContent = 'Conexão lenta — você pode continuar.';
    }, 6500);

    const raceWithTimeout = (promise, ms) =>
      Promise.race([promise, new Promise((resolve) => setTimeout(resolve, ms))]);

    const loadDbTask = loadProgress()
      .catch(() => {})
      .then(() => bump('Progresso sincronizado'));

    const loadFontsTask = (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve())
      .catch(() => {})
      .then(() => bump('Fontes carregadas'));

    const loadAssetsTask = Promise.all(
      PRELOAD_ASSETS.map((src) =>
        preloadImage(src).then(() => bump('Carregando sprites e cenários...'))
      )
    );

    const releaseEarly = new Promise((resolve) => {
      if (loadingSkipBtn) {
        loadingSkipBtn.addEventListener('click', resolve, { once: true });
      }
    });

    await Promise.race([
      Promise.all([loadDbTask, loadFontsTask, loadAssetsTask]),
      raceWithTimeout(releaseEarly, 9500),
    ]);
    clearTimeout(skipTimer);
  }

  async function init() {
    setLoadingProgress(6, 'Sincronizando com o servidor...');
    getPreviewKey();
    injectTrapsIntoRooms();
    await Promise.all([waitForAllResources(), syncCh2ReleaseStatus()]);
    const params = new URLSearchParams(window.location.search);
    const requestedCh = params.get('chapter');
    if (requestedCh === 'ch0') {
      state.room = 'campus';
      state.player.x = 84;
      state.player.y = 176;
    } else if (requestedCh === 'ch1' && isCap1Unlocked()) {
      if (!state.unlockedRooms.includes('lab01')) state.unlockedRooms.push('lab01');
      state.room = 'lab01';
      state.player.x = 240;
      state.player.y = 200;
    } else if (requestedCh === 'ch2' && isCap2Unlocked()) {
      if (!state.unlockedRooms.includes('server')) state.unlockedRooms.push('server');
      state.room = 'server';
      state.player.x = 240;
      state.player.y = 196;
    }
    if (ROOMS[state.room]?.chapter === 'ch2' && !isCh2Released()) {
      state.room = 'corridor';
      state.player.x = 268;
      state.player.y = 110;
    }
    switchDossierTab('clues');
    updateBgmMode(state.room);
    updateHud();
    updateChapterMenu();
    const isBeta = params.get('beta') === '1';
    if (isBeta && !state.betaWelcomeSeen && betaWelcomeOverlay) {
      setHidden(betaWelcomeOverlay, false);
      setHidden(charOverlay, true);
    } else if (!state.charSelected) {
      openCharSelect();
    } else {
      setHidden(charOverlay, true);
    }
    hideLoadingOverlay();
    requestAnimationFrame(loop);
  }

  init();
})();
