import wasm from "../engine/orbit.wasm";
import { validateZone } from "../../src/editor/Puzzle.js";
import { Mission, directions } from "./mission.js";
import { FORM, campaign, sectors } from "./sectors.js";
import { Session } from "./session.js";
import { startPlayback, endPlayback, renderPlayback } from "./player.js";
import { View } from "./scene/view.js";
import { Hangar } from "./hangar.js";
import { Input } from "./input.js";
import { PilotLog } from "./log.js";
import { Sound } from "./sound.js";
import { icon, populateIcons } from "./icons.js";
import { clock, el, modal, ranking, soundIcon, status } from "./interface.js";

const MODULE = new WebAssembly.Module(wasm);

class Game {
  constructor() {
    populateIcons();
    this.dialog = el("dialog");
    this.log = new PilotLog();
    this.audio = new Sound(this.log.settings);
    this.view = new View(el("view"), MODULE);
    this.view.quality(this.log.settings);
    this.galleryLabel();
    this.input = new Input(this, el("view"));
    this.connect();
    this.before = performance.now();
    this.fade = 0;
    this.mode = "";
    this.load(sectors[this.log.selected] ? this.log.selected : 0);
    if (location.hash.startsWith("#studio=")) {
      try {
        this.custom(JSON.parse(decodeURIComponent(location.hash.slice(8))));
      } catch (e) { this.notify("Studio-Level ungültig. " + e.message); }
      try { history.replaceState(null,"",location.pathname + location.search); } catch {}
    }
    soundIcon(this.log.settings);
    this.view.draw(1);
    this.before = performance.now();
    requestAnimationFrame(now => this.frame(now));
  }

  get paused() { return this.dialog.open || document.hidden; }

  slots() {
    try {
      const slots = JSON.parse(localStorage.getItem("zonex_custom_levels_v1"));
      if (Array.isArray(slots)) return slots.slice(0,5).map(z => {
        try { validateZone(z); return z; } catch { return null; }
      });
    } catch {}
    return [];
  }

  connect() {
    for (const button of document.querySelectorAll("main button")) {
      button.onclick = () => {
        this.audio.unlock();
        if (button.dataset.dir !== undefined) this.input.move(Number(button.dataset.dir));
        else this.action(button.id);
        if (!this.paused && button.matches(":focus") && !button.matches(":focus-visible")) button.blur();
      };
    }
    this.dialog.onclick = e => {
      const target = e.target.closest("button");
      if (!target) {
        const rect = this.dialog.getBoundingClientRect();
        if (e.target === this.dialog && (e.clientX < rect.left || e.clientX > rect.right ||
          e.clientY < rect.top || e.clientY > rect.bottom)) this.close();
        return;
      }
      this.audio.unlock();
      if (this.hangar) return this.hangar.action(target);
      if (target.dataset.look) {
        this.log.settings.look=target.dataset.look;
        this.applyLook();
        this.log.save(this.run);
        this.close();
      } else if (target.dataset.series) this.menu(target.dataset.series);
      else if (target.dataset.index !== undefined) this.load(Number(target.dataset.index));
      else this.action(target.dataset.action);
    };
    this.dialog.oncancel = e => { e.preventDefault(); this.close(); };
    this.dialog.oninput = e => {
      const setting = e.target.dataset.setting;
      if (!setting) return;
      const t = e.target;
      const value = t.type === "checkbox" ? t.checked : t.type === "range" ? t.valueAsNumber : t.value;
      this.log.settings[setting] = value;
      if (t.type === "range") {
        t.nextElementSibling.textContent = value + " %";
        if (value) this.log.settings.mute = false;
        this.audio.unlock();
        this.audio.apply();
        soundIcon(this.log.settings);
      } else {
        this.applyLook(setting==="look");
      }
      this.log.save(this.run);
    };
    this.dialog.onchange = e => {
      if (e.target.id === "slots" && e.target.value !== "") this.custom(this.slots()[+e.target.value]);
      if (e.target.dataset.setting === "fx") this.audio.play("click");
    };
    el("import").onchange = async e => {
      const file = e.target.files[0];
      if (!file) return;
      e.target.value = "";
      try {
        if (file.size > 262144) throw Error("Maximal 256 KiB.");
        this.custom(JSON.parse(await file.text()));
      } catch (err) { this.notify("Import fehlgeschlagen. " + err.message); }
    };
    if (!document.fullscreenEnabled) el("full").hidden = true;
    document.addEventListener("fullscreenchange", () => {
      el("full").innerHTML = icon(document.fullscreenElement ? "shrink" : "full",24);
    });
    document.addEventListener("visibilitychange", () => {
      this.audio.sleeping = document.hidden;
      this.audio.apply();
      this.before = performance.now();
      if (document.hidden) {
        this.input.clear();
        this.log.save(this.run);
      }
    });
    window.addEventListener("resize", () => {
      this.view.resize();
      this.view.draw(0);
    });
    window.addEventListener("pagehide", () => this.log.save(this.run));
  }

  galleryLabel() {
    const form=this.view.forge.form, label=form?"Galerie":"Hangar";
    const button=el("hangar");
    button.setAttribute("aria-label",label);
    button.title=label+" (G)";
    button.innerHTML=icon(form?"shapes":"ship");
    if (el("escort-label")) el("escort-label").textContent=form?"Mobile anzeigen":"Begleitschiff anzeigen";
  }

  applyLook(rebuild=true) {
    this.view.quality(this.log.settings);
    this.view.resize();
    if(rebuild) {
      this.galleryLabel();
      if(this.run.segment) this.view.animate(this.run.segment);
      this.path();
    }
    this.view.draw(0);
  }

  load(index, fresh = false, draft=this.studio) {
    const data = index < 0 ? {zone: draft} : campaign(index);
    const mission = new Mission(MODULE, data);
    if(index<0)this.studio=draft;
    this.arrival = null;
    this.run = new Session(mission, fresh ? null : this.log.runs[index]);
    status(this.run);
    this.view.history=this.run;
    this.view.load(mission);
    el("scan").setAttribute("aria-pressed","false");
    this.view.sync(this.run.state);
    this.log.save(this.run);
    this.close(true);
    this.input.clear();
    this.notify(index === 0 || index === FORM || this.run.moves.length ? "" : mission.intro, 4.7);
  }

  custom(zone) {
    try {
      validateZone(zone);
      this.load(-1,true,zone);
    } catch (err) { this.notify("Level nicht spielbar. " + err.message); }
  }

  notify(msg, duration = 2.45) {
    if (this.dialog.open && el("modal-note")) {
      el("modal-note").textContent = msg;
      return;
    }
    this.fade = duration;
    el("message").textContent = msg;
    el("message").hidden = !msg;
  }

  menu(which) {
    this.input.clear();
    this.log.save(this.run);
    this.mode = which;
    this.view.nav.hover(-1);
    modal(this, which);
  }

  close(force = false) {
    if(this.hangar){this.hangar.dispose();this.hangar=null;}
    if (!force && this.run.won) {
      if (this.mode !== "win") this.menu("win");
      return;
    }
    this.mode = "";
    if (this.dialog.open) {
      this.dialog.close();
      el("view").focus({preventScroll:true});
    }
    this.before = performance.now();
  }

  action(action) {
    const {orbit} = this.view, {run} = this;
    if (this.replay) {
      const player = this.replay;
      if (action === "pause" || action === "replay-end") return endPlayback(this);
      if (action === "replay-toggle" || action === "wait") player.toggle();
      if (action === "replay-speed") player.speed = player.speed===4 ? 1 : player.speed*2;
      if (action === "undo") player.seek(player.position-1);
      renderPlayback(player);
      if (!["sound","full","turn-left","turn-right","center","scan","zoom-in","zoom-out"].includes(action)) return;
    } else if (run.won && !this.dialog.open) {
      if (this.arrival !== null) this.arrival = 1;
      return;
    }
    if (action !== "sound" && action !== "undo") this.audio.play("click");
    switch (action) {
      case "hangar": this.hangar = new Hangar(this); break;
      case "replay": startPlayback(this); break;
      case "brand": this.menu("looks"); break;
      case "sector": this.menu(run.mission.study?"studies":"sector"); break;
      case "pause": this.menu("pause"); break;
      case "help": this.menu("help"); break;
      case "resume": this.close(); break;
      case "import": el("import").click(); break;
      case "next": this.load(run.mission.index + 1); break;
      case "restart":
        if (run.moves.length) this.menu("restart");
        else this.load(run.mission.index,true);
        break;
      case "retry": this.load(run.mission.index,true); break;
      case "sound":
        this.log.settings.mute = !this.log.settings.mute;
        this.audio.apply();
        this.audio.play("click");
        soundIcon(this.log.settings);
        this.log.save(run);
        break;
      case "full":
        if (document.fullscreenEnabled) {
          const toggle = document.fullscreenElement ? document.exitFullscreen() :
            document.documentElement.requestFullscreen();
          toggle.catch(() => this.notify("Vollbild hier nicht verfügbar."));
        }
        break;
      case "turn-left": orbit.rotate(-1); break;
      case "turn-right": orbit.rotate(1); break;
      case "scan":
        orbit.toggleScan();
        el("scan").setAttribute("aria-pressed",String(orbit.tactical));
        this.notify(orbit.tactical ? "Draufsicht · Ziehen verschiebt die Karte." : "",1.9);
        break;
      case "center":
        orbit.reset();
        el("scan").setAttribute("aria-pressed","false");
        this.notify("");
        break;
      case "zoom-in": orbit.magnify(1.235); break;
      case "zoom-out": orbit.magnify(1/1.235); break;
      case "wait": case "touch-wait": run.queueMove(0); break;
      case "undo":
        if (run.undo()) {
          this.view.sync(run.state);
          this.view.nav.burst.reset();
          this.audio.play("undo");
          this.path();
          this.notify("");
          status(run);
          this.log.save(run);
        }
        break;
      case "hint": {
        if (run.hint.length) {
          run.clear();
          this.notify("");
        } else {
          const reason = run.showHint();
          this.notify(reason || (run.hint[0] === 0 ? "Warte einen Zug." : this.view.forge.form?"Folge der schwarzen Spur.":"Folge der gelben Spur."),2);
        }
        this.path();
        status(run);
        break;
      }
    }
  }

  target(i) {
    const run = this.run;
    if (run.won) return;
    if (i === run.state.pos) {
      run.clear();
      this.path();
      return;
    }
    const reason = run.walkTo(i);
    if (reason) {
      this.audio.play("blocked");
      const d = i - run.state.pos;
      this.notify((directions.includes(d) && run.mission.reason(run.state,d)) || reason);
    } else this.notify("");
    this.path();
  }

  path() {
    const {state, queue, auto, hint} = this.run;
    el("hint").classList.toggle("active",Boolean(hint.length));
    this.view.nav.trace(state,auto ? queue : hint,!auto);
  }

  arrive(segment) {
    const {from, next, warp} = segment;
    const run = this.run;
    this.view.land(segment);
    if (run.won) {
      this.audio.play("win");
      this.input.clear();
      run.clear();
      this.notify("");
      this.log.record(run, ranking(run));
      this.log.save(run);
      this.arrival = 0;
      return;
    }
    if (next.left !== from.left) {
      if(run.mission.study) {
        this.audio.play(next.left>from.left?"undo":"dock");
        if(!next.left) this.notify("Alle Punkte rot. Der Ring ist offen!");
        else if(next.left>from.left)this.notify("Der Punkt ist wieder gelb.",1.45);
      }else{
      this.audio.play("dock");
      this.notify(next.left ? "Kern gesichert." : "Alle Kerne gesichert. Portal offen!");
      }
    } else if (warp) this.audio.play("warp");
    else if (next.used !== from.used) this.audio.play("pickup");
    else if (next.power !== from.power) this.audio.play("switch");
    else if (next.pos === run.mission.exit) this.notify(run.mission.study?"Färbe zuerst alle Punkte rot.":"Sichere zuerst alle Kerne.");
    if (run.hint[0] === 0) this.notify("Warte einen Zug.");
    this.log.save(run);
  }

  advance(dt) {
    const r = this.run;
    if (this.arrival !== null) {
      this.arrival += dt;
      const f = this.log.settings.reduced ? 1 : Math.min(1,this.arrival/.96);
      this.view.jump(f);
      if (f===1) this.menu("win");
      return;
    }
    if (r.moves.length) r.elapsed += dt;
    if (this.fade > 0) {
      this.fade -= dt;
      if (this.fade <= 0) el("message").hidden = true;
    }
    if (r.segment) {
      const segment = r.segment;
      segment.progress = Math.min(1, segment.progress + dt / segment.duration);
      if (segment.progress === 1) {
        this.view.animate(segment);
        r.segment = null;
        this.arrive(segment);
      } else if (!this.log.settings.reduced) this.view.animate(segment);
    }
    if (!r.segment && r.queue.length && !r.won) {
      const problem = r.step();
      if (problem) {
        this.audio.play("blocked");
        this.notify(problem);
      } else {
        this.audio.play(r.segment.lift ? "lift" : r.segment.d ? "step" : "click");
        this.view.animate(r.segment);
      }
      status(r);
      this.path();
    }
    const time = clock(r.elapsed);
    if (el("time").textContent !== time) el("time").textContent = time;
  }

  frame(now) {
    const dt = Math.max(0, (now-this.before)/1000);
    this.before = now;
    this.input.poll(now);
    if(this.hangar && !document.hidden)this.hangar.draw(Math.min(dt,.1));
    if (!this.paused) {
      if (this.replay) {
        const playing = this.replay.playing;
        this.replay.tick(Math.min(dt,.25));
        if (playing !== this.replay.playing) renderPlayback(this.replay);
      } else this.advance(dt);
      this.view.draw(Math.min(dt,.25));
    }
    requestAnimationFrame(t => this.frame(t));
  }
}

const game = new Game();
if (ORBIT_DEBUG) window.orbit = game;
