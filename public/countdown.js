(function () {
  'use strict';

  var OFFICIAL_URL =
    'https://portal.ifrn.edu.br/campus/reitoria/processo-seletivos-estude-no-ifrn/exame-de-selecao-2027/';

  var DATES = {
    resultFinal: '2026-12-22T00:00:00-03:00',
    enrollmentStart: '2027-01-07T08:00:00-03:00',
    enrollmentEnd: '2027-01-12T23:59:59-03:00',
    correctionEnd: '2027-01-13T23:59:59-03:00',
    waitlistStart: '2027-01-14T00:00:00-03:00',
    officialUrl: OFFICIAL_URL,
  };

  var MS = {
    resultFinal: Date.parse(DATES.resultFinal),
    enrollmentStart: Date.parse(DATES.enrollmentStart),
    enrollmentEnd: Date.parse(DATES.enrollmentEnd),
    correctionEnd: Date.parse(DATES.correctionEnd),
    waitlistStart: Date.parse(DATES.waitlistStart),
  };

  var STATE_COPY = {
    before: {
      badge: 'CONTAGEM REGRESSIVA • PRÉ-MATRÍCULA 2027.1',
      badgeClass: '',
      title: 'Falta pouco para fazer sua matrícula!',
      subtitle:
        'A pré-matrícula online no Gov.br abre em 07/01/2027 às 8h (horário de Brasília).',
      progressStartLabel: 'Resultado final (22/12)',
      progressEndLabel: 'Abertura (07/01 • 8h)',
    },
    open: {
      badge: 'MATRÍCULAS ABERTAS AGORA!',
      badgeClass: 'cd-badge--open',
      title: 'Corra! O prazo de matrícula está rolando',
      subtitle:
        'Tempo restante para enviar seus documentos pelo Gov.br até 12/01 às 23:59.',
      progressStartLabel: 'Abertura (07/01 • 8h)',
      progressEndLabel: 'Encerramento (12/01 • 23:59)',
    },
    correction: {
      badge: 'PRAZO DE CORREÇÃO',
      badgeClass: 'cd-badge--correction',
      title: 'Último dia para ajustes de documentos',
      subtitle:
        'Se houve pendência na análise, corrija até hoje (13/01) às 23:59.',
      progressStartLabel: 'Início correção (13/01)',
      progressEndLabel: 'Fim do prazo (13/01 • 23:59)',
    },
    closed: {
      badge: 'PERÍODO PRINCIPAL ENCERRADO',
      badgeClass: 'cd-badge--closed',
      title: 'Fique atento às convocações de vagas remanescentes',
      subtitle:
        'As chamadas da lista de espera começaram em 14/01/2027. Acompanhe o Portal IFRN.',
      bannerTitle: 'Período regular de pré-matrícula encerrado',
      bannerText:
        'Se você está na lista de espera ou aguarda retificação, acompanhe diariamente o portal oficial do IFRN para novas convocações.',
    },
  };

  function pad2(n) {
    var val = Math.max(0, Math.floor(n));
    return val < 10 ? '0' + val : String(val);
  }

  function clamp(num, min, max) {
    return Math.min(max, Math.max(min, num));
  }

  function splitRemaining(diffMs) {
    var safeMs = Math.max(0, diffMs);
    var totalSeconds = Math.floor(safeMs / 1000);
    var days = Math.floor(totalSeconds / 86400);
    var hours = Math.floor((totalSeconds % 86400) / 3600);
    var minutes = Math.floor((totalSeconds % 3600) / 60);
    var seconds = totalSeconds % 60;

    return {
      days: days,
      hours: hours,
      minutes: minutes,
      seconds: seconds,
      formatted: {
        days: pad2(days),
        hours: pad2(hours),
        minutes: pad2(minutes),
        seconds: pad2(seconds),
      },
    };
  }

  function computeProgress(nowMs, startMs, endMs) {
    var span = endMs - startMs;
    if (span <= 0) return 100;
    return clamp(((nowMs - startMs) / span) * 100, 0, 100);
  }

  var simOffsetMs = null;

  function initSimOffset() {
    if (typeof window === 'undefined' || !window.location) return;
    try {
      var params = new URLSearchParams(window.location.search);
      var raw = params.get('data_sim');
      if (!raw) return;
      var parsed = Date.parse(raw);
      if (!Number.isNaN(parsed)) {
        simOffsetMs = parsed - Date.now();
      }
    } catch (_) {
      simOffsetMs = null;
    }
  }

  function getNowMs(overrideNow) {
    if (overrideNow instanceof Date) return overrideNow.getTime();
    if (typeof overrideNow === 'number' && !Number.isNaN(overrideNow)) {
      return overrideNow;
    }
    if (typeof overrideNow === 'string') {
      var parsed = Date.parse(overrideNow);
      if (!Number.isNaN(parsed)) return parsed;
    }
    if (simOffsetMs !== null) {
      return Date.now() + simOffsetMs;
    }
    return Date.now();
  }

  function computeState(overrideNow) {
    var nowMs = getNowMs(overrideNow);

    if (nowMs < MS.enrollmentStart) {
      return {
        phase: 'before',
        now: new Date(nowMs).toISOString(),
        target: DATES.enrollmentStart,
        remaining: splitRemaining(MS.enrollmentStart - nowMs),
        progress: computeProgress(nowMs, MS.resultFinal, MS.enrollmentStart),
        copy: STATE_COPY.before,
      };
    }

    if (nowMs <= MS.enrollmentEnd) {
      return {
        phase: 'open',
        now: new Date(nowMs).toISOString(),
        target: DATES.enrollmentEnd,
        remaining: splitRemaining(MS.enrollmentEnd - nowMs),
        progress: computeProgress(nowMs, MS.enrollmentStart, MS.enrollmentEnd),
        copy: STATE_COPY.open,
      };
    }

    if (nowMs <= MS.correctionEnd) {
      return {
        phase: 'correction',
        now: new Date(nowMs).toISOString(),
        target: DATES.correctionEnd,
        remaining: splitRemaining(MS.correctionEnd - nowMs),
        progress: computeProgress(nowMs, MS.enrollmentEnd, MS.correctionEnd),
        copy: STATE_COPY.correction,
      };
    }

    return {
      phase: 'closed',
      now: new Date(nowMs).toISOString(),
      target: null,
      remaining: splitRemaining(0),
      progress: 100,
      copy: STATE_COPY.closed,
    };
  }

  function buildMetaHtml() {
    return (
      '<div class="cd-meta">' +
      '<span><strong>Pré-matrícula:</strong> 07–12/01</span>' +
      '<span><strong>Correção:</strong> 13/01</span>' +
      '<span><strong>Lista de espera:</strong> 14/01</span>' +
      '</div>'
    );
  }

  function buildActionsHtml(isCompact) {
    var checklistLink = isCompact
      ? ''
      : '<a class="cd-action-link cd-action-link--secondary" href="#curso" data-hub-link="curso">' +
        'Ver checklist de documentos' +
        '</a>';

    return (
      '<div class="cd-actions">' +
      '<a class="cd-action-link cd-action-link--primary" href="' +
      OFFICIAL_URL +
      '" target="_blank" rel="noopener noreferrer">' +
      'Acessar Portal IFRN Oficial ↗' +
      '</a>' +
      checklistLink +
      '</div>'
    );
  }

  function buildUnitsHtml() {
    return (
      '<div class="cd-grid" role="timer" aria-live="off">' +
      '<div class="cd-unit">' +
      '<span class="cd-value" data-cd-unit="days" style="font-variant-numeric: tabular-nums;">00</span>' +
      '<span class="cd-label">DIAS</span>' +
      '</div>' +
      '<div class="cd-unit">' +
      '<span class="cd-value" data-cd-unit="hours" style="font-variant-numeric: tabular-nums;">00</span>' +
      '<span class="cd-label">HORAS</span>' +
      '</div>' +
      '<div class="cd-unit">' +
      '<span class="cd-value" data-cd-unit="minutes" style="font-variant-numeric: tabular-nums;">00</span>' +
      '<span class="cd-label">MIN</span>' +
      '</div>' +
      '<div class="cd-unit">' +
      '<span class="cd-value" data-cd-unit="seconds" style="font-variant-numeric: tabular-nums;">00</span>' +
      '<span class="cd-label">SEG</span>' +
      '</div>' +
      '</div>'
    );
  }

  function buildProgressHtml(state) {
    var pct = Math.round(state.progress);
    return (
      '<div class="cd-progress-wrap">' +
      '<div class="cd-progress-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' +
      pct +
      '">' +
      '<div class="cd-progress-fill" data-cd-progress-fill style="width: ' +
      state.progress.toFixed(1) +
      '%;"></div>' +
      '</div>' +
      '<div class="cd-progress-labels">' +
      '<span>' +
      state.copy.progressStartLabel +
      '</span>' +
      '<span data-cd-progress-pct>' +
      pct +
      '% concluído</span>' +
      '<span>' +
      state.copy.progressEndLabel +
      '</span>' +
      '</div>' +
      '</div>'
    );
  }

  function renderContainer(el, state) {
    var mode = el.getAttribute('data-matricula-countdown');
    var isCompact = mode === 'compact';

    el.classList.add('matricula-countdown');
    if (isCompact) {
      el.classList.add('matricula-countdown--compact');
    } else {
      el.classList.remove('matricula-countdown--compact');
    }

    var renderedPhase = el.getAttribute('data-cd-phase');

    if (renderedPhase !== state.phase) {
      var badgeClasses = state.copy.badgeClass
        ? 'cd-badge ' + state.copy.badgeClass
        : 'cd-badge';

      var bodyHtml = '';
      if (state.phase === 'closed') {
        bodyHtml =
          '<div class="cd-state-banner" role="status">' +
          '<strong>' +
          state.copy.bannerTitle +
          '</strong>' +
          '<p>' +
          state.copy.bannerText +
          '</p>' +
          '</div>';
      } else {
        bodyHtml =
          buildUnitsHtml() + (isCompact ? '' : buildProgressHtml(state));
      }

      el.innerHTML =
        '<div class="cd-header">' +
        '<span class="' +
        badgeClasses +
        '">' +
        state.copy.badge +
        '</span>' +
        '<h3 class="cd-title">' +
        state.copy.title +
        '</h3>' +
        '<p class="cd-subtitle">' +
        state.copy.subtitle +
        '</p>' +
        '</div>' +
        bodyHtml +
        buildMetaHtml() +
        buildActionsHtml(isCompact);

      el.setAttribute('data-cd-phase', state.phase);
    }

    if (state.phase !== 'closed') {
      var daysEl = el.querySelector('[data-cd-unit="days"]');
      var hoursEl = el.querySelector('[data-cd-unit="hours"]');
      var minutesEl = el.querySelector('[data-cd-unit="minutes"]');
      var secondsEl = el.querySelector('[data-cd-unit="seconds"]');

      if (daysEl) daysEl.textContent = state.remaining.formatted.days;
      if (hoursEl) hoursEl.textContent = state.remaining.formatted.hours;
      if (minutesEl) minutesEl.textContent = state.remaining.formatted.minutes;
      if (secondsEl) secondsEl.textContent = state.remaining.formatted.seconds;

      if (!isCompact) {
        var fillEl = el.querySelector('[data-cd-progress-fill]');
        var pctEl = el.querySelector('[data-cd-progress-pct]');
        var barEl = el.querySelector('.cd-progress-bar');
        var rounded = Math.round(state.progress);

        if (fillEl) fillEl.style.width = state.progress.toFixed(1) + '%';
        if (pctEl) pctEl.textContent = rounded + '% concluído';
        if (barEl) barEl.setAttribute('aria-valuenow', String(rounded));
      }
    }
  }

  function refreshAll(overrideNow) {
    if (typeof document === 'undefined') return computeState(overrideNow);

    var state = computeState(overrideNow);
    var containers = document.querySelectorAll('[data-matricula-countdown]');

    for (var i = 0; i < containers.length; i += 1) {
      renderContainer(containers[i], state);
    }

    return state;
  }

  var intervalId = null;

  function start() {
    initSimOffset();
    refreshAll();
    if (intervalId !== null) {
      clearInterval(intervalId);
    }
    intervalId = setInterval(function () {
      refreshAll();
    }, 1000);
  }

  if (typeof window !== 'undefined') {
    window.INFOJCCountdown = {
      computeState: computeState,
      refreshAll: refreshAll,
      DATES: DATES,
    };

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', start);
    } else {
      start();
    }
  }
})();
