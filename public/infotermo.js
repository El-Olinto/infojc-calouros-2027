(function () {
  'use strict';

  const DEFAULT_WORD_LENGTH = 5;
  const DEFAULT_MAX_ATTEMPTS = 7;
  const SHARE_URL = 'https://infojc-calouros-2027.vercel.app/infotermo';
  const PLAYER_NAME_KEY = 'infojc_player_name';
  const STATE_PREFIX = 'infojc_termo_state_';

  const KB_ROWS = [
    ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
    ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
    ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'BACKSPACE']
  ];

  const STATE_PRIORITY = { absent: 1, present: 2, correct: 3 };
  const EMOJI_MAP = { correct: '🟩', present: '🟨', absent: '⬛' };

  const el = {
    navToggle: document.getElementById('nav-toggle'),
    navLinks: document.getElementById('nav-links'),
    puzzleBadge: document.getElementById('termo-puzzle-badge'),
    dateBadge: document.getElementById('termo-date-badge'),
    timer: document.getElementById('termo-timer'),
    attempts: document.getElementById('termo-attempts'),
    helpToggle: document.getElementById('termo-help-toggle'),
    rules: document.getElementById('termo-rules'),
    hintLabel: document.getElementById('termo-hint-label'),
    hintToggle: document.getElementById('termo-hint-toggle'),
    hintText: document.getElementById('termo-hint-text'),
    toast: document.getElementById('termo-toast'),
    board: document.getElementById('termo-board'),
    keyboard: document.getElementById('termo-keyboard'),
    resultCard: document.getElementById('termo-result-card'),
    resultIcon: document.getElementById('termo-result-icon'),
    resultTitle: document.getElementById('termo-result-title'),
    resultMeta: document.getElementById('termo-result-meta'),
    secretBox: document.getElementById('termo-secret-box'),
    secretWord: document.getElementById('termo-secret-word'),
    saveForm: document.getElementById('termo-save-form'),
    playerName: document.getElementById('termo-player-name'),
    saveBtn: document.getElementById('termo-save-btn'),
    saveFeedback: document.getElementById('termo-save-feedback'),
    sharePreview: document.getElementById('termo-share-preview'),
    copyBtn: document.getElementById('termo-copy-btn'),
    waLink: document.getElementById('termo-wa-link'),
    refreshRanking: document.getElementById('termo-refresh-ranking'),
    tabDaily: document.getElementById('tab-btn-daily'),
    tabWeekly: document.getElementById('tab-btn-weekly'),
    tabAlltime: document.getElementById('tab-btn-alltime'),
    panelDaily: document.getElementById('tab-panel-daily'),
    panelWeekly: document.getElementById('tab-panel-weekly'),
    panelAlltime: document.getElementById('tab-panel-alltime'),
    rankDaily: document.getElementById('termo-rank-daily'),
    rankWeekly: document.getElementById('termo-rank-weekly'),
    rankAlltime: document.getElementById('termo-rank-alltime'),
    weekLabel: document.getElementById('termo-week-label')
  };

  let game = {
    dayKey: '',
    puzzleNumber: 1,
    wordLength: DEFAULT_WORD_LENGTH,
    maxAttempts: DEFAULT_MAX_ATTEMPTS,
    hint: '',
    hintUnlockAfter: 3,
    hintUnlocked: false,
    hintFetching: false,
    guesses: [],
    statesList: [],
    currentGuess: '',
    won: false,
    finished: false,
    startedAt: null,
    elapsedMs: 0,
    secretWord: '',
    savedToDb: false,
    alreadyPlayed: false,
    submitting: false,
    revealing: false
  };

  let keyStates = {};
  let timerInterval = null;
  let toastTimeout = null;
  let tiles = [];
  let rowEls = [];
  let keyButtons = {};
  let latestRankings = { daily_top: [], weekly_top: [], alltime_top: [], week_key: '' };

  function normalizeLetter(raw) {
    if (!raw || typeof raw !== 'string') return '';
    return raw
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toUpperCase()
      .replace(/[^A-Z]/g, '');
  }

  function formatTime(ms) {
    const totalSec = Math.max(0, Math.floor((Number(ms) || 0) / 1000));
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return String(mins).padStart(2, '0') + ':' + String(secs).padStart(2, '0');
  }

  function formatDayKey(dayKey) {
    if (!dayKey || !/^\d{4}-\d{2}-\d{2}$/.test(dayKey)) return 'PALAVRA DIÁRIA';
    const parts = dayKey.split('-');
    return parts[2] + '/' + parts[1] + '/' + parts[0];
  }

  function stateStorageKey(dayKey) {
    return STATE_PREFIX + dayKey;
  }

  function loadPlayerName() {
    try {
      return (localStorage.getItem(PLAYER_NAME_KEY) || '').trim();
    } catch (_) {
      return '';
    }
  }

  function savePlayerName(name) {
    try {
      localStorage.setItem(PLAYER_NAME_KEY, name.trim());
    } catch (_) {
      // ignora erro de quota/privado
    }
  }

  function saveGameState() {
    if (!game.dayKey) return;
    try {
      const payload = {
        day_key: game.dayKey,
        puzzle_number: game.puzzleNumber,
        guesses: game.guesses,
        statesList: game.statesList,
        won: game.won,
        finished: game.finished,
        startedAt: game.startedAt,
        elapsedMs: getElapsedMs(),
        secretWord: game.secretWord,
        savedToDb: game.savedToDb,
        alreadyPlayed: game.alreadyPlayed
      };
      localStorage.setItem(stateStorageKey(game.dayKey), JSON.stringify(payload));
    } catch (_) {
      // ignora erro de localStorage
    }
  }

  function loadGameState(dayKey) {
    try {
      const raw = localStorage.getItem(stateStorageKey(dayKey));
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || parsed.day_key !== dayKey) return null;
      return parsed;
    } catch (_) {
      return null;
    }
  }

  function getElapsedMs() {
    if (game.finished) return game.elapsedMs;
    if (!game.startedAt) return game.elapsedMs;
    return Math.max(game.elapsedMs, Date.now() - game.startedAt);
  }

  function updateStatusUI() {
    el.timer.textContent = formatTime(getElapsedMs());
    el.attempts.textContent = game.guesses.length + '/' + game.maxAttempts;
  }

  function startTimerIfNeeded() {
    if (game.finished) return;
    if (!game.startedAt) {
      game.startedAt = Date.now() - game.elapsedMs;
      saveGameState();
    }
    if (!timerInterval) {
      timerInterval = setInterval(updateStatusUI, 1000);
    }
  }

  function stopTimer() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
    if (game.startedAt && !game.finished) {
      game.elapsedMs = Math.max(game.elapsedMs, Date.now() - game.startedAt);
    }
    updateStatusUI();
  }

  function showToast(message, type, durationMs) {
    if (toastTimeout) clearTimeout(toastTimeout);
    el.toast.textContent = message;
    el.toast.className = 'termo-toast is-visible' + (type ? ' is-' + type : '');
    if (durationMs !== 0) {
      toastTimeout = setTimeout(() => {
        el.toast.className = 'termo-toast';
      }, durationMs || 2600);
    }
  }

  function buildBoard() {
    el.board.innerHTML = '';
    tiles = [];
    rowEls = [];

    for (let r = 0; r < game.maxAttempts; r++) {
      const rowEl = document.createElement('div');
      rowEl.className = 'termo-row';
      rowEl.setAttribute('role', 'row');
      const rowTiles = [];

      for (let c = 0; c < game.wordLength; c++) {
        const tile = document.createElement('div');
        tile.className = 'termo-tile';
        tile.setAttribute('role', 'gridcell');
        tile.setAttribute('aria-label', 'Linha ' + (r + 1) + ', coluna ' + (c + 1));
        rowEl.appendChild(tile);
        rowTiles.push(tile);
      }

      el.board.appendChild(rowEl);
      rowEls.push(rowEl);
      tiles.push(rowTiles);
    }
  }

  function buildKeyboard() {
    el.keyboard.innerHTML = '';
    keyButtons = {};

    KB_ROWS.forEach((row) => {
      const rowEl = document.createElement('div');
      rowEl.className = 'termo-kb-row';

      row.forEach((key) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'termo-key';
        btn.dataset.key = key;

        if (key === 'ENTER') {
          btn.classList.add('is-wide');
          btn.textContent = 'ENTER';
          btn.setAttribute('aria-label', 'Enviar tentativa');
        } else if (key === 'BACKSPACE') {
          btn.classList.add('is-wide');
          btn.textContent = '⌫';
          btn.setAttribute('aria-label', 'Apagar letra');
        } else {
          btn.textContent = key;
          btn.setAttribute('aria-label', 'Letra ' + key);
        }

        btn.addEventListener('click', () => handleInput(key));
        rowEl.appendChild(btn);
        keyButtons[key] = btn;
      });

      el.keyboard.appendChild(rowEl);
    });
  }

  function applyKeyState(letter, state) {
    const ch = normalizeLetter(letter);
    if (!ch || !STATE_PRIORITY[state]) return;
    const prev = keyStates[ch];
    if (!prev || STATE_PRIORITY[state] > STATE_PRIORITY[prev]) {
      keyStates[ch] = state;
      const btn = keyButtons[ch];
      if (btn) {
        btn.classList.remove('state-correct', 'state-present', 'state-absent');
        btn.classList.add('state-' + state);
      }
    }
  }

  const TILE_STATE_LABELS = {
    correct: 'correta',
    present: 'presente',
    absent: 'ausente',
  };

  function prefersReducedMotion() {
    return typeof window.matchMedia === 'function'
      && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function setTileAriaLabel(tile, rowIdx, colIdx, ch, state) {
    if (!tile) return;
    if (ch && state && TILE_STATE_LABELS[state]) {
      tile.setAttribute('aria-label', ch + ', ' + TILE_STATE_LABELS[state]);
    } else if (ch) {
      tile.setAttribute('aria-label', ch);
    } else {
      tile.setAttribute('aria-label', 'Linha ' + (rowIdx + 1) + ', coluna ' + (colIdx + 1));
    }
  }

  function renderCurrentRow(animateIndex) {
    const rowIdx = game.guesses.length;
    if (rowIdx >= game.maxAttempts) return;
    const rowTiles = tiles[rowIdx];

    for (let c = 0; c < game.wordLength; c++) {
      const tile = rowTiles[c];
      const ch = game.currentGuess[c] || '';
      tile.textContent = ch;
      tile.classList.toggle('is-filled', Boolean(ch));
      setTileAriaLabel(tile, rowIdx, c, ch, null);
      if (c === animateIndex && ch && !prefersReducedMotion()) {
        tile.classList.remove('is-pop');
        void tile.offsetWidth;
        tile.classList.add('is-pop');
      }
    }
  }

  function renderSavedBoard() {
    keyStates = {};
    Object.values(keyButtons).forEach((btn) => {
      btn.classList.remove('state-correct', 'state-present', 'state-absent');
    });

    for (let r = 0; r < game.guesses.length; r++) {
      const guess = game.guesses[r] || '';
      const states = game.statesList[r] || [];
      for (let c = 0; c < game.wordLength; c++) {
        const tile = tiles[r][c];
        const ch = guess[c] || '';
        const st = states[c] || 'absent';
        tile.textContent = ch;
        tile.classList.remove('is-filled', 'state-correct', 'state-present', 'state-absent');
        tile.classList.add('state-' + st);
        setTileAriaLabel(tile, r, c, ch, st);
        applyKeyState(ch, st);
      }
    }
    updateStatusUI();
  }

  function shakeRow(rowIdx) {
    if (prefersReducedMotion()) return;
    const rowEl = rowEls[rowIdx];
    if (!rowEl) return;
    rowEl.classList.remove('is-shake');
    void rowEl.offsetWidth;
    rowEl.classList.add('is-shake');
  }

  function revealRow(rowIdx, guess, states, onDone) {
    game.revealing = true;
    const rowTiles = tiles[rowIdx];

    if (prefersReducedMotion()) {
      for (let c = 0; c < game.wordLength; c++) {
        const tile = rowTiles[c];
        const ch = guess[c] || '';
        const st = states[c] || 'absent';
        tile.textContent = ch;
        tile.classList.remove('is-filled', 'state-correct', 'state-present', 'state-absent');
        tile.classList.add('state-' + st);
        setTileAriaLabel(tile, rowIdx, c, ch, st);
        applyKeyState(ch, st);
      }
      game.revealing = false;
      if (typeof onDone === 'function') onDone();
      return;
    }

    const stepMs = 170;

    for (let c = 0; c < game.wordLength; c++) {
      const tile = rowTiles[c];
      const ch = guess[c] || '';
      const st = states[c] || 'absent';

      setTimeout(() => {
        tile.classList.add('is-flip');
        setTimeout(() => {
          tile.textContent = ch;
          tile.classList.remove('is-filled', 'state-correct', 'state-present', 'state-absent');
          tile.classList.add('state-' + st);
          setTileAriaLabel(tile, rowIdx, c, ch, st);
        }, 250);
      }, c * stepMs);
    }

    const totalMs = (game.wordLength - 1) * stepMs + 540;
    setTimeout(() => {
      for (let c = 0; c < game.wordLength; c++) {
        applyKeyState(guess[c], states[c]);
      }
      game.revealing = false;
      if (typeof onDone === 'function') onDone();
    }, totalMs);
  }

  function bounceRow(rowIdx) {
    if (prefersReducedMotion()) return;
    const rowTiles = tiles[rowIdx];
    if (!rowTiles) return;
    rowTiles.forEach((tile, idx) => {
      setTimeout(() => {
        tile.classList.remove('is-bounce');
        void tile.offsetWidth;
        tile.classList.add('is-bounce');
      }, idx * 80);
    });
  }

  function getPlayerWeeklyStatus(playerName) {
    const target = String(playerName || '').trim().toLowerCase();
    if (!target) return { position: null, isFirst: false, streak: 0, badge: '' };
    const idx = latestRankings.weekly_top.findIndex(
      (e) => String(e.player_name || '').trim().toLowerCase() === target
    );
    const weeklyEntry = idx >= 0 ? latestRankings.weekly_top[idx] : null;
    const fallbackEntry =
      weeklyEntry ||
      latestRankings.daily_top.find((e) => String(e.player_name || '').trim().toLowerCase() === target) ||
      latestRankings.alltime_top.find((e) => String(e.player_name || '').trim().toLowerCase() === target);
    const streak = Number((fallbackEntry && (fallbackEntry.streak ?? fallbackEntry.current_streak)) || 0);
    const badge = (fallbackEntry && fallbackEntry.badge) ? String(fallbackEntry.badge) : '';
    return {
      position: idx >= 0 ? idx + 1 : null,
      isFirst: idx === 0,
      streak,
      badge
    };
  }

  function buildShareText() {
    const numStr = String(game.puzzleNumber || 1).padStart(2, '0');
    const scoreStr = game.won ? game.guesses.length + '/' + game.maxAttempts : 'X/' + game.maxAttempts;
    const lines = game.statesList.map((row) =>
      row.map((st) => EMOJI_MAP[st] || '⬛').join('')
    );
    const status = getPlayerWeeklyStatus((el.playerName && el.playerName.value) || loadPlayerName());
    const extras = [];
    if (status.isFirst) extras.push('👑 1º da semana!');
    else if (status.position) extras.push('#' + status.position + ' da semana');
    if (status.streak > 0) extras.push('🔥 ' + status.streak);
    if (status.badge) extras.push(status.badge);
    const extraLine = extras.length ? extras.join(' • ') + '\n' : '';
    return (
      '🐍 INFOJC Termo #' + numStr + ' • ' + scoreStr + '\n' +
      extraLine +
      lines.join('\n') + '\n' +
      'Jogue agora e tente bater meu tempo: ' + SHARE_URL
    );
  }

  function renderResultCard() {
    el.resultCard.hidden = false;
    const timeStr = formatTime(game.elapsedMs);
    const attemptStr = game.won ? game.guesses.length + '/' + game.maxAttempts : 'X/' + game.maxAttempts;
    const status = getPlayerWeeklyStatus((el.playerName && el.playerName.value) || loadPlayerName());

    if (game.won) {
      el.resultIcon.textContent = status.isFirst ? '👑' : '🎉';
      el.resultTitle.textContent = status.isFirst ? '👑 1º da semana!' : 'Mandou bem demais!';
      el.resultMeta.textContent = 'Acertou em ' + attemptStr + ' • Tempo ' + timeStr;
    } else {
      el.resultIcon.textContent = '🧩';
      el.resultTitle.textContent = 'Foi por pouco!';
      el.resultMeta.textContent = 'Tentativas ' + attemptStr + ' • Tempo ' + timeStr;
    }

    if (status.streak > 0 || status.badge) {
      const parts = [];
      if (status.streak > 0) parts.push('🔥 ' + status.streak + (status.streak === 1 ? ' dia seguido' : ' dias seguidos'));
      if (status.badge) parts.push(status.badge);
      el.resultMeta.textContent += ' • ' + parts.join(' • ');
    }

    if (game.secretWord) {
      el.secretWord.textContent = game.secretWord;
      el.secretBox.hidden = false;
    } else {
      el.secretBox.hidden = true;
    }

    const savedName = loadPlayerName();
    if (savedName && !el.playerName.value) {
      el.playerName.value = savedName;
    }

    if (game.savedToDb) {
      el.saveBtn.textContent = game.alreadyPlayed ? 'Já registrado hoje' : 'Salvo no ranking ✓';
      el.saveBtn.disabled = true;
      el.playerName.disabled = true;
      el.saveFeedback.className = 'termo-save-feedback is-success';
      el.saveFeedback.textContent = game.alreadyPlayed
        ? 'Sua pontuação de hoje já está registrada no ranking.'
        : 'Pontuação salva no banco de dados com sucesso!';
    } else {
      el.saveBtn.textContent = 'Salvar no ranking';
      el.saveBtn.disabled = false;
      el.playerName.disabled = false;
      el.saveFeedback.className = 'termo-save-feedback';
      el.saveFeedback.textContent = 'Digite seu nome e salve para aparecer no placar da turma.';
    }

    const shareText = buildShareText();
    el.sharePreview.textContent = shareText;
    el.waLink.href = 'https://wa.me/?text=' + encodeURIComponent(shareText);
  }

  async function finalizeGame(won) {
    game.won = won;
    game.finished = true;
    stopTimer();
    game.elapsedMs = Math.max(game.elapsedMs, game.startedAt ? Date.now() - game.startedAt : 0);
    saveGameState();

    if (won) {
      bounceRow(game.guesses.length - 1);
      showToast('Palavra descoberta em ' + game.guesses.length + '/' + game.maxAttempts + '!', 'success', 4000);
      try {
        const winKey = 'infojc_termo_mission_day_' + (game.dayKey || 'today');
        if (!localStorage.getItem(winKey)) {
          localStorage.setItem(winKey, '1');
          window.InfoJCMissions?.emit('infotermo:win', 1);
        }
      } catch (_) {}
    } else {
      showToast('Fim de jogo! Salve para ver a palavra do dia.', 'error', 4000);
    }

    renderResultCard();

    // Se já houver nome salvo no localStorage, pode deixar o usuário confirmar
    // ou salvar automaticamente? Pedir confirmação no card limpo garante nome correto.
    // Porém, se perdeu e ainda não sabemos a palavra secreta, podemos buscar após salvar
    // (ou deixar o formulário focado).
    const isTouch = (typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches)
      || ('ontouchstart' in window);
    if (!game.savedToDb && el.playerName.value.trim()) {
      el.saveBtn.focus();
    } else if (!game.savedToDb && !isTouch) {
      el.playerName.focus();
    }
  }

  async function submitGuess() {
    if (game.submitting || game.revealing || game.finished) return;

    const guess = normalizeLetter(game.currentGuess);
    if (guess.length < game.wordLength) {
      shakeRow(game.guesses.length);
      showToast('Complete as ' + game.wordLength + ' letras!', 'error', 1800);
      return;
    }

    startTimerIfNeeded();
    game.submitting = true;

    try {
      const res = await fetch('/api/games/termo/guess', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ guess })
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        shakeRow(game.guesses.length);
        showToast(data.error || 'Palpite inválido. Tente outra palavra.', 'error', 2400);
        game.submitting = false;
        return;
      }

      const rowIdx = game.guesses.length;
      const confirmedGuess = normalizeLetter(data.guess || guess);
      const states = Array.isArray(data.states) ? data.states : [];

      game.guesses.push(confirmedGuess);
      game.statesList.push(states);
      game.currentGuess = '';
      if (data.won) {
        game.secretWord = confirmedGuess;
      }
      updateStatusUI();
      saveGameState();

      revealRow(rowIdx, confirmedGuess, states, () => {
        game.submitting = false;
        if (data.won) {
          updateHintUI();
          finalizeGame(true);
        } else if (game.guesses.length >= game.maxAttempts) {
          updateHintUI();
          finalizeGame(false);
        } else {
          updateHintUI();
          maybeFetchHint(true);
        }
      });
    } catch (_) {
      shakeRow(game.guesses.length);
      showToast('Sem conexão com o servidor. Tente novamente.', 'error', 2500);
      game.submitting = false;
    }
  }

  function handleInput(key) {
    if (game.finished || game.submitting || game.revealing) return;

    if (key === 'ENTER') {
      submitGuess();
      return;
    }

    if (key === 'BACKSPACE') {
      if (game.currentGuess.length > 0) {
        game.currentGuess = game.currentGuess.slice(0, -1);
        renderCurrentRow(-1);
      }
      return;
    }

    const ch = normalizeLetter(key);
    if (ch.length === 1 && game.currentGuess.length < game.wordLength) {
      startTimerIfNeeded();
      const idx = game.currentGuess.length;
      game.currentGuess += ch;
      renderCurrentRow(idx);
    }
  }

  function handlePhysicalKey(event) {
    const tag = (event.target && event.target.tagName) ? event.target.tagName.toUpperCase() : '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (event.ctrlKey || event.metaKey || event.altKey) return;

    if (event.key === 'Enter') {
      event.preventDefault();
      handleInput('ENTER');
      return;
    }

    if (event.key === 'Backspace') {
      event.preventDefault();
      handleInput('BACKSPACE');
      return;
    }

    const normalized = normalizeLetter(event.key);
    if (normalized.length === 1) {
      handleInput(normalized);
    }
  }

  async function handleSaveScore(event) {
    event.preventDefault();
    if (!game.finished || game.savedToDb) return;

    const name = el.playerName.value.trim();
    if (name.length < 2) {
      el.saveFeedback.className = 'termo-save-feedback is-error';
      el.saveFeedback.textContent = 'Informe seu nome (mínimo 2 caracteres).';
      el.playerName.focus();
      return;
    }

    savePlayerName(name);
    el.saveBtn.disabled = true;
    el.saveBtn.textContent = 'Salvando...';
    el.saveFeedback.className = 'termo-save-feedback';
    el.saveFeedback.textContent = '';

    try {
      const res = await fetch('/api/games/termo/finish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          player_name: name,
          guesses: game.guesses,
          elapsed_ms: Math.round(game.elapsedMs)
        })
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        el.saveBtn.disabled = false;
        el.saveBtn.textContent = 'Salvar no ranking';
        el.saveFeedback.className = 'termo-save-feedback is-error';
        el.saveFeedback.textContent = data.error || 'Não foi possível salvar agora.';
        return;
      }

      game.savedToDb = true;
      game.alreadyPlayed = Boolean(data.already_played);
      if (data.secret_word) {
        game.secretWord = String(data.secret_word).toUpperCase();
      }
      saveGameState();
      renderResultCard();

      if (Array.isArray(data.daily_top) || Array.isArray(data.weekly_top) || Array.isArray(data.alltime_top)) {
        renderRankings(
          data.daily_top || [],
          data.weekly_top || [],
          data.alltime_top || [],
          data.week_key || ''
        );
        renderResultCard();
      } else {
        refreshLeaderboard();
      }
    } catch (_) {
      el.saveBtn.disabled = false;
      el.saveBtn.textContent = 'Salvar no ranking';
      el.saveFeedback.className = 'termo-save-feedback is-error';
      el.saveFeedback.textContent = 'Erro de conexão ao salvar no ranking.';
    }
  }

  function copyShareText() {
    const text = buildShareText();
    const isMobile = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent || '');
    if (isMobile && navigator.share) {
      navigator.share({ title: 'INFOJC Termo', text }).catch((err) => {
        if (err && err.name === 'AbortError') return;
        fallbackCopy(text);
      });
      return;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => {
        showToast('Resultado copiado! Cole no WhatsApp.', 'success', 2400);
        el.copyBtn.textContent = 'Copiado! ✓';
        setTimeout(() => {
          el.copyBtn.textContent = 'Copiar resultado pro WhatsApp';
        }, 2000);
      }).catch(() => fallbackCopy(text));
    } else {
      fallbackCopy(text);
    }
  }

  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast('Resultado copiado! Cole no WhatsApp.', 'success', 2400);
    } catch (_) {
      showToast('Selecione o texto acima para copiar.', 'error', 2600);
    }
    document.body.removeChild(ta);
  }

  function medalFor(index) {
    if (index === 0) return '🥇';
    if (index === 1) return '🥈';
    if (index === 2) return '🥉';
    return String(index + 1) + 'º';
  }

  function renderDailyRanking(list) {
    el.rankDaily.innerHTML = '';
    if (!Array.isArray(list) || list.length === 0) {
      const li = document.createElement('li');
      li.className = 'termo-rank-empty';
      li.textContent = 'Ninguém registrou tempo hoje ainda. Seja o 1º!';
      el.rankDaily.appendChild(li);
      return;
    }

    list.forEach((entry, idx) => {
      const li = document.createElement('li');
      li.className = 'termo-rank-item' + (idx < 3 ? ' is-top' + (idx + 1) : '');

      const pos = document.createElement('span');
      pos.className = 'termo-rank-pos';
      pos.textContent = medalFor(idx);

      const info = document.createElement('div');
      info.style.minWidth = '0';

      const name = document.createElement('div');
      name.className = 'termo-rank-name';
      name.textContent = entry.player_name || 'Anônimo';
      appendPlayerBadges(name, entry);

      const sub = document.createElement('div');
      sub.className = 'termo-rank-sub';
      sub.textContent = entry.won === false ? 'Não acertou' : 'Venceu hoje';

      info.appendChild(name);
      info.appendChild(sub);

      const stats = document.createElement('div');
      stats.className = 'termo-rank-stats';

      const score = document.createElement('span');
      score.className = 'termo-rank-score';
      score.textContent = (entry.won === false ? 'X' : (entry.attempts || '-')) + '/' + game.maxAttempts;

      const time = document.createElement('span');
      time.className = 'termo-rank-time';
      time.textContent = formatTime(entry.elapsed_ms);

      stats.appendChild(score);
      stats.appendChild(time);

      li.appendChild(pos);
      li.appendChild(info);
      li.appendChild(stats);
      el.rankDaily.appendChild(li);
    });
  }

  function renderAlltimeRanking(list) {
    el.rankAlltime.innerHTML = '';
    if (!Array.isArray(list) || list.length === 0) {
      const li = document.createElement('li');
      li.className = 'termo-rank-empty';
      li.textContent = 'Sem histórico ainda. Jogue o desafio de hoje!';
      el.rankAlltime.appendChild(li);
      return;
    }

    list.forEach((entry, idx) => {
      const li = document.createElement('li');
      li.className = 'termo-rank-item' + (idx < 3 ? ' is-top' + (idx + 1) : '');

      const pos = document.createElement('span');
      pos.className = 'termo-rank-pos';
      pos.textContent = medalFor(idx);

      const info = document.createElement('div');
      info.style.minWidth = '0';

      const name = document.createElement('div');
      name.className = 'termo-rank-name';
      name.textContent = entry.player_name || 'Anônimo';
      appendPlayerBadges(name, entry);

      const wins = Number(entry.wins || 0);
      const games = Number(entry.games_played || entry.games || 0);
      const sub = document.createElement('div');
      sub.className = 'termo-rank-sub';
      sub.textContent = wins + (wins === 1 ? ' vitória' : ' vitórias') + ' • ' + games + (games === 1 ? ' partida' : ' partidas');

      info.appendChild(name);
      info.appendChild(sub);

      const stats = document.createElement('div');
      stats.className = 'termo-rank-stats';

      const score = document.createElement('span');
      score.className = 'termo-rank-score';
      const bestAtt = entry.best_attempts ?? entry.best_attempt;
      score.textContent = bestAtt ? 'Melhor ' + bestAtt + '/' + game.maxAttempts : '—';

      const time = document.createElement('span');
      time.className = 'termo-rank-time';
      time.textContent = entry.best_time_ms ? formatTime(entry.best_time_ms) : '';

      stats.appendChild(score);
      if (time.textContent) stats.appendChild(time);

      li.appendChild(pos);
      li.appendChild(info);
      li.appendChild(stats);
      el.rankAlltime.appendChild(li);
    });
  }

  function appendPlayerBadges(nameEl, entry) {
    const streak = Number(entry.streak ?? entry.current_streak ?? 0);
    if (streak > 0) {
      const s = document.createElement('span');
      s.className = 'termo-streak-badge';
      s.textContent = '🔥 ' + streak;
      nameEl.appendChild(s);
    }
    if (entry.badge) {
      const b = document.createElement('span');
      b.className = 'termo-player-badge';
      b.textContent = String(entry.badge);
      nameEl.appendChild(b);
    }
  }

  function renderWeeklyRanking(list, weekKey) {
    if (el.weekLabel) {
      if (weekKey) {
        el.weekLabel.textContent = 'Semana ' + weekKey;
        el.weekLabel.hidden = false;
      } else {
        el.weekLabel.hidden = true;
      }
    }
    el.rankWeekly.innerHTML = '';
    if (!Array.isArray(list) || list.length === 0) {
      const li = document.createElement('li');
      li.className = 'termo-rank-empty';
      li.textContent = 'Sem pontuação nesta semana ainda. Seja o 1º!';
      el.rankWeekly.appendChild(li);
      return;
    }

    list.forEach((entry, idx) => {
      const li = document.createElement('li');
      li.className = 'termo-rank-item' + (idx < 3 ? ' is-top' + (idx + 1) : '');

      const pos = document.createElement('span');
      pos.className = 'termo-rank-pos';
      pos.textContent = medalFor(idx);

      const info = document.createElement('div');
      info.style.minWidth = '0';

      const name = document.createElement('div');
      name.className = 'termo-rank-name';
      name.textContent = entry.player_name || 'Anônimo';
      appendPlayerBadges(name, entry);

      const wins = Number(entry.wins || 0);
      const games = Number(entry.games_played || entry.games || 0);
      const sub = document.createElement('div');
      sub.className = 'termo-rank-sub';
      sub.textContent = wins + (wins === 1 ? ' vitória' : ' vitórias') + ' • ' + games + (games === 1 ? ' partida' : ' partidas');

      info.appendChild(name);
      info.appendChild(sub);

      const stats = document.createElement('div');
      stats.className = 'termo-rank-stats';

      const score = document.createElement('span');
      score.className = 'termo-rank-score';
      const bestAtt = entry.best_attempts ?? entry.best_attempt;
      score.textContent = bestAtt ? 'Melhor ' + bestAtt + '/' + game.maxAttempts : '—';

      const time = document.createElement('span');
      time.className = 'termo-rank-time';
      time.textContent = entry.best_time_ms ? formatTime(entry.best_time_ms) : '';

      stats.appendChild(score);
      if (time.textContent) stats.appendChild(time);

      li.appendChild(pos);
      li.appendChild(info);
      li.appendChild(stats);
      el.rankWeekly.appendChild(li);
    });
  }

  function renderRankings(dailyTop, weeklyTop, alltimeTop, weekKey) {
    latestRankings = {
      daily_top: Array.isArray(dailyTop) ? dailyTop : [],
      weekly_top: Array.isArray(weeklyTop) ? weeklyTop : [],
      alltime_top: Array.isArray(alltimeTop) ? alltimeTop : [],
      week_key: weekKey || ''
    };
    renderDailyRanking(latestRankings.daily_top);
    renderWeeklyRanking(latestRankings.weekly_top, latestRankings.week_key);
    renderAlltimeRanking(latestRankings.alltime_top);
  }

  async function refreshLeaderboard() {
    try {
      const res = await fetch('/api/games/termo/leaderboard');
      if (!res.ok) return;
      const data = await res.json();
      renderRankings(
        data.daily_top || [],
        data.weekly_top || [],
        data.alltime_top || [],
        data.week_key || ''
      );
      if (game.finished) renderResultCard();
    } catch (_) {
      // mantém estado atual silenciosamente
    }
  }

  function switchRankTab(tab) {
    const tabs = [
      { id: 'daily', btn: el.tabDaily, panel: el.panelDaily },
      { id: 'weekly', btn: el.tabWeekly, panel: el.panelWeekly },
      { id: 'alltime', btn: el.tabAlltime, panel: el.panelAlltime }
    ];
    tabs.forEach((t) => {
      const active = t.id === tab;
      if (t.btn) {
        t.btn.classList.toggle('is-active', active);
        t.btn.setAttribute('aria-selected', String(active));
      }
      if (t.panel) t.panel.hidden = !active;
    });
  }

  function getWrongAttemptCount() {
    if (game.won) {
      return Math.max(0, game.guesses.length - 1);
    }
    return game.guesses.length;
  }

  function updateHintUI() {
    const threshold = game.hintUnlockAfter || 3;
    const wrong = getWrongAttemptCount();

    if (game.won) {
      if (el.hintLabel) el.hintLabel.textContent = '✅ Resolvido sem precisar de dica!';
      if (wrong >= threshold && game.hintUnlocked && game.hint) {
        if (el.hintLabel) el.hintLabel.textContent = '💡 Dica da rodada';
        el.hintToggle.disabled = false;
      } else {
        el.hintToggle.disabled = true;
        el.hintToggle.textContent = 'Concluído';
        el.hintToggle.setAttribute('aria-expanded', 'false');
        el.hintText.hidden = true;
      }
      return;
    }

    if (game.hintUnlocked && game.hint) {
      if (el.hintLabel) el.hintLabel.textContent = '💡 Dica liberada!';
      el.hintToggle.disabled = false;
      el.hintText.textContent = game.hint;
      el.hintToggle.textContent = el.hintText.hidden ? 'Ver dica' : 'Ocultar dica';
      return;
    }

    if (wrong >= threshold) {
      if (el.hintLabel) el.hintLabel.textContent = '💡 Liberando dica...';
      el.hintToggle.disabled = true;
      el.hintToggle.textContent = 'Carregando...';
      return;
    }

    const shown = Math.min(wrong, threshold);
    if (el.hintLabel) {
      el.hintLabel.textContent = '🔒 Dica bloqueada (' + shown + '/' + threshold + ' erros)';
    }
    el.hintToggle.disabled = true;
    el.hintToggle.textContent = 'Bloqueada';
    el.hintToggle.setAttribute('aria-expanded', 'false');
    el.hintText.hidden = true;
    el.hintText.textContent = 'A dica é liberada apenas após ' + threshold + ' erros sem acertar a palavra.';
  }

  async function maybeFetchHint(notify) {
    const threshold = game.hintUnlockAfter || 3;
    if (game.won || game.hintUnlocked || game.hintFetching) return;
    if (getWrongAttemptCount() < threshold) return;

    game.hintFetching = true;
    updateHintUI();

    try {
      const res = await fetch('/api/games/termo/hint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ guesses: game.guesses }),
      });
      if (!res.ok) throw new Error('Falha ao buscar dica');
      const data = await res.json();
      if (data.unlocked && data.hint) {
        game.hint = data.hint;
        game.hintUnlocked = true;
        if (notify) {
          showToast('💡 Dica liberada após ' + threshold + ' erros!', 'info', 2800);
        }
      }
    } catch (_) {
      // Silently allow retry
    } finally {
      game.hintFetching = false;
      updateHintUI();
    }
  }

  async function loadToday() {
    buildBoard();
    buildKeyboard();

    try {
      const res = await fetch('/api/games/termo/today');
      if (!res.ok) throw new Error('Falha ao carregar desafio');
      const data = await res.json();

      game.dayKey = data.day_key || '';
      game.puzzleNumber = Number(data.puzzle_number || 1);
      game.wordLength = Number(data.word_length || DEFAULT_WORD_LENGTH);
      game.maxAttempts = Number(data.max_attempts || DEFAULT_MAX_ATTEMPTS);
      game.hintUnlockAfter = Number(data.hint_unlock_after || 3);
      game.hint = '';
      game.hintUnlocked = false;

      if (game.wordLength !== DEFAULT_WORD_LENGTH || game.maxAttempts !== DEFAULT_MAX_ATTEMPTS) {
        buildBoard();
      }

      el.puzzleBadge.textContent = 'DESAFIO #' + String(game.puzzleNumber).padStart(2, '0');
      el.dateBadge.textContent = formatDayKey(game.dayKey);

      renderRankings(
        data.daily_top || [],
        data.weekly_top || [],
        data.alltime_top || [],
        data.week_key || ''
      );

      const saved = loadGameState(game.dayKey);
      if (saved) {
        game.guesses = Array.isArray(saved.guesses) ? saved.guesses : [];
        game.statesList = Array.isArray(saved.statesList) ? saved.statesList : [];
        game.won = Boolean(saved.won);
        game.finished = Boolean(saved.finished);
        game.startedAt = saved.startedAt || null;
        game.elapsedMs = Number(saved.elapsedMs || 0);
        game.secretWord = saved.secretWord || '';
        game.savedToDb = Boolean(saved.savedToDb);
        game.alreadyPlayed = Boolean(saved.alreadyPlayed);

        renderSavedBoard();

        if (game.finished) {
          stopTimer();
          renderResultCard();
        } else if (game.startedAt) {
          timerInterval = setInterval(updateStatusUI, 1000);
        }
      } else {
        updateStatusUI();
      }

      updateHintUI();
      await maybeFetchHint(false);
    } catch (_) {
      el.hintText.textContent = 'Não foi possível carregar o desafio de hoje. Recarregue a página.';
      showToast('Erro ao carregar o desafio diário.', 'error', 0);
    }
  }

  function bindUI() {
    if (el.navToggle && el.navLinks) {
      el.navToggle.addEventListener('click', () => {
        const isOpen = el.navLinks.classList.toggle('open');
        el.navToggle.setAttribute('aria-expanded', String(isOpen));
      });
    }

    el.helpToggle.addEventListener('click', () => {
      const willOpen = el.rules.hidden;
      el.rules.hidden = !willOpen;
      el.helpToggle.setAttribute('aria-expanded', String(willOpen));
    });

    el.hintToggle.addEventListener('click', async () => {
      if (!game.hintUnlocked) {
        await maybeFetchHint(true);
        if (!game.hintUnlocked) return;
      }
      const willOpen = el.hintText.hidden;
      el.hintText.hidden = !willOpen;
      el.hintToggle.setAttribute('aria-expanded', String(willOpen));
      el.hintToggle.textContent = willOpen ? 'Ocultar dica' : 'Ver dica';
    });

    el.saveForm.addEventListener('submit', handleSaveScore);
    el.copyBtn.addEventListener('click', copyShareText);
    el.refreshRanking.addEventListener('click', refreshLeaderboard);

    el.tabDaily.addEventListener('click', () => switchRankTab('daily'));
    el.tabWeekly.addEventListener('click', () => switchRankTab('weekly'));
    el.tabAlltime.addEventListener('click', () => switchRankTab('alltime'));

    document.addEventListener('keydown', handlePhysicalKey);
  }

  bindUI();
  loadToday();
})();
