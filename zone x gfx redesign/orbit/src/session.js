import { Lift } from "./sectors.js";

// A session records accepted turns only. Replaying a list of deltas restores
// all inventories, drone positions, switches, laser phases and lift heights.
export class Session {
  constructor(mission, saved) {
    this.mission = mission;
    this.moves = [];
    this.states = [mission.start];
    this.elapsed = 0;
    this.queue = [];
    this.hint = [];
    this.assisted = false;
    if (saved && Array.isArray(saved.moves) && saved.moves.length <= 10000) {
      try {
        const states = mission.replay(saved.moves);
        if (!states.some(s => mission.won(s))) {
          this.moves = saved.moves.slice();
          this.states = states;
          this.elapsed = Number.isFinite(saved.elapsed) ? Math.max(0, saved.elapsed) : 0;
          this.assisted = Boolean(saved.assisted);
        }
      } catch {
        // A campaign revision can make an old turn sequence illegal.
      }
    }
  }

  get state() { return this.states.at(-1); }
  get won() { return this.mission.won(this.state); }
  get walking() { return Boolean(this.segment || this.queue.length); }

  save() {
    return { moves: this.moves.slice(), elapsed: this.elapsed, assisted: this.assisted };
  }

  queueMove(delta) {
    if (this.auto) this.clear();
    if (this.queue.length < 3) this.queue.push(delta);
  }

  walkTo(target) {
    this.clear();
    const result = this.mission.path(this.state, target, 12500);
    if (!result.moves) return result.reason;
    this.queue = result.moves;
    this.auto = true;
  }

  showHint() {
    this.clear();
    const plan = this.mission.path(this.state);
    if (!plan.moves) return plan.reason;
    this.assisted = true;
    this.hint = this.mission.leg(this.state, plan.moves);
  }

  clear() {
    this.hint = [];
    this.queue = [];
    this.auto = false;
  }

  undo() {
    this.clear();
    this.segment = null;
    if (this.moves.length === 0) return false;
    this.moves.pop();
    this.states.pop();
    if (!this.moves.length) this.elapsed = 0;
    return true;
  }

  step() {
    if (this.won || this.segment || !this.queue.length) return;
    const d = this.queue.shift();
    const from = this.state;
    const next = this.mission.move(from, d);
    if (!next) {
      this.clear();
      return this.mission.reason(from, d);
    }
    const lift = d !== 0 && this.mission.devices[next.pos] === Lift;
    const warp = from.pos + d !== next.pos;
    const duration = warp ? .51 : lift ? .72 : d ? (this.auto ? .156 : .203) : .155;
    this.states.push(next);
    this.moves.push(d);
    this.segment = { from, next, d, lift, warp, duration, progress: 0 };
    if (this.hint[0] === d) this.hint.shift();
    else this.hint = [];
    if (!this.queue.length) this.auto = false;
  }
}
