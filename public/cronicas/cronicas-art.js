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

    // Canteiros verdes com arbustos e árvores decorativas nas bordas
    pxRect(ctx, w.x + 8, w.y + 6, 70, 20, '#0f2926');
    pxRect(ctx, w.x + 8, w.y + 6, 70, 2, '#047857');
    pxRect(ctx, w.x + 8, w.y + w.h - 24, 78, 18, '#0f2926');
    pxRect(ctx, w.x + 8, w.y + w.h - 24, 78, 2, '#047857');
    drawTreePixel(ctx, 62, 86, time);
    drawTreePixel(ctx, 66, 212, time);
    drawTreePixel(ctx, 300, 86, time);

    // Poças d'água reflexivas (clima chuvoso)
    const ripple = (time * 16) % 10;
    drawPixelEllipse(ctx, 175, 198, 24, 8, 'rgba(56,189,248,0.12)');
    drawPixelEllipse(ctx, 175, 198, 10 + ripple, 3 + ripple * 0.28, 'rgba(186,230,253,0.12)');
    drawPixelEllipse(ctx, 310, 194, 18, 6, 'rgba(56,189,248,0.10)');

    // Banco e Totem estilizados sob as posições dos obstáculos
    drawBenchPixel(ctx, 95, 110, 34, 24);
    // Totem IFJC
    drawPixelBorderRect(ctx, 340, 116, 38, 30, '#0f172a', '#10b981', '#1e293b');
    pxRect(ctx, 346, 122, 26, 14, '#082f49');
    pxRect(ctx, 350, 125, 6, 3, PAL.emeraldBright);
    pxRect(ctx, 358, 125, 10, 3, PAL.cyanBright);
    pxRect(ctx, 350, 130, 18, 2, PAL.amber);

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
    drawWallFrame(ctx, w, {
      wall: '#243054',
      top: '#32416e',
      trim: '#38bdf8',
      baseboard: '#131a30',
      side: '#1c2440',
      sideInner: '#2e3a63',
      led: 'rgba(56,189,248,0.45)',
    }, time);

    // Armários (lockers) ao longo da parede superior, entre as portas
    const lockerSpans = [
      { x: 52, count: 4 },
      { x: 158, count: 4 },
      { x: 268, count: 4 },
      { x: 378, count: 4 },
    ];
    lockerSpans.forEach((span) => {
      for (let i = 0; i < span.count; i++) {
        const lx = span.x + i * 13;
        const ly = w.y - 21;
        drawPixelBorderRect(ctx, lx, ly, 12, 20, i % 2 === 0 ? '#1e3a5f' : '#23436b', '#0f172a', '#38bdf8');
        pxRect(ctx, lx + 2, ly + 4, 8, 1, '#0f172a');
        pxRect(ctx, lx + 2, ly + 6, 8, 1, '#0f172a');
        pxRect(ctx, lx + 9, ly + 11, 1, 3, PAL.amber);
      }
    });

    // Piso quadriculado polido de corredor escolar
    drawTiledFloor(ctx, w, '#141b30', '#1b2440', 'rgba(7,11,20,0.55)', 16);

    // Faixa-guia central conectando Pátio → Terraço
    pxRect(ctx, w.x + 2, 148, w.w - 4, 10, '#16294a');
    for (let dx = w.x + 10; dx < w.x + w.w - 14; dx += 18) {
      pxRect(ctx, dx, 152, 8, 2, 'rgba(56,189,248,0.35)');
    }

    // Faixas verticais discretas apontando para as portas
    [128, 238, 348].forEach((px) => {
      pxRect(ctx, px - 12, w.y + 4, 24, 58, 'rgba(56,189,248,0.06)');
    });

    // Reflexos de luz fria no piso
    [95, 240, 385].forEach((lx) => {
      const g = ctx.createRadialGradient(lx, 120, 4, lx, 120, 58);
      g.addColorStop(0, 'rgba(56,189,248,0.12)');
      g.addColorStop(1, 'rgba(56,189,248,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(lx, 120, 58, 0, Math.PI * 2);
      ctx.fill();
    });

    // Pilar central polido
    drawPixelBorderRect(ctx, 224, 134, 32, 30, '#334155', '#0f172a', '#64748b');
    pxRect(ctx, 228, 141, 24, 2, PAL.cyan);
    pxRect(ctx, 230, 147, 20, 8, '#1e293b');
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
    pxRect(ctx, 108, 104, 3, 20, '#0284c7');
    pxRect(ctx, 238, 104, 3, 24, '#b45309');
    pxRect(ctx, 368, 104, 3, 20, '#047857');

    // Bancadas tecnológicas detalhadas (sobre obstáculos)
    [
      { x: 110, y: 120, w: 68, h: 22 },
      { x: 300, y: 120, w: 68, h: 22 },
    ].forEach((b, idx) => {
      pxRect(ctx, b.x + 2, b.y + 4, b.w, b.h, 'rgba(0,0,0,0.38)');
      drawPixelBorderRect(ctx, b.x, b.y, b.w, b.h, '#1e293b', '#0b1220', '#475569');
      // Monitores / osciloscópios
      pxRect(ctx, b.x + 6, b.y + 4, 16, 10, '#091521');
      pxRect(ctx, b.x + 8, b.y + 6, 12, 6, idx === 0 ? '#0ea5e9' : '#10b981');
      pxRect(ctx, b.x + 28, b.y + 4, 16, 10, '#091521');
      pxRect(ctx, b.x + 30, b.y + 6, 12, 6, '#38bdf8');
      pxRect(ctx, b.x + 50, b.y + 6, 12, 6, idx === 0 ? PAL.amber : PAL.cyanBright);
      // Teclados
      pxRect(ctx, b.x + 8, b.y + 16, 12, 3, '#64748b');
      pxRect(ctx, b.x + 30, b.y + 16, 12, 3, '#64748b');
    });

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

    // Dutos de fibra óptica no chão
    pxRect(ctx, 184, 108, 4, 100, 'rgba(56,189,248,0.22)');
    pxRect(ctx, 294, 108, 4, 100, 'rgba(167,139,250,0.22)');
    pxRect(ctx, 184, 168, 114, 4, 'rgba(16,185,129,0.2)');

    // Racks de servidor nas laterais (corredor frio) com LEDs piscando
    const racks = [
      { x: 100, y: 118, w: 32, h: 64 },
      { x: 348, y: 118, w: 32, h: 64 },
    ];
    racks.forEach((rk, riIdx) => {
      pxRect(ctx, rk.x + 3, rk.y + 4, rk.w, rk.h, 'rgba(0,0,0,0.5)');
      drawPixelBorderRect(ctx, rk.x, rk.y, rk.w, rk.h, '#0f172a', '#334155', '#475569');
      // 7 unidades de servidor (blades)
      for (let u = 0; u < 7; u++) {
        const uy = rk.y + 6 + u * 8;
        pxRect(ctx, rk.x + 3, uy, rk.w - 6, 6, '#1e293b');
        const blinkA = hash(u * 13 + riIdx * 7 + Math.floor(t * (3 + u * 0.4))) > 0.42;
        const blinkB = hash(u * 19 + riIdx * 5 + Math.floor(t * (4 + u * 0.3))) > 0.55;
        pxRect(ctx, rk.x + 5, uy + 2, 2, 2, blinkA ? PAL.emeraldBright : '#064e3b');
        pxRect(ctx, rk.x + 9, uy + 2, 2, 2, blinkB ? PAL.cyanBright : '#0c4a6e');
        if (u === 2 || u === 5) {
          pxRect(ctx, rk.x + 13, uy + 2, 2, 2, Math.sin(t * 6 + u) > 0.2 ? PAL.amber : '#78350f');
        }
        // Grelha de ventilação
        pxRect(ctx, rk.x + 18, uy + 2, 8, 2, '#0f172a');
      }
      // Halo frio do rack
      const rg = ctx.createRadialGradient(rk.x + rk.w / 2, rk.y + rk.h / 2, 6, rk.x + rk.w / 2, rk.y + rk.h / 2, 52);
      rg.addColorStop(0, 'rgba(56,189,248,0.12)');
      rg.addColorStop(1, 'rgba(56,189,248,0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(rk.x + rk.w / 2, rk.y + rk.h / 2, 52, 0, Math.PI * 2);
      ctx.fill();
    });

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

    // Prisma central (sobre obstáculo 220,132,40,32)
    const pg = ctx.createRadialGradient(240, 148, 4, 240, 148, 48);
    pg.addColorStop(0, 'rgba(244,114,182,0.26)');
    pg.addColorStop(0.5, 'rgba(56,189,248,0.14)');
    pg.addColorStop(1, 'rgba(56,189,248,0)');
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.arc(240, 148, 48, 0, Math.PI * 2);
    ctx.fill();

    drawPixelBorderRect(ctx, 222, 132, 36, 30, '#2e1a47', '#f472b6', '#bae6fd');
    pxRect(ctx, 232, 140, 16, 12, '#38bdf8');
    pxRect(ctx, 236, 143, 8, 6, PAL.white);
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
  // 5. DESTAQUES INTERATIVOS (Glow, cantoneiras & badge flutuante)
  // ───────────────────────────────────────────────────────────────────────────
  function drawInteractiveHighlight(ctx, obj, isHovered, isNextStep, time) {
    if (!obj) return;
    const t = time || 0;
    const pulse = (Math.sin(t * 4.5) + 1) * 0.5;
    const x = ri(obj.x);
    const y = ri(obj.y);
    const w = ri(obj.w || 24);
    const h = ri(obj.h || 24);

    // Determina estado e cor
    const isLocked = Boolean(obj.locked);
    const isSolved = Boolean(obj.solved);

    let accent = PAL.cyan;
    if (isLocked) accent = PAL.rose;
    else if (isSolved) accent = PAL.emeraldBright;
    else if (isNextStep) accent = PAL.amber;
    else if (obj.type === 'door') accent = PAL.emeraldBright;
    else if (obj.type === 'npc') accent = PAL.emeraldBright;

    // Só desenha anel completo se hover, próximo passo, trancado ou terminal ativo
    const showRing = isHovered || isNextStep || obj.type !== 'door' || isLocked;
    if (!showRing) return;

    ctx.save();

    // Brilho radial suave atrás do objeto
    if (isHovered || isNextStep) {
      const cx = x + w / 2;
      const cy = y + h / 2;
      const rad = Math.max(w, h) * 0.85 + pulse * 6;
      const rg = ctx.createRadialGradient(cx, cy, 2, cx, cy, rad);
      rg.addColorStop(0, isNextStep ? `rgba(251,191,36,${0.26 + pulse * 0.14})` : `rgba(56,189,248,${0.24 + pulse * 0.12})`);
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    // Cantoneiras pixeladas (estilo HUD tático)
    const pad = isHovered ? 3 + Math.round(pulse * 1.5) : 2;
    const len = Math.min(6, Math.max(4, ri(Math.min(w, h) * 0.28)));
    ctx.fillStyle = accent;
    ctx.globalAlpha = isHovered ? 0.98 : (isNextStep ? 0.72 + pulse * 0.28 : 0.45 + pulse * 0.22);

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

    // Faíscas em torno do próximo passo
    if (isNextStep || isHovered) {
      for (let i = 0; i < 2; i++) {
        const ang = t * 3 + i * Math.PI;
        const sx = ri(x + w / 2 + Math.cos(ang) * (w / 2 + 6));
        const sy = ri(y + h / 2 + Math.sin(ang) * (h / 2 + 4));
        pxRect(ctx, sx, sy, 2, 2, i === 0 ? PAL.amberSoft : PAL.white);
      }
    }

    ctx.globalAlpha = 1;

    // Ícone badge flutuante ('?', '!', '🔑', '🔒')
    let badge = obj.badge || obj.icon || '';
    if (!badge) {
      if (isLocked) badge = '🔒';
      else if (isNextStep) badge = '!';
      else if (obj.type === 'terminal' && !isSolved) badge = '?';
      else if (obj.type === 'door' && isHovered) badge = '🔑';
      else if (obj.type === 'npc' && isHovered) badge = '!';
    }

    if (badge) {
      const floatY = Math.sin(t * 5 + x * 0.1) * 2;
      const bx = ri(x + w / 2);
      const by = ri(y - 10 + floatY);
      const isKeyOrLock = badge === '🔑' || badge === '🔒';

      pxRect(ctx, bx - 6, by - 6, 12, 12, PAL.ink);
      pxRect(ctx, bx - 5, by - 5, 10, 10, isLocked ? '#7f1d1d' : (isNextStep ? '#78350f' : '#0f172a'));
      pxRect(ctx, bx - 5, by - 5, 10, 1, accent);

      ctx.font = isKeyOrLock ? '8px sans-serif' : 'bold 8px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = isLocked ? '#fecaca' : (isNextStep ? PAL.amberSoft : PAL.white);
      ctx.fillText(badge, bx, by + 0.5);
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
    drawInteractiveHighlight,
    drawTargetMarker,
    drawParticles,
  };
})(window);
