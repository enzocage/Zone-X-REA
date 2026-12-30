import { GridConfig, TileType } from "../config/Constants.js";
import { EDITOR_PALETTE_CATALOG } from "../config/TileCatalog.js";
import { LevelMap } from "../models/LevelMap.js";
import { STRIDE, MOVES, FAMILIES, Puzzle, solveZone, validateZone } from "./Puzzle.js";
import { proposeZones } from "./Generator.js";
import { paintBoard, paintPalette } from "./StudioView.js";

const STORAGE_KEY = "zonex_custom_levels_v1";
const ui = (id) => document.getElementById(id);
const numberAt = (id) => Number(ui(id).value);
const slotNumber = () => GridConfig.FIRST_CUSTOM_ZONE + numberAt("editor-slot-select");

export class LevelEditorController {
  constructor(app) {
    this.app = app;
    this.modal = ui("editor-modal");
    this.canvas = ui("editor-canvas");
    this.embeddedWorker = ui("standalone-worker");
    this.customSlots = Array(GridConfig.CUSTOM_SLOT_COUNT).fill(null);
    try {
      const slots = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (Array.isArray(slots) && slots.length === this.customSlots.length)
        this.customSlots = slots.map((z) => {
          try {
            validateZone(z);
            return z;
          } catch {
            return null;
          }
        });
    } catch {
      /* Local storage may be unavailable for file URLs. */
    }
    this.undo = [];
    this.redo = [];
    this.tool = "pen";
    this.tile = TileType.WALL;
    this.zoom = 1;
  }

  initUI() {
    this.bindSettings();
    this.bindLibrary();
    this.bindSolver();
    this.bindDrawing();
    ui("btn-open-editor").onclick = () => this.openEditor();
    ui("btn-editor-close").onclick = () => this.closeEditor();
    ui("level-name").onchange = () => {
      if (!this.zone) return;
      this.zone.title = ui("level-name").value.trim() || "Mein Level";
      ui("level-name").value = this.zone.title;
      this.scheduleSave();
    };
    new ResizeObserver(() => this.fit()).observe(ui("stage"));
  }

  openEditor() {
    this.modal.classList.remove("hidden");
    document.querySelector(".app-shell").inert = true;
    this.app.input.pressedKeys.clear();
    if (!this.zone) {
      this.blank();
      this.search(true);
    }
    this.fit();
    this.canvas.focus({ preventScroll: true });
  }

  closeEditor() {
    this.cancelSearch();
    this.stopPlayback();
    this.modal.classList.add("hidden");
    document.querySelector(".app-shell").inert = false;
    ui("btn-open-editor").focus({ preventScroll: true });
  }

  say(msg) {
    ui("studio-message").textContent = msg;
  }

  settings() {
    const disabled = [];
    ui("families")
      .querySelectorAll("input")
      .forEach((el, k) => {
        if (!el.checked) disabled.push(k + 1);
      });
    return {
      width: numberAt("level-width"),
      height: numberAt("level-height"),
      difficulty: numberAt("difficulty"),
      complexity: numberAt("complexity"),
      pairs: numberAt("pairs"),
      loops: numberAt("loops"),
      attempts: numberAt("attempts"),
      seed: ui("seed").value,
      disabled,
    };
  }

  bindSettings() {
    for (const [name] of FAMILIES.slice(1)) {
      const label = document.createElement("label"),
        box = document.createElement("input"),
        span = document.createElement("span");
      box.type = "checkbox";
      box.checked = true;
      span.textContent = name;
      label.append(box, span);
      ui("families").append(label);
    }
    const sync = () => {
      const cfg = this.settings();
      ui("families")
        .querySelectorAll("input")
        .forEach((el, k) => (el.disabled = k >= cfg.complexity));
      this.modal.querySelectorAll("output").forEach((out) => {
        const id = out.getAttribute("for"),
          v = numberAt(id);
        out.textContent =
          id === "difficulty"
            ? v + " / 10"
            : id === "complexity"
              ? ["Basis", "Schlüssel", "Spaten", "Matten", "Boni", "Laser", "Alle"][v]
              : id === "loops"
                ? v + " %"
                : v;
      });
    };
    this.sync = sync;
    this.modal.querySelector(".studio-controls").oninput = () => {
      if (this.task) this.cancelSearch();
      sync();
    };
    sync();
    ui("roll").onclick = () => {
      this.cancelSearch();
      ui("seed").value = "ZX-" + Math.floor(Math.random() * 1000000);
    };
    this.modal.querySelectorAll("[data-section]").forEach(
      (b) =>
        (b.onclick = () => {
          this.modal.querySelector("." + b.dataset.section).scrollIntoView();
        }),
    );
    ui("btn-editor-clear").onclick = () => this.blank();
    ui("btn-editor-random").onclick = () => (this.task ? this.cancelSearch() : this.search(true));
    ui("suggestions").textContent = "Noch keine Vorschläge";
  }

  blank() {
    const { width, height } = this.settings();
    const m = new LevelMap({ zoneNumber: slotNumber(), title: "Mein Level", fillTile: TileType.WALL });
    m.fillRect(1, 1, width - 2, height - 2)
      .setPlayerSpawn(1, 1)
      .setExitPortal(width - 2, height - 2);
    m.setTile(3, 2, TileType.PLUTONIUM).setTile(width - 4, height - 3, TileType.CONTAINER);
    this.load({ ...m.toZoneData(), area: { width, height } });
    this.say("Neue Karte. Stift wählen und auf dem Raster zeichnen.");
  }

  snapshot() {
    this.undo.push(structuredClone(this.zone));
    if (this.undo.length > 60) this.undo.shift();
    this.redo = [];
  }

  history(from, to) {
    if (!from.length) return;
    to.push(this.zone);
    this.load(from.pop(), null, false);
    this.say("Bearbeitungsstand wiederhergestellt.");
  }

  load(zone, answer = null, remember = true) {
    const area = validateZone(zone);
    if (this.zone && remember) this.snapshot();
    this.zone = structuredClone(zone);
    const { player_start, exit_pos, playfield_bytes } = this.zone;
    playfield_bytes[player_start.y * STRIDE + player_start.x] = TileType.PLAYER_START;
    playfield_bytes[exit_pos.y * STRIDE + exit_pos.x] = TileType.EXIT_PORTAL;
    this.zone.area = area;
    this.zone.title = String(zone.title || "Zone " + zone.zone).slice(0, 60);
    this.zone.warps ??= [];
    ui("level-name").value = this.zone.title;
    ui("level-width").value = area.width;
    ui("level-height").value = area.height;
    const cfg = zone.generator;
    if (cfg && typeof cfg.seed === "string" && Array.isArray(cfg.disabled)) {
      for (const id of ["difficulty", "complexity", "loops", "pairs", "seed", "attempts"]) {
        if (id !== "attempts" || [6, 12, 24, 48].includes(cfg[id])) ui(id).value = cfg[id];
      }
      ui("families")
        .querySelectorAll("input")
        .forEach((el, k) => (el.checked = !cfg.disabled.includes(k + 1)));
    }
    this.sync();
    this.reset(answer);
    this.fit();
    this.scheduleSave();
  }

  buildZoneData() {
    const z = this.zone;
    const m = new LevelMap({
      zoneNumber: slotNumber(),
      title: z.title,
      tiles: z.playfield_bytes,
      playerSpawn: z.player_start,
      exitPortal: z.exit_pos,
      palette: z.colors,
      warpGates: z.warps,
    });
    return { ...m.toZoneData(), area: z.area, generator: z.generator };
  }

  reset(answer = null) {
    this.cancelSearch();
    this.stopPlayback();
    this.puzzle = new Puzzle(this.zone);
    this.testState = null;
    this.frames = answer?.moves ? this.puzzle.replay(answer.moves) : null;
    this.index = 0;
    ui("try").textContent = "2D-Test";
    ui("dpad").hidden = true;
    ui("replay").hidden = !this.frames;
    ui("timeline").max = answer?.moves?.length || 0;
    ui("show-path").checked = false;
    ui("solve-state").textContent = this.frames
      ? "✓ Lösbar"
      : answer
        ? answer.limited
          ? "Offen"
          : "Kein Weg"
        : "Ungeprüft";
    const metrics = ui("metrics");
    metrics.replaceChildren();
    for (const [label, value] of [
      ["Züge", answer?.moves?.length],
      ["Zustände", answer?.visited],
      ["Kerne", this.puzzle.cores.length],
    ]) {
      const div = document.createElement("div"),
        strong = document.createElement("strong");
      strong.textContent = value ?? "–";
      div.append(strong, label);
      metrics.append(div);
    }
    ui("suggestions")
      .querySelectorAll("button")
      .forEach((b) => b.classList.remove("active"));
    this.draw();
  }

  fit() {
    if (!this.puzzle || !ui("stage").clientWidth) return;
    const { width, height } = this.puzzle;
    const unit =
      Math.min((ui("stage").clientWidth - 34) / width, (ui("stage").clientHeight - 30) / height) *
      this.zoom;
    this.canvas.style.width = width * unit + "px";
    this.canvas.style.height = height * unit + "px";
  }

  draw() {
    const p = this.puzzle;
    const state = this.testState || this.frames?.[this.index] || p.start;
    const route = !this.testState && ui("show-path").checked && this.frames ? this.frames : [];
    paintBoard(this.canvas, p, state, route);
    ui("editor-status").textContent =
      p.width + " × " + p.height + "  ·  " + p.cores.length + " Kerne  ·  " + p.bins.length + " Tanks";
    ui("undo").disabled = !this.undo.length;
    ui("redo").disabled = !this.redo.length;
    ui("timeline").value = this.index;
    const progress = this.testState
      ? "2D-Test"
      : this.frames
        ? "Zug " + this.index + " / " + (this.frames.length - 1)
        : "";
    ui("inventory").textContent = progress
      ? (p.won(state) ? "✓ Ziel erreicht! " : progress + " · ") +
        state.left +
        " offen · " +
        (state.load ? "Kern · " : "") +
        state.keys +
        " Schlüssel · " +
        state.mats +
        " Matten" +
        (state.spade ? " · Spaten" : "")
      : "";
  }

  cancelSearch() {
    if (!this.task) return;
    this.task.worker?.terminate();
    if (this.task.workerUrl) URL.revokeObjectURL(this.task.workerUrl);
    this.task = null;
    ui("btn-editor-random").textContent = "✦ Vorschläge generieren";
    ui("solve").disabled = false;
    this.say("Suche beendet.");
  }

  search(generate) {
    const task = {};
    this.task = task;
    const data = generate ? { cfg: this.settings() } : { zone: this.buildZoneData() };
    ui("btn-editor-random").textContent = "Suche abbrechen";
    ui("solve").disabled = true;
    this.say(generate ? "Varianten werden geprüft …" : "Suche eine Route …");
    const progress = (n) => this.say("Prüfe Variante " + n + " von " + data.cfg.attempts + " …");
    const finish = ({ result, error }) => {
      if (this.task !== task) return;
      this.cancelSearch();
      if (error) return this.say(error);
      if (!generate) {
        this.reset(result);
        this.say(result.reason || "Gelöst im 2D-Modell. Route abspielen oder einzelne Schritte prüfen.");
      } else {
        const panel = ui("suggestions");
        panel.replaceChildren();
        if (!result.length) return this.say("Keine Lösung im Suchbudget. Seed oder Suchumfang ändern.");
        for (const candidate of result) {
          const btn = document.createElement("button"),
            thumb = document.createElement("canvas");
          const text = document.createElement("span"),
            sub = document.createElement("small");
          const puzzle = new Puzzle(candidate.zone);
          paintBoard(thumb, puzzle, puzzle.start, [], true);
          text.textContent = candidate.zone.title;
          sub.textContent = candidate.moves.length + " Züge · " + candidate.detour + " zurück";
          sub.title = "Züge auf bereits besuchte Felder, inklusive Warten";
          text.append(sub);
          btn.append(thumb, text);
          btn.onclick = () => {
            this.load(candidate.zone, candidate);
            btn.classList.add("active");
            this.say(
              candidate.missing && candidate.zone.generator.complexity === 6
                ? "2D-Lösung geprüft. Für alle Bausteine eine größere Fläche wählen."
                : "Im 2D-Modell gelöst. Mit „Route“ den Lösungsweg prüfen oder selbst spielen.",
            );
            if (matchMedia("(max-width:920px)").matches) this.modal.scrollTop = 0;
          };
          panel.append(btn);
        }
        panel.firstChild.click();
      }
    };
    // The standalone HTML embeds the worker to avoid file:// module imports.
    const fallback = () =>
      setTimeout(() => {
        if (this.task !== task) return;
        try {
          finish({ result: generate ? proposeZones(data.cfg, progress) : solveZone(data.zone) });
        } catch (err) {
          finish({ error: err.message });
        }
      }, 25);
    if (!window.Worker || (!this.embeddedWorker && location.protocol === "file:")) return fallback();
    try {
      if (this.embeddedWorker) {
        const script = new Blob([this.embeddedWorker.textContent], { type: "text/javascript" });
        task.workerUrl = URL.createObjectURL(script);
        task.worker = new Worker(task.workerUrl);
      } else {
        task.worker = new Worker("src/editor/SearchWorker.js", { type: "module" });
      }
      task.worker.onmessage = ({ data }) => (data.progress ? progress(data.progress) : finish(data));
      task.worker.onerror = () => {
        task.worker.terminate();
        fallback();
      };
      task.worker.postMessage(data);
    } catch {
      fallback();
    }
  }

  stopPlayback() {
    clearInterval(this.timer);
    this.timer = null;
    ui("run").textContent = "▷ Route";
  }

  bindSolver() {
    ui("solve").onclick = () => this.search(false);
    const seek = (i) => {
      this.stopPlayback();
      this.index = Math.max(0, Math.min(this.frames.length - 1, i));
      this.draw();
    };
    ui("back").onclick = () => seek(this.index - 1);
    ui("next").onclick = () => seek(this.index + 1);
    ui("timeline").oninput = () => seek(numberAt("timeline"));
    ui("show-path").onchange = () => this.draw();
    ui("run").onclick = () => {
      if (this.timer) return this.stopPlayback();
      if (this.index === this.frames.length - 1) this.index = 0;
      ui("run").textContent = "Ⅱ Pause";
      this.timer = setInterval(() => {
        this.index++;
        this.draw();
        if (this.index === this.frames.length - 1) this.stopPlayback();
      }, numberAt("speed"));
    };
    ui("speed").onchange = () => {
      if (!this.timer) return;
      this.stopPlayback();
      ui("run").click();
    };
    ui("try").onclick = () => {
      this.stopPlayback();
      this.testState = this.testState ? null : this.puzzle.start;
      ui("try").textContent = this.testState ? "Beenden" : "2D-Test";
      ui("dpad").hidden = !this.testState;
      ui("replay").hidden = !!this.testState || !this.frames;
      this.say(
        this.testState
          ? "Pfeiltasten zum Bewegen, Leertaste zum Warten. Erst alle Kerne abliefern, dann zum Ziel."
          : "Test beendet.",
      );
      this.draw();
      this.canvas.focus({ preventScroll: true });
    };
    const step = (k) => {
      if (!this.testState || this.puzzle.won(this.testState)) return;
      const next = this.puzzle.move(this.testState, MOVES[k]);
      if (!next) return this.say("Weg blockiert. Inventar und Laserphase prüfen.");
      this.testState = next;
      this.say(
        this.puzzle.won(next)
          ? "Ziel erreicht! Alle Kerne abgeliefert."
          : "2D-Test · Pfeiltasten bewegen · Leertaste wartet",
      );
      this.draw();
    };
    ui("dpad")
      .querySelectorAll("button")
      .forEach((btn) => (btn.onclick = () => step(+btn.dataset.d)));
    this.modal.addEventListener("keydown", (e) => {
      e.stopPropagation();
      if (e.key === "Escape") return this.closeEditor();
      if (e.target.matches("input,select")) return;
      const k = ["ArrowUp", "ArrowRight", "ArrowDown", "ArrowLeft", " "].indexOf(e.key);
      if (this.testState && k >= 0) {
        e.preventDefault();
        step(k);
      }
      if ((e.ctrlKey || e.metaKey) && ["z", "y"].includes(e.key.toLowerCase())) {
        e.preventDefault();
        ui(e.shiftKey || e.key.toLowerCase() === "y" ? "redo" : "undo").click();
      }
    });
  }

  bindDrawing() {
    const select = (item) => {
      this.tile = item.id;
      ui("brush-label").textContent = item.label;
      ui("editor-palette")
        .querySelectorAll("button")
        .forEach((b) => b.classList.toggle("active", +b.dataset.tile === this.tile));
    };
    paintPalette(ui("editor-palette"), EDITOR_PALETTE_CATALOG, select);
    select(EDITOR_PALETTE_CATALOG.find((item) => item.id === this.tile));
    ui("undo").onclick = () => this.history(this.undo, this.redo);
    ui("redo").onclick = () => this.history(this.redo, this.undo);
    ui("zoom").onchange = () => {
      this.zoom = numberAt("zoom");
      this.fit();
    };
    const tools = ui("draw-tools").querySelectorAll("button");
    for (const btn of tools)
      btn.onclick = () => {
        this.tool = btn.dataset.tool;
        tools.forEach((b) => b.classList.toggle("active", b === btn));
      };
    const grid = (e) => {
      const r = this.canvas.getBoundingClientRect();
      return [
        Math.floor(((e.clientX - r.left) * this.puzzle.width) / r.width),
        Math.floor(((e.clientY - r.top) * this.puzzle.height) / r.height),
      ];
    };
    let stroke;
    const paint = (e) => {
      const [x, y] = grid(e);
      ui("coords").textContent = "X " + x + "  Y " + y;
      if (!stroke || stroke.pointer !== e.pointerId) return;
      const { sx, sy, tile, base } = stroke;
      const { width: w, height: h } = this.puzzle;
      if (x < 0 || y < 0 || x >= w || y >= h) return;
      const z = this.zone;
      if (this.tool !== "pen") {
        z.playfield_bytes = base.slice();
        z.player_start = { ...stroke.spawn };
        z.exit_pos = { ...stroke.exit };
      }
      const cells = z.playfield_bytes;
      const put = (a, b) => {
        const i = b * STRIDE + a,
          t = cells[i];
        if (t === TileType.PLAYER_START || t === TileType.EXIT_PORTAL) return;
        if (
          tile === TileType.WARP_PAD &&
          (a < 1 ||
            a >= w - 1 ||
            [cells[i - 1], cells[i + 1]].some((v) => [11, 22, 2, 3, 8].includes(v)))
        )
          return;
        if ([2, 3, 8].includes(t)) {
          const center = t === 2 ? i + 1 : t === 3 ? i - 1 : i;
          if (cells[center - 1] === 2) cells[center - 1] = 0;
          if (cells[center] === 8) cells[center] = 0;
          if (cells[center + 1] === 3) cells[center + 1] = 0;
        }
        if (tile === 11 || tile === 22) {
          const key = tile === 11 ? "player_start" : "exit_pos",
            pos = z[key];
          const other = tile === 11 ? z.exit_pos : z.player_start;
          cells[pos.y * STRIDE + pos.x] =
            other.x === pos.x && other.y === pos.y ? (tile === 11 ? 22 : 11) : 0;
          z[key] = { x: a, y: b };
        }
        if (tile === 8) {
          cells[i - 1] = 2;
          cells[i + 1] = 3;
        }
        cells[i] = tile;
      };
      if ([11, 22, 8].includes(tile)) put(x, y);
      else if (this.tool === "fill") {
        const first = sy * STRIDE + sx,
          match = cells[first];
        const todo = [first],
          seen = new Set(todo);
        for (const i of todo) {
          put(i % STRIDE, Math.floor(i / STRIDE));
          for (const d of MOVES.slice(0, 4)) {
            const j = i + d;
            if (
              !seen.has(j) &&
              j >= 0 &&
              j < h * STRIDE &&
              j % STRIDE < w &&
              Math.abs((i % STRIDE) - (j % STRIDE)) <= 1 &&
              base[j] === match
            ) {
              seen.add(j);
              todo.push(j);
            }
          }
        }
      } else if (this.tool === "box") {
        for (let a = Math.min(x, sx); a <= Math.max(x, sx); a++) {
          put(a, sy);
          put(a, y);
        }
        for (let b = Math.min(y, sy); b <= Math.max(y, sy); b++) {
          put(sx, b);
          put(x, b);
        }
      } else {
        const length = Math.max(1, Math.abs(sx - x), Math.abs(sy - y));
        for (let k = 0; k <= length; k++)
          put(Math.round(sx + ((x - sx) * k) / length), Math.round(sy + ((y - sy) * k) / length));
        if (this.tool === "pen") {
          stroke.sx = x;
          stroke.sy = y;
        }
      }
      const pads = [];
      cells.forEach((v, i) => {
        if (v === 8) pads.push(i);
      });
      const changed =
        pads.length !== stroke.warps.length ||
        stroke.warps.some((link) => cells[link.src_y * STRIDE + link.src_x] !== 8);
      z.warps = changed
        ? pads.length < 2
          ? []
          : pads.map((i, k) => {
              const j = pads[(k + 1) % pads.length];
              return {
                src_x: i % STRIDE,
                src_y: Math.floor(i / STRIDE),
                dst_x: j % STRIDE,
                dst_y: Math.floor(j / STRIDE),
              };
            })
        : stroke.warps;
      if (pads.length > GridConfig.MAX_WARP_GATES) {
        this.zone = this.undo.pop();
        stroke = null;
        this.reset();
        this.say("Maximal 24 Warp-Pads.");
        return;
      }
      this.puzzle = new Puzzle(z);
      this.draw();
    };
    this.canvas.oncontextmenu = (e) => e.preventDefault();
    this.canvas.onpointerdown = (e) => {
      if (stroke || this.testState || e.button === 1) return;
      e.preventDefault();
      this.canvas.setPointerCapture(e.pointerId);
      this.snapshot();
      clearTimeout(this.saveTimer);
      this.reset();
      this.say("Karte bearbeitet. Zum erneuten Prüfen den Solver starten.");
      const [sx, sy] = grid(e);
      stroke = {
        sx,
        sy,
        pointer: e.pointerId,
        tile: e.button === 2 ? 0 : this.tile,
        base: this.zone.playfield_bytes.slice(),
        spawn: this.zone.player_start,
        exit: this.zone.exit_pos,
        warps: this.zone.warps,
      };
      paint(e);
    };
    this.canvas.onpointermove = (e) => {
      if (!stroke || this.tool !== "fill") paint(e);
    };
    this.canvas.onlostpointercapture = () => {
      if (!stroke) return;
      stroke = null;
      this.reset();
      this.scheduleSave();
    };
  }

  bindLibrary() {
    ui("editor-template-select").onchange = (e) => {
      if (!e.target.value) return;
      try {
        this.load(this.app.getZoneDataByNumber(+e.target.value));
        this.say("Vorlage geladen.");
      } catch (err) {
        this.say(err.message);
      }
      e.target.value = "";
    };
    ui("slot-load").onclick = () => {
      const zone = this.customSlots[numberAt("editor-slot-select")];
      if (!zone) return this.say("Dieser Slot ist leer.");
      this.load(zone);
      this.say("Lokaler Spielstand geladen.");
    };
    const saveSlot = (play) => {
      const z = this.buildZoneData();
      this.customSlots[numberAt("editor-slot-select")] = z;
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.customSlots));
        this.say("Lokal gesichert in Slot " + (numberAt("editor-slot-select") + 1) + ".");
      } catch {
        this.say("Browserspeicher nicht verfügbar. Bitte JSON exportieren.");
      }
      this.app.refreshZoneDropdown(play ? z.zone : null);
      if (play) {
        this.closeEditor();
        this.app.loadAnyZone(z.zone, 1, true);
      }
    };
    ui("btn-editor-save-slot").onclick = () => saveSlot(false);
    ui("btn-editor-play").onclick = () => saveSlot(true);
    ui("btn-editor-orbit").onclick = () => {
      // The fragment stays in the browser. Play an unsaved draft without
      // overwriting a slot, including from file:// with isolated storage.
      const level = this.buildZoneData();
      const puzzle = new Puzzle(level);
      if (!puzzle.cores.length || puzzle.bins.length < puzzle.cores.length)
        return this.say("Setze mindestens einen Kern und einen Container pro Kern.");
      if (puzzle.tiles.some((t, i) => t === TileType.WARP_PAD && !puzzle.pads.has(i)))
        return this.say("Verbinde alle Warp-Pads vor dem Start.");
      const fragment = encodeURIComponent(JSON.stringify(level));
      window.open("orbit.html#studio=" + fragment, "_blank", "noopener");
    };
    ui("btn-editor-export").onclick = () => {
      const blob = new Blob([JSON.stringify(this.buildZoneData(), null, 2)], {
        type: "application/json",
      });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "zonex-" + this.zone.title.replace(/[^a-z0-9_-]+/gi, "-") + ".json";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    };
    ui("btn-editor-import").onclick = () => ui("editor-file-import").click();
    ui("editor-file-import").onchange = async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      e.target.value = "";
      try {
        if (file.size > 262144) throw Error("Maximal 256 KiB.");
        this.load(JSON.parse(await file.text()));
        this.say("JSON geladen. Der Solver kann das Level jetzt prüfen.");
      } catch (err) {
        this.say("Import fehlgeschlagen. " + err.message);
      }
    };
    if (this.embeddedWorker || location.protocol === "file:") {
      ui("repo-save").hidden = true;
      ui("autosave").closest("label").hidden = true;
      ui("autosave").checked = false;
      ui("repo-status").textContent = "Offline · Speichere deine Level als JSON-Datei.";
      return;
    }
    ui("repo-save").onclick = () => this.saveRepo();
    ui("autosave").onchange = () => this.scheduleSave();
  }

  scheduleSave() {
    clearTimeout(this.saveTimer);
    if (ui("autosave").checked) this.saveTimer = setTimeout(() => this.saveRepo(), 1500);
  }

  async saveRepo() {
    clearTimeout(this.saveTimer);
    const status = ui("repo-status");
    status.textContent = "Speichere …";
    try {
      const response = await fetch("/api/levels", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(this.buildZoneData()),
      });
      if (!response.ok) throw Error();
      const { path } = await response.json();
      status.textContent = "Gesichert · " + path;
      this.say(status.textContent);
    } catch {
      ui("autosave").checked = false;
      status.textContent =
        "Speichern fehlgeschlagen. Lokalen Server mit python3 studio.py starten oder JSON exportieren.";
      this.say(status.textContent);
    }
  }
}
