/* Crônicas do IFJC: O Despertar do Código
 * public/story-fx.js
 * Lightweight, accessible atmospheric Canvas VFX engine.
 * Public API: window.StoryFX = { init(canvasEl), setSceneBg(bg), burstArtifact(), burstConfetti(), triggerGlitch(durationMs), pulseClue(), destroy() }
 */
(() => {
  'use strict';

  const TAU = Math.PI * 2;
  const MAX_DPR = 2;
  const MAX_DT = 0.05;
  const MAX_BURST_PARTICLES = 260;
  const MAX_SHOCKWAVES = 16;
  const DEFAULT_GLITCH_MS = 320;
  const VALID_SCENES = new Set(['lab01', 'server', 'corridor', 'rooftop', 'rain']);

  const PALETTES = {
    lab01: {
      dust: ['#60a5fa', '#93c5fd', '#bae6fd', '#fbbf24', '#fde68a', '#fef3c7'],
      glyphs: ['#7dd3fc', '#93c5fd', '#fcd34d', '#e0f2fe'],
    },
    server: {
      lines: ['#22d3ee', '#06b6d4', '#34d399', '#10b981', '#67e8f9'],
      leds: ['#22d3ee', '#34d399', '#a7f3d0', '#67e8f9'],
    },
    corridor: {
      motes: ['#fbbf24', '#f59e0b', '#fde68a', '#fed7aa', '#fff7ed'],
      wisps: ['#fde68a', '#fbbf24', '#fed7aa'],
    },
    rooftop: {
      stars: ['#ffffff', '#fef9c3', '#dbeafe', '#fde68a', '#e0e7ff'],
      glints: ['#fef08a', '#67e8f9', '#ffffff', '#c4b5fd'],
    },
    rain: {
      streaks: ['#22d3ee', '#38bdf8', '#06b6d4', '#67e8f9', '#7dd3fc'],
      mist: ['#22d3ee', '#7dd3fc', '#e0f2fe'],
    },
    artifact: ['#fbbf24', '#fde047', '#fef08a', '#22d3ee', '#67e8f9', '#ffffff'],
    clue: ['#22d3ee', '#67e8f9', '#bae6fd', '#fde047', '#fbbf24', '#fef3c7'],
    confetti: ['#fbbf24', '#22d3ee', '#34d399', '#60a5fa', '#f472b6', '#a78bfa', '#f8fafc'],
  };

  const LAB_GLYPHS = ['<', '>', '0', '1'];

  // Internal module state
  let canvas = null;
  let ctx = null;
  let width = 0;
  let height = 0;
  let dpr = 1;
  let scene = 'lab01';

  let rafId = null;
  let lastTime = 0;
  let elapsed = 0;
  let initialized = false;
  let reducedMotion = false;
  let motionQuery = null;
  let resizeObserver = null;
  let shootingStarTimer = 0;

  let glitchRemaining = 0;
  let glitchDuration = 0;
  let glitchTimer = null;
  let glitchTarget = null;

  let ambientParticles = [];
  let burstParticles = [];
  let shockwaves = [];

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function clamp(val, min, max) {
    return val < min ? min : val > max ? max : val;
  }

  function normalizeScene(bg) {
    if (typeof bg !== 'string') return 'lab01';
    const key = bg.trim().toLowerCase();
    if (VALID_SCENES.has(key)) return key;
    if (key.includes('server') || key.includes('rack') || key.includes('data')) return 'server';
    if (key.includes('corridor') || key.includes('corredor') || key.includes('hall')) return 'corridor';
    if (key.includes('roof') || key.includes('terrac') || key.includes('sky')) return 'rooftop';
    if (key.includes('rain') || key.includes('chuva') || key.includes('storm') || key.includes('suspense') || key.includes('alley')) return 'rain';
    return 'lab01';
  }

  function densityScale() {
    if (!width || !height) return 1;
    const area = width * height;
    return clamp(area / (1280 * 720), 0.45, 1.35);
  }

  // ---- Ambient Particle Builders ----

  function createLabParticle(randomY) {
    const isGlyph = Math.random() < 0.28;
    const scale = isGlyph ? rand(10, 14) : rand(1.4, 3.2);
    return {
      kind: isGlyph ? 'glyph' : 'dust',
      char: isGlyph ? pick(LAB_GLYPHS) : '',
      x: rand(0, width),
      y: randomY ? rand(0, height) : height + rand(8, 36),
      vx: rand(-8, 8),
      vy: isGlyph ? rand(-24, -13) : rand(-18, -7),
      size: scale,
      color: isGlyph ? pick(PALETTES.lab01.glyphs) : pick(PALETTES.lab01.dust),
      alpha: isGlyph ? rand(0.18, 0.36) : rand(0.22, 0.62),
      phase: rand(0, TAU),
      sway: rand(8, 22),
      swaySpeed: rand(0.45, 1.1),
      twinkleSpeed: rand(1.2, 2.8),
    };
  }

  function createServerParticle(randomY) {
    const isLine = Math.random() < 0.58;
    if (isLine) {
      const length = rand(38, 120);
      return {
        kind: 'line',
        x: Math.floor(rand(0, width) / 14) * 14 + rand(-2, 2),
        y: randomY ? rand(-length, height + length) : -length - rand(0, 60),
        vy: rand(42, 110),
        length,
        width: Math.random() < 0.25 ? 2 : 1,
        color: pick(PALETTES.server.lines),
        alpha: rand(0.14, 0.34),
      };
    }
    return {
      kind: 'led',
      x: rand(0, width),
      y: rand(0, height),
      size: Math.random() < 0.4 ? 2.5 : 1.5,
      color: pick(PALETTES.server.leds),
      alpha: rand(0.12, 0.42),
      phase: rand(0, TAU),
      twinkleSpeed: rand(1.0, 3.2),
    };
  }

  function createCorridorParticle(randomX) {
    const isWisp = Math.random() < 0.24;
    if (isWisp) {
      return {
        kind: 'wisp',
        x: randomX ? rand(-80, width) : -rand(60, 140),
        y: rand(height * 0.08, height * 0.92),
        vx: rand(24, 54),
        vy: rand(-5, 5),
        length: rand(45, 110),
        amp: rand(3, 9),
        color: pick(PALETTES.corridor.wisps),
        alpha: rand(0.08, 0.2),
        phase: rand(0, TAU),
        speed: rand(0.8, 1.8),
      };
    }
    return {
      kind: 'mote',
      x: randomX ? rand(0, width) : -rand(10, 40),
      y: rand(0, height),
      vx: rand(10, 26),
      vy: rand(-8, 6),
      size: rand(1.5, 3.6),
      color: pick(PALETTES.corridor.motes),
      alpha: rand(0.22, 0.56),
      phase: rand(0, TAU),
      sway: rand(6, 16),
      swaySpeed: rand(0.6, 1.4),
    };
  }

  function createRooftopParticle() {
    const isGlint = Math.random() < 0.14;
    return {
      kind: isGlint ? 'glint' : 'star',
      x: rand(0, width),
      y: rand(0, height * (isGlint ? 0.68 : 0.82)),
      size: isGlint ? rand(5, 10) : rand(1, 2.6),
      color: isGlint ? pick(PALETTES.rooftop.glints) : pick(PALETTES.rooftop.stars),
      alpha: isGlint ? rand(0.35, 0.85) : rand(0.25, 0.9),
      phase: rand(0, TAU),
      twinkleSpeed: isGlint ? rand(0.8, 1.8) : rand(1.1, 3.4),
    };
  }

  function createShootingStar() {
    const startX = rand(width * 0.1, width * 0.82);
    const startY = rand(height * 0.04, height * 0.32);
    const speed = rand(260, 420);
    const angle = rand(0.35, 0.62);
    return {
      kind: 'shoot',
      x: startX,
      y: startY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 0,
      maxLife: rand(0.45, 0.85),
      length: rand(55, 95),
      color: Math.random() < 0.35 ? '#fef08a' : '#e0f2fe',
    };
  }

  function createRainParticle(randomY) {
    const isMist = Math.random() < 0.16;
    if (isMist) {
      return {
        kind: 'rainmist',
        x: rand(0, width),
        y: randomY ? rand(0, height) : -rand(6, 24),
        vx: rand(-22, -10),
        vy: rand(18, 42),
        size: rand(1.2, 2.4),
        color: pick(PALETTES.rain.mist),
        alpha: rand(0.14, 0.34),
        phase: rand(0, TAU),
        twinkleSpeed: rand(1.2, 2.6),
      };
    }
    const speed = rand(360, 620);
    // Subtle diagonal slant (~14–19 deg from vertical, drifting down-left)
    const slant = rand(0.24, 0.34);
    const length = rand(26, 64);
    return {
      kind: 'rain',
      x: randomY ? rand(-40, width + 80) : rand(-20, width + 180),
      y: randomY ? rand(-length, height) : -length - rand(0, 120),
      vx: -speed * slant,
      vy: speed,
      length,
      slant,
      width: Math.random() < 0.25 ? 1.5 : 1,
      color: pick(PALETTES.rain.streaks),
      alpha: rand(0.12, 0.32),
    };
  }

  function seedAmbient() {
    ambientParticles = [];
    shootingStarTimer = rand(3.5, 7.5);
    if (!width || !height) return;

    const factor = densityScale();
    if (scene === 'lab01') {
      const count = Math.round(52 * factor);
      for (let i = 0; i < count; i++) ambientParticles.push(createLabParticle(true));
    } else if (scene === 'server') {
      const count = Math.round(44 * factor);
      for (let i = 0; i < count; i++) ambientParticles.push(createServerParticle(true));
    } else if (scene === 'corridor') {
      const count = Math.round(40 * factor);
      for (let i = 0; i < count; i++) ambientParticles.push(createCorridorParticle(true));
    } else if (scene === 'rooftop') {
      const count = Math.round(64 * factor);
      for (let i = 0; i < count; i++) ambientParticles.push(createRooftopParticle());
    } else if (scene === 'rain') {
      const count = Math.min(Math.round(58 * factor), 74);
      for (let i = 0; i < count; i++) ambientParticles.push(createRainParticle(true));
    }
  }

  // ---- Drawing Helpers ----

  function drawFourPointStar(cx, cy, radius, color, alpha) {
    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);
    ctx.fillStyle = color;
    ctx.beginPath();
    const inner = radius * 0.24;
    for (let i = 0; i < 8; i++) {
      const r = i % 2 === 0 ? radius : inner;
      const a = (i * Math.PI) / 4;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function renderAmbient(dt, animate) {
    for (let i = ambientParticles.length - 1; i >= 0; i--) {
      const p = ambientParticles[i];

      if (p.kind === 'dust') {
        if (animate) {
          p.y += p.vy * dt;
          p.x += (p.vx + Math.sin(elapsed * p.swaySpeed + p.phase) * p.sway * 0.35) * dt;
          if (p.y < -12) Object.assign(p, createLabParticle(false));
          if (p.x < -12) p.x = width + 10;
          if (p.x > width + 12) p.x = -10;
        }
        const edgeFade = clamp(Math.min(p.y / 60, (height - p.y) / 60), 0.15, 1);
        const pulse = 0.7 + 0.3 * Math.sin(elapsed * p.twinkleSpeed + p.phase);
        ctx.save();
        ctx.globalAlpha = p.alpha * edgeFade * pulse;
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), Math.ceil(p.size), Math.ceil(p.size));
        ctx.restore();
      } else if (p.kind === 'glyph') {
        if (animate) {
          p.y += p.vy * dt;
          p.x += Math.sin(elapsed * p.swaySpeed + p.phase) * p.sway * 0.4 * dt;
          if (p.y < -20) {
            const next = createLabParticle(false);
            next.kind = 'glyph';
            next.char = pick(LAB_GLYPHS);
            next.size = rand(10, 14);
            Object.assign(p, next);
          }
        }
        const edgeFade = clamp(Math.min(p.y / 80, (height - p.y) / 70), 0, 1);
        ctx.save();
        ctx.globalAlpha = p.alpha * edgeFade;
        ctx.fillStyle = p.color;
        ctx.font = `bold ${Math.round(p.size)}px monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(p.char, Math.round(p.x), Math.round(p.y));
        ctx.restore();
      } else if (p.kind === 'line') {
        if (animate) {
          p.y += p.vy * dt;
          if (p.y - p.length > height + 20) {
            p.y = -rand(10, 80);
            p.x = Math.floor(rand(0, width) / 14) * 14 + rand(-2, 2);
          }
        }
        const grad = ctx.createLinearGradient(p.x, p.y - p.length, p.x, p.y);
        grad.addColorStop(0, 'rgba(34, 211, 238, 0)');
        grad.addColorStop(0.75, p.color);
        grad.addColorStop(1, '#e0f2fe');
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = grad;
        ctx.fillRect(Math.round(p.x), Math.round(p.y - p.length), p.width, Math.round(p.length));
        ctx.globalAlpha = clamp(p.alpha * 1.9, 0, 0.75);
        ctx.fillStyle = '#e0f2fe';
        ctx.fillRect(Math.round(p.x), Math.round(p.y) - 2, p.width, 2);
        ctx.restore();
      } else if (p.kind === 'led') {
        const pulse = animate ? 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(elapsed * p.twinkleSpeed + p.phase)) : 0.6;
        ctx.save();
        ctx.globalAlpha = p.alpha * pulse;
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), Math.ceil(p.size), Math.ceil(p.size));
        ctx.restore();
      } else if (p.kind === 'mote') {
        if (animate) {
          p.x += p.vx * dt;
          p.y += (p.vy + Math.sin(elapsed * p.swaySpeed + p.phase) * p.sway) * dt;
          if (p.x > width + 24) {
            p.x = -16;
            p.y = rand(0, height);
          }
          if (p.y < -16) p.y = height + 10;
          if (p.y > height + 16) p.y = -10;
        }
        const glow = 0.65 + 0.35 * Math.sin(elapsed * p.swaySpeed * 1.5 + p.phase);
        ctx.save();
        ctx.globalAlpha = p.alpha * glow;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 0.6, 0, TAU);
        ctx.fill();
        ctx.restore();
      } else if (p.kind === 'wisp') {
        if (animate) {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          if (p.x > width + p.length + 30) {
            p.x = -p.length - rand(20, 90);
            p.y = rand(height * 0.08, height * 0.92);
          }
        }
        const grad = ctx.createLinearGradient(p.x, p.y, p.x + p.length, p.y);
        grad.addColorStop(0, 'rgba(253, 230, 138, 0)');
        grad.addColorStop(0.5, p.color);
        grad.addColorStop(1, 'rgba(253, 230, 138, 0)');
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.quadraticCurveTo(
          p.x + p.length * 0.5,
          p.y + Math.sin(elapsed * p.speed + p.phase) * p.amp,
          p.x + p.length,
          p.y
        );
        ctx.stroke();
        ctx.restore();
      } else if (p.kind === 'star') {
        const twinkle = animate
          ? 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(elapsed * p.twinkleSpeed + p.phase))
          : 0.7;
        ctx.save();
        ctx.globalAlpha = p.alpha * twinkle;
        ctx.fillStyle = p.color;
        const s = Math.max(1, Math.round(p.size));
        ctx.fillRect(Math.round(p.x), Math.round(p.y), s, s);
        ctx.restore();
      } else if (p.kind === 'glint') {
        const twinkle = animate
          ? Math.max(0, Math.sin(elapsed * p.twinkleSpeed + p.phase))
          : 0.55;
        const pulse = Math.pow(twinkle, 1.6);
        if (pulse > 0.04) {
          drawFourPointStar(p.x, p.y, p.size * (0.55 + 0.55 * pulse), p.color, p.alpha * pulse);
        }
      } else if (p.kind === 'shoot') {
        if (animate) {
          p.life += dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          if (p.life >= p.maxLife) {
            ambientParticles.splice(i, 1);
            continue;
          }
        }
        const t = p.life / p.maxLife;
        const alpha = Math.sin(t * Math.PI) * 0.75;
        const mag = Math.hypot(p.vx, p.vy) || 1;
        const tx = p.x - (p.vx / mag) * p.length;
        const ty = p.y - (p.vy / mag) * p.length;
        const grad = ctx.createLinearGradient(tx, ty, p.x, p.y);
        grad.addColorStop(0, 'rgba(255, 255, 255, 0)');
        grad.addColorStop(1, p.color);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
        ctx.restore();
      } else if (p.kind === 'rain') {
        if (animate) {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          if (p.y - p.length > height + 20 || p.x < -80) {
            p.x = rand(-20, width + 180);
            p.y = -p.length - rand(0, 90);
          }
        }
        const tx = p.x + p.length * p.slant;
        const ty = p.y - p.length;
        const grad = ctx.createLinearGradient(tx, ty, p.x, p.y);
        grad.addColorStop(0, 'rgba(34, 211, 238, 0)');
        grad.addColorStop(0.7, p.color);
        grad.addColorStop(1, '#e0f2fe');
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.strokeStyle = grad;
        ctx.lineWidth = p.width;
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
        ctx.restore();
      } else if (p.kind === 'rainmist') {
        if (animate) {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          if (p.y > height + 12 || p.x < -12) {
            p.x = rand(0, width + 40);
            p.y = -rand(6, 24);
          }
        }
        const shimmer = animate
          ? 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(elapsed * p.twinkleSpeed + p.phase))
          : 0.65;
        ctx.save();
        ctx.globalAlpha = p.alpha * shimmer;
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), Math.ceil(p.size), Math.ceil(p.size));
        ctx.restore();
      }
    }

    if (scene === 'rooftop' && animate) {
      shootingStarTimer -= dt;
      if (shootingStarTimer <= 0) {
        ambientParticles.push(createShootingStar());
        shootingStarTimer = rand(4.5, 9.5);
      }
    }
  }

  function renderShockwaves(dt) {
    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const w = shockwaves[i];
      w.life += dt;
      if (w.life >= w.maxLife) {
        shockwaves.splice(i, 1);
        continue;
      }
      const progress = w.life / w.maxLife;
      const eased = 1 - Math.pow(1 - progress, 3);
      const radius = w.startRadius + (w.endRadius - w.startRadius) * eased;
      const baseAlpha = (1 - progress) * (w.alphaScale || 0.6);

      ctx.save();
      if (w.softGlow) {
        const innerR = Math.max(0, radius * 0.45);
        const grad = ctx.createRadialGradient(w.x, w.y, innerR, w.x, w.y, Math.max(1, radius));
        grad.addColorStop(0, 'rgba(34, 211, 238, 0)');
        grad.addColorStop(0.7, w.color);
        grad.addColorStop(1, 'rgba(253, 224, 71, 0)');
        ctx.globalAlpha = baseAlpha * 0.45;
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(w.x, w.y, radius, 0, TAU);
        ctx.fill();
      }
      ctx.globalAlpha = baseAlpha;
      ctx.strokeStyle = w.color;
      ctx.lineWidth = Math.max(1, (1 - progress) * (w.lineWidth || 3.5));
      ctx.beginPath();
      ctx.arc(w.x, w.y, radius, 0, TAU);
      ctx.stroke();
      ctx.restore();
    }
  }

  function renderBursts(dt) {
    for (let i = burstParticles.length - 1; i >= 0; i--) {
      const p = burstParticles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        burstParticles.splice(i, 1);
        continue;
      }

      const t = p.life / p.maxLife;

      if (p.kind === 'spark') {
        const drag = Math.pow(0.08, dt);
        p.vx *= drag;
        p.vy *= drag;
        p.vy += p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;

        const alpha = (1 - t) * (1 - t * 0.35);
        ctx.save();
        ctx.globalAlpha = clamp(alpha, 0, 1);
        if (p.shape === 'star') {
          drawFourPointStar(p.x, p.y, p.size * (1.1 - t * 0.5), p.color, alpha);
        } else if (p.shape === 'streak') {
          ctx.strokeStyle = p.color;
          ctx.lineWidth = Math.max(1, p.size * 0.55);
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - p.vx * 0.045, p.y - p.vy * 0.045);
          ctx.stroke();
        } else {
          const s = Math.max(2, Math.round(p.size * (1 - t * 0.35)));
          ctx.fillStyle = p.color;
          ctx.fillRect(Math.round(p.x - s / 2), Math.round(p.y - s / 2), s, s);
        }
        ctx.restore();
      } else if (p.kind === 'confetti') {
        p.vy += p.gravity * dt;
        p.vx *= Math.pow(0.55, dt);
        p.x += (p.vx + Math.sin(p.life * p.flutterSpeed + p.phase) * p.flutter) * dt;
        p.y += p.vy * dt;
        p.rot += p.rotSpeed * dt;

        const fadeOut = t > 0.72 ? (1 - t) / 0.28 : 1;
        const flip = Math.cos(p.life * p.flipSpeed + p.phase);
        const w = Math.max(2, Math.round(p.w));
        const h = Math.max(2, Math.round(p.h * Math.abs(flip)));

        ctx.save();
        ctx.globalAlpha = clamp(fadeOut * 0.95, 0, 1);
        ctx.translate(Math.round(p.x), Math.round(p.y));
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-Math.round(w / 2), -Math.round(h / 2), w, h);
        ctx.restore();
      }
    }
  }

  // ---- Glitch Overlay ----

  function clearGlitch() {
    if (glitchTimer !== null) {
      clearTimeout(glitchTimer);
      glitchTimer = null;
    }
    if (glitchTarget && glitchTarget.classList) {
      try {
        glitchTarget.classList.remove('fx-glitch');
      } catch (_) {}
    }
    glitchTarget = null;
    glitchRemaining = 0;
    glitchDuration = 0;
  }

  function renderGlitch(dt) {
    if (glitchRemaining <= 0) return;
    glitchRemaining = Math.max(0, glitchRemaining - dt);
    const intensity = glitchDuration > 0 ? clamp(glitchRemaining / glitchDuration, 0, 1) : 0;
    const strength = 0.35 + 0.65 * intensity;

    ctx.save();

    // Chromatic horizontal tear bars (cyan + magenta offset slices)
    const sliceCount = 3 + Math.floor(Math.random() * 4);
    for (let i = 0; i < sliceCount; i++) {
      const y = rand(0, height);
      const h = rand(2, 12);
      const offset = rand(-14, 14) * strength;
      ctx.globalAlpha = rand(0.08, 0.22) * strength;
      ctx.fillStyle = '#22d3ee';
      ctx.fillRect(offset, y, width, h);
      ctx.fillStyle = '#f472b6';
      ctx.fillRect(-offset, y + 1, width, Math.max(1, h * 0.7));
    }

    // Subtle scanline bands
    ctx.fillStyle = 'rgba(224, 242, 254, 0.08)';
    ctx.globalAlpha = 0.55 * strength;
    const step = 6;
    const yShift = Math.floor(Math.random() * step);
    for (let y = yShift; y < height; y += step) {
      ctx.fillRect(0, y, width, 1);
    }

    // Brief thin white digital noise bars
    const barCount = Math.floor(rand(1, 3));
    ctx.fillStyle = '#e0f2fe';
    for (let i = 0; i < barCount; i++) {
      const bx = rand(0, width * 0.65);
      const bw = rand(width * 0.12, width * 0.45);
      const by = rand(0, height);
      ctx.globalAlpha = rand(0.08, 0.22) * strength;
      ctx.fillRect(bx, by, bw, rand(1, 2.5));
    }

    ctx.restore();

    if (glitchRemaining <= 0) {
      clearGlitch();
    }
  }

  // ---- Loop & Sizing ----

  function renderFrame(dt, animate) {
    if (!ctx || !width || !height) return;
    ctx.clearRect(0, 0, width, height);

    const applyJitter = animate && glitchRemaining > 0;
    if (applyJitter) {
      const intensity = glitchDuration > 0 ? clamp(glitchRemaining / glitchDuration, 0, 1) : 0;
      const jitterX = Math.round(rand(-3, 3) * (0.4 + 0.6 * intensity));
      const jitterY = Math.round(rand(-1.5, 1.5) * (0.4 + 0.6 * intensity));
      ctx.save();
      ctx.translate(jitterX, jitterY);
    }

    renderAmbient(dt, animate);
    if (animate) {
      renderShockwaves(dt);
      renderBursts(dt);
    }

    if (applyJitter) {
      ctx.restore();
      renderGlitch(dt);
    }
  }

  function tick(now) {
    if (!initialized || reducedMotion || document.hidden) {
      rafId = null;
      return;
    }

    const dt = lastTime ? clamp((now - lastTime) / 1000, 0, MAX_DT) : 0.016;
    lastTime = now;
    elapsed += dt;

    try {
      renderFrame(dt, true);
    } catch (_) {
      // Never leak exceptions into the host game loop.
    }

    rafId = window.requestAnimationFrame(tick);
  }

  function startLoop() {
    if (!initialized || reducedMotion || document.hidden || rafId !== null) return;
    lastTime = 0;
    rafId = window.requestAnimationFrame(tick);
  }

  function stopLoop() {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function resize() {
    if (!canvas || !ctx) return;
    const rect = canvas.getBoundingClientRect();
    const nextW = Math.max(0, Math.round(rect.width || (canvas.parentElement ? canvas.parentElement.clientWidth : window.innerWidth)));
    const nextH = Math.max(0, Math.round(rect.height || (canvas.parentElement ? canvas.parentElement.clientHeight : window.innerHeight)));
    const nextDpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);

    if (nextW === width && nextH === height && nextDpr === dpr) return;

    width = nextW;
    height = nextH;
    dpr = nextDpr;

    canvas.width = Math.max(1, Math.round(width * dpr));
    canvas.height = Math.max(1, Math.round(height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    seedAmbient();
    if (reducedMotion) {
      renderFrame(0, false);
    }
  }

  function handleVisibilityChange() {
    if (!initialized) return;
    if (document.hidden) {
      stopLoop();
    } else if (!reducedMotion) {
      startLoop();
    }
  }

  function handleMotionChange(e) {
    reducedMotion = !!(e && e.matches);
    if (!initialized) return;
    if (reducedMotion) {
      stopLoop();
      clearGlitch();
      burstParticles = [];
      shockwaves = [];
      renderFrame(0, false);
    } else if (!document.hidden) {
      startLoop();
    }
  }

  // ---- Public API ----

  function destroy() {
    stopLoop();
    clearGlitch();

    if (resizeObserver) {
      try {
        resizeObserver.disconnect();
      } catch (_) {}
      resizeObserver = null;
    }

    if (typeof window !== 'undefined') {
      window.removeEventListener('resize', resize);
    }
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    }
    if (motionQuery) {
      try {
        if (motionQuery.removeEventListener) {
          motionQuery.removeEventListener('change', handleMotionChange);
        } else if (motionQuery.removeListener) {
          motionQuery.removeListener(handleMotionChange);
        }
      } catch (_) {}
      motionQuery = null;
    }

    if (ctx && width && height) {
      try {
        ctx.clearRect(0, 0, width, height);
      } catch (_) {}
    }

    ambientParticles = [];
    burstParticles = [];
    shockwaves = [];
    canvas = null;
    ctx = null;
    width = 0;
    height = 0;
    dpr = 1;
    lastTime = 0;
    elapsed = 0;
    initialized = false;
  }

  function init(canvasEl) {
    try {
      if (initialized) destroy();
      if (typeof window === 'undefined' || typeof document === 'undefined') return;

      const target =
        typeof canvasEl === 'string'
          ? document.querySelector(canvasEl)
          : canvasEl || document.getElementById('story-fx-canvas');

      if (!target || typeof target.getContext !== 'function') return;

      const context = target.getContext('2d');
      if (!context) return;

      canvas = target;
      ctx = context;
      initialized = true;

      if (window.matchMedia) {
        motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
        reducedMotion = !!motionQuery.matches;
        if (motionQuery.addEventListener) {
          motionQuery.addEventListener('change', handleMotionChange);
        } else if (motionQuery.addListener) {
          motionQuery.addListener(handleMotionChange);
        }
      } else {
        reducedMotion = false;
      }

      resize();

      if (typeof ResizeObserver !== 'undefined') {
        resizeObserver = new ResizeObserver(() => resize());
        resizeObserver.observe(canvas.parentElement || canvas);
      }
      window.addEventListener('resize', resize, { passive: true });
      document.addEventListener('visibilitychange', handleVisibilityChange);

      if (reducedMotion) {
        renderFrame(0, false);
      } else if (!document.hidden) {
        startLoop();
      }
    } catch (_) {
      destroy();
    }
  }

  function setSceneBg(bg) {
    try {
      const next = normalizeScene(bg);
      if (next === scene && ambientParticles.length > 0) return;
      scene = next;
      if (!initialized) return;
      seedAmbient();
      if (reducedMotion) {
        renderFrame(0, false);
      }
    } catch (_) {}
  }

  function burstArtifact() {
    try {
      if (!initialized || reducedMotion || !width || !height) return;

      const cx = width * 0.5;
      const cy = height * 0.42;

      shockwaves.push({
        x: cx,
        y: cy,
        startRadius: 8,
        endRadius: Math.min(width, height) * 0.24,
        color: '#fde047',
        life: 0,
        maxLife: 0.55,
      });
      shockwaves.push({
        x: cx,
        y: cy,
        startRadius: 4,
        endRadius: Math.min(width, height) * 0.16,
        color: '#22d3ee',
        life: 0,
        maxLife: 0.42,
      });

      const count = 48;
      for (let i = 0; i < count; i++) {
        const angle = (TAU * i) / count + rand(-0.18, 0.18);
        const speed = rand(70, 290);
        const roll = Math.random();
        burstParticles.push({
          kind: 'spark',
          shape: roll < 0.22 ? 'star' : roll < 0.62 ? 'streak' : 'pixel',
          x: cx + rand(-6, 6),
          y: cy + rand(-6, 6),
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          gravity: rand(35, 95),
          size: roll < 0.22 ? rand(6, 11) : rand(2.5, 5),
          color: pick(PALETTES.artifact),
          life: 0,
          maxLife: rand(0.55, 1.15),
        });
      }

      if (burstParticles.length > MAX_BURST_PARTICLES) {
        burstParticles.splice(0, burstParticles.length - MAX_BURST_PARTICLES);
      }
      if (shockwaves.length > MAX_SHOCKWAVES) {
        shockwaves.splice(0, shockwaves.length - MAX_SHOCKWAVES);
      }

      startLoop();
    } catch (_) {}
  }

  function burstConfetti() {
    try {
      if (!initialized || reducedMotion || !width || !height) return;

      const count = 90;
      const anchors = [width * 0.2, width * 0.5, width * 0.8];

      for (let i = 0; i < count; i++) {
        const fromSide = i < 45;
        const x = fromSide
          ? pick(anchors) + rand(-60, 60)
          : rand(width * 0.04, width * 0.96);
        const y = fromSide ? rand(height * 0.02, height * 0.2) : -rand(10, 120);

        burstParticles.push({
          kind: 'confetti',
          x,
          y,
          vx: fromSide ? rand(-130, 130) : rand(-45, 45),
          vy: fromSide ? rand(-160, -25) : rand(20, 100),
          gravity: rand(160, 290),
          w: Math.random() < 0.5 ? 6 : 8,
          h: Math.random() < 0.5 ? 4 : 6,
          color: pick(PALETTES.confetti),
          rot: rand(0, TAU),
          rotSpeed: rand(-6, 6),
          flipSpeed: rand(4, 10),
          flutter: rand(18, 48),
          flutterSpeed: rand(2.2, 5.0),
          phase: rand(0, TAU),
          life: 0,
          maxLife: rand(2.2, 3.8),
        });
      }

      if (burstParticles.length > MAX_BURST_PARTICLES) {
        burstParticles.splice(0, burstParticles.length - MAX_BURST_PARTICLES);
      }

      startLoop();
    } catch (_) {}
  }

  function triggerGlitch(durationMs) {
    try {
      if (!initialized || reducedMotion) return;

      const ms = typeof durationMs === 'number' && Number.isFinite(durationMs)
        ? clamp(durationMs, 60, 2500)
        : DEFAULT_GLITCH_MS;

      clearGlitch();

      glitchDuration = ms / 1000;
      glitchRemaining = glitchDuration;

      const target = (canvas && canvas.parentElement) || document.body;
      if (target && target.classList) {
        glitchTarget = target;
        target.classList.add('fx-glitch');
      }

      glitchTimer = setTimeout(() => {
        clearGlitch();
      }, ms);

      startLoop();
    } catch (_) {}
  }

  function pulseClue() {
    try {
      if (!initialized || reducedMotion || !width || !height) return;

      const cx = width * 0.5;
      const cy = height * 0.45;
      const baseRadius = Math.min(width, height);

      shockwaves.push({
        x: cx,
        y: cy,
        startRadius: 6,
        endRadius: baseRadius * 0.2,
        color: '#22d3ee',
        alphaScale: 0.48,
        lineWidth: 2.2,
        softGlow: true,
        life: 0,
        maxLife: 0.65,
      });
      shockwaves.push({
        x: cx,
        y: cy,
        startRadius: 4,
        endRadius: baseRadius * 0.13,
        color: '#fde047',
        alphaScale: 0.42,
        lineWidth: 1.8,
        softGlow: false,
        life: 0,
        maxLife: 0.48,
      });

      const count = 20;
      for (let i = 0; i < count; i++) {
        const angle = (TAU * i) / count + rand(-0.22, 0.22);
        const speed = rand(42, 135);
        const isStar = Math.random() < 0.42;
        burstParticles.push({
          kind: 'spark',
          shape: isStar ? 'star' : 'pixel',
          x: cx + rand(-4, 4),
          y: cy + rand(-4, 4),
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          gravity: rand(12, 36),
          size: isStar ? rand(4.5, 8) : rand(2, 3.6),
          color: pick(PALETTES.clue),
          life: 0,
          maxLife: rand(0.45, 0.85),
        });
      }

      if (burstParticles.length > MAX_BURST_PARTICLES) {
        burstParticles.splice(0, burstParticles.length - MAX_BURST_PARTICLES);
      }
      if (shockwaves.length > MAX_SHOCKWAVES) {
        shockwaves.splice(0, shockwaves.length - MAX_SHOCKWAVES);
      }

      startLoop();
    } catch (_) {}
  }

  if (typeof window !== 'undefined') {
    window.StoryFX = {
      init,
      setSceneBg,
      burstArtifact,
      burstConfetti,
      triggerGlitch,
      pulseClue,
      destroy,
    };
  }
})();
