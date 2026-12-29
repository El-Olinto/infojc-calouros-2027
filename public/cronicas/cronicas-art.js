/**
 * Crônicas do IFJC — Módulo de Arte 8-Bit & Renderização de Ambientes (Canvas 2D)
 * Expõe `window.CronicasArt` com sprites top-down (estilo Among Us 8-bit),
 * preview animado de personagem, Pythos (PNG + fallback procedural),
 * cenários ricos para as 7 salas, destaques interativos, marcador e partículas.
 *
 * Coordenadas lógicas assumem canvas 480x270 (16:9).
 */
(function (global) {
  'use strict';

  const DEFAULT_W = 480;
  const DEFAULT_H = 270;

  // Paleta base INFOJC 2027.1
  const PAL = {
    void: '#050810',
    navyDark: '#070b14',
    navy: '#0f172a',
    navyLight: '#1e293b',
    slateDark: '#334155',
    slate: '#475569',
    slateLight: '#64748b',
    cyan: '#38bdf8',
    cyanBright: '#7dd3fc',
    cyanSoft: '#bae6fd',
    cyanDeep: '#0284c7',
    emerald: '#10b981',
    emeraldBright: '#34d399',
    emeraldDeep: '#047857',
    amber: '#fbbf24',
    amberDeep: '#b45309',
    amberSoft: '#fde68a',
    rose: '#fb7185',
    violet: '#a78bfa',
    magenta: '#f472b6',
    white: '#f1f5f9',
    ink: '#08101e',
  };

  // Utilitários determinísticos (zero flicker / zero alocação pesada)
  function hash(n) {
    const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
    return s - Math.floor(s);
  }

  function ri(n) {
    return Math.round(n);
  }

  function isFemale(gender) {
    const g = String(gender || 'masculino').toLowerCase().trim();
    return g === 'f' || g === 'female' || g === 'feminino' || g === 'fem';
  }

  function pxRect(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(ri(x), ri(y), ri(w), ri(h));
  }

  function drawPixelEllipse(ctx, cx, cy, rx, ry, color) {
    ctx.fillStyle = color;
    const x0 = ri(cx);
    const y0 = ri(cy);
    const rxi = Math.max(1, ri(rx));
    const ryi = Math.max(1, ri(ry));
    for (let dy = -ryi; dy <= ryi; dy++) {
      const ratio = 1 - (dy * dy) / (ryi * ryi + 0.5);
      if (ratio <= 0) continue;
      const hw = ri(rxi * Math.sqrt(ratio));
      if (hw > 0) ctx.fillRect(x0 - hw, y0 + dy, hw * 2, 1);
    }
  }

  function drawPixelBorderRect(ctx, x, y, w, h, fill, border, topHighlight) {
    const ix = ri(x);
    const iy = ri(y);
    const iw = ri(w);
    const ih = ri(h);
    ctx.fillStyle = border;
    ctx.fillRect(ix, iy, iw, ih);
    ctx.fillStyle = fill;
    ctx.fillRect(ix + 1, iy + 1, iw - 2, ih - 2);
    if (topHighlight) {
      ctx.fillStyle = topHighlight;
      ctx.fillRect(ix + 1, iy + 1, iw - 2, 2);
    }
  }

  function drawPixelPill(ctx, cx, cy, text, bgColor, borderColor, textColor, arrowDown) {
    ctx.save();
    ctx.font = 'bold 7px monospace';
    const maxChars = 30;
    const label = text.length > maxChars ? text.slice(0, maxChars - 1) + '…' : text;
    const tw = Math.ceil(ctx.measureText(label).width);
    const pw = Math.max(24, tw + 10);
    const ph = 13;
    const x = Math.max(6, Math.min(DEFAULT_W - pw - 6, ri(cx - pw / 2)));
    const y = Math.max(6, ri(cy - ph));

    // Sombra dura 8-bit
    pxRect(ctx, x + 1, y + 1, pw, ph, 'rgba(3,6,12,0.75)');
    // Corpo pixelado com cantos cortados
    pxRect(ctx, x + 1, y, pw - 2, ph, borderColor);
    pxRect(ctx, x, y + 1, pw, ph - 2, borderColor);
    pxRect(ctx, x + 1, y + 1, pw - 2, ph - 2, bgColor);

    if (arrowDown) {
      const ax = Math.max(x + 4, Math.min(x + pw - 5, ri(cx)));
      pxRect(ctx, ax - 2, y + ph - 1, 5, 2, borderColor);
      pxRect(ctx, ax - 1, y + ph - 1, 3, 2, bgColor);
      pxRect(ctx, ax, y + ph + 1, 1, 1, borderColor);
    }

    ctx.fillStyle = textColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x + pw / 2, y + ph / 2 + 0.5);
    ctx.restore();
  }

  // ───────────────────────────────────────────────────────────────────────────
  // 1. SPRITES DOS PERSONAGENS (Masculino & Feminino — Calouro IFJC)
  // ───────────────────────────────────────────────────────────────────────────
  function drawPlayer(ctx, x, y, gender, facing, walkPhase, isMoving) {
    const fem = isFemale(gender);
    const dir = facing < 0 ? -1 : 1;
    const phase = walkPhase || 0;
    const moving = Boolean(isMoving);

    const bob = moving ? Math.round(Math.abs(Math.sin(phase)) * 2) : Math.round((Math.sin(phase * 0.5) + 1) * 0.35);
    const stepL = moving ? Math.round(Math.sin(phase) * 2.2) : 0;
    const stepR = moving ? -stepL : 0;

    ctx.save();
    ctx.translate(ri(x), ri(y));

    // Sombra elíptica no chão
    drawPixelEllipse(ctx, 0, 6, 8, 3, 'rgba(3, 7, 18, 0.52)');
    drawPixelEllipse(ctx, 0, 6, 5, 2, 'rgba(3, 7, 18, 0.32)');

    // Espelha horizontalmente se virado para esquerda
    ctx.scale(dir, 1);

    const yBase = -bob;

    // Paletas distintas por gênero, fiéis ao visual INFOJC 2027.1
    const shirtMain = fem ? '#0ea5e9' : '#38bdf8';
    const shirtShade = fem ? '#0369a1' : '#0284c7';
    const shirtHi = fem ? '#7dd3fc' : '#bae6fd';
    const pants = fem ? '#1e293b' : '#0f172a';
    const pantsHi = '#334155';
    const shoe = '#e2e8f0';
    const shoeSole = '#475569';
    const skin = '#f5c6a5';
    const skinShade = '#d99b75';
    const packMain = fem ? '#f59e0b' : '#10b981';
    const packDark = fem ? '#b45309' : '#047857';
    const packHi = fem ? '#fde68a' : '#6ee7b7';
    const hairMain = fem ? '#3b1f2b' : '#1f2937';
    const hairHi = fem ? '#6b3348' : '#475569';

    // ── Mochila (atrás do tronco) ──
    pxRect(ctx, -9, -11 + yBase, 5, 11, PAL.ink);
    pxRect(ctx, -8, -10 + yBase, 4, 9, packMain);
    pxRect(ctx, -8, -10 + yBase, 4, 2, packHi);
    pxRect(ctx, -8, -3 + yBase, 4, 2, packDark);
    // Bolso/chaveiro da mochila
    pxRect(ctx, -9, -6 + yBase, 2, 2, fem ? PAL.cyanBright : PAL.amber);

    // ── Pernas & Tênis animados ──
    // Perna traseira
    pxRect(ctx, -4, 0 + Math.min(0, stepL) * 0.4 + yBase, 4, 5 + (stepL > 0 ? 1 : 0), PAL.ink);
    pxRect(ctx, -3, 0 + Math.min(0, stepL) * 0.4 + yBase, 2, 3, pants);
    pxRect(ctx, -4, 3 + stepL * 0.5 + yBase, 4, 2, shoe);
    pxRect(ctx, -4, 4 + stepL * 0.5 + yBase, 4, 1, shoeSole);

    // Perna dianteira
    pxRect(ctx, 1, 0 + Math.min(0, stepR) * 0.4 + yBase, 4, 5 + (stepR > 0 ? 1 : 0), PAL.ink);
    pxRect(ctx, 2, 0 + Math.min(0, stepR) * 0.4 + yBase, 2, 3, pantsHi);
    pxRect(ctx, 1, 3 + stepR * 0.5 + yBase, 5, 2, shoe);
    pxRect(ctx, 1, 4 + stepR * 0.5 + yBase, 5, 1, shoeSole);

    // ── Cabelo traseiro (feminino: rabo de cavalo / mechas) ──
    if (fem) {
      const sway = moving ? Math.round(Math.sin(phase) * 1.1) : 0;
      pxRect(ctx, -8, -17 + yBase + sway, 4, 6, PAL.ink);
      pxRect(ctx, -7, -16 + yBase + sway, 3, 4, hairMain);
      // Presilha ciano
      pxRect(ctx, -6, -16 + yBase, 2, 2, PAL.emeraldBright);
    }

    // ── Tronco / Camisa IFJC ──
    pxRect(ctx, -6, -10 + yBase, 12, 11, PAL.ink);
    pxRect(ctx, -5, -9 + yBase, 10, 9, shirtMain);
    // Sombra lateral esquerda & brilho ombro
    pxRect(ctx, -5, -9 + yBase, 2, 9, shirtShade);
    pxRect(ctx, -3, -9 + yBase, 7, 2, shirtHi);
    // Gola / detalhe escolar IFJC
    pxRect(ctx, -1, -9 + yBase, 4, 1, PAL.white);
    // Crachá / badge IFJC (verde esmeralda + ponto branco)
    pxRect(ctx, 2, -6 + yBase, 3, 3, PAL.emerald);
    pxRect(ctx, 3, -5 + yBase, 1, 1, PAL.white);
    // Detalhe inferior da camiseta (barra)
    pxRect(ctx, -5, -1 + yBase, 10, 1, shirtShade);
    // Alça diagonal/vertical da mochila no ombro
    pxRect(ctx, -4, -9 + yBase, 2, 7, packDark);

    // ── Braço dianteiro com leve balanço ──
    const armSwing = moving ? -Math.round(Math.sin(phase) * 1.2) : 0;
    pxRect(ctx, -1, -7 + yBase + armSwing, 3, 5, shirtShade);
    pxRect(ctx, -1, -3 + yBase + armSwing, 3, 2, skin);

    // ── Cabeça (proporção charmosa Among Us / chibi) ──
    pxRect(ctx, -6, -20 + yBase, 12, 11, PAL.ink);
    pxRect(ctx, -5, -19 + yBase, 10, 9, skin);
    pxRect(ctx, -5, -12 + yBase, 10, 2, skinShade);

    // Bochecha suave
    pxRect(ctx, 3, -13 + yBase, 2, 1, fem ? 'rgba(251,113,133,0.55)' : 'rgba(244,114,182,0.28)');

    // Olhos expressivos (2 pixels verticais + brilho)
    pxRect(ctx, 0, -16 + yBase, 2, 3, PAL.ink);
    pxRect(ctx, 3, -16 + yBase, 2, 3, PAL.ink);
    pxRect(ctx, 0, -16 + yBase, 1, 1, PAL.white);
    pxRect(ctx, 3, -16 + yBase, 1, 1, PAL.white);

    // Cabelo / Topo da cabeça
    if (fem) {
      pxRect(ctx, -6, -22 + yBase, 12, 5, PAL.ink);
      pxRect(ctx, -5, -21 + yBase, 10, 3, hairMain);
      pxRect(ctx, -4, -21 + yBase, 6, 1, hairHi);
      // Franja lateral estilosa
      pxRect(ctx, -5, -18 + yBase, 3, 4, hairMain);
      pxRect(ctx, 4, -18 + yBase, 2, 3, hairMain);
      pxRect(ctx, -2, -18 + yBase, 4, 1, hairMain);
      // Faixa/presilha luminosa
      pxRect(ctx, 2, -19 + yBase, 2, 1, PAL.cyanBright);
    } else {
      pxRect(ctx, -6, -22 + yBase, 12, 5, PAL.ink);
      pxRect(ctx, -5, -21 + yBase, 10, 3, hairMain);
      pxRect(ctx, -3, -21 + yBase, 5, 1, hairHi);
      // Topete leve frontal (pixel charme)
      pxRect(ctx, 2, -23 + yBase, 3, 2, hairMain);
      pxRect(ctx, 3, -23 + yBase, 1, 1, hairHi);
      // Costeleta / franja curta
      pxRect(ctx, -5, -18 + yBase, 2, 3, hairMain);
      pxRect(ctx, 1, -18 + yBase, 4, 1, hairMain);
    }

    ctx.restore();
  }

  // ───────────────────────────────────────────────────────────────────────────
  // 2. PREVIEW ANIMADO DO PERSONAGEM (Overlay de Seleção)
  // ───────────────────────────────────────────────────────────────────────────
  function drawCharPreview(canvas, gender, time) {
    if (!canvas || typeof canvas.getContext !== 'function') return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width || 96;
    const h = canvas.height || 96;
    const t = time || 0;
    const fem = isFemale(gender);

    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, w, h);

    // Fundo sutil de palco pixelado
    const cx = Math.floor(w / 2);
    const cy = Math.floor(h * 0.72);

    const glow = ctx.createRadialGradient(cx, cy - h * 0.18, 4, cx, cy - h * 0.18, w * 0.48);
    if (fem) {
      glow.addColorStop(0, 'rgba(251, 191, 36, 0.24)');
      glow.addColorStop(0.6, 'rgba(56, 189, 248, 0.12)');
      glow.addColorStop(1, 'rgba(7, 11, 20, 0)');
    } else {
      glow.addColorStop(0, 'rgba(56, 189, 248, 0.26)');
      glow.addColorStop(0.6, 'rgba(16, 185, 129, 0.12)');
      glow.addColorStop(1, 'rgba(7, 11, 20, 0)');
    }
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    // Plataforma circular pixelada
    drawPixelEllipse(ctx, cx, cy + 8, w * 0.28, h * 0.08, fem ? 'rgba(251,191,36,0.22)' : 'rgba(16,185,129,0.24)');
    drawPixelEllipse(ctx, cx, cy + 8, w * 0.21, h * 0.055, 'rgba(15,23,42,0.75)');

    // Anel pulsante sutil
    const pulse = (Math.sin(t * 3.2) + 1) * 0.5;
    ctx.strokeStyle = fem ? `rgba(251,191,36,${0.25 + pulse * 0.3})` : `rgba(56,189,248,${0.25 + pulse * 0.3})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 8, w * (0.23 + pulse * 0.04), h * (0.06 + pulse * 0.012), 0, 0, Math.PI * 2);
    ctx.stroke();

    // Zoom proporcional nítido
    const scale = Math.max(2, Math.floor(Math.min(w, h) / 34));
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    // Alterna direção suavemente ou caminha no lugar
    const facing = Math.sin(t * 0.9) > -0.65 ? 1 : -1;
    drawPlayer(ctx, 0, 0, gender, facing, t * 5.2, true);
    ctx.restore();

    // Partículas/brilhos flutuantes ao redor
    for (let i = 0; i < 4; i++) {
      const a = t * 1.4 + i * (Math.PI / 2);
      const sx = ri(cx + Math.cos(a) * w * 0.32);
      const sy = ri(cy - h * 0.22 + Math.sin(a * 1.7) * h * 0.14);
      const c = i % 2 === 0 ? PAL.cyanBright : (fem ? PAL.amber : PAL.emeraldBright);
      pxRect(ctx, sx, sy, 2, 2, c);
    }
  }

  // ───────────────────────────────────────────────────────────────────────────
  // 3. PYTHOS (PNG transparente + aura + sombra + balão + fallback procedural)
  // ───────────────────────────────────────────────────────────────────────────
  function drawPythosFallback(ctx, cx, cy, time) {
    const t = time || 0;
    const wiggle = Math.round(Math.sin(t * 5) * 1.2);

    // Corpo enrolado em S (esmeralda com contorno escuro)
    pxRect(ctx, cx - 10, cy + 2, 20, 6, PAL.ink);
    pxRect(ctx, cx - 9, cy + 3, 18, 4, PAL.emeraldDeep);
    pxRect(ctx, cx - 8, cy + 3, 16, 2, PAL.emerald);

    pxRect(ctx, cx - 8 + wiggle, cy - 3, 15, 6, PAL.ink);
    pxRect(ctx, cx - 7 + wiggle, cy - 2, 13, 4, PAL.emerald);
    pxRect(ctx, cx - 6 + wiggle, cy - 2, 10, 1, PAL.emeraldBright);

    // Pescoço & Cabeça
    pxRect(ctx, cx - 4, cy - 11, 10, 9, PAL.ink);
    pxRect(ctx, cx - 3, cy - 10, 8, 7, PAL.emerald);
    pxRect(ctx, cx - 2, cy - 10, 6, 2, PAL.emeraldBright);

    // Crista / marcação ciano de guardião digital
    pxRect(ctx, cx - 1, cy - 12, 4, 2, PAL.cyanBright);

    // Olhos âmbar brilhantes
    pxRect(ctx, cx + 1, cy - 8, 2, 2, PAL.amber);
    pxRect(ctx, cx + 2, cy - 8, 1, 1, PAL.white);

    // Língua bifurcada animada
    if (Math.sin(t * 6) > 0.3) {
      pxRect(ctx, cx + 6, cy - 6, 3, 1, PAL.rose);
      pxRect(ctx, cx + 9, cy - 7, 1, 1, PAL.rose);
      pxRect(ctx, cx + 9, cy - 5, 1, 1, PAL.rose);
    }
  }

  function drawPythos(ctx, pythosImg, imgLoaded, x, y, time, hintText) {
    const t = time || 0;
    const bob = Math.sin(t * 3.6) * 3;
    const pulse = (Math.sin(t * 2.8) + 1) * 0.5;
    const cx = ri(x);
    const cy = ri(y);

    ctx.save();

    // Sombra no chão (diminui levemente quando Pythos sobe no bob)
    const shadowScale = 1 - (bob + 3) * 0.03;
    drawPixelEllipse(ctx, cx, cy + 16, 13 * shadowScale, 4 * shadowScale, 'rgba(3, 8, 18, 0.5)');

    // Aura ciano/esmeralda suave
    const aura = ctx.createRadialGradient(cx, cy + bob, 2, cx, cy + bob, 24 + pulse * 4);
    aura.addColorStop(0, `rgba(52, 211, 153, ${0.28 + pulse * 0.1})`);
    aura.addColorStop(0.55, `rgba(56, 189, 248, ${0.14 + pulse * 0.06})`);
    aura.addColorStop(1, 'rgba(16, 185, 129, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(cx, cy + bob, 26 + pulse * 4, 0, Math.PI * 2);
    ctx.fill();

    // Partículas de energia ao redor de Pythos
    for (let i = 0; i < 3; i++) {
      const a = t * 1.9 + i * 2.09;
      const sx = ri(cx + Math.cos(a) * 16);
      const sy = ri(cy + bob + Math.sin(a * 1.4) * 10);
      pxRect(ctx, sx, sy, 2, 2, i === 0 ? PAL.amber : (i === 1 ? PAL.cyanBright : PAL.emeraldBright));
    }

    // Sprite PNG ou fallback procedural
    const spriteSize = 36;
    if (imgLoaded && pythosImg && pythosImg.complete && pythosImg.naturalWidth > 0) {
      ctx.drawImage(
        pythosImg,
        ri(cx - spriteSize / 2),
        ri(cy - spriteSize / 2 + bob - 2),
        spriteSize,
        spriteSize
      );
    } else {
      drawPythosFallback(ctx, cx, cy + bob, t);
    }

    // Balão de fala compacto flutuante quando há dica
    if (hintText && String(hintText).trim().length > 0) {
      const pillBob = Math.sin(t * 4.2) * 1.2;
      drawPixelPill(
        ctx,
        cx,
        cy - 22 + bob + pillBob,
        String(hintText).trim(),
        'rgba(10, 20, 38, 0.94)',
        PAL.emeraldBright,
        PAL.white,
        true
      );
    }

    ctx.restore();
  }

  // ───────────────────────────────────────────────────────────────────────────
  // 4. AMBIENTES & PISOS DAS 7 SALAS (2.5D top-down rico)
  // ───────────────────────────────────────────────────────────────────────────
  function drawWallFrame(ctx, w, colors, time) {
    const wallTop = w.y - 26;
    const wallH = 26;

    // Estrutura externa da sala (bevel 2.5D estilo Among Us)
    pxRect(ctx, w.x - 10, wallTop - 4, w.w + 20, w.h + wallH + 14, PAL.ink);
    pxRect(ctx, w.x - 8, wallTop - 2, w.w + 16, w.h + wallH + 10, colors.outer || PAL.navyDark);

    // Parede superior (face frontal)
    pxRect(ctx, w.x - 8, wallTop, w.w + 16, wallH, colors.wall);
    // Bevel/teto superior mais claro
    pxRect(ctx, w.x - 8, wallTop - 2, w.w + 16, 6, colors.top);
    // Linha de luz/acabamento no topo
    pxRect(ctx, w.x - 6, wallTop, w.w + 12, 1, colors.trim);
    // Rodapé com sombra projetada no piso
    pxRect(ctx, w.x, w.y - 4, w.w, 4, colors.baseboard);
    pxRect(ctx, w.x, w.y, w.w, 6, 'rgba(0, 0, 0, 0.28)');

    // Paredes laterais (esquerda / direita) com bevel
    pxRect(ctx, w.x - 8, wallTop, 8, w.h + wallH + 8, colors.side);
    pxRect(ctx, w.x + w.w, wallTop, 8, w.h + wallH + 8, colors.side);
    pxRect(ctx, w.x - 2, wallTop + 6, 2, w.h + wallH, colors.sideInner);
    pxRect(ctx, w.x + w.w, wallTop + 6, 2, w.h + wallH, colors.sideInner);

    // Parede inferior baixa (sensação de profundidade)
    pxRect(ctx, w.x - 8, w.y + w.h, w.w + 16, 8, colors.side);
    pxRect(ctx, w.x - 6, w.y + w.h, w.w + 12, 2, colors.trim);

    // Faixa LED sutil na parede (opcional)
    if (colors.led) {
      const pulse = 0.55 + Math.sin((time || 0) * 2.5) * 0.2;
      ctx.save();
      ctx.globalAlpha = pulse;
      pxRect(ctx, w.x + 8, w.y - 7, w.w - 16, 2, colors.led);
      ctx.restore();
    }
  }

  function drawTiledFloor(ctx, w, baseA, baseB, grout, tileSize, accentFn) {
    pxRect(ctx, w.x, w.y, w.w, w.h, baseA);
    const ts = tileSize || 16;
    for (let tx = w.x; tx < w.x + w.w; tx += ts) {
      for (let ty = w.y; ty < w.y + w.h; ty += ts) {
        const iw = Math.min(ts, w.x + w.w - tx);
        const ih = Math.min(ts, w.y + w.h - ty);
        const col = Math.floor((tx - w.x) / ts);
        const row = Math.floor((ty - w.y) / ts);
        const isAlt = (col + row) % 2 === 0;
        pxRect(ctx, tx, ty, iw, ih, isAlt ? baseB : baseA);

        // Linhas finas de rejunte pixelado
        pxRect(ctx, tx, ty, iw, 1, grout);
        pxRect(ctx, tx, ty, 1, ih, grout);

        // Micro textura determinística
        const h = hash(col * 31 + row * 17);
        if (h > 0.78) {
          pxRect(ctx, tx + 3, ty + 4, 2, 1, 'rgba(255,255,255,0.04)');
        } else if (h < 0.14) {
          pxRect(ctx, tx + iw - 5, ty + ih - 4, 2, 1, 'rgba(0,0,0,0.16)');
        }
        if (accentFn) accentFn(ctx, tx, ty, iw, ih, col, row);
      }
    }
  }

  function drawTreePixel(ctx, cx, cy, time) {
    const sway = Math.sin((time || 0) * 1.8 + cx * 0.1) * 0.8;
    drawPixelEllipse(ctx, cx, cy + 12, 12, 4, 'rgba(0,0,0,0.35)');
    pxRect(ctx, cx - 3, cy + 2, 6, 10, '#451a03');
    pxRect(ctx, cx - 2, cy + 2, 2, 9, '#78350f');
    drawPixelEllipse(ctx, cx + sway, cy - 3, 12, 9, '#065f46');
    drawPixelEllipse(ctx, cx + sway - 2, cy - 5, 9, 6, '#047857');
    drawPixelEllipse(ctx, cx + sway - 3, cy - 7, 5, 3, '#10b981');
  }

  function drawBenchPixel(ctx, x, y, w, h) {
    pxRect(ctx, x + 2, y + 4, w, h, 'rgba(0,0,0,0.35)');
    pxRect(ctx, x, y, w, h, '#3f2e21');
    pxRect(ctx, x + 1, y + 1, w - 2, 6, '#78350f');
    pxRect(ctx, x + 1, y + 8, w - 2, 6, '#92400e');
    pxRect(ctx, x + 2, y + 2, w - 4, 2, '#b45309');
    pxRect(ctx, x + 1, y + h - 5, w - 2, 4, '#334155');
  }

  // Helper reutilizável: Totem / Terminal CRT Verde (100% visível sem hover)
  function drawGreenTerminal(ctx, x, y, w, h, time, options) {
    const t = time || 0;
    const opts = options || {};
    const pulse = (Math.sin(t * 3.4) + 1) * 0.5;
    const ix = ri(x);
    const iy = ri(y);
    const iw = Math.max(18, ri(w));
    const ih = Math.max(20, ri(h));
    const isLocked = Boolean(opts.locked);
    const screenDark = isLocked ? '#3b0a12' : '#063d2d';
    const screenMain = isLocked ? '#be123c' : PAL.emerald;
    const screenHi = isLocked ? PAL.rose : PAL.emeraldBright;
    const glowRgb = isLocked ? '251,113,133' : '16,185,129';

    // Glow radial emanando da tela CRT
    const gcx = ix + iw / 2;
    const gcy = iy + ih * 0.42;
    const glow = ctx.createRadialGradient(gcx, gcy, 2, gcx, gcy + 14, iw * 1.45);
    glow.addColorStop(0, `rgba(${glowRgb},${0.26 + pulse * 0.14})`);
    glow.addColorStop(0.5, `rgba(${glowRgb},${0.1 + pulse * 0.06})`);
    glow.addColorStop(1, `rgba(${glowRgb},0)`);
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(gcx, gcy + 8, iw * 1.45, 0, Math.PI * 2);
    ctx.fill();

    // Sombra no piso
    pxRect(ctx, ix + 1, iy + ih - 1, iw, 4, 'rgba(0,0,0,0.45)');

    // Corpo / gabinete metálico 2.5D
    drawPixelBorderRect(ctx, ix, iy, iw, ih, '#1e293b', PAL.ink, '#475569');
    // Faixa lateral escura
    pxRect(ctx, ix + 1, iy + ih - 6, iw - 2, 5, '#0f172a');

    // Moldura CRT
    const sx = ix + 3;
    const sy = iy + 3;
    const sw = iw - 6;
    const sh = Math.max(9, ih - 13);
    pxRect(ctx, sx - 1, sy - 1, sw + 2, sh + 2, '#09101a');
    pxRect(ctx, sx, sy, sw, sh, screenDark);

    // Linhas de código/sinal no monitor
    const lineA = isLocked ? '#fda4af' : '#6ee7b7';
    pxRect(ctx, sx + 2, sy + 2, Math.max(4, sw - 7), 1, screenHi);
    pxRect(ctx, sx + 2, sy + 4, Math.max(3, sw - 10), 1, screenMain);
    if (sh >= 10) {
      pxRect(ctx, sx + 2, sy + 6, Math.max(4, sw - 6), 1, lineA);
    }

    // Cursor piscando
    if (Math.floor(t * 4) % 2 === 0) {
      pxRect(ctx, sx + sw - 4, sy + sh - 3, 2, 2, PAL.white);
    }

    // Barra scanline animada descendo pela tela
    const scanY = sy + ri(((t * 14) % Math.max(2, sh - 1)));
    ctx.save();
    ctx.globalAlpha = 0.45;
    pxRect(ctx, sx, scanY, sw, 1, PAL.white);
    ctx.restore();

    // Brilho sutil do vidro
    pxRect(ctx, sx + 1, sy + 1, 2, 1, 'rgba(255,255,255,0.4)');

    // LEDs de status (piscante)
    const ledOn = Math.floor(t * 3.2) % 2 === 0;
    pxRect(ctx, ix + 3, iy + sh + 5, 2, 2, isLocked ? PAL.rose : (ledOn ? PAL.emeraldBright : '#065f46'));
    pxRect(ctx, ix + 6, iy + sh + 5, 2, 2, ledOn ? PAL.amber : '#78350f');

    // Prateleira / teclado inclinado
    const ky = iy + ih - 5;
    pxRect(ctx, ix + 2, ky, iw - 4, 4, '#334155');
    pxRect(ctx, ix + 3, ky, iw - 6, 1, '#64748b');
    for (let kx = ix + 4; kx < ix + iw - 5; kx += 3) {
      pxRect(ctx, kx, ky + 1, 2, 1, '#cbd5e1');
      pxRect(ctx, kx, ky + 2, 2, 1, '#94a3b8');
    }
  }

  // Helper: banco de armários metálicos IFJC na parede
  function drawLockerBank(ctx, x, y, count, lockerW, lockerH) {
    const lw = lockerW || 12;
    const lh = lockerH || 21;
    for (let i = 0; i < count; i++) {
      const lx = ri(x + i * (lw + 1));
      const ly = ri(y);
      const body = i % 2 === 0 ? '#1e3a5f' : '#23436b';
      drawPixelBorderRect(ctx, lx, ly, lw, lh, body, PAL.ink, '#38bdf8');
      pxRect(ctx, lx + 2, ly + 4, lw - 4, 1, '#0b1424');
      pxRect(ctx, lx + 2, ly + 6, lw - 4, 1, '#0b1424');
      pxRect(ctx, lx + 2, ly + lh - 5, lw - 4, 1, '#0b1424');
      // Puxador / detalhe âmbar
      pxRect(ctx, lx + lw - 3, ly + 10, 1, 3, PAL.amber);
      // Sombra de contato no piso
      pxRect(ctx, lx, ly + lh, lw, 2, 'rgba(0,0,0,0.28)');
    }
  }

  // Helper: placa pixelada fixa de nome da porta
  function getDoorSignText(obj) {
    const id = String((obj && obj.id) || '').toLowerCase();
    const lbl = String((obj && obj.label) || '').toLowerCase();
    if (id.includes('lab') || lbl.includes('lab')) return 'LAB 01';
    if (id.includes('server') || lbl.includes('servidor')) return 'SERVIDORES';
    if (id.includes('gallery') || lbl.includes('galeria')) return 'GALERIA';
    if (id.includes('vault') || lbl.includes('abóbada') || lbl.includes('abobada')) return 'ABÓBADA';
    if (id.includes('rooftop') || lbl.includes('terraço') || lbl.includes('terraco')) return 'TERRAÇO';
    if (id.includes('campus') || lbl.includes('pátio') || lbl.includes('patio')) return 'PÁTIO';
    if (id.includes('corridor') || lbl.includes('corredor')) return 'CORREDOR';
    return String((obj && obj.label) || 'PORTA').toUpperCase().slice(0, 10);
  }

  function drawDoorNameplate(ctx, cx, bottomY, text, isLocked) {
    ctx.save();
    ctx.font = 'bold 5.5px monospace';
    const label = String(text || 'PORTA').toUpperCase();
    const tw = Math.ceil(ctx.measureText(label).width);
    const pw = Math.max(24, tw + 8);
    const ph = 9;
    const x = Math.max(4, Math.min(DEFAULT_W - pw - 4, ri(cx - pw / 2)));
    const y = Math.max(3, ri(bottomY - ph));
    const border = isLocked ? '#fb7185' : '#34d399';
    const bg = '#07101f';

    pxRect(ctx, x + 1, y + 1, pw, ph, 'rgba(0,0,0,0.65)');
    pxRect(ctx, x, y, pw, ph, border);
    pxRect(ctx, x + 1, y + 1, pw - 2, ph - 2, bg);
    pxRect(ctx, x + 1, y + 1, pw - 2, 1, isLocked ? 'rgba(251,113,133,0.35)' : 'rgba(52,211,153,0.35)');

    ctx.fillStyle = isLocked ? '#fecdd3' : '#d1fae5';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x + pw / 2, y + ph / 2 + 0.4);
    ctx.restore();
  }

  function drawPadlockIcon(ctx, cx, cy) {
    const ix = ri(cx);
    const iy = ri(cy);
    // Arco metálico
    pxRect(ctx, ix - 2, iy - 5, 5, 1, '#e2e8f0');
    pxRect(ctx, ix - 2, iy - 4, 1, 3, '#cbd5e1');
    pxRect(ctx, ix + 2, iy - 4, 1, 3, '#cbd5e1');
    // Corpo do cadeado
    pxRect(ctx, ix - 4, iy - 2, 9, 7, PAL.ink);
    pxRect(ctx, ix - 3, iy - 1, 7, 5, PAL.rose);
    pxRect(ctx, ix - 3, iy - 1, 7, 1, '#fecdd3');
    // Fechadura
    pxRect(ctx, ix, iy + 1, 1, 2, PAL.ink);
  }

  // Helper: porta física estilo campus/Among Us com placa, LED e luz de piso
  function drawPhysicalDoor(ctx, obj, time) {
    const t = time || 0;
    const x = ri(obj.x);
    const y = ri(obj.y);
    const w = ri(obj.w || 36);
    const h = ri(obj.h || 20);
    const isLocked = Boolean(obj.locked);
    const pulse = (Math.sin(t * 3.6) + 1) * 0.5;
    const ledColor = isLocked ? PAL.rose : PAL.emeraldBright;
    const signText = getDoorSignText(obj);
    const isVertical = h > w;
    const isWest = isVertical && x < 120;
    const isEast = isVertical && x >= 120;
    const isSouth = !isVertical && y > 180;

    ctx.save();

    if (isVertical) {
      // Faixa de luz quente no piso (porta destrancada)
      if (!isLocked) {
        const fx = isWest ? x + w : x - 20;
        const grad = ctx.createLinearGradient(
          isWest ? fx : fx + 20, y,
          isWest ? fx + 20 : fx, y
        );
        grad.addColorStop(0, `rgba(251, 191, 36, ${0.24 + pulse * 0.1})`);
        grad.addColorStop(0.55, `rgba(52, 211, 153, ${0.12 + pulse * 0.05})`);
        grad.addColorStop(1, 'rgba(52, 211, 153, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(fx, y + 2, 20, h - 4);
      }

      // Batente físico lateral
      drawPixelBorderRect(ctx, x, y - 2, w, h + 4, '#24324a', PAL.ink, '#64748b');
      // Folha dupla metálica
      pxRect(ctx, x + 2, y + 2, w - 4, h - 4, isLocked ? '#331c24' : '#1b3540');
      pxRect(ctx, x + 2, y + ri(h / 2) - 1, w - 4, 2, PAL.ink);
      // Visor / janela estreita
      const winX = isWest ? x + w - 6 : x + 3;
      pxRect(ctx, winX, y + 5, 3, h - 10, isLocked ? '#7f1d1d' : '#34d399');
      // LED de status
      const ledX = isWest ? x + w - 5 : x + 2;
      pxRect(ctx, ledX, y + 1, 3, 2, ledColor);

      if (isLocked) {
        drawPadlockIcon(ctx, x + w / 2, y + h / 2 + 1);
      } else {
        // Maçaneta dourada / trava aberta
        pxRect(ctx, isWest ? x + w - 6 : x + 4, y + ri(h / 2) - 3, 2, 2, PAL.amber);
      }

      // Placa de nome acima da porta
      drawDoorNameplate(ctx, isWest ? x + w / 2 + 10 : x + w / 2 - 10, y - 4, signText, isLocked);
    } else if (isSouth) {
      // Porta no limite sul (escada / passagem para baixo)
      if (!isLocked) {
        const grad = ctx.createLinearGradient(x, y, x, y - 22);
        grad.addColorStop(0, `rgba(251, 191, 36, ${0.28 + pulse * 0.1})`);
        grad.addColorStop(0.6, `rgba(52, 211, 153, ${0.12 + pulse * 0.05})`);
        grad.addColorStop(1, 'rgba(52, 211, 153, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(x + 2, y - 22, w - 4, 22);
      }

      // Soleira metálica + porta dupla
      drawPixelBorderRect(ctx, x - 2, y, w + 4, h + 2, '#24324a', PAL.ink, '#64748b');
      pxRect(ctx, x + 2, y + 2, w - 4, h - 3, isLocked ? '#331c24' : '#1b3842');
      pxRect(ctx, x + ri(w / 2) - 1, y + 2, 2, h - 3, PAL.ink);
      // Soleira / faixa luminosa inferior
      pxRect(ctx, x + 3, y + 2, w - 6, 2, isLocked ? PAL.rose : PAL.amberSoft);
      // LED duplo no topo
      pxRect(ctx, x + 4, y + 5, 3, 2, ledColor);
      pxRect(ctx, x + w - 7, y + 5, 3, 2, ledColor);
      if (isLocked) {
        drawPadlockIcon(ctx, x + w / 2, y + h / 2 + 1);
      } else {
        // Setinha de descida discreta
        pxRect(ctx, x + w / 2 - 2, y + h - 7, 5, 1, PAL.emeraldBright);
        pxRect(ctx, x + w / 2 - 1, y + h - 6, 3, 1, PAL.emeraldBright);
        pxRect(ctx, x + w / 2, y + h - 5, 1, 1, PAL.white);
      }

      drawDoorNameplate(ctx, x + w / 2, y - 2, signText, isLocked);
    } else {
      // Porta física na parede norte (estilo Among Us — embutida na parede)
      const doorTop = y - 16;
      const doorH = h + 16;

      // Faixa de luz quente escorrendo no piso quando destrancada
      if (!isLocked) {
        const grad = ctx.createLinearGradient(x, y + h - 10, x, y + h + 24);
        grad.addColorStop(0, `rgba(251, 191, 36, ${0.32 + pulse * 0.1})`);
        grad.addColorStop(0.45, `rgba(52, 211, 153, ${0.14 + pulse * 0.06})`);
        grad.addColorStop(1, 'rgba(52, 211, 153, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(x + 1, y + h - 12, w - 2, 34);
        // Filete quente sob a soleira
        pxRect(ctx, x + 3, y + h - 11, w - 6, 2, PAL.amberSoft);
      }

      // Moldura / batente externo de aço
      drawPixelBorderRect(ctx, x - 2, doorTop, w + 4, doorH - 9, '#2b3954', PAL.ink, '#64748b');

      // Duas folhas da porta
      const innerW = w - 4;
      const halfW = ri(innerW / 2);
      const leafFill = isLocked ? '#331c24' : '#1b3847';
      const leafHi = isLocked ? '#4c2633' : '#265063';
      pxRect(ctx, x + 2, doorTop + 3, halfW - 1, doorH - 14, leafFill);
      pxRect(ctx, x + 2 + halfW + 1, doorTop + 3, innerW - halfW - 1, doorH - 14, leafFill);
      pxRect(ctx, x + 2, doorTop + 3, halfW - 1, 2, leafHi);
      pxRect(ctx, x + 2 + halfW + 1, doorTop + 3, innerW - halfW - 1, 2, leafHi);
      // Fenda central
      pxRect(ctx, x + 2 + halfW - 1, doorTop + 3, 2, doorH - 14, PAL.ink);

      // Visores estreitos nas folhas
      const winCol = isLocked ? '#7f1d1d' : '#34d399';
      pxRect(ctx, x + 5, doorTop + 7, Math.max(4, halfW - 7), 6, PAL.ink);
      pxRect(ctx, x + 6, doorTop + 8, Math.max(2, halfW - 9), 4, winCol);
      pxRect(ctx, x + 4 + halfW + 1, doorTop + 7, Math.max(4, innerW - halfW - 7), 6, PAL.ink);
      pxRect(ctx, x + 5 + halfW + 1, doorTop + 8, Math.max(2, innerW - halfW - 9), 4, winCol);

      // Maçanetas / painel lateral
      pxRect(ctx, x + halfW - 1, doorTop + 15, 1, 3, PAL.amber);
      pxRect(ctx, x + halfW + 4, doorTop + 15, 1, 3, PAL.amber);

      // LED indicador de status no batente superior
      const ledAlpha = isLocked ? (0.75 + pulse * 0.25) : 1;
      ctx.globalAlpha = ledAlpha;
      pxRect(ctx, x + w - 6, doorTop + 1, 4, 2, ledColor);
      pxRect(ctx, x + 2, doorTop + 1, 4, 2, ledColor);
      ctx.globalAlpha = 1;

      // Cadeado vermelho visível quando trancada
      if (isLocked) {
        drawPadlockIcon(ctx, x + w / 2, doorTop + 15);
      }

      // Soleira metálica
      pxRect(ctx, x - 1, y + h - 13, w + 2, 3, '#475569');

      // Placa de nome pixelada acima do batente
      drawDoorNameplate(ctx, x + w / 2, doorTop - 1, signText, isLocked);
    }

    ctx.restore();
  }

  function drawRoomCampus(ctx, room, W, H, time) {
    const w = room.walkable;
    // Céu chuvoso noturno de fundo
    const sky = ctx.createLinearGradient(0, 0, 0, w.y);
    sky.addColorStop(0, '#040914');
    sky.addColorStop(1, '#0e1b33');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, w.y);

    // Silhueta distante do campus / nuvens
    pxRect(ctx, 20, 26, 66, 30, '#0b1426');
    pxRect(ctx, 390, 22, 70, 34, '#0b1426');
    pxRect(ctx, 130, 34, 220, 24, '#0c172b');
    // Janelas distantes acesas
    for (let i = 0; i < 6; i++) {
      pxRect(ctx, 150 + i * 32, 40, 8, 6, i % 2 === 0 ? 'rgba(56,189,248,0.28)' : 'rgba(251,191,36,0.22)');
    }

    drawWallFrame(ctx, w, {
      wall: '#1d324d',
      top: '#2b476b',
      trim: '#38bdf8',
      baseboard: '#102033',
      side: '#172940',
      sideInner: '#243c5c',
      led: 'rgba(56,189,248,0.35)',
    }, time);

    // Placa do Campus na parede norte
    drawPixelBorderRect(ctx, 186, w.y - 22, 108, 14, '#0f172a', '#38bdf8', '#1e3a5f');
    ctx.fillStyle = '#bae6fd';
    ctx.font = 'bold 7px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('IFRN • CAMPUS JC', 240, w.y - 12);
    ctx.textAlign = 'left';

    // Piso externo de concreto úmido / calçada
    drawTiledFloor(ctx, w, '#122033', '#162840', 'rgba(8,16,30,0.45)', 16);

    // Caminho central iluminado rumo à entrada
    pxRect(ctx, w.x + 12, 140, w.w - 24, 34, '#1b314d');
    pxRect(ctx, w.x + 12, 140, w.w - 24, 2, 'rgba(56,189,248,0.22)');
    pxRect(ctx, w.x + 12, 172, w.w - 24, 2, 'rgba(56,189,248,0.18)');

    // Canteiros decorativos de borda (longe dos obstáculos Y-sorted)
    pxRect(ctx, w.x + 8, w.y + 6, 56, 16, '#0f2926');
    pxRect(ctx, w.x + 8, w.y + 6, 56, 2, '#047857');
    pxRect(ctx, w.x + 8, w.y + w.h - 20, 62, 14, '#0f2926');
    pxRect(ctx, w.x + 8, w.y + w.h - 20, 62, 2, '#047857');

    // Poças d'água reflexivas (clima chuvoso)
    const ripple = (time * 16) % 10;
    drawPixelEllipse(ctx, 175, 198, 24, 8, 'rgba(56,189,248,0.12)');
    drawPixelEllipse(ctx, 175, 198, 10 + ripple, 3 + ripple * 0.28, 'rgba(186,230,253,0.12)');
    drawPixelEllipse(ctx, 310, 194, 18, 6, 'rgba(56,189,248,0.10)');

    // Postes com halos quentes de luz
    const lamps = [{ x: 156, y: 82 }, { x: 382, y: 82 }];
    lamps.forEach((l) => {
      pxRect(ctx, l.x - 1, l.y - 12, 3, 14, '#334155');
      pxRect(ctx, l.x - 3, l.y - 14, 7, 4, PAL.amberSoft);
      const lg = ctx.createRadialGradient(l.x, l.y - 10, 2, l.x, l.y + 8, 44);
      lg.addColorStop(0, 'rgba(251, 191, 36, 0.22)');
      lg.addColorStop(1, 'rgba(251, 191, 36, 0)');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(l.x, l.y + 8, 44, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function drawRoomCorridor(ctx, room, W, H, time) {
    const w = room.walkable;
    const t = time || 0;
    drawWallFrame(ctx, w, {
      wall: '#243054',
      top: '#32416e',
      trim: '#38bdf8',
      baseboard: '#131a30',
      side: '#1c2440',
      sideInner: '#2e3a63',
      led: 'rgba(56,189,248,0.45)',
    }, t);

    // Piso quadriculado polido de corredor escolar
    drawTiledFloor(ctx, w, '#141b30', '#1b2440', 'rgba(7,11,20,0.55)', 16);

    // Arquitetura da parede norte (alternando claramente sem depender de hover):
    // [Armários 52-98] — [Porta LAB 01 112-148] — [Totem Verde 164-196] — [Armários 210-252] — [Porta SERVIDORES 268-304] — [Porta GALERIA 332-368] — [Café 392-422]
    pxRect(ctx, 48, w.y - 22, 54, 22, 'rgba(15,23,42,0.45)');
    pxRect(ctx, 108, w.y - 20, 44, 20, 'rgba(52,211,153,0.08)');
    pxRect(ctx, 160, w.y - 22, 40, 22, 'rgba(16,185,129,0.1)');
    pxRect(ctx, 206, w.y - 22, 50, 22, 'rgba(15,23,42,0.45)');
    pxRect(ctx, 264, w.y - 20, 44, 20, 'rgba(56,189,248,0.08)');
    pxRect(ctx, 329, w.y - 20, 42, 20, 'rgba(192,132,252,0.08)');
    pxRect(ctx, 390, w.y - 22, 34, 22, '#18223d');

    // Molduras decorativas sutis nas extremidades
    drawLockerBank(ctx, 36, w.y - 22, 1, 10, 20);
    drawLockerBank(ctx, 429, w.y - 22, 1, 12, 20);

    // Faixa-guia central conectando Pátio → Terraço
    pxRect(ctx, w.x + 2, 148, w.w - 4, 10, '#16294a');
    for (let dx = w.x + 10; dx < w.x + w.w - 14; dx += 18) {
      pxRect(ctx, dx, 152, 8, 2, 'rgba(56,189,248,0.35)');
    }

    // Faixas verticais discretas apontando para as portas norte e sul
    [130, 286, 350].forEach((px) => {
      pxRect(ctx, px - 12, w.y + 4, 24, 52, 'rgba(56,189,248,0.06)');
    });
    pxRect(ctx, 338, 174, 24, 38, 'rgba(251,113,133,0.05)');

    // Reflexos de luz fria no piso
    [95, 240, 385].forEach((lx) => {
      const g = ctx.createRadialGradient(lx, 120, 4, lx, 120, 58);
      g.addColorStop(0, 'rgba(56,189,248,0.11)');
      g.addColorStop(1, 'rgba(56,189,248,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(lx, 120, 58, 0, Math.PI * 2);
      ctx.fill();
    });

    // Rótulo sutil "CORREDOR" embutido no tapete central
    ctx.save();
    ctx.fillStyle = 'rgba(125,211,252,0.18)';
    ctx.font = 'bold 6px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('BLOCO PRINCIPAL • INFOJC', 240, 178);
    ctx.restore();
  }

  function drawRoomLab01(ctx, room, W, H, time) {
    const w = room.walkable;
    drawWallFrame(ctx, w, {
      wall: '#1a394d',
      top: '#244e69',
      trim: '#10b981',
      baseboard: '#0d2230',
      side: '#152e3f',
      sideInner: '#214861',
      led: 'rgba(16,185,129,0.5)',
    }, time);

    // Quadro branco / esquema binário na parede norte
    drawPixelBorderRect(ctx, 140, w.y - 22, 70, 15, '#0b1e2b', '#38bdf8', '#14384f');
    pxRect(ctx, 146, w.y - 17, 16, 2, PAL.cyanBright);
    pxRect(ctx, 146, w.y - 13, 32, 2, PAL.emeraldBright);
    pxRect(ctx, 184, w.y - 17, 18, 2, PAL.amber);

    drawPixelBorderRect(ctx, 272, w.y - 22, 70, 15, '#0b1e2b', '#10b981', '#14384f');
    for (let i = 0; i < 4; i++) {
      const lit = Math.floor((time || 0) * 2 + i) % 2 === 0;
      pxRect(ctx, 282 + i * 14, w.y - 16, 6, 4, lit ? PAL.emeraldBright : '#1e3a4f');
    }

    // Piso antiestático técnico
    drawTiledFloor(ctx, w, '#0d1c27', '#122636', 'rgba(4,12,20,0.6)', 16, (c, tx, ty, iw, ih, col, row) => {
      if ((col + row) % 4 === 0) {
        pxRect(c, tx + 7, ty + 7, 2, 2, 'rgba(56,189,248,0.12)');
      }
    });

    // Cabos no piso conectando terminais às bancadas
    pxRect(ctx, 108, 104, 3, 24, '#0284c7');
    pxRect(ctx, 238, 104, 3, 48, '#b45309');
    pxRect(ctx, 368, 104, 3, 24, '#047857');

    // Aura sutil de laboratório
    const g = ctx.createRadialGradient(240, 118, 12, 240, 130, 175);
    g.addColorStop(0, 'rgba(16,185,129,0.08)');
    g.addColorStop(1, 'rgba(16,185,129,0)');
    ctx.fillStyle = g;
    ctx.fillRect(w.x, w.y, w.w, w.h);
  }

  function drawRoomServer(ctx, room, W, H, time) {
    const w = room.walkable;
    const t = time || 0;
    drawWallFrame(ctx, w, {
      wall: '#1e2245',
      top: '#2c3163',
      trim: '#38bdf8',
      baseboard: '#0f1229',
      side: '#171936',
      sideInner: '#282c59',
      led: 'rgba(56,189,248,0.55)',
    }, t);

    // Piso elevado de datacenter (grelha metálica fria)
    drawTiledFloor(ctx, w, '#0e1021', '#14172e', 'rgba(56,189,248,0.08)', 16);

    // Dutos de fibra óptica no chão conectando os 4 corredores de racks
    pxRect(ctx, 150, 102, 4, 104, 'rgba(56,189,248,0.22)');
    pxRect(ctx, 238, 102, 4, 104, 'rgba(16,185,129,0.22)');
    pxRect(ctx, 326, 102, 4, 104, 'rgba(167,139,250,0.22)');
    pxRect(ctx, 110, 186, 260, 4, 'rgba(56,189,248,0.16)');

    // Barra de resfriamento luminosa no centro superior
    pxRect(ctx, 212, w.y - 20, 56, 12, '#090d1f');
    for (let i = 0; i < 6; i++) {
      const on = (Math.floor(t * 4) + i) % 6 < 3;
      pxRect(ctx, 216 + i * 8, w.y - 16, 5, 4, on ? PAL.cyan : '#1e293b');
    }
  }

  function drawRoomGallery(ctx, room, W, H, time) {
    const w = room.walkable;
    const t = time || 0;
    drawWallFrame(ctx, w, {
      wall: '#2a1f47',
      top: '#3e2d69',
      trim: '#f472b6',
      baseboard: '#171029',
      side: '#211838',
      sideInner: '#36275c',
      led: 'rgba(244,114,182,0.45)',
    }, t);

    // Piso escuro reflexivo
    drawTiledFloor(ctx, w, '#120d21', '#1a1330', 'rgba(167,139,250,0.1)', 16);

    // Grade óptica 3×3 no chão (conectando nós luminosos)
    const gx0 = 148;
    const gy0 = 108;
    const stepX = 92;
    const stepY = 40;
    const pulse = 0.55 + Math.sin(t * 3) * 0.25;

    ctx.save();
    ctx.lineWidth = 2;
    // Linhas horizontais e verticais sutis
    ctx.strokeStyle = `rgba(167, 139, 250, ${0.22 * pulse})`;
    for (let r = 0; r < 3; r++) {
      ctx.beginPath();
      ctx.moveTo(gx0, gy0 + r * stepY);
      ctx.lineTo(gx0 + stepX * 2, gy0 + r * stepY);
      ctx.stroke();
    }
    for (let c = 0; c < 3; c++) {
      ctx.beginPath();
      ctx.moveTo(gx0 + c * stepX, gy0);
      ctx.lineTo(gx0 + c * stepX, gy0 + stepY * 2);
      ctx.stroke();
    }

    // Feixe diagonal principal brilhante (dica visual da Matriz 3×3!)
    ctx.strokeStyle = `rgba(56, 189, 248, ${0.42 + pulse * 0.28})`;
    ctx.beginPath();
    ctx.moveTo(gx0, gy0);
    ctx.lineTo(gx0 + stepX * 2, gy0 + stepY * 2);
    ctx.stroke();

    // Nós 3×3
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const nx = gx0 + c * stepX;
        const ny = gy0 + r * stepY;
        const onDiag = r === c;
        drawPixelEllipse(ctx, nx, ny, 7, 4, onDiag ? 'rgba(56,189,248,0.28)' : 'rgba(244,114,182,0.18)');
        pxRect(ctx, nx - 2, ny - 2, 4, 4, onDiag ? PAL.cyanBright : PAL.magenta);
      }
    }
    ctx.restore();
  }

  function drawRoomVault(ctx, room, W, H, time) {
    const w = room.walkable;
    const t = time || 0;
    drawWallFrame(ctx, w, {
      wall: '#361a32',
      top: '#4f2649',
      trim: '#fb7185',
      baseboard: '#1c0c1a',
      side: '#291326',
      sideInner: '#452040',
      led: 'rgba(251,113,133,0.45)',
    }, t);

    // Piso escuro cerimonial
    drawTiledFloor(ctx, w, '#140b14', '#1f111f', 'rgba(251,113,133,0.08)', 16);

    // Anéis concêntricos da Abóbada Zero no centro
    const cx = 240;
    const cy = 140;
    const pulse = (Math.sin(t * 2.6) + 1) * 0.5;

    ctx.save();
    const vg = ctx.createRadialGradient(cx, cy, 8, cx, cy, 96);
    vg.addColorStop(0, `rgba(251,113,133,${0.25 + pulse * 0.1})`);
    vg.addColorStop(0.5, 'rgba(180,83,9,0.12)');
    vg.addColorStop(1, 'rgba(20,11,20,0)');
    ctx.fillStyle = vg;
    ctx.beginPath();
    ctx.arc(cx, cy, 96, 0, Math.PI * 2);
    ctx.fill();

    // Círculos gravados no piso
    ctx.strokeStyle = 'rgba(251, 113, 133, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 74, 42, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(251, 191, 36, 0.38)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 52 + pulse * 3, 29 + pulse * 1.5, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Símbolo/monólito circular de fundo atrás do núcleo ESPELHO
    drawPixelEllipse(ctx, cx, cy - 8, 28, 16, '#2e1429');
    drawPixelEllipse(ctx, cx, cy - 8, 22, 12, '#0f0a14');
    // Linhas rúnicas/digitais convergentes
    for (let i = 0; i < 8; i++) {
      const a = i * (Math.PI / 4) + t * 0.35;
      const rx = ri(cx + Math.cos(a) * 62);
      const ry = ri(cy + Math.sin(a) * 34);
      pxRect(ctx, rx - 1, ry - 1, 3, 3, i % 2 === 0 ? PAL.rose : PAL.amber);
    }
    ctx.restore();
  }

  function drawRoomRooftop(ctx, room, W, H, time) {
    const w = room.walkable;
    const t = time || 0;

    // Céu noturno estrelado de João Câmara
    const sky = ctx.createLinearGradient(0, 0, 0, w.y + 8);
    sky.addColorStop(0, '#040712');
    sky.addColorStop(0.55, '#0b1630');
    sky.addColorStop(1, '#1a2444');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, w.y + 8);

    // Glow dourado sutil no horizonte "2030"
    const hg = ctx.createRadialGradient(392, 64, 6, 392, 64, 96);
    hg.addColorStop(0, 'rgba(251, 191, 36, 0.28)');
    hg.addColorStop(0.5, 'rgba(56, 189, 248, 0.12)');
    hg.addColorStop(1, 'rgba(11, 22, 48, 0)');
    ctx.fillStyle = hg;
    ctx.fillRect(260, 0, 220, w.y + 8);

    // Estrelas cintilantes
    for (let i = 0; i < 42; i++) {
      const sx = ri(hash(i * 11.3) * (W - 10) + 5);
      const sy = ri(hash(i * 23.7) * (w.y - 24) + 4);
      const tw = Math.sin(t * (1.8 + hash(i) * 2.2) + i) > -0.2;
      if (tw) {
        const size = i % 9 === 0 ? 2 : 1;
        pxRect(ctx, sx, sy, size, size, i % 7 === 0 ? PAL.cyanSoft : (i % 11 === 0 ? PAL.amberSoft : PAL.white));
      }
    }

    // Projeção holográfica sutil "2030" no horizonte
    ctx.save();
    const glowAlpha = 0.24 + Math.sin(t * 1.6) * 0.08;
    ctx.fillStyle = `rgba(251, 191, 36, ${glowAlpha})`;
    ctx.font = 'bold 14px monospace';
    ctx.fillText('2030', 372, 44);
    ctx.fillStyle = `rgba(56, 189, 248, ${glowAlpha * 0.8})`;
    ctx.font = 'bold 7px monospace';
    ctx.fillText('JOÃO CÂMARA', 360, 54);
    ctx.restore();

    // Horizonte distante da cidade (luzinhas de João Câmara)
    for (let b = 0; b < 24; b++) {
      const bx = b * 21;
      const bh = 10 + ri(hash(b * 5.1) * 18);
      pxRect(ctx, bx, w.y - bh, 19, bh, '#0b1224');
      if (hash(b * 9.3) > 0.35) {
        pxRect(ctx, bx + 4, w.y - bh + 4, 2, 2, 'rgba(251,191,36,0.55)');
        pxRect(ctx, bx + 11, w.y - bh + 6, 2, 2, 'rgba(56,189,248,0.45)');
      }
    }

    // Guarda-corpo / mureta do terraço
    pxRect(ctx, w.x - 10, w.y - 12, w.w + 20, w.h + 22, PAL.ink);
    pxRect(ctx, w.x - 8, w.y - 10, w.w + 16, 10, '#1e2f4f');
    pxRect(ctx, w.x - 8, w.y - 10, w.w + 16, 2, '#38bdf8');
    pxRect(ctx, w.x - 8, w.y + w.h, w.w + 16, 8, '#172540');
    pxRect(ctx, w.x - 6, w.y + w.h, w.w + 12, 2, '#475569');

    // Grades de proteção ao norte
    for (let gx = w.x + 10; gx < w.x + w.w - 10; gx += 20) {
      pxRect(ctx, gx, w.y - 16, 2, 8, '#334155');
    }
    pxRect(ctx, w.x, w.y - 16, w.w, 2, '#475569');

    // Piso do terraço
    drawTiledFloor(ctx, w, '#0c1528', '#111e38', 'rgba(56,189,248,0.09)', 16);

    // Tapete/faixa observatória até o Mirante 2030
    pxRect(ctx, 328, 118, 86, 54, 'rgba(251,191,36,0.07)');
    pxRect(ctx, 328, 118, 86, 1, 'rgba(251,191,36,0.28)');
    pxRect(ctx, 328, 171, 86, 1, 'rgba(251,191,36,0.28)');
  }

  function drawRoomBackground(ctx, room, W, H, time) {
    const rw = W || DEFAULT_W;
    const rh = H || DEFAULT_H;
    const t = time || 0;

    // Fundo espacial/void global
    pxRect(ctx, 0, 0, rw, rh, PAL.void);

    if (!room) return;
    switch (room.id) {
      case 'campus':
        drawRoomCampus(ctx, room, rw, rh, t);
        break;
      case 'corridor':
        drawRoomCorridor(ctx, room, rw, rh, t);
        break;
      case 'lab01':
        drawRoomLab01(ctx, room, rw, rh, t);
        break;
      case 'server':
        drawRoomServer(ctx, room, rw, rh, t);
        break;
      case 'gallery':
        drawRoomGallery(ctx, room, rw, rh, t);
        break;
      case 'vault':
        drawRoomVault(ctx, room, rw, rh, t);
        break;
      case 'rooftop':
        drawRoomRooftop(ctx, room, rw, rh, t);
        break;
      default:
        if (room.walkable) {
          drawWallFrame(ctx, room.walkable, {
            wall: room.wallColor || '#253957',
            top: '#334155',
            trim: PAL.cyan,
            baseboard: PAL.navy,
            side: '#1e293b',
            sideInner: '#334155',
          }, t);
          drawTiledFloor(ctx, room.walkable, room.floorColor || '#132033', room.tileColor || '#182942', 'rgba(0,0,0,0.35)', 16);
        }
        break;
    }
  }

  // ───────────────────────────────────────────────────────────────────────────
  // 4B. OBSTÁCULOS 2.5D (Para Y-Sorting dinâmico em cronicas8bit.js)
  // ───────────────────────────────────────────────────────────────────────────
  function drawObstacle(ctx, roomId, obs, time) {
    if (!obs) return;
    const t = time || 0;
    const x = ri(obs.x);
    const y = ri(obs.y);
    const w = ri(obs.w || 28);
    const h = ri(obs.h || 20);
    const kind = String(obs.kind || obs.type || '').toLowerCase();
    const label = String(obs.label || '').toLowerCase();

    ctx.save();

    if (kind === 'planter') {
      // Canteiro elevado de pedra com arbustos e árvore subindo acima da base
      pxRect(ctx, x + 2, y + 3, w, h, 'rgba(0,0,0,0.4)');
      drawPixelBorderRect(ctx, x, y, w, h, '#14532d', '#334155', '#64748b');
      pxRect(ctx, x + 3, y + 3, w - 6, h - 6, '#3f2e21');
      // Arbustos
      drawPixelEllipse(ctx, x + 14, y + 16, 10, 6, '#065f46');
      drawPixelEllipse(ctx, x + w - 14, y + h - 12, 10, 6, '#047857');
      drawPixelEllipse(ctx, x + w - 16, y + h - 14, 5, 3, '#10b981');
      // Árvore central para efeito atrás/frente no Y-sort
      drawTreePixel(ctx, x + w / 2, y + 4, t);
    } else if (kind === 'fountain') {
      // Chafariz monumental do Pátio
      const cx = x + w / 2;
      const cy = y + h / 2;
      pxRect(ctx, x + 2, y + 4, w, h, 'rgba(0,0,0,0.42)');
      drawPixelBorderRect(ctx, x, y, w, h, '#334155', PAL.ink, '#94a3b8');
      drawPixelBorderRect(ctx, x + 4, y + 4, w - 8, h - 8, '#0c4a6e', '#1e293b', '#38bdf8');
      const rPulse = ((t * 14) % 10);
      drawPixelEllipse(ctx, cx, cy, 12 + rPulse, 5 + rPulse * 0.35, 'rgba(125,211,252,0.28)');
      // Bico central & jato animado
      drawPixelBorderRect(ctx, cx - 7, cy - 10, 14, 14, '#475569', PAL.ink, '#cbd5e1');
      const jet = Math.round(Math.sin(t * 9) * 2);
      pxRect(ctx, cx - 2, cy - 15 - Math.abs(jet), 4, 6 + Math.abs(jet), PAL.cyanSoft);
      pxRect(ctx, cx - 5, cy - 12 + jet, 2, 2, PAL.cyanBright);
      pxRect(ctx, cx + 4, cy - 13 - jet, 2, 2, PAL.cyanBright);
    } else if (kind === 'bench') {
      // Banco 2.5D de pátio/corredor
      drawBenchPixel(ctx, x, y, w, h);
    } else if (kind === 'pillar') {
      // Pilar polido do Corredor (altura visual extra para o jogador passar atrás)
      const topY = y - 18;
      const fullH = h + 18;
      pxRect(ctx, x + 3, y + 5, w, h, 'rgba(0,0,0,0.46)');
      drawPixelBorderRect(ctx, x, topY, w, fullH, '#334155', PAL.ink, '#94a3b8');
      // Sombra lateral & face frontal
      pxRect(ctx, x + 2, topY + 2, 5, fullH - 4, '#475569');
      pxRect(ctx, x + 2, y + h - 8, w - 4, 6, '#1e293b');
      // Faixa luminosa ciano
      pxRect(ctx, x + 3, topY + 12, w - 6, 3, PAL.cyan);
      pxRect(ctx, x + 3, topY + 13, w - 6, 1, PAL.white);
      // Placa institucional no pilar
      pxRect(ctx, x + 6, topY + 20, w - 12, 10, '#0f172a');
      pxRect(ctx, x + 8, topY + 23, w - 16, 2, PAL.emeraldBright);
      pxRect(ctx, x + 10, topY + 26, w - 20, 1, PAL.cyanSoft);
    } else if (kind === 'desk') {
      // Bancada de laboratório com monitores erguidos acima da base
      pxRect(ctx, x + 2, y + 4, w, h, 'rgba(0,0,0,0.42)');
      // Corpo frontal / gaveteiros
      drawPixelBorderRect(ctx, x, y, w, h, '#1e293b', PAL.ink, '#475569');
      pxRect(ctx, x + 2, y + h - 7, w - 4, 5, '#0f172a');
      // Monitores sobre a bancada
      const count = w >= 72 ? 3 : 2;
      const step = Math.floor((w - 10) / count);
      for (let i = 0; i < count; i++) {
        const mx = x + 6 + i * step;
        const my = y - 6;
        // Base e haste
        pxRect(ctx, mx + 6, y + 4, 4, 3, '#64748b');
        // Moldura
        drawPixelBorderRect(ctx, mx, my, 16, 11, '#091521', PAL.ink, '#334155');
        const col = i === 0 ? PAL.cyan : (i === 1 ? PAL.emeraldBright : PAL.amber);
        pxRect(ctx, mx + 2, my + 2, 12, 7, '#062030');
        pxRect(ctx, mx + 3, my + 3, 9, 2, col);
        pxRect(ctx, mx + 3, my + 6, 6, 1, PAL.white);
        // Teclado na bancada
        pxRect(ctx, mx + 1, y + 9, 14, 3, '#64748b');
        pxRect(ctx, mx + 2, y + 10, 12, 1, '#cbd5e1');
      }
    } else if (kind === 'rack') {
      // Rack alto de datacenter (servidor) com LEDs animados
      const topY = y - 14;
      const fullH = h + 14;
      const seed = x * 0.13 + y * 0.07;
      pxRect(ctx, x + 3, y + 5, w, h, 'rgba(0,0,0,0.52)');
      drawPixelBorderRect(ctx, x, topY, w, fullH, '#0f172a', PAL.ink, '#475569');
      // Tampa superior com grade
      pxRect(ctx, x + 2, topY + 2, w - 4, 6, '#1e293b');
      pxRect(ctx, x + 4, topY + 4, w - 8, 2, '#0284c7');
      // Unidades (blades)
      const blades = Math.max(5, Math.floor((fullH - 16) / 9));
      for (let u = 0; u < blades; u++) {
        const uy = topY + 11 + u * 9;
        pxRect(ctx, x + 3, uy, w - 6, 7, '#1e293b');
        const blinkA = hash(u * 13 + seed + Math.floor(t * (3 + u * 0.4))) > 0.42;
        const blinkB = hash(u * 19 + seed + Math.floor(t * (4 + u * 0.3))) > 0.55;
        pxRect(ctx, x + 5, uy + 2, 2, 2, blinkA ? PAL.emeraldBright : '#064e3b');
        pxRect(ctx, x + 9, uy + 2, 2, 2, blinkB ? PAL.cyanBright : '#0c4a6e');
        if (u % 3 === 1) {
          pxRect(ctx, x + 13, uy + 2, 2, 2, Math.sin(t * 6 + u) > 0.2 ? PAL.amber : '#78350f');
        }
        pxRect(ctx, x + 18, uy + 2, Math.max(3, w - 23), 2, '#090d1a');
      }
      // Halo frio
      const rg = ctx.createRadialGradient(x + w / 2, y + h / 2, 5, x + w / 2, y + h / 2, 42);
      rg.addColorStop(0, 'rgba(56,189,248,0.12)');
      rg.addColorStop(1, 'rgba(56,189,248,0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(x + w / 2, y + h / 2, 42, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === 'mirror') {
      // Espelho óptico da Galeria
      const pulse = (Math.sin(t * 3.1 + x) + 1) * 0.5;
      pxRect(ctx, x + 2, y + 4, w, h, 'rgba(0,0,0,0.42)');
      drawPixelBorderRect(ctx, x, y + 6, w, h - 6, '#332452', PAL.ink, '#a78bfa');
      // Placa espelhada inclinada acima da base
      drawPixelBorderRect(ctx, x + 2, y - 10, w - 4, 24, '#0c1f38', PAL.magenta, '#bae6fd');
      // Reflexo diagonal
      ctx.globalAlpha = 0.55 + pulse * 0.3;
      pxRect(ctx, x + 6, y - 6, 4, 14, PAL.cyanBright);
      pxRect(ctx, x + 10, y - 3, 4, 10, PAL.white);
      pxRect(ctx, x + 16, y - 4, 3, 12, PAL.magenta);
      ctx.globalAlpha = 1;
    } else if (kind === 'pedestal') {
      const isPrisma = label.includes('prisma') || w >= 34;
      pxRect(ctx, x + 2, y + 4, w, h, 'rgba(0,0,0,0.42)');
      drawPixelBorderRect(ctx, x, y, w, h, '#2e1a47', PAL.ink, '#c084fc');
      if (isPrisma) {
        const pulse = (Math.sin(t * 3.4) + 1) * 0.5;
        const bob = Math.sin(t * 2.8) * 2;
        const pg = ctx.createRadialGradient(x + w / 2, y - 2, 3, x + w / 2, y + 4, 38);
        pg.addColorStop(0, `rgba(244,114,182,${0.32 + pulse * 0.14})`);
        pg.addColorStop(0.55, 'rgba(56,189,248,0.14)');
        pg.addColorStop(1, 'rgba(56,189,248,0)');
        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.arc(x + w / 2, y + 4, 38, 0, Math.PI * 2);
        ctx.fill();
        // Cristal flutuante
        const cx = x + w / 2;
        const cy = y - 4 + bob;
        pxRect(ctx, cx - 7, cy - 6, 14, 14, PAL.ink);
        pxRect(ctx, cx - 6, cy - 5, 12, 12, PAL.cyan);
        pxRect(ctx, cx - 4, cy - 3, 8, 8, PAL.magenta);
        pxRect(ctx, cx - 2, cy - 2, 4, 4, PAL.white);
      } else {
        pxRect(ctx, x + 6, y + 6, w - 12, h - 12, '#1e1330');
        pxRect(ctx, x + 8, y + 8, w - 16, 3, PAL.cyanBright);
      }
    } else if (kind === 'monolith') {
      // Monólito central da Abóbada Zero
      const pulse = (Math.sin(t * 2.8) + 1) * 0.5;
      const topY = y - 20;
      const fullH = h + 20;
      pxRect(ctx, x + 3, y + 5, w, h, 'rgba(0,0,0,0.55)');
      const mg = ctx.createRadialGradient(x + w / 2, y + 4, 6, x + w / 2, y + 6, 52);
      mg.addColorStop(0, `rgba(251,113,133,${0.28 + pulse * 0.14})`);
      mg.addColorStop(1, 'rgba(251,113,133,0)');
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.arc(x + w / 2, y + 6, 52, 0, Math.PI * 2);
      ctx.fill();

      drawPixelBorderRect(ctx, x, topY, w, fullH, '#261124', PAL.ink, '#fb7185');
      pxRect(ctx, x + 4, topY + 4, w - 8, fullH - 8, '#140914');
      // Núcleo pulsante rubi/dourado
      pxRect(ctx, x + w / 2 - 8, topY + 12, 16, 22, '#4c0519');
      pxRect(ctx, x + w / 2 - 6, topY + 14, 12, 18, PAL.rose);
      pxRect(ctx, x + w / 2 - 3, topY + 18, 6, 10, pulse > 0.5 ? PAL.amber : PAL.white);
      // Moldura dourada
      pxRect(ctx, x + 6, y + h - 8, w - 12, 2, PAL.amber);
    } else if (kind === 'pylon') {
      // Duto criogênico da Abóbada Zero
      const pulse = (Math.sin(t * 3.5 + x) + 1) * 0.5;
      pxRect(ctx, x + 2, y + 4, w, h, 'rgba(0,0,0,0.45)');
      drawPixelBorderRect(ctx, x, y - 10, w, h + 10, '#2e1c36', PAL.ink, '#fb7185');
      pxRect(ctx, x + 4, y - 6, w - 8, h, '#190f20');
      pxRect(ctx, x + 6, y - 2, w - 12, 4, pulse > 0.5 ? PAL.cyanBright : PAL.cyan);
      pxRect(ctx, x + 6, y + 6, w - 12, 4, PAL.rose);
    } else if (kind === 'parapet') {
      // Mureta / parapeito do Terraço
      pxRect(ctx, x + 2, y + 3, w, h, 'rgba(0,0,0,0.4)');
      drawPixelBorderRect(ctx, x, y, w, h, '#1e2f4f', PAL.ink, '#64748b');
      pxRect(ctx, x + 2, y + 2, w - 4, 2, PAL.cyan);
      for (let bx = x + 8; bx < x + w - 8; bx += 18) {
        pxRect(ctx, bx, y + 5, 2, h - 7, '#0f172a');
      }
    } else if (kind === 'antenna') {
      // Base da antena + torre com luz de aviação piscante
      pxRect(ctx, x + 2, y + 4, w, h, 'rgba(0,0,0,0.45)');
      drawPixelBorderRect(ctx, x, y, w, h, '#243554', PAL.ink, '#64748b');
      // Caixa técnica
      pxRect(ctx, x + 5, y + 6, 12, 16, '#0f172a');
      pxRect(ctx, x + 7, y + 9, 3, 2, PAL.emeraldBright);
      pxRect(ctx, x + 7, y + 13, 3, 2, PAL.cyanBright);
      // Torre metálica subindo acima do obstáculo
      const mx = x + w - 12;
      pxRect(ctx, mx - 3, y - 24, 2, 34, '#94a3b8');
      pxRect(ctx, mx + 3, y - 24, 2, 34, '#94a3b8');
      for (let ty = y - 20; ty < y + 8; ty += 6) {
        pxRect(ctx, mx - 2, ty, 6, 1, '#64748b');
      }
      // Antena parabólica pequena
      pxRect(ctx, mx - 8, y - 14, 6, 8, '#cbd5e1');
      // Farol âmbar/vermelho no topo
      const beacon = Math.sin(t * 5) > 0;
      pxRect(ctx, mx - 1, y - 28, 4, 4, beacon ? PAL.amber : PAL.rose);
      if (beacon) {
        const bg = ctx.createRadialGradient(mx + 1, y - 26, 1, mx + 1, y - 26, 14);
        bg.addColorStop(0, 'rgba(251,191,36,0.45)');
        bg.addColorStop(1, 'rgba(251,191,36,0)');
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.arc(mx + 1, y - 26, 14, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Fallback genérico 2.5D
      pxRect(ctx, x + 2, y + 4, w, h, 'rgba(0,0,0,0.38)');
      drawPixelBorderRect(ctx, x, y, w, h, obs.color || '#334155', PAL.ink, '#64748b');
    }

    ctx.restore();
  }

  // ───────────────────────────────────────────────────────────────────────────
  // 4C. SPRITES PERMANENTES DE TODOS OS OBJETOS INTERATIVOS (ZERO hover req.)
  // ───────────────────────────────────────────────────────────────────────────
  function drawObjectSprite(ctx, obj, time) {
    if (!obj) return;
    const t = time || 0;
    const id = String(obj.id || '').toLowerCase();
    const type = String(obj.type || '').toLowerCase();
    const x = ri(obj.x);
    const y = ri(obj.y);
    const w = ri(obj.w || 28);
    const h = ri(obj.h || 24);
    const cx = ri(x + w / 2);
    const cy = ri(y + h / 2);
    const pulse = (Math.sin(t * 3.8 + x * 0.1) + 1) * 0.5;
    const isLocked = Boolean(obj.locked);

    // Pythos já é desenhado por drawPythos() em cronicas8bit.js
    if (type === 'npc' && id.includes('pythos')) return;

    // 1. PORTAS FÍSICAS com placa de nome, LED e cadeado / luz no piso
    if (type === 'door') {
      drawPhysicalDoor(ctx, obj, t);
      return;
    }

    ctx.save();

    // Sombra suave padrão no chão sob o objeto
    drawPixelEllipse(ctx, cx, y + h - 1, Math.max(8, w * 0.44), 3, 'rgba(0,0,0,0.38)');

    // 2. ARMADILHAS (sempre claramente visíveis com aviso sutil)
    if (type === 'trap') {
      if (id.includes('fio') || id.includes('patio')) {
        // Caixa de energia úmida com faíscas
        drawPixelBorderRect(ctx, x + 2, y, w - 4, h, '#334155', PAL.ink, '#fbbf24');
        pxRect(ctx, x + 4, y + 3, w - 8, 3, '#0f172a');
        pxRect(ctx, x + 5, y + 3, 3, 3, PAL.amber);
        pxRect(ctx, x + 11, y + 3, 3, 3, PAL.amber);
        pxRect(ctx, cx - 2, y + 9, 4, 7, isLocked ? PAL.slate : PAL.cyanBright);
        if (Math.sin(t * 14) > 0.35) {
          pxRect(ctx, x + 2, y - 3, 3, 2, PAL.cyanSoft);
          pxRect(ctx, x + w - 5, y + 6, 3, 2, PAL.amber);
        }
      } else if (id.includes('armario')) {
        // Armário nº 13 com cadeado frouxo
        drawPixelBorderRect(ctx, x + 2, y - 6, w - 4, h + 6, '#3b242c', PAL.ink, '#fb7185');
        pxRect(ctx, x + 5, y - 2, w - 10, 1, PAL.ink);
        pxRect(ctx, x + 5, y, w - 10, 1, PAL.ink);
        drawPadlockIcon(ctx, cx, y + 11);
      } else if (id.includes('pendrive')) {
        // Pendrive suspeito "NAO_ABRIR"
        pxRect(ctx, x + 4, y + 8, 6, 7, '#cbd5e1');
        drawPixelBorderRect(ctx, x + 9, y + 6, 12, 11, '#7f1d1d', PAL.ink, '#fb7185');
        pxRect(ctx, x + 13, y + 10, 4, 3, Math.sin(t * 8) > 0 ? PAL.amber : PAL.white);
      } else if (id.includes('server') || id.includes('rack')) {
        // Botão vermelho "RESET GERAL"
        drawPixelBorderRect(ctx, x + 2, y + 2, w - 4, h - 2, '#1e293b', PAL.ink, '#64748b');
        drawPixelEllipse(ctx, cx, cy, 7, 5, '#7f1d1d');
        drawPixelEllipse(ctx, cx, cy - 1, 6, 4, Math.sin(t * 6) > 0 ? '#ef4444' : '#f43f5e');
        pxRect(ctx, cx - 2, cy - 3, 3, 2, '#fecaca');
      } else if (id.includes('laser') || id.includes('gallery')) {
        // Emissor óptico instável com feixe vermelho piscante
        drawPixelBorderRect(ctx, x + 4, y + 4, w - 8, h - 4, '#2e1026', PAL.ink, '#fb7185');
        pxRect(ctx, cx - 2, y - 2, 4, 6, Math.sin(t * 10) > 0 ? PAL.rose : PAL.amber);
        ctx.globalAlpha = 0.5 + pulse * 0.45;
        pxRect(ctx, cx - 1, y - 16, 2, 14, PAL.rose);
        ctx.globalAlpha = 1;
      } else {
        drawPixelBorderRect(ctx, x + 2, y + 2, w - 4, h - 2, '#450a0a', PAL.ink, PAL.rose);
        pxRect(ctx, cx - 1, y + 6, 2, 6, PAL.amber);
        pxRect(ctx, cx - 1, y + 14, 2, 2, PAL.amber);
      }
      ctx.restore();
      return;
    }

    // 3. OBJETOS ESPECÍFICOS DAS 7 SALAS
    // ── Campus ──
    if (id === 'campus_plaque') {
      drawPixelBorderRect(ctx, x, y - 12, w, h, '#78350f', PAL.ink, '#fde68a');
      pxRect(ctx, x + 2, y - 10, w - 4, h - 4, '#b45309');
      pxRect(ctx, x + 4, y - 6, w - 8, 2, '#fef3c7');
      pxRect(ctx, x + 4, y - 2, w - 12, 2, '#fde68a');
      pxRect(ctx, x + 2, y - 10, 2, 2, PAL.ink);
      pxRect(ctx, x + w - 4, y - 10, 2, 2, PAL.ink);
    } else if (id === 'lost_notebook') {
      // Caderno aberto molhado
      drawPixelBorderRect(ctx, x + 2, y + 4, w - 4, h - 6, '#1e293b', PAL.ink, '#38bdf8');
      pxRect(ctx, x + 4, y + 6, 9, h - 10, '#e2e8f0');
      pxRect(ctx, x + 15, y + 6, 9, h - 10, '#f8fafc');
      pxRect(ctx, x + 14, y + 6, 1, h - 10, '#64748b');
      pxRect(ctx, x + 6, y + 9, 5, 1, '#0284c7');
      pxRect(ctx, x + 6, y + 12, 6, 1, '#0284c7');
      pxRect(ctx, x + 17, y + 9, 5, 2, '#2563eb');
    } else if (id === 'campus_fountain_prop') {
      drawPixelBorderRect(ctx, x + 2, y + 2, w - 4, h - 2, '#1e3a5f', PAL.ink, '#7dd3fc');
      pxRect(ctx, x + 6, y + 7, w - 12, 2, PAL.cyanSoft);
      pxRect(ctx, x + 8, y + 11, w - 16, 2, PAL.cyanBright);
    } else if (id === 'campus_wet_umbrella') {
      // Guarda-chuva virado
      pxRect(ctx, x + 4, y + 9, 18, 6, '#334155');
      pxRect(ctx, x + 6, y + 7, 14, 4, '#475569');
      pxRect(ctx, x + 12, y + 3, 2, 14, '#78350f');
      pxRect(ctx, x + 12, y + 16, 5, 2, '#b45309');
    } else if (id === 'campus_egg_sticker') {
      // Adesivo holográfico brilhante
      drawPixelBorderRect(ctx, x + 4, y + 4, w - 8, h - 6, '#4a1942', PAL.magenta, PAL.cyanBright);
      pxRect(ctx, x + 9, y + 8, 8, 6, PAL.amberSoft);
      pxRect(ctx, x + 17, y + 9, 2, 4, PAL.amber);
      pxRect(ctx, x + 10, y + 6, 1, 2, PAL.white);
      pxRect(ctx, x + 13, y + 5, 1, 3, PAL.white);
    }
    // ── Corridor ──
    else if (id === 'corridor_totem') {
      // Totem / Computador Verde — 100% PERMANENTEMENTE VISÍVEL (sem hover!)
      drawGreenTerminal(ctx, x, y - 22, w, h + 20, t, { locked: false });
    } else if (id === 'corridor_lockers') {
      // Armários (Esq.) com porta nº 27 entreaberta / cadeado visível
      const ly = y > 150 ? y - 4 : y - 20;
      const lh = y > 150 ? h + 4 : h + 16;
      const count = w >= 42 ? 4 : 3;
      const lw = Math.floor((w - (count - 1)) / count);
      drawLockerBank(ctx, x, ly, count, lw, lh);
      // Porta nº 27 destaque sutil
      const doorX = x + (lw + 1);
      if (isLocked) {
        drawPadlockIcon(ctx, doorX + lw / 2, ly + lh / 2 + 2);
      } else {
        pxRect(ctx, doorX + 1, ly + 4, Math.max(4, lw - 2), lh - 8, '#0b1424');
        pxRect(ctx, doorX + 2, ly + 10, Math.max(4, lw - 4), 5, PAL.amberSoft);
        pxRect(ctx, doorX + 3, ly + 12, Math.max(2, lw - 6), 1, PAL.amberDeep);
      }
    } else if (id === 'corridor_lockers_east') {
      // Armários (Dir.) lacrados entre Computador Verde e Porta SERVIDORES
      const ly = y > 150 ? y - 4 : y - 20;
      const lh = y > 150 ? h + 4 : h + 16;
      const count = w >= 40 ? 3 : 2;
      const lw = Math.floor((w - (count - 1)) / count);
      drawLockerBank(ctx, x, ly, count, lw, lh);
    } else if (id === 'corridor_mural') {
      // Mural de cortiça dos 13 arquétipos (se posicionado no norte sobe na parede, no sul fica em cavalete!)
      const my = y > 150 ? y - 4 : y - 20;
      const mh = y > 150 ? h + 2 : h;
      if (y > 150) {
        // Pés do cavalete no piso sul
        pxRect(ctx, x + 4, my + mh - 1, 3, 5, '#475569');
        pxRect(ctx, x + w - 7, my + mh - 1, 3, 5, '#475569');
      }
      drawPixelBorderRect(ctx, x, my, w, mh, '#78350f', PAL.ink, '#b45309');
      pxRect(ctx, x + 2, my + 2, w - 4, mh - 4, '#92400e');
      const cardCols = [PAL.cyanBright, PAL.amberSoft, PAL.emeraldBright, PAL.magenta, PAL.white, PAL.rose];
      for (let i = 0; i < 6; i++) {
        const col = i % 3;
        const row = Math.floor(i / 3);
        pxRect(ctx, x + 4 + col * 9, my + 4 + row * 8, 6, 6, cardCols[i]);
        pxRect(ctx, x + 6 + col * 9, my + 3 + row * 8, 2, 1, PAL.rose);
      }
    } else if (id === 'corridor_clock') {
      // Relógio analógico travado em 03:17 (pedestal quando no sul, parede quando no norte)
      const ccy = y > 150 ? cy : y - 10;
      if (y > 150) {
        drawPixelBorderRect(ctx, x + 2, y + 2, w - 4, h - 2, '#1e293b', PAL.ink, '#475569');
      }
      drawPixelEllipse(ctx, cx, ccy, 9, 9, PAL.ink);
      drawPixelEllipse(ctx, cx, ccy, 7, 7, '#e2e8f0');
      drawPixelEllipse(ctx, cx, ccy, 6, 6, '#f8fafc');
      // Ponteiros (03:17)
      pxRect(ctx, cx, ccy, 5, 1, PAL.ink);
      pxRect(ctx, cx, ccy, 2, 4, PAL.ink);
      pxRect(ctx, cx - 1, ccy - 1, 2, 2, PAL.rose);
      // Halo azulado sutil
      pxRect(ctx, cx - 1, ccy - 8, 2, 2, PAL.cyanBright);
    } else if (id === 'corridor_egg_mural') {
      // Post-it neon dobrado no piso
      pxRect(ctx, x + 6, y + 5, 16, 13, PAL.ink);
      pxRect(ctx, x + 7, y + 6, 14, 11, '#f472b6');
      pxRect(ctx, x + 7, y + 6, 14, 3, '#fbcfe8');
      pxRect(ctx, x + 9, y + 11, 8, 1, '#831843');
      pxRect(ctx, x + 9, y + 14, 6, 1, '#831843');
    } else if (id === 'corridor_vending') {
      // Máquina de café
      drawPixelBorderRect(ctx, x + 2, y - 16, w - 4, h + 10, '#334155', PAL.ink, '#94a3b8');
      pxRect(ctx, x + 5, y - 13, w - 10, 12, '#0f172a');
      pxRect(ctx, x + 7, y - 10, w - 14, 3, Math.sin(t * 3) > 0 ? PAL.rose : '#7f1d1d');
      pxRect(ctx, x + 6, y + 3, w - 12, 8, '#0b1220');
      pxRect(ctx, x + 10, y + 5, 8, 5, '#475569');
    } else if (id === 'corridor_notice_wifi') {
      // Placa plastificada do Wi-Fi
      drawPixelBorderRect(ctx, x + 4, y + 2, w - 8, h - 4, '#0f172a', '#64748b', PAL.cyanSoft);
      pxRect(ctx, cx - 5, y + 8, 10, 2, PAL.cyanBright);
      pxRect(ctx, cx - 3, y + 11, 6, 2, PAL.cyan);
      pxRect(ctx, cx - 1, y + 14, 2, 2, PAL.white);
    }
    // ── Lab 01 ──
    else if (id === 'lab_monitor') {
      drawGreenTerminal(ctx, x, y - 6, w, h + 6, t, { locked: false });
      // Post-it amarelo no canto do monitor
      pxRect(ctx, x + w - 7, y - 2, 7, 7, PAL.amber);
      // 4 LEDs 8•4•2•1 (ON • ON • OFF • ON)
      pxRect(ctx, x + 4, y - 10, 3, 3, PAL.emeraldBright);
      pxRect(ctx, x + 9, y - 10, 3, 3, PAL.emeraldBright);
      pxRect(ctx, x + 14, y - 10, 3, 3, '#1e293b');
      pxRect(ctx, x + 19, y - 10, 3, 3, PAL.emeraldBright);
    } else if (id === 'lab_leds_panel') {
      drawPixelBorderRect(ctx, x + 2, y - 8, w - 4, h + 8, '#1e293b', PAL.ink, isLocked ? PAL.rose : PAL.cyanBright);
      pxRect(ctx, x + 6, y - 4, w - 12, 8, '#082f49');
      pxRect(ctx, x + 8, y - 1, w - 16, 2, isLocked ? PAL.rose : PAL.cyanBright);
      // Teclado numérico 3x2
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 3; c++) {
          pxRect(ctx, x + 7 + c * 7, y + 7 + r * 5, 5, 3, '#94a3b8');
        }
      }
    } else if (id === 'lab_rotor_desk') {
      drawPixelBorderRect(ctx, x + 2, y - 4, w - 4, h + 4, '#292524', PAL.ink, PAL.amber);
      drawPixelEllipse(ctx, cx, y + 8, 9, 9, '#78350f');
      drawPixelEllipse(ctx, cx, y + 8, 7, 7, PAL.amber);
      drawPixelEllipse(ctx, cx, y + 8, 3, 3, PAL.ink);
      pxRect(ctx, cx + ri(Math.cos(t * 2) * 5), y + 8 + ri(Math.sin(t * 2) * 5), 2, 2, PAL.white);
    } else if (id === 'lab_relays') {
      // Quadro de relés A / B / G
      drawPixelBorderRect(ctx, x, y - 8, w, h + 8, '#1e293b', PAL.ink, '#34d399');
      const swCols = [PAL.cyanBright, PAL.amber, PAL.emeraldBright];
      for (let i = 0; i < 3; i++) {
        const sx = x + 6 + i * 9;
        pxRect(ctx, sx, y - 3, 6, 14, '#0f172a');
        pxRect(ctx, sx + 1, y - 1 + (i === 1 ? 6 : 1), 4, 5, swCols[i]);
        pxRect(ctx, sx + 1, y + 14, 4, 2, isLocked ? PAL.rose : PAL.emeraldBright);
      }
    } else if (id === 'lab_coffee_mug') {
      drawPixelBorderRect(ctx, x + 6, y + 6, 12, 12, '#e2e8f0', PAL.ink, '#f8fafc');
      pxRect(ctx, x + 18, y + 9, 3, 6, '#cbd5e1');
      pxRect(ctx, x + 8, y + 8, 8, 3, '#451a03');
    } else if (id === 'lab_cables_box') {
      drawPixelBorderRect(ctx, x + 2, y + 4, w - 4, h - 4, '#334155', PAL.ink, '#64748b');
      pxRect(ctx, x + 5, y + 2, 6, 4, PAL.cyan);
      pxRect(ctx, x + 12, y, 5, 6, PAL.amber);
      pxRect(ctx, x + 18, y + 3, 5, 4, PAL.rose);
    } else if (id === 'lab_egg_terminal') {
      drawGreenTerminal(ctx, x, y - 4, w, h + 4, t, { locked: false });
    }
    // ── Server ──
    else if (id === 'srv_log_tape') {
      drawPixelBorderRect(ctx, x + 2, y + 3, w - 4, h - 4, '#1e293b', PAL.ink, PAL.cyan);
      drawPixelEllipse(ctx, x + 9, cy, 4, 4, PAL.white);
      drawPixelEllipse(ctx, x + w - 9, cy, 4, 4, PAL.white);
      pxRect(ctx, x + 9, cy - 1, 2, 2, PAL.ink);
      pxRect(ctx, x + w - 10, cy - 1, 2, 2, PAL.ink);
      pxRect(ctx, x + 6, y + 5, w - 12, 3, PAL.cyanBright);
    } else if (id === 'srv_seq_terminal' || id === 'srv_loopback_terminal') {
      drawGreenTerminal(ctx, x, y - 6, w, h + 6, t, { locked: isLocked });
    } else if (id === 'srv_route_trace') {
      drawPixelBorderRect(ctx, x + 4, y + 6, w - 8, h - 6, '#1e293b', PAL.ink, '#38bdf8');
      pxRect(ctx, cx - 1, y - 8, 2, 14, '#cbd5e1');
      pxRect(ctx, cx - 2, y - 10, 4, 3, Math.sin(t * 5) > 0 ? PAL.cyanBright : PAL.cyanDeep);
      // Ondas pulsantes
      if (pulse > 0.35) {
        pxRect(ctx, cx - 6, y - 9, 2, 4, 'rgba(125,211,252,0.75)');
        pxRect(ctx, cx + 4, y - 9, 2, 4, 'rgba(125,211,252,0.75)');
      }
    } else if (id === 'egg_comissao_4') {
      // Disquete 3.5"
      drawPixelBorderRect(ctx, x + 4, y + 2, 16, 18, '#4a1942', PAL.ink, PAL.magenta);
      pxRect(ctx, x + 7, y + 3, 10, 6, '#cbd5e1');
      pxRect(ctx, x + 13, y + 4, 2, 4, '#0f172a');
      pxRect(ctx, x + 6, y + 12, 12, 6, PAL.amberSoft);
    }
    // ── Gallery ──
    else if (id === 'gal_plaque') {
      drawPixelBorderRect(ctx, x + 1, y, w - 2, h, '#1e1330', PAL.magenta, PAL.cyanSoft);
      // Mini matriz 3x3 diagonal acesa
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          pxRect(ctx, x + 7 + c * 5, y + 6 + r * 5, 4, 4, r === c ? PAL.cyanBright : '#3b2452');
        }
      }
    } else if (id === 'gal_matrix_console') {
      drawGreenTerminal(ctx, x, y - 6, w, h + 6, t, { locked: isLocked });
    } else if (id === 'gal_prism') {
      const bob = Math.sin(t * 3) * 2;
      drawPixelBorderRect(ctx, x + 4, y + 12, w - 8, h - 10, '#2e1a47', PAL.ink, '#c084fc');
      pxRect(ctx, cx - 7, y - 2 + bob, 14, 14, PAL.ink);
      pxRect(ctx, cx - 6, y - 1 + bob, 12, 12, PAL.cyanBright);
      pxRect(ctx, cx - 4, y + 1 + bob, 8, 8, PAL.magenta);
      pxRect(ctx, cx - 2, y + 3 + bob, 4, 4, PAL.white);
    }
    // ── Vault ──
    else if (id === 'vault_cheatcard') {
      drawPixelBorderRect(ctx, x + 2, y + 4, w - 4, h - 4, '#fef3c7', PAL.ink, PAL.amber);
      pxRect(ctx, x + 5, y + 8, w - 10, 2, '#92400e');
      pxRect(ctx, x + 5, y + 12, w - 10, 2, '#b45309');
      pxRect(ctx, x + 5, y + 16, w - 14, 2, '#78350f');
    } else if (id === 'vault_cipher_terminal') {
      drawGreenTerminal(ctx, x, y - 6, w, h + 6, t, { locked: isLocked });
    } else if (id === 'vault_archive') {
      // Balança / Dilema (Liberdade vs Futuro)
      drawPixelBorderRect(ctx, x + 4, y + 10, w - 8, h - 10, '#2e1429', PAL.ink, PAL.amber);
      pxRect(ctx, cx - 1, y - 4, 2, 14, PAL.amber);
      pxRect(ctx, cx - 10, y - 2, 20, 2, PAL.amberSoft);
      pxRect(ctx, cx - 11, y + 1, 5, 5, PAL.cyanBright);
      pxRect(ctx, cx + 6, y + 1, 5, 5, PAL.amber);
    }
    // ── Rooftop ──
    else if (id === 'roof_telescope') {
      // Tripé
      pxRect(ctx, cx - 6, y + 16, 2, 10, '#64748b');
      pxRect(ctx, cx + 4, y + 16, 2, 10, '#64748b');
      pxRect(ctx, cx - 1, y + 14, 2, 12, '#475569');
      // Tubo óptico apontando para o horizonte
      pxRect(ctx, x + 5, y + 7, 18, 7, PAL.ink);
      pxRect(ctx, x + 6, y + 8, 16, 5, PAL.cyan);
      pxRect(ctx, x + 18, y + 5, 6, 6, PAL.amber);
      pxRect(ctx, x + 22, y + 6, 2, 4, PAL.white);
    } else if (id === 'roof_capsule') {
      drawPixelBorderRect(ctx, x + 2, y + 4, w - 4, h - 4, '#b45309', PAL.ink, PAL.amberSoft);
      pxRect(ctx, x + 4, y + 12, w - 8, 3, PAL.cyanBright);
      pxRect(ctx, cx - 3, y + 10, 6, 7, PAL.amberSoft);
      pxRect(ctx, cx - 1, y + 12, 2, 3, PAL.ink);
    } else if (id === 'egg_comissao_5') {
      drawPixelBorderRect(ctx, x + 2, y + 4, w - 4, h - 4, '#1e293b', PAL.amberSoft, PAL.cyanBright);
      pxRect(ctx, cx - 1, y + 8, 2, 6, PAL.amberSoft);
      pxRect(ctx, cx - 3, y + 10, 6, 2, PAL.amberSoft);
      if (pulse > 0.4) pxRect(ctx, cx + 4, y + 6, 2, 2, PAL.white);
    }
    // ── Fallback genérico por tipo (nenhum objeto jamais invisível!) ──
    else if (type === 'terminal' || type === 'enigma') {
      drawGreenTerminal(ctx, x, y - 4, w, h + 4, t, { locked: isLocked });
    } else if (type === 'clue') {
      drawPixelBorderRect(ctx, x + 2, y + 2, w - 4, h - 2, '#1e293b', PAL.ink, PAL.amber);
      pxRect(ctx, x + 6, y + 7, w - 12, 2, PAL.amberSoft);
      pxRect(ctx, x + 6, y + 11, w - 16, 2, PAL.white);
    } else if (type === 'lore' || type === 'choice') {
      drawPixelBorderRect(ctx, x + 2, y + 2, w - 4, h - 2, '#2e1a47', PAL.ink, PAL.magenta);
      pxRect(ctx, cx - 3, y + 8, 6, 6, PAL.cyanBright);
    } else {
      drawPixelBorderRect(ctx, x + 2, y + 2, w - 4, h - 2, '#1e293b', PAL.ink, '#94a3b8');
      pxRect(ctx, cx - 2, cy - 2, 4, 4, PAL.cyanSoft);
    }

    ctx.restore();
  }

  // ───────────────────────────────────────────────────────────────────────────
  // 5. DESTAQUES INTERATIVOS (Sprite permanente + Outline & Badge no hover/near)
  // ───────────────────────────────────────────────────────────────────────────
  function drawInteractiveHighlight(ctx, obj, isHovered, isNextStep, time) {
    if (!obj) return;
    const t = time || 0;
    const pulse = (Math.sin(t * 4.5) + 1) * 0.5;
    const x = ri(obj.x);
    const y = ri(obj.y);
    const w = ri(obj.w || 24);
    const h = ri(obj.h || 24);

    // 1) Desenha o sprite físico do objeto 100% PERMANENTEMENTE (ZERO hover dependency!)
    drawObjectSprite(ctx, obj, t);

    // Determina estado e cor do destaque
    const isLocked = Boolean(obj.locked);
    const isSolved = Boolean(obj.solved);

    let accent = PAL.cyanBright;
    if (isLocked) accent = PAL.rose;
    else if (isSolved) accent = PAL.emeraldBright;
    else if (isNextStep) accent = PAL.amber;
    else if (obj.type === 'door') accent = PAL.emeraldBright;
    else if (obj.type === 'npc') accent = PAL.emeraldBright;
    else if (obj.type === 'trap') accent = PAL.amber;

    // 2) Outline pulsante nítido & badge apenas quando hovered/near (ou próximo passo / trancado)
    const showRing = isHovered || isNextStep || isLocked;
    if (!showRing) return;

    ctx.save();

    // Brilho radial suave atrás do objeto
    if (isHovered || isNextStep) {
      const cx = x + w / 2;
      const cy = y + h / 2;
      const rad = Math.max(w, h) * 0.85 + pulse * 5;
      const rg = ctx.createRadialGradient(cx, cy, 2, cx, cy, rad);
      const glowColor = isLocked
        ? `rgba(251,113,133,${0.2 + pulse * 0.12})`
        : (isNextStep ? `rgba(251,191,36,${0.24 + pulse * 0.14})` : `rgba(56,189,248,${0.22 + pulse * 0.12})`);
      rg.addColorStop(0, glowColor);
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    // Contorno completo fino pulsante quando hovered/near
    const pad = isHovered ? 2 + Math.round(pulse) : 2;
    if (isHovered) {
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1;
      ctx.globalAlpha = 0.55 + pulse * 0.35;
      ctx.strokeRect(x - pad + 0.5, y - pad + 0.5, w + pad * 2 - 1, h + pad * 2 - 1);
    }

    // Cantoneiras pixeladas (estilo HUD tático Among Us)
    const len = Math.min(6, Math.max(4, ri(Math.min(w, h) * 0.28)));
    ctx.globalAlpha = isHovered ? 0.98 : (isNextStep ? 0.72 + pulse * 0.28 : 0.48 + pulse * 0.22);

    // Top-left
    pxRect(ctx, x - pad, y - pad, len, 2, accent);
    pxRect(ctx, x - pad, y - pad, 2, len, accent);
    // Top-right
    pxRect(ctx, x + w + pad - len, y - pad, len, 2, accent);
    pxRect(ctx, x + w + pad - 2, y - pad, 2, len, accent);
    // Bottom-left
    pxRect(ctx, x - pad, y + h + pad - 2, len, 2, accent);
    pxRect(ctx, x - pad, y + h + pad - len, 2, len, accent);
    // Bottom-right
    pxRect(ctx, x + w + pad - len, y + h + pad - 2, len, 2, accent);
    pxRect(ctx, x + w + pad - 2, y + h + pad - len, 2, len, accent);

    // Faíscas em torno do próximo passo / hover
    if (isNextStep || isHovered) {
      for (let i = 0; i < 2; i++) {
        const ang = t * 3 + i * Math.PI;
        const sx = ri(x + w / 2 + Math.cos(ang) * (w / 2 + 5));
        const sy = ri(y + h / 2 + Math.sin(ang) * (h / 2 + 3));
        pxRect(ctx, sx, sy, 2, 2, i === 0 ? PAL.amberSoft : PAL.white);
      }
    }

    ctx.globalAlpha = 1;

    // Badge flutuante sutil ('?' quando hovered/near em objetos interativos, '!' próximo passo, '🔒' trancado)
    let badge = '';
    if (isLocked) badge = '🔒';
    else if (isHovered && obj.type === 'door') badge = '🔑';
    else if (isHovered && obj.type === 'trap') badge = '!';
    else if (isHovered && !isSolved) badge = '?';
    else if (isNextStep) badge = '!';

    if (badge) {
      const floatY = Math.sin(t * 5 + x * 0.1) * 1.8;
      const bx = ri(x + w / 2);
      const isNorthDoor = obj.type === 'door' && h <= w && y <= 180;
      const by = ri((isNorthDoor ? y - 28 : y - 10) + floatY);
      const isEmoji = badge === '🔑' || badge === '🔒';

      pxRect(ctx, bx - 5, by - 5, 11, 11, PAL.ink);
      pxRect(ctx, bx - 4, by - 4, 9, 9, isLocked ? '#7f1d1d' : (isNextStep ? '#78350f' : '#0f172a'));
      pxRect(ctx, bx - 4, by - 4, 9, 1, accent);

      ctx.font = isEmoji ? '7px sans-serif' : 'bold 7px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = isLocked ? '#fecaca' : (isNextStep ? PAL.amberSoft : PAL.white);
      ctx.fillText(badge, bx + 0.5, by + 0.8);
    }

    ctx.restore();
  }

  // ───────────────────────────────────────────────────────────────────────────
  // 6. MARCADOR DE DESTINO (Point-and-Click)
  // ───────────────────────────────────────────────────────────────────────────
  function drawTargetMarker(ctx, marker, time) {
    if (!marker || marker.life <= 0) return;
    const t = time || 0;
    const life = Math.max(0, Math.min(1, marker.life));
    const cx = ri(marker.x);
    const cy = ri(marker.y);
    const rx = ri(4 + (1 - life) * 10);
    const ry = ri(2 + (1 - life) * 5);

    ctx.save();
    ctx.globalAlpha = life;

    // Anel elíptico pixelado expandindo
    ctx.strokeStyle = PAL.cyanBright;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Ponto central
    pxRect(ctx, cx - 1, cy - 1, 3, 2, PAL.white);

    // Setinha pixelada flutuante para baixo
    const bob = Math.sin(t * 10) * 1.5;
    const ay = ri(cy - 10 + bob);
    pxRect(ctx, cx - 3, ay, 7, 2, PAL.cyan);
    pxRect(ctx, cx - 2, ay + 2, 5, 1, PAL.cyan);
    pxRect(ctx, cx - 1, ay + 3, 3, 1, PAL.white);
    pxRect(ctx, cx, ay + 4, 1, 1, PAL.white);

    ctx.restore();
  }

  // ───────────────────────────────────────────────────────────────────────────
  // 7. PARTÍCULAS & ATMOSFERA POR SALA
  // ───────────────────────────────────────────────────────────────────────────
  function drawParticles(ctx, roomId, W, H, time) {
    const rw = W || DEFAULT_W;
    const rh = H || DEFAULT_H;
    const t = time || 0;

    ctx.save();

    if (roomId === 'campus') {
      // Chuva estilizada diagonal + respingos no chão
      ctx.fillStyle = 'rgba(186, 230, 253, 0.34)';
      for (let i = 0; i < 42; i++) {
        const speed = 135 + hash(i * 3.1) * 55;
        const rx = ((hash(i * 17.3) * (rw + 60) - t * 28) % (rw + 60) + (rw + 60)) % (rw + 60) - 20;
        const ry = ((hash(i * 9.7) * rh + t * speed) % rh);
        ctx.fillRect(ri(rx), ri(ry), 1, 6);
        ctx.fillRect(ri(rx - 1), ri(ry + 5), 1, 3);
      }
      // Respingos rápidos
      ctx.fillStyle = 'rgba(125, 211, 252, 0.4)';
      for (let s = 0; s < 10; s++) {
        const phase = (t * 2.5 + hash(s * 5.2)) % 1;
        if (phase < 0.25) {
          const sx = ri(48 + hash(s * 13.7) * 384);
          const sy = ri(92 + hash(s * 7.4) * 132);
          pxRect(ctx, sx - 2, sy, 5, 1, 'rgba(125,211,252,0.35)');
        }
      }
    } else if (roomId === 'corridor') {
      // Poeira iluminada flutuando suavemente
      for (let i = 0; i < 18; i++) {
        const x = (hash(i * 12.1) * (rw - 80) + 40 + Math.sin(t * 0.6 + i) * 8);
        const y = (hash(i * 8.4) * 140 + 75 + Math.cos(t * 0.5 + i * 2) * 5);
        const a = 0.14 + (Math.sin(t * 2 + i) + 1) * 0.08;
        ctx.fillStyle = `rgba(186,230,253,${a})`;
        ctx.fillRect(ri(x), ri(y), 2, 2);
      }
    } else if (roomId === 'lab01') {
      // Faíscas ciano/esmeralda subindo das bancadas
      for (let i = 0; i < 20; i++) {
        const base = hash(i * 15.9);
        const x = 60 + base * 360 + Math.sin(t * 1.4 + i) * 6;
        const y = 220 - ((t * (14 + hash(i) * 12) + i * 27) % 140);
        const c = i % 3 === 0 ? 'rgba(52,211,153,0.42)' : (i % 3 === 1 ? 'rgba(56,189,248,0.38)' : 'rgba(251,191,36,0.3)');
        ctx.fillStyle = c;
        ctx.fillRect(ri(x), ri(y), 2, 2);
      }
    } else if (roomId === 'server') {
      // Glints digitais subindo perto dos racks + leve scanline
      for (let i = 0; i < 18; i++) {
        const leftSide = i % 2 === 0;
        const x = leftSide ? 92 + hash(i * 4.7) * 52 : 338 + hash(i * 4.7) * 52;
        const y = 200 - ((t * 22 + i * 19) % 120);
        ctx.fillStyle = i % 3 === 0 ? 'rgba(52,211,153,0.5)' : 'rgba(56,189,248,0.45)';
        ctx.fillRect(ri(x), ri(y), 2, 2);
      }
      const scanY = ri(76 + ((t * 28) % 154));
      ctx.fillStyle = 'rgba(56,189,248,0.05)';
      ctx.fillRect(44, scanY, 392, 3);
    } else if (roomId === 'gallery') {
      // Partículas prismáticas (magenta, ciano, violeta)
      const cols = ['rgba(244,114,182,0.42)', 'rgba(56,189,248,0.42)', 'rgba(167,139,250,0.42)'];
      for (let i = 0; i < 24; i++) {
        const a = t * (0.4 + hash(i) * 0.6) + i * 0.7;
        const x = 240 + Math.cos(a) * (40 + hash(i * 6.3) * 140);
        const y = 148 + Math.sin(a * 1.3) * (20 + hash(i * 3.9) * 52);
        ctx.fillStyle = cols[i % 3];
        ctx.fillRect(ri(x), ri(y), 2, 2);
      }
    } else if (roomId === 'vault') {
      // Brasas/faíscas orbitando a Abóbada Zero
      for (let i = 0; i < 22; i++) {
        const ang = t * (0.9 + hash(i * 2.1) * 0.8) + i * 0.55;
        const radX = 34 + hash(i * 8.1) * 90;
        const radY = 18 + hash(i * 8.1) * 44;
        const x = 240 + Math.cos(ang) * radX;
        const y = 140 + Math.sin(ang) * radY;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(251,113,133,0.48)' : 'rgba(251,191,36,0.45)';
        ctx.fillRect(ri(x), ri(y), 2, 2);
      }
    } else if (roomId === 'rooftop') {
      // Estrela cadente esporádica no céu de João Câmara
      const cycle = t % 9;
      if (cycle < 1.2) {
        const p = cycle / 1.2;
        const sx = ri(70 + p * 180);
        const sy = ri(12 + p * 42);
        pxRect(ctx, sx, sy, 3, 2, PAL.white);
        pxRect(ctx, sx - 6, sy - 2, 6, 1, 'rgba(186,230,253,0.55)');
        pxRect(ctx, sx - 12, sy - 4, 6, 1, 'rgba(186,230,253,0.22)');
      }
      // Vaga-lumes / luzes douradas no mirante
      for (let i = 0; i < 12; i++) {
        const x = 60 + hash(i * 13.4) * 360 + Math.sin(t * 1.1 + i) * 10;
        const y = 100 + hash(i * 5.9) * 116 + Math.cos(t * 1.4 + i) * 6;
        const a = 0.25 + (Math.sin(t * 3 + i) + 1) * 0.25;
        ctx.fillStyle = `rgba(251,191,36,${a})`;
        ctx.fillRect(ri(x), ri(y), 2, 2);
      }
    }

    ctx.restore();
  }

  // Exporta API pública
  global.CronicasArt = {
    drawPlayer,
    drawCharPreview,
    drawPythos,
    drawRoomBackground,
    drawObstacle,
    drawObjectSprite,
    drawInteractiveHighlight,
    drawTargetMarker,
    drawParticles,
  };
})(window);
