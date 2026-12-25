(function () {
  'use strict';

  const VALID_THEMES = new Set(['natal', 'anonovo', 'padrao']);
  const THEME_COLORS = {
    natal: '#0f3b2e',
    anonovo: '#0b1020',
    padrao: '#17448E'
  };

  const THEME_LABELS = {
    natal: 'Natal (25–26/12)',
    anonovo: 'Ano Novo (31/12–02/01)',
    padrao: 'Padrão INFOJC'
  };

  const BANNERS = {
    natal: {
      ariaLabel: 'Mensagem de Natal INFOJC 2027.1',
      badge: 'NATAL INFOJC • 25–26/12',
      title: 'Feliz Natal, Calouros 2027.1!',
      text: 'A comissão e o curso de Informática desejam boas festas, muita paz e um 2027 incrível no IFRN João Câmara.'
    },
    anonovo: {
      ariaLabel: 'Mensagem de Ano Novo INFOJC 2027.1',
      badge: 'FELIZ 2027 • 31/12–02/01',
      title: 'Feliz Ano Novo, Calouros 2027.1!',
      text: '2027 chegou com a sua vaga confirmada no IFRN João Câmara. Prepare-se para a matrícula em 07/01!'
    }
  };

  const STORAGE_PREFIX = 'infojc_season_banner_dismissed_';
  const LIGHT_COUNT = 18;
  const MAX_SNOWFLAKES = 45;
  const FIREWORK_COLORS = ['#ffd23f', '#f8fafc', '#38bdf8'];

  let activeSeason = 'padrao';
  let previewOverride = null;
  let canvasController = null;

  function getFortalezaDateParts(date) {
    const target = date instanceof Date ? date : new Date();
    const formatter = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Fortaleza',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
    const parts = formatter.formatToParts(target);
    let year = 0;
    let month = 0;
    let day = 0;

    for (let i = 0; i < parts.length; i += 1) {
      const part = parts[i];
      if (part.type === 'year') year = Number(part.value);
      else if (part.type === 'month') month = Number(part.value);
      else if (part.type === 'day') day = Number(part.value);
    }

    return { year, month, day };
  }

  function resolveSeasonFromDate(date) {
    const { month, day } = getFortalezaDateParts(date);

    // Natal: 25/12 e 26/12 (inclusive)
    if (month === 12 && (day === 25 || day === 26)) {
      return 'natal';
    }

    // Ano Novo: 31/12 até 02/01 (inclusive)
    if ((month === 12 && day === 31) || (month === 1 && (day === 1 || day === 2))) {
      return 'anonovo';
    }

    return 'padrao';
  }

  function normalizeTheme(value) {
    if (typeof value !== 'string') return null;
    const normalized = value.trim().toLowerCase();
    return VALID_THEMES.has(normalized) ? normalized : null;
  }

  function readPreviewParam() {
    try {
      const params = new URLSearchParams(window.location.search);
      const raw = params.get('tema') || params.get('season');
      return normalizeTheme(raw);
    } catch (_) {
      return null;
    }
  }

  function getActiveSeason() {
    return activeSeason;
  }

  function applyThemeColor(season) {
    const color = THEME_COLORS[season] || THEME_COLORS.padrao;
    let meta = document.querySelector('meta[name="theme-color"]');
    if (!meta && document.head) {
      meta = document.createElement('meta');
      meta.setAttribute('name', 'theme-color');
      document.head.appendChild(meta);
    }
    if (meta) {
      meta.setAttribute('content', color);
    }
  }

  function applyDocumentSeason(season) {
    activeSeason = VALID_THEMES.has(season) ? season : 'padrao';
    if (document.documentElement) {
      document.documentElement.dataset.season = activeSeason;
    }
    applyThemeColor(activeSeason);
  }

  function isBannerDismissed(season) {
    try {
      return window.sessionStorage.getItem(STORAGE_PREFIX + season) === '1';
    } catch (_) {
      return false;
    }
  }

  function dismissBanner(season) {
    try {
      window.sessionStorage.setItem(STORAGE_PREFIX + season, '1');
    } catch (_) {
      // Ignore storage errors in restricted contexts
    }
  }

  function prefersReducedMotion() {
    return Boolean(
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  function stopCanvasEffects() {
    if (canvasController && typeof canvasController.destroy === 'function') {
      canvasController.destroy();
    }
    canvasController = null;

    const existing = document.getElementById('season-canvas');
    if (existing && existing.parentNode) {
      existing.parentNode.removeChild(existing);
    }
  }

  function removeInjectedUI() {
    const selectors = ['.season-lights', '.season-banner', '.season-preview-chip'];
    for (let i = 0; i < selectors.length; i += 1) {
      const nodes = document.querySelectorAll(selectors[i]);
      for (let j = 0; j < nodes.length; j += 1) {
        if (nodes[j].parentNode) {
          nodes[j].parentNode.removeChild(nodes[j]);
        }
      }
    }
    stopCanvasEffects();
  }

  function injectLights() {
    const lights = document.createElement('div');
    lights.className = 'season-lights';
    lights.setAttribute('aria-hidden', 'true');

    const fragment = document.createDocumentFragment();
    for (let i = 0; i < LIGHT_COUNT; i += 1) {
      const bulb = document.createElement('span');
      bulb.className = 'season-light-bulb';
      fragment.appendChild(bulb);
    }
    lights.appendChild(fragment);

    const topNav = document.querySelector('.top-nav');
    if (topNav && topNav.parentNode) {
      topNav.parentNode.insertBefore(lights, topNav.nextSibling);
    } else if (document.body) {
      document.body.insertBefore(lights, document.body.firstChild);
    }
  }

  function injectBanner(season) {
    const data = BANNERS[season];
    if (!data || isBannerDismissed(season)) return;

    const banner = document.createElement('div');
    banner.className = 'season-banner';
    banner.setAttribute('role', 'region');
    banner.setAttribute('aria-label', data.ariaLabel);

    const content = document.createElement('div');
    content.className = 'season-banner-content';

    const badge = document.createElement('span');
    badge.className = 'season-banner-badge';
    badge.textContent = data.badge;

    const title = document.createElement('strong');
    title.className = 'season-banner-title';
    title.textContent = data.title;

    const text = document.createElement('p');
    text.className = 'season-banner-text';
    text.textContent = data.text;

    content.appendChild(badge);
    content.appendChild(title);
    content.appendChild(text);

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'season-banner-close';
    closeBtn.setAttribute('aria-label', 'Fechar mensagem sazonal');
    closeBtn.textContent = '×';
    closeBtn.addEventListener('click', function () {
      dismissBanner(season);
      if (banner.parentNode) {
        banner.parentNode.removeChild(banner);
      }
    });

    banner.appendChild(content);
    banner.appendChild(closeBtn);

    const hubHome = document.getElementById('hub-home');
    const pageWrap = document.querySelector('main.page-wrap');
    if (hubHome) {
      hubHome.insertBefore(banner, hubHome.firstChild);
    } else if (pageWrap) {
      pageWrap.insertBefore(banner, pageWrap.firstChild);
    } else if (document.body) {
      document.body.insertBefore(banner, document.body.firstChild);
    }
  }

  function buildAutoModeUrl() {
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete('tema');
      url.searchParams.delete('season');
      return url.pathname + url.search + url.hash;
    } catch (_) {
      return window.location.pathname || '/';
    }
  }

  function injectPreviewChip(season) {
    if (!previewOverride || !document.body) return;

    const chip = document.createElement('div');
    chip.className = 'season-preview-chip';
    chip.setAttribute('role', 'status');
    chip.setAttribute('aria-live', 'polite');

    const label = document.createElement('span');
    label.textContent = 'Prévia ativa: ' + (THEME_LABELS[season] || season);

    const link = document.createElement('a');
    link.href = buildAutoModeUrl();
    link.textContent = 'Modo automático';
    link.addEventListener('click', function (event) {
      event.preventDefault();
      clearPreview();
    });

    chip.appendChild(label);
    chip.appendChild(link);
    document.body.appendChild(chip);
  }

  function createCanvasElement() {
    const canvas = document.createElement('canvas');
    canvas.id = 'season-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    if (document.body) {
      document.body.appendChild(canvas);
    }
    return canvas;
  }

  function startSnowEffect() {
    if (prefersReducedMotion()) return null;

    const canvas = createCanvasElement();
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
      return null;
    }

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = null;
    let paused = document.hidden;
    let destroyed = false;

    const flakes = [];

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function createFlake(randomY) {
      return {
        x: Math.random() * (width || window.innerWidth),
        y: randomY ? Math.random() * (height || window.innerHeight) : -10 - Math.random() * 40,
        r: 1.4 + Math.random() * 2.6,
        speedY: 0.45 + Math.random() * 0.9,
        drift: (Math.random() - 0.5) * 0.45,
        phase: Math.random() * Math.PI * 2,
        opacity: 0.35 + Math.random() * 0.45
      };
    }

    function initFlakes() {
      flakes.length = 0;
      const targetCount = Math.min(
        MAX_SNOWFLAKES,
        Math.max(18, Math.floor((window.innerWidth / 1280) * MAX_SNOWFLAKES))
      );
      for (let i = 0; i < targetCount; i += 1) {
        flakes.push(createFlake(true));
      }
    }

    function step() {
      if (destroyed || paused) return;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < flakes.length; i += 1) {
        const f = flakes[i];
        f.phase += 0.015;
        f.y += f.speedY;
        f.x += f.drift + Math.sin(f.phase) * 0.25;

        if (f.y > height + 8) {
          flakes[i] = createFlake(false);
          continue;
        }
        if (f.x > width + 8) f.x = -8;
        else if (f.x < -8) f.x = width + 8;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(248, 250, 252, ' + f.opacity.toFixed(2) + ')';
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(step);
    }

    function onVisibilityChange() {
      paused = document.hidden;
      if (paused && rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!paused && !destroyed && rafId === null) {
        rafId = window.requestAnimationFrame(step);
      }
    }

    resize();
    initFlakes();

    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);

    if (!paused) {
      rafId = window.requestAnimationFrame(step);
    }

    return {
      destroy: function () {
        destroyed = true;
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
        window.removeEventListener('resize', resize);
        document.removeEventListener('visibilitychange', onVisibilityChange);
      }
    };
  }

  function startFireworksEffect() {
    if (prefersReducedMotion()) return null;

    const canvas = createCanvasElement();
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
      return null;
    }

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = null;
    let spawnTimer = null;
    let paused = document.hidden;
    let destroyed = false;

    const particles = [];

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function spawnBurst() {
      if (destroyed || paused) return;

      const cx = width * (0.15 + Math.random() * 0.7);
      const cy = height * (0.12 + Math.random() * 0.36);
      const color = FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)];
      const count = 18 + Math.floor(Math.random() * 12);

      for (let i = 0; i < count; i += 1) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.18;
        const speed = 1.1 + Math.random() * 2.1;
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color: color,
          alpha: 0.9,
          decay: 0.012 + Math.random() * 0.01,
          size: 1.5 + Math.random() * 1.4
        });
      }

      if (rafId === null && !paused) {
        rafId = window.requestAnimationFrame(step);
      }
    }

    function scheduleNextBurst() {
      if (destroyed) return;
      const delay = 1900 + Math.random() * 1900;
      spawnTimer = window.setTimeout(function () {
        if (!destroyed && !paused) {
          spawnBurst();
        }
        scheduleNextBurst();
      }, delay);
    }

    function step() {
      if (destroyed || paused) {
        rafId = null;
        return;
      }

      ctx.clearRect(0, 0, width, height);

      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.025;
        p.vx *= 0.985;
        p.alpha -= p.decay;

        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }

        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
      }

      ctx.globalAlpha = 1;

      if (particles.length > 0) {
        rafId = window.requestAnimationFrame(step);
      } else {
        rafId = null;
      }
    }

    function onVisibilityChange() {
      paused = document.hidden;
      if (paused && rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!paused && !destroyed && particles.length > 0 && rafId === null) {
        rafId = window.requestAnimationFrame(step);
      }
    }

    resize();
    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);

    // Primeiro disparo sutil após carregar
    if (!paused) {
      window.setTimeout(function () {
        if (!destroyed && !paused) spawnBurst();
      }, 650);
    }
    scheduleNextBurst();

    return {
      destroy: function () {
        destroyed = true;
        if (spawnTimer !== null) {
          window.clearTimeout(spawnTimer);
          spawnTimer = null;
        }
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
        window.removeEventListener('resize', resize);
        document.removeEventListener('visibilitychange', onVisibilityChange);
      }
    };
  }

  function renderSeasonUI() {
    removeInjectedUI();

    if (activeSeason === 'natal') {
      injectLights();
      injectBanner('natal');
      canvasController = startSnowEffect();
    } else if (activeSeason === 'anonovo') {
      injectBanner('anonovo');
      canvasController = startFireworksEffect();
    }

    if (previewOverride) {
      injectPreviewChip(activeSeason);
    }
  }

  function setTheme(mode) {
    const normalized = normalizeTheme(mode);
    if (!normalized) return activeSeason;

    previewOverride = normalized;
    applyDocumentSeason(normalized);

    if (document.readyState === 'loading') {
      return activeSeason;
    }

    renderSeasonUI();
    return activeSeason;
  }

  function clearPreview() {
    previewOverride = null;
    try {
      const nextUrl = buildAutoModeUrl();
      if (window.history && typeof window.history.replaceState === 'function') {
        window.history.replaceState(null, '', nextUrl);
      }
    } catch (_) {
      // Ignore history API restrictions
    }

    const autoSeason = resolveSeasonFromDate(new Date());
    applyDocumentSeason(autoSeason);

    if (document.readyState !== 'loading') {
      renderSeasonUI();
    }

    return activeSeason;
  }

  // Inicialização imediata (antes do DOMContentLoaded) para evitar flash visual (FOUC)
  previewOverride = readPreviewParam();
  applyDocumentSeason(previewOverride || resolveSeasonFromDate(new Date()));

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderSeasonUI, { once: true });
  } else {
    renderSeasonUI();
  }

  // Reage caso o usuário altere prefers-reduced-motion em tempo real
  if (window.matchMedia) {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleMotionChange = function () {
      if (document.readyState !== 'loading') {
        renderSeasonUI();
      }
    };
    if (typeof motionQuery.addEventListener === 'function') {
      motionQuery.addEventListener('change', handleMotionChange);
    } else if (typeof motionQuery.addListener === 'function') {
      motionQuery.addListener(handleMotionChange);
    }
  }

  window.INFOJCSeasonal = {
    getActiveSeason: getActiveSeason,
    getFortalezaDateParts: getFortalezaDateParts,
    setTheme: setTheme,
    clearPreview: clearPreview
  };
})();
