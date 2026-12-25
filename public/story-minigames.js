(function (root) {
  'use strict';

  var STYLE_ID = 'smg-base-styles';

  function injectStyles() {
    if (typeof document === 'undefined' || document.getElementById(STYLE_ID)) return;
    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = [
      '.smg-wrap {',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 12px;',
      '  width: 100%;',
      '  max-width: 460px;',
      '  margin: 0 auto;',
      '  padding: 16px;',
      '  border-radius: 16px;',
      '  background: rgba(12, 18, 34, 0.92);',
      '  border: 1px solid rgba(110, 231, 255, 0.25);',
      '  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.35);',
      '  color: #f1f5f9;',
      '  font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;',
      '  box-sizing: border-box;',
      '  user-select: none;',
      '  -webkit-user-select: none;',
      '  touch-action: manipulation;',
      '}',
      '.smg-wrap *, .smg-wrap *::before, .smg-wrap *::after { box-sizing: border-box; }',
      '.smg-head { display: flex; flex-direction: column; gap: 4px; text-align: center; }',
      '.smg-title { margin: 0; font-size: 1.08rem; font-weight: 800; letter-spacing: 0.02em; color: #f8fafc; }',
      '.smg-instruction { margin: 0; font-size: 0.9rem; line-height: 1.35; color: #cbd5e1; }',
      '.smg-meta {',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  gap: 8px;',
      '  font-size: 0.8rem;',
      '  font-weight: 700;',
      '  color: #93c5fd;',
      '  text-transform: uppercase;',
      '  letter-spacing: 0.06em;',
      '}',
      '.smg-grid { display: grid; gap: 10px; width: 100%; }',
      '.smg-grid--seq { grid-template-columns: repeat(2, minmax(0, 1fr)); }',
      '.smg-grid--bug { grid-template-columns: repeat(3, minmax(0, 1fr)); }',
      '.smg-grid--bin { grid-template-columns: repeat(3, minmax(0, 1fr)); }',
      '.smg-btn {',
      '  appearance: none;',
      '  border: 1px solid rgba(255, 255, 255, 0.16);',
      '  border-radius: 12px;',
      '  background: rgba(30, 41, 59, 0.9);',
      '  color: #f8fafc;',
      '  font: inherit;',
      '  font-weight: 800;',
      '  font-size: 0.98rem;',
      '  min-height: 54px;',
      '  padding: 12px 10px;',
      '  cursor: pointer;',
      '  transition: transform 0.09s ease, background 0.14s ease, border-color 0.14s ease, box-shadow 0.14s ease, opacity 0.14s ease;',
      '  touch-action: manipulation;',
      '  -webkit-tap-highlight-color: transparent;',
      '}',
      '.smg-btn:active { transform: scale(0.95); }',
      '.smg-btn:disabled { cursor: default; opacity: 0.72; }',
      '.smg-btn--ctrl { background: #1d4ed8; border-color: #60a5fa; }',
      '.smg-btn--alt  { background: #7c3aed; border-color: #c084fc; }',
      '.smg-btn--tab  { background: #0f766e; border-color: #2dd4bf; }',
      '.smg-btn--run  { background: #b45309; border-color: #fbbf24; }',
      '.smg-btn--seq {',
      '  min-height: 76px;',
      '  font-size: 1.05rem;',
      '  letter-spacing: 0.08em;',
      '  opacity: 0.82;',
      '}',
      '.smg-btn--seq.is-lit {',
      '  opacity: 1;',
      '  transform: scale(1.04);',
      '  box-shadow: 0 0 0 3px rgba(255, 255, 255, 0.9), 0 0 24px currentColor;',
      '  filter: brightness(1.38);',
      '}',
      '.smg-btn--seq.is-ok {',
      '  opacity: 1;',
      '  box-shadow: 0 0 0 3px #4ade80, 0 0 18px rgba(74, 222, 128, 0.65);',
      '}',
      '.smg-btn--seq.is-wrong {',
      '  opacity: 1;',
      '  box-shadow: 0 0 0 3px #f87171, 0 0 18px rgba(248, 113, 113, 0.65);',
      '}',
      '.smg-bar {',
      '  position: relative;',
      '  width: 100%;',
      '  height: 36px;',
      '  border-radius: 999px;',
      '  background: rgba(15, 23, 42, 0.95);',
      '  border: 1px solid rgba(148, 163, 184, 0.35);',
      '  overflow: hidden;',
      '  cursor: pointer;',
      '}',
      '.smg-bar--progress { height: 10px; cursor: default; }',
      '.smg-fill {',
      '  height: 100%;',
      '  width: 0%;',
      '  border-radius: 999px;',
      '  background: linear-gradient(90deg, #38bdf8, #4ade80);',
      '  transition: width 0.2s ease;',
      '}',
      '.smg-zone {',
      '  position: absolute;',
      '  top: 0;',
      '  bottom: 0;',
      '  background: linear-gradient(180deg, rgba(251, 191, 36, 0.9), rgba(245, 158, 11, 0.72));',
      '  border-left: 2px solid #fef08a;',
      '  border-right: 2px solid #fef08a;',
      '  box-shadow: 0 0 16px rgba(251, 191, 36, 0.55);',
      '}',
      '.smg-needle {',
      '  position: absolute;',
      '  top: 2px;',
      '  bottom: 2px;',
      '  width: 8px;',
      '  margin-left: -4px;',
      '  border-radius: 999px;',
      '  background: #ffffff;',
      '  box-shadow: 0 0 12px rgba(255, 255, 255, 0.95);',
      '  will-change: left;',
      '}',
      '.smg-btn--pulse {',
      '  min-height: 58px;',
      '  background: linear-gradient(135deg, #f59e0b, #d97706);',
      '  border-color: #fde68a;',
      '  color: #111827;',
      '  font-size: 1rem;',
      '  letter-spacing: 0.04em;',
      '}',
      '.smg-btn--cell {',
      '  min-height: 68px;',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  font-size: 1.5rem;',
      '  background: rgba(15, 23, 42, 0.9);',
      '  border-color: rgba(148, 163, 184, 0.22);',
      '}',
      '.smg-btn--cell.has-bug {',
      '  background: rgba(185, 28, 28, 0.35);',
      '  border-color: #f87171;',
      '  box-shadow: 0 0 18px rgba(248, 113, 113, 0.45), inset 0 0 12px rgba(248, 113, 113, 0.25);',
      '  animation: smg-pop 0.16s ease-out;',
      '}',
      '.smg-btn--cell.is-hit {',
      '  background: rgba(22, 163, 74, 0.35);',
      '  border-color: #4ade80;',
      '}',
      '.smg-btn--cell.is-miss {',
      '  background: rgba(239, 68, 68, 0.22);',
      '  border-color: #ef4444;',
      '}',
      '.smg-binary-card {',
      '  display: flex;',
      '  flex-direction: column;',
      '  align-items: center;',
      '  gap: 6px;',
      '  padding: 14px 12px;',
      '  border-radius: 12px;',
      '  background: rgba(2, 6, 23, 0.85);',
      '  border: 1px dashed rgba(56, 189, 248, 0.45);',
      '}',
      '.smg-binary-code {',
      '  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;',
      '  font-size: 2rem;',
      '  font-weight: 800;',
      '  letter-spacing: 0.18em;',
      '  color: #38bdf8;',
      '  text-shadow: 0 0 12px rgba(56, 189, 248, 0.45);',
      '}',
      '.smg-binary-hint {',
      '  font-size: 0.78rem;',
      '  color: #94a3b8;',
      '  letter-spacing: 0.08em;',
      '}',
      '.smg-btn--bin { font-size: 1.15rem; min-height: 54px; }',
      '.smg-btn--bin.is-ok { background: rgba(22, 163, 74, 0.45); border-color: #4ade80; color: #dcfce7; }',
      '.smg-btn--bin.is-wrong { background: rgba(185, 28, 28, 0.45); border-color: #f87171; color: #fee2e2; }',
      '.smg-feedback {',
      '  min-height: 1.4em;',
      '  text-align: center;',
      '  font-size: 0.9rem;',
      '  font-weight: 700;',
      '  color: #e2e8f0;',
      '}',
      '.smg-feedback.is-ok { color: #4ade80; }',
      '.smg-feedback.is-warn { color: #fbbf24; }',
      '.smg-feedback.is-err { color: #f87171; }',
      '.smg-footer { display: flex; justify-content: center; }',
      '.smg-skip {',
      '  appearance: none;',
      '  border: 1px solid rgba(148, 163, 184, 0.3);',
      '  background: transparent;',
      '  color: #94a3b8;',
      '  font: inherit;',
      '  font-size: 0.8rem;',
      '  font-weight: 600;',
      '  padding: 6px 14px;',
      '  border-radius: 999px;',
      '  cursor: pointer;',
      '  min-height: 36px;',
      '  transition: color 0.15s ease, border-color 0.15s ease;',
      '}',
      '.smg-skip:hover, .smg-skip:focus-visible { color: #f8fafc; border-color: rgba(248, 250, 252, 0.55); }',
      '.smg-wrap.is-shake { animation: smg-shake 0.28s ease; }',
      '@keyframes smg-pop {',
      '  0% { transform: scale(0.78); }',
      '  100% { transform: scale(1); }',
      '}',
      '@keyframes smg-shake {',
      '  0%, 100% { transform: translateX(0); }',
      '  25% { transform: translateX(-5px); }',
      '  75% { transform: translateX(5px); }',
      '}'
    ].join('\n');
    document.head.appendChild(style);
  }

  function playSfx(kind, index) {
    var audio = root && root.StoryAudio;
    if (!audio) return;
    try {
      if (kind === 'tone' && typeof audio.tone === 'function') {
        audio.tone(index);
        return;
      }
      if (typeof audio[kind] === 'function') {
        audio[kind](index);
        return;
      }
      if (typeof audio.play === 'function') {
        audio.play(kind, index);
        return;
      }
      if (typeof audio.sfx === 'function') {
        audio.sfx(kind, index);
        return;
      }
      if (typeof audio.beep === 'function') {
        var freqs = [330, 440, 554, 659];
        audio.beep(kind === 'wrong' ? 180 : kind === 'win' ? 784 : freqs[(index || 0) % freqs.length]);
      }
    } catch (_) {
      // Áudio opcional: nunca deve quebrar o minigame
    }
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (typeof text === 'string') node.textContent = text;
    return node;
  }

  function createTracker() {
    var timers = [];
    var rafs = [];
    var listeners = [];
    var destroyed = false;

    return {
      isDestroyed: function () { return destroyed; },
      timeout: function (fn, ms) {
        var id = setTimeout(function () {
          timers = timers.filter(function (t) { return t !== id; });
          if (!destroyed) fn();
        }, ms);
        timers.push(id);
        return id;
      },
      raf: function (fn) {
        var id = requestAnimationFrame(function (ts) {
          rafs = rafs.filter(function (r) { return r !== id; });
          if (!destroyed) fn(ts);
        });
        rafs.push(id);
        return id;
      },
      listen: function (target, evt, fn, opts) {
        target.addEventListener(evt, fn, opts);
        listeners.push([target, evt, fn, opts]);
      },
      clear: function () {
        destroyed = true;
        timers.forEach(clearTimeout);
        timers = [];
        rafs.forEach(cancelAnimationFrame);
        rafs = [];
        listeners.forEach(function (item) {
          item[0].removeEventListener(item[1], item[2], item[3]);
        });
        listeners = [];
      }
    };
  }

  function setFeedback(node, text, tone) {
    node.textContent = text;
    node.className = 'smg-feedback' + (tone ? ' is-' + tone : '');
  }

  function shake(wrap) {
    wrap.classList.remove('is-shake');
    void wrap.offsetWidth;
    wrap.classList.add('is-shake');
  }

  function buildShell(container, config, fallbackTitle, fallbackInstruction, onSkip) {
    var wrap = el('section', 'smg-wrap');
    wrap.setAttribute('role', 'region');
    wrap.setAttribute('aria-label', config.title || fallbackTitle);

    var head = el('div', 'smg-head');
    head.appendChild(el('h3', 'smg-title', config.title || fallbackTitle));
    head.appendChild(el('p', 'smg-instruction', config.instruction || fallbackInstruction));
    wrap.appendChild(head);

    var meta = el('div', 'smg-meta');
    var stageEl = el('span', 'smg-stage', '');
    var scoreEl = el('span', 'smg-score', '');
    meta.appendChild(stageEl);
    meta.appendChild(scoreEl);
    wrap.appendChild(meta);

    var body = el('div', 'smg-body');
    wrap.appendChild(body);

    var feedback = el('div', 'smg-feedback', '');
    feedback.setAttribute('aria-live', 'polite');
    wrap.appendChild(feedback);

    var footer = el('div', 'smg-footer');
    var skipBtn = el('button', 'smg-skip', 'Pular / Continuar');
    skipBtn.type = 'button';
    skipBtn.addEventListener('click', onSkip);
    footer.appendChild(skipBtn);
    wrap.appendChild(footer);

    container.innerHTML = '';
    container.appendChild(wrap);

    return {
      wrap: wrap,
      stageEl: stageEl,
      scoreEl: scoreEl,
      body: body,
      feedback: feedback,
      skipBtn: skipBtn
    };
  }

  // 1) SEQUENCE — Memória do Terminal
  function runSequence(container, config, finish, tracker) {
    var shell = buildShell(
      container,
      config,
      'Memória do Terminal',
      'Repita a sequência de comandos na ordem exata.',
      function () { finish({ bonusXp: 0, perfect: false }); }
    );

    var pads = [
      { id: 0, label: 'CTRL', cls: 'smg-btn--ctrl' },
      { id: 1, label: 'ALT',  cls: 'smg-btn--alt' },
      { id: 2, label: 'TAB',  cls: 'smg-btn--tab' },
      { id: 3, label: 'RUN',  cls: 'smg-btn--run' }
    ];
    var rounds = [3, 4];
    var roundIdx = 0;
    var perfect = true;
    var acceptInput = false;
    var sequence = [];
    var input = [];

    var grid = el('div', 'smg-grid smg-grid--seq');
    var buttons = pads.map(function (pad) {
      var btn = el('button', 'smg-btn smg-btn--seq ' + pad.cls, pad.label);
      btn.type = 'button';
      btn.setAttribute('aria-label', pad.label);
      grid.appendChild(btn);
      return btn;
    });
    shell.body.appendChild(grid);

    function randomSequence(len) {
      var out = [];
      for (var i = 0; i < len; i++) {
        var next = Math.floor(Math.random() * 4);
        if (len >= 3 && i > 0 && next === out[i - 1] && Math.random() < 0.65) {
          next = (next + 1 + Math.floor(Math.random() * 3)) % 4;
        }
        out.push(next);
      }
      return out;
    }

    function flashBtn(idx, cls, ms) {
      var btn = buttons[idx];
      btn.classList.add(cls || 'is-lit');
      tracker.timeout(function () {
        btn.classList.remove(cls || 'is-lit');
      }, ms || 340);
    }

    function updateMeta() {
      shell.stageEl.textContent = 'Rodada ' + (roundIdx + 1) + '/' + rounds.length;
      shell.scoreEl.textContent = input.length + '/' + sequence.length;
    }

    function showSequence() {
      acceptInput = false;
      input = [];
      updateMeta();
      setFeedback(shell.feedback, 'Observe a sequência...', 'warn');

      var startDelay = 420;
      var stepGap = roundIdx === 0 ? 540 : 480;
      sequence.forEach(function (padIdx, i) {
        tracker.timeout(function () {
          flashBtn(padIdx, 'is-lit', 320);
          playSfx('tone', padIdx);
        }, startDelay + i * stepGap);
      });

      tracker.timeout(function () {
        acceptInput = true;
        setFeedback(shell.feedback, 'Sua vez! Repita os ' + sequence.length + ' comandos.', '');
      }, startDelay + sequence.length * stepGap + 160);
    }

    function startRound() {
      sequence = randomSequence(rounds[roundIdx]);
      showSequence();
    }

    function handlePress(idx) {
      if (!acceptInput || tracker.isDestroyed()) return;
      var expected = sequence[input.length];
      if (idx === expected) {
        input.push(idx);
        flashBtn(idx, 'is-ok', 220);
        playSfx('tone', idx);
        updateMeta();

        if (input.length === sequence.length) {
          acceptInput = false;
          if (roundIdx + 1 < rounds.length) {
            setFeedback(shell.feedback, 'Boa! Preparando nível 4...', 'ok');
            playSfx('correct', roundIdx);
            roundIdx++;
            tracker.timeout(startRound, 720);
          } else {
            setFeedback(shell.feedback, perfect ? 'Perfeito! Terminal sincronizado!' : 'Sequência concluída!', 'ok');
            playSfx('win', 0);
            tracker.timeout(function () {
              finish({ bonusXp: perfect ? 35 : 20, perfect: perfect });
            }, 650);
          }
        }
      } else {
        acceptInput = false;
        perfect = false;
        flashBtn(idx, 'is-wrong', 340);
        shake(shell.wrap);
        playSfx('wrong', 0);
        setFeedback(shell.feedback, 'Ops! Veja a sequência novamente.', 'err');
        tracker.timeout(showSequence, 900);
      }
    }

    buttons.forEach(function (btn, idx) {
      tracker.listen(btn, 'click', function () { handlePress(idx); });
    });

    tracker.listen(document, 'keydown', function (e) {
      if (!acceptInput) return;
      var k = e.key;
      if (k === '1' || k === '2' || k === '3' || k === '4') {
        handlePress(Number(k) - 1);
      }
    });

    startRound();
  }

  // 2) PULSE — Ritmo do Café
  function runPulse(container, config, finish, tracker) {
    var shell = buildShell(
      container,
      config,
      'Ritmo do Café',
      'Toque quando o indicador passar na zona dourada 3 vezes.',
      function () { finish({ bonusXp: 0, perfect: false }); }
    );

    var targetHits = 3;
    var hits = 0;
    var perfect = true;
    var locked = false;

    var pos = 5;
    var dir = 1;
    var speed = 72; // % por segundo
    var zoneCenter = 50;
    var zoneWidth = 24;
    var lastTs = null;

    var bar = el('div', 'smg-bar');
    bar.setAttribute('role', 'button');
    bar.setAttribute('aria-label', 'Barra de ritmo do café');
    var zone = el('div', 'smg-zone');
    var needle = el('div', 'smg-needle');
    bar.appendChild(zone);
    bar.appendChild(needle);

    var actionBtn = el('button', 'smg-btn smg-btn--pulse', '☕ ACERTAR PULSO');
    actionBtn.type = 'button';
    actionBtn.style.width = '100%';
    actionBtn.style.marginTop = '12px';

    shell.body.appendChild(bar);
    shell.body.appendChild(actionBtn);

    function layoutZone() {
      var left = Math.max(8, Math.min(92 - zoneWidth, zoneCenter - zoneWidth / 2));
      zone.style.left = left + '%';
      zone.style.width = zoneWidth + '%';
    }

    function updateMeta() {
      shell.stageEl.textContent = 'Pulso ' + Math.min(hits + 1, targetHits) + '/' + targetHits;
      shell.scoreEl.textContent = 'Acertos: ' + hits + '/' + targetHits;
    }

    function nextZone() {
      zoneWidth = hits === 0 ? 24 : hits === 1 ? 20 : 17;
      speed = hits === 0 ? 70 : hits === 1 ? 86 : 102;
      zoneCenter = 26 + Math.random() * 48;
      layoutZone();
    }

    function tick(ts) {
      if (tracker.isDestroyed()) return;
      if (lastTs === null) lastTs = ts;
      var dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;

      if (!locked) {
        pos += dir * speed * dt;
        if (pos >= 98) { pos = 98; dir = -1; }
        else if (pos <= 2) { pos = 2; dir = 1; }
        needle.style.left = pos + '%';
      }
      tracker.raf(tick);
    }

    function trigger() {
      if (locked || tracker.isDestroyed()) return;
      var zLeft = parseFloat(zone.style.left) || 38;
      var zRight = zLeft + zoneWidth;

      if (pos >= zLeft - 1 && pos <= zRight + 1) {
        hits++;
        updateMeta();
        locked = true;
        playSfx('correct', hits);

        if (hits >= targetHits) {
          setFeedback(shell.feedback, perfect ? 'Ritmo perfeito! Café turbo pronto!' : 'Pulso sincronizado!', 'ok');
          playSfx('win', 0);
          actionBtn.disabled = true;
          tracker.timeout(function () {
            finish({ bonusXp: perfect ? 35 : 20, perfect: perfect });
          }, 620);
          return;
        }

        setFeedback(shell.feedback, 'Na mosca! (' + hits + '/' + targetHits + ')', 'ok');
        tracker.timeout(function () {
          nextZone();
          locked = false;
        }, 380);
      } else {
        perfect = false;
        locked = true;
        shake(shell.wrap);
        playSfx('wrong', 0);
        setFeedback(shell.feedback, 'Quase! Mire na faixa dourada.', 'err');
        tracker.timeout(function () {
          locked = false;
        }, 320);
      }
    }

    tracker.listen(actionBtn, 'click', trigger);
    tracker.listen(bar, 'pointerdown', function (e) {
      e.preventDefault();
      trigger();
    });
    tracker.listen(document, 'keydown', function (e) {
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        trigger();
      }
    });

    nextZone();
    updateMeta();
    setFeedback(shell.feedback, 'Espere a barra dourada e toque!', 'warn');
    tracker.raf(tick);
  }

  // 3) BUGPATCH — Patch de Emergência
  function runBugPatch(container, config, finish, tracker) {
    var shell = buildShell(
      container,
      config,
      'Patch de Emergência',
      'Toque em 6 bugs vermelhos (🐛) antes que sumam!',
      function () { finish({ bonusXp: 0, perfect: false }); }
    );

    var target = 6;
    var squashed = 0;
    var activeIdx = -1;
    var perfect = true;
    var bugTimer = null;
    var done = false;

    var progressBar = el('div', 'smg-bar smg-bar--progress');
    progressBar.style.marginBottom = '10px';
    var fill = el('div', 'smg-fill');
    progressBar.appendChild(fill);

    var grid = el('div', 'smg-grid smg-grid--bug');
    var cells = [];
    for (var i = 0; i < 9; i++) {
      var cell = el('button', 'smg-btn smg-btn--cell', '·');
      cell.type = 'button';
      cell.setAttribute('aria-label', 'Módulo ' + (i + 1));
      grid.appendChild(cell);
      cells.push(cell);
    }

    shell.body.appendChild(progressBar);
    shell.body.appendChild(grid);

    function updateMeta() {
      shell.stageEl.textContent = 'Patch ativo';
      shell.scoreEl.textContent = 'Bugs: ' + squashed + '/' + target;
      fill.style.width = Math.round((squashed / target) * 100) + '%';
    }

    function clearBug() {
      if (activeIdx >= 0 && cells[activeIdx]) {
        cells[activeIdx].classList.remove('has-bug');
        cells[activeIdx].textContent = '·';
      }
      activeIdx = -1;
    }

    function spawnBug() {
      if (done || tracker.isDestroyed()) return;
      clearBug();

      var next = Math.floor(Math.random() * 9);
      activeIdx = next;
      var cell = cells[next];
      cell.textContent = '🐛';
      cell.classList.add('has-bug');

      var lifetime = Math.max(1050, 1800 - squashed * 120);
      bugTimer = tracker.timeout(function () {
        if (activeIdx === next && !done) {
          perfect = false;
          clearBug();
          setFeedback(shell.feedback, 'Um bug escapou! Fique ligado.', 'warn');
          playSfx('wrong', 0);
          tracker.timeout(spawnBug, 240);
        }
      }, lifetime);
    }

    function handleCell(idx) {
      if (done || tracker.isDestroyed()) return;
      var cell = cells[idx];
      if (idx === activeIdx) {
        if (bugTimer) { clearTimeout(bugTimer); bugTimer = null; }
        clearBug();
        squashed++;
        updateMeta();
        cell.classList.add('is-hit');
        cell.textContent = '✓';
        playSfx('correct', squashed);
        tracker.timeout(function () {
          cell.classList.remove('is-hit');
          if (activeIdx !== idx) cell.textContent = '·';
        }, 200);

        if (squashed >= target) {
          done = true;
          setFeedback(shell.feedback, perfect ? 'Zero escapes! Sistema blindado!' : 'Patch aplicado com sucesso!', 'ok');
          playSfx('win', 0);
          tracker.timeout(function () {
            finish({ bonusXp: perfect ? 40 : 22, perfect: perfect });
          }, 580);
          return;
        }

        setFeedback(shell.feedback, 'Bug eliminado! (' + squashed + '/' + target + ')', 'ok');
        tracker.timeout(spawnBug, 190);
      } else {
        perfect = false;
        cell.classList.add('is-miss');
        playSfx('wrong', 0);
        setFeedback(shell.feedback, 'Módulo limpo! Mire no 🐛.', 'err');
        tracker.timeout(function () {
          cell.classList.remove('is-miss');
        }, 220);
      }
    }

    cells.forEach(function (cell, idx) {
      tracker.listen(cell, 'click', function () { handleCell(idx); });
    });

    updateMeta();
    setFeedback(shell.feedback, 'Acerte os bugs assim que aparecerem!', 'warn');
    tracker.timeout(spawnBug, 320);
  }

  // 4) BINARY — Decifrador Binário
  function runBinary(container, config, finish, tracker) {
    var shell = buildShell(
      container,
      config,
      'Decifrador Binário',
      'Converta 3 códigos binários rápidos para decimal.',
      function () { finish({ bonusXp: 0, perfect: false }); }
    );

    var bank = [
      { bits: '0101', answer: 5,  options: [3, 5, 6],  explain: '4 + 1 = 5' },
      { bits: '1000', answer: 8,  options: [4, 8, 10], explain: '8 = 8' },
      { bits: '0011', answer: 3,  options: [2, 3, 5],  explain: '2 + 1 = 3' },
      { bits: '0110', answer: 6,  options: [5, 6, 9],  explain: '4 + 2 = 6' },
      { bits: '1010', answer: 10, options: [9, 10, 12], explain: '8 + 2 = 10' }
    ];
    // Prioriza os 3 clássicos para manter super acessível
    var questions = bank.slice(0, 3);
    var qIdx = 0;
    var perfect = true;
    var locked = false;

    var card = el('div', 'smg-binary-card');
    var codeEl = el('div', 'smg-binary-code', '');
    var hintEl = el('div', 'smg-binary-hint', 'Pesos dos bits: 8 · 4 · 2 · 1');
    card.appendChild(codeEl);
    card.appendChild(hintEl);
    card.style.marginBottom = '12px';

    var grid = el('div', 'smg-grid smg-grid--bin');
    shell.body.appendChild(card);
    shell.body.appendChild(grid);

    function renderQuestion() {
      var q = questions[qIdx];
      locked = false;
      shell.stageEl.textContent = 'Desafio ' + (qIdx + 1) + '/' + questions.length;
      shell.scoreEl.textContent = q.bits + ' = ?';
      codeEl.textContent = q.bits;
      setFeedback(shell.feedback, 'Escolha o valor decimal correto:', '');

      grid.innerHTML = '';
      q.options.forEach(function (val) {
        var btn = el('button', 'smg-btn smg-btn--bin', String(val));
        btn.type = 'button';
        btn.addEventListener('click', function () {
          if (locked || tracker.isDestroyed()) return;
          locked = true;
          var allBtns = grid.querySelectorAll('button');
          allBtns.forEach(function (b) { b.disabled = true; });

          if (val === q.answer) {
            btn.classList.add('is-ok');
            playSfx('correct', qIdx);
            setFeedback(shell.feedback, 'Certo! ' + q.bits + ' = ' + q.explain, 'ok');
          } else {
            perfect = false;
            btn.classList.add('is-wrong');
            allBtns.forEach(function (b) {
              if (Number(b.textContent) === q.answer) b.classList.add('is-ok');
            });
            shake(shell.wrap);
            playSfx('wrong', 0);
            setFeedback(shell.feedback, 'Resposta: ' + q.answer + ' (' + q.explain + ')', 'err');
          }

          tracker.timeout(function () {
            if (qIdx + 1 < questions.length) {
              qIdx++;
              renderQuestion();
            } else {
              playSfx('win', 0);
              setFeedback(shell.feedback, perfect ? 'Decifrado sem erros!' : 'Código decifrado!', 'ok');
              tracker.timeout(function () {
                finish({ bonusXp: perfect ? 35 : 20, perfect: perfect });
              }, 520);
            }
          }, 760);
        });
        grid.appendChild(btn);
      });
    }

    renderQuestion();
  }

  function mount(container, config, onComplete) {
    if (!container) {
      if (typeof onComplete === 'function') onComplete({ bonusXp: 0, perfect: false });
      return { destroy: function () {} };
    }

    injectStyles();

    var cfg = config || {};
    var tracker = createTracker();
    var finished = false;

    function finish(result) {
      if (finished) return;
      finished = true;
      tracker.clear();
      var payload = {
        bonusXp: result && typeof result.bonusXp === 'number' ? result.bonusXp : 0,
        perfect: Boolean(result && result.perfect)
      };
      if (typeof onComplete === 'function') onComplete(payload);
    }

    switch (cfg.type) {
      case 'sequence':
        runSequence(container, cfg, finish, tracker);
        break;
      case 'pulse':
        runPulse(container, cfg, finish, tracker);
        break;
      case 'bugpatch':
        runBugPatch(container, cfg, finish, tracker);
        break;
      case 'binary':
        runBinary(container, cfg, finish, tracker);
        break;
      default: {
        var shell = buildShell(
          container,
          cfg,
          'Desafio Rápido',
          'Toque abaixo para continuar a história.',
          function () { finish({ bonusXp: 0, perfect: false }); }
        );
        setFeedback(shell.feedback, 'Minigame indisponível: ' + (cfg.type || 'desconhecido'), 'warn');
        break;
      }
    }

    return {
      destroy: function () {
        finished = true;
        tracker.clear();
      }
    };
  }

  root.StoryMinigames = { mount: mount };
})(typeof window !== 'undefined' ? window : globalThis);
