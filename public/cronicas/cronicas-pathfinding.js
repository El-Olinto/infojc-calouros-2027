/**
 * Crônicas do IFJC — Smart Pathfinding & Navigation (Canvas 2D 480x270)
 * Módulo standalone expondo `window.CronicasPath`:
 *  - buildGrid(room, cellSize, opts)
 *  - findNearestWalkable(grid, col, row)
 *  - findPath(room, startX, startY, goalX, goalY, opts)
 *  - drawPathBreadcrumbs(ctx, path, pathIndex, time, opts)
 *
 * Recursos:
 *  - A* em grade 8-direcional sem corte de quina diagonal (corner-cutting).
 *  - Padding configurável do jogador para nunca enroscar em mesas, racks ou paredes.
 *  - BFS radial automático quando o clique cai dentro de obstáculo/parede/porta.
 *  - Suavização de rota via line-of-sight (string pulling).
 *  - Migalhas de pão pixeladas e pulsantes para feedback visual 8-bit.
 */
(function (global) {
  'use strict';

  const VIRTUAL_W = 480;
  const VIRTUAL_H = 270;
  const DEFAULT_CELL_SIZE = 10; // 480/10 = 48, 270/10 = 27
  const DEFAULT_PADDING = 6;
  const SQRT2 = Math.SQRT2;

  const DIRS_8 = [
    { dc: 1, dr: 0, cost: 1, diag: false },
    { dc: -1, dr: 0, cost: 1, diag: false },
    { dc: 0, dr: 1, cost: 1, diag: false },
    { dc: 0, dr: -1, cost: 1, diag: false },
    { dc: 1, dr: 1, cost: SQRT2, diag: true },
    { dc: -1, dr: 1, cost: SQRT2, diag: true },
    { dc: 1, dr: -1, cost: SQRT2, diag: true },
    { dc: -1, dr: -1, cost: SQRT2, diag: true },
  ];

  const DIRS_4 = DIRS_8.slice(0, 4);

  /**
   * Min-heap binário simples para o conjunto aberto do A*.
   */
  class MinHeap {
    constructor() {
      this.items = [];
    }

    get size() {
      return this.items.length;
    }

    push(node) {
      const items = this.items;
      items.push(node);
      let i = items.length - 1;
      while (i > 0) {
        const p = (i - 1) >> 1;
        if (items[p].f <= items[i].f) break;
        const tmp = items[p];
        items[p] = items[i];
        items[i] = tmp;
        i = p;
      }
    }

    pop() {
      const items = this.items;
      if (items.length === 0) return null;
      const top = items[0];
      const last = items.pop();
      if (items.length > 0) {
        items[0] = last;
        let i = 0;
        const n = items.length;
        while (true) {
          const l = (i << 1) + 1;
          const r = l + 1;
          let smallest = i;
          if (l < n && items[l].f < items[smallest].f) smallest = l;
          if (r < n && items[r].f < items[smallest].f) smallest = r;
          if (smallest === i) break;
          const tmp = items[smallest];
          items[smallest] = items[i];
          items[i] = tmp;
          i = smallest;
        }
      }
      return top;
    }
  }

  /**
   * Verifica se um ponto (x, y) está em área bloqueada (fora de `room.walkable`
   * ou dentro de qualquer retângulo em `room.walls` / `room.obstacles`)
   * considerando o padding de raio do jogador.
   */
  function isPointBlocked(room, x, y, padding) {
    if (!room) return false;
    const pad = typeof padding === 'number' ? padding : DEFAULT_PADDING;

    if (room.walkable) {
      const w = room.walkable;
      const padLeft = Math.max(pad, 2);
      const padRight = Math.max(pad, 2);
      const padTop = Math.max(pad, 4);
      const padBottom = Math.max(pad, 2);
      if (
        x < w.x + padLeft ||
        x > w.x + w.w - padRight ||
        y < w.y + padTop ||
        y > w.y + w.h - padBottom
      ) {
        return true;
      }
    } else if (x < pad || x > VIRTUAL_W - pad || y < pad || y > VIRTUAL_H - pad) {
      return true;
    }

    if (Array.isArray(room.walls)) {
      for (let i = 0; i < room.walls.length; i++) {
        const wall = room.walls[i];
        if (
          x > wall.x - pad &&
          x < wall.x + wall.w + pad &&
          y > wall.y - pad &&
          y < wall.y + wall.h + pad
        ) {
          return true;
        }
      }
    }

    if (Array.isArray(room.obstacles)) {
      for (let i = 0; i < room.obstacles.length; i++) {
        const obs = room.obstacles[i];
        if (
          x > obs.x - pad &&
          x < obs.x + obs.w + pad &&
          y > obs.y - pad &&
          y < obs.y + obs.h + pad
        ) {
          return true;
        }
      }
    }

    return false;
  }

  /**
   * Constrói a grade de navegação para uma sala.
   *
   * @param {object} room - Objeto da sala (`walkable`, `walls`, `obstacles`).
   * @param {number} [cellSize=10] - Tamanho da célula em pixels lógicos.
   * @param {object} [opts] - Opções adicionais (`padding`, `width`, `height`).
   */
  function buildGrid(room, cellSize = DEFAULT_CELL_SIZE, opts = {}) {
    const cs = Math.max(4, Number(cellSize) || DEFAULT_CELL_SIZE);
    const width = Number(opts.width) || VIRTUAL_W;
    const height = Number(opts.height) || VIRTUAL_H;
    const padding = typeof opts.padding === 'number' ? opts.padding : DEFAULT_PADDING;

    const cols = Math.ceil(width / cs);
    const rows = Math.ceil(height / cs);
    const blocked = new Uint8Array(cols * rows);

    for (let r = 0; r < rows; r++) {
      const cy = r * cs + cs * 0.5;
      for (let c = 0; c < cols; c++) {
        const cx = c * cs + cs * 0.5;
        if (isPointBlocked(room, cx, cy, padding)) {
          blocked[r * cols + c] = 1;
        }
      }
    }

    return {
      cols,
      rows,
      cellSize: cs,
      width,
      height,
      padding,
      room,
      blocked,
      inBounds(c, r) {
        return c >= 0 && c < cols && r >= 0 && r < rows;
      },
      isBlocked(c, r) {
        if (c < 0 || c >= cols || r < 0 || r >= rows) return true;
        return blocked[r * cols + c] === 1;
      },
      isWalkable(c, r) {
        if (c < 0 || c >= cols || r < 0 || r >= rows) return false;
        return blocked[r * cols + c] === 0;
      },
      worldToCell(x, y) {
        const col = Math.max(0, Math.min(cols - 1, Math.floor(x / cs)));
        const row = Math.max(0, Math.min(rows - 1, Math.floor(y / cs)));
        return { col, row };
      },
      cellToWorld(col, row) {
        return {
          x: col * cs + cs * 0.5,
          y: row * cs + cs * 0.5,
        };
      },
    };
  }

  /**
   * Busca em largura (BFS) radial a partir de (col, row) para encontrar
   * a célula caminhável mais próxima quando o clique cai dentro de um
   * obstáculo, parede ou objeto interativo.
   *
   * @param {object} grid - Grade retornada por `buildGrid`.
   * @param {number} col
   * @param {number} row
   * @returns {{col: number, row: number}|null}
   */
  function findNearestWalkable(grid, col, row) {
    if (!grid || !grid.cols || !grid.rows) return null;

    const startCol = Math.max(0, Math.min(grid.cols - 1, Math.round(col)));
    const startRow = Math.max(0, Math.min(grid.rows - 1, Math.round(row)));

    if (grid.isWalkable(startCol, startRow)) {
      return { col: startCol, row: startRow };
    }

    const total = grid.cols * grid.rows;
    const visited = new Uint8Array(total);
    const queue = [];
    let head = 0;

    const startIdx = startRow * grid.cols + startCol;
    visited[startIdx] = 1;
    queue.push({ col: startCol, row: startRow, dist2: 0 });

    let best = null;
    let bestDist2 = Infinity;
    let foundLayer = false;

    while (head < queue.length) {
      const batchEnd = queue.length;
      while (head < batchEnd) {
        const cur = queue[head++];
        if (grid.isWalkable(cur.col, cur.row)) {
          if (cur.dist2 < bestDist2) {
            bestDist2 = cur.dist2;
            best = { col: cur.col, row: cur.row };
          }
          foundLayer = true;
          continue;
        }
        if (foundLayer) continue;

        for (let i = 0; i < DIRS_8.length; i++) {
          const d = DIRS_8[i];
          const nc = cur.col + d.dc;
          const nr = cur.row + d.dr;
          if (!grid.inBounds(nc, nr)) continue;
          const nIdx = nr * grid.cols + nc;
          if (visited[nIdx]) continue;
          visited[nIdx] = 1;
          const dx = nc - startCol;
          const dy = nr - startRow;
          queue.push({ col: nc, row: nr, dist2: dx * dx + dy * dy });
        }
      }
      if (foundLayer && best) {
        return best;
      }
    }

    return best;
  }

  /**
   * Heurística octile para A* em 8 direções (admissível e rápida).
   */
  function heuristic(c1, r1, c2, r2, allowDiagonal) {
    const dx = Math.abs(c1 - c2);
    const dy = Math.abs(r1 - r2);
    if (!allowDiagonal) return dx + dy;
    const minD = Math.min(dx, dy);
    const maxD = Math.max(dx, dy);
    return (maxD - minD) + minD * SQRT2;
  }

  /**
   * Verifica se há linha de visão livre entre dois pontos no espaço do mundo,
   * respeitando o padding de colisão da sala.
   */
  function hasLineOfSight(room, x1, y1, x2, y2, padding, stepSize) {
    const dist = Math.hypot(x2 - x1, y2 - y1);
    if (dist <= 0.001) return true;
    const step = Math.max(2, stepSize || 4);
    const steps = Math.ceil(dist / step);
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      const sx = x1 + (x2 - x1) * t;
      const sy = y1 + (y2 - y1) * t;
      if (isPointBlocked(room, sx, sy, padding)) {
        return false;
      }
    }
    return !isPointBlocked(room, x2, y2, padding);
  }

  /**
   * Suavização de rota por string-pulling (elimina zigue-zague da grade).
   */
  function smoothPath(room, points, padding, stepSize) {
    if (!points || points.length <= 2) return points;
    const result = [points[0]];
    let anchor = 0;

    while (anchor < points.length - 1) {
      let farthest = anchor + 1;
      for (let i = points.length - 1; i > anchor + 1; i--) {
        if (
          hasLineOfSight(
            room,
            points[anchor].x,
            points[anchor].y,
            points[i].x,
            points[i].y,
            padding,
            stepSize
          )
        ) {
          farthest = i;
          break;
        }
      }
      result.push(points[farthest]);
      anchor = farthest;
    }

    return result;
  }

  /**
   * Encontra o melhor caminho entre `(startX, startY)` e `(goalX, goalY)`.
   *
   * @param {object} room
   * @param {number} startX
   * @param {number} startY
   * @param {number} goalX
   * @param {number} goalY
   * @param {object} [opts]
   *   - cellSize {number} (default 10)
   *   - padding {number} (default 6)
   *   - allowDiagonal {boolean} (default true)
   *   - smooth {boolean} (default true)
   *   - includeStart {boolean} (default false)
   *   - grid {object} grade pré-calculada opcional
   * @returns {Array<{x: number, y: number}>}
   */
  function findPath(room, startX, startY, goalX, goalY, opts = {}) {
    if (!room) return [];

    const cellSize = opts.cellSize || DEFAULT_CELL_SIZE;
    const padding = typeof opts.padding === 'number' ? opts.padding : DEFAULT_PADDING;
    const allowDiagonal = opts.allowDiagonal !== false;
    const shouldSmooth = opts.smooth !== false;
    const includeStart = opts.includeStart === true;

    const grid = opts.grid || buildGrid(room, cellSize, { padding });
    const cols = grid.cols;
    const rows = grid.rows;
    const total = cols * rows;

    const rawStart = grid.worldToCell(startX, startY);
    const rawGoal = grid.worldToCell(goalX, goalY);

    const startCell = findNearestWalkable(grid, rawStart.col, rawStart.row);
    const goalCell = findNearestWalkable(grid, rawGoal.col, rawGoal.row);

    if (!startCell || !goalCell) return [];

    const exactGoalWalkable = !isPointBlocked(room, goalX, goalY, padding);
    const targetPoint = exactGoalWalkable
      ? { x: goalX, y: goalY }
      : grid.cellToWorld(goalCell.col, goalCell.row);

    // Atalho: linha reta direta quando não há obstáculos entre início e destino.
    if (
      shouldSmooth &&
      hasLineOfSight(room, startX, startY, targetPoint.x, targetPoint.y, padding, Math.max(2, cellSize * 0.4))
    ) {
      const dist = Math.hypot(targetPoint.x - startX, targetPoint.y - startY);
      if (dist < 1) return [];
      return includeStart
        ? [{ x: startX, y: startY }, targetPoint]
        : [targetPoint];
    }

    const startIdx = startCell.row * cols + startCell.col;
    const goalIdx = goalCell.row * cols + goalCell.col;

    if (startIdx === goalIdx) {
      const dist = Math.hypot(targetPoint.x - startX, targetPoint.y - startY);
      if (dist < 1) return [];
      return includeStart
        ? [{ x: startX, y: startY }, targetPoint]
        : [targetPoint];
    }

    const gScore = new Float32Array(total);
    gScore.fill(Infinity);
    const cameFrom = new Int32Array(total);
    cameFrom.fill(-1);
    const closed = new Uint8Array(total);

    const dirs = allowDiagonal ? DIRS_8 : DIRS_4;
    const open = new MinHeap();

    gScore[startIdx] = 0;
    const h0 = heuristic(startCell.col, startCell.row, goalCell.col, goalCell.row, allowDiagonal);
    open.push({ idx: startIdx, col: startCell.col, row: startCell.row, g: 0, f: h0 });

    let found = false;

    while (open.size > 0) {
      const cur = open.pop();
      if (closed[cur.idx]) continue;
      if (cur.idx === goalIdx) {
        found = true;
        break;
      }
      closed[cur.idx] = 1;

      for (let i = 0; i < dirs.length; i++) {
        const d = dirs[i];
        const nc = cur.col + d.dc;
        const nr = cur.row + d.dr;

        if (!grid.isWalkable(nc, nr)) continue;

        // Proíbe corte de quina diagonal quando qualquer vizinho ortogonal estiver bloqueado.
        if (d.diag) {
          if (!grid.isWalkable(cur.col + d.dc, cur.row) || !grid.isWalkable(cur.col, cur.row + d.dr)) {
            continue;
          }
        }

        const nIdx = nr * cols + nc;
        if (closed[nIdx]) continue;

        const tentativeG = cur.g + d.cost;
        if (tentativeG < gScore[nIdx]) {
          cameFrom[nIdx] = cur.idx;
          gScore[nIdx] = tentativeG;
          const h = heuristic(nc, nr, goalCell.col, goalCell.row, allowDiagonal);
          // Pequeno tie-breaker para preferir trajetos diretos.
          open.push({ idx: nIdx, col: nc, row: nr, g: tentativeG, f: tentativeG + h * 1.001 });
        }
      }
    }

    if (!found) return [];

    // Reconstrói o caminho da grade
    const cellPath = [];
    let curIdx = goalIdx;
    while (curIdx !== -1 && curIdx !== startIdx) {
      const r = Math.floor(curIdx / cols);
      const c = curIdx % cols;
      cellPath.push(grid.cellToWorld(c, r));
      curIdx = cameFrom[curIdx];
    }
    cellPath.reverse();

    const fullPoints = [{ x: startX, y: startY }, ...cellPath];
    fullPoints[fullPoints.length - 1] = targetPoint;

    const finalPoints = shouldSmooth
      ? smoothPath(room, fullPoints, padding, Math.max(2, cellSize * 0.4))
      : fullPoints;

    return includeStart ? finalPoints : finalPoints.slice(1);
  }

  /**
   * Desenha migalhas de pão pixeladas e luminosas ao longo da rota planejada.
   *
   * @param {CanvasRenderingContext2D} ctx
   * @param {Array<{x: number, y: number}>} path
   * @param {number} [pathIndex=0]
   * @param {number} [time=0]
   * @param {object} [opts]
   */
  function drawPathBreadcrumbs(ctx, path, pathIndex = 0, time = 0, opts = {}) {
    if (!ctx || !Array.isArray(path) || path.length === 0) return;

    const startIdx = Math.max(0, Math.min(path.length - 1, pathIndex | 0));
    const color = opts.color || '56, 189, 248'; // cyan-400
    const glowColor = opts.glowColor || '186, 230, 253'; // sky-200
    const spacing = opts.spacing || 12;
    const t = typeof time === 'number' ? time : 0;

    ctx.save();

    let dotIndex = 0;
    for (let i = startIdx; i < path.length - 1; i++) {
      const a = path[i];
      const b = path[i + 1];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const segLen = Math.hypot(dx, dy);
      if (segLen < 1) continue;

      const steps = Math.max(1, Math.floor(segLen / spacing));
      for (let s = 1; s < steps; s++) {
        const frac = s / steps;
        const px = Math.round(a.x + dx * frac);
        const py = Math.round(a.y + dy * frac);

        // Onda pulsante percorrendo os pontos até o destino
        const pulse = 0.5 + 0.5 * Math.sin(t * 7 - dotIndex * 0.7);
        const alpha = 0.25 + pulse * 0.45;
        const size = pulse > 0.78 ? 3 : 2;
        const half = Math.floor(size / 2);

        // Halo sutil
        ctx.fillStyle = `rgba(${color}, ${(alpha * 0.45).toFixed(3)})`;
        ctx.fillRect(px - half - 1, py - half - 1, size + 2, size + 2);

        // Núcleo pixelado brilhante
        ctx.fillStyle = `rgba(${glowColor}, ${alpha.toFixed(3)})`;
        ctx.fillRect(px - half, py - half, size, size);

        dotIndex++;
      }
    }

    // Ponto de destino final com leve destaque pulsante
    const dest = path[path.length - 1];
    if (dest) {
      const dx = Math.round(dest.x);
      const dy = Math.round(dest.y);
      const pulse = 0.5 + 0.5 * Math.sin(t * 6);
      const r = 3 + Math.round(pulse * 2);

      ctx.strokeStyle = `rgba(${color}, ${(0.45 + pulse * 0.4).toFixed(3)})`;
      ctx.lineWidth = 1;
      ctx.strokeRect(dx - r, dy - Math.round(r * 0.6), r * 2, Math.max(2, Math.round(r * 1.2)));

      ctx.fillStyle = `rgba(${glowColor}, ${(0.6 + pulse * 0.35).toFixed(3)})`;
      ctx.fillRect(dx - 1, dy - 1, 2, 2);
    }

    ctx.restore();
  }

  global.CronicasPath = {
    VIRTUAL_W,
    VIRTUAL_H,
    DEFAULT_CELL_SIZE,
    DEFAULT_PADDING,
    buildGrid,
    findNearestWalkable,
    findPath,
    drawPathBreadcrumbs,
    isPointBlocked,
  };
})(typeof window !== 'undefined' ? window : globalThis);
