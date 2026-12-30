import { directions } from "./mission.js";

const keys = {
  ArrowUp:0, KeyW:0, ArrowRight:1, KeyD:1,
  ArrowDown:2, KeyS:2, ArrowLeft:3, KeyA:3,
};
const actions = {
  KeyG:"hangar", KeyV:"brand", KeyQ:"turn-left", KeyE:"turn-right", KeyC:"center", KeyM:"sound", KeyF:"full",
  KeyR:"restart", KeyZ:"undo", Backspace:"undo", KeyH:"hint", Space:"wait",
  KeyP:"pause", Escape:"pause", Equal:"zoom-in", NumpadAdd:"zoom-in",
  Minus:"zoom-out", NumpadSubtract:"zoom-out", KeyI:"help", KeyL:"sector", KeyT:"scan",
};

export class Input {
  constructor(game, canvas) {
    this.game = game;
    this.canvas = canvas;
    this.held = new Map();
    this.pointers = new Map();
    this.buttons = [];
    this.padDirection = -1;
    this.keyboard();
    this.pointer();
    window.addEventListener("blur", () => this.clear());
  }

  clear() {
    this.held.clear();
    this.pointers.clear();
    this.padDirection = -1;
  }

  move(dir) {
    if (this.game.replay) {
      const player = this.game.replay;
      player.seek(player.position+(dir===0 || dir===1 ? 1 : -1));
      this.game.action("seek");
      return;
    }
    const turn = this.game.view.orbit.quadrant;
    const relative = ((dir - turn) % 4 + 4) % 4;
    this.game.run.queueMove(directions[relative]);
  }

  keyboard() {
    window.addEventListener("keydown", e => {
      if (this.game.paused || e.metaKey || e.altKey || (e.ctrlKey && e.code !== "KeyZ")) return;
      if (e.target.tagName === "INPUT" && e.code.startsWith("Arrow")) return;
      if (e.code === "Space" && e.target.tagName === "BUTTON" && e.target.matches(":focus-visible")) return;
      const dir = keys[e.code], action = actions[e.code];
      if (dir === undefined && !action) return;
      e.preventDefault();
      if (e.repeat) return;
      this.game.audio.unlock();
      if (action) this.game.action(action);
      else {
        this.held.set(e.code, dir);
        this.move(dir);
        this.repeatAt = performance.now() + 270;
      }
    });
    window.addEventListener("keyup", e => this.held.delete(e.code));
  }

  pointer() {
    const canvas = this.canvas, pointers = this.pointers, game = this.game;
    canvas.addEventListener("contextmenu", e => e.preventDefault());
    canvas.addEventListener("pointerdown", e => {
      if (game.paused) return;
      game.audio.unlock();
      canvas.focus({preventScroll:true});
      canvas.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, {x:e.clientX, y:e.clientY, pan:e.button !== 0 || e.shiftKey,
        dragged:false, sx:e.clientX, sy:e.clientY});
      if (pointers.size > 1) for (const p of pointers.values()) p.dragged = true;
    });
    canvas.addEventListener("pointermove", e => {
      if (game.paused) return;
      const active = pointers.get(e.pointerId);
      const { nav, orbit } = game.view;
      const x = e.clientX, y = e.clientY;
      if (!active) {
        if (e.pointerType === "mouse" && !game.run.walking) nav.hover(nav.pick(x, y, game.run.state));
        return;
      }
      const dx = x - active.x, dy = y - active.y;
      if (!active.dragged && Math.hypot(active.sx - x, active.sy - y) < 6) return;
      active.dragged = true;
      nav.hover(-1);
      const other = [...pointers.values()].find(p => p !== active);
      if (other) {
        const before = Math.hypot(other.x - active.x, other.y - active.y);
        const after = Math.hypot(other.x - x, other.y - y);
        if (before > 12 && after > 12) orbit.magnify(after / before);
        orbit.pan(dx * .5, dy * .5);
      } else if (active.pan || orbit.tactical) orbit.pan(dx, dy);
      else {
        orbit.angle -= dx * .008;
        orbit.elevation = Math.max(.57, Math.min(1.47,orbit.elevation + dy*.006));
      }
      active.x = x; active.y = y;
    });
    canvas.addEventListener("pointerup", e => {
      const active = pointers.get(e.pointerId);
      pointers.delete(e.pointerId);
      if (!active || active.pan || active.dragged || game.paused || game.replay) return;
      const i = game.view.nav.pick(e.clientX, e.clientY, game.run.state);
      if (i !== -1) game.target(i);
      else {
        game.run.clear();
        game.path();
      }
    });
    for (const event of ["pointercancel","lostpointercapture"])
      canvas.addEventListener(event, e => pointers.delete(e.pointerId));
    canvas.addEventListener("pointerleave", () => game.view.nav.hover(-1));
    canvas.addEventListener("wheel", e => {
      e.preventDefault();
      if (!game.paused) game.view.orbit.magnify(Math.exp(-Math.max(-180,Math.min(180,e.deltaY))*.0016));
    }, {passive:false});
  }

  gamepad() {
    if (!navigator.getGamepads || this.noGamepad) return;
    let pad;
    try { pad = [...navigator.getGamepads()].find(p => p?.mapping === "standard"); }
    catch { this.noGamepad = true; return; }
    if (!pad) { this.padDirection = -1; this.buttons = []; return; }
    const pressed = pad.buttons.map(b => b.pressed);
    const tap = i => pressed[i] && !this.buttons[i];
    const game = this.game;
    if (game.paused) {
      const items = [...game.dialog.querySelectorAll("button:enabled,input,select")];
      const index = Math.max(0,items.indexOf(document.activeElement));
      if (tap(12) || tap(13)) items[(index+(tap(12)?-1:1)+items.length)%items.length]?.focus();
      if (tap(0)) items[index]?.click();
      if (tap(1) || tap(9)) game.close();
    } else {
      const [x,y] = pad.axes;
      let dir = [12,15,13,14].findIndex(i => pressed[i]);
      if (dir < 0 && Math.max(Math.abs(x),Math.abs(y)) > .52)
        dir = Math.abs(x) > Math.abs(y) ? (x>0?1:3) : (y>0?2:0);
      if (dir >= 0 && dir !== this.padDirection) {
        this.move(dir);
        this.repeatAt = performance.now() + 260;
      }
      this.padDirection = dir;
      for (const [k,name] of [[0,"wait"],[1,"undo"],[2,"hint"],[3,"center"],
        [4,"turn-left"],[5,"turn-right"],[8,"sector"],[9,"pause"],[11,"scan"]]) {
        if (tap(k)) game.action(name);
      }
    }
    this.buttons = pressed;
  }

  poll(now) {
    this.gamepad();
    if (this.game.paused || this.game.run.walking || now < this.repeatAt) return;
    const direction = [...this.held.values()].at(-1) ?? this.padDirection;
    if (direction >= 0) this.move(direction);
  }
}
