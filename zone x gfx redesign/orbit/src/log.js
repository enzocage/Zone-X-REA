import { FORM, sectors } from "./sectors.js";
const KEY = "zonex_orbit_v1";
function validRecord(entry) {
  return entry && Number.isInteger(entry.stars) && entry.stars>=1 && entry.stars<=3 &&
    Number.isInteger(entry.turns) && entry.turns>0 && Number.isFinite(entry.seconds) &&
    entry.seconds>=0 ? entry : null;
}
const defaults = { mute: false, music: 39, fx: 74, quality: "auto", look: "form", hull: 0, coat: 0, mobile:0, pigment:0, escort: true, reduced: false };

export class PilotLog {
  constructor() {
    let stored;
    try { stored = JSON.parse(localStorage.getItem(KEY)); } catch {}
    this.selected = Number.isInteger(stored?.selected) && sectors[stored.selected] ? stored.selected : FORM;
    this.records = Array.isArray(stored?.records) ? stored.records.map(validRecord) : [];
    this.runs = Array.isArray(stored?.runs) ? stored.runs : [];
    this.settings = { ...defaults, reduced: Boolean(globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches) };
    for (const [k,v] of Object.entries(defaults)) {
      const value = stored?.settings?.[k];
      if (typeof value !== typeof v) continue;
      if (typeof v === "number" && !(value>=0 && value<=100)) continue;
      if (["hull","coat","mobile","pigment"].includes(k) && (!Number.isInteger(value) || value>(["coat","pigment"].includes(k)?2:3)))continue;
      if (k === "look" && !["form","graphic","orbital"].includes(value)) continue;
      if (k === "quality" && !["auto","high","low"].includes(value)) continue;
      this.settings[k] = value;
    }
  }

  record(run, stars) {
    const id = run.mission.index;
    if (id < 0) return;
    const prev = this.records[id];
    this.records[id] = {
      stars: Math.max(stars, prev?.stars || 0),
      turns: Math.min(run.moves.length, prev?.turns || Infinity),
      seconds: Math.min(run.elapsed, prev?.seconds || Infinity),
    };
    this.runs[id] = null;
  }

  save(run) {
    if (run?.mission.index >= 0 && !run.won) {
      this.selected = run.mission.index;
      this.runs[this.selected] = run.moves.length ? run.save() : null;
    }
    try {
      localStorage.setItem(KEY, JSON.stringify(this));
      return true;
    } catch { return false; }
  }
}
