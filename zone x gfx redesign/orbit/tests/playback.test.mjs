import {readFileSync} from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";
import {Mission} from "../src/mission.js";
import {campaign} from "../src/sectors.js";
import {Session} from "../src/session.js";
import {Playback} from "../src/replay.js";
import {PilotLog} from "../src/log.js";
const module = new WebAssembly.Module(readFileSync(new URL("../engine/orbit.wasm",import.meta.url)));

for (const level of [0,2,5,9]) test("Seek and replay sector " + (level+1) + " without changing its save",()=>{
  const mission = new Mission(module,campaign(level));
  const source = new Session(mission);
  source.moves = mission.path(source.state).moves;
  source.states = mission.replay(source.moves);
  source.elapsed=67;
  const before=source.save();
  let poses=0,steps=0;
  const replay = new Playback(source, {
    reset(run) {assert.deepEqual(run.state,source.states[run.moves.length]);},
    begin(s) {assert.equal(s.progress,0);},
    pose(s) {assert.ok(s.progress>=0 && s.progress<1);poses++;},
    end(s,r) {
      assert.equal(s.progress,1);
      assert.deepEqual(s.next,source.states[r.moves.length]);
      steps++;
    }
  });
  replay.tick(.15);
  assert.ok(poses);
  replay.toggle();
  replay.tick(.5);
  assert.equal(replay.position,0);
  for(let turn=source.moves.length;turn>=0;turn--) {
    replay.seek(turn);
    assert.deepEqual(replay.run.state,source.states[turn]);
    assert.equal(replay.position,turn);
  }
  replay.speed=4;
  replay.toggle();
  for(let tick=0;tick<200;tick++) replay.tick(.083);
  assert.equal(replay.position,source.moves.length);
  assert.equal(steps,source.moves.length);
  assert.equal(replay.playing,false);
  assert.ok(replay.run.won);
  replay.toggle();
  assert.equal(replay.position,0);
  assert.equal(replay.playing,true);
  assert.deepEqual(source.save(),before);
  assert.equal(source.won,true);
});

test("Progress survives reload, ignores malformed records and degrades safely without storage",t=>{
  const mission = new Mission(module,campaign(1));
  const run = new Session(mission);
  const old = Object.getOwnPropertyDescriptor(globalThis,"localStorage");
  t.after(() => {
    if(old) Object.defineProperty(globalThis,"localStorage",old);
    else delete globalThis.localStorage;
  });
  const malicious = {stars:'" onclick="anything', turns:-1, seconds:null};
  let saved = JSON.stringify({records:[malicious],settings:{quality:"weird",music:-20}});
  Object.defineProperty(globalThis,"localStorage",{configurable:true,value:{
    getItem:()=>saved, setItem:(_,value)=>{saved=value;},
  }});
  const first=new PilotLog();
  assert.equal(first.records[0],null);
  assert.equal(first.settings.quality,"auto");
  assert.equal(first.settings.music,39);
  run.queueMove(0);
  run.step();
  run.elapsed=12.4;
  assert.ok(first.save(run));
  run.undo();
  assert.deepEqual(first.runs[1].moves,[0]);
  const second=new PilotLog();
  assert.equal(second.selected,1);
  assert.equal(second.runs[1].elapsed,12.4);
  Object.defineProperty(globalThis,"localStorage",{configurable:true,get(){throw new Error("disabled")}});
  const third=new PilotLog();
  assert.equal(third.save(run),false);
  assert.equal(third.selected,1);
});
