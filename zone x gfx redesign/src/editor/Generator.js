import { TileType, GridConfig } from "../config/Constants.js";
import { LevelMap } from "../models/LevelMap.js";
import { FAMILIES, STRIDE, MOVES, solveZone, Puzzle } from "./Puzzle.js";

function randomStream(seed) {
  let s = 2166136261;
  for (const c of seed) s = Math.imul(s ^ c.charCodeAt(0), 16777619);
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let v = Math.imul(s ^ (s >>> 15), 1 | s);
    v ^= v + Math.imul(v ^ (v >>> 7), 61 | v);
    return ((v ^ (v >>> 14)) >>> 0) / 4294967296;
  };
}

function candidate(cfg, index) {
  const { width: w, height: h, difficulty, complexity, seed, loops, pairs, disabled } = cfg;
  const roll = randomStream(seed + "." + index);
  const pick = (a) => a[Math.floor(roll() * a.length)];
  const T = TileType;
  const active = (n) => complexity >= n && !disabled.includes(n);
  const map = new LevelMap({ zoneNumber: GridConfig.FIRST_CUSTOM_ZONE, fillTile: T.WALL });
  const cells = map.tiles,
    dirs = MOVES.slice(0, 4);
  const interior = (i) => i % STRIDE > 0 && i % STRIDE < w - 1 && i >= STRIDE && i < STRIDE * (h - 1);
  const sides = (i) => dirs.filter((d) => cells[i + d] === T.FLOOR);
  const start = STRIDE + 1,
    frontier = [start];
  cells[start] = T.FLOOR;
  // Growing tree: high difficulty favours deeper branches over broad rooms.
  while (frontier.length) {
    const k =
      roll() < 0.18 + difficulty * 0.078 ? frontier.length - 1 : Math.floor(roll() * frontier.length);
    const i = frontier[k];
    const d = pick(
      dirs.filter((d) => interior(i + d) && interior(i + 2 * d) && cells[i + 2 * d] === T.WALL),
    );
    if (d) {
      cells[i + d] = cells[i + 2 * d] = T.FLOOR;
      frontier.push(i + 2 * d);
    } else frontier.splice(k, 1);
  }
  const q = [start],
    parent = new Map([[start, -1]]),
    depth = new Map([[start, 0]]);
  for (let k = 0; k < q.length; k++) {
    const i = q[k];
    for (const d of sides(i))
      if (!parent.has(i + d)) {
        parent.set(i + d, i);
        depth.set(i + d, depth.get(i) + 1);
        q.push(i + d);
      }
  }
  const end = q.at(-1),
    spine = [];
  for (let i = end; i !== -1; i = parent.get(i)) spine.push(i);
  spine.reverse();
  map.setPlayerSpawn(1, 1).setExitPortal(end % STRIDE, Math.floor(end / STRIDE));
  const free = () => q.filter((i) => !cells[i]);
  const place = (i, t) => {
    if (i !== undefined) cells[i] = t;
  };
  const path = new Set(spine);
  const gates = [1, 2, 3].filter(active);
  const barriers = new Set();
  for (let k = 0; k < gates.length; k++) {
    const [tool, gate] = FAMILIES[gates[k]][1];
    const offset = Math.floor((spine.length * (k + 1)) / (gates.length + 1));
    const at = spine[offset];
    const before = free().filter((i) => depth.get(i) < offset);
    const side = before.filter((i) => !path.has(i) && sides(i).length <= 1);
    const source = pick(side.length && roll() < difficulty / 8 ? side : before);
    if (source !== undefined && !cells[at]) {
      place(source, tool);
      place(at, gate);
      barriers.add(at);
    }
  }
  // Label tree components separated by gates. Extra edges stay inside a
  // component, so increasing the loop density cannot bypass a required tool.
  const region = new Map();
  for (const i of q) region.set(i, barriers.has(i) ? i : (region.get(parent.get(i)) ?? start));
  for (let i = 0; i < cells.length; i++) {
    if (!interior(i) || cells[i] !== T.WALL) continue;
    const around = dirs.filter((d) => region.has(i + d));
    if (
      !around.length ||
      around.some((d) => barriers.has(i + d) || region.get(i + d) !== region.get(i + around[0]))
    )
      continue;
    const edge =
      (i % STRIDE === w - 2 && w % 2 === 0) || (Math.floor(i / STRIDE) === h - 2 && h % 2 === 0);
    if (
      (edge && around.length === 1 && roll() < 0.5) ||
      (around.length === 2 && around[0] === -around[1] && roll() < loops / 100)
    ) {
      cells[i] = T.FLOOR;
      region.set(i, region.get(i + around[0]));
    }
  }
  // Alternate pickup and delivery sites, preferring remote dead ends for hard puzzles.
  for (let j = 0; j < 2 * pairs; j++) {
    const available = free();
    const target = (j + 1) / (2 * pairs + 1);
    const near = available.filter((i) => Math.abs(depth.get(i) / spine.length - target) < 0.14);
    const branches = available.filter((i) => !path.has(i) && sides(i).length <= 1);
    const pool = roll() < difficulty / 11 && branches.length ? branches : near;
    place(pick(pool.length ? pool : available), j % 2 ? T.CONTAINER : T.PLUTONIUM);
  }
  if (active(4)) for (const t of FAMILIES[4][1]) place(pick(free()), t);
  if (active(5)) {
    const lasers = FAMILIES[5][1].slice(0, 4);
    for (let i = 0; i < Math.max(complexity === 6 ? lasers.length : 1, Math.ceil(difficulty / 2)); i++) {
      const open = spine.filter((j) => !cells[j]);
      place(pick(open.length ? open : free()), lasers[i % 4]);
    }
  }
  if (active(6)) {
    // Recesses keep the two frames out of the walking path.
    const sockets = Array.from(cells.keys()).filter(
      (i) =>
        interior(i) &&
        i % STRIDE > 1 &&
        i % STRIDE < w - 2 &&
        [i - 1, i, i + 1].every((j) => cells[j] === T.WALL) &&
        (!cells[i - STRIDE] || !cells[i + STRIDE]),
    );
    const warpRegion = (i) => region.get(i - STRIDE) ?? region.get(i + STRIDE);
    const safe = sockets.filter((i) =>
      [-STRIDE, STRIDE].every(
        (d) => !region.has(i + d) || (!barriers.has(i + d) && region.get(i + d) === warpRegion(i)),
      ),
    );
    const partners = (a) => safe.filter((i) => Math.abs(i - a) > 3 && warpRegion(i) === warpRegion(a));
    const a = pick(safe.filter((i) => partners(i).length)),
      b = pick(partners(a));
    if (b !== undefined) {
      for (const [i, j] of [
        [a, b],
        [b, a],
      ])
        map
          .placeWarpStructure(i % STRIDE, Math.floor(i / STRIDE))
          .addWarpLink(i % STRIDE, Math.floor(i / STRIDE), j % STRIDE, Math.floor(j / STRIDE));
    }
  }
  // Hazards go on side spurs. Solver rejects any arrangement that severs a delivery.
  const dangers = [];
  if (active(5)) dangers.push(T.SKULL_HAZARD);
  if (active(6)) dangers.push(T.ALIEN_DROID_NORMAL, T.ALIEN_DROID_FAST);
  for (const t of dangers) {
    const spurs = free().filter(
      (i) => !path.has(i) && dirs.filter((d) => cells[i + d] !== T.WALL).length === 1,
    );
    // If there are no spare dead ends, turn a wall facing the route into a hazard.
    const facing = spurs.length
      ? spurs
      : Array.from(cells.keys()).filter(
          (i) => interior(i) && cells[i] === T.WALL && dirs.some((d) => cells[i + d] === T.FLOOR),
        );
    place(pick(facing), t);
  }
  map.title = ["Nexus", "Orbit", "Helix", "Prisma", "Zenit", "Sektor"][index % 6] + " " + (index + 1);
  return { ...map.toZoneData(), area: { width: w, height: h }, generator: { ...cfg, index } };
}

export function proposeZones(cfg, progress = () => {}) {
  const results = [];
  for (let i = 0; i < cfg.attempts; i++) {
    progress(i + 1);
    const zone = candidate(cfg, i);
    const answer = solveZone(zone, 20000);
    if (!answer.moves) continue;
    const puzzle = new Puzzle(zone);
    const frames = puzzle.replay(answer.moves);
    if (!puzzle.won(frames.at(-1))) continue;
    const unique = new Set(frames.map((f) => f.pos)).size;
    const detour = frames.length - unique;
    const score = unique + detour * 1.6 + Math.sqrt(answer.visited);
    const types = new Set(zone.playfield_bytes);
    const missing = FAMILIES.slice(1, cfg.complexity + 1)
      .filter((_, i) => !cfg.disabled.includes(i + 1))
      .flatMap(([, tiles]) => tiles)
      .filter((t) => !types.has(t)).length;
    results.push({ zone, ...answer, score, detour, missing });
  }
  // Select a difficulty band across the solved candidates of this exact size.
  results.sort((a, b) => a.score - b.score);
  const target = ((cfg.difficulty - 1) / 9) * (results.length - 1);
  return results
    .map((r, i) => ({ ...r, rank: Math.abs(i - target) }))
    .sort((a, b) => a.missing - b.missing || a.rank - b.rank)
    .slice(0, 3);
}
