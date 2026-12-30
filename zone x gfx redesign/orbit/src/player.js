import { Playback } from "./replay.js";
import { el, status } from "./interface.js";
import { icon } from "./icons.js";
import { col, row } from "./sectors.js";

export function renderPlayback(player) {
  const play = el("replay-toggle");
  const symbol = player.playing ? "pause" : player.position===player.length ? "reset" : "play";
  if (symbol !== play.dataset.state) {
    play.dataset.state = symbol;
    play.innerHTML = icon(symbol,20);
    play.setAttribute("aria-label",player.playing ? "Wiederholung pausieren" : "Wiederholung starten");
  }
  el("replay-speed").textContent = player.speed + "×";
}

export function startPlayback(game) {
  const {run,view,audio} = game;
  game.close(true);
  game.input.clear();
  game.notify("");
  document.body.classList.add("review");
  const range = el("replay-turn");
  range.max = run.moves.length;
  const showTurn = sample => {
    status(sample);
    const n = sample.moves.length;
    range.value = n;
    el("replay-position").textContent = n + " / " + run.moves.length;
  };
  const display = {
    reset(sample) {
      view.history=sample;
      view.sync(sample.state);
      view.nav.burst.reset();
      view.nav.trace(sample.state,[]);
      view.angle = -.12;
      for(let j=sample.moves.length-1;j>=0;j--) {
        const d=sample.moves[j];
        if (!d) continue;
        const i=sample.states[j].pos;
        view.angle=Math.atan2(col(i+d)-col(i),row(i+d)-row(i));
        break;
      }
      showTurn(sample);
    },
    begin(s) { view.animate(s); },
    pose(s) { if (!view.reduced) view.animate(s); },
    end(s,sample) {
      view.animate(s);
      view.land(s);
      showTurn(sample);
      if (sample.won) audio.play("win");
      else if (s.from.left !== s.next.left) audio.play("dock");
      else if (s.warp) audio.play("warp");
      else if (s.from.used !== s.next.used) audio.play("pickup");
      else if (s.lift) audio.play("lift");
      else if (s.from.power !== s.next.power) audio.play("switch");
      else audio.play("step");
    }
  };
  const player = new Playback(run,display);
  game.replay = player;
  range.oninput = () => {
    player.seek(range.valueAsNumber);
    renderPlayback(player);
  };
  renderPlayback(player);
  view.resize();
  el("view").focus({preventScroll:true});
}

export function endPlayback(game) {
  game.replay = null;
  game.input.clear();
  document.body.classList.remove("review");
  el("replay-turn").oninput = null;
  game.view.history=game.run;
  game.view.sync(game.run.state);
  game.view.nav.burst.reset();
  game.view.resize();
  game.view.jump(1);
  game.view.draw(1);
  status(game.run);
  game.menu("win");
}
