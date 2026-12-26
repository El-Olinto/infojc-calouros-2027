/* ==========================================================================
   INFOJC 2027.1 — PYTHOS BUG HUNT (ARCADE 8-BIT)
   Canvas HTML5 responsivo + Web Audio 8-bit + Ranking ao vivo
   ========================================================================== */

(() => {
  'use strict';

  const GAME_DURATION = 30;
  const MAX_COMBO = 5;
  const STORAGE_KEY_NAME = 'infojc_player_name';
  const STORAGE_KEY_SOUND = 'infojc_arcade_sound';
  const SHARE_URL = 'https://infojc-calouros-2027.onrender.com/arcade';

  const LOGIC_W = 480;
  const LOGIC_H = 560;

  const prefersReducedMotion =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // --- Referências DOM ---
  const navToggle = document.getElementById('nav-toggle');
  const navLinks = document.getElementById('nav-links');

  const soundToggle = document.getElementById('sound-toggle');
  const soundIcon = document.getElementById('sound-icon');
  const soundLabel = document.getElementById('sound-label');

  const playerNameInput = document.getElementById('player-name-input');
  const playerSavedPill = document.getElementById('player-saved-pill');

  const hudScore = document.getElementById('hud-score');
  const hudTime = document.getElementById('hud-time');
  const hudCombo = document.getElementById('hud-combo');
  const hudBugs = document.getElementById('hud-bugs');
  const timeBarFill = document.getElementById('time-bar-fill');

  const canvasShell = document.getElementById('canvas-shell');
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');

  const startOverlay = document.getElementById('start-overlay');
  const gameoverOverlay = document.getElementById('gameover-overlay');
  const startBtn = document.getElementById('start-btn');
  const replayBtn = document.getElementById('replay-btn');

  const recordBadges = document.getElementById('record-badges');
  const finalScoreEl = document.getElementById('final-score');
  const finalBugsEl = document.getElementById('final-bugs');
  const finalComboEl = document.getElementById('final-combo');
  const saveStatusEl = document.getElementById('save-status');
  const whatsappShareBtn = document.getElementById('whatsapp-share-btn');
  const copyShareBtn = document.getElementById('copy-share-btn');
  const copyFeedback = document.getElementById('copy-feedback');

  const btnLeft = document.getElementById('btn-left');
  const btnRight = document.getElementById('btn-right');

  const tabDaily = document.getElementById('tab-daily');
  const tabAlltime = document.getElementById('tab-alltime');
  const refreshRankBtn = document.getElementById('refresh-rank-btn');
  const rankMeta = document.getElementById('rank-meta');
  const rankPanel = document.getElementById('rank-panel');
  const leaderboardList = document.getElementById('leaderboard-list');

  // --- Menu mobile ---
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const open = navLinks.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(open));
    });
    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // --- Efeitos sonoros retrô 8-bit (Web Audio API) ---
  let soundEnabled = localStorage.getItem(STORAGE_KEY_SOUND) !== 'off';
  let audioCtx = null;

  function ensureAudio() {
    if (!soundEnabled) return null;
    if (!audioCtx) {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) return null;
      audioCtx = new AudioCtor();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(freq, duration, type = 'square', volume = 0.08, delay = 0, slideTo = null) {
    const ac = ensureAudio();
    if (!ac) return;
    const now = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + duration);
    }
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  const sfx = {
    start() {
      playTone(440, 0.08, 'square', 0.07, 0);
      playTone(587, 0.08, 'square', 0.07, 0.07);
      playTone(880, 0.14, 'square', 0.08, 0.14);
    },
    bug(combo) {
      const base = 520 + Math.min(combo, MAX_COMBO) * 70;
      playTone(base, 0.06, 'square', 0.07, 0, base * 1.45);
    },
    star() {
      playTone(784, 0.07, 'square', 0.08, 0);
      playTone(1046, 0.07, 'square', 0.08, 0.06);
      playTone(1318, 0.12, 'triangle', 0.09, 0.12);
    },
    error() {
      playTone(180, 0.18, 'sawtooth', 0.1, 0, 72);
      playTone(120, 0.14, 'square', 0.07, 0.06, 58);
    },
    gameover() {
      playTone(523, 0.1, 'square', 0.07, 0);
      playTone(392, 0.1, 'square', 0.07, 0.1);
      playTone(330, 0.22, 'triangle', 0.08, 0.2);
    },
    record() {
      playTone(523, 0.09, 'square', 0.08, 0);
      playTone(659, 0.09, 'square', 0.08, 0.08);
      playTone(784, 0.09, 'square', 0.08, 0.16);
      playTone(1046, 0.24, 'square', 0.09, 0.24);
    },
  };

  function updateSoundUI() {
    soundToggle.setAttribute('aria-pressed', String(soundEnabled));
    soundIcon.textContent = soundEnabled ? '🔊' : '🔇';
    soundLabel.textContent = soundEnabled ? 'Som ON' : 'Som OFF';
  }

  soundToggle.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    localStorage.setItem(STORAGE_KEY_SOUND, soundEnabled ? 'on' : 'off');
    updateSoundUI();
    if (soundEnabled) playTone(660, 0.07, 'square', 0.07);
  });
  updateSoundUI();

  // --- Nome do jogador (localStorage) ---
  let savedPillTimer = null;
  function getPlayerName() {
    const raw = (playerNameInput.value || '').trim().replace(/\s+/g, ' ');
    return raw.slice(0, 28);
  }

  function savePlayerName(showBadge) {
    const name = getPlayerName();
    if (name) {
      localStorage.setItem(STORAGE_KEY_NAME, name);
      if (showBadge) {
        playerSavedPill.hidden = false;
        clearTimeout(savedPillTimer);
        savedPillTimer = setTimeout(() => {
          playerSavedPill.hidden = true;
        }, 1400);
      }
    }
  }

  const storedName = localStorage.getItem(STORAGE_KEY_NAME);
  if (storedName) {
    playerNameInput.value = storedName;
  }

  playerNameInput.addEventListener('input', () => savePlayerName(false));
  playerNameInput.addEventListener('change', () => savePlayerName(true));

  // --- Sprite real do Pythos ---
  const pythosImg = new Image();
  let pythosLoaded = false;
  pythosImg.onload = () => {
    pythosLoaded = true;
    if (state === 'idle') drawFrame(0);
  };
  pythosImg.src = '/assets/avatars/pythos.png';

  // --- Estado do jogo ---
  let state = 'idle'; // 'idle' | 'playing' | 'gameover'
  let rafId = null;
  let lastTs = 0;

  let score = 0;
  let timeLeft = GAME_DURATION;
  let elapsed = 0;
  let combo = 1;
  let comboStreak = 0;
  let maxCombo = 1;
  let bugsSquashed = 0;
  let spawnTimer = 0;
  let shakeTimer = 0;
  let flashTimer = 0;
  let flashColor = '#f43f5e';

  const player = {
    x: LOGIC_W / 2,
    y: LOGIC_H - 68,
    w: 68,
    h: 68,
    targetX: null,
    vx: 0,
    facing: 1,
    bob: 0,
  };

  let items = [];
  let particles = [];
  let floaters = [];

  const keys = { left: false, right: false };

  // --- Controles (Teclado, Mouse e Touch) ---
  function canvasXFromClient(clientX) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width) return LOGIC_W / 2;
    const x = ((clientX - rect.left) / rect.width) * LOGIC_W;
    return Math.max(player.w / 2, Math.min(LOGIC_W - player.w / 2, x));
  }

  let pointerDragging = false;

  canvas.addEventListener('pointerdown', (e) => {
    if (state !== 'playing') return;
    pointerDragging = true;
    player.targetX = canvasXFromClient(e.clientX);
    if (canvas.setPointerCapture) {
      try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    if (state !== 'playing') return;
    if (pointerDragging || e.pointerType === 'mouse') {
      player.targetX = canvasXFromClient(e.clientX);
    }
  });

  function stopPointer() {
    pointerDragging = false;
  }
  canvas.addEventListener('pointerup', stopPointer);
  canvas.addEventListener('pointercancel', stopPointer);

  window.addEventListener('keydown', (e) => {
    if (document.activeElement === playerNameInput) return;
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
      keys.left = true;
      player.targetX = null;
      if (state === 'playing') e.preventDefault();
    } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
      keys.right = true;
      player.targetX = null;
      if (state === 'playing') e.preventDefault();
    } else if ((e.key === 'Enter' || e.key === ' ') && state !== 'playing') {
      if (document.activeElement && document.activeElement.tagName === 'BUTTON') return;
      startGame();
    }
  });

  window.addEventListener('keyup', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = false;
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = false;
  });

  function bindDpad(btn, dir) {
    if (!btn) return;
    const on = (e) => {
      e.preventDefault();
      keys[dir] = true;
      player.targetX = null;
    };
    const off = () => {
      keys[dir] = false;
    };
    btn.addEventListener('pointerdown', on);
    btn.addEventListener('pointerup', off);
    btn.addEventListener('pointercancel', off);
    btn.addEventListener('pointerleave', off);
  }
  bindDpad(btnLeft, 'left');
  bindDpad(btnRight, 'right');

  // --- Spawn & Lógica ---
  function spawnItem() {
    const progress = Math.min(1, elapsed / GAME_DURATION);
    const roll = Math.random();
    let type = 'bug';
    if (roll < 0.12) {
      type = 'star'; // Commit dourado raro (+35 × combo + 2s)
    } else if (roll < 0.12 + 0.24 + progress * 0.1) {
      type = 'error'; // Erro 404 / Vírus vermelho
    }

    const size = type === 'star' ? 38 : type === 'error' ? 40 : 38;
    const margin = 28;
    const x = margin + Math.random() * (LOGIC_W - margin * 2);
    const baseSpeed = 165 + progress * 175;
    const speed =
      type === 'star'
        ? baseSpeed * 1.16
        : type === 'error'
          ? baseSpeed * (0.98 + Math.random() * 0.22)
          : baseSpeed * (0.86 + Math.random() * 0.26);

    items.push({
      type,
      x,
      y: -size,
      size,
      vy: speed,
      driftPhase: Math.random() * Math.PI * 2,
      driftAmp: type === 'bug' ? 18 + Math.random() * 14 : type === 'star' ? 10 : 6,
      rot: 0,
    });
  }

  function burst(x, y, color, count) {
    const total = prefersReducedMotion ? Math.min(5, count) : count;
    for (let i = 0; i < total; i++) {
      const ang = (Math.PI * 2 * i) / total + (Math.random() - 0.5) * 0.5;
      const spd = 70 + Math.random() * 170;
      particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 35,
        size: 4 + Math.random() * 4,
        color,
        life: 0.42 + Math.random() * 0.22,
        maxLife: 0.64,
      });
    }
  }

  function addFloater(x, y, text, color) {
    floaters.push({
      x: Math.max(54, Math.min(LOGIC_W - 54, x)),
      y,
      text,
      color,
      life: 0.78,
      maxLife: 0.78,
    });
  }

  function triggerShake() {
    if (prefersReducedMotion) return;
    shakeTimer = 0.22;
    canvasShell.classList.remove('is-shaking');
    // Força reflow para reiniciar animação CSS
    void canvasShell.offsetWidth;
    canvasShell.classList.add('is-shaking');
  }

  function updateHUD() {
    hudScore.textContent = String(score);
    hudTime.textContent = `${Math.max(0, Math.ceil(timeLeft))}s`;
    hudTime.classList.toggle('is-low', timeLeft <= 6 && state === 'playing');
    hudCombo.textContent = `×${combo}`;
    hudCombo.classList.toggle('is-hot', combo >= 3 && combo < MAX_COMBO);
    hudCombo.classList.toggle('is-max', combo === MAX_COMBO);
    hudBugs.textContent = String(bugsSquashed);

    const pct = Math.max(0, Math.min(100, (timeLeft / GAME_DURATION) * 100));
    timeBarFill.style.width = `${pct}%`;
  }

  let sessionToken = '';
  function startGame() {
    sessionToken = '';
    fetch('/api/games/arcade/start', { method: 'POST' }).then(r => r.json()).then(d => { sessionToken = d.session_token || ''; }).catch(() => {});
    ensureAudio();
    savePlayerName(false);

    state = 'playing';
    score = 0;
    timeLeft = GAME_DURATION;
    elapsed = 0;
    combo = 1;
    comboStreak = 0;
    maxCombo = 1;
    bugsSquashed = 0;
    spawnTimer = 0.25;
    shakeTimer = 0;
    flashTimer = 0;
    items = [];
    particles = [];
    floaters = [];

    player.x = LOGIC_W / 2;
    player.targetX = null;
    player.vx = 0;
    keys.left = false;
    keys.right = false;

    startOverlay.hidden = true;
    gameoverOverlay.hidden = true;
    copyFeedback.hidden = true;

    updateHUD();
    sfx.start();

    lastTs = performance.now();
    if (rafId) cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(loop);
  }

  function endGame() {
    state = 'gameover';
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }

    timeLeft = 0;
    updateHUD();
    sfx.gameover();

    finalScoreEl.textContent = String(score);
    finalBugsEl.textContent = String(bugsSquashed);
    finalComboEl.textContent = `×${maxCombo}`;
    recordBadges.innerHTML = '';

    saveStatusEl.textContent = 'Salvando...';
    saveStatusEl.className = 'save-status';

    updateShareLinks(score, bugsSquashed, maxCombo);
    gameoverOverlay.hidden = false;

    submitScore();
  }

  function buildShareMessage(pts, bugs, comboVal) {
    return (
      `🐍 Pythos Bug Hunt • INFOJC 2027.1\n` +
      `Fiz ${pts} pts (${bugs} bugs • combo x${comboVal})!\n` +
      `Duvido alguém da turma passar: ${SHARE_URL}`
    );
  }

  function updateShareLinks(pts, bugs, comboVal) {
    const msg = buildShareMessage(pts, bugs, comboVal);
    whatsappShareBtn.href = `https://wa.me/?text=${encodeURIComponent(msg)}`;
    copyShareBtn.dataset.shareText = msg;
  }

  copyShareBtn.addEventListener('click', async () => {
    const text = copyShareBtn.dataset.shareText || buildShareMessage(score, bugsSquashed, maxCombo);
    try {
      await navigator.clipboard.writeText(text);
      copyFeedback.textContent = 'Placar copiado! É só colar no WhatsApp ✅';
    } catch (_) {
      copyFeedback.textContent = 'Não foi possível copiar automaticamente.';
    }
    copyFeedback.hidden = false;
  });

  function step(dt) {
    elapsed += dt;
    timeLeft -= dt;
    if (timeLeft <= 0) {
      endGame();
      return;
    }

    // Movimento do Pythos
    const prevX = player.x;
    const speed = 440;
    if (player.targetX !== null) {
      const dx = player.targetX - player.x;
      player.x += dx * Math.min(1, dt * 18);
    } else {
      let move = 0;
      if (keys.left) move -= 1;
      if (keys.right) move += 1;
      player.x += move * speed * dt;
    }
    player.x = Math.max(player.w / 2, Math.min(LOGIC_W - player.w / 2, player.x));
    player.vx = (player.x - prevX) / Math.max(0.001, dt);
    if (Math.abs(player.vx) > 25) {
      player.facing = player.vx > 0 ? 1 : -1;
    }
    player.bob += dt * (Math.abs(player.vx) > 20 ? 14 : 5);

    // Spawn progressivo
    const progress = Math.min(1, elapsed / GAME_DURATION);
    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      spawnItem();
      const interval = 0.72 - progress * 0.34;
      spawnTimer = Math.max(0.28, interval + (Math.random() - 0.5) * 0.14);
    }

    // Hitbox justa do Pythos
    const px = player.x;
    const py = player.y;
    const pHalfW = player.w * 0.44;
    const pHalfH = player.h * 0.42;

    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i];
      it.y += it.vy * dt;
      it.driftPhase += dt * 3.2;
      it.rot += dt * 2.5;
      const drawX = Math.max(22, Math.min(LOGIC_W - 22, it.x + Math.sin(it.driftPhase) * it.driftAmp));

      // Colisão
      const hitX = Math.abs(drawX - px) < pHalfW + it.size * 0.36;
      const hitY = Math.abs(it.y - py) < pHalfH + it.size * 0.36;
      if (hitX && hitY) {
        if (it.type === 'bug') {
          bugsSquashed += 1;
          comboStreak += 1;
          const prevCombo = combo;
          combo = Math.min(MAX_COMBO, 1 + Math.floor(comboStreak / 3));
          if (combo > maxCombo) maxCombo = combo;
          const pts = 10 * combo;
          score += pts;
          burst(drawX, it.y, '#22c55e', 10);
          addFloater(drawX, it.y - 12, `+${pts}!`, '#4ade80');
          if (combo > prevCombo) {
            addFloater(px, py - 50, `COMBO ×${combo}!`, '#ffe07a');
          }
          sfx.bug(combo);
        } else if (it.type === 'star') {
          bugsSquashed += 1;
          comboStreak += 2;
          const prevCombo = combo;
          combo = Math.min(MAX_COMBO, 1 + Math.floor(comboStreak / 3));
          if (combo > maxCombo) maxCombo = combo;
          const pts = 35 * combo;
          score += pts;
          timeLeft = Math.min(GAME_DURATION + 6, timeLeft + 2);
          flashColor = '#ffd23f';
          flashTimer = 0.14;
          burst(drawX, it.y, '#ffd23f', 16);
          addFloater(drawX, it.y - 14, `+${pts}  +2s!`, '#ffe07a');
          if (combo > prevCombo) {
            addFloater(px, py - 52, `COMBO ×${combo}!`, '#ffffff');
          }
          sfx.star();
        } else {
          score = Math.max(0, score - 25);
          combo = 1;
          comboStreak = 0;
          flashColor = '#f43f5e';
          flashTimer = 0.2;
          burst(drawX, it.y, '#f43f5e', 14);
          addFloater(drawX, it.y - 10, 'OPS! -25', '#fb7185');
          triggerShake();
          sfx.error();
        }
        items.splice(i, 1);
        continue;
      }

      if (it.y > LOGIC_H + it.size) {
        items.splice(i, 1);
      }
    }

    // Partículas
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 320 * dt;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }

    // Textos flutuantes
    for (let i = floaters.length - 1; i >= 0; i--) {
      const f = floaters[i];
      f.y -= 52 * dt;
      f.life -= dt;
      if (f.life <= 0) floaters.splice(i, 1);
    }

    if (shakeTimer > 0) shakeTimer = Math.max(0, shakeTimer - dt);
    if (flashTimer > 0) flashTimer = Math.max(0, flashTimer - dt);

    updateHUD();
  }

  // --- Renderização Pixel-Art ---
  function getThemePalette() {
    const season = document.documentElement.getAttribute('data-season');
    if (season === 'natal') {
      return {
        bgTop: '#071f17',
        bgBot: '#05150f',
        grid: 'rgba(52, 211, 153, 0.11)',
        floor: '#123e2f',
        floorLine: '#ffd23f',
      };
    }
    if (season === 'anonovo') {
      return {
        bgTop: '#0c1330',
        bgBot: '#050817',
        grid: 'rgba(245, 208, 97, 0.09)',
        floor: '#1a234f',
        floorLine: '#f5d061',
      };
    }
    return {
      bgTop: '#0a1f4a',
      bgBot: '#050f24',
      grid: 'rgba(96, 165, 250, 0.11)',
      floor: '#13326b',
      floorLine: '#f8d872',
    };
  }

  function drawBackground(pal, ts) {
    const grad = ctx.createLinearGradient(0, 0, 0, LOGIC_H);
    grad.addColorStop(0, pal.bgTop);
    grad.addColorStop(1, pal.bgBot);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, LOGIC_W, LOGIC_H);

    // Grade blueprint animada suavemente
    const scroll = prefersReducedMotion ? 0 : (ts * 0.025) % 32;
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x <= LOGIC_W; x += 32) {
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, LOGIC_H);
    }
    for (let y = scroll; y <= LOGIC_H; y += 32) {
      ctx.moveTo(0, Math.floor(y) + 0.5);
      ctx.lineTo(LOGIC_W, Math.floor(y) + 0.5);
    }
    ctx.stroke();

    // Piso do arcade onde o Pythos desliza
    const floorY = LOGIC_H - 30;
    ctx.fillStyle = pal.floor;
    ctx.fillRect(0, floorY, LOGIC_W, 30);
    ctx.fillStyle = pal.floorLine;
    ctx.fillRect(0, floorY, LOGIC_W, 3);
  }

  function drawPixelBug(x, y, size) {
    const u = size / 8;
    const ox = Math.round(x - size / 2);
    const oy = Math.round(y - size / 2);
    ctx.fillStyle = '#052e16';
    ctx.fillRect(ox + u * 1, oy + u * 2, u * 6, u * 5);
    // Antenas
    ctx.fillStyle = '#4ade80';
    ctx.fillRect(ox + u * 2, oy + u * 0, u, u * 2);
    ctx.fillRect(ox + u * 5, oy + u * 0, u, u * 2);
    // Corpo verde brilhante
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(ox + u * 2, oy + u * 2, u * 4, u * 4);
    ctx.fillRect(ox + u * 1, oy + u * 3, u * 6, u * 2);
    // Pernas
    ctx.fillStyle = '#86efac';
    ctx.fillRect(ox + u * 0, oy + u * 2, u, u);
    ctx.fillRect(ox + u * 7, oy + u * 2, u, u);
    ctx.fillRect(ox + u * 0, oy + u * 4, u, u);
    ctx.fillRect(ox + u * 7, oy + u * 4, u, u);
    // Olhos
    ctx.fillStyle = '#ecfdf5';
    ctx.fillRect(ox + u * 2.3, oy + u * 3, u * 1.1, u * 1.1);
    ctx.fillRect(ox + u * 4.6, oy + u * 3, u * 1.1, u * 1.1);
  }

  function drawPixelStar(x, y, size, rot) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin(rot * 1.4) * 0.16);
    const u = size / 8;
    // Glow dourado suave
    ctx.fillStyle = 'rgba(255, 210, 63, 0.25)';
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.62, 0, Math.PI * 2);
    ctx.fill();
    // Estrela/commit em pixel-art
    ctx.fillStyle = '#ffd23f';
    ctx.fillRect(-u, -u * 3.5, u * 2, u * 7);
    ctx.fillRect(-u * 3.5, -u, u * 7, u * 2);
    ctx.fillRect(-u * 2, -u * 2, u * 4, u * 4);
    ctx.fillStyle = '#fff9db';
    ctx.fillRect(-u, -u, u * 2, u * 2);
    ctx.restore();
  }

  function drawPixelError(x, y, size) {
    const u = size / 8;
    const ox = Math.round(x - size / 2);
    const oy = Math.round(y - size / 2);
    // Halo vermelho
    ctx.fillStyle = 'rgba(244, 63, 94, 0.24)';
    ctx.beginPath();
    ctx.arc(x, y, size * 0.58, 0, Math.PI * 2);
    ctx.fill();
    // Corpo do vírus 404
    ctx.fillStyle = '#e11d48';
    ctx.fillRect(ox + u * 1, oy + u * 1, u * 6, u * 6);
    ctx.fillStyle = '#fb7185';
    ctx.fillRect(ox + u * 0, oy + u * 3, u * 8, u * 2);
    ctx.fillRect(ox + u * 3, oy + u * 0, u * 2, u * 8);
    // "X" branco pixelado
    ctx.fillStyle = '#fff1f2';
    ctx.fillRect(ox + u * 2, oy + u * 2, u, u);
    ctx.fillRect(ox + u * 5, oy + u * 2, u, u);
    ctx.fillRect(ox + u * 3, oy + u * 3, u * 2, u * 2);
    ctx.fillRect(ox + u * 2, oy + u * 5, u, u);
    ctx.fillRect(ox + u * 5, oy + u * 5, u, u);
  }

  function drawPythos() {
    const bobOffset = prefersReducedMotion ? 0 : Math.sin(player.bob) * 2.5;
    const drawX = Math.round(player.x);
    const drawY = Math.round(player.y + bobOffset);

    // Sombra no chão
    ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
    ctx.beginPath();
    ctx.ellipse(drawX, LOGIC_H - 28, player.w * 0.38, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(drawX, drawY);
    if (player.facing < 0) ctx.scale(-1, 1);
    ctx.imageSmoothingEnabled = false;

    if (pythosLoaded) {
      ctx.drawImage(pythosImg, -player.w / 2, -player.h / 2, player.w, player.h);
    } else {
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(-20, -20, 40, 40);
    }
    ctx.restore();
  }

  function drawFrame(ts) {
    const pal = getThemePalette();
    ctx.save();

    if (shakeTimer > 0 && !prefersReducedMotion) {
      const mag = shakeTimer * 18;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }

    drawBackground(pal, ts);

    // Itens
    for (const it of items) {
      const drawX = Math.max(22, Math.min(LOGIC_W - 22, it.x + Math.sin(it.driftPhase) * it.driftAmp));
      if (it.type === 'bug') drawPixelBug(drawX, it.y, it.size);
      else if (it.type === 'star') drawPixelStar(drawX, it.y, it.size, it.rot);
      else drawPixelError(drawX, it.y, it.size);
    }

    drawPythos();

    // Partículas
    for (const p of particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), Math.round(p.size), Math.round(p.size));
    }
    ctx.globalAlpha = 1;

    // Textos flutuantes
    ctx.font = '700 18px "Chakra Petch", sans-serif';
    ctx.textAlign = 'center';
    for (const f of floaters) {
      ctx.globalAlpha = Math.max(0, f.life / f.maxLife);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
      ctx.fillText(f.text, f.x + 1.5, f.y + 1.5);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;

    // Flash sutil de feedback (dourado ou erro)
    if (flashTimer > 0) {
      ctx.fillStyle = flashColor;
      ctx.globalAlpha = (flashTimer / 0.2) * 0.22;
      ctx.fillRect(0, 0, LOGIC_W, LOGIC_H);
      ctx.globalAlpha = 1;
    }

    ctx.restore();
  }

  function loop(ts) {
    if (state !== 'playing') return;
    const dt = Math.min(0.05, Math.max(0, (ts - lastTs) / 1000));
    lastTs = ts;
    step(dt);
    if (state === 'playing') {
      drawFrame(ts);
      rafId = requestAnimationFrame(loop);
    } else {
      drawFrame(ts);
    }
  }

  // --- API: Ranking ao vivo ---
  let currentTab = 'daily';
  let leaderboardData = { day_key: '', daily_top: [], alltime_top: [] };
  let lastSavedEntryKey = null;

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function renderLeaderboard() {
    const list = currentTab === 'daily' ? leaderboardData.daily_top : leaderboardData.alltime_top;
    const dayLabel = leaderboardData.day_key ? ` • ${leaderboardData.day_key}` : '';
    rankMeta.textContent =
      currentTab === 'daily'
        ? `Top jogadores de hoje${dayLabel}`
        : 'Melhores pontuações de toda a temporada 2027.1';

    if (!Array.isArray(list) || list.length === 0) {
      leaderboardList.innerHTML =
        `<li class="rank-empty">Nenhum recorde ainda por aqui.<br/>Seja o primeiro a caçar bugs! 🐍</li>`;
      return;
    }

    const medals = ['🥇', '🥈', '🥉'];
    leaderboardList.innerHTML = list
      .map((entry, idx) => {
        const pos = idx + 1;
        const posLabel = medals[idx] || `${pos}º`;
        const name = escapeHtml(entry.player_name || 'Calouro INFOJC');
        const pts = Number(entry.score ?? entry.best_score) || 0;
        const bugs = Number(entry.bugs_squashed ?? entry.best_bugs) || 0;
        const cmb = Number(entry.max_combo ?? entry.best_combo) || 1;
        const games = Number(entry.games_played) || 0;
        const subText =
          currentTab === 'alltime' && games > 0
            ? `${bugs} bugs • combo ×${cmb} • ${games} ${games === 1 ? 'partida' : 'partidas'}`
            : `${bugs} bugs • combo ×${cmb}`;
        const entryKey = `${entry.player_key || entry.id || ''}|${entry.player_name}|${pts}`;
        const classes = ['rank-row'];
        if (pos === 1) classes.push('is-top1');
        else if (pos === 2) classes.push('is-top2');
        else if (pos === 3) classes.push('is-top3');
        if (lastSavedEntryKey && entryKey === lastSavedEntryKey) classes.push('is-me');

        return `
          <li class="${classes.join(' ')}">
            <span class="rank-pos">${posLabel}</span>
            <div class="rank-info">
              <span class="rank-name">${name}</span>
              <span class="rank-sub">${subText}</span>
            </div>
            <div class="rank-pts">${pts}<small>PTS</small></div>
          </li>
        `;
      })
      .join('');
  }

  function switchTab(tab) {
    currentTab = tab === 'alltime' ? 'alltime' : 'daily';
    const isDaily = currentTab === 'daily';
    tabDaily.classList.toggle('is-active', isDaily);
    tabDaily.setAttribute('aria-selected', String(isDaily));
    tabAlltime.classList.toggle('is-active', !isDaily);
    tabAlltime.setAttribute('aria-selected', String(!isDaily));
    rankPanel.setAttribute('aria-labelledby', isDaily ? 'tab-daily' : 'tab-alltime');
    renderLeaderboard();
  }

  tabDaily.addEventListener('click', () => switchTab('daily'));
  tabAlltime.addEventListener('click', () => switchTab('alltime'));

  async function fetchLeaderboard() {
    try {
      const res = await fetch('/api/games/arcade/leaderboard', { cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      leaderboardData = {
        day_key: data.day_key || '',
        daily_top: Array.isArray(data.daily_top) ? data.daily_top : [],
        alltime_top: Array.isArray(data.alltime_top) ? data.alltime_top : [],
      };
      renderLeaderboard();
    } catch (_) {
      rankMeta.textContent = 'Ranking temporariamente indisponível';
      if (!leaderboardData.daily_top.length && !leaderboardData.alltime_top.length) {
        leaderboardList.innerHTML =
          `<li class="rank-empty">Não foi possível carregar o placar agora. Tente novamente em instantes.</li>`;
      }
    }
  }

  refreshRankBtn.addEventListener('click', () => {
    rankMeta.textContent = 'Atualizando placar...';
    fetchLeaderboard();
  });

  async function submitScore() {
    const playerName = getPlayerName() || 'Calouro INFOJC';
    try {
      const res = await fetch('/api/games/arcade/score', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          player_name: playerName,
          score,
          bugs_squashed: bugsSquashed,
          max_combo: maxCombo,
          session_token: sessionToken,
        }),
      });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();

      if (data.entry) {
        lastSavedEntryKey = `${data.entry.player_key || data.entry.id || ''}|${data.entry.player_name}|${Number(data.entry.score) || 0}`;
      }
      leaderboardData = {
        day_key: data.day_key || leaderboardData.day_key,
        daily_top: Array.isArray(data.daily_top) ? data.daily_top : leaderboardData.daily_top,
        alltime_top: Array.isArray(data.alltime_top) ? data.alltime_top : leaderboardData.alltime_top,
      };
      renderLeaderboard();

      saveStatusEl.textContent = 'Salvo ✓';
      saveStatusEl.className = 'save-status is-ok';

      const badges = [];
      if (data.is_alltime_best) {
        badges.push('<span class="record-badge is-alltime">👑 RECORDE GERAL!</span>');
      }
      if (data.is_daily_best) {
        badges.push('<span class="record-badge">🏆 NOVO RECORDE DO DIA!</span>');
      }
      if (badges.length) {
        recordBadges.innerHTML = badges.join('');
        sfx.record();
      }
    } catch (_) {
      saveStatusEl.textContent = 'Offline';
      saveStatusEl.className = 'save-status is-err';
    }
  }

  // --- Eventos principais ---
  startBtn.addEventListener('click', startGame);
  replayBtn.addEventListener('click', startGame);

  // Renderização inicial
  updateHUD();
  drawFrame(0);
  fetchLeaderboard();
})();
