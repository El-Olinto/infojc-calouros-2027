/**
 * 8-Bit Animated Pixel Art RPG Characters (12 Archetypes) + High-Res PNG & PDF Card Exporter
 * Crisp-edge pixel grid renderer (20x22) with 2-frame sprite animations matching personality poses.
 */

const BASE_PALETTE = {
  '#': '#141013', // Dark 8-bit outline
  'W': '#FFFFFF', // Pure white / highlight
  'K': '#0F172A', // Deep eye / shadow
  'S': '#F5C6A5', // Light skin
  's': '#D99B72', // Medium skin / shadow
  'T': '#C6865A', // Tan skin
  't': '#9A5B36', // Tan shadow
  'G': '#F8D872', // Gold light
  'g': '#CA8A04', // Gold dark
  'B': '#2563EB', // Blueprint blue
  'b': '#1E3A8A', // Dark blue
  'C': '#38BDF8', // Cyan glow
  'c': '#0284C7', // Cyan dark
  'R': '#EF4444', // Red / flame
  'r': '#991B1B', // Dark red
  'O': '#FB923C', // Orange
  'o': '#C2410C', // Dark orange
  'P': '#A78BFA', // Purple
  'p': '#5B21B6', // Dark purple
  'E': '#34D399', // Emerald
  'e': '#065F46', // Dark emerald
  'M': '#F472B6', // Magenta / pink
  'm': '#9D174D', // Dark magenta
  'Y': '#FACC15', // Bright yellow
  'N': '#78350F', // Brown / wood / hair
  'n': '#451A03', // Dark brown
  'L': '#CBD5E1', // Silver / metal
  'l': '#64748B', // Slate / dark metal
};

function renderGridRects(rows, palette, offsetX = 2, offsetY = 1) {
  const pal = { ...BASE_PALETTE, ...(palette || {}) };
  let rects = '';
  for (let y = 0; y < rows.length; y++) {
    const row = rows[y];
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      if (ch === '.' || !pal[ch]) {
        x++;
        continue;
      }
      let w = 1;
      while (x + w < row.length && row[x + w] === ch) w++;
      rects += `<rect x="${x + offsetX}" y="${y + offsetY}" width="${w}" height="1" fill="${pal[ch]}"/>`;
      x += w;
    }
  }
  return rects;
}

function buildPixelCharacterSvg(spec) {
  const f1 = renderGridRects(spec.frame1, spec.palette);
  const f2 = renderGridRects(spec.frame2 || spec.frame1, spec.palette);
  const accent = spec.border || '#F8D872';
  const bg1 = spec.bg1 || '#1B4EA3';
  const bg2 = spec.bg2 || '#0A1F4A';

  return `
    <svg class="px-avatar-svg px-anim-${spec.anim || 'bounce'}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" shape-rendering="crispEdges">
      <defs>
        <linearGradient id="pxbg-${spec.id}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${bg1}"/>
          <stop offset="100%" stop-color="${bg2}"/>
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="24" height="24" rx="4" fill="url(#pxbg-${spec.id})"/>
      <rect x="0.5" y="0.5" width="23" height="23" rx="3.5" fill="none" stroke="${accent}" stroke-width="1"/>
      <g class="px-frame-1">${f1}</g>
      <g class="px-frame-2">${f2}</g>
    </svg>`;
}

// 12 Unique 20x22 8-bit RPG Sprites (each with distinct silhouette, prop & 2-frame reaction)
const PIXEL_SPECS = {
  // 1. Criativo da Madrugada: gorro, fones dourados, pincel mágico & lua piscando
  criativo_madrugada: {
    id: 'criativo',
    border: '#F8D872',
    anim: 'bob',
    frame1: [
      '..............GG....',
      '.....######...G.....',
      '....#PPPPPP#........',
      '...#PPppppPP#.......',
      '..#G########G#......',
      '..#G#SSSSSS#G#......',
      '..#G#SKSSKS#G#......',
      '..#G#SSSSSS#G#......',
      '...##SsWWsS##.......',
      '....#BBBBBB#........',
      '...#BBGGGGbb#..G....',
      '..#S#BBBBBB#S#.N....',
      '..#S#BBbbBB#S#N#....',
      '...##BBBBBB###N#....',
      '....#bBBBBb#..#.....',
      '....#b#..#b#........',
      '....#n#..#n#........',
      '....###..###........',
    ],
    frame2: [
      '.............GGG....',
      '.....######...G.....',
      '....#PPPPPP#........',
      '...#PPppppPP#.......',
      '..#G########G#......',
      '..#G#SSSSSS#G#......',
      '..#G#SKSSKS#G#......',
      '..#G#SSSSSS#G#......',
      '...##SsWWsS##.......',
      '....#BBBBBB#..C.....',
      '...#BBGGGGbb#.G.....',
      '..#S#BBBBBB#S#N.....',
      '..#S#BBbbBB#S#N#....',
      '...##BBBBBB###.#....',
      '....#bBBBBb#........',
      '....#b#..#b#........',
      '....#n#..#n#........',
      '....###..###........',
    ],
  },

  // 2. Resolvedor de B.O.: capuz azul, visor neon & chave/escudo com faísca
  resolvedor_bo: {
    id: 'resolvedor',
    border: '#60A5FA',
    anim: 'bob',
    frame1: [
      '.....######.........',
      '....#BBBBBB#....Y...',
      '...#BBbbbbBB#..Y....',
      '...#B######B#.......',
      '...#B#CCCC#B#.......',
      '...#B#KCCK#B#.......',
      '...#B#ssss#B#.......',
      '....##sWWs##........',
      '...#bbbbbbbb#.......',
      '..#B#bCCCCb#B#......',
      '..#s#bbbbbb#s#LL....',
      '...##bbbbbb##LlL....',
      '....#b#..#b#..L.....',
      '....#l#..#l#........',
      '....#K#..#K#........',
      '....###..###........',
    ],
    frame2: [
      '.....######....Y....',
      '....#BBBBBB#..Y.Y...',
      '...#BBbbbbBB#.......',
      '...#B######B#.......',
      '...#B#CCCC#B#.......',
      '...#B#CKKC#B#.......',
      '...#B#ssss#B#.......',
      '....##sWWs##........',
      '...#bbbbbbbb#..LL...',
      '..#B#bCCCCb#B#LlL...',
      '..#s#bbbbbb#s#.L....',
      '...##bbbbbb##.......',
      '....#b#..#b#........',
      '....#l#..#l#........',
      '....#K#..#K#........',
      '....###..###........',
    ],
  },

  // 3. Estrategista do Grupo: óculos dourados, capa azul-marinho & pergaminho apontando
  estrategista: {
    id: 'estrategista',
    border: '#34D399',
    anim: 'bob',
    frame1: [
      '.....######.........',
      '....#nnnnnn#........',
      '...#nnNNNNnn#.......',
      '...#TTTTTTTT#.......',
      '...#TGGTTGGT#.......',
      '...#TGKTTGKT#.......',
      '...#TTTTTTTT#.......',
      '....#TtWWtT#........',
      '..##bBBBBBBb##......',
      '.#b#bBGGGGbb#W#.....',
      '.#b#bBBBBBBb#W#.....',
      '..#T#bBBBBb##W#.....',
      '....#bBBBBb#........',
      '....#b#..#b#........',
      '....#n#..#n#........',
      '....###..###........',
    ],
    frame2: [
      '.....######.........',
      '....#nnnnnn#........',
      '...#nnNNNNnn#.......',
      '...#TTTTTTTT#...G...',
      '...#TGGTTGGT#..#T#..',
      '...#TGKTTGKT#..#B#..',
      '...#TTTTTTTT#..#b#..',
      '....#TtWWtT#..#b#...',
      '..##bBBBBBBb##b#....',
      '.#b#bBGGGGbb##......',
      '.#b#bBBBBBBb#W#.....',
      '..#T#bBBBBb##W#.....',
      '....#bBBBBb#........',
      '....#b#..#b#........',
      '....#n#..#n#........',
      '....###..###........',
    ],
  },

  // 4. Curioso Sem Freio: explorador com jaqueta laranja e tocha acesa (como na ref!)
  curioso_sem_freio: {
    id: 'curioso',
    border: '#FB923C',
    anim: 'bounce',
    frame1: [
      '...............Y....',
      '.....######...ORO...',
      '....#GGGGGG#..ROR...',
      '...#GNNNNNNG#..N....',
      '...#SSSSSSSS#..N....',
      '...#SKSSSSKS#..N....',
      '...#SSSSSSSS#.#S#...',
      '....#SsWWsS#..#O#...',
      '...#OOOOOOOO##O#....',
      '..#O#OOYYOO#OO#.....',
      '..#S#OoOOoO#........',
      '...##OOOOOO#........',
      '....#b#..#b#........',
      '....#n#..#n#........',
      '....###..###........',
    ],
    frame2: [
      '..............RYR...',
      '.....######...OYO...',
      '....#GGGGGG#..ROR...',
      '...#GNNNNNNG#..N....',
      '...#SSSSSSSS#..N....',
      '...#SKSSSSKS#.#S#...',
      '...#SSSSSSSS#.#O#...',
      '....#SsWWsS#.#O#....',
      '...#OOOOOOOO#O#.....',
      '..#O#OOYYOO##.......',
      '..#S#OoOOoO#........',
      '...##OOOOOO#........',
      '....#b#..#b#........',
      '....#n#..#n#........',
      '....###..###........',
    ],
  },

  // 5. Mente Analítica: BRAÇOS CRUZADOS, expressão séria/crítica e manto índigo
  mente_analitica: {
    id: 'analitica',
    border: '#A78BFA',
    anim: 'serious',
    frame1: [
      '.....######.........',
      '....#KKKKKK#........',
      '...#KKppppKK#.......',
      '...#TTTTTTTT#.......',
      '...#TKTTTTKT#.......',
      '...#TTTTTTTT#.......',
      '...#TTK##KTT#.......',
      '....#TTTTTT#........',
      '...#pppppppp#.......',
      '..#p#pPPPPp#p#......',
      '..#p#SSSSSS#p#......',
      '..#p#pSSSSp#p#......',
      '...##pppppp##.......',
      '....#pPPPPp#........',
      '....#K#..#K#........',
      '....###..###........',
    ],
    frame2: [
      '.....######.........',
      '....#KKKKKK#........',
      '...#KKppppKK#.......',
      '...#TTTTTTTT#.......',
      '...#T######T#.......',
      '...#TTTTTTTT#.......',
      '...#TTK##KTT#.......',
      '....#TTTTTT#........',
      '...#pppppppp#.......',
      '..#p#pPPPPp#p#......',
      '..#p#SSSSSS#p#......',
      '..#p#pSSSSp#p#......',
      '...##pppppp##.......',
      '....#pPPPPp#........',
      '....#K#..#K#........',
      '....###..###........',
    ],
  },

  // 6. Comunicador da Turma: DANDO TCHAU SORRINDO PRA TELA + estrelinha/nota!
  comunicador: {
    id: 'comunicador',
    border: '#F472B6',
    anim: 'bounce',
    frame1: [
      '..#S#...............',
      '..#S#..######.......',
      '..#M#.#NNNNNN#......',
      '...#M##SSSSSS#......',
      '....#M#SKSSKS#......',
      '.....##SSSSSS#......',
      '......#SsWWsS#..G...',
      '.....#MMMMMMMM#.....',
      '....#m#MMGGMM#M#....',
      '.......#MMMM#.#S#...',
      '.......#mMMm#..#....',
      '.......#b##b#.......',
      '.......#K##K#.......',
      '.......######.......',
    ],
    frame2: [
      '....#S#.............',
      '....#S#..######.....',
      '....#M#.#NNNNNN#..G.',
      '.....#M##SSSSSS#....',
      '......#M#SKSSKS#....',
      '.......##SSSSSS#....',
      '........#SsWWsS#....',
      '.......#MMMMMMMM#...',
      '......#m#MMGGMM#M#..',
      '.........#MMMM#.#S#.',
      '.........#mMMm#..#..',
      '.........#b##b#.....',
      '.........#K##K#.....',
      '.........######.....',
    ],
  },

  // 7. Competitivo do Café & Foco: faixa na testa + caneca de café soltando fumaça
  cafe_e_foco: {
    id: 'cafe',
    border: '#FBBF24',
    anim: 'bob',
    frame1: [
      '.....######.........',
      '....#KKKKKK#........',
      '...#GGGGGGGG#.......',
      '...#SSSSSSSS#...W...',
      '...#SKSSSSKS#..W....',
      '...#SSSSSSSS#.......',
      '....#S####S#..###...',
      '...#bbbbbbbb#.#W#...',
      '..#b#bGGGGbb#.#n#...',
      '..#S#bbbbbbb#.#n#...',
      '...##bbbbbbb####....',
      '....#b#..#b#........',
      '....#K#..#K#........',
      '....###..###........',
    ],
    frame2: [
      '.....######.........',
      '....#KKKKKK#...W....',
      '...#GGGGGGGG#...W...',
      '...#SSSSSSSS#.......',
      '...#SKSSSSKS#..W....',
      '...#SSSSSSSS#.......',
      '....#S####S#..###...',
      '...#bbbbbbbb#.#W#...',
      '..#b#bGGGGbb#.#n#...',
      '..#S#bbbbbbb#.#n#...',
      '...##bbbbbbb####....',
      '....#b#..#b#........',
      '....#K#..#K#........',
      '....###..###........',
    ],
  },

  // 8. Guardião Empático: capa esmeralda + coração pixelado pulsando
  guardiao_empatico: {
    id: 'guardiao',
    border: '#34D399',
    anim: 'bob',
    frame1: [
      '.....######.........',
      '....#NNNNNN#........',
      '...#SSSSSSSS#.......',
      '...#SKSSSSKS#.......',
      '...#SSSSSSSS#..RR.RR',
      '....#SsWWsS#...RRRRR',
      '...#EEEEEEEE#...RRR.',
      '..#e#EEGGEE#e#...R..',
      '..#S#EEEEEE#S#......',
      '...##eEEEEe##.......',
      '....#eEEEEe#........',
      '....#n#..#n#........',
      '....###..###........',
    ],
    frame2: [
      '.....######.........',
      '....#NNNNNN#...RR.RR',
      '...#SSSSSSSS#..RRRRR',
      '...#SKSSSSKS#...RRR.',
      '...#SSSSSSSS#....R..',
      '....#SsWWsS#........',
      '...#EEEEEEEE#.......',
      '..#e#EEGGEE#e#......',
      '..#S#EEEEEE#S#......',
      '...##eEEEEe##.......',
      '....#eEEEEe#........',
      '....#n#..#n#........',
      '....###..###........',
    ],
  },

  // 9. Espírito Livre: bandana vermelha, mochila & piscadinha tranquila
  espirito_livre: {
    id: 'livre',
    border: '#38BDF8',
    anim: 'sway',
    frame1: [
      '.....######.........',
      '....#RRRRRR#........',
      '...#RrRRRRrR#.......',
      '...#TTTTTTTT#.......',
      '...#TKTTTTKT#.......',
      '...#TTTTTTTT#.......',
      '....#TtWWtT#........',
      '..#n#CCCCCC#........',
      '.#n##CCYYCC#C#......',
      '.#n#T#CCCC#T#.......',
      '..###CCCCCC#........',
      '....#n#..#n#........',
      '....#K#..#K#........',
      '....###..###........',
    ],
    frame2: [
      '.....######.........',
      '....#RRRRRR#........',
      '...#RrRRRRrR#.......',
      '...#TTTTTTTT#.......',
      '...#TKTTTT#T#.......',
      '...#TTTTTTTT#.......',
      '....#TtWWtT#........',
      '..#n#CCCCCC#........',
      '.#n##CCYYCC#C#......',
      '.#n#T#CCCC#T#.......',
      '..###CCCCCC#........',
      '....#n#..#n#........',
      '....#K#..#K#........',
      '....###..###........',
    ],
  },

  // 10. Perfeccionista Silencioso: monóculo/óculos, roupa preto-e-ouro, BRAÇOS CRUZADOS exigente
  perfeccionista: {
    id: 'perfeccionista',
    border: '#E6B641',
    anim: 'serious',
    frame1: [
      '.....######.........',
      '....#nnnnnn#........',
      '...#SSSSSSSS#.......',
      '...#SKSSSGGS#.......',
      '...#SSSSSGKS#.......',
      '...#SS####SS#.......',
      '....#SSSSSS#........',
      '...#KKKKKKKK#.......',
      '..#K#KGGGGK#K#......',
      '..#K#SSSSSS#K#......',
      '..#K#KSSSSK#K#......',
      '...##KKKKKK##.......',
      '....#l#..#l#........',
      '....#K#..#K#........',
      '....###..###........',
    ],
    frame2: [
      '.....######.........',
      '....#nnnnnn#........',
      '...#SSSSSSSS#.......',
      '...#SKSSSWGS#.......',
      '...#SSSSSGKS#.......',
      '...#SS####SS#.......',
      '....#SSSSSS#........',
      '...#KKKKKKKK#.......',
      '..#K#KGGGGK#K#......',
      '..#K#SSSSSS#K#......',
      '..#K#KSSSSK#K#......',
      '...##KKKKKK##.......',
      '....#l#..#l#........',
      '....#K#..#K#........',
      '....###.###.........',
    ],
  },

  // 11. Visionário Idealista: chapéu de mago & cajado com cristal flutuante (como na ref!)
  visionario: {
    id: 'visionario',
    border: '#67E8F9',
    anim: 'bob',
    frame1: [
      '.......##...........',
      '......#bb#..........',
      '.....#BBBB#.....C...',
      '....#GGGGGG#...CCC..',
      '..##########....C...',
      '...#TTTTTTTT#...N...',
      '...#TKTTTTKT#...N...',
      '...#TTTTTTTT#..#T#..',
      '....#TtWWtT#...#N#..',
      '...#BBBBBBBB#..#N#..',
      '..#T#bBGGbb#B##N#...',
      '...##BBBBBB##..N....',
      '....#bBBBBb#...N....',
      '....#bBBBBb#........',
      '....###..###........',
    ],
    frame2: [
      '.......##.......G...',
      '......#bb#.....CCC..',
      '.....#BBBB#....CWC..',
      '....#GGGGGG#....C...',
      '..##########....N...',
      '...#TTTTTTTT#...N...',
      '...#TKTTTTKT#...N...',
      '...#TTTTTTTT#..#T#..',
      '....#TtWWtT#...#N#..',
      '...#BBBBBBBB#..#N#..',
      '..#T#bBGGbb#B##N#...',
      '...##BBBBBB##..N....',
      '....#bBBBBb#...N....',
      '....#bBBBBb#........',
      '....###..###........',
    ],
  },

  // 12. Diplomata / Ponte: túnica ciano-dourada e aceno cordial equilibrado
  diplomata: {
    id: 'diplomata',
    border: '#2DD4BF',
    anim: 'bob',
    frame1: [
      '.....######.........',
      '....#NNNNNN#........',
      '...#SSSSSSSS#.......',
      '...#SKSSSSKS#.......',
      '...#SSSSSSSS#..#S#..',
      '....#SsWWsS#...#c#..',
      '...#CCCCCCCC#.#c#...',
      '..#S#CCGGCC#c##.....',
      '..#c#CCCCCC#........',
      '...##cCCCCc#........',
      '....#cCCCCc#........',
      '....#b#..#b#........',
      '....###..###........',
    ],
    frame2: [
      '.....######.........',
      '....#NNNNNN#...G....',
      '...#SSSSSSSS#.#S#...',
      '...#SKSSSSKS#.#c#...',
      '...#SSSSSSSS#.#c#...',
      '....#SsWWsS#.#c#....',
      '...#CCCCCCCC##......',
      '..#S#CCGGCC#........',
      '..#c#CCCCCC#........',
      '...##cCCCCc#........',
      '....#cCCCCc#........',
      '....#b#..#b#........',
      '....###..###........',
    ],
  },
};

const CHARACTER_SVGS = Object.fromEntries(
  Object.entries(PIXEL_SPECS).map(([key, spec]) => [key, buildPixelCharacterSvg(spec)])
);

// Mapa pronto para receber os PNGs 8-bit aprovados individualmente em /assets/avatars/
const CUSTOM_AVATAR_PNGS = {
  criativo_madrugada: '/assets/avatars/criativo_madrugada.png',
  resolvedor_bo: '/assets/avatars/resolvedor_bo.png',
  estrategista: '/assets/avatars/estrategista.png',
  curioso_sem_freio: '/assets/avatars/curioso_sem_freio.png',
  mente_analitica: '/assets/avatars/mente_analitica.png',
  comunicador: '/assets/avatars/comunicador.png',
  cafe_e_foco: '/assets/avatars/cafe_e_foco.png',
  guardiao_empatico: '/assets/avatars/guardiao_empatico.png',
  espirito_livre: '/assets/avatars/espirito_livre.png',
  perfeccionista: '/assets/avatars/perfeccionista.png',
  visionario: '/assets/avatars/visionario.png',
  diplomata: '/assets/avatars/diplomata.png',
};

const CUSTOM_AVATAR_GIFS = {
  criativo_madrugada: '/assets/avatars/criativo_madrugada_anim.gif',
  resolvedor_bo: '/assets/avatars/resolvedor_bo_anim.gif',
  estrategista: '/assets/avatars/estrategista_anim.gif',
  curioso_sem_freio: '/assets/avatars/curioso_sem_freio_anim.gif',
  mente_analitica: '/assets/avatars/mente_analitica_anim.gif',
  comunicador: '/assets/avatars/comunicador_anim.gif',
  cafe_e_foco: '/assets/avatars/cafe_e_foco_anim.gif',
  guardiao_empatico: '/assets/avatars/guardiao_empatico_anim.gif',
  espirito_livre: '/assets/avatars/espirito_livre_anim.gif',
  perfeccionista: '/assets/avatars/perfeccionista_anim.gif',
  visionario: '/assets/avatars/visionario_anim.gif',
  diplomata: '/assets/avatars/diplomata_anim.gif',
};

function getCharacterSvg(key) {
  const animSrc = CUSTOM_AVATAR_GIFS[key] || CUSTOM_AVATAR_PNGS[key];
  if (animSrc) {
    return `<img class="px-avatar-svg" src="${animSrc}" alt="${key}" />`;
  }
  return CHARACTER_SVGS[key] || CHARACTER_SVGS.criativo_madrugada;
}

function getCharacterDataUrl(key) {
  if (CUSTOM_AVATAR_PNGS[key]) {
    return CUSTOM_AVATAR_PNGS[key];
  }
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

  // 1. Blueprint Royal Blue Background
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

  ctx.fillStyle = '#F8D872';
  ctx.font = '700 24px "Space Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillText('INFOJC 2027.1 • EXAME DE ARQUÉTIPO', W - 54, 44);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#E6B641';
  ctx.font = '900 44px "Space Mono", monospace';
  ctx.fillText('</>', 62, 138);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.textAlign = 'right';
  ctx.fillText('{ }', W - 62, 138);

  // 4. 8-Bit Pixel Art Character (crisp edges)
  const avatarImg = await loadImage(getCharacterDataUrl(personality.key));
  const avSize = 300;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 28;
  ctx.shadowOffsetY = 10;
  ctx.drawImage(avatarImg, (W - avSize) / 2, 108, avSize, avSize);
  ctx.restore();

  // 5. Code Pill
  ctx.textAlign = 'center';
  const codeText = personality.code || 'LAUDO OFICIAL • PYTHOS ORÁCULO';
  ctx.font = '700 21px "Space Mono", monospace';
  const codeW = Math.min(W - 120, ctx.measureText(codeText).width + 52);
  drawRoundedRect(ctx, (W - codeW) / 2, 438, codeW, 44, 8);
  ctx.fillStyle = '#E6B641';
  ctx.fill();
  ctx.fillStyle = '#0B1E45';
  ctx.fillText(codeText, W / 2, 468);

  // 6. Student Name / Nickname
  const displayName = profile.apelido
    ? `${profile.nome} (${profile.apelido})`
    : profile.nome;
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 40px "Poppins", sans-serif';
  const nameLines = wrapText(ctx, displayName.toUpperCase(), W - 120).slice(0, 2);
  let y = 538;
  for (const line of nameLines) {
    ctx.fillText(line, W / 2, y);
    y += 48;
  }

  ctx.fillStyle = '#B9D2FF';
  ctx.font = '600 21px "Space Mono", monospace';
  ctx.fillText('ARQUÉTIPO REVELADO PELO PYTHOS:', W / 2, y + 8);
  y += 66;

  // 7. Personality Title (Gold)
  ctx.fillStyle = '#F8D872';
  ctx.font = '900 50px "Poppins", sans-serif';
  const titleLines = wrapText(ctx, personality.title, W - 110).slice(0, 2);
  for (const line of titleLines) {
    ctx.fillText(line, W / 2, y);
    y += 58;
  }

  // 8. Luz & Sombra Box
  const boxX = 72;
  const boxW = W - 144;
  const boxY = y + 8;
  ctx.font = '500 24px "Poppins", sans-serif';
  const luzText = personality.luz ? `✦ LUZ: ${personality.luz}` : `“${personality.study}”`;
  const sombraText = personality.sombra ? `⚑ SOMBRA: ${personality.sombra}` : '';
  const luzLines = wrapText(ctx, luzText, boxW - 70);
  const sombraLines = sombraText ? wrapText(ctx, sombraText, boxW - 70) : [];
  const totalLines = luzLines.length + sombraLines.length;
  const boxH = Math.max(220, totalLines * 34 + (sombraLines.length ? 84 : 60));

  drawRoundedRect(ctx, boxX, boxY, boxW, boxH, 20);
  ctx.fillStyle = 'rgba(7, 20, 48, 0.82)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(230, 182, 65, 0.65)';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#E6B641';
  ctx.fillRect(boxX + 20, boxY + 24, 8, boxH - 48);

  ctx.textAlign = 'left';
  let sy = boxY + 52;
  ctx.fillStyle = '#F1F5F9';
  for (const line of luzLines) {
    ctx.fillText(line, boxX + 46, sy);
    sy += 34;
  }
  if (sombraLines.length) {
    sy += 14;
    ctx.fillStyle = '#FCA5A5';
    for (const line of sombraLines) {
      ctx.fillText(line, boxX + 46, sy);
      sy += 34;
    }
  }

  // 9. Traits & Info Footer
  let ty = boxY + boxH + 42;
  const traits = Array.isArray(personality.traits) ? personality.traits : [];
  if (traits.length) {
    ctx.textAlign = 'center';
    ctx.font = '700 20px "Space Mono", monospace';
    ctx.fillStyle = '#F8D872';
    ctx.fillText(traits.map((t) => `✦ ${t}`).join('   '), W / 2, ty);
    ty += 40;
  }

  const metaParts = [profile.area_interesse, profile.cidade].filter(Boolean);
  if (metaParts.length) {
    ctx.textAlign = 'center';
    ctx.font = '600 22px "Poppins", sans-serif';
    ctx.fillStyle = '#DBEAFE';
    ctx.fillText(metaParts.join('  •  '), W / 2, ty);
  }

  // 10. Bottom Lineage Strip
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

function buildPdfFromJpeg(jpegBytes, imgW, imgH) {
  const pageW = 595.28;
  const pageH = (pageW * imgH) / imgW;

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
