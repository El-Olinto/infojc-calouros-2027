/* INFOJC 2027.1 — Desafio Semanal 100% automático (sem marcação manual).
 *
 * Carregue este script em TODAS as páginas do portal e do jogo. Ele:
 *  - registra a visita do dia (missão "Presença Confirmada");
 *  - expõe window.InfoJCMissions.emit(eventKey, amount) para os jogos;
 *  - guarda o estado em localStorage (chave por semana ISO, UTC-3) e sincroniza
 *    com o backend (/api/missions) usando um device_id anônimo;
 *  - renderiza o card do Desafio Semanal quando existir #weekly-challenge-card.
 *
 * (Em script clássico não há `export`; a config fica em window.WEEKLY_MISSIONS_CONFIG.)
 */
(function () {
  'use strict';
  if (window.InfoJCMissions) return;

  var WEEKLY_MISSIONS_CONFIG = [
    {
      id: 'mission_termo_3wins',
      title: 'Decifrador da Semana',
      description: 'Acerte 3 palavras no InfoTermo nesta semana.',
      target: 3,
      xpReward: 150,
      eventKey: 'infotermo:win',
      ctaLabel: 'Jogar InfoTermo',
      ctaRoute: '/infotermo'
    },
    {
      id: 'mission_arcade_bugs',
      title: 'Caçador de Bugs',
      description: 'Esmague 100 bugs acumulados no Arcade nesta semana.',
      target: 100,
      xpReward: 150,
      eventKey: 'arcade:bugs_squashed',
      ctaLabel: 'Jogar Arcade',
      ctaRoute: '/arcade'
    },
    {
      id: 'mission_quiz_complete',
      title: 'Calouro Afiação Máxima',
      description: 'Complete 1 rodada do Quiz com pelo menos 70% de acerto.',
      target: 1,
      xpReward: 100,
      eventKey: 'quiz:pass_70',
      ctaLabel: 'Fazer Quiz',
      ctaRoute: '/quiz'
    },
    {
      id: 'mission_daily_streak',
      title: 'Presença Confirmada',
      description: 'Acesse o Portal em 3 dias diferentes nesta semana.',
      target: 3,
      xpReward: 120,
      eventKey: 'portal:unique_day_visit',
      ctaLabel: 'Manter Sequência',
      ctaRoute: '/'
    },
    {
      id: 'mission_cronicas_clue',
      title: 'Olho de Investigador',
      description: 'Encontre 3 pistas ou conclua 1 capítulo no Crônicas do IFJC.',
      target: 3,
      xpReward: 200,
      eventKey: 'cronicas:clue_or_chapter',
      ctaLabel: 'Abrir Crônicas',
      ctaRoute: '/cronicas'
    }
  ];
  window.WEEKLY_MISSIONS_CONFIG = WEEKLY_MISSIONS_CONFIG;

  var BONUS_XP = 100;
  var BRT_OFFSET_MS = -3 * 3600 * 1000;
  var RELEASE_AT_MS = Date.UTC(2027, 0, 2, 12, 0, 0); // 02/01/2027 09:00 BRT
  var DEVICE_KEY = 'infojc_device_id';
  var PREVIEW_KEY = 'infojc_story_preview';
  var PREVIEW_EXP_KEY = 'infojc_story_preview_exp';
  var PREVIEW_TTL_MS = 24 * 60 * 60 * 1000;
  var RELEASED_CACHE = 'infojc_story_released_v1';
  var CRONICAS_MISSION_ID = 'mission_cronicas_clue';

  function pad(n) { return n < 10 ? '0' + n : '' + n; }

  /** Data "de parede" em Brasília (UTC-3), como objeto Date usando getUTC*. */
  function brtNow(ts) { return new Date((ts == null ? Date.now() : ts) + BRT_OFFSET_MS); }

  function dayKey(ts) {
    var d = brtNow(ts);
    return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate());
  }

  /** Semana ISO-8601 (segunda 00h00 BRT → domingo 23h59 BRT). */
  function weekKey(ts) {
    var d = brtNow(ts);
    var date = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
    var dayNum = date.getUTCDay() || 7;
    date.setUTCDate(date.getUTCDate() + 4 - dayNum);
    var isoYear = date.getUTCFullYear();
    var yearStart = Date.UTC(isoYear, 0, 1);
    var week = Math.ceil(((date - yearStart) / 86400000 + 1) / 7);
    return 'weekly_missions_' + isoYear + '_W' + pad(week);
  }

  function lsGet(k) { try { return localStorage.getItem(k); } catch (_) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (_) {} }
  function ssGet(k) { try { return sessionStorage.getItem(k); } catch (_) { return null; } }
  function ssSet(k, v) { try { sessionStorage.setItem(k, v); } catch (_) {} }

  function deviceId() {
    var id = lsGet(DEVICE_KEY);
    if (!id || !/^[A-Za-z0-9_.-]{6,128}$/.test(id)) {
      var rnd = '';
      try {
        var a = new Uint8Array(12);
        crypto.getRandomValues(a);
        rnd = Array.prototype.map.call(a, function (b) { return b.toString(16).padStart(2, '0'); }).join('');
      } catch (_) {
        rnd = Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);
      }
      id = 'dev_' + rnd + Date.now().toString(36);
      lsSet(DEVICE_KEY, id);
    }
    return id;
  }

  function getValidPreview() {
    var exp = Number(lsGet(PREVIEW_EXP_KEY) || 0);
    if (!exp || Date.now() > exp) {
      try {
        localStorage.removeItem(PREVIEW_KEY);
        localStorage.removeItem(PREVIEW_EXP_KEY);
        localStorage.removeItem(RELEASED_CACHE);
      } catch (_) {}
      return '';
    }
    return lsGet(PREVIEW_KEY) || '';
  }

  // ───────── Lançamento do Crônicas (afeta quantas missões estão ativas) ─────────
  var releasedFlag = (function () {
    if (Date.now() >= RELEASE_AT_MS) return true;
    return lsGet(RELEASED_CACHE) === '1' && Boolean(getValidPreview());
  })();

  function captureAndStorePreview() {
    try {
      var p = new URLSearchParams(location.search).get('preview');
      if (p) {
        lsSet(PREVIEW_KEY, p);
        lsSet(PREVIEW_EXP_KEY, String(Date.now() + PREVIEW_TTL_MS));
      }
    } catch (_) {}
  }
  captureAndStorePreview();

  function refreshRelease() {
    var preview = getValidPreview();
    var url = '/api/games/story/release' + (preview ? '?preview=' + encodeURIComponent(preview) : '');
    return fetch(url, { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        if (!data) return releasedFlag;
        var now = Boolean(data.released);
        if (now !== releasedFlag) {
          releasedFlag = now;
          if (preview) lsSet(RELEASED_CACHE, now ? '1' : '0');
          notify();
        }
        return releasedFlag;
      })
      .catch(function () { return releasedFlag; });
  }

  function activeMissions() {
    return WEEKLY_MISSIONS_CONFIG.filter(function (m) {
      return m.id !== CRONICAS_MISSION_ID || releasedFlag;
    });
  }

  // ───────── Estado ─────────
  function emptyState(wk) {
    return { week_key: wk, progress: {}, completed: {}, days: [], bonus: false, xp: 0 };
  }

  function sanitize(raw, wk) {
    var s = emptyState(wk);
    if (!raw || typeof raw !== 'object' || raw.week_key !== wk) return s;
    WEEKLY_MISSIONS_CONFIG.forEach(function (m) {
      var v = Number(raw.progress && raw.progress[m.id]);
      if (isFinite(v) && v > 0) s.progress[m.id] = Math.min(m.target, Math.floor(v));
      if (raw.completed && raw.completed[m.id]) s.completed[m.id] = Number(raw.completed[m.id]) || Date.now();
    });
    if (Array.isArray(raw.days)) {
      s.days = raw.days.filter(function (d) { return typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d); }).slice(0, 7);
    }
    s.bonus = Boolean(raw.bonus);
    s.xp = Math.max(0, Math.floor(Number(raw.xp) || 0));
    return s;
  }

  function loadState() {
    var wk = weekKey();
    var raw = null;
    try { raw = JSON.parse(lsGet(wk) || 'null'); } catch (_) { raw = null; }
    return sanitize(raw, wk);
  }

  var state = loadState();

  function purgeOldWeeks() {
    try {
      var current = weekKey();
      var drop = [];
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && /^weekly_missions_\d{4}_W\d{2}$/.test(k) && k !== current) drop.push(k);
      }
      drop.forEach(function (k) { localStorage.removeItem(k); });
    } catch (_) {}
  }

  function ensureCurrentWeek() {
    var wk = weekKey();
    if (state.week_key !== wk) {
      state = loadState();
      purgeOldWeeks();
      notify();
    }
  }

  function persist() {
    lsSet(state.week_key, JSON.stringify(state));
    scheduleSync();
  }

  // ───────── Sincronização com o backend ─────────
  var syncTimer = null;
  function scheduleSync() {
    if (syncTimer) clearTimeout(syncTimer);
    syncTimer = setTimeout(pushState, 1500);
  }

  function pushState() {
    syncTimer = null;
    try {
      fetch('/api/missions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        keepalive: true,
        body: JSON.stringify({ device_id: deviceId(), week_key: state.week_key, state: state })
      }).catch(function () {});
    } catch (_) {}
  }

  function mergeRemote(remote) {
    var r = sanitize(remote, state.week_key);
    var changed = false;
    WEEKLY_MISSIONS_CONFIG.forEach(function (m) {
      var lv = state.progress[m.id] || 0;
      var rv = r.progress[m.id] || 0;
      if (rv > lv) { state.progress[m.id] = rv; changed = true; }
      if (r.completed[m.id] && !state.completed[m.id]) { state.completed[m.id] = r.completed[m.id]; changed = true; }
    });
    r.days.forEach(function (d) {
      if (state.days.indexOf(d) === -1) { state.days.push(d); changed = true; }
    });
    if (r.bonus && !state.bonus) { state.bonus = true; changed = true; }
    if (r.xp > state.xp) { state.xp = r.xp; changed = true; }
    return changed;
  }

  function pullState() {
    var wk = state.week_key;
    return fetch('/api/missions?device_id=' + encodeURIComponent(deviceId()) + '&week_key=' + encodeURIComponent(wk), { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        if (!data || !data.state || wk !== state.week_key) return;
        if (mergeRemote(data.state)) {
          lsSet(state.week_key, JSON.stringify(state));
          notify();
        }
      })
      .catch(function () {});
  }

  // ───────── Eventos ─────────
  var listeners = [];
  function notify() {
    listeners.slice().forEach(function (fn) { try { fn(snapshot()); } catch (_) {} });
  }

  function snapshot() {
    var active = activeMissions();
    var done = active.filter(function (m) { return Boolean(state.completed[m.id]); }).length;
    return {
      weekKey: state.week_key,
      missions: active.map(function (m) {
        var p = Math.min(m.target, state.progress[m.id] || 0);
        return {
          id: m.id, title: m.title, description: m.description, target: m.target, xpReward: m.xpReward,
          ctaLabel: m.ctaLabel, ctaRoute: m.ctaRoute, progress: p, completed: Boolean(state.completed[m.id])
        };
      }),
      doneCount: done,
      total: active.length,
      allDone: active.length > 0 && done === active.length,
      bonusUnlocked: state.bonus,
      xp: state.xp
    };
  }

  var toastHost = null;
  function toast(title, text) {
    try {
      if (!toastHost) {
        toastHost = document.createElement('div');
        toastHost.className = 'wm-toast-host';
        toastHost.setAttribute('role', 'status');
        toastHost.setAttribute('aria-live', 'polite');
        document.body.appendChild(toastHost);
      }
      var el = document.createElement('div');
      el.className = 'wm-toast';
      var b = document.createElement('strong');
      b.textContent = title;
      var s = document.createElement('span');
      s.textContent = text;
      el.appendChild(b);
      el.appendChild(s);
      toastHost.appendChild(el);
      setTimeout(function () { el.classList.add('is-out'); }, 4200);
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 4800);
    } catch (_) {}
  }

  function checkBonus() {
    if (state.bonus) return;
    var active = activeMissions();
    if (!active.length) return;
    var all = active.every(function (m) { return Boolean(state.completed[m.id]); });
    if (all) {
      state.bonus = true;
      state.xp += BONUS_XP;
      toast('🏆 Mestre da Semana!', 'Todas as missões concluídas • +' + BONUS_XP + ' XP');
    }
  }

  function emit(eventKey, amount) {
    ensureCurrentWeek();
    var n = Math.floor(Number(amount == null ? 1 : amount));
    if (!isFinite(n) || n <= 0) return;
    var touched = false;
    activeMissions().forEach(function (m) {
      if (m.eventKey !== eventKey || state.completed[m.id]) return;
      var before = state.progress[m.id] || 0;
      var after = Math.min(m.target, before + n);
      if (after === before) return;
      state.progress[m.id] = after;
      touched = true;
      if (after >= m.target) {
        state.completed[m.id] = Date.now();
        state.xp += m.xpReward;
        toast('⚡ Missão concluída: ' + m.title, '+' + m.xpReward + ' XP');
      }
    });
    if (!touched) return;
    checkBonus();
    persist();
    notify();
  }

  function registerVisit() {
    ensureCurrentWeek();
    var today = dayKey();
    if (state.days.indexOf(today) !== -1) return;
    state.days.push(today);
    // emit() persiste; garantimos dia salvo mesmo se a missão já estiver concluída
    var m = WEEKLY_MISSIONS_CONFIG.filter(function (x) { return x.eventKey === 'portal:unique_day_visit'; })[0];
    if (m && state.completed[m.id]) { persist(); return; }
    emit('portal:unique_day_visit', 1);
    persist();
  }

  // ───────── UI do card do Desafio Semanal ─────────
  function esc(str) {
    return String(str == null ? '' : str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function renderCard() {
    var list = document.getElementById('weekly-challenge-list');
    if (!list) return;
    var snap = snapshot();
    var prog = document.getElementById('weekly-challenge-progress');
    var weekEl = document.getElementById('weekly-challenge-week');
    if (prog) prog.textContent = snap.doneCount + '/' + snap.total;
    if (weekEl) {
      var label = snap.weekKey.replace('weekly_missions_', '').replace('_', ' • ');
      weekEl.textContent = 'Missões automáticas • ' + label + ' • reinicia segunda 00h';
    }
    var html = snap.missions.map(function (m) {
      var pct = Math.round((m.progress / m.target) * 100);
      return '<li class="wm-item' + (m.completed ? ' is-done' : '') + '">' +
        '<div class="wm-head"><strong class="wm-title">' + esc(m.title) + '</strong>' +
        (m.completed
          ? '<span class="wm-badge" aria-label="Concluída">CONCLUÍDA</span>'
          : '<span class="wm-xp">+' + m.xpReward + ' XP</span>') + '</div>' +
        '<p class="wm-desc">' + esc(m.description) + '</p>' +
        '<div class="wm-bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + m.target + '" aria-valuenow="' + m.progress + '" aria-label="' + esc(m.title) + '">' +
        '<span style="width:' + pct + '%"></span></div>' +
        '<div class="wm-foot"><span class="wm-count">' + m.progress + '/' + m.target + '</span>' +
        (m.completed ? '' : '<a class="wm-cta" href="' + esc(m.ctaRoute) + '">' + esc(m.ctaLabel) + ' →</a>') +
        '</div></li>';
    }).join('');
    html += '<li class="wm-bonus' + (snap.bonusUnlocked ? ' is-unlocked' : '') + '">' +
      '<span aria-hidden="true">' + (snap.bonusUnlocked ? '🏆' : '🔒') + '</span> ' +
      '<div><strong>Mestre da Semana (+' + BONUS_XP + ' XP)</strong>' +
      '<small>' + (snap.bonusUnlocked
        ? 'Selo desbloqueado — semana completa!'
        : 'Conclua as ' + snap.total + ' missões para liberar o selo automaticamente.') + '</small></div></li>';
    list.innerHTML = html;
    var card = document.getElementById('weekly-challenge-card');
    if (card) card.classList.toggle('is-complete', snap.allDone);
  }

  function mountCard() {
    if (!document.getElementById('weekly-challenge-list')) return;
    listeners.push(renderCard);
    renderCard();
    window.addEventListener('storage', function (e) {
      if (e.key === state.week_key) {
        state = loadState();
        renderCard();
      }
    });
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) { ensureCurrentWeek(); state = loadState(); renderCard(); pullState(); }
    });
    setInterval(function () { ensureCurrentWeek(); renderCard(); }, 60000);
  }

  window.InfoJCMissions = {
    emit: emit,
    snapshot: snapshot,
    weekKey: function () { return weekKey(); },
    subscribe: function (fn) { listeners.push(fn); },
    mountCard: mountCard,
    refresh: function () { return refreshRelease().then(pullState); }
  };

  function boot() {
    purgeOldWeeks();
    registerVisit();
    mountCard();
    refreshRelease().then(function () { return pullState(); }).then(function () { notify(); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  // Garante que dados pendentes saiam antes de fechar a aba
  window.addEventListener('pagehide', function () { if (syncTimer) { clearTimeout(syncTimer); pushState(); } });
})();
