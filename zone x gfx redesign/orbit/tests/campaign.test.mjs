import {readFileSync} from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";
import {MOVES, Puzzle, STRIDE} from "../../src/editor/Puzzle.js";
import {TileType as T} from "../../src/config/Constants.js";
import {LevelMap} from "../../src/models/LevelMap.js";
import {proposeZones} from "../../src/editor/Generator.js";
import {Mission, obstacles} from "../src/mission.js";
import {campaign, sectors, par} from "../src/sectors.js";
import {Session} from "../src/session.js";
import {ranking} from "../src/interface.js";

const module = new WebAssembly.Module(readFileSync(new URL("../engine/orbit.wasm",import.meta.url)));
const level = id => new Mission(module,campaign(id));

// Independent breadth-first traversal. Include inventory explicitly and try
// waits even on untimed decks, without the A* solver's compact key or heuristic.
function minimum(m) {
  const frontier = [[m.start,0]], seen = new Set();
  for (const [s,cost] of frontier) {
    if (m.won(s)) return cost;
    for (const move of MOVES) {
      const n = m.move(s,move);
      if(!n) continue;
      const key = Object.values(n).join("|");
      if (seen.has(key)) continue;
      seen.add(key);
      frontier.push([n,cost+1]);
      assert.ok(seen.size < 100000,"state space grew unexpectedly");
    }
  }
  return Infinity;
}

for(const [id,sector] of sectors.entries()) {
  test(sector.name + " has an optimal route, recoverable saves and reversible turns", () => {
    const m=level(id);
    assert.ok(!m.patrols.flat().some(i=>obstacles.has(m.tiles[i]) || m.floors[i]<0));
    const {moves,reason} = m.path(m.start);
    assert.ok(moves,reason);
    assert.equal(minimum(m),par[id]);
    assert.equal(moves.length,par[id]);
    const states=m.replay(moves);
    assert.equal(m.won(states.at(-1)),true);
    const run = new Session(m);
    for(const [k,d] of moves.entries()) {
      run.queueMove(d);
      assert.equal(run.step(),undefined);
      assert.deepEqual(run.state,states[k+1]);
      run.segment=null;
      if(k === 8) {
        const save = JSON.parse(JSON.stringify(run.save()));
        const replay = new Session(m,save);
        assert.deepEqual(replay.states,run.states);
        assert.deepEqual(replay.moves,run.moves);
      }
    }
    assert.ok(run.won);
    assert.equal(ranking(run),3);
    run.assisted=true;
    assert.equal(ranking(run),2);
    for(let i=moves.length-1;i>=0;i--) {
      assert.equal(run.undo(),true);
      assert.deepEqual(run.state,states[i]);
    }
    assert.equal(run.undo(),false);
    assert.equal(run.elapsed,0);
    const hint = new Session(m);
    assert.equal(hint.showHint(),undefined);
    assert.ok(hint.hint.length && hint.hint.length < moves.length);
    assert.deepEqual(hint.hint,moves.slice(0,hint.hint.length));
  });
}

test("Invalid inputs neither advance the clock phase nor contaminate a restored run",()=>{
  const mission=level(0);
  const run=new Session(mission,{moves:[1, 12345],elapsed:1234});
  assert.equal(run.elapsed,0);
  assert.deepEqual(run.moves,[]);
  run.queueMove(-1);
  assert.ok(run.step());
  assert.equal(run.state,mission.start);
  assert.equal(run.won,false);
  assert.equal(run.walkTo(-1),"Dieses Feld ist gesperrt.");
  assert.equal(run.walking,false);
  run.walkTo(mission.cores[0]);
  assert.ok(run.auto);
  run.queueMove(1);
  assert.deepEqual(run.queue,[1]);
  assert.ok(!run.auto);
  run.step();
  assert.ok(run.walking);
  assert.ok(run.undo());
  assert.equal(run.state,mission.start);
  assert.ok(!run.walking);
});

test("Click paths cross a timed gate and a linked warp with the right wait",()=>{
  const map=new LevelMap({fillTile:T.WALL});
  map.setPlayerSpawn(1,1).setExitPortal(8,1);
  [T.LASER_DOOR_2A,T.WARP_PAD,T.WALL,T.WARP_PAD,T.PLUTONIUM,T.CONTAINER]
    .forEach((tile,i)=>map.setTile(i+2,1,tile));
  map.addWarpLink(3,1,5,1).addWarpLink(5,1,3,1);
  const zone=map.toZoneData();
  const m=new Mission(module,{zone});
  assert.deepEqual(m.path(m.start,STRIDE+3).moves,[0,1,1]);
  assert.deepEqual(m.path(m.start).moves,[0,1,1,1,1,1]);
  assert.equal(m.path(m.start,STRIDE+4).moves,undefined);
  assert.match(m.path(m.start,null,1).reason,/Suchlimit/);
  assert.throws(()=> new Mission(module,{zone:{...zone,warps:[]}}),/Warp/);
  assert.throws(()=> new Mission(module,{zone:{...zone,area:{width:61,height:333}}}),/Raster/);
});

for (const [width,height] of [[13,9],[34,20],[62,32]]) {
  test("Generated " + width + " × " + height + " Studio solutions replay identically in Orbit",()=>{
    const results=proposeZones({
      width,height,loops:12,pairs:2,difficulty:6,complexity:6,seed:"ZX-4821",attempts:6,disabled:[],
    });
    assert.ok(results.length > 0);
    for(const {zone,moves} of results){
      const orbit=new Mission(module,{zone});
      const editor=new Puzzle(zone);
      const states=orbit.replay(moves);
      assert.deepEqual(states,editor.replay(moves).map(state=>({...state,deck:0,power:0})));
      assert.ok(orbit.won(states.at(-1)));
      const plan=orbit.path(orbit.start);
      assert.ok(plan.moves,plan.reason);
      assert.ok(editor.won(editor.replay(plan.moves).at(-1)));
    }
  });
}
