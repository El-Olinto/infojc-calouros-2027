/**
 * 2D SVG Characters for the 7 INFOJC Personalities + High-Res PNG & PDF Card Exporter
 * Matches the Grid SEMADEC / INFOJC 2027.1 Blueprint Blue & Gold Visual Identity.
 */

const CHARACTER_SVGS = {
  criativo_madrugada: `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180">
      <defs>
        <linearGradient id="bg1" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#1E4FA3"/><stop offset="100%" stop-color="#0D2554"/>
        </linearGradient>
      </defs>
      <circle cx="90" cy="90" r="86" fill="url(#bg1)" stroke="#E6B641" stroke-width="5"/>
      <path d="M142 36 A14 14 0 1 1 128 24 A10 10 0 1 0 142 36 Z" fill="#F8D872"/>
      <polygon points="36,42 39,49 46,52 39,55 36,62 33,55 26,52 33,49" fill="#FFFFFF"/>
      <!-- Shoulders -->
      <path d="M36 168 C42 132 62 124 90 124 C118 124 138 132 144 168 Z" fill="#2563EB"/>
      <path d="M68 126 L90 146 L112 126" fill="none" stroke="#F8D872" stroke-width="5" stroke-linecap="round"/>
      <!-- Neck & Head -->
      <rect x="78" y="108" width="24" height="22" rx="10" fill="#F1C29B"/>
      <circle cx="90" cy="84" r="34" fill="#F6CCA8"/>
      <!-- Hair (stylish wave) -->
      <path d="M54 80 C52 46 76 38 100 42 C122 46 128 62 126 82 C118 66 106 60 88 60 C72 60 62 68 54 80 Z" fill="#1E1B4B"/>
      <path d="M62 56 C76 44 106 46 118 62" fill="none" stroke="#6366F1" stroke-width="3" stroke-linecap="round"/>
      <!-- Headphones -->
      <path d="M52 82 C52 48 128 48 128 82" fill="none" stroke="#E6B641" stroke-width="6"/>
      <rect x="44" y="72" width="14" height="26" rx="7" fill="#E6B641"/>
      <rect x="122" y="72" width="14" height="26" rx="7" fill="#E6B641"/>
      <!-- Eyes & Smile -->
      <circle cx="77" cy="86" r="4.2" fill="#0F172A"/>
      <circle cx="103" cy="86" r="4.2" fill="#0F172A"/>
      <circle cx="78.5" cy="84.5" r="1.4" fill="#FFFFFF"/>
      <circle cx="104.5" cy="84.5" r="1.4" fill="#FFFFFF"/>
      <path d="M78 100 Q90 110 102 100" fill="none" stroke="#9A4E2A" stroke-width="3.2" stroke-linecap="round"/>
      <!-- Paint/pen badge -->
      <circle cx="132" cy="136" r="16" fill="#E6B641" stroke="#0D2554" stroke-width="3"/>
      <path d="M126 142 L138 130 M134 128 L140 134" stroke="#0D2554" stroke-width="3" stroke-linecap="round"/>
    </svg>`,

  resolvedor_bo: `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180">
      <defs>
        <linearGradient id="bg2" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#1A4C9E"/><stop offset="100%" stop-color="#0B224B"/>
        </linearGradient>
      </defs>
      <circle cx="90" cy="90" r="86" fill="url(#bg2)" stroke="#60A5FA" stroke-width="5"/>
      <!-- Lightning spark -->
      <polygon points="142,26 128,48 138,48 130,66 150,42 139,42" fill="#F8D872"/>
      <!-- Hoodie -->
      <path d="M36 168 C42 130 62 122 90 122 C118 122 138 130 144 168 Z" fill="#0F2C67"/>
      <path d="M68 124 L90 150 L112 124" fill="#1D4ED8"/>
      <line x1="82" y1="138" x2="82" y2="158" stroke="#F8D872" stroke-width="3" stroke-linecap="round"/>
      <line x1="98" y1="138" x2="98" y2="158" stroke="#F8D872" stroke-width="3" stroke-linecap="round"/>
      <!-- Neck & Head -->
      <rect x="78" y="108" width="24" height="22" rx="10" fill="#D99B72"/>
      <circle cx="90" cy="84" r="34" fill="#E3A982"/>
      <!-- Spiky confident hair -->
      <path d="M56 76 C56 48 76 40 94 42 L106 36 L112 46 C122 52 126 64 124 78 C114 62 72 60 56 76 Z" fill="#18181B"/>
      <!-- Cool visor sunglasses -->
      <rect x="61" y="75" width="26" height="16" rx="5" fill="#0F172A" stroke="#60A5FA" stroke-width="2.5"/>
      <rect x="93" y="75" width="26" height="16" rx="5" fill="#0F172A" stroke="#60A5FA" stroke-width="2.5"/>
      <line x1="87" y1="82" x2="93" y2="82" stroke="#60A5FA" stroke-width="2.5"/>
      <line x1="66" y1="79" x2="74" y2="87" stroke="#93C5FD" stroke-width="2" stroke-linecap="round"/>
      <line x1="98" y1="79" x2="106" y2="87" stroke="#93C5FD" stroke-width="2" stroke-linecap="round"/>
      <!-- Confident smirk -->
      <path d="M80 101 Q94 107 104 98" fill="none" stroke="#7C3A1D" stroke-width="3.2" stroke-linecap="round"/>
      <!-- Shield check badge -->
      <circle cx="132" cy="136" r="16" fill="#60A5FA" stroke="#0B224B" stroke-width="3"/>
      <path d="M124 136 L130 142 L141 130" fill="none" stroke="#0B224B" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,

  estrategista: `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180">
      <defs>
        <linearGradient id="bg3" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#17448E"/><stop offset="100%" stop-color="#0B244F"/>
        </linearGradient>
      </defs>
      <circle cx="90" cy="90" r="86" fill="url(#bg3)" stroke="#34D399" stroke-width="5"/>
      <!-- Shirt + blazer -->
      <path d="M36 168 C42 130 62 122 90 122 C118 122 138 130 144 168 Z" fill="#1E3A8A"/>
      <polygon points="74,122 90,152 106,122" fill="#F8FAFC"/>
      <polygon points="86,128 94,128 92,150 88,150" fill="#E6B641"/>
      <!-- Neck & Head -->
      <rect x="78" y="108" width="24" height="22" rx="10" fill="#C6865A"/>
      <circle cx="90" cy="84" r="34" fill="#D19468"/>
      <!-- Neat bob/side hair -->
      <path d="M54 84 C52 48 74 38 92 40 C114 42 128 56 126 84 C120 66 106 58 90 58 C74 58 62 66 54 84 Z" fill="#271B15"/>
      <!-- Smart round glasses -->
      <circle cx="76" cy="85" r="11" fill="rgba(255,255,255,0.16)" stroke="#F8D872" stroke-width="3"/>
      <circle cx="104" cy="85" r="11" fill="rgba(255,255,255,0.16)" stroke="#F8D872" stroke-width="3"/>
      <line x1="87" y1="85" x2="93" y2="85" stroke="#F8D872" stroke-width="3"/>
      <circle cx="76" cy="85" r="3.6" fill="#0F172A"/>
      <circle cx="104" cy="85" r="3.6" fill="#0F172A"/>
      <path d="M79 101 Q90 109 101 101" fill="none" stroke="#6B3418" stroke-width="3" stroke-linecap="round"/>
      <!-- Clipboard badge -->
      <circle cx="132" cy="136" r="16" fill="#34D399" stroke="#0B244F" stroke-width="3"/>
      <rect x="125" y="128" width="14" height="16" rx="2" fill="#0B244F"/>
      <line x1="128" y1="133" x2="136" y2="133" stroke="#34D399" stroke-width="2"/>
      <line x1="128" y1="138" x2="136" y2="138" stroke="#34D399" stroke-width="2"/>
    </svg>`,

  curioso_sem_freio: `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180">
      <defs>
        <linearGradient id="bg4" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#1D4D9F"/><stop offset="100%" stop-color="#0E2656"/>
        </linearGradient>
      </defs>
      <circle cx="90" cy="90" r="86" fill="url(#bg4)" stroke="#FB923C" stroke-width="5"/>
      <!-- Idea bulb spark -->
      <circle cx="138" cy="42" r="10" fill="#F8D872"/>
      <line x1="138" y1="24" x2="138" y2="28" stroke="#F8D872" stroke-width="3" stroke-linecap="round"/>
      <line x1="152" y1="36" x2="156" y2="34" stroke="#F8D872" stroke-width="3" stroke-linecap="round"/>
      <!-- Jacket -->
      <path d="M36 168 C42 130 62 122 90 122 C118 122 138 130 144 168 Z" fill="#FB923C"/>
      <path d="M72 124 L90 154 L108 124" fill="#0F172A"/>
      <!-- Neck & Head -->
      <rect x="78" y="108" width="24" height="22" rx="10" fill="#F0BE98"/>
      <circle cx="90" cy="85" r="34" fill="#F7C9A6"/>
      <!-- Beanie -->
      <path d="M54 74 C56 40 124 40 126 74 Z" fill="#E6B641"/>
      <rect x="52" y="68" width="76" height="12" rx="6" fill="#D19D2B"/>
      <circle cx="90" cy="40" r="7" fill="#F8D872"/>
      <!-- Wide excited eyes -->
      <circle cx="76" cy="88" r="5" fill="#0F172A"/>
      <circle cx="104" cy="88" r="5" fill="#0F172A"/>
      <circle cx="78" cy="86" r="1.8" fill="#FFFFFF"/>
      <circle cx="106" cy="86" r="1.8" fill="#FFFFFF"/>
      <!-- Big curious grin -->
      <path d="M76 101 Q90 114 104 101 Z" fill="#FFFFFF" stroke="#8C4220" stroke-width="2.5"/>
      <!-- Magnifier badge -->
      <circle cx="132" cy="136" r="16" fill="#FB923C" stroke="#0E2656" stroke-width="3"/>
      <circle cx="130" cy="134" r="6" fill="none" stroke="#0E2656" stroke-width="3"/>
      <line x1="135" y1="139" x2="140" y2="144" stroke="#0E2656" stroke-width="3" stroke-linecap="round"/>
    </svg>`,

  mente_analitica: `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180">
      <defs>
        <linearGradient id="bg5" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#193F85"/><stop offset="100%" stop-color="#0B1B40"/>
        </linearGradient>
      </defs>
      <circle cx="90" cy="90" r="86" fill="url(#bg5)" stroke="#A78BFA" stroke-width="5"/>
      <!-- Constellation nodes -->
      <circle cx="36" cy="52" r="4" fill="#A78BFA"/>
      <circle cx="52" cy="36" r="3" fill="#F8D872"/>
      <line x1="36" y1="52" x2="52" y2="36" stroke="#A78BFA" stroke-width="2"/>
      <!-- Turtleneck -->
      <path d="M36 168 C42 130 62 122 90 122 C118 122 138 130 144 168 Z" fill="#312E81"/>
      <rect x="74" y="114" width="32" height="16" rx="6" fill="#4338CA"/>
      <!-- Head -->
      <circle cx="90" cy="84" r="34" fill="#B57A52"/>
      <!-- Curly/textured crown hair -->
      <path d="M54 78 C50 56 64 40 90 40 C116 40 130 56 126 78 C118 62 104 58 90 58 C76 58 62 62 54 78 Z" fill="#181210"/>
      <!-- Rectangular sleek glasses -->
      <rect x="63" y="77" width="23" height="15" rx="3" fill="rgba(167,139,250,0.2)" stroke="#E2E8F0" stroke-width="2.6"/>
      <rect x="94" y="77" width="23" height="15" rx="3" fill="rgba(167,139,250,0.2)" stroke="#E2E8F0" stroke-width="2.6"/>
      <line x1="86" y1="84" x2="94" y2="84" stroke="#E2E8F0" stroke-width="2.6"/>
      <circle cx="75" cy="84.5" r="3.4" fill="#0F172A"/>
      <circle cx="105" cy="84.5" r="3.4" fill="#0F172A"/>
      <!-- Calm knowing smile -->
      <path d="M81 101 Q90 106 99 101" fill="none" stroke="#4A2511" stroke-width="3" stroke-linecap="round"/>
      <!-- Nodes badge -->
      <circle cx="132" cy="136" r="16" fill="#A78BFA" stroke="#0B1B40" stroke-width="3"/>
      <circle cx="126" cy="136" r="3" fill="#0B1B40"/>
      <circle cx="138" cy="131" r="3" fill="#0B1B40"/>
      <circle cx="138" cy="141" r="3" fill="#0B1B40"/>
      <line x1="126" y1="136" x2="138" y2="131" stroke="#0B1B40" stroke-width="2"/>
      <line x1="126" y1="136" x2="138" y2="141" stroke="#0B1B40" stroke-width="2"/>
    </svg>`,

  comunicador: `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180">
      <defs>
        <linearGradient id="bg6" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#1D4CA0"/><stop offset="100%" stop-color="#0E2556"/>
        </linearGradient>
      </defs>
      <circle cx="90" cy="90" r="86" fill="url(#bg6)" stroke="#F472B6" stroke-width="5"/>
      <!-- Speech bubble -->
      <rect x="122" y="28" width="32" height="22" rx="8" fill="#F472B6"/>
      <polygon points="128,48 122,58 136,50" fill="#F472B6"/>
      <circle cx="132" cy="39" r="2.2" fill="#FFFFFF"/>
      <circle cx="138" cy="39" r="2.2" fill="#FFFFFF"/>
      <circle cx="144" cy="39" r="2.2" fill="#FFFFFF"/>
      <!-- Shirt -->
      <path d="M36 168 C42 130 62 122 90 122 C118 122 138 130 144 168 Z" fill="#EC4899"/>
      <path d="M68 124 Q90 144 112 124" fill="none" stroke="#F8D872" stroke-width="5" stroke-linecap="round"/>
      <!-- Neck & Head -->
      <rect x="78" y="108" width="24" height="22" rx="10" fill="#E3A47B"/>
      <circle cx="90" cy="84" r="34" fill="#EDB189"/>
      <!-- Voluminous hair -->
      <path d="M52 88 C46 52 68 36 90 38 C114 36 134 52 128 88 C122 68 110 58 90 58 C70 58 58 68 52 88 Z" fill="#3B1D12"/>
      <!-- Happy eyes & big warm smile -->
      <path d="M70 84 Q76 78 82 84" fill="none" stroke="#0F172A" stroke-width="3.4" stroke-linecap="round"/>
      <path d="M98 84 Q104 78 110 84" fill="none" stroke="#0F172A" stroke-width="3.4" stroke-linecap="round"/>
      <circle cx="67" cy="93" r="4.5" fill="rgba(244,114,182,0.45)"/>
      <circle cx="113" cy="93" r="4.5" fill="rgba(244,114,182,0.45)"/>
      <path d="M75 98 Q90 114 105 98 Z" fill="#FFFFFF" stroke="#8C3E1E" stroke-width="2.5"/>
      <!-- Mic badge -->
      <circle cx="132" cy="136" r="16" fill="#F472B6" stroke="#0E2556" stroke-width="3"/>
      <rect x="128" y="126" width="8" height="13" rx="4" fill="#0E2556"/>
      <path d="M124 136 A8 8 0 0 0 140 136" fill="none" stroke="#0E2556" stroke-width="2.5"/>
    </svg>`,

  cafe_e_foco: `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180">
      <defs>
        <linearGradient id="bg7" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#17448E"/><stop offset="100%" stop-color="#0A1E45"/>
        </linearGradient>
      </defs>
      <circle cx="90" cy="90" r="86" fill="url(#bg7)" stroke="#FBBF24" stroke-width="5"/>
      <!-- Star aura -->
      <polygon points="40,36 43,44 51,47 43,50 40,58 37,50 29,47 37,44" fill="#F8D872"/>
      <!-- Varsity jacket -->
      <path d="M36 168 C42 130 62 122 90 122 C118 122 138 130 144 168 Z" fill="#0F2C67"/>
      <path d="M74 123 L90 148 L106 123" fill="#FBBF24"/>
      <!-- Neck & Head -->
      <rect x="78" y="108" width="24" height="22" rx="10" fill="#D4956A"/>
      <circle cx="90" cy="84" r="34" fill="#DFA278"/>
      <!-- Hair + focus headband -->
      <path d="M56 76 C56 46 74 38 90 38 C106 38 124 46 124 76 Z" fill="#1C1917"/>
      <rect x="55" y="64" width="70" height="10" rx="4" fill="#E6B641"/>
      <!-- Determined eyebrows & eyes -->
      <line x1="68" y1="78" x2="82" y2="81" stroke="#1C1917" stroke-width="3.2" stroke-linecap="round"/>
      <line x1="112" y1="78" x2="98" y2="81" stroke="#1C1917" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="76" cy="87" r="4" fill="#0F172A"/>
      <circle cx="104" cy="87" r="4" fill="#0F172A"/>
      <path d="M79 102 Q90 109 101 101" fill="none" stroke="#6B3418" stroke-width="3.2" stroke-linecap="round"/>
      <!-- Coffee cup badge -->
      <circle cx="132" cy="136" r="16" fill="#FBBF24" stroke="#0A1E45" stroke-width="3"/>
      <rect x="124" y="131" width="13" height="12" rx="2" fill="#0A1E45"/>
      <path d="M137 133 H140 A3 3 0 0 1 140 139 H137" fill="none" stroke="#0A1E45" stroke-width="2.2"/>
    </svg>`,
};

function getCharacterSvg(key) {
  return CHARACTER_SVGS[key] || CHARACTER_SVGS.criativo_madrugada;
}

function getCharacterDataUrl(key) {
  const svg = getCharacterSvg(key).trim();
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function wrapText(ctx, text, maxWidth) {
  const words = String(text || '').split(/\s+/);
  const lines = [];
  let cur = '';
  for (const w of words) {
    const test = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && cur) {
      lines.push(cur);
      cur = w;
    } else {
      cur = test;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

async function renderPersonalityCardCanvas(profile, personality) {
  const W = 1080;
  const H = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // 1. Blueprint Royal Blue Background (Grid SEMADEC identity)
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#1B4EA3');
  bg.addColorStop(0.55, '#143B80');
  bg.addColorStop(1, '#0C2452');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // 2. Technical Square Grid
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.11)';
  ctx.lineWidth = 1.5;
  const step = 45;
  for (let x = 0; x <= W; x += step) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
  }
  for (let y = 0; y <= H; y += step) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }

  // 3. Top Gold Speed Bar
  ctx.fillStyle = '#E6B641';
  ctx.fillRect(0, 28, 250, 14);
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(266 + i * 24, 28);
    ctx.lineTo(280 + i * 24, 28);
    ctx.lineTo(270 + i * 24, 42);
    ctx.lineTo(256 + i * 24, 42);
    ctx.closePath();
    ctx.fill();
  }

  // Top Header Text
  ctx.fillStyle = '#F8D872';
  ctx.font = '700 24px "Space Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillText('INFOJC 2027.1 • IFRN JOÃO CÂMARA', W - 54, 44);

  // Decorative </> and { }
  ctx.textAlign = 'left';
  ctx.fillStyle = '#E6B641';
  ctx.font = '900 44px "Space Mono", monospace';
  ctx.fillText('</>', 62, 138);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.textAlign = 'right';
  ctx.fillText('{ }', W - 62, 138);

  // 4. Character 2D Illustration
  const avatarImg = await loadImage(getCharacterDataUrl(personality.key));
  const avSize = 310;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 32;
  ctx.shadowOffsetY = 12;
  ctx.drawImage(avatarImg, (W - avSize) / 2, 110, avSize, avSize);
  ctx.restore();

  // 5. Study Code Pill
  ctx.textAlign = 'center';
  const codeText = personality.code || 'LAUDO OFICIAL • INFOJC 2027';
  ctx.font = '700 22px "Space Mono", monospace';
  const codeW = Math.min(W - 120, ctx.measureText(codeText).width + 52);
  drawRoundedRect(ctx, (W - codeW) / 2, 452, codeW, 46, 8);
  ctx.fillStyle = '#E6B641';
  ctx.fill();
  ctx.fillStyle = '#0B1E45';
  ctx.fillText(codeText, W / 2, 483);

  // 6. Student Name / Nickname
  const displayName = profile.apelido
    ? `${profile.nome} (${profile.apelido})`
    : profile.nome;
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 42px "Poppins", sans-serif';
  const nameLines = wrapText(ctx, displayName.toUpperCase(), W - 120).slice(0, 2);
  let y = 556;
  for (const line of nameLines) {
    ctx.fillText(line, W / 2, y);
    y += 50;
  }

  // Subtitle "É OFICIALMENTE:"
  ctx.fillStyle = '#B9D2FF';
  ctx.font = '600 22px "Space Mono", monospace';
  ctx.fillText('PERSONALIDADE OFICIAL NA TURMA:', W / 2, y + 12);
  y += 72;

  // 7. Personality Title (Gold)
  ctx.fillStyle = '#F8D872';
  ctx.font = '900 54px "Poppins", sans-serif';
  const titleLines = wrapText(ctx, personality.title, W - 110).slice(0, 2);
  for (const line of titleLines) {
    ctx.fillText(line, W / 2, y);
    y += 62;
  }

  // 8. Scientific Study Box
  const boxX = 72;
  const boxW = W - 144;
  const boxY = y + 10;
  ctx.font = '500 27px "Poppins", sans-serif';
  const studyLines = wrapText(ctx, `“${personality.study}”`, boxW - 70);
  const boxH = Math.max(210, studyLines.length * 38 + 64);

  drawRoundedRect(ctx, boxX, boxY, boxW, boxH, 20);
  ctx.fillStyle = 'rgba(7, 20, 48, 0.78)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(230, 182, 65, 0.65)';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Left gold bar inside box
  ctx.fillStyle = '#E6B641';
  ctx.fillRect(boxX + 20, boxY + 24, 8, boxH - 48);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#F1F5F9';
  let sy = boxY + 58;
  for (const line of studyLines) {
    ctx.fillText(line, boxX + 46, sy);
    sy += 38;
  }

  // 9. Traits & Info Footer
  let ty = boxY + boxH + 46;
  const traits = Array.isArray(personality.traits) ? personality.traits : [];
  if (traits.length) {
    ctx.textAlign = 'center';
    ctx.font = '700 21px "Space Mono", monospace';
    ctx.fillStyle = '#F8D872';
    ctx.fillText(traits.map((t) => `✦ ${t}`).join('   '), W / 2, ty);
    ty += 44;
  }

  const metaParts = [profile.area_interesse, profile.cidade].filter(Boolean);
  if (metaParts.length) {
    ctx.textAlign = 'center';
    ctx.font = '600 23px "Poppins", sans-serif';
    ctx.fillStyle = '#DBEAFE';
    ctx.fillText(metaParts.join('  •  '), W / 2, ty);
  }

  // 10. Bottom Lineage Strip (from Grid SEMADEC)
  ctx.fillStyle = 'rgba(6, 16, 40, 0.85)';
  ctx.fillRect(0, H - 82, W, 82);
  ctx.textAlign = 'center';
  ctx.font = '700 22px "Space Mono", monospace';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText('INFO 2024.1 + INFO 2025.1 + INFO 2026.1M + INFO 2026.1V + ', W / 2 - 78, H - 34);
  ctx.fillStyle = '#E6B641';
  ctx.textAlign = 'left';
  ctx.fillText('INFO 2027.1', W / 2 + 290, H - 34);

  return canvas;
}

function slugifyName(name) {
  return String(name || 'calouro')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '') || 'calouro';
}

async function downloadCardPng(profile, personality) {
  const canvas = await renderPersonalityCardCanvas(profile, personality);
  const link = document.createElement('a');
  link.download = `infojc-2027-${slugifyName(profile.nome)}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

/**
 * Pure-JS valid single-page PDF 1.4 generator embedding a JPEG image from the Canvas.
 * Works 100% offline with zero external CDN dependencies.
 */
function buildPdfFromJpeg(jpegBytes, imgW, imgH) {
  const pageW = 595.28; // A4 width in pt
  const pageH = (pageW * imgH) / imgW; // Exact 4:5 aspect fit

  const enc = new TextEncoder();
  const chunks = [];
  const offsets = [0];
  let length = 0;

  const pushStr = (s) => {
    const b = enc.encode(s);
    chunks.push(b);
    length += b.length;
  };
  const pushBytes = (b) => {
    chunks.push(b);
    length += b.length;
  };
  const startObj = (id) => {
    offsets[id] = length;
    pushStr(`${id} 0 obj\n`);
  };

  pushStr('%PDF-1.4\n%\xFF\xFF\xFF\xFF\n');

  startObj(1);
  pushStr('<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

  startObj(2);
  pushStr('<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');

  startObj(3);
  pushStr(
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW.toFixed(2)} ${pageH.toFixed(2)}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n`
  );

  startObj(4);
  pushStr(
    `<< /Type /XObject /Subtype /Image /Width ${imgW} /Height ${imgH} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`
  );
  pushBytes(jpegBytes);
  pushStr('\nendstream\nendobj\n');

  const contentStream = `q\n${pageW.toFixed(2)} 0 0 ${pageH.toFixed(2)} 0 0 cm\n/Im0 Do\nQ\n`;
  startObj(5);
  pushStr(`<< /Length ${contentStream.length} >>\nstream\n${contentStream}endstream\nendobj\n`);

  const xrefStart = length;
  pushStr('xref\n0 6\n0000000000 65535 f \n');
  for (let i = 1; i <= 5; i++) {
    pushStr(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`);
  }
  pushStr(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`);

  return new Blob(chunks, { type: 'application/pdf' });
}

async function downloadCardPdf(profile, personality) {
  const canvas = await renderPersonalityCardCanvas(profile, personality);
  const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
  const b64 = dataUrl.split(',')[1];
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);

  const blob = buildPdfFromJpeg(bytes, canvas.width, canvas.height);
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.download = `infojc-2027-${slugifyName(profile.nome)}.pdf`;
  link.href = url;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

window.INFOJC_CHARS = {
  getCharacterSvg,
  getCharacterDataUrl,
  downloadCardPng,
  downloadCardPdf,
};
