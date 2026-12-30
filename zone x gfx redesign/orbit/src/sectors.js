import { GridConfig, TileType as T } from "../../src/config/Constants.js";
import { LevelMap } from "../../src/models/LevelMap.js";
import { STRIDE } from "../../src/editor/Puzzle.js";
import { studies } from "./studies.js";

// Each cell is a real platform. Spaces are open vacuum. Heights are relative
// to the lowest deck, in 0.4 m increments. H connects decks 0 and 3.
export const Lift = 1, Switch = 2, Bridge = 3, Inverse = 4;
const mechanisms = { H: Lift, T: Switch, "=": Bridge, "-": Inverse };
const legend = {
  ".": T.FLOOR, "#": T.WALL, "@": T.PLAYER_START, X: T.EXIT_PORTAL,
  "*": T.PLUTONIUM, ":": T.PLUTONIUM, O: T.CONTAINER, K: T.KEY, D: T.LOCKED_DOOR, W: T.WARP_PAD,
  a: T.LASER_DOOR_1A, b: T.LASER_DOOR_1B, c: T.LASER_DOOR_2A, d: T.LASER_DOOR_2B,
  M: T.INSULATING_MAT, "~": T.FORCEFIELD, S: T.SPADE, "%": T.CRUMBLY_DIRT,
  "!": T.SKULL_HAZARD, R: T.ALIEN_DROID_NORMAL,
};
export const cell = (x, y) => y * STRIDE + x;
export const col = i => i % STRIDE;
export const row = i => Math.floor(i / STRIDE);

const orbital = [
  {
    name: "Andockbucht",
    intro: "Bring die gelben Kerne einzeln zu den türkis leuchtenden Sockeln.",
    map: [
      "   ##..    ",
      "  ..O..#..X",
      " ..#.......",
      "#.*..#..#..",
      "#...##...*.",
      " @....O.#. ",
      "  .##...   ",
    ],
    // An angled docking pier, steps up to the exit.
    heights: [[7, 0, 10, 3, 1], [9, 0, 10, 2, 2]],
    patrols: [[[5, 2], [6, 2], [7, 2], [6, 2]]],
  },
  {
    name: "Schleuse 7",
    intro: "Mit einer Schlüsselkarte öffnest du genau eine verriegelte Schleuse.",
    map: [
      "  K..     X. ",
      " ##..#   #.O#",
      " ..#.#   #.. ",
      " @...D...D.. ",
      " #.#.#.#.#.# ",
      " .O*.#.*...# ",
      "  ...  ##.K  ",
    ],
    heights: [[5, 0, 12, 6, 1], [8, 0, 12, 6, 2]],
  },
  {
    name: "Hochdeck",
    intro: "Ein gelber Aufzug verbindet zwei Decks. Fahre hinauf und hole den Kern.",
    map: [
      "   .*.  #..X",
      "   .#....#..",
      "   .##..  H ",
      " .#H   H  . ",
      "#...# #..#.#",
      "..@....#..O.",
      " #.O.#..*.# ",
      "  ..  ..    ",
    ],
    heights: [[0, 0, 11, 2, 3]],
    patrols: [[[4, 5], [5, 5], [6, 5], [5, 5]]],
  },
  {
    name: "Phasenbrücke",
    intro: "Betritt den Blitzschalter, um die unterbrochene Brücke auszufahren.",
    map: [
      "   .T.   .X. ",
      "  .##.   .#.#",
      " #.*..   ..O.",
      "#....#   #.. ",
      "#.@...===..# ",
      " ..##.   .*. ",
      "  .O..   #.. ",
    ],
    heights: [[4, 0, 12, 6, 1], [9, 0, 12, 6, 2]],
  },
  {
    name: "Pulsfeld",
    intro: "Laser takten mit jedem Zug. Warte, bis sich ein Durchgang öffnet.",
    map: [
      "  .*.   .O.# ",
      "  .#.#...#.. ",
      "  .#.b...c.* ",
      "  a  #.#.#.. ",
      " #.. ##.##d  ",
      " .@..d..b..# ",
      " #..#  #..O.X",
    ],
    heights: [[0, 0, 3, 3, 1], [5, 0, 7, 5, 1], [8, 0, 12, 5, 2], [8, 6, 12, 6, 1]],
    patrols: [[[6, 2], [7, 2], [8, 2], [7, 2]]],
  },
  {
    name: "Wurmloch",
    intro: "Violette Warp-Platten transportieren dich mitsamt Fracht zum nächsten Pad.",
    map: [
      " .*.#   .X.. ",
      " .#.W   ##O# ",
      " ..K.   ..D# ",
      " #.     .### ",
      " .@#    .*.W ",
      " .#.W   ##.. ",
      " .O.#    .W. ",
    ],
    heights: [[7, 0, 12, 6, 2], [0, 5, 4, 6, 1]],
  },
  {
    name: "Eisbruch",
    intro: "Die Bohrspitze räumt Geröll. Eine Isoliermatte überbrückt ein Kraftfeld.",
    map: [
      " .S.  .M..   ",
      " .#.  .#.#.X ",
      " ..%..%..#~# ",
      " #.###.#...O.",
      " @..*#%%##.##",
      " .#. #.*..#  ",
      " .O..~..#.M  ",
      "  ..  ...    ",
    ],
    heights: [[5, 0, 12, 7, 1], [9, 0, 12, 7, 2]],
  },
  {
    name: "Polarität",
    intro: "Der Schalter fährt die gegenüberliegende Brücke ein. Wähle die Reihenfolge.",
    map: [
      " .O..    #.*.",
      " .##.    .#..",
      " .T..----..T.",
      " #..#    ####",
      " .@..====..O.",
      " .#..    .##.",
      " ..*.    ..X ",
    ],
    heights: [[5, 0, 8, 6, 1], [9, 0, 12, 6, 2]],
    patrols: [[[3, 4], [3, 3], [3, 2], [3, 3]]],
  },
  {
    name: "Doppelstern",
    intro: "Nutze beide Aufzüge, die Schleuse und das Warp-Paar für drei Lieferungen.",
    map: [
      "  .*..#    O.. ",
      "  .##...a....X ",
      "  W..#.#  #D## ",
      "    H H   .K.. ",
      " #...#..#.##.* ",
      " .@..b..*..#.. ",
      " ..#.#.#.#.... ",
      "  .O...    O.W ",
    ],
    heights: [[0, 0, 14, 2, 3], [10, 3, 14, 4, 2], [10, 5, 14, 7, 1]],
    patrols: [[[6, 5], [7, 5], [8, 5], [7, 5]]],
  },
  {
    name: "Ereignishorizont",
    intro: "Drei Kerne, zwei Stromkreise und die letzte Schleuse vor dem Sprung.",
    map: [
      " .K..   #..O.   #X#",
      " .##.   ..##.   #D#",
      " .*.T---.T..W   .O.",
      " #..#   #.#.#   #a#",
      " .@..===..*.#   .T.",
      " .##.   #H.##   #..",
      " ..O.   ..#..===..*",
      " .W.#   ..b..   .#.",
    ],
    heights: [[8, 6, 18, 7, 3], [16, 0, 18, 5, 3]],
    patrols: [[[8, 2], [8, 1], [9, 1], [8, 1]], [[16, 6], [17, 6], [18, 6], [17, 6]]],
  },
];

// Keep the original save indices stable. Changing visual style never converts
// a mission into another game or invalidates its move history.
export const FORM = orbital.length;
export const sectors = [...orbital, ...studies];

export function campaign(index) {
  const { name, map, heights, patrols = [], intro } = sectors[index];
  const level = new LevelMap({ title: name, fillTile: T.WALL });
  const floors = new Int8Array(GridConfig.TOTAL_TILES).fill(-1);
  const devices = new Int8Array(GridConfig.TOTAL_TILES);
  const pads = [], linked = [];
  for (const [y, line] of map.entries()) {
    for (const [x, mark] of [...line].entries()) {
      if (mark === " ") continue;
      const i = cell(x, y);
      floors[i] = 0;
      for (const [x0, y0, x1, y1, h] of heights)
        if (x >= x0 && x <= x1 && y >= y0 && y <= y1) floors[i] = h;
      devices[i] = mechanisms[mark] || 0;
      if (mark === "@") level.setPlayerSpawn(x, y);
      else if (mark === "X") level.setExitPortal(x, y);
      else if (devices[i]) level.setTile(x, y, T.FLOOR);
      else if (mark in legend) level.setTile(x, y, legend[mark]);
      else throw Error("Unbekanntes Feld " + mark);
      if (mark === "W") pads.push([x, y]);
      if (mark === ":") linked.push(i);
    }
  }
  pads.forEach((pad, k) => level.addWarpLink(...pad, ...pads[(k + 1) % pads.length]));
  const zone = level.toZoneData();
  zone.area = { width: Math.max(13, ...map.map(r => r.length)), height: Math.max(9, map.length) };
  return { zone, floors, devices, intro, index, study:index>=FORM, linked,
    patrols: patrols.map(path => path.map(([x, y]) => cell(x, y))) };
}

// Verified by the campaign tests against the turn graph, including waits.
export const par = [27, 34, 40, 36, 31, 28, 45, 53, 52, 60, 19, 24, 28, 34, 29, 29, 34, 39];
