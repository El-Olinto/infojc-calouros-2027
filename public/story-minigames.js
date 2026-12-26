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
      '  min-width: 0;',
      '  margin: 0 auto;',
      '  padding: 15px;',
      '  border-radius: 16px;',
      '  background: rgba(8, 15, 32, 0.94);',
      '  border: 1.5px solid rgba(110, 231, 255, 0.28);',
      '  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.06);',
      '  color: #f1f5f9;',
      '  font-family: "Chakra Petch", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;',
      '  box-sizing: border-box;',
      '  overflow-x: hidden;',
      '  user-select: none;',
      '  -webkit-user-select: none;',
      '  touch-action: manipulation;',
      '}',
      '.smg-wrap *, .smg-wrap *::before, .smg-wrap *::after { box-sizing: border-box; }',
      '@media (max-width: 390px) {',
      '  .smg-wrap { padding: 12px 10px; gap: 10px; border-radius: 14px; }',
      '}',
      '.smg-head { display: flex; flex-direction: column; align-items: center; gap: 5px; text-align: center; min-width: 0; }',
      '.smg-badge-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 6px; width: 100%; }',
      '.smg-tutorial-badge {',
      '  display: inline-flex;',
      '  align-items: center;',
      '  gap: 5px;',
      '  padding: 4px 10px;',
      '  border-radius: 999px;',
      '  background: rgba(56, 189, 248, 0.16);',
      '  border: 1px solid rgba(56, 189, 248, 0.55);',
      '  color: #7dd3fc;',
      '  font-size: 0.72rem;',
      '  font-weight: 800;',
      '  letter-spacing: 0.07em;',
      '  text-transform: uppercase;',
      '}',
      '.smg-attempt-pill {',
      '  display: inline-flex;',
      '  align-items: center;',
      '  padding: 3px 9px;',
      '  border-radius: 999px;',
      '  background: rgba(244, 63, 94, 0.15);',
      '  border: 1px solid rgba(244, 63, 94, 0.42);',
      '  color: #fda4af;',
      '  font-size: 0.7rem;',
      '  font-weight: 800;',
      '  letter-spacing: 0.05em;',
      '  text-transform: uppercase;',
      '}',
      '.smg-attempt-pill.is-assisted {',
      '  background: rgba(251, 191, 36, 0.16);',
      '  border-color: rgba(251, 191, 36, 0.5);',
      '  color: #fde68a;',
      '}',
      '.smg-title { margin: 0; font-size: 1.06rem; font-weight: 800; letter-spacing: 0.02em; color: #f8fafc; line-height: 1.25; }',
      '.smg-instruction { margin: 0; font-size: 0.87rem; line-height: 1.35; color: #cbd5e1; max-width: 100%; }',
      '.smg-meta {',
      '  display: flex;',
      '  flex-wrap: wrap;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  gap: 6px 10px;',
      '  min-width: 0;',
      '  font-size: 0.78rem;',
      '  font-weight: 700;',
      '  color: #93c5fd;',
      '  text-transform: uppercase;',
      '  letter-spacing: 0.05em;',
      '}',
      '.smg-body { display: flex; flex-direction: column; gap: 10px; width: 100%; min-width: 0; }',
      '.smg-grid { display: grid; gap: 8px; width: 100%; min-width: 0; }',
      '.smg-grid--seq { grid-template-columns: repeat(2, minmax(0, 1fr)); }',
      '.smg-grid--bug { grid-template-columns: repeat(3, minmax(0, 1fr)); }',
      '.smg-grid--bin { grid-template-columns: repeat(2, minmax(0, 1fr)); }',
      '.smg-grid--bits { grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 6px; }',
      '.smg-wrap .smg-btn {',
      '  appearance: none;',
      '  display: inline-flex;',
      '  flex-direction: column;',
      '  align-items: center;',
      '  justify-content: center;',
      '  min-width: 0;',
      '  min-height: 48px;',
      '  padding: 10px 8px;',
      '  border-radius: 12px;',
      '  border: 1.5px solid rgba(255, 255, 255, 0.18);',
      '  background: rgba(30, 41, 59, 0.92);',
      '  color: #f8fafc;',
      '  box-shadow: 0 4px 0 rgba(2, 6, 23, 0.85);',
      '  font: inherit;',
      '  font-weight: 800;',
      '  font-size: 0.96rem;',
      '  text-transform: none;',
      '  cursor: pointer;',
      '  transition: transform 0.08s ease, background 0.14s ease, border-color 0.14s ease, box-shadow 0.14s ease, opacity 0.14s ease, filter 0.12s ease;',
      '  touch-action: manipulation;',
      '  -webkit-tap-highlight-color: transparent;',
      '}',
      '.smg-wrap .smg-btn:hover:not(:disabled) { filter: brightness(1.08); }',
      '.smg-wrap .smg-btn:active:not(:disabled) {',
      '  transform: translateY(2px) scale(0.97);',
      '  box-shadow: 0 1px 0 rgba(2, 6, 23, 0.95);',
      '  filter: brightness(1.14);',
      '}',
      '.smg-wrap .smg-btn:focus-visible {',
      '  outline: 2px solid #38bdf8;',
      '  outline-offset: 2px;',
      '}',
      '.smg-wrap .smg-btn:disabled { cursor: default; opacity: 0.68; }',
      '.smg-wrap .smg-btn--ctrl { background: #1d4ed8; border-color: #60a5fa; color: #f8fafc; }',
      '.smg-wrap .smg-btn--alt  { background: #6d28d9; border-color: #c084fc; color: #f8fafc; }',
      '.smg-wrap .smg-btn--tab  { background: #0f766e; border-color: #2dd4bf; color: #f8fafc; }',
      '.smg-wrap .smg-btn--run  { background: #b45309; border-color: #fbbf24; color: #fffbeb; }',
      '.smg-wrap .smg-btn--seq {',
      '  min-height: 74px;',
      '  font-size: 1.02rem;',
      '  letter-spacing: 0.08em;',
      '  opacity: 0.86;',
      '}',
      '.smg-wrap .smg-btn--seq.is-lit {',
      '  opacity: 1;',
      '  transform: scale(1.03);',
      '  box-shadow: 0 0 0 3px rgba(255, 255, 255, 0.92), 0 0 24px currentColor;',
      '  filter: brightness(1.38);',
      '}',
      '.smg-wrap .smg-btn--seq.is-hint {',
      '  box-shadow: 0 0 0 2px #fde047, 0 0 14px rgba(253, 224, 71, 0.55);',
      '}',
      '.smg-wrap .smg-btn--seq.is-ok {',
      '  opacity: 1;',
      '  box-shadow: 0 0 0 3px #4ade80, 0 0 18px rgba(74, 222, 128, 0.65);',
      '}',
      '.smg-wrap .smg-btn--seq.is-wrong {',
      '  opacity: 1;',
      '  box-shadow: 0 0 0 3px #f87171, 0 0 18px rgba(248, 113, 113, 0.65);',
      '}',
      '.smg-bar {',
      '  position: relative;',
      '  width: 100%;',
      '  min-height: 46px;',
      '  height: 46px;',
      '  border-radius: 999px;',
      '  background: rgba(15, 23, 42, 0.96);',
      '  border: 1.5px solid rgba(148, 163, 184, 0.38);',
      '  overflow: hidden;',
      '  cursor: pointer;',
      '  touch-action: manipulation;',
      '  -webkit-tap-highlight-color: transparent;',
      '}',
      '.smg-bar--progress { min-height: 10px; height: 10px; cursor: default; }',
      '.smg-bar--timer { min-height: 7px; height: 7px; cursor: default; border-width: 1px; }',
      '.smg-fill {',
      '  height: 100%;',
      '  width: 0%;',
      '  border-radius: 999px;',
      '  background: linear-gradient(90deg, #38bdf8, #4ade80);',
      '  transition: width 0.18s ease;',
      '}',
      '.smg-fill--timer {',
      '  width: 100%;',
      '  background: linear-gradient(90deg, #f43f5e, #fbbf24, #38bdf8);',
      '  transition: none;',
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
      '  top: 3px;',
      '  bottom: 3px;',
      '  width: 8px;',
      '  margin-left: -4px;',
      '  border-radius: 999px;',
      '  background: #ffffff;',
      '  box-shadow: 0 0 12px rgba(255, 255, 255, 0.95);',
      '  will-change: left;',
      '}',
      '.smg-needle.is-hot {',
      '  background: #4ade80;',
      '  box-shadow: 0 0 16px rgba(74, 222, 128, 0.98);',
      '}',
      '.smg-wrap .smg-btn--pulse {',
      '  width: 100%;',
      '  min-height: 54px;',
      '  background: linear-gradient(135deg, #fbbf24, #d97706);',
      '  border-color: #fde68a;',
      '  color: #0f172a;',
      '  font-size: 0.98rem;',
      '  letter-spacing: 0.04em;',
      '}',
      '.smg-wrap .smg-btn--cell {',
      '  min-height: 62px;',
      '  font-size: 1.42rem;',
      '  background: rgba(15, 23, 42, 0.92);',
      '  border-color: rgba(148, 163, 184, 0.24);',
      '  color: #cbd5e1;',
      '}',
      '.smg-wrap .smg-btn--cell.has-bug {',
      '  background: rgba(185, 28, 28, 0.4);',
      '  border-color: #f87171;',
      '  color: #fef2f2;',
      '  box-shadow: 0 0 18px rgba(248, 113, 113, 0.45), inset 0 0 12px rgba(248, 113, 113, 0.25);',
      '  animation: smg-pop 0.14s ease-out;',
      '}',
      '.smg-wrap .smg-btn--cell.has-bug.is-hint {',
      '  box-shadow: 0 0 0 2px #fde047, 0 0 22px rgba(253, 224, 71, 0.65);',
      '}',
      '.smg-wrap .smg-btn--cell.is-hit {',
      '  background: rgba(22, 163, 74, 0.38);',
      '  border-color: #4ade80;',
      '  color: #dcfce7;',
      '}',
      '.smg-wrap .smg-btn--cell.is-miss {',
      '  background: rgba(239, 68, 68, 0.26);',
      '  border-color: #ef4444;',
      '  color: #fecaca;',
      '}',
      '.smg-binary-card {',
      '  display: flex;',
      '  flex-direction: column;',
      '  align-items: center;',
      '  gap: 5px;',
      '  width: 100%;',
      '  min-width: 0;',
      '  padding: 12px 10px;',
      '  border-radius: 12px;',
      '  background: rgba(2, 6, 23, 0.88);',
      '  border: 1px dashed rgba(56, 189, 248, 0.48);',
      '}',
      '.smg-binary-code {',
      '  font-family: "Space Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;',
      '  font-size: clamp(1.4rem, 6.4vw, 1.95rem);',
      '  font-weight: 800;',
      '  letter-spacing: 0.14em;',
      '  color: #38bdf8;',
      '  text-shadow: 0 0 12px rgba(56, 189, 248, 0.45);',
      '  max-width: 100%;',
      '  overflow-wrap: anywhere;',
      '  text-align: center;',
      '}',
      '.smg-binary-hint {',
      '  font-size: 0.76rem;',
      '  color: #94a3b8;',
      '  letter-spacing: 0.04em;',
      '  text-align: center;',
      '  line-height: 1.3;',
      '}',
      '.smg-wrap .smg-btn--bin {',
      '  font-family: "Space Mono", ui-monospace, monospace;',
      '  font-size: 1.08rem;',
      '  min-height: 50px;',
      '  background: rgba(16, 44, 98, 0.88);',
      '  border-color: rgba(96, 165, 250, 0.45);',
      '  color: #f8fafc;',
      '}',
      '.smg-wrap .smg-btn--bin.is-dim { opacity: 0.38; }',
      '.smg-wrap .smg-btn--bin.is-ok { background: rgba(22, 163, 74, 0.5); border-color: #4ade80; color: #dcfce7; }',
      '.smg-wrap .smg-btn--bin.is-wrong { background: rgba(185, 28, 28, 0.5); border-color: #f87171; color: #fee2e2; }',
      '.smg-wrap .smg-bit-pad {',
      '  min-height: 52px;',
      '  padding: 6px 2px;',
      '  border-radius: 10px;',
      '  background: rgba(15, 23, 42, 0.94);',
      '  border-color: rgba(148, 163, 184, 0.32);',
      '  color: #94a3b8;',
      '  font-family: "Space Mono", ui-monospace, monospace;',
      '  gap: 2px;',
      '}',
      '.smg-wrap .smg-bit-pad.is-on {',
      '  background: rgba(14, 116, 144, 0.55);',
      '  border-color: #38bdf8;',
      '  color: #f0f9ff;',
      '  box-shadow: 0 0 14px rgba(56, 189, 248, 0.35), 0 3px 0 rgba(2, 6, 23, 0.85);',
      '}',
      '.smg-bit-val { font-size: 1.12rem; font-weight: 800; line-height: 1.1; }',
      '.smg-bit-sub { font-size: 0.65rem; font-weight: 700; opacity: 0.82; letter-spacing: 0.02em; }',
      '.smg-feedback {',
      '  min-height: 1.45em;',
      '  text-align: center;',
      '  font-size: 0.86rem;',
      '  font-weight: 700;',
      '  line-height: 1.35;',
      '  color: #e2e8f0;',
      '}',
      '.smg-feedback.is-ok { color: #4ade80; }',
      '.smg-feedback.is-warn { color: #fbbf24; }',
      '.smg-feedback.is-err { color: #f87171; }',
      '.smg-footer { display: flex; justify-content: center; width: 100%; }',
      '.smg-footer[hidden] { display: none !important; }',
      '.smg-wrap .smg-assist-btn {',
      '  width: 100%;',
      '  min-height: 46px;',
      '  padding: 10px 14px;',
      '  border-radius: 12px;',
      '  border: 1.5px solid rgba(251, 191, 36, 0.55);',
      '  background: rgba(120, 53, 15, 0.38);',
      '  color: #fde68a;',
      '  font-size: 0.83rem;',
      '  font-weight: 800;',
      '  letter-spacing: 0.03em;',
      '  text-align: center;',
      '  white-space: normal;',
      '  line-height: 1.25;',
      '}',
      '.smg-wrap .smg-assist-btn.is-pass {',
      '  background: linear-gradient(135deg, rgba(180, 83, 9, 0.72), rgba(146, 64, 14, 0.82));',
      '  border-color: #fbbf24;',
      '  color: #fffbeb;',
      '}',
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
      // Optional audio must never interrupt minigame execution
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

  function buildShell(container, config, fallbackTitle, fallbackInstruction, session) {
    var wrap = el('section', 'smg-wrap');
    wrap.setAttribute('role', 'region');
    wrap.setAttribute('aria-label', config.title || fallbackTitle);

    var head = el('div', 'smg-head');
    var badgeRow = el('div', 'smg-badge-row');
    badgeRow.hidden = true;

    if (config.isTutorial === true) {
      var tutBadge = el('span', 'smg-tutorial-badge', '🎯 TREINAMENTO DE CAMPO');
      badgeRow.appendChild(tutBadge);
      badgeRow.hidden = false;
    }

    var attemptPill = el('span', 'smg-attempt-pill', '');
    attemptPill.hidden = true;
    badgeRow.appendChild(attemptPill);

    head.appendChild(badgeRow);
    head.appendChild(el('h3', 'smg-title', config.title || fallbackTitle));
    head.appendChild(
      el('p', 'smg-instruction', config.instruction || config.subtitle || fallbackInstruction)
    );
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

    // Footer starts hidden: NO free skip button! Unlocks only after failCount >= 2.
    var footer = el('div', 'smg-footer');
    footer.hidden = true;
    var assistBtn = el('button', 'smg-btn smg-assist-btn', 'Modo Assistido (0 XP Bônus)');
    assistBtn.type = 'button';
    footer.appendChild(assistBtn);
    wrap.appendChild(footer);

    container.innerHTML = '';
    container.appendChild(wrap);

    var shell = {
      wrap: wrap,
      badgeRow: badgeRow,
      attemptPill: attemptPill,
      stageEl: stageEl,
      scoreEl: scoreEl,
      body: body,
      feedback: feedback,
      footer: footer,
      assistBtn: assistBtn
    };

    if (session) {
      session.bindShell(shell);
    }

    return shell;
  }

  // 1) SEQUENCE — Memória do Terminal
  function runSequence(container, config, session, tracker) {
    var isTutorial = config.isTutorial === true;
    var shell = buildShell(
      container,
      config,
      'Memória do Terminal',
      isTutorial
        ? 'Observe os sinais e repita a sequência na ordem exata.'
        : 'Sincronize 3 níveis de comandos sem errar a ordem.',
      session
    );

    var pads = [
      { id: 0, label: 'CTRL', cls: 'smg-btn--ctrl' },
      { id: 1, label: 'ALT',  cls: 'smg-btn--alt' },
      { id: 2, label: 'TAB',  cls: 'smg-btn--tab' },
      { id: 3, label: 'RUN',  cls: 'smg-btn--run' }
    ];
    var rounds = Array.isArray(config.rounds) && config.rounds.length
      ? config.rounds
      : (isTutorial ? [3, 4] : [3, 4, 5]);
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

    function clearHints() {
      buttons.forEach(function (b) { b.classList.remove('is-hint'); });
    }

    function syncHint() {
      clearHints();
      if (session.isAssisted() && acceptInput && input.length < sequence.length) {
        var nextPad = sequence[input.length];
        if (buttons[nextPad]) buttons[nextPad].classList.add('is-hint');
      }
    }

    session.onAssist(function () {
      perfect = false;
      syncHint();
      setFeedback(
        shell.feedback,
        'Modo Assistido: ritmo lento e próximo comando destacado (0 XP Bônus).',
        'warn'
      );
    });

    function randomSequence(len) {
      var out = [];
      for (var i = 0; i < len; i++) {
        var next = Math.floor(Math.random() * 4);
        if (len >= 3 && i > 0 && next === out[i - 1] && Math.random() < 0.72) {
          next = (next + 1 + Math.floor(Math.random() * 3)) % 4;
        }
        out.push(next);
      }
      return out;
    }

    function flashBtn(idx, cls, ms) {
      var btn = buttons[idx];
      if (!btn) return;
      btn.classList.add(cls || 'is-lit');
      tracker.timeout(function () {
        btn.classList.remove(cls || 'is-lit');
      }, ms || 300);
    }

    function updateMeta() {
      shell.stageEl.textContent = 'Rodada ' + (roundIdx + 1) + '/' + rounds.length;
      shell.scoreEl.textContent = 'Passos: ' + input.length + '/' + sequence.length;
    }

    function showSequence() {
      acceptInput = false;
      input = [];
      clearHints();
      updateMeta();
      setFeedback(shell.feedback, 'Observe a sequência...', 'warn');

      var assisted = session.isAssisted();
      var startDelay = 380;
      var stepGap = assisted
        ? 680
        : isTutorial
          ? (roundIdx === 0 ? 540 : 480)
          : (roundIdx === 0 ? 420 : roundIdx === 1 ? 360 : 310);
      var flashMs = assisted ? 460 : isTutorial ? 330 : Math.max(210, stepGap - 110);

      sequence.forEach(function (padIdx, i) {
        tracker.timeout(function () {
          flashBtn(padIdx, 'is-lit', flashMs);
          playSfx('tone', padIdx);
        }, startDelay + i * stepGap);
      });

      tracker.timeout(function () {
        acceptInput = true;
        syncHint();
        setFeedback(shell.feedback, 'Sua vez! Repita os ' + sequence.length + ' comandos.', '');
      }, startDelay + sequence.length * stepGap + 150);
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
        flashBtn(idx, 'is-ok', 200);
        playSfx('tone', idx);
        updateMeta();
        syncHint();

        if (input.length === sequence.length) {
          acceptInput = false;
          clearHints();
          if (roundIdx + 1 < rounds.length) {
            roundIdx++;
            setFeedback(
              shell.feedback,
              'Nível validado! Preparando ' + rounds[roundIdx] + ' comandos...',
              'ok'
            );
            playSfx('correct', roundIdx);
            tracker.timeout(startRound, 680);
          } else {
            var cleanWin = perfect && !session.isAssisted() && session.getFailCount() === 0;
            setFeedback(
              shell.feedback,
              cleanWin ? 'Perfeito! Terminal sincronizado!' : 'Sequência concluída!',
              'ok'
            );
            playSfx('win', 0);
            tracker.timeout(function () {
              session.complete({ bonusXp: cleanWin ? 35 : 20, perfect: cleanWin });
            }, 620);
          }
        }
      } else {
        acceptInput = false;
        perfect = false;
        clearHints();
        flashBtn(idx, 'is-wrong', 340);
        shake(shell.wrap);
        playSfx('wrong', 0);

        var fails = session.recordFail();
        if (!isTutorial && !session.isAssisted()) {
          roundIdx = 0;
          setFeedback(
            shell.feedback,
            'Sequência quebrada (falha ' + fails + ')! Reiniciando protocolo...',
            'err'
          );
          tracker.timeout(startRound, 920);
        } else {
          setFeedback(
            shell.feedback,
            'Ordem incorreta! Observe a sequência novamente.',
            'err'
          );
          tracker.timeout(showSequence, 920);
        }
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

  // 2) PULSE — Ritmo do Café / Sincronia de Pulso
  function runPulse(container, config, session, tracker) {
    var isTutorial = config.isTutorial === true;
    var shell = buildShell(
      container,
      config,
      'Ritmo do Café',
      isTutorial
        ? 'Treinamento: toque quando o cursor cruzar a faixa dourada 3 vezes.'
        : 'Trave 4 pulsos seguidos na faixa dourada. Duas falhas reiniciam o ciclo!',
      session
    );

    var targetHits = isTutorial ? 3 : 4;
    var maxStrikes = isTutorial ? 3 : 2;
    var hits = 0;
    var strikes = 0;
    var perfect = true;
    var locked = false;

    var pos = 6;
    var dir = 1;
    var speed = isTutorial ? 64 : 88;
    var zoneCenter = 50;
    var zoneWidth = isTutorial ? 28 : 17;
    var lastTs = null;

    var bar = el('div', 'smg-bar');
    bar.setAttribute('role', 'button');
    bar.setAttribute('tabindex', '0');
    bar.setAttribute('aria-label', 'Barra de sincronia de pulso');
    var zone = el('div', 'smg-zone');
    var needle = el('div', 'smg-needle');
    bar.appendChild(zone);
    bar.appendChild(needle);

    var actionBtn = el('button', 'smg-btn smg-btn--pulse', '⚡ TRAVAR PULSO');
    actionBtn.type = 'button';

    shell.body.appendChild(bar);
    shell.body.appendChild(actionBtn);

    function layoutZone() {
      var left = Math.max(8, Math.min(92 - zoneWidth, zoneCenter - zoneWidth / 2));
      zone.style.left = left + '%';
      zone.style.width = zoneWidth + '%';
    }

    function isInsideZone() {
      var zLeft = parseFloat(zone.style.left) || 38;
      var zRight = zLeft + zoneWidth;
      var tol = isTutorial || session.isAssisted() ? 1.0 : 0.25;
      return pos >= zLeft - tol && pos <= zRight + tol;
    }

    function updateMeta() {
      var rem = Math.max(0, maxStrikes - strikes);
      shell.stageEl.textContent = 'Trava ' + hits + '/' + targetHits;
      shell.scoreEl.textContent = session.isAssisted()
        ? 'Modo Estável'
        : 'Margem: ' + rem + '/' + maxStrikes;
    }

    function nextZone() {
      if (session.isAssisted()) {
        zoneWidth = 30;
        speed = 54;
      } else if (isTutorial) {
        zoneWidth = hits === 0 ? 28 : hits === 1 ? 24 : 21;
        speed = hits === 0 ? 64 : hits === 1 ? 76 : 88;
      } else {
        var widths = [17, 14, 12, 10.5];
        var speeds = [90, 110, 128, 145];
        zoneWidth = widths[Math.min(hits, widths.length - 1)];
        speed = speeds[Math.min(hits, speeds.length - 1)];
      }
      zoneCenter = 22 + Math.random() * 56;
      layoutZone();
    }

    session.onAssist(function () {
      perfect = false;
      strikes = 0;
      nextZone();
      updateMeta();
      setFeedback(
        shell.feedback,
        'Modo Assistido: cursor desacelerado e faixa ampliada (0 XP Bônus).',
        'warn'
      );
    });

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
        if (session.isAssisted() && isInsideZone()) {
          needle.classList.add('is-hot');
        } else {
          needle.classList.remove('is-hot');
        }
      }
      tracker.raf(tick);
    }

    function trigger() {
      if (locked || tracker.isDestroyed()) return;

      if (isInsideZone()) {
        hits++;
        updateMeta();
        locked = true;
        playSfx('correct', hits);

        if (hits >= targetHits) {
          var cleanWin = perfect && !session.isAssisted() && session.getFailCount() === 0;
          setFeedback(
            shell.feedback,
            cleanWin ? 'Sincronia impecável! Pulso máximo!' : 'Pulso estabilizado!',
            'ok'
          );
          playSfx('win', 0);
          actionBtn.disabled = true;
          tracker.timeout(function () {
            session.complete({ bonusXp: cleanWin ? 35 : 20, perfect: cleanWin });
          }, 600);
          return;
        }

        setFeedback(shell.feedback, 'Trava confirmada! (' + hits + '/' + targetHits + ')', 'ok');
        tracker.timeout(function () {
          nextZone();
          locked = false;
        }, 340);
      } else {
        perfect = false;
        locked = true;
        shake(shell.wrap);
        playSfx('wrong', 0);

        if (session.isAssisted()) {
          setFeedback(shell.feedback, 'Fora da faixa! Espere o cursor ficar verde.', 'warn');
          tracker.timeout(function () { locked = false; }, 320);
          return;
        }

        strikes++;
        if (!isTutorial && hits > 0) {
          hits = Math.max(0, hits - 1);
        }
        updateMeta();

        if (strikes >= maxStrikes) {
          var fails = session.recordFail();
          setFeedback(
            shell.feedback,
            'Pulso descalibrado (falha ' + fails + ')! Reiniciando leitura...',
            'err'
          );
          tracker.timeout(function () {
            hits = 0;
            strikes = 0;
            nextZone();
            updateMeta();
            locked = false;
          }, 820);
        } else {
          setFeedback(
            shell.feedback,
            isTutorial
              ? 'Quase! Mire dentro da faixa dourada.'
              : 'Fora de fase! Perdeu 1 trava — atenção máxima!',
            'err'
          );
          tracker.timeout(function () {
            nextZone();
            locked = false;
          }, 380);
        }
      }
    }

    tracker.listen(actionBtn, 'click', trigger);
    tracker.listen(bar, 'pointerdown', function (e) {
      e.preventDefault();
      trigger();
    });
    tracker.listen(document, 'keydown', function (e) {
      if (e.code === 'Space' || e.code === 'Enter') {
        if (document.activeElement === shell.assistBtn) return;
        e.preventDefault();
        trigger();
      }
    });

    nextZone();
    updateMeta();
    setFeedback(
      shell.feedback,
      isTutorial ? 'Toque quando o cursor entrar na zona dourada!' : 'Foco total: faixa estreita e alta velocidade!',
      'warn'
    );
    tracker.raf(tick);
  }

  // 3) BUGPATCH — Patch de Emergência / Refinaria de Glitches
  function runBugPatch(container, config, session, tracker) {
    var isTutorial = config.isTutorial === true;
    var target = isTutorial ? 5 : 7;
    var shell = buildShell(
      container,
      config,
      'Patch de Emergência',
      isTutorial
        ? 'Neutralize ' + target + ' bugs (🐛) antes que escapem!'
        : 'Elimine ' + target + ' glitches críticos sem deixar o servidor colapsar!',
      session
    );

    var maxFaults = isTutorial ? 4 : 3;
    var squashed = 0;
    var faults = 0;
    var activeIdx = -1;
    var perfect = true;
    var bugTimer = null;
    var done = false;
    var pausing = false;

    var progressBar = el('div', 'smg-bar smg-bar--progress');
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
      var integrity = Math.max(0, maxFaults - faults);
      shell.stageEl.textContent = 'Bugs: ' + squashed + '/' + target;
      shell.scoreEl.textContent = 'Estabilidade: ' + integrity + '/' + maxFaults;
      fill.style.width = Math.round((squashed / target) * 100) + '%';
    }

    function clearBug() {
      if (activeIdx >= 0 && cells[activeIdx]) {
        cells[activeIdx].classList.remove('has-bug', 'is-hint');
        cells[activeIdx].textContent = '·';
      }
      activeIdx = -1;
    }

    session.onAssist(function () {
      perfect = false;
      maxFaults = 6;
      faults = 0;
      if (activeIdx >= 0 && cells[activeIdx]) {
        cells[activeIdx].classList.add('is-hint');
      }
      updateMeta();
      setFeedback(
        shell.feedback,
        'Modo Assistido: janela de captura ampliada e destaque ativo (0 XP Bônus).',
        'warn'
      );
    });

    function registerFault(reasonMsg) {
      perfect = false;
      faults++;
      shake(shell.wrap);
      playSfx('wrong', 0);
      updateMeta();

      if (faults >= maxFaults) {
        pausing = true;
        if (bugTimer) { clearTimeout(bugTimer); bugTimer = null; }
        clearBug();
        var fails = session.recordFail();
        if (session.isAssisted()) {
          maxFaults = 6;
        }
        setFeedback(
          shell.feedback,
          'Colapso do patch (falha ' + fails + ')! Reiniciando contenção...',
          'err'
        );
        tracker.timeout(function () {
          if (done || tracker.isDestroyed()) return;
          squashed = 0;
          faults = 0;
          pausing = false;
          updateMeta();
          spawnBug();
        }, 900);
        return true;
      }

      setFeedback(shell.feedback, reasonMsg, 'err');
      return false;
    }

    function spawnBug() {
      if (done || pausing || tracker.isDestroyed()) return;
      clearBug();

      var next = Math.floor(Math.random() * 9);
      if (next === activeIdx) next = (next + 1) % 9;
      activeIdx = next;
      var cell = cells[next];
      cell.textContent = '🐛';
      cell.classList.add('has-bug');
      if (session.isAssisted()) {
        cell.classList.add('is-hint');
      }

      var lifetime = session.isAssisted()
        ? 1950
        : isTutorial
          ? Math.max(1080, 1720 - squashed * 100)
          : Math.max(660, 1180 - squashed * 72);

      bugTimer = tracker.timeout(function () {
        if (activeIdx === next && !done && !pausing) {
          clearBug();
          var failedAttempt = registerFault('Glitch escapou! Estabilidade caiu.');
          if (!failedAttempt) {
            tracker.timeout(spawnBug, 200);
          }
        }
      }, lifetime);
    }

    function handleCell(idx) {
      if (done || pausing || tracker.isDestroyed()) return;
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
        }, 180);

        if (squashed >= target) {
          done = true;
          var cleanWin = perfect && !session.isAssisted() && session.getFailCount() === 0;
          setFeedback(
            shell.feedback,
            cleanWin ? 'Zero falhas! Setor blindado!' : 'Patch aplicado com sucesso!',
            'ok'
          );
          playSfx('win', 0);
          tracker.timeout(function () {
            session.complete({ bonusXp: cleanWin ? 40 : 22, perfect: cleanWin });
          }, 560);
          return;
        }

        setFeedback(shell.feedback, 'Glitch contido! (' + squashed + '/' + target + ')', 'ok');
        tracker.timeout(spawnBug, isTutorial ? 220 : 165);
      } else {
        cell.classList.add('is-miss');
        tracker.timeout(function () {
          cell.classList.remove('is-miss');
        }, 210);
        registerFault('Módulo limpo atingido! Mire apenas no 🐛.');
      }
    }

    cells.forEach(function (cell, idx) {
      tracker.listen(cell, 'click', function () { handleCell(idx); });
    });

    updateMeta();
    setFeedback(shell.feedback, 'Neutralize os glitches assim que surgirem!', 'warn');
    tracker.timeout(spawnBug, 300);
  }

  // 4) BINARY — Decifrador Binário (5-bit 1..31 on non-tutorial / Chapter 2!)
  function runBinary(container, config, session, tracker) {
    var isTutorial = config.isTutorial === true;
    var bitCount = isTutorial ? 4 : 5;
    var maxVal = (1 << bitCount) - 1; // 15 (tutorial) or 31 (5-bit tactical challenge!)
    var weights = bitCount === 5 ? [16, 8, 4, 2, 1] : [8, 4, 2, 1];

    var shell = buildShell(
      container,
      config,
      'Decifrador Binário',
      isTutorial
        ? 'Converta 3 códigos binários de 4 bits (1..15) para decimal.'
        : 'Decifre os blocos de 5 bits (1..31) e injete a chave final no firewall!',
      session
    );

    var timerBar = el('div', 'smg-bar smg-bar--timer');
    var timerFill = el('div', 'smg-fill smg-fill--timer');
    timerBar.appendChild(timerFill);

    var card = el('div', 'smg-binary-card');
    var codeEl = el('div', 'smg-binary-code', '');
    var hintEl = el('div', 'smg-binary-hint', '');
    card.appendChild(codeEl);
    card.appendChild(hintEl);

    var interactionWrap = el('div', 'smg-body');

    if (!isTutorial) {
      shell.body.appendChild(timerBar);
    }
    shell.body.appendChild(card);
    shell.body.appendChild(interactionWrap);

    var questions = [];
    var qIdx = 0;
    var perfect = true;
    var locked = false;
    var roundDeadline = 0;
    var roundDuration = 12000;
    var currentBitState = [0, 0, 0, 0, 0];

    function toBits(num) {
      var s = num.toString(2);
      while (s.length < bitCount) s = '0' + s;
      return s;
    }

    function explainBits(num) {
      var parts = [];
      for (var i = 0; i < weights.length; i++) {
        if (num & weights[i]) parts.push(weights[i]);
      }
      return parts.join(' + ') + ' = ' + num;
    }

    function buildOptions(answer) {
      var set = [answer];
      var candidates = [
        answer - 1,
        answer + 1,
        answer - 2,
        answer + 2,
        answer - 4,
        answer + 4,
        answer ^ 2,
        answer ^ 4
      ];
      for (var i = 0; i < candidates.length && set.length < 4; i++) {
        var c = candidates[i];
        if (c >= 1 && c <= maxVal && set.indexOf(c) === -1) {
          set.push(c);
        }
      }
      while (set.length < 4) {
        var r = 1 + Math.floor(Math.random() * maxVal);
        if (set.indexOf(r) === -1) set.push(r);
      }
      return set.sort(function (a, b) { return a - b; });
    }

    function buildQuestionSet() {
      var used = [];
      function pickTarget(minV, maxV) {
        var lo = Math.max(1, minV);
        var hi = Math.min(maxVal, maxV);
        for (var tries = 0; tries < 40; tries++) {
          var v = lo + Math.floor(Math.random() * (hi - lo + 1));
          if (used.indexOf(v) === -1) {
            used.push(v);
            return v;
          }
        }
        return lo;
      }

      if (isTutorial) {
        return [
          pickTarget(3, 7),
          pickTarget(6, 12),
          pickTarget(9, 15)
        ].map(function (ans) {
          return {
            mode: 'decode',
            answer: ans,
            bits: toBits(ans),
            options: buildOptions(ans),
            explain: explainBits(ans)
          };
        });
      }

      // Non-tutorial: 5-bit targets in 1..31 (2 rapid decode blocks + 1 5-bit key injection!)
      var t1 = pickTarget(5, 19);
      var t2 = pickTarget(17, 31);
      var t3 = pickTarget(9, 31);
      return [
        {
          mode: 'decode',
          answer: t1,
          bits: toBits(t1),
          options: buildOptions(t1),
          explain: explainBits(t1)
        },
        {
          mode: 'decode',
          answer: t2,
          bits: toBits(t2),
          options: buildOptions(t2),
          explain: explainBits(t2)
        },
        {
          mode: 'encode',
          answer: t3,
          bits: toBits(t3),
          options: [],
          explain: explainBits(t3)
        }
      ];
    }

    function computeCurrentEncodeSum() {
      var sum = 0;
      for (var i = 0; i < weights.length; i++) {
        if (currentBitState[i]) sum += weights[i];
      }
      return sum;
    }

    function refreshAssistHints() {
      var q = questions[qIdx];
      if (!q) return;
      if (session.isAssisted()) {
        timerBar.hidden = true;
        if (q.mode === 'encode') {
          hintEl.textContent =
            'Pesos: ' + weights.join(' · ') + ' | Soma atual: ' + computeCurrentEncodeSum() + ' (Alvo: ' + q.answer + ')';
        } else {
          hintEl.textContent = 'Pesos: ' + weights.join(' · ') + ' → some os bits 1';
        }
        var subLabels = interactionWrap.querySelectorAll('[data-weight]');
        subLabels.forEach(function (node) {
          node.textContent = '+' + node.getAttribute('data-weight');
        });
        // Dim up to 2 wrong options in decode mode
        var optBtns = interactionWrap.querySelectorAll('.smg-btn--bin');
        var dimmed = 0;
        optBtns.forEach(function (btn) {
          var v = Number(btn.textContent);
          if (v !== q.answer && dimmed < 2) {
            btn.classList.add('is-dim');
            dimmed++;
          }
        });
      } else if (isTutorial) {
        hintEl.textContent = 'Pesos dos bits: ' + weights.join(' · ');
      } else {
        timerBar.hidden = false;
        hintEl.textContent = q.mode === 'encode'
          ? 'Ative os 5 bits (1..31) para formar o alvo decimal'
          : 'Registro de 5 bits (1..31) — converta antes do timeout';
      }
    }

    session.onAssist(function () {
      perfect = false;
      refreshAssistHints();
      setFeedback(
        shell.feedback,
        'Modo Assistido: timer suspenso e pesos dos bits revelados (0 XP Bônus).',
        'warn'
      );
    });

    function handleBinaryFail(msg) {
      locked = true;
      perfect = false;
      shake(shell.wrap);
      playSfx('wrong', 0);
      var fails = session.recordFail();
      setFeedback(shell.feedback, msg + ' (falha ' + fails + ')', 'err');
      tracker.timeout(function () {
        if (tracker.isDestroyed()) return;
        questions = buildQuestionSet();
        qIdx = 0;
        renderQuestion();
      }, 1100);
    }

    function advanceOrFinish() {
      tracker.timeout(function () {
        if (tracker.isDestroyed()) return;
        if (qIdx + 1 < questions.length) {
          qIdx++;
          renderQuestion();
        } else {
          var cleanWin = perfect && !session.isAssisted() && session.getFailCount() === 0;
          playSfx('win', 0);
          setFeedback(
            shell.feedback,
            cleanWin ? 'Firewall 5-bit decifrado sem erros!' : 'Acesso binário liberado!',
            'ok'
          );
          tracker.timeout(function () {
            session.complete({ bonusXp: cleanWin ? 35 : 20, perfect: cleanWin });
          }, 540);
        }
      }, 720);
    }

    function renderQuestion() {
      var q = questions[qIdx];
      locked = false;
      roundDuration = q.mode === 'encode' ? 14500 : 11500;
      roundDeadline = performance.now() + roundDuration;
      timerFill.style.width = '100%';

      shell.stageEl.textContent = 'Bloco ' + (qIdx + 1) + '/' + questions.length;
      interactionWrap.innerHTML = '';

      if (q.mode === 'decode') {
        shell.scoreEl.textContent = bitCount + ' bits → Decimal';
        codeEl.textContent = q.bits;
        setFeedback(shell.feedback, 'Selecione o valor decimal correspondente (1..' + maxVal + '):', '');

        var grid = el('div', 'smg-grid smg-grid--bin');
        q.options.forEach(function (val) {
          var btn = el('button', 'smg-btn smg-btn--bin', String(val));
          btn.type = 'button';
          tracker.listen(btn, 'click', function () {
            if (locked || tracker.isDestroyed()) return;
            locked = true;
            var allBtns = grid.querySelectorAll('button');
            allBtns.forEach(function (b) { b.disabled = true; });

            if (val === q.answer) {
              btn.classList.add('is-ok');
              playSfx('correct', qIdx);
              setFeedback(shell.feedback, 'Exato! ' + q.bits + ' → ' + q.explain, 'ok');
              advanceOrFinish();
            } else {
              btn.classList.add('is-wrong');
              allBtns.forEach(function (b) {
                if (Number(b.textContent) === q.answer) b.classList.add('is-ok');
              });
              if (isTutorial && perfect) {
                // Tutorial grants 1 learning slip before failing an attempt
                perfect = false;
                shake(shell.wrap);
                playSfx('wrong', 0);
                setFeedback(shell.feedback, 'Atenção: ' + q.bits + ' = ' + q.explain, 'warn');
                advanceOrFinish();
              } else {
                handleBinaryFail('Chave rejeitada! ' + q.bits + ' = ' + q.answer);
              }
            }
          });
          grid.appendChild(btn);
        });
        interactionWrap.appendChild(grid);
      } else {
        // 5-bit interactive key injection for target 1..31
        currentBitState = [0, 0, 0, 0, 0];
        shell.scoreEl.textContent = 'Decimal → ' + bitCount + ' bits';
        codeEl.textContent = 'ALVO: ' + q.answer;
        setFeedback(shell.feedback, 'Monte ' + q.answer + ' em binário de 5 bits e valide:', '');

        var bitsGrid = el('div', 'smg-grid smg-grid--bits');
        weights.forEach(function (w, idx) {
          var bitPos = weights.length - 1 - idx;
          var pad = el('button', 'smg-btn smg-bit-pad');
          pad.type = 'button';
          pad.setAttribute('aria-label', 'Bit ' + bitPos);
          pad.setAttribute('aria-pressed', 'false');

          var valSpan = el('span', 'smg-bit-val', '0');
          var subSpan = el('span', 'smg-bit-sub', session.isAssisted() ? '+' + w : 'b' + bitPos);
          subSpan.setAttribute('data-weight', String(w));
          pad.appendChild(valSpan);
          pad.appendChild(subSpan);

          tracker.listen(pad, 'click', function () {
            if (locked || tracker.isDestroyed()) return;
            currentBitState[idx] = currentBitState[idx] ? 0 : 1;
            var on = currentBitState[idx] === 1;
            valSpan.textContent = on ? '1' : '0';
            pad.classList.toggle('is-on', on);
            pad.setAttribute('aria-pressed', on ? 'true' : 'false');
            playSfx('tone', idx % 4);
            if (session.isAssisted()) {
              refreshAssistHints();
            }
          });

          bitsGrid.appendChild(pad);
        });

        var submitBtn = el('button', 'smg-btn smg-btn--pulse', '⚡ INJETAR CHAVE 5-BIT');
        submitBtn.type = 'button';
        tracker.listen(submitBtn, 'click', function () {
          if (locked || tracker.isDestroyed()) return;
          var sum = computeCurrentEncodeSum();
          if (sum === q.answer) {
            locked = true;
            submitBtn.disabled = true;
            playSfx('correct', qIdx);
            setFeedback(shell.feedback, 'Chave aceita! ' + q.bits + ' = ' + q.explain, 'ok');
            advanceOrFinish();
          } else {
            handleBinaryFail('Enviado ' + sum + ', mas o alvo era ' + q.answer + ' (' + q.bits + ')');
          }
        });

        interactionWrap.appendChild(bitsGrid);
        interactionWrap.appendChild(submitBtn);
      }

      refreshAssistHints();
    }

    function tickTimer(now) {
      if (tracker.isDestroyed()) return;
      if (!isTutorial && !session.isAssisted() && !locked && roundDeadline > 0) {
        var rem = roundDeadline - now;
        if (rem <= 0) {
          timerFill.style.width = '0%';
          var q = questions[qIdx];
          handleBinaryFail('Tempo esgotado! Resposta era ' + (q ? q.answer : ''));
        } else {
          timerFill.style.width = Math.max(0, (rem / roundDuration) * 100).toFixed(1) + '%';
        }
      }
      tracker.raf(tickTimer);
    }

    questions = buildQuestionSet();
    renderQuestion();
    if (!isTutorial) {
      tracker.raf(tickTimer);
    }
  }

  function mount(container, config, onComplete) {
    if (!container) {
      if (typeof onComplete === 'function') {
        onComplete({ success: true, xp: 80, bonusXp: 0, perfect: false });
      }
      return { destroy: function () {} };
    }

    injectStyles();

    var cfg = config || {};
    var isTutorial = cfg.isTutorial === true;
    var baseXp = typeof cfg.xp === 'number' && cfg.xp > 0 ? cfg.xp : 80;
    var tracker = createTracker();
    var finished = false;
    var failCount = 0;
    var assisted = false;
    var assistCallbacks = [];
    var boundShell = null;

    function finish(result) {
      if (finished) return;
      finished = true;
      tracker.clear();

      var res = result || {};
      var isSuccess = typeof res.success === 'boolean' ? res.success : true;
      var isPerfect = !assisted && failCount === 0 && Boolean(res.perfect);
      var rawBonus = typeof res.bonusXp === 'number' ? res.bonusXp : 0;
      var finalBonus = assisted ? 0 : rawBonus;
      var finalXp = typeof res.xp === 'number' ? res.xp : baseXp + finalBonus;

      var payload = {
        success: isSuccess,
        xp: finalXp,
        bonusXp: finalBonus,
        perfect: isPerfect
      };
      if (typeof onComplete === 'function') onComplete(payload);
    }

    function activateAssisted() {
      if (assisted) return;
      assisted = true;
      syncShellStatus();
      assistCallbacks.forEach(function (cb) {
        try { cb(); } catch (_) {}
      });
    }

    function syncShellStatus() {
      if (!boundShell) return;

      if (failCount > 0 || assisted) {
        boundShell.badgeRow.hidden = false;
        boundShell.attemptPill.hidden = false;
        if (assisted) {
          boundShell.attemptPill.textContent = '🛟 MODO ASSISTIDO (0 BÔNUS)';
          boundShell.attemptPill.className = 'smg-attempt-pill is-assisted';
        } else {
          boundShell.attemptPill.textContent = 'TENTATIVA #' + (failCount + 1);
          boundShell.attemptPill.className = 'smg-attempt-pill';
        }
      }

      if (failCount < 2) {
        boundShell.footer.hidden = true;
        return;
      }

      boundShell.footer.hidden = false;
      if (failCount >= 3) {
        boundShell.assistBtn.disabled = false;
        boundShell.assistBtn.classList.add('is-pass');
        boundShell.assistBtn.textContent = assisted
          ? 'Modo Assistido — Concluir Desafio (0 XP Bônus)'
          : 'Modo Assistido (0 XP Bônus)';
      } else if (assisted) {
        boundShell.assistBtn.disabled = true;
        boundShell.assistBtn.classList.remove('is-pass');
        boundShell.assistBtn.textContent = 'Modo Assistido Ativo (0 XP Bônus)';
      } else {
        boundShell.assistBtn.disabled = false;
        boundShell.assistBtn.classList.remove('is-pass');
        boundShell.assistBtn.textContent = 'Modo Assistido (0 XP Bônus)';
      }
    }

    var session = {
      getFailCount: function () { return failCount; },
      isAssisted: function () { return assisted; },
      onAssist: function (fn) {
        if (typeof fn === 'function') assistCallbacks.push(fn);
      },
      bindShell: function (shell) {
        boundShell = shell;
        tracker.listen(shell.assistBtn, 'click', function () {
          if (tracker.isDestroyed() || failCount < 2) return;
          if (failCount >= 3) {
            // After 3 real failed attempts, prevent permanent accessibility soft-lock
            assisted = true;
            playSfx('win', 0);
            finish({ success: true, bonusXp: 0, perfect: false });
          } else {
            activateAssisted();
          }
        });
        syncShellStatus();
      },
      recordFail: function () {
        failCount++;
        if (isTutorial && failCount >= 2 && !assisted) {
          // Tutorial auto-engages assisted slow mode after 2 fails
          activateAssisted();
        } else if (failCount >= 3 && !assisted) {
          // Also activate on-board hints on 3rd fail while unlocking pass option
          activateAssisted();
        }
        syncShellStatus();
        return failCount;
      },
      complete: function (result) {
        finish(result);
      }
    };

    switch (cfg.type) {
      case 'sequence':
        runSequence(container, cfg, session, tracker);
        break;
      case 'pulse':
        runPulse(container, cfg, session, tracker);
        break;
      case 'bugpatch':
        runBugPatch(container, cfg, session, tracker);
        break;
      case 'binary':
        runBinary(container, cfg, session, tracker);
        break;
      default: {
        var fallbackShell = buildShell(
          container,
          cfg,
          'Desafio Tático',
          'Módulo de desafio indisponível neste dispositivo.',
          null
        );
        fallbackShell.footer.hidden = false;
        fallbackShell.assistBtn.textContent = 'Continuar (0 XP Bônus)';
        tracker.listen(fallbackShell.assistBtn, 'click', function () {
          finish({ success: true, bonusXp: 0, perfect: false });
        });
        setFeedback(
          fallbackShell.feedback,
          'Minigame indisponível: ' + (cfg.type || 'desconhecido'),
          'warn'
        );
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
