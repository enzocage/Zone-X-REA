import { Session } from "./session.js";

// Playback operates on a separate Session. Scrubbing uses the recorded turn
// boundaries, so reversing a warp, consumed item or moving patrol is exact.
export class Playback {
  constructor(source, display) {
    this.source = source;
    this.display = display;
    this.speed = 1;
    this.seek(0);
    this.playing = true;
  }

  get length() { return this.source.moves.length; }
  get position() { return this.run.moves.length - Number(Boolean(this.run.segment)); }

  seek(turn) {
    const n = Math.min(this.length,Math.max(0,Math.round(turn)));
    const source = this.source;
    const run = this.run = new Session(source.mission);
    run.moves = source.moves.slice(0,n);
    run.states = source.states.slice(0,n+1);
    run.elapsed = source.elapsed;
    run.queue = source.moves.slice(n);
    run.auto = true;
    this.playing = false;
    this.display.reset(run);
  }

  toggle() {
    if (this.position === this.length) this.seek(0);
    this.playing = !this.playing;
  }

  tick(seconds) {
    if (!this.playing) return;
    const r = this.run;
    let budget = seconds*this.speed;
    while (budget>0) {
      if (!r.segment) {
        if (r.won || !r.queue.length) { this.playing=false; break; }
        r.step();
        this.display.begin(r.segment);
      }
      const s = r.segment;
      const duration = s.duration*1.63;
      const used = Math.min(budget,(1-s.progress)*duration);
      s.progress = Math.min(1,s.progress + used/duration);
      budget -= used;
      if (s.progress > .99999) {
        s.progress = 1;
        r.segment = null;
        this.display.end(s,r);
        if (r.won) { this.playing=false; break; }
      } else {
        this.display.pose(s);
        break;
      }
    }
  }
}
