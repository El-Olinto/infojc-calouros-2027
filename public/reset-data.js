/* Redefinição Seletiva de Dados Locais & Banco — INFOJC 2027.1 */
(function () {
  'use strict';

  var RESET_KEYWORDS = [
    'abacaxi', 'algoritmo', 'alvorada', 'amizade', 'ampulheta', 'ancora', 'antena', 'apostila',
    'arquivo', 'asterisco', 'atalho', 'atitude', 'aurora', 'aventura', 'backup', 'baliza',
    'bambolê', 'bancada', 'bandeira', 'bateria', 'binario', 'bissexto', 'bloco', 'boasvindas',
    'bussola', 'cadeado', 'caderno', 'cafeteria', 'calouro', 'caminho', 'campus', 'caneta',
    'capitulo', 'carimbo', 'cartaz', 'castelo', 'chaveiro', 'ciclo', 'circuito', 'codigo',
    'colmeia', 'comando', 'cometa', 'comissao', 'compasso', 'compile', 'conexao', 'conquista',
    'console', 'constante', 'contagem', 'coragem', 'corredor', 'cronicas', 'cracha', 'cristal',
    'curso', 'dados', 'debug', 'desafio', 'despertar', 'diario', 'diploma', 'diretorio',
    'disco', 'dominio', 'eclipse', 'edital', 'enigma', 'entrada', 'escudo', 'esfera',
    'espelho', 'estacao', 'estrela', 'estudo', 'etapa', 'evento', 'farol', 'faixa',
    'ficha', 'filtro', 'fluxo', 'foguete', 'fonte', 'formatura', 'forum', 'fronteira',
    'funcao', 'futuro', 'galaxia', 'garra', 'gatilho', 'geracao', 'globo', 'grade',
    'grafico', 'guia', 'harpa', 'horizonte', 'icone', 'ideia', 'ilha', 'indice',
    'infojc', 'inicio', 'janela', 'jornada', 'laboratorio', 'laguna', 'lanterna', 'legado',
    'leitura', 'lente', 'liberdade', 'limpeza', 'linha', 'linhagem', 'logica', 'lousa',
    'lua', 'matriz', 'memoria', 'mensagem', 'merito', 'missao', 'modulo', 'monitor'
  ];

  var SCOPE_META = [
    {
      id: 'cronicas',
      label: 'Crônicas do IFJC',
      desc: 'Progresso da saga e 8-bit, pistas, enigmas, ranking do Crônicas e acesso de preview.'
    },
    {
      id: 'termo',
      label: 'InfoTermo',
      desc: 'Tabuleiro do dia, nome salvo e suas pontuações no ranking do InfoTermo.'
    },
    {
      id: 'arcade',
      label: 'InfoArcade',
      desc: 'Nome salvo e seus recordes no ranking do InfoArcade.'
    },
    {
      id: 'site',
      label: 'Missões Semanais & Sessão do Site',
      desc: 'Progresso das missões semanais, ID do aparelho, preferências locais e cookie de preview.'
    }
  ];

  function collectDeviceContext() {
    var ls = window.localStorage;
    var playerName = '';
    var playerId = '';
    var deviceId = '';
    try {
      playerName = (
        ls.getItem('infojc_player_name') ||
        ls.getItem('infotermo_player_name') ||
        ls.getItem('infojc_arcade_player_name') ||
        ''
      ).trim();
      playerId = (ls.getItem('cronicas_player_id') || '').trim();
      deviceId = (ls.getItem('infojc_device_id') || '').trim();
    } catch (_) {}
    return { playerName: playerName, playerId: playerId, deviceId: deviceId };
  }

  function clearLocalForScopes(scopes) {
    var ls = window.localStorage;
    var has = function (s) { return scopes.indexOf(s) !== -1; };
    try {
      if (has('cronicas')) {
        ls.removeItem('infojc_story_progress_v1');
        ls.removeItem('cronicas_8bit_progress_v3');
        ls.removeItem('cronicas_player_id');
        ls.removeItem('infojc_story_preview');
        ls.removeItem('infojc_story_preview_exp');
        ls.removeItem('infojc_story_released_v1');
        ls.removeItem('infojc_story_music');
        ls.removeItem('infojc_story_sfx');
        ls.removeItem('infojc_story_volume');
      }
      if (has('termo')) {
        var termoKeys = [];
        for (var i = 0; i < ls.length; i++) {
          var k = ls.key(i);
          if (k && (k.indexOf('infotermo_') === 0 || k.indexOf('infojc_termo_') === 0)) {
            termoKeys.push(k);
          }
        }
        termoKeys.forEach(function (k) { ls.removeItem(k); });
      }
      if (has('arcade')) {
        var arcadeKeys = [];
        for (var j = 0; j < ls.length; j++) {
          var ak = ls.key(j);
          if (ak && (ak.indexOf('infojc_arcade_') === 0 || ak.indexOf('arcade_') === 0)) {
            arcadeKeys.push(ak);
          }
        }
        arcadeKeys.forEach(function (k) { ls.removeItem(k); });
      }
      if (has('termo') && has('arcade') && has('cronicas')) {
        ls.removeItem('infojc_player_name');
      }
      if (has('site')) {
        ls.removeItem('infojc_device_id');
        ls.removeItem('infojc_story_preview');
        ls.removeItem('infojc_story_preview_exp');
        ls.removeItem('infojc_story_released_v1');
        ls.removeItem('infojc_cookie_consent_v1');
        var missionKeys = [];
        for (var m = 0; m < ls.length; m++) {
          var mk = ls.key(m);
          if (mk && mk.indexOf('infojc_missions_') === 0) {
            missionKeys.push(mk);
          }
        }
        missionKeys.forEach(function (k) { ls.removeItem(k); });
        try { window.sessionStorage.clear(); } catch (_) {}
      }
    } catch (_) {}
  }

  function openResetModal() {
    var existing = document.getElementById('reset-data-modal');
    if (existing) existing.remove();

    var keyword = RESET_KEYWORDS[Math.floor(Math.random() * RESET_KEYWORDS.length)];

    var overlay = document.createElement('div');
    overlay.id = 'reset-data-modal';
    overlay.className = 'reset-modal-backdrop';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-labelledby', 'reset-modal-title');

    var checksHtml = SCOPE_META.map(function (item) {
      return (
        '<label class="reset-scope-item">' +
          '<input type="checkbox" class="reset-scope-check" value="' + item.id + '" checked />' +
          '<div>' +
            '<strong>' + item.label + '</strong>' +
            '<small>' + item.desc + '</small>' +
          '</div>' +
        '</label>'
      );
    }).join('');

    overlay.innerHTML =
      '<div class="reset-modal-card">' +
        '<div class="reset-modal-head">' +
          '<span class="pixel-tag tag-danger">ZONA DE PERIGO • DADOS DO USUÁRIO</span>' +
          '<button type="button" class="reset-modal-close" id="reset-modal-close" aria-label="Fechar">✕</button>' +
        '</div>' +
        '<h3 id="reset-modal-title">Você realmente quer confirmar o apagamento dos seus dados?</h3>' +
        '<p class="reset-modal-warn">' +
          'Atenção: se você apagar esses dados, eles também serão removidos permanentemente do <strong>banco de dados geral</strong> (ranking, progresso e registros vinculados a este aparelho). Escolha abaixo o que deseja reiniciar:' +
        '</p>' +
        '<div class="reset-scope-list">' + checksHtml + '</div>' +
        '<div class="reset-confirm-box">' +
          '<label for="reset-keyword-input">' +
            'Para confirmar (estilo GitHub), digite exatamente a palavra-chave sorteada: ' +
            '<code class="reset-keyword-pill" id="reset-keyword-display">' + keyword + '</code>' +
          '</label>' +
          '<input type="text" id="reset-keyword-input" autocomplete="off" spellcheck="false" placeholder="Digite: ' + keyword + '" />' +
        '</div>' +
        '<div id="reset-modal-status" class="reset-modal-status" aria-live="polite"></div>' +
        '<div class="reset-modal-actions">' +
          '<button type="button" class="btn btn-ghost" id="reset-cancel-btn">Cancelar</button>' +
          '<button type="button" class="btn reset-confirm-btn" id="reset-confirm-btn" disabled>Confirmar e apagar dados</button>' +
        '</div>' +
      '</div>';

    document.body.appendChild(overlay);

    var inputEl = document.getElementById('reset-keyword-input');
    var confirmBtn = document.getElementById('reset-confirm-btn');
    var cancelBtn = document.getElementById('reset-cancel-btn');
    var closeBtn = document.getElementById('reset-modal-close');
    var statusEl = document.getElementById('reset-modal-status');

    function getSelectedScopes() {
      var boxes = overlay.querySelectorAll('.reset-scope-check:checked');
      var out = [];
      boxes.forEach(function (b) { out.push(b.value); });
      return out;
    }

    function syncButtonState() {
      var scopes = getSelectedScopes();
      var typed = (inputEl.value || '').trim();
      confirmBtn.disabled = !(scopes.length > 0 && typed === keyword);
    }

    overlay.querySelectorAll('.reset-scope-check').forEach(function (cb) {
      cb.addEventListener('change', syncButtonState);
    });
    inputEl.addEventListener('input', syncButtonState);

    function closeModal() {
      overlay.remove();
    }
    cancelBtn.addEventListener('click', closeModal);
    closeBtn.addEventListener('click', closeModal);
    overlay.addEventListener('click', function (ev) {
      if (ev.target === overlay) closeModal();
    });

    confirmBtn.addEventListener('click', function () {
      var scopes = getSelectedScopes();
      if (!scopes.length || (inputEl.value || '').trim() !== keyword) return;
      confirmBtn.disabled = true;
      confirmBtn.textContent = 'Apagando...';
      statusEl.textContent = '';

      var ctx = collectDeviceContext();
      fetch('/api/session/clear', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scopes: scopes,
          player_id: ctx.playerId,
          device_id: ctx.deviceId,
          player_name: ctx.playerName
        })
      })
        .then(function (r) { return r.json().catch(function () { return { ok: true }; }); })
        .then(function () {
          clearLocalForScopes(scopes);
          statusEl.textContent = 'Dados apagados com sucesso! Recarregando...';
          statusEl.className = 'reset-modal-status is-ok';
          setTimeout(function () {
            window.location.href = '/';
          }, 700);
        })
        .catch(function () {
          clearLocalForScopes(scopes);
          statusEl.textContent = 'Dados locais apagados. Recarregando...';
          statusEl.className = 'reset-modal-status is-ok';
          setTimeout(function () {
            window.location.href = '/';
          }, 700);
        });
    });

    setTimeout(function () { inputEl.focus(); }, 60);
  }

  function init() {
    var btn = document.getElementById('footer-reset-data-btn');
    if (btn) {
      btn.addEventListener('click', openResetModal);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
