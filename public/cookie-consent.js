/* Banner de Consentimento de Cookies — INFOJC 2027.1 */
(function () {
  'use strict';

  var CONSENT_KEY = 'infojc_cookie_consent_v1';

  function readLocalConsent() {
    try {
      var raw = window.localStorage.getItem(CONSENT_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (_) {
      return null;
    }
  }

  function writeLocalConsent(prefs) {
    try {
      window.localStorage.setItem(CONSENT_KEY, JSON.stringify(prefs));
    } catch (_) {}
  }

  function applyPreferences(prefs) {
    window.INFOJCConsent = {
      essential: true,
      preferences: Boolean(prefs.preferences),
      games: Boolean(prefs.games),
    };
  }

  function saveConsent(prefs) {
    var payload = {
      essential: true,
      preferences: Boolean(prefs.preferences),
      games: Boolean(prefs.games),
      updatedAt: Date.now(),
    };
    writeLocalConsent(payload);
    applyPreferences(payload);
    fetch('/api/consent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        essential: true,
        preferences: payload.preferences,
        games: payload.games,
      }),
    }).catch(function () {});
  }

  function removeBanner() {
    var el = document.getElementById('cookie-consent-banner');
    if (el) el.remove();
  }

  function renderBanner(initialPrefs) {
    if (document.getElementById('cookie-consent-banner')) return;
    var prefs = initialPrefs || { preferences: true, games: true };

    var banner = document.createElement('aside');
    banner.id = 'cookie-consent-banner';
    banner.className = 'cookie-banner';
    banner.setAttribute('role', 'dialog');
    banner.setAttribute('aria-label', 'Preferências de cookies');

    banner.innerHTML =
      '<div class="cookie-banner-inner">' +
        '<div class="cookie-banner-copy">' +
          '<strong>🍪 Cookies &amp; Armazenamento Local</strong>' +
          '<p>Usamos armazenamento essencial para segurança e funcionamento do portal. Você pode escolher se deseja permitir cookies opcionais de preferências e progresso nos jogos.</p>' +
        '</div>' +
        '<div class="cookie-banner-config hidden" id="cookie-banner-config">' +
          '<label class="cookie-opt"><input type="checkbox" checked disabled /> <span><strong>Essenciais</strong> (segurança e sessão — sempre ativo)</span></label>' +
          '<label class="cookie-opt"><input type="checkbox" id="ck-pref" ' + (prefs.preferences ? 'checked' : '') + ' /> <span><strong>Preferências</strong> (áudio e ajustes visuais)</span></label>' +
          '<label class="cookie-opt"><input type="checkbox" id="ck-games" ' + (prefs.games ? 'checked' : '') + ' /> <span><strong>Jogos &amp; Ranking</strong> (progresso salvo e placares)</span></label>' +
        '</div>' +
        '<div class="cookie-banner-actions">' +
          '<button type="button" class="cookie-btn cookie-btn-ghost" id="ck-config-btn">Configurar</button>' +
          '<button type="button" class="cookie-btn cookie-btn-muted" id="ck-essential-btn">Apenas essenciais</button>' +
          '<button type="button" class="cookie-btn cookie-btn-gold" id="ck-accept-btn">Aceitar todos</button>' +
        '</div>' +
      '</div>';

    document.body.appendChild(banner);

    var configBox = document.getElementById('cookie-banner-config');
    var configBtn = document.getElementById('ck-config-btn');
    var essentialBtn = document.getElementById('ck-essential-btn');
    var acceptBtn = document.getElementById('ck-accept-btn');
    var prefCheck = document.getElementById('ck-pref');
    var gamesCheck = document.getElementById('ck-games');

    configBtn.addEventListener('click', function () {
      var isHidden = configBox.classList.toggle('hidden');
      configBtn.textContent = isHidden ? 'Configurar' : 'Salvar escolha';
      if (isHidden) {
        saveConsent({
          preferences: prefCheck ? prefCheck.checked : true,
          games: gamesCheck ? gamesCheck.checked : true,
        });
        removeBanner();
      }
    });

    essentialBtn.addEventListener('click', function () {
      saveConsent({ preferences: false, games: false });
      removeBanner();
    });

    acceptBtn.addEventListener('click', function () {
      saveConsent({ preferences: true, games: true });
      removeBanner();
    });
  }

  function init() {
    var footerBtn = document.getElementById('footer-cookies-btn');
    if (footerBtn) {
      footerBtn.addEventListener('click', function () {
        renderBanner(readLocalConsent() || { preferences: true, games: true });
      });
    }

    var local = readLocalConsent();
    if (local) {
      applyPreferences(local);
      return;
    }

    fetch('/api/consent', { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        if (data && data.decided) {
          writeLocalConsent(data);
          applyPreferences(data);
        } else {
          applyPreferences({ preferences: true, games: true });
          renderBanner({ preferences: true, games: true });
        }
      })
      .catch(function () {
        applyPreferences({ preferences: true, games: true });
        renderBanner({ preferences: true, games: true });
      });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
