import { TileType as T } from "../../src/config/Constants.js";
import { Puzzle, MOVES, SearchQueue, STRIDE } from "../../src/editor/Puzzle.js";
import { Blood } from "./blood.js";
import { Lift, col, row } from "./sectors.js";

export const obstacles = new Set([
  T.WALL, T.WARP_FRAME_LEFT, T.WARP_FRAME_RIGHT, T.SKULL_HAZARD,
  T.ALIEN_DROID_NORMAL, T.ALIEN_DROID_FAST,
]);
export const gates = new Set([
  T.LASER_DOOR_1A, T.LASER_DOOR_1B, T.LASER_DOOR_2A, T.LASER_DOOR_2B,
]);
export const directions = MOVES.slice(0, 4);

const blocked = {
  [-1]: "Drohne im Anflug. Warte einen Zug.",
  [-2]: "Aktiviere den Blitzschalter für die Brücke.",
  [-3]: "Zu steil. Nimm die Stufen oder den Aufzug.",
};
const required = {
  [T.LOCKED_DOOR]: "Du brauchst eine Schlüsselkarte.",
  [T.CRUMBLY_DIRT]: "Hol dir die Bohrspitze.",
  [T.FORCEFIELD]: "Hier fehlt eine Isoliermatte.",
  [T.SKULL_HAZARD]: "Sperrzone. Wähle einen anderen Weg.",
  [T.WARP_PAD]: "Dieses Warp-Pad hat kein Ziel.",
};

export class Mission extends Puzzle {
  constructor(module, { zone, index = -1, floors, devices, patrols = [], intro, study=false, linked=[] }) {
    super(zone);
    if (!this.cores.length || (!study && this.bins.length < this.cores.length))
      throw Error("Setze mindestens einen Kern und einen Sockel pro Kern.");
    this.study = study;
    if(study) {
      if(this.cores.length>16 || this.bits.filter(Boolean).length!==this.cores.length)
        throw Error("Eine Studie braucht 1 bis 16 Punkte ohne Inventar.");
      this.dotMask = (1 << this.cores.length)-1;
      this.pair = linked.reduce((mask,pos)=>mask | this.bits[pos],0n);
    }
    if (this.tiles.some((t, i) => t === T.WARP_PAD && !this.pads.has(i)))
      throw Error("Verbinde alle Warp-Pads im Studio.");
    this.blood = new Blood(module, patrols);
    this.index = index;
    this.title = String(zone.title || "Studio-Level").slice(0, 60);
    this.intro = intro || "Für diesen Entwurf gelten die Zugregeln des Studios.";
    this.patrols = patrols;
    this.timed = Boolean(this.timed || patrols.length);
    this.floors = floors || Int8Array.from(this.tiles, (_, i) =>
      col(i) < this.width && row(i) < this.height ? 0 : -1,
    );
    this.devices = devices || new Int8Array(this.tiles.length);
    this.cells = [];
    for (let i = 0; i < this.floors.length; i++) {
      if (this.floors[i] >= 0) this.cells.push(i);
    }
    this.start = { ...this.start, power: 0, deck: this.floors[this.start.pos] };
    this.distances = new Map();
    this.reverse = new Map();
    for (const i of this.cells) {
      if (obstacles.has(this.tiles[i])) continue;
      for (const delta of directions) {
        const j = i + delta;
        if (this.floors[j] >= 0 && Math.abs(col(i) - col(j)) <= 1 &&
          !obstacles.has(this.tiles[j])) {
          const target = this.pads.get(i) ?? i;
          if (!this.reverse.has(target)) this.reverse.set(target, []);
          this.reverse.get(target).push(j);
        }
      }
    }
  }

  elevation(state, i) {
    return this.devices[i] === Lift ? (state.deck === 3 ? 3 : 0) : this.floors[i];
  }

  transit(state, delta, next) {
    const i = state.pos + delta;
    return this.blood.traverse(
      state, next.pos, delta ? this.floors[i] : state.deck, delta ? this.devices[i] : 0,
    );
  }

  move(state, delta) {
    const next = super.move(state, delta);
    if (!next) return null;
    const result = this.transit(state, delta, next);
    if (result < 0) return null;
    next.power = result >> 3;
    next.deck = delta && this.pads.has(state.pos + delta) ? this.floors[next.pos] : result & 7;
    if (delta && this.study && this.bits[next.pos]) {
      const bit = this.bits[next.pos];
      const mask = this.pair & bit ? this.pair : bit;
      const pressed = this.blood.api.orbit_press(Number(state.used),Number(mask),this.dotMask);
      next.used = BigInt(pressed & 65535);
      next.left = pressed >>> 16;
      next.load = false;
    }
    return next;
  }

  reason(state, delta) {
    const next = super.move(state, delta);
    if (next) return blocked[this.transit(state, delta, next)];
    const tile = this.tile(state, state.pos + delta);
    if (gates.has(tile)) return "Laser aktiv. Warte einen Zug.";
    return required[tile] || "Weg versperrt.";
  }

  // Lower bound with all doors open and lifts available. Reused across
  // hints. Walking onto a warp and emerging on its far side costs one turn.
  distance(target) {
    if (!this.distances.has(target)) {
      const field = new Uint16Array(this.tiles.length).fill(65535);
      const queue = [target];
      field[target] = 0;
      for (let k = 0; k < queue.length; k++) {
        const at = queue[k];
        for (const neighbor of this.reverse.get(at) ?? []) {
          if (field[neighbor] === 65535) {
            queue.push(neighbor);
            field[neighbor] = field[at] + 1;
          }
        }
      }
      if (this.distances.size >= 96) this.distances.delete(this.distances.keys().next().value);
      this.distances.set(target, field);
    }
    return this.distances.get(target);
  }

  // A click asks for the shortest path to one tile. For Studio hints, prioritise a
  // complete delivery plan before revealing only the first leg. The game's
  // inventory is implied by the consumed tile bits, just as in Studio.
  path(start, target = null, limit = 50000) {
    if (target !== null && (!(this.floors[target] >= 0) || obstacles.has(this.tiles[target])))
      return { reason: required[this.tiles[target]] || "Dieses Feld ist gesperrt." };
    const plan = target === null;
    if (plan && this.cores.length + this.bins.length > 96)
      return { reason: "Zu viele Kerne für einen Gesamthinweis. Wähle dein nächstes Ziel direkt." };
    const goal = this.pads.get(target) ?? target;
    const fields = plan ? null : this.distance(goal);
    const open = new SearchQueue();
    const seen = new Map();
    const moves = this.timed ? MOVES : directions;
    const visit = (s, parent, delta) => {
      if (!s) return;
      const cost = parent ? parent.cost + 1 : 0;
      const key = (s.used << 16n) | BigInt(s.pos * 32 + s.phase * 8 + s.power * 4 + s.deck);
      if (seen.get(key) <= cost) return;
      seen.set(key, cost);
      let h = plan ? 65535 : fields[s.pos];
      if (plan) {
        if (!s.left) h = this.distance(this.exit)[s.pos];
        else for (const i of s.load ? this.bins : this.cores) {
          if (!(s.used & this.bits[i])) h = Math.min(h, this.distance(i)[s.pos]);
        }
      }
      if (h === 65535) return;
      const rank = plan && this.index < 0 ? cost + 2 * h + 180 * (2 * s.left - Number(s.load)) : cost + h;
      open.push({ s, parent, delta, key, cost, rank });
    };
    visit(start, null, 0);
    let visited = 0;
    while (open.heap.length && visited < limit) {
      const node = open.pop();
      if (seen.get(node.key) !== node.cost) continue;
      visited++;
      if (plan ? this.won(node.s) : node.s.pos === goal) {
        const path = [];
        for (let n = node; n.parent; n = n.parent) path.push(n.delta);
        return { moves: path.reverse(), visited };
      }
      if (this.won(node.s)) continue;
      for (const d of moves) visit(this.move(node.s, d), node, d);
    }
    return { visited, reason: open.heap.length ? "Suchlimit erreicht. Wähle ein näher gelegenes Ziel."
      : plan ? "Keine Route mehr. Nimm einen Zug zurück." : "Von hier aus ist kein Weg frei." };
  }

  leg(state, moves) {
    const leg = [];
    for (const d of moves) {
      const n = this.move(state, d);
      if (!n) break;
      leg.push(d);
      if (n.used !== state.used || n.power !== state.power || this.won(n)) break;
      state = n;
    }
    return leg;
  }
}
