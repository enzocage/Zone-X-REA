import test from "node:test";
import assert from "node:assert/strict";
import { Puzzle, solveZone, validateZone, FAMILIES, STRIDE } from "../src/editor/Puzzle.js";
import { proposeZones } from "../src/editor/Generator.js";
import { LevelMap } from "../src/models/LevelMap.js";
import { TileType as T } from "../src/config/Constants.js";

const settings = {
  width: 33,
  height: 19,
  loops: 12,
  pairs: 2,
  difficulty: 6,
  complexity: 3,
  seed: "ZX-4821",
  attempts: 6,
  disabled: [],
};
function corridor(...row) {
  const m = new LevelMap({ fillTile: T.WALL });
  m.setPlayerSpawn(1, 1).setExitPortal(row.length + 2, 1);
  row.forEach((v, i) => m.setTile(i + 2, 1, v));
  return m.toZoneData();
}
function verify(zone, result = solveZone(zone)) {
  assert.ok(result.moves, result.reason);
  const p = new Puzzle(zone);
  const states = p.replay(result.moves);
  assert.ok(p.won(states.at(-1)));
  return states;
}

test("Pickup capacity, single-use containers, and exit", () => {
  const zone = corridor(T.PLUTONIUM, T.PLUTONIUM, T.CONTAINER, T.CONTAINER);
  const states = verify(zone);
  assert.equal(states[2].left, 2);
  assert.equal(states[2].load, true);
  assert.ok(states.length > 6);
  assert.match(solveZone(corridor(6, 6, 16)).reason, /Container/);
  assert.match(solveZone(corridor(6, 1, 16)).reason, /abgetrennt/);
  assert.match(solveZone(zone, 1).reason, /Suchlimit/);
});
test("Keys and mats are consumed while the spade persists", () => {
  verify(corridor(4, 9, 21, 25, 25, 17, 23, 6, 16));
  for (const pieces of [[4, 9, 9], [17, 23, 23], [25], [9, 4]]) {
    assert.match(solveZone(corridor(...pieces, 6, 16)).reason, /Kein Weg/);
  }
});
test("Timed gate, forced wait and warp skip a wall", () => {
  const zone = corridor(15, 8, 1, 8, 6, 16);
  zone.warps = [
    { src_x: 3, src_y: 1, dst_x: 5, dst_y: 1 },
    { src_x: 5, src_y: 1, dst_x: 3, dst_y: 1 },
  ];
  zone.playfield_bytes[STRIDE + 2] = 14;
  const states = verify(zone);
  assert.equal(states[1].pos, states[0].pos);
  assert.equal(states[3].pos, STRIDE + 5);
  zone.warps = [];
  assert.match(solveZone(zone).reason, /Warp/);
});
test("Reject malformed grid, coordinates and warp metadata", () => {
  const z = corridor(6, 16);
  for (const change of [
    { playfield_bytes: [0] },
    { player_start: { x: -1, y: 0 } },
    { warps: [null] },
    { area: { width: 88, height: 1 } },
    { colors: [1] },
  ])
    assert.throws(() => validateZone({ ...z, ...change }));
});
test("Reproducible, diverse proposals with selected families", () => {
  const cfg = { ...settings, complexity: 6, disabled: [1, 3, 6] };
  const a = proposeZones(cfg);
  assert.deepEqual(proposeZones(cfg), a);
  assert.equal(new Set(a.map((r) => r.zone.playfield_bytes.join())).size, 3);
  for (const result of a) {
    verify(result.zone, result);
    for (const i of cfg.disabled)
      for (const t of FAMILIES[i][1]) assert.ok(!result.zone.playfield_bytes.includes(t));
  }
});
for (const [width, height] of [
  [13, 9],
  [34, 20],
  [62, 32],
])
  for (const complexity of [0, 3, 6]) {
    test(
      "Generated " +
        width +
        " × " +
        height +
        ", tier " +
        complexity +
        " replays and honours required gates",
      () => {
        const cfg = { ...settings, width, height, complexity, pairs: 4, difficulty: 9, loops: 35 };
        const results = proposeZones(cfg);
        assert.ok(results.length > 0);
        for (const r of results) {
          const tiles = r.zone.playfield_bytes;
          assert.deepEqual(r.zone.area, { width, height });
          assert.equal(tiles.filter((t) => t === T.PLUTONIUM).length, cfg.pairs);
          const visits = verify(r.zone, r).map((s) => tiles[s.pos]);
          if (!complexity) assert.ok(tiles.every((t) => FAMILIES[0][1].includes(t)));
          else
            for (const t of [4, 9, 21, 25, 17, 23])
              assert.ok(visits.includes(t), "Missing tool/gate " + t);
        }
      },
    );
  }
test("Full tier on a large board uses every palette component", () => {
  const answers = proposeZones({ ...settings, width: 62, height: 32, complexity: 6 });
  assert.ok(answers.length);
  const tiles = new Set(answers[0].zone.playfield_bytes);
  for (const [, family] of FAMILIES) for (const t of family) assert.ok(tiles.has(t));
});
