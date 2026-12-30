import { TileType, GridConfig } from "../config/Constants.js";

// The editor uses a fixed engine stride even for smaller playable rectangles.
const T = TileType;
export const STRIDE = GridConfig.WIDTH;
export const MOVES = [-STRIDE, 1, STRIDE, -1, 0];
export const FAMILIES = [
  ["Basis", [T.FLOOR, T.WALL, T.PLAYER_START, T.EXIT_PORTAL, T.PLUTONIUM, T.CONTAINER]],
  ["Schlüssel & Tür", [T.KEY, T.LOCKED_DOOR]],
  ["Spaten & Erde", [T.SPADE, T.CRUMBLY_DIRT]],
  ["Matte & Feld", [T.INSULATING_MAT, T.FORCEFIELD]],
  ["Zeit & Schutz", [T.EXTRA_TIME, T.RADIATION_CAPSULE, T.MYSTERY_BOX]],
  [
    "Laser & Gefahr",
    [T.LASER_DOOR_1A, T.LASER_DOOR_1B, T.LASER_DOOR_2A, T.LASER_DOOR_2B, T.SKULL_HAZARD],
  ],
  ["Warp & Droiden", [T.WARP_PAD, T.ALIEN_DROID_NORMAL, T.ALIEN_DROID_FAST]],
];
const PHASE = new Map([
  [10, 0],
  [13, 2],
  [14, 1],
  [15, 3],
]);
const SOLID = new Set([
  T.WALL,
  T.WARP_FRAME_LEFT,
  T.WARP_FRAME_RIGHT,
  T.SKULL_HAZARD,
  T.ALIEN_DROID_NORMAL,
  T.ALIEN_DROID_FAST,
]);
const pointIndex = (p) => p.y * STRIDE + p.x;

export function validateZone(z) {
  const validPoint = (p) =>
    Number.isInteger(p?.x) &&
    Number.isInteger(p.y) &&
    p.x >= 0 &&
    p.x < width &&
    p.y >= 0 &&
    p.y < height;
  const { width = STRIDE, height = GridConfig.HEIGHT } = z?.area ?? {};
  const tiles = z?.playfield_bytes;
  if (z?.title !== undefined && typeof z.title !== "string") throw Error("Ungültiger Levelname.");
  if (z?.generator !== undefined) {
    const g = z.generator;
    if (
      !g ||
      typeof g.seed !== "string" ||
      g.seed.length > 40 ||
      !Array.isArray(g.disabled) ||
      !g.disabled.every((i) => Number.isInteger(i) && i >= 1 && i <= 6) ||
      ![g.pairs, g.difficulty, g.complexity, g.loops, g.attempts].every(Number.isInteger)
    )
      throw Error("Ungültige Generatorparameter.");
  }
  if (
    !Number.isInteger(width) ||
    !Number.isInteger(height) ||
    width < 13 ||
    width > STRIDE ||
    height < 9 ||
    height > GridConfig.HEIGHT ||
    !Array.isArray(tiles) ||
    tiles.length !== GridConfig.TOTAL_TILES ||
    tiles.some(
      (t, i) =>
        !Number.isInteger(t) ||
        t < 0 ||
        t > 31 ||
        ((i % STRIDE >= width || Math.floor(i / STRIDE) >= height) && t !== T.WALL),
    ) ||
    !validPoint(z.player_start) ||
    !validPoint(z.exit_pos) ||
    (pointIndex(z.player_start) === pointIndex(z.exit_pos)
      ? ![T.PLAYER_START, T.EXIT_PORTAL].includes(tiles[pointIndex(z.player_start)])
      : tiles[pointIndex(z.player_start)] !== T.PLAYER_START ||
        tiles[pointIndex(z.exit_pos)] !== T.EXIT_PORTAL) ||
    !Array.isArray(z.colors) ||
    z.colors.length !== 4 ||
    z.colors.some((c) => !Number.isInteger(c) || c < 0 || c > 255)
  ) {
    throw Error("Ungültiges Level. Raster, Start, Ziel oder Farben prüfen.");
  }
  if (
    z.warps !== undefined &&
    (!Array.isArray(z.warps) ||
      z.warps.length > GridConfig.MAX_WARP_GATES ||
      z.warps.some(
        (w) =>
          !w ||
          !validPoint({ x: w.src_x, y: w.src_y }) ||
          !validPoint({ x: w.dst_x, y: w.dst_y }) ||
          tiles[w.src_y * STRIDE + w.src_x] !== T.WARP_PAD ||
          tiles[w.dst_y * STRIDE + w.dst_x] !== T.WARP_PAD,
      ))
  ) {
    throw Error("Ungültige Warp-Verbindungen.");
  }
  return { width, height };
}

// Discrete 2D rules shared by manual play, solver and replay. No emulator timing.
export class Puzzle {
  constructor(zone) {
    Object.assign(this, validateZone(zone));
    this.tiles = zone.playfield_bytes;
    this.exit = pointIndex(zone.exit_pos);
    this.pads = new Map(
      (zone.warps || []).map((w) => [w.src_y * STRIDE + w.src_x, w.dst_y * STRIDE + w.dst_x]),
    );
    this.cores = [];
    this.bins = [];
    this.bits = [];
    let mask = 1n;
    for (const [i, t] of this.tiles.entries()) {
      if (t === T.PLUTONIUM) this.cores.push(i);
      if (t === T.CONTAINER) this.bins.push(i);
      if (PHASE.has(t)) this.timed = true;
      if (
        [
          T.PLUTONIUM,
          T.CONTAINER,
          T.KEY,
          T.LOCKED_DOOR,
          T.INSULATING_MAT,
          T.FORCEFIELD,
          T.SPADE,
        ].includes(t)
      ) {
        this.bits[i] = mask;
        mask <<= 1n;
      }
    }
    this.start = {
      pos: pointIndex(zone.player_start),
      used: 0n,
      left: this.cores.length,
      load: false,
      keys: 0,
      mats: 0,
      spade: false,
      phase: 0,
    };
  }

  won(s) {
    return s.pos === this.exit && this.cores.length > 0 && !s.left;
  }

  tile(s, i) {
    return this.bits[i] && this.bits[i] & s.used ? T.FLOOR : this.tiles[i];
  }

  move(s, delta) {
    const next = s.pos + delta;
    if (
      !MOVES.includes(delta) ||
      next < 0 ||
      next >= this.tiles.length ||
      Math.abs((next % STRIDE) - (s.pos % STRIDE)) > 1
    )
      return null;
    const t = this.tile(s, next);
    const phase = this.timed ? (s.phase + 1) % 4 : 0;
    if (!delta) return { ...s, phase };
    if (
      SOLID.has(t) ||
      (PHASE.has(t) && !this.open(t, phase)) ||
      (t === T.LOCKED_DOOR && !s.keys) ||
      (t === T.CRUMBLY_DIRT && !s.spade) ||
      (t === T.FORCEFIELD && !s.mats)
    )
      return null;
    const n = { ...s, pos: next, phase };
    if (t === T.WARP_PAD) {
      if (!this.pads.has(next)) return null;
      n.pos = this.pads.get(next);
      if (SOLID.has(this.tiles[n.pos])) return null;
    }
    if (this.bits[next]) {
      if (t === T.PLUTONIUM && !s.load) n.load = true;
      else if (t === T.CONTAINER && s.load) {
        n.load = false;
        n.left--;
      } else if (t === T.KEY) n.keys++;
      else if (t === T.LOCKED_DOOR) n.keys--;
      else if (t === T.INSULATING_MAT) n.mats++;
      else if (t === T.FORCEFIELD) n.mats--;
      else if (t === T.SPADE) n.spade = true;
      else return n;
      n.used |= this.bits[next];
    }
    return n;
  }

  open(tile, phase) {
    const offset = PHASE.get(tile);
    return (
      offset === undefined ||
      (offset % 2 ? phase % 2 === Number(offset === 3) : (phase + offset) % 4 < 2)
    );
  }

  replay(moves) {
    const states = [this.start];
    for (const delta of moves) {
      const n = this.move(states.at(-1), delta);
      if (!n) throw Error("Ungültiger Lösungsschritt.");
      states.push(n);
    }
    return states;
  }
}

export class SearchQueue {
  heap = [];
  push(node) {
    const a = this.heap;
    let i = a.length;
    while (i && a[(i - 1) >> 1].rank > node.rank) {
      a[i] = a[(i - 1) >> 1];
      i = (i - 1) >> 1;
    }
    a[i] = node;
  }
  pop() {
    const a = this.heap,
      first = a[0],
      last = a.pop();
    if (a.length) {
      let i = 0;
      while (i * 2 + 1 < a.length) {
        let j = i * 2 + 1;
        if (j + 1 < a.length && a[j + 1].rank < a[j].rank) j++;
        if (a[j].rank >= last.rank) break;
        a[i] = a[j];
        i = j;
      }
      a[i] = last;
    }
    return first;
  }
}

// Best-first search prioritises deliveries, then walking distance to live targets.
// Reverse flood maps ignore inventory gates. The search itself checks each action.
export function solveZone(zone, limit = 100000) {
  const p = new Puzzle(zone);
  if (!p.cores.length || p.cores.length > p.bins.length)
    return { reason: "Pro Kern wird ein eigener Container benötigt. Mindestens einen Kern setzen." };
  if (p.tiles.some((t, i) => t === T.WARP_PAD && !p.pads.has(i)))
    return { reason: "Warp ohne Ziel. Setze einen zweiten Teleporter." };
  const reverse = Array.from(p.tiles, () => []);
  for (const [i, t] of p.tiles.entries()) {
    if (SOLID.has(t)) continue;
    for (const d of MOVES.slice(0, 4)) {
      const j = i + d;
      if (j >= 0 && j < p.tiles.length && Math.abs((i % STRIDE) - (j % STRIDE)) <= 1)
        reverse[p.pads.get(i) ?? i].push(j);
    }
  }
  const fields = new Map();
  function distance(from, target) {
    if (!fields.has(target)) {
      const dist = new Uint16Array(p.tiles.length).fill(65535),
        q = [target];
      dist[target] = 0;
      for (let k = 0; k < q.length; k++)
        for (const j of reverse[q[k]]) {
          if (dist[j] === 65535) {
            dist[j] = dist[q[k]] + 1;
            q.push(j);
          }
        }
      fields.set(target, dist);
    }
    return fields.get(target)[from];
  }
  if ([...p.cores, p.exit].some((i) => distance(p.start.pos, i) === 65535))
    return { reason: "Kern oder Ausgang ist abgetrennt." };
  const queue = new SearchQueue(),
    best = new Map();
  const exit = [p.exit];
  function visit(state, parent, delta) {
    if (!state) return;
    const g = parent ? parent.g + 1 : 0;
    // Carried items and remaining deliveries are determined by the consumed tile mask.
    const key = (state.used << 13n) | BigInt(state.pos * 4 + state.phase);
    if (best.get(key) <= g) return;
    best.set(key, g);
    let h = 65535;
    for (const i of !state.left ? exit : state.load ? p.bins : p.cores) {
      if (!p.bits[i] || !(state.used & p.bits[i])) h = Math.min(h, distance(state.pos, i));
    }
    if (h === 65535) return;
    const rank = g + 2 * h + 180 * (2 * state.left - Number(state.load));
    queue.push({ state, parent, delta, g, rank, key });
  }
  visit(p.start, null, 0);
  let visited = 0;
  const choices = p.timed ? MOVES : MOVES.slice(0, 4);
  while (queue.heap.length && visited < limit) {
    const n = queue.pop();
    if (best.get(n.key) !== n.g) continue;
    visited++;
    if (p.won(n.state)) {
      const moves = [];
      for (let cur = n; cur.parent; cur = cur.parent) moves.push(cur.delta);
      return { moves: moves.reverse(), visited };
    }
    for (const d of choices) visit(p.move(n.state, d), n, d);
  }
  return {
    visited,
    limited: queue.heap.length > 0,
    reason: queue.heap.length ? "Suchlimit erreicht. Lösbarkeit offen." : "Kein Weg nach den 2D-Regeln.",
  };
}
