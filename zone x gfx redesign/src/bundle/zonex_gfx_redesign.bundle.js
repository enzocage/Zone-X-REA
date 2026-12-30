(function () {
  "use strict";

  // =========================================================================
  // Module: config/Constants.js
  // =========================================================================
/**
 * src/config/Constants.js
 * Central domain constants, enumerations, and system configuration for Zone X.
 */
const GridConfig = Object.freeze({
  WIDTH: 62,
  HEIGHT: 32,
  TOTAL_TILES: 62 * 32,
  SCREEN_WIDTH_PX: 320,
  SCREEN_HEIGHT_PX: 208,
  PLAYFIELD_ROW_STRIDE: 128,
  MAX_MOVING_ENEMIES: 32,
  MAX_WARP_GATES: 24,
  CUSTOM_SLOT_COUNT: 5,
  FIRST_BONUS_ZONE: 13,
  FIRST_CUSTOM_ZONE: 23,
});
const ScreenMode = Object.freeze({
  TITLE: "title",
  FEATURES: "features",
  IN_GAME: "ingame",
  HALL_OF_FAME: "halloffame",
});
const DisplayListAddress = Object.freeze({
  [ScreenMode.TITLE]: 0x3CE5,
  [ScreenMode.FEATURES]: 0x939C,
  [ScreenMode.IN_GAME]: 0x3C8B,
  [ScreenMode.HALL_OF_FAME]: 0x8F08,
});
const RefreshStandard = Object.freeze({
  PAL_50HZ: {
    hz: 50,
    frameDurationMs: 20.0,
    mainLoopCycles: 23500,
    masterClockHz: 1773447.0,
    buttonLabel: "Mode: 50 Hz (PAL)",
    badgeLabel: "ATARI 800XL PAL (50.00 Hz)",
  },
  NTSC_60HZ: {
    hz: 60,
    frameDurationMs: 1000.0 / 60.0,
    mainLoopCycles: 19500,
    masterClockHz: 1789772.5,
    buttonLabel: "Mode: 60 Hz (NTSC)",
    badgeLabel: "ATARI 800XL NTSC (60.00 Hz)",
  },
});
const TileType = Object.freeze({
  FLOOR: 0,
  WALL: 1,
  WARP_FRAME_LEFT: 2,
  WARP_FRAME_RIGHT: 3,
  KEY: 4,
  RADIATION_CAPSULE: 5,
  PLUTONIUM: 6,
  DOOR_MARKER_A: 7,
  WARP_PAD: 8,
  LOCKED_DOOR: 9,
  LASER_DOOR_1A: 10,
  PLAYER_START: 11,
  LASER_DOOR_1B: 13,
  LASER_DOOR_2A: 14,
  LASER_DOOR_2B: 15,
  CONTAINER: 16,
  INSULATING_MAT: 17,
  EXTRA_TIME: 19,
  MYSTERY_BOX: 20,
  SPADE: 21,
  EXIT_PORTAL: 22,
  FORCEFIELD: 23,
  SKULL_HAZARD: 24,
  CRUMBLY_DIRT: 25,
  ALIEN_DROID_NORMAL: 26,
  ALIEN_DROID_FAST: 27,
});
const PalettePreset = Object.freeze({
  TWIN_REACTORS: [0x28, 0xCA, 0x94, 0x46],
  EXCAVATION_GOLD: [0x36, 0xEA, 0x24, 0x88],
  LASER_GAUNTLET: [0x44, 0x1E, 0x82, 0xC8],
  QUANTUM_LABYRINTH: [0x94, 0xAC, 0x72, 0x1A],
  SWARM_ARENA: [0xB4, 0xEC, 0x32, 0x46],
  BRIDGE_BUILDER: [0x74, 0xCE, 0x16, 0x58],
  CHRONO_VAULT: [0x16, 0xBC, 0x84, 0x2A],
  CRUMBLY_CATACOMBS: [0x24, 0xDA, 0x36, 0x98],
  FORTRESS_CITADEL: [0x64, 0xEC, 0xB6, 0x3A],
  OMEGA_CORE: [0x46, 0xFE, 0x96, 0x1C],
});
const SystemAddressMap = Object.freeze({
  DLIST_PTR_LO: 0x0230,
  DLIST_PTR_HI: 0x0231,
  IN_GAME_LMS0_LO: 0x3C94,
  IN_GAME_LMS0_HI: 0x3C95,
  HSCROL: 0xD404,
  VSCROL: 0xD405,
  COLOR0_SHADOW: 0x02C4,

  STICK0: 0x0278,
  STRIG0: 0x0284,
  CH_KEY: 0x02FC,
  CONSOL: 0xD01F,

  SELECTED_ZONE_IDX: 0x0554,
  INTERNAL_ROM_ZONE_IDX: 0x0555,
  SELECTED_DIFFICULTY: 0x0556,
  ACTIVE_DIFFICULTY: 0x0557,
  ACTIVE_ZONE_IDX: 0x0558,
  ACTIVE_ZONE_BCD: 0x0559,
  PLAYER_CHAR_X: 0x0560,
  PLAYER_CHAR_Y: 0x0561,
  WARP_COUNT: 0x056F,
  DOOR_COUNT: 0x0570,
  INV_HAS_KEY: 0x0574,
  INV_HAS_MASK: 0x0575,
  INV_MAT_COUNT: 0x0576,
  DOOR_TIMER_A: 0x058D,
  DOOR_TIMER_B: 0x058E,
  SCORE_BCD_0: 0x0591,
  SCORE_BCD_1: 0x0592,
  SCORE_BCD_2: 0x0593,
  LIVES_COUNT: 0x059A,
  HUD_ZONE_BCD: 0x0597,
  PLUTONIUM_REMAINING: 0x0598,
  RADIATION_TIMER_LO: 0x059E,
  RADIATION_TIMER_HI: 0x059F,
  ACTIVE_ROBOT_COUNT: 0x05A0,
  INV_HAS_SPADE: 0x05AF,
  CONTAINERS_REMAINING: 0x05B3,

  POKEY_BASE: 0xD200,
  SFX_STATE_START: 0x05C3,
  SFX_STATE_END: 0x05D4,
});


  // =========================================================================
  // Module: config/TileCatalog.js
  // =========================================================================
/**
 * src/config/TileCatalog.js
 * Structured palette catalog of all playable tiles and entities in Zone X.
 */
const EDITOR_PALETTE_CATALOG = Object.freeze([
  { id: TileType.FLOOR, label: "Boden (Floor)", category: "Terrain" },
  { id: TileType.WALL, label: "Mauer (Wall)", category: "Terrain" },
  { id: TileType.CRUMBLY_DIRT, label: "Erde (Crumbly)", category: "Terrain" },
  { id: TileType.FORCEFIELD, label: "Energiefeld (Laser Beam)", category: "Hazard" },
  { id: TileType.SKULL_HAZARD, label: "Todeszone (Skull)", category: "Hazard" },
  { id: TileType.LASER_DOOR_1A, label: "Laser-Tür 1A (Auf/Zu)", category: "Doors" },
  { id: TileType.LASER_DOOR_1B, label: "Laser-Tür 1B (Zu/Auf)", category: "Doors" },
  { id: TileType.LASER_DOOR_2A, label: "Laser-Tür 2A (Schnell)", category: "Doors" },
  { id: TileType.LASER_DOOR_2B, label: "Laser-Tür 2B (Schnell)", category: "Doors" },
  { id: TileType.LOCKED_DOOR, label: "Schlüssel-Tür (Locked)", category: "Doors" },
  { id: TileType.WARP_PAD, label: "Warp-Teleporter [3 Tiles]", category: "Doors" },
  { id: TileType.PLUTONIUM, label: "Plutonium-Kern", category: "Mission" },
  { id: TileType.CONTAINER, label: "Plutonium-Container", category: "Mission" },
  { id: TileType.PLAYER_START, label: "Spieler-Start (I)", category: "Mission" },
  { id: TileType.EXIT_PORTAL, label: "Ausgang (Exit O)", category: "Mission" },
  { id: TileType.KEY, label: "Schlüssel (Key)", category: "Items" },
  { id: TileType.SPADE, label: "Spaten (Spade)", category: "Items" },
  { id: TileType.INSULATING_MAT, label: "Isoliermatte (Mat)", category: "Items" },
  { id: TileType.RADIATION_CAPSULE, label: "Strahlenschutz (Capsule)", category: "Items" },
  { id: TileType.EXTRA_TIME, label: "Extra-Zeit (Time)", category: "Items" },
  { id: TileType.MYSTERY_BOX, label: "Mystery-Box (?)", category: "Items" },
  { id: TileType.ALIEN_DROID_NORMAL, label: "Alien-Droide R (Normal)", category: "Enemies" },
  { id: TileType.ALIEN_DROID_FAST, label: "Alien-Droide r (Schnell)", category: "Enemies" },
]);


  // =========================================================================
  // Module: models/LevelMap.js
  // =========================================================================
/**
 * src/models/LevelMap.js
 * Clean object-oriented domain model for a 62x32 Zone X Level Map.
 * Provides chainable geometry builders, Warp Gate placement, validation, and JSON serialization.
 */
class LevelMap {
  constructor({
    zoneNumber = 13,
    title = "CUSTOM ZONE",
    subtitle = "",
    palette = PalettePreset.TWIN_REACTORS,
    fillTile = TileType.FLOOR,
    playerSpawn = { x: 6, y: 6 },
    exitPortal = { x: 55, y: 25 },
    warpGates = [],
    tiles = null,
  } = {}) {
    this.width = GridConfig.WIDTH;
    this.height = GridConfig.HEIGHT;
    this.zoneNumber = zoneNumber;
    this.title = title;
    this.subtitle = subtitle;
    this.palette = Array.isArray(palette)
      ? palette.slice(0, 4)
      : PalettePreset.TWIN_REACTORS.slice();
    this.playerSpawn = { x: playerSpawn.x | 0, y: playerSpawn.y | 0 };
    this.exitPortal = { x: exitPortal.x | 0, y: exitPortal.y | 0 };
    this.warpGates = Array.isArray(warpGates) ? warpGates.map((w) => ({ ...w })) : [];
    this.tiles = new Uint8Array(this.width * this.height);

    if (tiles && tiles.length === this.tiles.length) {
      this.tiles.set(tiles);
    } else {
      this.initializeBlankWithOuterWalls(fillTile);
    }
  }

  initializeBlankWithOuterWalls(fillTile = TileType.FLOOR) {
    this.tiles.fill(fillTile & 0x1F);
    for (let x = 0; x < this.width; x++) {
      this.tiles[0 * this.width + x] = TileType.WALL;
      this.tiles[(this.height - 1) * this.width + x] = TileType.WALL;
    }
    for (let y = 0; y < this.height; y++) {
      this.tiles[y * this.width + 0] = TileType.WALL;
      this.tiles[y * this.width + (this.width - 1)] = TileType.WALL;
    }
    return this;
  }

  isInBounds(x, y) {
    return x >= 0 && x < this.width && y >= 0 && y < this.height;
  }

  getTile(x, y) {
    if (!this.isInBounds(x, y)) return TileType.WALL;
    return this.tiles[y * this.width + x];
  }

  setTile(x, y, tileType) {
    if (!this.isInBounds(x, y)) return this;
    this.tiles[y * this.width + x] = tileType & 0x1F;
    return this;
  }

  fillRect(x0, y0, x1, y1, tileType = TileType.FLOOR) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        this.setTile(x, y, tileType);
      }
    }
    return this;
  }

  drawBorder(x0, y0, x1, y1, tileType = TileType.WALL) {
    for (let x = x0; x <= x1; x++) {
      this.setTile(x, y0, tileType);
      this.setTile(x, y1, tileType);
    }
    for (let y = y0; y <= y1; y++) {
      this.setTile(x0, y, tileType);
      this.setTile(x1, y, tileType);
    }
    return this;
  }

  drawHorizontalLine(x0, x1, y, tileType) {
    const minX = Math.min(x0, x1);
    const maxX = Math.max(x0, x1);
    for (let x = minX; x <= maxX; x++) {
      this.setTile(x, y, tileType);
    }
    return this;
  }

  drawVerticalLine(x, y0, y1, tileType) {
    const minY = Math.min(y0, y1);
    const maxY = Math.max(y0, y1);
    for (let y = minY; y <= maxY; y++) {
      this.setTile(x, y, tileType);
    }
    return this;
  }

  placeWarpStructure(centerX, y) {
    this.setTile(centerX - 1, y, TileType.WARP_FRAME_LEFT);
    this.setTile(centerX, y, TileType.WARP_PAD);
    this.setTile(centerX + 1, y, TileType.WARP_FRAME_RIGHT);
    return this;
  }

  addWarpLink(srcX, srcY, dstX, dstY) {
    this.warpGates.push({
      src_x: srcX | 0,
      src_y: srcY | 0,
      dst_x: dstX | 0,
      dst_y: dstY | 0,
    });
    return this;
  }

  setPlayerSpawn(x, y) {
    if (!this.isInBounds(x, y)) return this;
    this.playerSpawn = { x: x | 0, y: y | 0 };
    this.setTile(this.playerSpawn.x, this.playerSpawn.y, TileType.PLAYER_START);
    return this;
  }

  setExitPortal(x, y) {
    if (!this.isInBounds(x, y)) return this;
    this.exitPortal = { x: x | 0, y: y | 0 };
    this.setTile(this.exitPortal.x, this.exitPortal.y, TileType.EXIT_PORTAL);
    return this;
  }

  toZoneData() {
    this.setTile(this.playerSpawn.x, this.playerSpawn.y, TileType.PLAYER_START);
    this.setTile(this.exitPortal.x, this.exitPortal.y, TileType.EXIT_PORTAL);

    let plutoniumCount = 0;
    let containerCount = 0;
    let doorCount = 0;
    const robots = [];

    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        const t = this.tiles[y * this.width + x];
        if (t === TileType.PLUTONIUM) plutoniumCount++;
        else if (t === TileType.CONTAINER) containerCount++;
        else if (t === TileType.DOOR_MARKER_A || t === TileType.LOCKED_DOOR) doorCount++;
        else if (t === TileType.ALIEN_DROID_NORMAL || t === TileType.ALIEN_DROID_FAST) {
          const etype = t === TileType.ALIEN_DROID_NORMAL ? 0 : 1;
          robots.push({
            x,
            y,
            type: etype,
            dir: (etype & 1) * 2 + 1,
            speed: etype === 0 ? 2 : 3,
          });
        }
      }
    }

    return {
      zone: this.zoneNumber,
      title: this.title,
      subtitle: this.subtitle,
      isBonus: true,
      internal_zone_idx: (this.zoneNumber - 1) % 12,
      difficulty: 0,
      width: this.width,
      height: this.height,
      fill_tile: TileType.FLOOR,
      colors: this.palette.slice(0, 4),
      plutonium_count: Math.max(1, plutoniumCount),
      container_count: Math.max(1, containerCount),
      door_count: doorCount,
      player_start: {
        x: this.playerSpawn.x,
        y: this.playerSpawn.y,
        offset: this.playerSpawn.y * this.width + this.playerSpawn.x,
      },
      exit_pos: {
        x: this.exitPortal.x,
        y: this.exitPortal.y,
        offset: this.exitPortal.y * this.width + this.exitPortal.x,
      },
      warps: this.warpGates.map((w) => ({ ...w })),
      robots,
      playfield_bytes: Array.from(this.tiles),
    };
  }
}


  // =========================================================================
  // Module: models/GameState.js
  // =========================================================================
/**
 * src/models/GameState.js
 * Clean high-level domain state facade over the Atari 800XL system memory & telemetry.
 * Eliminates raw hex addresses from UI, controller, and editor layers.
 */
class GameState {
  constructor(assetBundle) {
    this.bundle = assetBundle;
    this.ram = new Uint8Array(65536);

    // Hardware shadow registers
    this.hscrol = 8;
    this.vscrol = 0;
    this.chbase = 0x18;
    this.pmbase = 0x10;
    this.dmactl = 0x3E;
    this.gractl = 0x03;
    this.prior = 0x01;
    this.hposp = new Uint8Array([0, 0, 0, 0]);
    this.hposm = new Uint8Array([0, 0, 0, 0]);
    this.sizep = new Uint8Array([0, 0, 0, 0]);
    this.sizem = 0;
    this.colpm = new Uint8Array([0x58, 0xEC, 0x00, 0x00]);
    this.colpf = new Uint8Array([0x26, 0xCA, 0x94, 0x44]);
    this.colbk = 0x00;

    this.collisionP0PF = 0;
    this.collisionP1PF = 0;

    this.initializeCharsets();
  }

  initializeCharsets() {
    this.ram.fill(0);
    if (!this.bundle || !this.bundle.charsets) return;

    const inGame = this.bundle.charsets.in_game;
    const hud4000 = this.bundle.charsets.hud_4000;
    if (Array.isArray(inGame)) {
      for (let i = 0; i < 1024; i++) {
        const val = inGame[i] & 0xFF;
        this.ram[0x706C + i] = val;
        this.ram[0x1800 + i] = val;
      }
    }
    if (Array.isArray(hud4000)) {
      for (let i = 0; i < 1024; i++) {
        this.ram[0x4000 + i] = hud4000[i] & 0xFF;
      }
    }

    this.ram[SystemAddressMap.COLOR0_SHADOW + 0] = 0x26;
    this.ram[SystemAddressMap.COLOR0_SHADOW + 1] = 0xCA;
    this.ram[SystemAddressMap.COLOR0_SHADOW + 2] = 0x94;
    this.ram[SystemAddressMap.COLOR0_SHADOW + 3] = 0x44;
    this.ram[0x02C8] = 0x00;
    this.ram[0x02C0] = 0x58;
    this.ram[0x02C1] = 0xEC;
    this.ram[0x02F4] = 0x18;
    this.ram[SystemAddressMap.HSCROL] = 0x08;
    this.ram[SystemAddressMap.VSCROL] = 0x00;
  }

  get displayListAddress() {
    return (
      (this.ram[SystemAddressMap.DLIST_PTR_HI] << 8) |
      this.ram[SystemAddressMap.DLIST_PTR_LO]
    );
  }

  get currentScreenMode() {
    const dl = this.displayListAddress;
    if (dl === DisplayListAddress[ScreenMode.TITLE]) return ScreenMode.TITLE;
    if (dl === DisplayListAddress[ScreenMode.FEATURES]) return ScreenMode.FEATURES;
    if (dl === DisplayListAddress[ScreenMode.HALL_OF_FAME]) return ScreenMode.HALL_OF_FAME;
    return ScreenMode.IN_GAME;
  }

  get cameraLmsAddress() {
    return (
      (this.ram[SystemAddressMap.IN_GAME_LMS0_HI] << 8) |
      this.ram[SystemAddressMap.IN_GAME_LMS0_LO]
    );
  }

  get playerPosition() {
    const charX = this.ram[SystemAddressMap.PLAYER_CHAR_X];
    const charY = this.ram[SystemAddressMap.PLAYER_CHAR_Y];
    return {
      tileX: Math.floor(charX / 2) - 1,
      tileY: Math.floor(charY / 2),
      charX,
      charY,
    };
  }

  get scrollValues() {
    return {
      hscrol: this.ram[SystemAddressMap.HSCROL],
      vscrol: this.ram[SystemAddressMap.VSCROL],
    };
  }

  get radiationTimerHex() {
    const lo = this.ram[SystemAddressMap.RADIATION_TIMER_LO] & 0xFF;
    const hi = this.ram[SystemAddressMap.RADIATION_TIMER_HI] & 0xFF;
    return ((hi << 8) | lo).toString(16).toUpperCase().padStart(4, "0");
  }

  get scoreHex() {
    return [
      this.ram[SystemAddressMap.SCORE_BCD_0],
      this.ram[SystemAddressMap.SCORE_BCD_1],
      this.ram[SystemAddressMap.SCORE_BCD_2],
    ]
      .map((b) => (b & 0xFF).toString(16).toUpperCase().padStart(2, "0"))
      .join("");
  }

  get remainingPlutonium() {
    return this.ram[SystemAddressMap.PLUTONIUM_REMAINING];
  }

  get remainingContainers() {
    return this.ram[SystemAddressMap.CONTAINERS_REMAINING];
  }

  get insulatingMatsCount() {
    return this.ram[SystemAddressMap.INV_MAT_COUNT];
  }

  get inventoryItems() {
    const items = [];
    if (this.ram[SystemAddressMap.INV_HAS_KEY]) items.push("KEY");
    if (this.ram[SystemAddressMap.INV_HAS_MASK]) items.push("MASK");
    if (this.ram[SystemAddressMap.INV_HAS_SPADE]) items.push("SPADE");
    return items;
  }

  get romZoneIndex() {
    return this.ram[SystemAddressMap.INTERNAL_ROM_ZONE_IDX] & 0x0F;
  }

  get selectedZoneNumber() {
    return (this.ram[SystemAddressMap.SELECTED_ZONE_IDX] & 0x0F) + 1;
  }

  setInGameViewportLms(baseAddr) {
    let addr = baseAddr & 0xFFFF;
    let dliAddr = 0x3C93;
    for (let row = 0; row < 20; row++) {
      this.ram[dliAddr + 1] = addr & 0xFF;
      this.ram[dliAddr + 2] = (addr >> 8) & 0xFF;
      addr = (addr + 128) & 0xFFFF;
      dliAddr += 3;
    }
  }
}


  // =========================================================================
  // Module: levels/BonusLevelPack.js
  // =========================================================================
/**
 * src/levels/BonusLevelPack.js
 * Clean, declarative level builders for the 10 Expansion Zones (Zones 13–22)
 * using the LevelMap domain model and semantic TileType enumerations.
 * Produces 1:1 identical level layouts to the original expansion pack.
 */


function buildZone13TwinReactors() {
  const map = new LevelMap({
    zoneNumber: 13,
    title: "ZONE 13: THE TWIN REACTORS",
    subtitle: "Synchronisiere West- & Ost-Reaktor durch die Wechsellaser-Schleusen",
    palette: PalettePreset.TWIN_REACTORS,
    fillTile: TileType.FLOOR,
    playerSpawn: { x: 30, y: 15 },
    exitPortal: { x: 31, y: 24 },
  });

  map.drawBorder(4, 3, 24, 28, TileType.WALL);
  map.drawBorder(37, 3, 57, 28, TileType.WALL);
  map.drawBorder(26, 6, 35, 25, TileType.WALL);

  map.drawHorizontalLine(4, 57, 14, TileType.WALL);
  map.drawHorizontalLine(4, 57, 16, TileType.WALL);
  map.drawHorizontalLine(5, 56, 15, TileType.FLOOR);

  map.setTile(14, 15, TileType.LASER_DOOR_1A);
  map.setTile(24, 15, TileType.LASER_DOOR_1B);
  map.setTile(37, 15, TileType.LASER_DOOR_2A);
  map.setTile(47, 15, TileType.LASER_DOOR_2B);

  for (const x of [9, 19, 42, 52]) {
    map.setTile(x, 14, TileType.FLOOR);
    map.setTile(x, 16, TileType.FLOOR);
  }

  map.setTile(30, 14, TileType.LOCKED_DOOR);
  map.setTile(31, 16, TileType.LOCKED_DOOR);

  map.setTile(7, 6, TileType.PLUTONIUM);
  map.setTile(21, 25, TileType.PLUTONIUM);
  map.setTile(40, 6, TileType.PLUTONIUM);
  map.setTile(54, 25, TileType.PLUTONIUM);

  map.setTile(21, 6, TileType.KEY);
  map.setTile(40, 25, TileType.KEY);
  map.setTile(7, 25, TileType.RADIATION_CAPSULE);
  map.setTile(54, 6, TileType.EXTRA_TIME);

  map.setTile(28, 9, TileType.CONTAINER);
  map.setTile(33, 9, TileType.CONTAINER);
  map.setTile(28, 22, TileType.CONTAINER);
  map.setTile(33, 22, TileType.CONTAINER);

  map.placeWarpStructure(14, 5);
  map.placeWarpStructure(47, 26);
  map.addWarpLink(14, 5, 47, 26);
  map.addWarpLink(47, 26, 14, 5);

  map.setTile(14, 9, TileType.ALIEN_DROID_NORMAL);
  map.setTile(14, 22, TileType.ALIEN_DROID_FAST);
  map.setTile(47, 9, TileType.ALIEN_DROID_FAST);
  map.setTile(47, 22, TileType.ALIEN_DROID_NORMAL);

  return map.toZoneData();
}

function buildZone14ExcavationSiteAlpha() {
  const map = new LevelMap({
    zoneNumber: 14,
    title: "ZONE 14: EXCAVATION SITE ALPHA",
    subtitle: "Schnapp dir den Spaten und grabe Stollen zu den verschütteten Kavernen",
    palette: PalettePreset.EXCAVATION_GOLD,
    fillTile: TileType.CRUMBLY_DIRT,
    playerSpawn: { x: 5, y: 5 },
    exitPortal: { x: 56, y: 15 },
  });

  map.fillRect(2, 2, 12, 8, TileType.FLOOR);
  map.setTile(10, 4, TileType.RADIATION_CAPSULE);
  map.setTile(10, 6, TileType.EXTRA_TIME);

  map.drawBorder(16, 3, 28, 13, TileType.WALL);
  map.fillRect(17, 4, 27, 12, TileType.FLOOR);
  map.setTile(16, 8, TileType.CRUMBLY_DIRT);
  map.setTile(22, 13, TileType.CRUMBLY_DIRT);

  map.drawBorder(34, 3, 46, 13, TileType.WALL);
  map.fillRect(35, 4, 45, 12, TileType.FLOOR);
  map.setTile(34, 8, TileType.CRUMBLY_DIRT);
  map.setTile(40, 13, TileType.CRUMBLY_DIRT);

  map.drawBorder(16, 18, 28, 28, TileType.WALL);
  map.fillRect(17, 19, 27, 27, TileType.FLOOR);
  map.setTile(22, 18, TileType.CRUMBLY_DIRT);
  map.setTile(28, 23, TileType.CRUMBLY_DIRT);

  map.drawBorder(34, 18, 46, 28, TileType.WALL);
  map.fillRect(35, 19, 45, 27, TileType.FLOOR);
  map.setTile(40, 18, TileType.CRUMBLY_DIRT);
  map.setTile(46, 23, TileType.CRUMBLY_DIRT);

  map.drawBorder(50, 5, 59, 26, TileType.WALL);
  map.fillRect(51, 6, 58, 25, TileType.FLOOR);
  map.setTile(50, 15, TileType.LOCKED_DOOR);
  map.setTile(22, 8, TileType.KEY);

  map.setTile(25, 6, TileType.PLUTONIUM);
  map.setTile(42, 6, TileType.PLUTONIUM);
  map.setTile(20, 25, TileType.PLUTONIUM);
  map.setTile(42, 25, TileType.PLUTONIUM);

  map.setTile(54, 9, TileType.CONTAINER);
  map.setTile(56, 9, TileType.CONTAINER);
  map.setTile(54, 22, TileType.CONTAINER);
  map.setTile(56, 22, TileType.CONTAINER);

  map.setTile(22, 10, TileType.ALIEN_DROID_NORMAL);
  map.setTile(40, 10, TileType.ALIEN_DROID_FAST);
  map.setTile(22, 21, TileType.ALIEN_DROID_FAST);
  map.setTile(40, 21, TileType.ALIEN_DROID_NORMAL);
  map.setTile(55, 15, TileType.ALIEN_DROID_NORMAL);

  return map.toZoneData();
}

function buildZone15LaserGauntlet() {
  const map = new LevelMap({
    zoneNumber: 15,
    title: "ZONE 15: LASER GAUNTLET",
    subtitle: "Überquere die dreistufige Laser-Rennstrecke mit perfektem Timing & Matten",
    palette: PalettePreset.LASER_GAUNTLET,
    fillTile: TileType.FLOOR,
    playerSpawn: { x: 4, y: 5 },
    exitPortal: { x: 57, y: 26 },
  });

  map.drawHorizontalLine(1, 52, 10, TileType.WALL);
  map.drawHorizontalLine(9, 60, 21, TileType.WALL);

  for (let x = 10; x <= 46; x += 6) {
    map.drawVerticalLine(x, 1, 9, TileType.WALL);
    map.setTile(x, 5, x % 12 === 4 ? TileType.LASER_DOOR_1A : TileType.LASER_DOOR_2A);
  }

  map.setTile(55, 3, TileType.INSULATING_MAT);
  map.setTile(57, 3, TileType.INSULATING_MAT);
  map.setTile(55, 5, TileType.INSULATING_MAT);
  map.setTile(57, 5, TileType.KEY);
  map.setTile(58, 7, TileType.PLUTONIUM);

  for (let x = 16; x <= 44; x += 14) {
    map.drawVerticalLine(x, 11, 20, TileType.FORCEFIELD);
    map.setTile(x, 15, TileType.LASER_DOOR_1B);
  }
  map.setTile(30, 13, TileType.PLUTONIUM);
  map.setTile(22, 18, TileType.PLUTONIUM);
  map.setTile(4, 15, TileType.EXTRA_TIME);

  map.drawVerticalLine(25, 22, 30, TileType.WALL);
  map.setTile(25, 26, TileType.LOCKED_DOOR);
  map.drawVerticalLine(40, 22, 30, TileType.WALL);
  map.setTile(40, 26, TileType.LASER_DOOR_2B);

  map.setTile(15, 26, TileType.PLUTONIUM);
  map.setTile(48, 24, TileType.CONTAINER);
  map.setTile(52, 24, TileType.CONTAINER);
  map.setTile(48, 28, TileType.CONTAINER);
  map.setTile(52, 28, TileType.CONTAINER);

  map.setTile(35, 15, TileType.ALIEN_DROID_FAST);
  map.setTile(20, 15, TileType.ALIEN_DROID_NORMAL);
  map.setTile(32, 26, TileType.ALIEN_DROID_FAST);

  return map.toZoneData();
}

function buildZone16QuantumLabyrinth() {
  const map = new LevelMap({
    zoneNumber: 16,
    title: "ZONE 16: QUANTUM LABYRINTH",
    subtitle: "Nutze das 6-Insel-Warp-Netzwerk (FIRE auf Teleporter), um alle Kerne zu bergen",
    palette: PalettePreset.QUANTUM_LABYRINTH,
    fillTile: TileType.WALL,
    playerSpawn: { x: 7, y: 8 },
    exitPortal: { x: 57, y: 23 },
  });

  const islands = [
    { x0: 3, y0: 3, x1: 18, y1: 13 },
    { x0: 23, y0: 3, x1: 38, y1: 13 },
    { x0: 43, y0: 3, x1: 58, y1: 13 },
    { x0: 3, y0: 18, x1: 18, y1: 28 },
    { x0: 23, y0: 18, x1: 38, y1: 28 },
    { x0: 43, y0: 18, x1: 58, y1: 28 },
  ];

  for (const isl of islands) {
    map.fillRect(isl.x0, isl.y0, isl.x1, isl.y1, TileType.FLOOR);
    map.drawBorder(isl.x0 - 1, isl.y0 - 1, isl.x1 + 1, isl.y1 + 1, TileType.SKULL_HAZARD);
  }

  const warpCoords = [
    { x: 14, y: 8 },
    { x: 27, y: 8 },
    { x: 50, y: 8 },
    { x: 10, y: 23 },
    { x: 30, y: 23 },
    { x: 50, y: 23 },
  ];
  for (let i = 0; i < warpCoords.length; i++) {
    const src = warpCoords[i];
    const dst = warpCoords[(i + 1) % warpCoords.length];
    map.placeWarpStructure(src.x, src.y);
    map.addWarpLink(src.x, src.y, dst.x, dst.y);
  }

  map.setTile(33, 6, TileType.PLUTONIUM);
  map.setTile(33, 11, TileType.KEY);
  map.setTile(54, 6, TileType.PLUTONIUM);
  map.setTile(54, 11, TileType.EXTRA_TIME);
  map.setTile(14, 20, TileType.PLUTONIUM);
  map.setTile(14, 26, TileType.RADIATION_CAPSULE);
  map.setTile(35, 20, TileType.PLUTONIUM);

  map.drawVerticalLine(53, 18, 28, TileType.WALL);
  map.setTile(53, 23, TileType.LOCKED_DOOR);
  map.setTile(55, 20, TileType.CONTAINER);
  map.setTile(55, 22, TileType.CONTAINER);
  map.setTile(55, 24, TileType.CONTAINER);
  map.setTile(55, 26, TileType.CONTAINER);

  map.setTile(29, 10, TileType.ALIEN_DROID_NORMAL);
  map.setTile(46, 10, TileType.ALIEN_DROID_FAST);
  map.setTile(6, 25, TileType.ALIEN_DROID_NORMAL);
  map.setTile(26, 25, TileType.ALIEN_DROID_FAST);

  return map.toZoneData();
}

function buildZone17SwarmContainment() {
  const map = new LevelMap({
    zoneNumber: 17,
    title: "ZONE 17: SWARM CONTAINMENT",
    subtitle: "Dringe durch drei konzentrische Sicherheitsringe bis zum inneren Plutonium-Kern vor",
    palette: PalettePreset.SWARM_ARENA,
    fillTile: TileType.FLOOR,
    playerSpawn: { x: 30, y: 2 },
    exitPortal: { x: 30, y: 15 },
  });

  map.drawBorder(6, 4, 55, 27, TileType.WALL);
  map.drawBorder(14, 8, 47, 23, TileType.WALL);
  map.drawBorder(22, 12, 39, 19, TileType.WALL);

  map.setTile(30, 4, TileType.LASER_DOOR_1A);
  map.setTile(30, 27, TileType.LASER_DOOR_1B);
  map.setTile(6, 15, TileType.FLOOR);
  map.setTile(55, 15, TileType.FLOOR);

  map.setTile(14, 15, TileType.LASER_DOOR_2A);
  map.setTile(47, 15, TileType.LASER_DOOR_2B);
  map.setTile(30, 8, TileType.FLOOR);
  map.setTile(30, 23, TileType.FLOOR);

  map.setTile(22, 15, TileType.LOCKED_DOOR);
  map.setTile(39, 15, TileType.LOCKED_DOOR);

  map.setTile(3, 3, TileType.KEY);
  map.setTile(58, 28, TileType.KEY);
  map.setTile(3, 28, TileType.EXTRA_TIME);
  map.setTile(58, 3, TileType.MYSTERY_BOX);

  map.setTile(26, 14, TileType.PLUTONIUM);
  map.setTile(34, 14, TileType.PLUTONIUM);
  map.setTile(26, 17, TileType.PLUTONIUM);
  map.setTile(34, 17, TileType.PLUTONIUM);

  map.setTile(9, 6, TileType.CONTAINER);
  map.setTile(52, 6, TileType.CONTAINER);
  map.setTile(9, 25, TileType.CONTAINER);
  map.setTile(52, 25, TileType.CONTAINER);

  map.setTile(10, 15, TileType.ALIEN_DROID_NORMAL);
  map.setTile(51, 15, TileType.ALIEN_DROID_NORMAL);
  map.setTile(30, 6, TileType.ALIEN_DROID_FAST);
  map.setTile(30, 25, TileType.ALIEN_DROID_FAST);
  map.setTile(18, 10, TileType.ALIEN_DROID_NORMAL);
  map.setTile(43, 21, TileType.ALIEN_DROID_NORMAL);
  map.setTile(18, 21, TileType.ALIEN_DROID_FAST);
  map.setTile(43, 10, TileType.ALIEN_DROID_FAST);

  return map.toZoneData();
}

function buildZone18TheBridgeBuilder() {
  const map = new LevelMap({
    zoneNumber: 18,
    title: "ZONE 18: THE BRIDGE BUILDER",
    subtitle: "Baue mit Isoliermatten (FIRE) sichere Brücken über die tödlichen Energiefelder",
    palette: PalettePreset.BRIDGE_BUILDER,
    fillTile: TileType.FLOOR,
    playerSpawn: { x: 30, y: 15 },
    exitPortal: { x: 30, y: 27 },
  });

  for (let y = 1; y < 31; y++) {
    map.setTile(20, y, TileType.FORCEFIELD);
    map.setTile(21, y, TileType.FORCEFIELD);
    map.setTile(40, y, TileType.FORCEFIELD);
    map.setTile(41, y, TileType.FORCEFIELD);
  }
  for (const y of [10, 15, 21]) {
    map.setTile(20, y, TileType.CRUMBLY_DIRT);
    map.setTile(21, y, TileType.CRUMBLY_DIRT);
    map.setTile(40, y, TileType.CRUMBLY_DIRT);
    map.setTile(41, y, TileType.CRUMBLY_DIRT);
  }

  for (const x of [28, 30, 32]) {
    map.setTile(x, 12, TileType.INSULATING_MAT);
    map.setTile(x, 18, TileType.INSULATING_MAT);
  }
  map.setTile(30, 6, TileType.EXTRA_TIME);

  map.drawBorder(4, 4, 16, 27, TileType.WALL);
  map.setTile(16, 10, TileType.LASER_DOOR_1A);
  map.setTile(16, 21, TileType.LASER_DOOR_2A);
  map.setTile(8, 8, TileType.PLUTONIUM);
  map.setTile(8, 15, TileType.PLUTONIUM);
  map.setTile(8, 23, TileType.PLUTONIUM);
  map.setTile(12, 15, TileType.ALIEN_DROID_NORMAL);

  map.drawBorder(45, 4, 57, 27, TileType.WALL);
  map.setTile(45, 10, TileType.LASER_DOOR_1B);
  map.setTile(45, 21, TileType.LASER_DOOR_2B);
  map.setTile(52, 8, TileType.CONTAINER);
  map.setTile(52, 15, TileType.CONTAINER);
  map.setTile(52, 23, TileType.CONTAINER);
  map.setTile(49, 15, TileType.ALIEN_DROID_FAST);

  return map.toZoneData();
}

function buildZone19ChronoVault() {
  const map = new LevelMap({
    zoneNumber: 19,
    title: "ZONE 19: CHRONO VAULT",
    subtitle: "Öffne alle 4 Sicherheitsebenen rechtzeitig und sammle die Zeit-Kapseln",
    palette: PalettePreset.CHRONO_VAULT,
    fillTile: TileType.FLOOR,
    playerSpawn: { x: 6, y: 4 },
    exitPortal: { x: 56, y: 28 },
  });

  for (const y of [8, 16, 24]) {
    map.drawHorizontalLine(1, 60, y, TileType.WALL);
  }

  map.setTile(15, 8, TileType.LOCKED_DOOR);
  map.setTile(45, 8, TileType.LASER_DOOR_1A);
  map.setTile(30, 16, TileType.LOCKED_DOOR);
  map.setTile(10, 16, TileType.LASER_DOOR_2A);
  map.setTile(20, 24, TileType.LOCKED_DOOR);
  map.setTile(50, 24, TileType.LASER_DOOR_2B);

  map.setTile(52, 4, TileType.KEY);
  map.setTile(55, 4, TileType.EXTRA_TIME);
  map.setTile(25, 4, TileType.PLUTONIUM);

  map.setTile(8, 12, TileType.KEY);
  map.setTile(50, 12, TileType.EXTRA_TIME);
  map.setTile(38, 12, TileType.PLUTONIUM);

  map.setTile(54, 20, TileType.KEY);
  map.setTile(12, 20, TileType.EXTRA_TIME);
  map.setTile(30, 20, TileType.PLUTONIUM);

  map.setTile(10, 28, TileType.PLUTONIUM);
  for (const x of [40, 43, 46, 49]) {
    map.setTile(x, 28, TileType.CONTAINER);
  }

  map.setTile(35, 4, TileType.ALIEN_DROID_NORMAL);
  map.setTile(22, 12, TileType.ALIEN_DROID_FAST);
  map.setTile(42, 20, TileType.ALIEN_DROID_FAST);
  map.setTile(28, 28, TileType.ALIEN_DROID_NORMAL);

  return map.toZoneData();
}

function buildZone20CrumblyCatacombs() {
  const map = new LevelMap({
    zoneNumber: 20,
    title: "ZONE 20: CRUMBLY CATACOMBS",
    subtitle: "Grabe taktische Abkürzungen durch die Katakomben, um den Droiden auszuweichen",
    palette: PalettePreset.CRUMBLY_CATACOMBS,
    fillTile: TileType.FLOOR,
    playerSpawn: { x: 4, y: 4 },
    exitPortal: { x: 58, y: 28 },
  });

  for (let rx = 12; rx <= 48; rx += 12) {
    map.drawVerticalLine(rx, 1, 30, TileType.WALL);
    for (let ry = 4; ry <= 28; ry += 8) {
      map.setTile(
        rx,
        ry,
        (rx + ry) % 16 === 0 ? TileType.LASER_DOOR_1A : TileType.CRUMBLY_DIRT
      );
    }
  }
  for (let ry = 8; ry <= 24; ry += 8) {
    map.drawHorizontalLine(1, 60, ry, TileType.WALL);
    for (let rx = 6; rx <= 54; rx += 12) {
      map.setTile(
        rx,
        ry,
        (rx + ry) % 24 === 0 ? TileType.LASER_DOOR_2A : TileType.CRUMBLY_DIRT
      );
    }
  }

  map.setTile(8, 4, TileType.RADIATION_CAPSULE);
  map.setTile(18, 4, TileType.EXTRA_TIME);

  map.setTile(30, 4, TileType.PLUTONIUM);
  map.setTile(54, 4, TileType.PLUTONIUM);
  map.setTile(6, 20, TileType.PLUTONIUM);
  map.setTile(30, 20, TileType.PLUTONIUM);
  map.setTile(54, 20, TileType.PLUTONIUM);

  for (const x of [18, 30, 42, 52, 55]) {
    map.setTile(x, 28, TileType.CONTAINER);
  }

  map.setTile(18, 12, TileType.ALIEN_DROID_NORMAL);
  map.setTile(42, 12, TileType.ALIEN_DROID_FAST);
  map.setTile(18, 20, TileType.ALIEN_DROID_FAST);
  map.setTile(42, 20, TileType.ALIEN_DROID_NORMAL);

  return map.toZoneData();
}

function buildZone21FortressGremlin() {
  const map = new LevelMap({
    zoneNumber: 21,
    title: "ZONE 21: FORTRESS GREMLIN",
    subtitle: "Erobere alle vier Festungsflügel (Spaten, Matten, Schlüssel & Teleporter)",
    palette: PalettePreset.FORTRESS_CITADEL,
    fillTile: TileType.FLOOR,
    playerSpawn: { x: 30, y: 15 },
    exitPortal: { x: 57, y: 24 },
  });

  map.drawVerticalLine(28, 1, 30, TileType.WALL);
  map.drawVerticalLine(33, 1, 30, TileType.WALL);
  map.drawHorizontalLine(1, 60, 13, TileType.WALL);
  map.drawHorizontalLine(1, 60, 18, TileType.WALL);
  map.fillRect(29, 14, 32, 17, TileType.FLOOR);

  map.setTile(28, 7, TileType.LASER_DOOR_1A);
  map.setTile(33, 7, TileType.LOCKED_DOOR);
  map.setTile(28, 24, TileType.LASER_DOOR_2A);
  map.setTile(33, 24, TileType.LOCKED_DOOR);

  map.fillRect(4, 3, 16, 10, TileType.CRUMBLY_DIRT);
  map.setTile(22, 4, TileType.RADIATION_CAPSULE);
  map.setTile(8, 6, TileType.KEY);
  map.setTile(12, 6, TileType.PLUTONIUM);

  map.drawVerticalLine(16, 19, 30, TileType.FORCEFIELD);
  map.setTile(16, 24, TileType.CRUMBLY_DIRT);
  map.setTile(22, 22, TileType.INSULATING_MAT);
  map.setTile(24, 22, TileType.INSULATING_MAT);
  map.setTile(8, 22, TileType.KEY);
  map.setTile(8, 26, TileType.PLUTONIUM);

  map.placeWarpStructure(45, 5);
  map.setTile(54, 5, TileType.PLUTONIUM);
  map.setTile(54, 10, TileType.PLUTONIUM);
  map.setTile(45, 10, TileType.EXTRA_TIME);

  map.placeWarpStructure(45, 27);
  map.addWarpLink(45, 5, 45, 27);
  map.addWarpLink(45, 27, 45, 5);

  map.setTile(48, 21, TileType.CONTAINER);
  map.setTile(52, 21, TileType.CONTAINER);
  map.setTile(48, 25, TileType.CONTAINER);
  map.setTile(52, 25, TileType.CONTAINER);

  map.setTile(20, 9, TileType.ALIEN_DROID_NORMAL);
  map.setTile(42, 9, TileType.ALIEN_DROID_FAST);
  map.setTile(20, 26, TileType.ALIEN_DROID_FAST);
  map.setTile(42, 23, TileType.ALIEN_DROID_NORMAL);

  return map.toZoneData();
}

function buildZone22OmegaCoreMeltdown() {
  const map = new LevelMap({
    zoneNumber: 22,
    title: "ZONE 22: OMEGA CORE MELTDOWN",
    subtitle: "Das große Finale: 6 Plutonium-Stäbe im hochgesicherten Omega-Reaktor!",
    palette: PalettePreset.OMEGA_CORE,
    fillTile: TileType.FLOOR,
    playerSpawn: { x: 30, y: 4 },
    exitPortal: { x: 31, y: 15 },
  });

  map.drawBorder(3, 2, 58, 29, TileType.SKULL_HAZARD);
  map.drawBorder(18, 7, 43, 24, TileType.WALL);
  map.drawBorder(25, 11, 36, 20, TileType.WALL);

  map.setTile(18, 15, TileType.LASER_DOOR_1A);
  map.setTile(43, 15, TileType.LASER_DOOR_1B);
  map.setTile(30, 7, TileType.LASER_DOOR_2A);
  map.setTile(30, 24, TileType.LASER_DOOR_2B);

  map.setTile(25, 15, TileType.LOCKED_DOOR);
  map.setTile(36, 15, TileType.LOCKED_DOOR);

  map.fillRect(6, 4, 13, 9, TileType.CRUMBLY_DIRT);
  map.setTile(9, 6, TileType.PLUTONIUM);
  map.setTile(11, 6, TileType.KEY);

  map.fillRect(48, 4, 55, 9, TileType.CRUMBLY_DIRT);
  map.setTile(51, 6, TileType.PLUTONIUM);
  map.setTile(53, 6, TileType.KEY);

  map.fillRect(6, 22, 13, 27, TileType.CRUMBLY_DIRT);
  map.setTile(9, 25, TileType.PLUTONIUM);
  map.setTile(11, 25, TileType.EXTRA_TIME);

  map.fillRect(48, 22, 55, 27, TileType.CRUMBLY_DIRT);
  map.setTile(51, 25, TileType.PLUTONIUM);
  map.setTile(53, 25, TileType.RADIATION_CAPSULE);

  map.setTile(21, 9, TileType.RADIATION_CAPSULE);
  map.setTile(39, 9, TileType.INSULATING_MAT);
  map.setTile(39, 22, TileType.INSULATING_MAT);
  map.setTile(21, 22, TileType.PLUTONIUM);
  map.setTile(39, 18, TileType.PLUTONIUM);

  for (const x of [28, 31, 34]) {
    map.setTile(x, 13, TileType.CONTAINER);
    map.setTile(x, 18, TileType.CONTAINER);
  }

  map.placeWarpStructure(9, 15);
  map.placeWarpStructure(52, 15);
  map.addWarpLink(9, 15, 52, 15);
  map.addWarpLink(52, 15, 9, 15);

  map.setTile(15, 12, TileType.ALIEN_DROID_FAST);
  map.setTile(46, 12, TileType.ALIEN_DROID_FAST);
  map.setTile(15, 19, TileType.ALIEN_DROID_NORMAL);
  map.setTile(46, 19, TileType.ALIEN_DROID_NORMAL);
  map.setTile(22, 15, TileType.ALIEN_DROID_FAST);
  map.setTile(39, 12, TileType.ALIEN_DROID_NORMAL);

  return map.toZoneData();
}
function buildBonusLevels() {
  return [
    buildZone13TwinReactors(),
    buildZone14ExcavationSiteAlpha(),
    buildZone15LaserGauntlet(),
    buildZone16QuantumLabyrinth(),
    buildZone17SwarmContainment(),
    buildZone18TheBridgeBuilder(),
    buildZone19ChronoVault(),
    buildZone20CrumblyCatacombs(),
    buildZone21FortressGremlin(),
    buildZone22OmegaCoreMeltdown(),
  ];
}


  // =========================================================================
  // Module: audio/PokeyAudioSynthesizer.js
  // =========================================================================
/**
 * src/audio/PokeyAudioSynthesizer.js
 * Clean 4-Channel Atari 800XL POKEY (CO12294) Audio Synthesizer.
 * Features sample-locked frame timing, polynomial LFSR noise generators,
 * non-linear 4-channel DAC mixing, AC-coupling high-pass / RC low-pass filters,
 * and automatic 55ms zero-volume transition muting with smooth fade-in.
 */

const LFSR_TABLES = (() => {
  const poly4 = new Uint8Array(15);
  let s4 = 0x00;
  for (let i = 0; i < 15; i++) {
    const bit0 = s4 & 1;
    const bit1 = (s4 >> 1) & 1;
    const feedback = (bit0 ^ bit1 ^ 1) & 1;
    poly4[i] = bit0;
    s4 = (s4 >> 1) | (feedback << 3);
  }

  const poly5 = new Uint8Array(31);
  let s5 = 0x00;
  for (let i = 0; i < 31; i++) {
    const bit0 = s5 & 1;
    const bit2 = (s5 >> 2) & 1;
    const feedback = (bit0 ^ bit2 ^ 1) & 1;
    poly5[i] = bit0;
    s5 = (s5 >> 1) | (feedback << 4);
  }

  const poly9 = new Uint8Array(511);
  let s9 = 0x1FF;
  for (let i = 0; i < 511; i++) {
    poly9[i] = s9 & 1;
    const feedback = ((s9 & 1) ^ ((s9 >> 5) & 1)) & 1;
    s9 = (s9 >> 1) | (feedback << 8);
  }

  const poly17 = new Uint8Array(131071);
  let s17 = 0x1FFFF;
  for (let i = 0; i < 131071; i++) {
    poly17[i] = s17 & 1;
    const feedback = ((s17 & 1) ^ ((s17 >> 5) & 1)) & 1;
    s17 = (s17 >> 1) | (feedback << 16);
  }

  return { poly4, poly5, poly9, poly17 };
})();
class PokeyAudioSynthesizer {
  constructor(gameState) {
    this.state = gameState;
    this.audioCtx = null;
    this.scriptNode = null;
    this.muted = false;

    this.targetHz = RefreshStandard.PAL_50HZ.hz;
    this.masterClockHz = RefreshStandard.PAL_50HZ.masterClockHz;

    this.registers = new Uint8Array(16);
    this.dividers = new Int32Array([1, 1, 1, 1]);
    this.outputBits = new Uint8Array([0, 0, 0, 0]);
    this.highPassFlipFlops = new Uint8Array([1, 1]);

    this.poly4Cursor = 0;
    this.poly5Cursor = 0;
    this.poly9Cursor = 0;
    this.poly17Cursor = 0;
    this.prescalerCounter = 28;
    this.masterClockRemainder = 0.0;
    this.currentDacLevel = 0.0;

    // Analog output filter state
    this.hpPrevInput = 0.0;
    this.hpPrevOutput = 0.0;
    this.lpOutput = 0.0;

    // Sample-locked frame stepping & sub-frame register write queue
    this.frameStepCallback = null;
    this.sampleInFrame = 0.0;
    this.pendingEvents = [];
    this.eventCursor = 0;
    this.currentFrameTotalCycles = 27000;
    this.lastAudioCallbackTime = 0;
    this.framesSteppedSinceRender = 0;

    // Transition envelope state
    this.transitionMuteSamples = 0;
    this.fadeInSamples = 0;
    this.fadeInTotal = 240;
  }

  setRefreshRate(hz) {
    const std = hz === 60 ? RefreshStandard.NTSC_60HZ : RefreshStandard.PAL_50HZ;
    this.targetHz = std.hz;
    this.masterClockHz = std.masterClockHz;
  }

  setFrameStepper(callback) {
    this.frameStepCallback = callback;
  }

  isAudioClockActive() {
    if (!this.audioCtx || this.audioCtx.state !== "running") return false;
    return (
      this.lastAudioCallbackTime > 0 &&
      performance.now() - this.lastAudioCallbackTime < 55.0
    );
  }

  consumeRenderedFrameFlag() {
    if (this.framesSteppedSinceRender > 0) {
      this.framesSteppedSinceRender = 0;
      return true;
    }
    return false;
  }

  /**
   * Immediately zeroes all POKEY hardware registers, clears queued sub-frame events,
   * resets analog filters, and mutes output for `muteMs` milliseconds.
   */
  silenceAll(muteMs = 55) {
    const ram = this.state.ram;
    for (let i = 0; i < 16; i++) {
      ram[SystemAddressMap.POKEY_BASE + i] = 0x00;
      this.registers[i] = 0x00;
    }
    this.dividers.fill(1);
    this.outputBits.fill(0);
    this.highPassFlipFlops.fill(0);
    this.currentDacLevel = 0.0;
    this.hpPrevInput = 0.0;
    this.hpPrevOutput = 0.0;
    this.lpOutput = 0.0;
    this.pendingEvents = [];
    this.eventCursor = 0;
    this.triggerTransitionMute(muteMs);
  }

  /**
   * Applies a brief zero-volume mute window and smooth 6ms fade-in across transitions.
   */
  triggerTransitionMute(muteMs = 55) {
    this.hpPrevInput = 0.0;
    this.hpPrevOutput = 0.0;
    this.lpOutput = 0.0;
    const sr = this.audioCtx && this.audioCtx.sampleRate ? this.audioCtx.sampleRate : 48000;
    this.transitionMuteSamples = Math.max(0, Math.round((sr * muteMs) / 1000.0));
    this.fadeInTotal = Math.max(1, Math.round((sr * 6.0) / 1000.0));
    this.fadeInSamples = this.fadeInTotal;
  }

  enqueueFrameEvents(events, totalCycles) {
    this.pendingEvents = events ? events.slice() : [];
    this.eventCursor = 0;
    this.currentFrameTotalCycles = Math.max(1, totalCycles || 27000);
    this.sampleInFrame = 0.0;
    this.syncRegistersFromRam();
  }

  syncRegistersFromRam() {
    const ram = this.state.ram;
    for (let i = 0; i < 9; i++) {
      this.writeRegister(SystemAddressMap.POKEY_BASE + i, ram[SystemAddressMap.POKEY_BASE + i]);
    }
  }

  writeRegister(addr, val) {
    const reg = addr & 0x0F;
    val &= 0xFF;
    const prev = this.registers[reg];
    this.registers[reg] = val;

    if (reg < 8 && (reg & 1) === 0) {
      const ch = reg >> 1;
      if (this.dividers[ch] > val + 1 || prev !== val) {
        this.dividers[ch] = Math.min(this.dividers[ch], val + 1);
      }
    }
    this.updateDacLevel();
  }

  getActiveRegisters() {
    return Array.from(this.registers.slice(0, 9));
  }

  clockChannelPulse(ch, p4Bit, p5Bit, polyBit) {
    const audc = this.registers[(ch << 1) + 1];
    if ((audc & 0x10) !== 0) return;

    if ((audc & 0x80) === 0) {
      if (p5Bit === 0) return;
    }

    const dist = (audc >> 5) & 0x07;
    if (dist === 0x01 || dist === 0x03 || dist === 0x05 || dist === 0x07) {
      this.outputBits[ch] ^= 1;
    } else if (dist === 0x02 || dist === 0x06) {
      this.outputBits[ch] = p4Bit;
    } else {
      this.outputBits[ch] = polyBit;
    }
  }

  tickBaseClockDividers() {
    const audctl = this.registers[8];
    const p4Bit = LFSR_TABLES.poly4[this.poly4Cursor];
    const p5Bit = LFSR_TABLES.poly5[this.poly5Cursor];
    const polyBit =
      (audctl & 0x80) !== 0
        ? LFSR_TABLES.poly9[this.poly9Cursor]
        : LFSR_TABLES.poly17[this.poly17Cursor];

    const underflow = [false, false, false, false];

    if ((audctl & 0x10) !== 0) {
      this.dividers[0]--;
      if (this.dividers[0] <= 0) {
        this.dividers[0] = ((this.registers[2] << 8) | this.registers[0]) + 1;
        underflow[0] = true;
        underflow[1] = true;
        this.clockChannelPulse(0, p4Bit, p5Bit, polyBit);
        this.clockChannelPulse(1, p4Bit, p5Bit, polyBit);
      }
    } else {
      for (let ch = 0; ch < 2; ch++) {
        this.dividers[ch]--;
        if (this.dividers[ch] <= 0) {
          this.dividers[ch] = this.registers[ch << 1] + 1;
          underflow[ch] = true;
          this.clockChannelPulse(ch, p4Bit, p5Bit, polyBit);
        }
      }
    }

    if ((audctl & 0x08) !== 0) {
      this.dividers[2]--;
      if (this.dividers[2] <= 0) {
        this.dividers[2] = ((this.registers[6] << 8) | this.registers[4]) + 1;
        underflow[2] = true;
        underflow[3] = true;
        this.clockChannelPulse(2, p4Bit, p5Bit, polyBit);
        this.clockChannelPulse(3, p4Bit, p5Bit, polyBit);
      }
    } else {
      for (let ch = 2; ch < 4; ch++) {
        this.dividers[ch]--;
        if (this.dividers[ch] <= 0) {
          this.dividers[ch] = this.registers[ch << 1] + 1;
          underflow[ch] = true;
          this.clockChannelPulse(ch, p4Bit, p5Bit, polyBit);
        }
      }
    }

    if ((audctl & 0x04) !== 0) {
      if (underflow[2]) this.highPassFlipFlops[0] = this.outputBits[0];
    } else {
      this.highPassFlipFlops[0] = 0;
    }
    if ((audctl & 0x02) !== 0) {
      if (underflow[3]) this.highPassFlipFlops[1] = this.outputBits[1];
    } else {
      this.highPassFlipFlops[1] = 0;
    }

    this.updateDacLevel();
  }

  updateDacLevel() {
    const audctl = this.registers[8];
    let sumVolume = 0;

    for (let ch = 0; ch < 4; ch++) {
      const audc = this.registers[(ch << 1) + 1];
      const vol = audc & 0x0F;
      if (vol === 0) continue;

      if ((audc & 0x10) !== 0) {
        sumVolume += vol;
      } else {
        let bit = this.outputBits[ch];
        if (ch === 0 && (audctl & 0x04) !== 0) bit ^= this.highPassFlipFlops[0];
        if (ch === 1 && (audctl & 0x02) !== 0) bit ^= this.highPassFlipFlops[1];
        if (bit !== 0) {
          sumVolume += vol;
        }
      }
    }

    const normalized = sumVolume / 60.0;
    this.currentDacLevel = normalized * (1.25 - 0.25 * normalized);
  }

  synthesizeBuffer(outputChannel, sampleRate, allowFrameStep = false) {
    if (allowFrameStep) {
      this.lastAudioCallbackTime = performance.now();
    }
    const sr = sampleRate || 48000;
    const samplesPerFrame = sr / this.targetHz;
    const masterPerSample = this.masterClockHz / sr;

    const hpCoeff = Math.exp((-2.0 * Math.PI * 22.0) / sr);
    const lpAlpha = 1.0 - Math.exp((-2.0 * Math.PI * 13000.0) / sr);

    if (!allowFrameStep || !this.frameStepCallback) {
      this.syncRegistersFromRam();
    }

    for (let i = 0; i < outputChannel.length; i++) {
      if (allowFrameStep && this.frameStepCallback) {
        if (this.sampleInFrame >= samplesPerFrame) {
          this.sampleInFrame -= samplesPerFrame;
          const frameInfo = this.frameStepCallback();
          if (frameInfo) {
            this.pendingEvents = frameInfo.events || [];
            this.eventCursor = 0;
            this.currentFrameTotalCycles = Math.max(1, frameInfo.totalCycles || 27000);
            this.framesSteppedSinceRender++;
          } else {
            this.syncRegistersFromRam();
          }
        }

        if (this.pendingEvents && this.eventCursor < this.pendingEvents.length) {
          const targetCycle = (this.sampleInFrame / samplesPerFrame) * this.currentFrameTotalCycles;
          while (
            this.eventCursor < this.pendingEvents.length &&
            this.pendingEvents[this.eventCursor].cycle <= targetCycle
          ) {
            const ev = this.pendingEvents[this.eventCursor++];
            this.writeRegister(ev.addr, ev.val);
          }
        }
        this.sampleInFrame += 1.0;
      }

      this.masterClockRemainder += masterPerSample;
      let remainingTicks = this.masterClockRemainder | 0;
      this.masterClockRemainder -= remainingTicks;
      if (remainingTicks < 1) remainingTicks = 1;

      const totalTicks = remainingTicks;
      let dacAccumulator = 0.0;

      while (remainingTicks > 0) {
        const step =
          remainingTicks < this.prescalerCounter ? remainingTicks : this.prescalerCounter;
        dacAccumulator += this.currentDacLevel * step;
        remainingTicks -= step;
        this.prescalerCounter -= step;

        this.poly4Cursor = (this.poly4Cursor + step) % 15;
        this.poly5Cursor = (this.poly5Cursor + step) % 31;
        this.poly9Cursor = (this.poly9Cursor + step) % 511;
        this.poly17Cursor = (this.poly17Cursor + step) % 131071;

        if (this.prescalerCounter <= 0) {
          this.prescalerCounter = (this.registers[8] & 0x01) !== 0 ? 114 : 28;
          this.tickBaseClockDividers();
        }
      }

      const rawUnipolar = dacAccumulator / totalTicks;
      const hpOut = rawUnipolar - this.hpPrevInput + hpCoeff * this.hpPrevOutput;
      this.hpPrevInput = rawUnipolar;
      this.hpPrevOutput = hpOut;
      this.lpOutput += lpAlpha * (hpOut - this.lpOutput);

      if (this.muted || this.transitionMuteSamples > 0) {
        if (this.transitionMuteSamples > 0) {
          this.transitionMuteSamples--;
          this.hpPrevInput = rawUnipolar;
          this.hpPrevOutput = 0.0;
          this.lpOutput = 0.0;
        }
        outputChannel[i] = 0.0;
      } else {
        let gain = 1.65;
        if (this.fadeInSamples > 0) {
          const progress = 1.0 - this.fadeInSamples / Math.max(1, this.fadeInTotal);
          gain *= progress;
          this.fadeInSamples--;
        }
        const sample = this.lpOutput * gain;
        outputChannel[i] = Math.max(-0.98, Math.min(0.98, sample));
      }
    }
  }

  async enableAudio() {
    try {
      if (!this.audioCtx) {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) return false;
        this.audioCtx = new AudioContextClass({ latencyHint: "interactive" });
        const sr = this.audioCtx.sampleRate || 48000;
        this.syncRegistersFromRam();
        this.sampleInFrame = sr / this.targetHz;
        this.scriptNode = this.audioCtx.createScriptProcessor(512, 0, 1);
        this.scriptNode.onaudioprocess = (e) => {
          const out = e.outputBuffer.getChannelData(0);
          this.synthesizeBuffer(out, sr, true);
        };
        this.scriptNode.connect(this.audioCtx.destination);
      }
      if (this.audioCtx.state === "suspended") {
        await this.audioCtx.resume();
      }
      return this.audioCtx.state === "running";
    } catch (_) {
      return false;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return !this.muted;
  }
}


  // =========================================================================
  // Module: audio/FmSynthesizerEngine.js
  // =========================================================================
/**
 * @fileoverview Multi-Operator FM Synthesizer & Hybrid POKEY Sound System.
 *
 * Wraps and extends `PokeyAudioSynthesizer` on a single shared Web Audio graph:
 * 1. `fm_remaster` (Default):
 *    - Real-time 4-Voice Dual-Operator FM Synthesizer driven by the game's
 *      POKEY register stream (transforming 8-bit dividers into lush DX7-style
 *      FM brass, crystalline bells, cyber-bass, and sci-fi pads)
 *    - Polyphonic Event-Driven FM Sound Effects (plutonium crystal chime,
 *      containment lock-in, airlock release, regolith shatter, warp hyperspace
 *      sweep, servo footsteps, radiation overload, and victory fanfare)
 *    - Stereo Space Chorus/Delay FX Bus, Lowpass Filter, and Master Compressor
 * 2. `hybrid`:
 *    - Layers the cycle-accurate Atari XL POKEY chip (`PokeyAudioSynthesizer`)
 *      together with the Multi-Operator FM Synthesizer & Stereo FX bus
 * 3. `classic_pokey`:
 *    - Pure 100% hardware-accurate 1.7734 MHz Atari XL POKEY emulation
 */
class FmSynthesizerEngine {
  /**
   * @param {import("../models/GameState.js").GameState} gameState
   */
  constructor(gameState) {
    this.state = gameState;
    this.pokey = new PokeyAudioSynthesizer(gameState);

    /** @type {"fm_remaster"|"hybrid"|"classic_pokey"} */
    this.synthMode = "fm_remaster";

    /** @type {AudioContext|null} */
    this.audioCtx = null;

    /** @type {GainNode|null} */
    this.fmMasterGain = null;

    /** @type {GainNode|null} */
    this.pokeyMixGain = null;

    /** @type {DynamicsCompressorNode|null} */
    this.compressor = null;

    /** @type {AnalyserNode|null} */
    this.analyser = null;

    /** @type {GainNode|null} */
    this.fxSendGain = null;

    /** @type {Array<Object>} */
    this.fmVoices = [];

    /** @type {Uint8Array} */
    this.freqData = new Uint8Array(64);
    /** @type {Uint8Array} */
    this.waveData = new Uint8Array(64);

    /** @type {boolean} */
    this.muted = false;

    /** @type {boolean} */
    this.fmGraphBuilt = false;

    /** @type {number} */
    this.lastFootstepTime = 0;
  }

  setRefreshRate(hz) {
    this.pokey.setRefreshRate(hz);
  }

  setFrameStepper(callback) {
    this.pokey.setFrameStepper(() => {
      const res = callback();
      this.syncFmVoicesFromRam();
      return res;
    });
  }

  isAudioClockActive() {
    return this.pokey.isAudioClockActive();
  }

  consumeRenderedFrameFlag() {
    return this.pokey.consumeRenderedFrameFlag();
  }

  getActiveRegisters() {
    return this.pokey.getActiveRegisters();
  }

  /**
   * Unlocks and initializes the shared Web Audio graph (FM Synth + POKEY + Analyser).
   * @returns {Promise<boolean>}
   */
  async enableAudio() {
    const ok = await this.pokey.enableAudio();
    this.audioCtx = this.pokey.audioCtx;
    if (this.audioCtx && !this.fmGraphBuilt) {
      this._buildFmAudioGraph(this.audioCtx);
    }
    this._applyModeVolumes();
    this.syncFmVoicesFromRam();
    return ok;
  }

  _buildFmAudioGraph(ctx) {
    this.fmGraphBuilt = true;

    // Master dynamics compressor & spectrum analyser
    this.compressor = ctx.createDynamicsCompressor();
    this.compressor.threshold.value = -14;
    this.compressor.knee.value = 18;
    this.compressor.ratio.value = 4;
    this.compressor.attack.value = 0.003;
    this.compressor.release.value = 0.18;

    this.analyser = ctx.createAnalyser();
    this.analyser.fftSize = 128;
    this.analyser.smoothingTimeConstant = 0.76;
    this.freqData = new Uint8Array(this.analyser.frequencyBinCount);
    this.waveData = new Uint8Array(this.analyser.frequencyBinCount);

    this.fmMasterGain = ctx.createGain();
    this.pokeyMixGain = ctx.createGain();

    // Re-route POKEY ScriptProcessorNode into pokeyMixGain -> compressor -> analyser
    if (this.pokey.scriptNode) {
      try {
        this.pokey.scriptNode.disconnect();
      } catch (_) {}
      this.pokey.scriptNode.connect(this.pokeyMixGain);
      this.pokeyMixGain.connect(this.compressor);
    }

    // Stereo Space Chorus / Echo FX Bus for FM Synth
    this.fxSendGain = ctx.createGain();
    this.fxSendGain.gain.value = 0.28;

    const delayL = ctx.createDelay(1.0);
    const delayR = ctx.createDelay(1.0);
    delayL.delayTime.value = 0.11;
    delayR.delayTime.value = 0.165;

    const fbL = ctx.createGain();
    const fbR = ctx.createGain();
    fbL.gain.value = 0.28;
    fbR.gain.value = 0.28;

    const fxFilter = ctx.createBiquadFilter();
    fxFilter.type = "lowpass";
    fxFilter.frequency.value = 3400;

    const panL = ctx.createStereoPanner();
    const panR = ctx.createStereoPanner();
    panL.pan.value = -0.65;
    panR.pan.value = 0.65;

    this.fxSendGain.connect(fxFilter);
    fxFilter.connect(delayL);
    fxFilter.connect(delayR);
    delayL.connect(fbL);
    fbL.connect(delayR);
    delayR.connect(fbR);
    fbR.connect(delayL);
    delayL.connect(panL);
    delayR.connect(panR);
    panL.connect(this.fmMasterGain);
    panR.connect(this.fmMasterGain);

    this.fmMasterGain.connect(this.compressor);
    this.compressor.connect(this.analyser);
    this.analyser.connect(ctx.destination);

    // Create 4 persistent 2-Operator FM Voices mirroring the 4 Atari channels
    const panPositions = [-0.45, 0.45, -0.22, 0.22];
    const carrierWaves = ["sine", "triangle", "sine", "triangle"];

    for (let ch = 0; ch < 4; ch++) {
      const carrier = ctx.createOscillator();
      const modulator = ctx.createOscillator();
      const modGain = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      const voiceGain = ctx.createGain();
      const panner = ctx.createStereoPanner();

      carrier.type = carrierWaves[ch];
      modulator.type = "sine";
      carrier.frequency.value = 220;
      modulator.frequency.value = 440;
      modGain.gain.value = 0;

      filter.type = "lowpass";
      filter.frequency.value = 4600;
      filter.Q.value = 1.35;

      voiceGain.gain.value = 0;
      panner.pan.value = panPositions[ch];

      modulator.connect(modGain);
      modGain.connect(carrier.frequency);
      carrier.connect(filter);
      filter.connect(voiceGain);
      voiceGain.connect(panner);
      panner.connect(this.fmMasterGain);
      panner.connect(this.fxSendGain);

      carrier.start();
      modulator.start();

      this.fmVoices.push({
        carrier,
        modulator,
        modGain,
        voiceGain,
        filter,
        panner,
      });
    }
  }

  /**
   * Switches between `"fm_remaster"`, `"hybrid"`, and `"classic_pokey"`.
   * @param {"fm_remaster"|"hybrid"|"classic_pokey"} mode
   */
  setSynthMode(mode) {
    if (!["fm_remaster", "hybrid", "classic_pokey"].includes(mode)) return;
    this.synthMode = mode;
    this._applyModeVolumes();
    this.syncFmVoicesFromRam();
  }

  _applyModeVolumes() {
    if (!this.audioCtx || !this.fmGraphBuilt) return;
    const now = this.audioCtx.currentTime;

    if (this.muted) {
      this.pokey.muted = true;
      this.fmMasterGain.gain.setTargetAtTime(0.0, now, 0.01);
      this.pokeyMixGain.gain.setTargetAtTime(0.0, now, 0.01);
      return;
    }

    if (this.synthMode === "fm_remaster") {
      this.pokey.muted = false; // keep POKEY audio clock running!
      this.pokeyMixGain.gain.setTargetAtTime(0.0, now, 0.015);
      this.fmMasterGain.gain.setTargetAtTime(0.85, now, 0.015);
    } else if (this.synthMode === "hybrid") {
      this.pokey.muted = false;
      this.pokeyMixGain.gain.setTargetAtTime(0.38, now, 0.015);
      this.fmMasterGain.gain.setTargetAtTime(0.62, now, 0.015);
    } else {
      // classic_pokey
      this.pokey.muted = false;
      this.pokeyMixGain.gain.setTargetAtTime(0.9, now, 0.015);
      this.fmMasterGain.gain.setTargetAtTime(0.0, now, 0.015);
    }
  }

  /**
   * Toggles master mute state.
   * @returns {boolean} True if unmuted (audio active).
   */
  toggleMute() {
    this.muted = !this.muted;
    this._applyModeVolumes();
    return !this.muted;
  }

  /**
   * Immediately silences all FM operators and POKEY channels during screen/zone jumps.
   * @param {number} muteMs
   */
  silenceAll(muteMs = 55) {
    this.pokey.silenceAll(muteMs);
    if (!this.audioCtx || !this.fmGraphBuilt) return;
    const now = this.audioCtx.currentTime;
    for (let ch = 0; ch < this.fmVoices.length; ch++) {
      const v = this.fmVoices[ch];
      v.voiceGain.gain.cancelScheduledValues(now);
      v.voiceGain.gain.setValueAtTime(0, now);
      v.modGain.gain.cancelScheduledValues(now);
      v.modGain.gain.setValueAtTime(0, now);
    }
  }

  triggerTransitionMute(muteMs = 55) {
    this.pokey.triggerTransitionMute(muteMs);
    if (!this.audioCtx || !this.fmGraphBuilt) return;
    const now = this.audioCtx.currentTime;
    for (let ch = 0; ch < this.fmVoices.length; ch++) {
      this.fmVoices[ch].voiceGain.gain.setTargetAtTime(0, now, 0.008);
    }
  }

  enqueueFrameEvents(events, totalCycles) {
    this.pokey.enqueueFrameEvents(events, totalCycles);
    this.syncFmVoicesFromRam();
  }

  syncRegistersFromRam() {
    this.pokey.syncRegistersFromRam();
    this.syncFmVoicesFromRam();
  }

  /**
   * Maps the 4 Atari POKEY channels (`$D200..$D208`) to the 4 Dual-Operator FM Voices.
   */
  syncFmVoicesFromRam() {
    if (!this.audioCtx || !this.fmGraphBuilt) return;
    const now = this.audioCtx.currentTime;

    if (this.muted || this.synthMode === "classic_pokey" || this.pokey.transitionMuteSamples > 0) {
      for (let ch = 0; ch < this.fmVoices.length; ch++) {
        this.fmVoices[ch].voiceGain.gain.setTargetAtTime(0, now, 0.01);
      }
      return;
    }

    const ram = this.state.ram;
    const screenMode = this.state.currentScreenMode;
    const isPlaying = screenMode === ScreenMode.IN_GAME;
    const audctl = ram[SystemAddressMap.POKEY_BASE + 8] || 0;
    const baseClock = audctl & 0x01 ? 15699.9 : 63921.0;

    for (let ch = 0; ch < 4; ch++) {
      const audf = ram[SystemAddressMap.POKEY_BASE + ch * 2] & 0xff;
      const audc = ram[SystemAddressMap.POKEY_BASE + ch * 2 + 1] & 0xff;
      const vol = audc & 0x0f;
      const dist = (audc >> 5) & 0x07;
      const voice = this.fmVoices[ch];

      if (vol === 0 || (audf === 0 && vol < 2) || (audc & 0x10) !== 0) {
        voice.voiceGain.gain.setTargetAtTime(0, now, 0.012);
        voice.modGain.gain.setTargetAtTime(0, now, 0.015);
        continue;
      }

      let freq = baseClock / (2 * (audf + 1));
      freq = Math.max(38, Math.min(3200, freq));

      let ratio = 2.0;
      let modIndex = 1.4;
      let filterCutoff = 3800;

      if (dist === 5 || dist === 7) {
        // Pure tone -> Lush DX7 FM Brass / Electric Piano / Lead
        ratio = ch === 0 ? 1.0 : ch === 1 ? 2.0 : 0.5;
        modIndex = isPlaying ? 1.15 : 1.85;
        filterCutoff = 4400;
        voice.carrier.type = ch % 2 === 0 ? "sine" : "triangle";
        voice.modulator.type = "sine";
      } else if (dist === 6 || dist === 2) {
        // Poly4 bass -> Deep FM Cyber-Bass
        freq = Math.max(42, freq * 0.5);
        ratio = 1.0;
        modIndex = 2.4;
        filterCutoff = 1900;
        voice.carrier.type = "triangle";
        voice.modulator.type = "sine";
      } else if (dist === 1 || dist === 3) {
        // Poly5 metallic pulse -> Crystalline FM Bell / Plasma resonance
        ratio = 2.75;
        modIndex = 2.6;
        filterCutoff = 5200;
        voice.carrier.type = "sine";
        voice.modulator.type = "triangle";
      } else {
        // Poly17/Poly9 noise -> Inharmonic FM Percussion / Thruster
        ratio = 3.414;
        modIndex = 4.0;
        filterCutoff = 2600;
        voice.carrier.type = "triangle";
        voice.modulator.type = "sawtooth";
      }

      const glideTau = isPlaying ? 0.008 : 0.005;
      voice.carrier.frequency.setTargetAtTime(freq, now, glideTau);
      voice.modulator.frequency.setTargetAtTime(freq * ratio, now, glideTau);

      const modDepthHz = freq * modIndex * (vol / 15);
      voice.modGain.gain.setTargetAtTime(modDepthHz, now, 0.01);
      voice.filter.frequency.setTargetAtTime(filterCutoff, now, 0.015);

      const gainLevel = (vol / 15) * (isPlaying ? 0.085 : 0.135);
      voice.voiceGain.gain.setTargetAtTime(gainLevel, now, 0.008);
    }
  }

  // ===========================================================================
  // Polyphonic Event-Driven FM Sound Effects (Triggered by Gameplay Events)
  // ===========================================================================

  _triggerFmNote({
    freq = 440,
    endFreq = null,
    modRatio = 2.0,
    modIndexStart = 3.0,
    modIndexEnd = 0.2,
    carrierType = "sine",
    modType = "sine",
    attack = 0.005,
    decay = 0.22,
    peakGain = 0.18,
    pan = 0,
    delayOffset = 0,
    fxSend = 0.35,
  }) {
    if (!this.audioCtx || !this.fmGraphBuilt || this.muted) return;
    if (this.synthMode === "classic_pokey") return;

    const ctx = this.audioCtx;
    const t0 = ctx.currentTime + delayOffset;
    const tAttack = t0 + attack;
    const tEnd = tAttack + decay;

    const carrier = ctx.createOscillator();
    const modulator = ctx.createOscillator();
    const modGain = ctx.createGain();
    const ampGain = ctx.createGain();
    const panner = ctx.createStereoPanner();

    carrier.type = carrierType;
    modulator.type = modType;

    carrier.frequency.setValueAtTime(freq, t0);
    modulator.frequency.setValueAtTime(freq * modRatio, t0);

    if (endFreq !== null && endFreq > 20) {
      carrier.frequency.exponentialRampToValueAtTime(endFreq, tEnd);
      modulator.frequency.exponentialRampToValueAtTime(endFreq * modRatio, tEnd);
    }

    modGain.gain.setValueAtTime(freq * modIndexStart, t0);
    modGain.gain.exponentialRampToValueAtTime(Math.max(1, freq * modIndexEnd), tEnd);

    ampGain.gain.setValueAtTime(0.0001, t0);
    ampGain.gain.linearRampToValueAtTime(peakGain, tAttack);
    ampGain.gain.exponentialRampToValueAtTime(0.0001, tEnd);

    panner.pan.setValueAtTime(Math.max(-1, Math.min(1, pan)), t0);

    modulator.connect(modGain);
    modGain.connect(carrier.frequency);
    carrier.connect(ampGain);
    ampGain.connect(panner);
    panner.connect(this.fmMasterGain);

    if (fxSend > 0 && this.fxSendGain) {
      const sendNode = ctx.createGain();
      sendNode.gain.value = fxSend;
      panner.connect(sendNode);
      sendNode.connect(this.fxSendGain);
    }

    carrier.start(t0);
    modulator.start(t0);
    carrier.stop(tEnd + 0.02);
    modulator.stop(tEnd + 0.02);
  }

  playPlutoniumPickup() {
    const notes = [587.33, 880.0, 1174.66, 1760.0];
    notes.forEach((f, idx) => {
      this._triggerFmNote({
        freq: f,
        modRatio: 3.5,
        modIndexStart: 4.2,
        modIndexEnd: 0.3,
        carrierType: "sine",
        modType: "sine",
        attack: 0.004,
        decay: 0.36,
        peakGain: 0.16,
        pan: (idx - 1.5) * 0.35,
        delayOffset: idx * 0.048,
        fxSend: 0.55,
      });
    });
  }

  playContainerDeposit() {
    this._triggerFmNote({
      freq: 220,
      endFreq: 55,
      modRatio: 1.0,
      modIndexStart: 3.5,
      modIndexEnd: 0.5,
      carrierType: "triangle",
      modType: "sine",
      attack: 0.005,
      decay: 0.42,
      peakGain: 0.24,
      pan: 0,
      delayOffset: 0,
      fxSend: 0.2,
    });
    [523.25, 659.25, 1046.5].forEach((f, i) => {
      this._triggerFmNote({
        freq: f,
        modRatio: 2.0,
        modIndexStart: 2.5,
        modIndexEnd: 0.2,
        carrierType: "sine",
        modType: "triangle",
        attack: 0.01,
        decay: 0.45,
        peakGain: 0.13,
        pan: (i - 1) * 0.4,
        delayOffset: 0.08 + i * 0.04,
        fxSend: 0.5,
      });
    });
  }

  playItemPickup() {
    [523.25, 783.99, 1046.5].forEach((f, i) => {
      this._triggerFmNote({
        freq: f,
        modRatio: 2.0,
        modIndexStart: 3.0,
        modIndexEnd: 0.15,
        carrierType: "triangle",
        modType: "sine",
        attack: 0.003,
        decay: 0.22,
        peakGain: 0.15,
        pan: (i - 1) * 0.3,
        delayOffset: i * 0.04,
        fxSend: 0.4,
      });
    });
  }

  playDoorUnlock() {
    this._triggerFmNote({
      freq: 160,
      endFreq: 480,
      modRatio: 1.5,
      modIndexStart: 4.0,
      modIndexEnd: 0.5,
      carrierType: "triangle",
      modType: "sawtooth",
      attack: 0.008,
      decay: 0.26,
      peakGain: 0.16,
      pan: 0,
      delayOffset: 0,
      fxSend: 0.35,
    });
  }

  playDigSound() {
    this._triggerFmNote({
      freq: 310,
      endFreq: 95,
      modRatio: 3.73,
      modIndexStart: 6.5,
      modIndexEnd: 0.8,
      carrierType: "triangle",
      modType: "sawtooth",
      attack: 0.002,
      decay: 0.11,
      peakGain: 0.15,
      pan: (Math.random() - 0.5) * 0.4,
      delayOffset: 0,
      fxSend: 0.15,
    });
  }

  playTeleportSound() {
    this._triggerFmNote({
      freq: 180,
      endFreq: 1480,
      modRatio: 2.5,
      modIndexStart: 5.0,
      modIndexEnd: 0.4,
      carrierType: "sine",
      modType: "sine",
      attack: 0.01,
      decay: 0.38,
      peakGain: 0.19,
      pan: -0.35,
      delayOffset: 0,
      fxSend: 0.6,
    });
    this._triggerFmNote({
      freq: 1480,
      endFreq: 360,
      modRatio: 1.5,
      modIndexStart: 3.5,
      modIndexEnd: 0.2,
      carrierType: "triangle",
      modType: "sine",
      attack: 0.02,
      decay: 0.38,
      peakGain: 0.15,
      pan: 0.35,
      delayOffset: 0.06,
      fxSend: 0.6,
    });
  }

  playPlayerDeath() {
    this._triggerFmNote({
      freq: 140,
      endFreq: 32,
      modRatio: 3.14,
      modIndexStart: 8.0,
      modIndexEnd: 1.0,
      carrierType: "sawtooth",
      modType: "sawtooth",
      attack: 0.003,
      decay: 0.65,
      peakGain: 0.26,
      pan: 0,
      delayOffset: 0,
      fxSend: 0.45,
    });
    [660, 554, 440, 311].forEach((f, i) => {
      this._triggerFmNote({
        freq: f,
        endFreq: f * 0.5,
        modRatio: 2.41,
        modIndexStart: 4.5,
        modIndexEnd: 0.8,
        carrierType: "triangle",
        modType: "sine",
        attack: 0.005,
        decay: 0.22,
        peakGain: 0.14,
        pan: (i % 2 === 0 ? -1 : 1) * 0.45,
        delayOffset: i * 0.08,
        fxSend: 0.5,
      });
    });
  }

  playLevelComplete() {
    [440, 554.37, 659.25, 880, 1108.73, 1318.51].forEach((f, i) => {
      this._triggerFmNote({
        freq: f,
        modRatio: 2.0,
        modIndexStart: 3.2,
        modIndexEnd: 0.25,
        carrierType: "sine",
        modType: "triangle",
        attack: 0.008,
        decay: 0.55,
        peakGain: 0.15,
        pan: ((i % 3) - 1) * 0.45,
        delayOffset: i * 0.065,
        fxSend: 0.6,
      });
    });
  }

  playFootstep() {
    if (!this.audioCtx) return;
    const now = this.audioCtx.currentTime;
    if (now - this.lastFootstepTime < 0.14) return;
    this.lastFootstepTime = now;

    this._triggerFmNote({
      freq: 115,
      endFreq: 58,
      modRatio: 2.8,
      modIndexStart: 2.2,
      modIndexEnd: 0.2,
      carrierType: "sine",
      modType: "triangle",
      attack: 0.002,
      decay: 0.045,
      peakGain: 0.06,
      pan: (Math.random() - 0.5) * 0.2,
      delayOffset: 0,
      fxSend: 0.05,
    });
  }

  getSpectrumData() {
    if (this.analyser && !this.muted) {
      this.analyser.getByteFrequencyData(this.freqData);
    } else {
      this.freqData.fill(0);
    }
    return this.freqData;
  }

  getWaveformData() {
    if (this.analyser && !this.muted) {
      this.analyser.getByteTimeDomainData(this.waveData);
    } else {
      this.waveData.fill(128);
    }
    return this.waveData;
  }
}


  // =========================================================================
  // Module: graphics/AtariDisplayRenderer.js
  // =========================================================================
/**
 * src/graphics/AtariDisplayRenderer.js
 * Clean Atari 800XL Display List, Fine-Scroll (HSCROL/VSCROL), Player/Missile Sprite,
 * and Full 62x32 Map Overview Renderer.
 */
class AtariDisplayRenderer {
  constructor(canvas, gameState, assetBundle) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d", { willReadFrequently: true });
    this.state = gameState;
    this.bundle = assetBundle;
    this.width = 336;
    this.height = 240;
    this.xOffset = 8;
    this.imageData = this.ctx.createImageData(this.width, this.height);
    this.palPalette = assetBundle.atari_pal_palette;
    this.pfColorIndexBuf = new Uint8Array(this.width * this.height);

    this.fullMapCanvas = document.getElementById("full-map-canvas");
    this.fullMapPanel = document.querySelector(".full-map-panel");
    if (this.fullMapCanvas) {
      this.fullMapCtx = this.fullMapCanvas.getContext("2d");
      this.fullMapImageData = this.fullMapCtx.createImageData(992, 512);
    }
  }

  putPixel(buf, x, y, rgb, pfType = 0) {
    if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
      const pIdx = y * this.width + x;
      this.pfColorIndexBuf[pIdx] = pfType;
      const idx = pIdx << 2;
      buf[idx] = rgb[0];
      buf[idx + 1] = rgb[1];
      buf[idx + 2] = rgb[2];
      buf[idx + 3] = 255;
    }
  }

  drawDoublePixel(buf, scanlineY, screenX, rgb, pfType = 0) {
    this.putPixel(buf, screenX, scanlineY, rgb, pfType);
    this.putPixel(buf, screenX + 1, scanlineY, rgb, pfType);
  }

  readActivePaletteRegisters() {
    const ram = this.state.ram;
    return {
      COLPF0: ram[SystemAddressMap.COLOR0_SHADOW + 0],
      COLPF1: ram[SystemAddressMap.COLOR0_SHADOW + 1],
      COLPF2: ram[SystemAddressMap.COLOR0_SHADOW + 2],
      COLPF3: ram[SystemAddressMap.COLOR0_SHADOW + 3],
      COLBK: ram[SystemAddressMap.COLOR0_SHADOW + 4],
    };
  }

  renderFrame() {
    const ram = this.state.ram;
    const buf = this.imageData.data;
    this.pfColorIndexBuf.fill(0);

    const regs = this.readActivePaletteRegisters();
    const bgRgb = this.palPalette[regs.COLBK] || [0, 0, 0];

    for (let i = 0; i < buf.length; i += 4) {
      buf[i] = bgRgb[0];
      buf[i + 1] = bgRgb[1];
      buf[i + 2] = bgRgb[2];
      buf[i + 3] = 255;
    }

    const dlAddr = this.state.displayListAddress;
    let chbase = (ram[0x02F4] << 8) & 0xFFFF;
    let dliIndex = 0;
    const hscrol = ram[SystemAddressMap.HSCROL] & 0x0F;
    const vscrol = ram[SystemAddressMap.VSCROL] & 0x07;

    const applyDisplayListInterrupt = () => {
      if (dlAddr === DisplayListAddress[ScreenMode.IN_GAME]) {
        chbase = (ram[0x3E7B + (dliIndex & 1)] << 8) & 0xFFFF;
        dliIndex++;
      } else if (dlAddr === DisplayListAddress[ScreenMode.FEATURES]) {
        chbase = (ram[0x3E7B + (dliIndex & 1)] << 8) & 0xFFFF;
        regs.COLPF2 = dliIndex & 1 ? 0x00 : 0x86;
        dliIndex++;
      } else if (dlAddr === DisplayListAddress[ScreenMode.TITLE]) {
        regs.COLPF0 = 0xB8;
        regs.COLPF1 = 0x88;
        regs.COLPF2 = 0xA8;
        regs.COLPF3 = 0xD8;
        dliIndex++;
      }
    };

    let scanlineY = 8;
    let pc = dlAddr;
    let curLms = 0;
    let steps = 0;
    let inVscrolRegion = false;

    while (scanlineY < this.height && steps < 256) {
      steps++;
      const ir = ram[pc & 0xFFFF];
      pc = (pc + 1) & 0xFFFF;

      if (ir === 0x41) break; // Jump and Wait for Vertical Blank

      const mode = ir & 0x0F;
      const hasHscrol = (ir & 0x10) !== 0;
      const hasVscrol = (ir & 0x20) !== 0;
      const hasLms = (ir & 0x40) !== 0;
      const hasDli = (ir & 0x80) !== 0;

      if (mode === 0) {
        inVscrolRegion = false;
        const blankLines = ((ir >> 4) & 0x07) + 1;
        scanlineY += blankLines;
        if (hasDli) applyDisplayListInterrupt();
        continue;
      }

      if (hasLms) {
        const lo = ram[pc & 0xFFFF];
        const hi = ram[(pc + 1) & 0xFFFF];
        pc = (pc + 2) & 0xFFFF;
        curLms = (hi << 8) | lo;
      }

      if (mode === 4) {
        let startScan = 0;
        let endScan = 8;
        if (!inVscrolRegion && hasVscrol) {
          startScan = vscrol;
          endScan = 8;
          inVscrolRegion = true;
        } else if (inVscrolRegion && !hasVscrol) {
          startScan = 0;
          endScan = vscrol;
          inVscrolRegion = false;
        }
        ({ scanlineY, curLms } = this.renderMode4Row(
          buf,
          ram,
          regs,
          chbase,
          curLms,
          scanlineY,
          startScan,
          endScan,
          hasHscrol,
          hscrol
        ));
      } else if (mode === 6) {
        ({ scanlineY, curLms } = this.renderMode6Or7Row(
          buf,
          ram,
          regs,
          bgRgb,
          chbase,
          curLms,
          scanlineY,
          hasHscrol,
          hscrol,
          8
        ));
      } else if (mode === 7) {
        ({ scanlineY, curLms } = this.renderMode6Or7Row(
          buf,
          ram,
          regs,
          bgRgb,
          chbase,
          curLms,
          scanlineY,
          hasHscrol,
          hscrol,
          16
        ));
      } else if (mode === 14) {
        ({ scanlineY, curLms } = this.renderMode14Row(buf, ram, regs, curLms, scanlineY));
      } else if (mode === 2) {
        ({ scanlineY, curLms } = this.renderMode2Row(buf, ram, regs, chbase, curLms, scanlineY));
      } else {
        scanlineY += 8;
      }

      if (hasDli) {
        applyDisplayListInterrupt();
      }
    }

    if (this.fullMapPanel) {
      this.fullMapPanel.style.display =
        dlAddr === DisplayListAddress[ScreenMode.IN_GAME] ? "" : "none";
    }

    this.renderPlayerMissileSprites(buf, ram);

    if (dlAddr === DisplayListAddress[ScreenMode.IN_GAME] && this.fullMapCtx) {
      this.renderFullZoneMap(regs, 0x1800);
    }

    this.ctx.putImageData(this.imageData, 0, 0);
  }

  renderMode4Row(buf, ram, regs, chbase, curLms, scanlineY, startScan, endScan, hasHscrol, hscrol) {
    if (hasHscrol) {
      const hShiftPx = (16 - hscrol) * 2;
      for (let scanlineInRow = startScan; scanlineInRow < endScan; scanlineInRow++) {
        if (scanlineY >= this.height) break;
        for (let dx = 0; dx < 320; dx += 2) {
          const srcX = dx + hShiftPx;
          const chCol = srcX >> 3;
          const px = (srcX & 7) >> 1;
          const charCode = ram[(curLms + chCol) & 0xFFFF];
          const charIndex = charCode & 0x7F;
          const usePF3 = (charCode & 0x80) !== 0;
          const glyphByte = ram[(chbase + (charIndex << 3) + (scanlineInRow & 0x07)) & 0xFFFF];
          const bitPair = (glyphByte >> (6 - (px << 1))) & 0x03;

          const { colorReg, pfType } = this.resolveMode4Color(regs, bitPair, usePF3, charIndex);
          this.drawDoublePixel(buf, scanlineY, this.xOffset + dx, this.palPalette[colorReg], pfType);
        }
        scanlineY++;
      }
      curLms = (curLms + 48) & 0xFFFF;
    } else {
      for (let scanlineInRow = startScan; scanlineInRow < endScan; scanlineInRow++) {
        if (scanlineY >= this.height) break;
        for (let chCol = 0; chCol < 40; chCol++) {
          const charCode = ram[(curLms + chCol) & 0xFFFF];
          const charIndex = charCode & 0x7F;
          const usePF3 = (charCode & 0x80) !== 0;
          const glyphByte = ram[(chbase + (charIndex << 3) + (scanlineInRow & 0x07)) & 0xFFFF];
          const screenX = this.xOffset + (chCol << 3);

          for (let px = 0; px < 4; px++) {
            const bitPair = (glyphByte >> (6 - (px << 1))) & 0x03;
            const { colorReg, pfType } = this.resolveMode4Color(regs, bitPair, usePF3, charIndex);
            this.drawDoublePixel(
              buf,
              scanlineY,
              screenX + (px << 1),
              this.palPalette[colorReg],
              pfType
            );
          }
        }
        scanlineY++;
      }
      curLms = (curLms + 40) & 0xFFFF;
    }
    return { scanlineY, curLms };
  }

  resolveMode4Color(regs, bitPair, usePF3, charIndex = 0) {
    if (bitPair === 0) return { colorReg: regs.COLBK, pfType: 0 };
    if (bitPair === 1) return { colorReg: regs.COLPF0, pfType: 1 };
    if (bitPair === 2) {
      const isLethalHazard =
        (charIndex >= 0x20 && charIndex <= 0x27) ||
        (charIndex >= 0x48 && charIndex <= 0x7F);
      return { colorReg: regs.COLPF1, pfType: isLethalHazard ? 2 : 0 };
    }
    return {
      colorReg: usePF3 ? regs.COLPF3 : regs.COLPF2,
      pfType: usePF3 ? 4 : 3,
    };
  }

  renderMode6Or7Row(
    buf,
    ram,
    regs,
    bgRgb,
    chbase,
    curLms,
    scanlineY,
    hasHscrol,
    hscrol,
    rowHeight
  ) {
    const colorTable = [regs.COLPF0, regs.COLPF1, regs.COLPF2, regs.COLPF3];
    const isDoubleHeight = rowHeight === 16;

    if (hasHscrol) {
      const hShiftPx = (16 - hscrol) * 2;
      for (let s = 0; s < rowHeight; s++) {
        if (scanlineY >= this.height) break;
        const glyphRow = isDoubleHeight ? s >> 1 : s;
        for (let dx = 0; dx < 320; dx += 2) {
          const srcX = dx + hShiftPx;
          const chCol = srcX >> 4;
          const b = (srcX >> 1) & 7;
          const charCode = ram[(curLms + chCol) & 0xFFFF];
          const charIndex = charCode & 0x3F;
          const colorSel = (charCode >> 6) & 0x03;
          const fgRgb = this.palPalette[colorTable[colorSel]];
          const glyphByte = ram[(chbase + (charIndex << 3) + glyphRow) & 0xFFFF];
          const bit = (glyphByte >> (7 - b)) & 1;
          this.drawDoublePixel(
            buf,
            scanlineY,
            this.xOffset + dx,
            bit ? fgRgb : bgRgb,
            bit ? colorSel + 1 : 0
          );
        }
        scanlineY++;
      }
      curLms = (curLms + 24) & 0xFFFF;
    } else {
      for (let s = 0; s < rowHeight; s++) {
        if (scanlineY >= this.height) break;
        const glyphRow = isDoubleHeight ? s >> 1 : s;
        for (let chCol = 0; chCol < 20; chCol++) {
          const charCode = ram[(curLms + chCol) & 0xFFFF];
          const charIndex = charCode & 0x3F;
          const colorSel = (charCode >> 6) & 0x03;
          const fgRgb = this.palPalette[colorTable[colorSel]];
          const glyphByte = ram[(chbase + (charIndex << 3) + glyphRow) & 0xFFFF];
          const baseX = this.xOffset + (chCol << 4);
          for (let b = 0; b < 8; b++) {
            const bit = (glyphByte >> (7 - b)) & 1;
            this.drawDoublePixel(
              buf,
              scanlineY,
              baseX + (b << 1),
              bit ? fgRgb : bgRgb,
              bit ? colorSel + 1 : 0
            );
          }
        }
        scanlineY++;
      }
      curLms = (curLms + 20) & 0xFFFF;
    }
    return { scanlineY, curLms };
  }

  renderMode14Row(buf, ram, regs, curLms, scanlineY) {
    if (scanlineY < this.height) {
      const mode14Colors = [regs.COLBK, regs.COLPF0, regs.COLPF1, regs.COLPF2];
      for (let byteCol = 0; byteCol < 40; byteCol++) {
        const bval = ram[(curLms + byteCol) & 0xFFFF];
        const baseX = this.xOffset + (byteCol << 3);
        for (let px = 0; px < 4; px++) {
          const bp = (bval >> (6 - (px << 1))) & 0x03;
          const rgb = this.palPalette[mode14Colors[bp]];
          this.drawDoublePixel(buf, scanlineY, baseX + (px << 1), rgb, bp);
        }
      }
    }
    return {
      scanlineY: scanlineY + 1,
      curLms: (curLms + 40) & 0xFFFF,
    };
  }

  renderMode2Row(buf, ram, regs, chbase, curLms, scanlineY) {
    const fgRgb = this.palPalette[regs.COLPF1];
    const bgMode2 = this.palPalette[regs.COLPF2];
    for (let s = 0; s < 8; s++) {
      if (scanlineY >= this.height) break;
      for (let chCol = 0; chCol < 40; chCol++) {
        const charCode = ram[(curLms + chCol) & 0xFFFF];
        const charIndex = charCode & 0x7F;
        const inv = (charCode & 0x80) !== 0;
        const glyphByte = ram[(chbase + (charIndex << 3) + s) & 0xFFFF];
        const baseX = this.xOffset + (chCol << 3);
        for (let b = 0; b < 8; b++) {
          const bit = ((glyphByte >> (7 - b)) & 1) ^ (inv ? 1 : 0);
          this.putPixel(buf, baseX + b, scanlineY, bit ? fgRgb : bgMode2, bit ? 2 : 3);
        }
      }
      scanlineY++;
    }
    return {
      scanlineY,
      curLms: (curLms + 40) & 0xFFFF,
    };
  }

  renderPlayerMissileSprites(buf, ram) {
    const dmactl = ram[0x022F] || ram[0xD400];
    const gractl = ram[0xD01D];
    const pmbase = (ram[0xD407] & 0xF8) << 8;

    if ((dmactl & 0x08) === 0 || (gractl & 0x02) === 0 || pmbase === 0) return;

    for (let playerIdx = 3; playerIdx >= 0; playerIdx--) {
      const hpos = ram[0xD000 + playerIdx];
      if (hpos === 0) continue;

      const playerColor = this.palPalette[ram[0x02C0 + playerIdx]] || [255, 255, 255];
      const sizeCode = ram[0xD008 + playerIdx] & 0x03;
      const bitWidth = sizeCode === 1 ? 4 : sizeCode === 3 ? 8 : 2;
      const baseScreenX = this.xOffset + (hpos - 48) * 2;
      const playerBaseAddr = pmbase + 0x0400 + (playerIdx << 8);

      for (let sy = 8; sy < this.height; sy++) {
        const shapeByte = ram[(playerBaseAddr + sy) & 0xFFFF];
        if (shapeByte === 0) continue;

        for (let b = 0; b < 8; b++) {
          if (((shapeByte >> (7 - b)) & 1) === 0) continue;
          const pxStart = baseScreenX + b * bitWidth;

          for (let w = 0; w < bitWidth; w++) {
            const px = pxStart + w;
            if (px >= this.xOffset && px < this.xOffset + 320) {
              const pfType = this.pfColorIndexBuf[sy * this.width + px];
              if (pfType >= 1 && pfType <= 4) {
                const collBit = 1 << (pfType - 1);
                if (playerIdx === 0) {
                  this.state.collisionP0PF = (this.state.collisionP0PF || 0) | collBit;
                } else if (playerIdx === 1) {
                  this.state.collisionP1PF = (this.state.collisionP1PF || 0) | collBit;
                }
              }
            }
            if (px >= 0 && px < this.width) {
              const idx = (sy * this.width + px) << 2;
              buf[idx] = playerColor[0];
              buf[idx + 1] = playerColor[1];
              buf[idx + 2] = playerColor[2];
              buf[idx + 3] = 255;
            }
          }
        }
      }
    }
  }

  renderFullZoneMapIfPresent() {
    if (!this.fullMapCtx) return;
    const regs = this.readActivePaletteRegisters();
    this.renderFullZoneMap(regs, 0x1800);
  }

  renderFullZoneMap(regs, chbase = 0x1800) {
    const ram = this.state.ram;
    const fbuf = this.fullMapImageData.data;
    const mapWidthPx = 992;

    for (let chRow = 0; chRow < 64; chRow++) {
      const rowBaseAddr = 0x1C00 + chRow * 128;
      for (let s = 0; s < 8; s++) {
        const py = chRow * 8 + s;
        const rowPixelOffset = py * mapWidthPx;
        for (let chCol = 0; chCol < 124; chCol++) {
          const charCode = ram[(rowBaseAddr + chCol + 2) & 0xFFFF];
          const charIndex = charCode & 0x7F;
          const usePF3 = (charCode & 0x80) !== 0;
          const glyphByte = ram[(chbase + (charIndex << 3) + s) & 0xFFFF];
          const basePx = chCol * 8;

          for (let px = 0; px < 4; px++) {
            const bitPair = (glyphByte >> (6 - (px << 1))) & 0x03;
            const { colorReg } = this.resolveMode4Color(regs, bitPair, usePF3);
            const rgb = this.palPalette[colorReg];

            const idx0 = (rowPixelOffset + basePx + (px << 1)) << 2;
            fbuf[idx0] = rgb[0];
            fbuf[idx0 + 1] = rgb[1];
            fbuf[idx0 + 2] = rgb[2];
            fbuf[idx0 + 3] = 255;

            const idx1 = idx0 + 4;
            fbuf[idx1] = rgb[0];
            fbuf[idx1 + 1] = rgb[1];
            fbuf[idx1 + 2] = rgb[2];
            fbuf[idx1 + 3] = 255;
          }
        }
      }
    }

    const p0Col = this.palPalette[ram[0x02C0]] || [255, 255, 255];
    const p1Col = this.palPalette[ram[0x02C1]] || [255, 128, 0];
    const p0Shape = this.bundle.sprites.p0_shapes[0];
    const p1Shape = this.bundle.sprites.p1_shapes[0];
    const mapPxX = Math.max(0, (ram[SystemAddressMap.PLAYER_CHAR_X] - 2) * 8);
    const mapPxY = Math.max(0, ram[SystemAddressMap.PLAYER_CHAR_Y] * 8);

    for (let sy = 0; sy < 16; sy++) {
      const py = mapPxY + sy;
      if (py >= 512) break;
      const b0 = p0Shape[sy];
      const b1 = p1Shape[sy];
      for (let sx = 0; sx < 8; sx++) {
        const bit0 = (b0 >> (7 - sx)) & 1;
        const bit1 = (b1 >> (7 - sx)) & 1;
        if (!bit0 && !bit1) continue;
        const col = bit0 ? p0Col : p1Col;
        const px = mapPxX + sx * 2;
        if (px + 1 < mapWidthPx) {
          const idx = (py * mapWidthPx + px) << 2;
          fbuf[idx] = col[0];
          fbuf[idx + 1] = col[1];
          fbuf[idx + 2] = col[2];
          fbuf[idx + 3] = 255;
          fbuf[idx + 4] = col[0];
          fbuf[idx + 5] = col[1];
          fbuf[idx + 6] = col[2];
          fbuf[idx + 7] = 255;
        }
      }
    }

    this.fullMapCtx.putImageData(this.fullMapImageData, 0, 0);
  }
}


  // =========================================================================
  // Module: graphics/MeshGeometryBuilder.js
  // =========================================================================
/**
 * @fileoverview Procedural 3D Mesh Geometry Builder for Zone X GFX Redesign.
 *
 * Generates indexed/non-indexed 3D triangle meshes with per-vertex:
 * - Position (x, y, z) where X = East/West, Y = Height (Up), Z = North/South
 * - Normal (nx, ny, nz) for real-time Blinn-Phong + Point Light shading
 * - Base Color (r, g, b)
 * - Specular/Emissive factor (emissive: 0.0 = matte/metallic, 1.0 = pure neon glow)
 *
 * Each vertex packs 10 floats: [x, y, z, nx, ny, nz, r, g, b, emissive].
 */
class MeshGeometryBuilder {
  constructor() {
    /** @type {number[]} */
    this.verts = [];
  }

  clear() {
    this.verts = [];
    return this;
  }

  /**
   * Pushes a single triangle with auto-computed facet normal.
   */
  addTriangle(p1, p2, p3, color, emissive = 0.0) {
    const ux = p2[0] - p1[0];
    const uy = p2[1] - p1[1];
    const uz = p2[2] - p1[2];
    const vx = p3[0] - p1[0];
    const vy = p3[1] - p1[1];
    const vz = p3[2] - p1[2];

    let nx = uy * vz - uz * vy;
    let ny = uz * vx - ux * vz;
    let nz = ux * vy - uy * vx;
    const len = Math.hypot(nx, ny, nz) || 1.0;
    nx /= len;
    ny /= len;
    nz /= len;

    const [r, g, b] = color;
    this.verts.push(
      p1[0], p1[1], p1[2], nx, ny, nz, r, g, b, emissive,
      p2[0], p2[1], p2[2], nx, ny, nz, r, g, b, emissive,
      p3[0], p3[1], p3[2], nx, ny, nz, r, g, b, emissive
    );
    return this;
  }

  /**
   * Adds a quad (two triangles) with outward normal.
   */
  addQuad(p1, p2, p3, p4, color, emissive = 0.0) {
    this.addTriangle(p1, p2, p3, color, emissive);
    this.addTriangle(p1, p3, p4, color, emissive);
    return this;
  }

  /**
   * Adds an axis-aligned 3D box centered at (cx, cy, cz) with dimensions (sx, sy, sz).
   */
  addBox(cx, cy, cz, sx, sy, sz, color, emissive = 0.0, topColor = null) {
    const hx = sx * 0.5;
    const hy = sy * 0.5;
    const hz = sz * 0.5;

    const x0 = cx - hx, x1 = cx + hx;
    const y0 = cy - hy, y1 = cy + hy;
    const z0 = cz - hz, z1 = cz + hz;

    const tc = topColor || [
      Math.min(1, color[0] * 1.15),
      Math.min(1, color[1] * 1.15),
      Math.min(1, color[2] * 1.15),
    ];

    // Top (+Y)
    this.addQuad([x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], tc, emissive);
    // Bottom (-Y)
    this.addQuad([x0, y0, z1], [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], color, emissive);
    // Front (+Z)
    this.addQuad([x0, y1, z1], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], color, emissive);
    // Back (-Z)
    this.addQuad([x1, y1, z0], [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], color, emissive);
    // Left (-X)
    this.addQuad([x0, y1, z0], [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], color, emissive);
    // Right (+X)
    this.addQuad([x1, y1, z1], [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], color, emissive);
    return this;
  }

  /**
   * Adds a bevelled 3D sci-fi pillar/block (frustum + main body + bevel cap).
   */
  addBevelledBox(cx, cy, cz, sx, sy, sz, bevel, color, capColor, emissive = 0.0) {
    const bodyH = Math.max(0.02, sy - bevel * 2);
    this.addBox(cx, cy, cz, sx, bodyH, sz, color, emissive);

    // Top bevel frustum
    const yMid = cy + bodyH * 0.5;
    const yTop = cy + sy * 0.5;
    this.addFrustumY(cx, yMid, yTop, cz, sx * 0.5, sz * 0.5, sx * 0.5 - bevel, sz * 0.5 - bevel, capColor || color, emissive);
    return this;
  }

  /**
   * Adds a rectangular frustum along the Y axis from y0 to y1.
   */
  addFrustumY(cx, y0, y1, cz, rx0, rz0, rx1, rz1, color, emissive = 0.0) {
    const b0 = [cx - rx0, y0, cz - rz0];
    const b1 = [cx - rx0, y0, cz + rz0];
    const b2 = [cx + rx0, y0, cz + rz0];
    const b3 = [cx + rx0, y0, cz - rz0];

    const t0 = [cx - rx1, y1, cz - rz1];
    const t1 = [cx - rx1, y1, cz + rz1];
    const t2 = [cx + rx1, y1, cz + rz1];
    const t3 = [cx + rx1, y1, cz - rz1];

    // Top cap
    this.addQuad(t0, t1, t2, t3, color, emissive);
    // 4 sloped sides
    this.addQuad(t1, b1, b2, t2, color, emissive);
    this.addQuad(t3, b3, b0, t0, color, emissive);
    this.addQuad(t0, b0, b1, t1, color, emissive);
    this.addQuad(t2, b2, b3, t3, color, emissive);
    return this;
  }

  /**
   * Adds a vertical cylinder / prism along Y axis.
   */
  addCylinderY(cx, y0, y1, cz, rBottom, rTop, segments, color, emissive = 0.0, capTop = true) {
    for (let i = 0; i < segments; i++) {
      const a0 = (i / segments) * Math.PI * 2;
      const a1 = ((i + 1) / segments) * Math.PI * 2;
      const c0 = Math.cos(a0), s0 = Math.sin(a0);
      const c1 = Math.cos(a1), s1 = Math.sin(a1);

      const p00 = [cx + c0 * rBottom, y0, cz + s0 * rBottom];
      const p10 = [cx + c1 * rBottom, y0, cz + s1 * rBottom];
      const p11 = [cx + c1 * rTop, y1, cz + s1 * rTop];
      const p01 = [cx + c0 * rTop, y1, cz + s0 * rTop];

      this.addQuad(p01, p00, p10, p11, color, emissive);

      if (capTop && rTop > 0.001) {
        this.addTriangle([cx, y1, cz], p01, p11, color, emissive);
      }
    }
    return this;
  }

  /**
   * Adds a horizontal cylinder along the X axis (great for laser beams & pipes).
   */
  addCylinderX(x0, x1, cy, cz, radius, segments, color, emissive = 0.0) {
    for (let i = 0; i < segments; i++) {
      const a0 = (i / segments) * Math.PI * 2;
      const a1 = ((i + 1) / segments) * Math.PI * 2;
      const c0 = Math.cos(a0) * radius, s0 = Math.sin(a0) * radius;
      const c1 = Math.cos(a1) * radius, s1 = Math.sin(a1) * radius;

      const p00 = [x0, cy + c0, cz + s0];
      const p10 = [x1, cy + c0, cz + s0];
      const p11 = [x1, cy + c1, cz + s1];
      const p01 = [x0, cy + c1, cz + s1];

      this.addQuad(p00, p10, p11, p01, color, emissive);
    }
    return this;
  }

  /**
   * Adds a 3D octahedron / crystal diamond centered at (cx, cy, cz).
   */
  addOctahedron(cx, cy, cz, rx, ry, rz, color, emissive = 0.0) {
    const top = [cx, cy + ry, cz];
    const bot = [cx, cy - ry, cz];
    const pN = [cx, cy, cz - rz];
    const pS = [cx, cy, cz + rz];
    const pE = [cx + rx, cy, cz];
    const pW = [cx - rx, cy, cz];

    // Upper pyramid
    this.addTriangle(top, pW, pS, color, emissive);
    this.addTriangle(top, pS, pE, color, emissive);
    this.addTriangle(top, pE, pN, color, emissive);
    this.addTriangle(top, pN, pW, color, emissive);

    // Lower pyramid
    this.addTriangle(bot, pS, pW, color, emissive);
    this.addTriangle(bot, pE, pS, color, emissive);
    this.addTriangle(bot, pN, pE, color, emissive);
    this.addTriangle(bot, pW, pN, color, emissive);
    return this;
  }

  /**
   * Adds a 3D torus ring in the XZ plane centered at (cx, cy, cz).
   */
  addTorusXZ(cx, cy, cz, majorR, minorR, majorSegs, minorSegs, color, emissive = 0.0) {
    for (let i = 0; i < majorSegs; i++) {
      const u0 = (i / majorSegs) * Math.PI * 2;
      const u1 = ((i + 1) / majorSegs) * Math.PI * 2;
      const cu0 = Math.cos(u0), su0 = Math.sin(u0);
      const cu1 = Math.cos(u1), su1 = Math.sin(u1);

      for (let j = 0; j < minorSegs; j++) {
        const v0 = (j / minorSegs) * Math.PI * 2;
        const v1 = ((j + 1) / minorSegs) * Math.PI * 2;

        const p00 = [
          cx + (majorR + minorR * Math.cos(v0)) * cu0,
          cy + minorR * Math.sin(v0),
          cz + (majorR + minorR * Math.cos(v0)) * su0,
        ];
        const p10 = [
          cx + (majorR + minorR * Math.cos(v0)) * cu1,
          cy + minorR * Math.sin(v0),
          cz + (majorR + minorR * Math.cos(v0)) * su1,
        ];
        const p11 = [
          cx + (majorR + minorR * Math.cos(v1)) * cu1,
          cy + minorR * Math.sin(v1),
          cz + (majorR + minorR * Math.cos(v1)) * su1,
        ];
        const p01 = [
          cx + (majorR + minorR * Math.cos(v1)) * cu0,
          cy + minorR * Math.sin(v1),
          cz + (majorR + minorR * Math.cos(v1)) * su0,
        ];

        this.addQuad(p00, p10, p11, p01, color, emissive);
      }
    }
    return this;
  }

  toFloat32Array() {
    return new Float32Array(this.verts);
  }

  /**
   * All 16 Zone X Gameplay Element Categories that can be individually selected and mixed-and-matched
   * across all 20 3D Mesh Sources.
   */
  static get ELEMENT_CATEGORIES() {
    return [
      { id: "wall",           label: "1. Wand-Block (Wall)",              tileHint: "WALL" },
      { id: "floor",          label: "2. Boden-Platte (Floor)",           tileHint: "FLOOR" },
      { id: "plutonium",      label: "3. Plutonium-Kern (Fokus #1)",      tileHint: "PLUTONIUM" },
      { id: "container",      label: "4. Tonne / Container (Fokus #2)",   tileHint: "CONTAINER" },
      { id: "player",         label: "5. Spieler-Roboter (mit Gesicht)",  tileHint: "PLAYER" },
      { id: "alienNormal",    label: "6. Alien Normal (Grau-in-Grau)",    tileHint: "ALIEN_NORMAL" },
      { id: "alienFast",      label: "7. Alien Schnell (Dunkelblau)",     tileHint: "ALIEN_FAST" },
      { id: "laserDoor",      label: "8. Automatische Laser-Tür",         tileHint: "LASER_DOOR" },
      { id: "key",            label: "9. Sicherheits-Schlüssel (Key)",    tileHint: "KEY" },
      { id: "lockedDoor",     label: "10. Schloss-Tür (Locked Door)",     tileHint: "LOCKED_DOOR" },
      { id: "spade",          label: "11. Spaten / Schaufel (Spade)",     tileHint: "SPADE" },
      { id: "crumblyDirt",    label: "12. Grabbares Erdreich (Dirt)",     tileHint: "CRUMBLY_DIRT" },
      { id: "mat",            label: "13. Isoliermatte (Mat)",            tileHint: "INSULATING_MAT" },
      { id: "capsule",        label: "14. Strahlenschutz-Kapsel",         tileHint: "RADIATION_CAPSULE" },
      { id: "extraTimeBox",   label: "15. Extra-Zeit & Mystery-Box",      tileHint: "EXTRA_TIME" },
      { id: "hazardsPortals", label: "16. Gefahren, Warp & Ausgang",      tileHint: "EXIT_PORTAL" },
    ];
  }

  /**
   * Curated catalog of the 20 Best 3D Mesh Sources (including GitHub repositories & CC0 asset libraries),
   * each providing a complete, stylistically distinct 16-element Zone X 3D Mesh Set on a unified
   * Light-Grey & White base with focused Gameplay Attention Accents (Plutonium / Containers).
   */
  static get MESH_SOURCES() {
    return [
      {
        id: 1,
        name: "01. Kenney.nl — Space Kit & Modular Station",
        url: "https://github.com/KenneyNL",
        webUrl: "https://kenney.nl/assets/space-kit",
        license: "CC0 Public Domain",
        styleTag: "Low-Poly Chamfered Hex/Block",
        summary: "Klare, gefaste Sechskant- & Block-Geometrie im berühmten Kenney-Low-Poly-Stil.",
        setPreview: "Gefaste Oktogon-Wände, sechseckige Tonnen, kompakter Rover-Bot mit breitem Visier-Gesicht, flach-facettierter Smaragd-Kristall.",
      },
      {
        id: 2,
        name: "02. KayKit — Space Base Bits & Stylized Bots",
        url: "https://github.com/KayKit-Game-Assets",
        webUrl: "https://kaylousberg.itch.io/kaykit-space-base-bits",
        license: "CC0 / Free Commercial",
        styleTag: "Stylized Toy-Bot & Chunky Props",
        summary: "Charismatische Toy-Proportionen mit großem Roboter-Kopf, dicken Fassringen und markanten Silhouetten.",
        setPreview: "Weich gefaste Toy-Blöcke, bauchige Doppelfalz-Tonne, großer Roboterkopf mit Kulleraugen & Ohren, kräftiger Gold-Schlüssel.",
      },
      {
        id: 3,
        name: "03. Quaternius — Ultimate Modular Sci-Fi Kit",
        url: "https://quaternius.com/packs/ultimatemodularscifi.html",
        webUrl: "https://quaternius.com",
        license: "CC0 Public Domain",
        styleTag: "Angular Faceted Sci-Fi",
        summary: "Scharfkantige, facettierte Sci-Fi-Module mit Kühlrippen-Tonnen und Doppelspindel-Kristallen.",
        setPreview: "Kantige Architektur-Blöcke, 4-Rippen-Reaktortonne, Doppelpyramiden-Plutonium, kantige Spinnen-Mechs.",
      },
      {
        id: 4,
        name: "04. Khronos Group — glTF-Sample-Assets (GitHub)",
        url: "https://github.com/KhronosGroup/glTF-Sample-Assets",
        webUrl: "https://github.com/KhronosGroup/glTF-Sample-Models",
        license: "CC-BY / Apache 2.0",
        styleTag: "Precision Gimbal & Reference CAD",
        summary: "Offizieller Khronos WebGL/glTF-Referenzstil mit kardanischen Gyro-Ringen und präzisen Flansch-Zylindern.",
        setPreview: "Präzisions-Wände mit Deckplatte, 2-Achsen-Gimbal-Plutonium, Flansch-Zylinder-Tonne, humanoider Referenz-Roboter.",
      },
      {
        id: 5,
        name: "05. Three.js Official — RobotExpressive & Primitives (GitHub)",
        url: "https://github.com/mrdoob/three.js/tree/dev/examples/models/gltf",
        webUrl: "https://threejs.org",
        license: "MIT / CC0",
        styleTag: "TV-Head Expressive Bot & WebGL Geo",
        summary: "Inspiriert von RobotExpressive.glb aus dem offiziellen Three.js-GitHub-Repo mit V-Antennen und Monitor-Gesicht.",
        setPreview: "Monitor-Kopf-Roboter mit Doppel-Antenne, gekreuzte Orbit-Ringe ums Plutonium, glatte WebGL-Zylinder-Tonnen.",
      },
      {
        id: 6,
        name: "06. Poly Pizza & Google Poly Toolkit (GitHub)",
        url: "https://github.com/googlearchive/poly-toolkit-unity",
        webUrl: "https://poly.pizza",
        license: "CC0 / CC-BY",
        styleTag: "Origami Triangulated Low-Poly",
        summary: "Kristallin-faltiger Origami-Low-Poly-Look (Google Blocks Stil) aus reinen Oktaeder- und Prismen-Clustern.",
        setPreview: "Kristalline Oktaeder-Wände, Diamant-Tonne, Mehrkern-Plutonium-Kristall, Origami-Spinnen-Aliens.",
      },
      {
        id: 7,
        name: "07. MagicaVoxel — ephtracy/voxel-model (GitHub)",
        url: "https://github.com/ephtracy/voxel-model",
        webUrl: "https://ephtracy.github.io",
        license: "MIT / Free Voxel Repo",
        styleTag: "3D Isometric Voxel Cube Stack",
        summary: "Echter gestufter 3D-Voxel-Look aus präzisen Mikro-Würfeln in Hellgrau-Weiß mit Smaragd-Voxel-Kern.",
        setPreview: "Gestufte 3D-Voxel-Wände, Voxel-Plutonium-Kreuz, gestufte Voxel-Tonne, Pixel-Voxel-Robotergesicht & Voxel-Spinnen.",
      },
      {
        id: 8,
        name: "08. Pmndrs — drei-assets & Poimandres Market (GitHub)",
        url: "https://github.com/pmndrs/drei-assets",
        webUrl: "https://market.pmnd.rs",
        license: "MIT / CC0",
        styleTag: "Scandinavian Porcelain Studio",
        summary: "Ultra-reduziertes skandinavisches Studio-Design mit schwebenden dünnen Ringen und glatten Monolithen.",
        setPreview: "Nahtlose Porzellan-Monolithen, hauchdünne Schweberinge, minimalistische Kapsel-Tonne, cleaner Studio-Bot.",
      },
      {
        id: 9,
        name: "09. Evan Wallace — csg.js Boolean Solid CAD (GitHub)",
        url: "https://github.com/evanw/csg.js",
        webUrl: "https://evanw.github.io/csg.js/",
        license: "MIT License",
        styleTag: "Constructive Solid Geometry (CSG)",
        summary: "Boolesche CAD-Körper (ausgefräste Rahmenblöcke, gekreuzte Zylinder-Schnitte, gefräste Schlitze).",
        setPreview: "Ausgehöhlte CSG-Rahmenwände, Kreuzschnitt-Reaktortonne, oktaedrischer Würfel-Schnitt-Kristall, CAD-Roboter.",
      },
      {
        id: 10,
        name: "10. NASA 3D Resources — Apollo / ISS Modules (GitHub)",
        url: "https://github.com/nasa/NASA-3D-Resources",
        webUrl: "https://nasa3d.arc.nasa.gov",
        license: "NASA Public Domain",
        styleTag: "Hard-Surface Spaceflight & RTG",
        summary: "Authentische Raumfahrt-Formensprache: RTG-Kühlrippen-Plutonium, ISS-Tank-Tonne & Mars-Rover-Kamerakopf.",
        setPreview: "ISS-Modulwände, RTG-Isotopenkern mit 4 Kühlrippen, Raumfahrt-Kanistertonne, Rover-Bot mit Dual-Optik-Kopf.",
      },
      {
        id: 11,
        name: "11. OpenGameArt.org — CC0 Sci-Fi Tactical Board",
        url: "https://opengameart.org",
        webUrl: "https://opengameart.org/art-search-advanced?field_art_type_tid%5B%5D=10",
        license: "CC0 Public Domain",
        styleTag: "Tactical Tabletop Miniatures",
        summary: "Klassischer 3D-Brettspiel-Miniaturen-Look mit runden Standbasen und stark betonten Gameplay-Symbolen.",
        setPreview: "Tabletop-Sockel unter allen Figuren & Items, hohe Leuchtfeuer-Säulen, Retro-Bot mit seitlichen Parabol-Ohren.",
      },
      {
        id: 12,
        name: "12. Poly Haven — Brutalist Ceramic & Architecture (GitHub)",
        url: "https://github.com/Poly-Haven",
        webUrl: "https://polyhaven.com/models",
        license: "CC0 Public Domain",
        styleTag: "Architectural Stepped Plinths",
        summary: "Architektonischer Stufen-Monolith-Stil mit massiven Sockelplatten und schweren Tresor-Behältern.",
        setPreview: "Dreistufige Zikkurat-Wände, dickwandiges Tresor-Fass, Kristall-Obelisk, schwer gepanzerter Industrie-Bot.",
      },
      {
        id: 13,
        name: "13. Polygon Sci-Fi Minimal (Synty-Inspired Low-Poly)",
        url: "https://github.com/topics/low-poly-models",
        webUrl: "https://syntystore.com",
        license: "Custom Procedural Low-Poly",
        styleTag: "Sharp Chevron & Blade Facets",
        summary: "Dynamische, angeschrägte Chevron-Kanten, Sechskant-Zellen und schnittige Klingen-Drohnen.",
        setPreview: "Chevron-Wandblöcke, sechseckige Energietonne, schwebendes Kristall-Prisma, schneidige Klingen-Aliens.",
      },
      {
        id: 14,
        name: "14. Little Workshop — Isometric WebGL Diorama (GitHub)",
        url: "https://github.com/littleworkshop",
        webUrl: "https://www.littleworkshop.fr",
        license: "MIT / WebGL Showcase",
        styleTag: "Delicate Miniature Diorama",
        summary: "Feingliedrige Miniatur-Architektur mit mehrschichtigen Bodenkacheln, schlanken Säulen und kompaktem Bot.",
        setPreview: "Mehrschicht-Kacheln, Doppelsäulen-Wände, filigraner Schwebe-Kristall, zierliche Fass-Kapsel & Mini-Bot.",
      },
      {
        id: 15,
        name: "15. Bruno Simon — Three.js Journey Stylized Kit (GitHub)",
        url: "https://github.com/brunosimon",
        webUrl: "https://threejs-journey.com",
        license: "MIT / Community Style",
        styleTag: "Playful Isometric Playground",
        summary: "Verspielter, einladender 3D-Playground-Look mit weichen Phasen, Leuchtring-Tonnen und großen Roboteraugen.",
        setPreview: "Weiche Kissen-Fase-Wände, Ring-Portal-Tonne, schwebendes Kristall-Totem, freundlicher Rover-Bot.",
      },
      {
        id: 16,
        name: "16. LDraw / Mecabricks — 3D Stud Brick System",
        url: "https://github.com/ldraw",
        webUrl: "https://www.ldraw.org",
        license: "CC-BY / Open Brick Standard",
        styleTag: "3D Interlocking Stud Bricks (LEGO-Look)",
        summary: "Alle Gameplay-Elemente als echte 3D-Klemmbausteine mit zylindrischen Noppen in Weiß, Hellgrau & Transparent-Grün!",
        setPreview: "2×2 Noppen-Wandsteine, 1×1 Noppen-Bodenplatten, runde Noppen-Tonne, Klemmbaustein-Roboter & Smaragd-Kristallstein.",
      },
      {
        id: 17,
        name: "17. Bauhaus / Monument Valley — Sacred Geometry",
        url: "https://github.com/topics/isometric-game",
        webUrl: "https://www.monumentvalleygame.com",
        license: "Bauhaus Procedural 3D",
        styleTag: "Monumental Colonnade & Obelisks",
        summary: "Reine Bauhaus-Architektur: schlanke Kolonnaden, verschachtelte Platonische Körper und Obelisk-Tonnen.",
        setPreview: "Architektur-Säulenblöcke, verschachtelte Doppel-Oktaeder, zylindrischer Stufen-Obelisk, geometrischer Totem-Bot.",
      },
      {
        id: 18,
        name: "18. Portal 2 Aperture — Clean Test Chamber Panels",
        url: "https://github.com/topics/portal",
        webUrl: "https://sketchfab.com/features/cc0",
        license: "Clean Test-Chamber Homage",
        styleTag: "2×2 White Chamber Panels & Companion Cube",
        summary: "Weiße 2×2-Testkammer-Kacheln mit dunklen Fugen, Companion-Cube-Tonne/Box und Aperture-Test-Roboter.",
        setPreview: "2×2 geteilte weiße Kammerwände mit dunkler Fuge, Companion-Flansch-Tonne, Testkammer-Laser & Optik-Bot.",
      },
      {
        id: 19,
        name: "19. Teenage Engineering / Braun — Industrial Audio-CAD",
        url: "https://github.com/openscad/openscad",
        webUrl: "https://teenage.engineering",
        license: "Industrial Design Minimal",
        styleTag: "Rotary Dials, Keycaps & Speaker Grille",
        summary: "Edles Hardware-Synthesizer-Design (Dieter Rams / Teenage Engineering) mit Drehregler-Tonnen & Keycap-Kacheln.",
        setPreview: "Keycap-Wände & -Matten, Drehregler-Encoder-Tonne, LED-Punkt-Plutonium, Hi-Fi-Lautsprechergitter-Roboter.",
      },
      {
        id: 20,
        name: "20. Zone X Classic — Atari 800XL to 3D Extrusion",
        url: "https://github.com/enzocage/Zone-X-REA",
        webUrl: "https://github.com/enzocage/Zone-X-REA",
        license: "Zone X Native Engine",
        styleTag: "Retro-Arcade 3D Remaster",
        summary: "Direkte 3D-Extrusion der Original-Atari-800XL-Silhouetten in modernem Hellgrau-Weiß mit Smaragd-Akzent.",
        setPreview: "Stufenpyramiden-Wände, klassische Zweiring-Tonne, kultiger grauer Zone-X-Roboter mit 3D-Gesicht & Vocoder.",
      },
    ];
  }

  /**
   * Builds the complete dictionary of static/dynamic 3D meshes used by the renderer.
   * Supports picking any of the 20 3D Mesh Sources (`1..20`) globally or individually per element category!
   * @param {Object} [mixConfig] Optional mapping `{ wall: 1..20, floor: 1..20, plutonium: 1..20, container: 1..20, ... }`
   */
  static buildAllGameMeshes(mixConfig = {}) {
    const b = new MeshGeometryBuilder();
    const meshes = {};

    const compile = (name) => {
      const arr = b.toFloat32Array();
      meshes[name] = {
        data: arr,
        vertexCount: arr.length / 10,
      };
      b.clear();
    };

    const getStyle = (catId) => {
      const v = mixConfig[catId] || mixConfig.defaultSourceId || 1;
      return Math.max(1, Math.min(20, v | 0));
    };

    // =========================================================================
    // MINIMALIST ARCHITECTURAL PALETTE ("Clean Light-Grey & White Diorama")
    // =========================================================================
    const PURE_WHITE    = [0.96, 0.97, 0.99];
    const OFF_WHITE     = [0.87, 0.89, 0.92];
    const LIGHT_GREY    = [0.75, 0.78, 0.82];
    const SILVER_GREY   = [0.62, 0.65, 0.70];
    const SLATE_GREY    = [0.45, 0.48, 0.53];
    const CHARCOAL_DARK = [0.22, 0.25, 0.30];

    const PLUT_EMERALD  = [0.10, 0.92, 0.46];
    const PLUT_MINT     = [0.58, 1.00, 0.78];
    const PLUT_MUTED    = [0.22, 0.56, 0.38];

    const ACCENT_GOLD   = [0.92, 0.72, 0.22];
    const ACCENT_SAND   = [0.78, 0.72, 0.62];
    const ACCENT_SKY    = [0.30, 0.75, 0.96];
    const ACCENT_CORAL  = [0.95, 0.24, 0.28];

    const addCleanDiscBase = (radius = 0.34, height = 0.05, accentColor = LIGHT_GREY, accentEmissive = 0.05, segs = 12) => {
      b.addCylinderY(0, 0.0, height, 0, radius, radius * 0.95, segs, OFF_WHITE, 0.02);
      b.addTorusXZ(0, height, 0, radius * 0.82, 0.018, segs, 6, accentColor, accentEmissive);
    };

    // =========================================================================
    // 1. FLOOR TILE ("floor") — 20 Source Variations
    // =========================================================================
    const sFloor = getStyle("floor");
    b.addBox(0, -0.04, 0, 0.96, 0.08, 0.96, SILVER_GREY, 0.0, LIGHT_GREY);
    if (sFloor === 16) {
      // #16 LDraw / LEGO Stud Floor Tile (center hollow stud)
      b.addBox(0, 0.004, 0, 0.84, 0.008, 0.84, LIGHT_GREY, 0.0);
      b.addCylinderY(0, 0.008, 0.022, 0, 0.14, 0.14, 10, OFF_WHITE, 0.0);
    } else if (sFloor === 18) {
      // #18 Portal 2 Aperture 2x2 Sub-Panel Floor
      for (let ix = -1; ix <= 1; ix += 2) {
        for (let iz = -1; iz <= 1; iz += 2) {
          b.addBox(ix * 0.22, 0.005, iz * 0.22, 0.41, 0.01, 0.41, LIGHT_GREY, 0.0);
        }
      }
    } else if (sFloor === 1 || sFloor === 13) {
      // #1 Kenney / #13 Polygon Hexagonal Inlay Floor
      b.addCylinderY(0, 0.002, 0.010, 0, 0.42, 0.42, 6, LIGHT_GREY, 0.0);
    } else if (sFloor === 19) {
      // #19 Teenage Engineering Keycap Floor Tile
      b.addBevelledBox(0, 0.005, 0, 0.82, 0.016, 0.82, 0.03, LIGHT_GREY, OFF_WHITE, 0.0);
    } else {
      b.addBox(0, 0.004, 0, 0.84, 0.008, 0.84, LIGHT_GREY, 0.0);
    }
    compile("floorTile");

    // =========================================================================
    // 2. WALL BLOCK ("wall") — 20 Source Variations
    // =========================================================================
    const sWall = getStyle("wall");
    b.addBox(0, 0.04, 0, 0.96, 0.08, 0.96, LIGHT_GREY, 0.0);
    if (sWall === 1) {
      // #01 Kenney Chamfered Octagonal Module
      b.addBevelledBox(0, 0.34, 0, 0.92, 0.56, 0.92, 0.12, OFF_WHITE, PURE_WHITE, 0.02);
      b.addCylinderY(0, 0.62, 0.66, 0, 0.34, 0.30, 8, PURE_WHITE, 0.03);
    } else if (sWall === 6) {
      // #06 Poly Pizza Origami Low-Poly Faceted Wall
      b.addBevelledBox(0, 0.28, 0, 0.90, 0.44, 0.90, 0.08, OFF_WHITE, PURE_WHITE, 0.02);
      b.addOctahedron(0, 0.50, 0, 0.42, 0.20, 0.42, PURE_WHITE, 0.03);
    } else if (sWall === 7) {
      // #07 MagicaVoxel 3-Tier Voxel Stack Wall
      b.addBox(0, 0.22, 0, 0.92, 0.28, 0.92, LIGHT_GREY, 0.01, OFF_WHITE);
      b.addBox(0, 0.46, 0, 0.82, 0.22, 0.82, OFF_WHITE, 0.02, PURE_WHITE);
      b.addBox(0, 0.61, 0, 0.66, 0.10, 0.66, PURE_WHITE, 0.03, PURE_WHITE);
    } else if (sWall === 9) {
      // #09 CSG Hollowed Frame Block
      b.addBevelledBox(0, 0.34, 0, 0.92, 0.56, 0.92, 0.04, OFF_WHITE, PURE_WHITE, 0.02);
      b.addBox(0, 0.63, 0, 0.54, 0.04, 0.54, SLATE_GREY, 0.0);
      b.addBox(0, 0.65, 0, 0.34, 0.04, 0.34, PURE_WHITE, 0.03);
    } else if (sWall === 12 || sWall === 20) {
      // #12 Poly Haven / #20 Classic Zone X Stepped Ziggurat Pyramid Wall
      b.addBox(0, 0.20, 0, 0.92, 0.24, 0.92, LIGHT_GREY, 0.01, OFF_WHITE);
      b.addBox(0, 0.40, 0, 0.78, 0.18, 0.78, OFF_WHITE, 0.02, PURE_WHITE);
      b.addBox(0, 0.56, 0, 0.60, 0.14, 0.60, PURE_WHITE, 0.03, PURE_WHITE);
    } else if (sWall === 16) {
      // #16 LDraw / LEGO 2x2 Stud Brick Wall!
      b.addBox(0, 0.32, 0, 0.92, 0.52, 0.92, OFF_WHITE, 0.02, PURE_WHITE);
      for (let sx = -0.23; sx <= 0.24; sx += 0.46) {
        for (let sz = -0.23; sz <= 0.24; sz += 0.46) {
          b.addCylinderY(sx, 0.58, 0.68, sz, 0.13, 0.13, 12, PURE_WHITE, 0.04);
        }
      }
    } else if (sWall === 17) {
      // #17 Bauhaus / Monument Valley Colonnade Block
      b.addBox(0, 0.14, 0, 0.92, 0.16, 0.92, OFF_WHITE, 0.02);
      for (let sx = -0.30; sx <= 0.31; sx += 0.60) {
        for (let sz = -0.30; sz <= 0.31; sz += 0.60) {
          b.addCylinderY(sx, 0.22, 0.56, sz, 0.10, 0.10, 8, LIGHT_GREY, 0.02);
        }
      }
      b.addBevelledBox(0, 0.62, 0, 0.92, 0.14, 0.92, 0.03, PURE_WHITE, PURE_WHITE, 0.03);
    } else if (sWall === 18) {
      // #18 Portal 2 Aperture 2x2 Divided Test-Chamber Wall with Dark Seam
      b.addBox(0, 0.32, 0, 0.88, 0.52, 0.88, CHARCOAL_DARK, 0.0);
      for (let ix = -1; ix <= 1; ix += 2) {
        for (let iz = -1; iz <= 1; iz += 2) {
          b.addBevelledBox(ix * 0.22, 0.34, iz * 0.22, 0.42, 0.54, 0.42, 0.02, OFF_WHITE, PURE_WHITE, 0.03);
        }
      }
    } else {
      // Default Clean Architectural Monolith (#2, #3, #4, #5, #8, #10, #11, #13, #14, #15, #19)
      b.addBevelledBox(0, 0.34, 0, 0.92, 0.56, 0.92, 0.06, OFF_WHITE, PURE_WHITE, 0.02);
      b.addBox(0, 0.63, 0, 0.76, 0.03, 0.76, PURE_WHITE, 0.03);
    }
    compile("wallBlock");

    // =========================================================================
    // 3. PLUTONIUM CORE ("plutonium") — 20 Source Variations (Mint-Emerald Focus!)
    // =========================================================================
    const sPlut = getStyle("plutonium");
    addCleanDiscBase(0.40, 0.06, PLUT_EMERALD, 0.65, sPlut === 1 || sPlut === 13 ? 6 : 12);
    if (sPlut === 7) {
      // #07 MagicaVoxel 3D Voxel Crystal Cross
      b.addBox(0, 0.50, 0, 0.22, 0.56, 0.22, PLUT_MINT, 0.98);
      b.addBox(0, 0.50, 0, 0.44, 0.24, 0.22, PLUT_EMERALD, 0.90);
      b.addBox(0, 0.50, 0, 0.22, 0.24, 0.44, PLUT_EMERALD, 0.90);
    } else if (sPlut === 10) {
      // #10 NASA RTG Isotope Core with 4 White Radiator Fins
      b.addCylinderY(0, 0.10, 0.78, 0, 0.16, 0.16, 12, PLUT_EMERALD, 0.92);
      b.addCylinderY(0, 0.78, 0.86, 0, 0.12, 0.08, 12, PLUT_MINT, 1.0);
      b.addBox(0, 0.44, 0, 0.56, 0.46, 0.04, PURE_WHITE, 0.35);
      b.addBox(0, 0.44, 0, 0.04, 0.46, 0.56, PURE_WHITE, 0.35);
    } else if (sPlut === 16) {
      // #16 LDraw / LEGO Translucent-Emerald Stud Cylinder & Gem
      b.addCylinderY(0, 0.08, 0.68, 0, 0.24, 0.24, 12, PLUT_EMERALD, 0.90);
      b.addCylinderY(0, 0.68, 0.80, 0, 0.13, 0.13, 12, PLUT_MINT, 1.0);
      b.addTorusXZ(0, 0.38, 0, 0.25, 0.025, 12, 6, PURE_WHITE, 0.5);
    } else if (sPlut === 3 || sPlut === 6 || sPlut === 17) {
      // #03/#06/#17 Multi-Shard / Sacred Geometry Nested Octahedra
      b.addOctahedron(0, 0.52, 0, 0.30, 0.44, 0.30, PLUT_EMERALD, 0.90);
      b.addOctahedron(0, 0.52, 0, 0.18, 0.28, 0.18, PLUT_MINT, 1.00);
      b.addOctahedron(0, 0.92, 0, 0.10, 0.14, 0.10, PURE_WHITE, 0.85);
    } else if (sPlut === 19) {
      // #19 Teenage Engineering Minimalist LED Pillar & White Ring Cap
      b.addCylinderY(0, 0.08, 0.72, 0, 0.22, 0.22, 16, PURE_WHITE, 0.15);
      b.addCylinderY(0, 0.22, 0.58, 0, 0.23, 0.23, 16, PLUT_EMERALD, 0.95);
      b.addCylinderY(0, 0.72, 0.78, 0, 0.15, 0.15, 16, PLUT_MINT, 1.0);
    } else {
      // Classic Clean Floating Emerald Diamond on White Socket
      b.addOctahedron(0, 0.50, 0, 0.28, 0.38, 0.28, PLUT_EMERALD, 0.90);
      b.addOctahedron(0, 0.50, 0, 0.16, 0.24, 0.16, PLUT_MINT, 1.00);
    }
    compile("plutoniumCore");

    // 3b. Plutonium Orbital Ring ("plutoniumBeacon")
    b.addTorusXZ(0, 0.50, 0, 0.38, 0.024, sPlut === 7 ? 4 : 16, 6, PURE_WHITE, 0.55);
    if (sPlut === 4 || sPlut === 5) {
      // #04 Khronos / #05 Three.js Dual Gimbal Ring
      b.addTorusXZ(0, 0.28, 0, 0.32, 0.020, 14, 6, PLUT_MINT, 0.85);
    }
    b.addOctahedron(0.38, 0.50, 0, 0.06, 0.06, 0.06, PLUT_MINT, 0.95);
    b.addOctahedron(-0.38, 0.50, 0, 0.06, 0.06, 0.06, PLUT_MINT, 0.95);
    compile("plutoniumBeacon");

    // 3c. Plutonium Floor Halo ("plutoniumHalo")
    b.addTorusXZ(0, 0.02, 0, 0.44, 0.025, sPlut === 1 || sPlut === 13 ? 6 : 16, 6, PLUT_EMERALD, 0.85);
    compile("plutoniumHalo");

    // =========================================================================
    // 4. CONTAINER / BARREL ("container") — 20 Source Variations
    // =========================================================================
    const sCont = getStyle("container");
    const contSegs = sCont === 1 || sCont === 13 ? 6 : sCont === 7 ? 4 : 16;
    addCleanDiscBase(0.42, 0.05, LIGHT_GREY, 0.04, contSegs);
    if (sCont === 7) {
      // #07 MagicaVoxel Stepped Cube Barrel
      b.addBox(0, 0.35, 0, 0.62, 0.58, 0.62, OFF_WHITE, 0.04, PURE_WHITE);
      b.addBox(0, 0.22, 0, 0.66, 0.07, 0.66, SLATE_GREY, 0.04);
      b.addBox(0, 0.48, 0, 0.66, 0.07, 0.66, SLATE_GREY, 0.04);
      b.addBox(0, 0.65, 0, 0.42, 0.04, 0.42, CHARCOAL_DARK, 0.02);
      b.addBox(0, 0.66, 0, 0.26, 0.04, 0.26, PLUT_MUTED, 0.35);
    } else if (sCont === 16) {
      // #16 LDraw / LEGO Round Brick Barrel with Top Open Stud Rim
      b.addCylinderY(0, 0.05, 0.62, 0, 0.36, 0.36, 14, OFF_WHITE, 0.04);
      b.addTorusXZ(0, 0.34, 0, 0.37, 0.03, 14, 6, LIGHT_GREY, 0.04);
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) * 0.5 + Math.PI * 0.25;
        b.addCylinderY(Math.cos(a) * 0.22, 0.62, 0.70, Math.sin(a) * 0.22, 0.08, 0.08, 8, PURE_WHITE, 0.05);
      }
      b.addCylinderY(0, 0.60, 0.65, 0, 0.20, 0.20, 12, CHARCOAL_DARK, 0.02);
      b.addTorusXZ(0, 0.65, 0, 0.16, 0.02, 12, 6, PLUT_MUTED, 0.35);
    } else if (sCont === 18) {
      // #18 Portal 2 Aperture Companion-Flanged Silo
      b.addCylinderY(0, 0.05, 0.64, 0, 0.35, 0.35, 16, OFF_WHITE, 0.04);
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) * 0.5;
        b.addBox(Math.cos(a) * 0.34, 0.35, Math.sin(a) * 0.34, 0.12, 0.54, 0.12, PURE_WHITE, 0.05);
      }
      b.addTorusXZ(0, 0.64, 0, 0.33, 0.04, 16, 6, PURE_WHITE, 0.08);
      b.addCylinderY(0, 0.60, 0.66, 0, 0.24, 0.24, 14, CHARCOAL_DARK, 0.02);
      b.addTorusXZ(0, 0.65, 0, 0.18, 0.020, 12, 6, PLUT_MUTED, 0.35);
    } else {
      // Clean White/Light-Grey Cylindrical Barrel (Hexagonal for #1/#13, Smooth 16-seg for others)
      b.addCylinderY(0, 0.05, 0.64, 0, 0.36, 0.36, contSegs, OFF_WHITE, 0.04);
      b.addTorusXZ(0, 0.22, 0, 0.37, 0.026, contSegs, 6, SLATE_GREY, 0.04);
      b.addTorusXZ(0, 0.48, 0, 0.37, 0.026, contSegs, 6, SLATE_GREY, 0.04);
      b.addTorusXZ(0, 0.64, 0, 0.34, 0.042, contSegs, 6, PURE_WHITE, 0.08);
      b.addCylinderY(0, 0.60, 0.66, 0, 0.25, 0.25, contSegs, CHARCOAL_DARK, 0.02);
      b.addTorusXZ(0, 0.65, 0, 0.18, 0.020, 12, 6, PLUT_MUTED, 0.35);
    }
    compile("containerVault");

    // 4b. Container ACTIVE Ignition Overlay
    b.addTorusXZ(0, 0.025, 0, 0.48, 0.032, contSegs, 6, PLUT_EMERALD, 0.95);
    b.addTorusXZ(0, 0.35, 0, 0.385, 0.034, contSegs, 6, PLUT_EMERALD, 0.90);
    b.addTorusXZ(0, 0.66, 0, 0.35, 0.042, contSegs, 6, PLUT_MINT, 1.00);
    b.addCylinderY(0, 0.62, 0.70, 0, 0.23, 0.23, contSegs, PLUT_EMERALD, 0.95);
    compile("containerActiveGlow");

    // 4c. Floating Downward Target Chevron/Cone above Active Container Barrel
    b.addCylinderY(0, 0.88, 1.18, 0, 0.02, 0.20, 8, PLUT_EMERALD, 0.90);
    b.addTorusXZ(0, 0.88, 0, 0.22, 0.022, 12, 6, PURE_WHITE, 0.80);
    compile("containerArrow");

    // =========================================================================
    // 5. SECURITY KEY ("key") — 20 Source Variations
    // =========================================================================
    const sKey = getStyle("key");
    addCleanDiscBase(0.32, 0.04, ACCENT_GOLD, 0.25, sKey === 1 || sKey === 13 ? 6 : 12);
    if (sKey === 7) {
      // #07 MagicaVoxel Block Key
      b.addBox(0, 0.28, -0.18, 0.24, 0.07, 0.20, ACCENT_GOLD, 0.45);
      b.addBox(0, 0.28, -0.18, 0.10, 0.08, 0.08, CHARCOAL_DARK, 0.0);
    } else {
      b.addTorusXZ(0, 0.28, -0.18, 0.14, 0.042, sKey === 1 ? 6 : 12, 6, ACCENT_GOLD, 0.45);
    }
    b.addBox(0, 0.28, 0.08, 0.07, 0.06, 0.38, PURE_WHITE, 0.20);
    b.addBox(0.09, 0.28, 0.14, 0.11, 0.06, 0.055, ACCENT_GOLD, 0.45);
    b.addBox(0.09, 0.28, 0.24, 0.11, 0.06, 0.055, ACCENT_GOLD, 0.45);
    compile("keyItem");

    // =========================================================================
    // 6. EXCAVATOR SPADE ("spade") — 20 Source Variations
    // =========================================================================
    const sSpade = getStyle("spade");
    addCleanDiscBase(0.32, 0.04, ACCENT_GOLD, 0.25, sSpade === 1 || sSpade === 13 ? 6 : 12);
    b.addBox(0, 0.28, -0.26, 0.22, 0.06, 0.06, ACCENT_GOLD, 0.40);
    b.addBox(0, 0.28, -0.04, 0.06, 0.05, 0.38, LIGHT_GREY, 0.10);
    b.addBevelledBox(0, 0.28, 0.20, 0.30, 0.05, 0.24, 0.02, PURE_WHITE, OFF_WHITE, 0.20);
    compile("spadeItem");

    // =========================================================================
    // 6b. RADIATION SHIELD POD ("capsule")
    // =========================================================================
    const sCap = getStyle("capsule");
    addCleanDiscBase(0.32, 0.04, ACCENT_SKY, 0.25, sCap === 1 ? 6 : 12);
    b.addCylinderY(0, 0.08, 0.46, 0, 0.20, 0.20, sCap === 7 ? 4 : 12, PURE_WHITE, 0.15);
    b.addBox(0, 0.48, 0, 0.22, 0.04, 0.07, ACCENT_SKY, 0.65);
    b.addBox(0, 0.48, 0, 0.07, 0.04, 0.22, ACCENT_SKY, 0.65);
    compile("capsuleItem");

    // =========================================================================
    // 7. INSULATING MAT ("mat")
    // =========================================================================
    const sMat = getStyle("mat");
    b.addBevelledBox(0, 0.08, 0, 0.76, 0.10, 0.56, 0.03, OFF_WHITE, PURE_WHITE, 0.08);
    if (sMat === 16) {
      // #16 LEGO Stud Mat
      for (let ix = -0.22; ix <= 0.23; ix += 0.22) {
        b.addCylinderY(ix, 0.13, 0.18, -0.12, 0.07, 0.07, 8, ACCENT_GOLD, 0.40);
        b.addCylinderY(ix, 0.13, 0.18,  0.12, 0.07, 0.07, 8, ACCENT_GOLD, 0.40);
      }
    } else {
      b.addBox(-0.20, 0.14, 0, 0.08, 0.025, 0.44, ACCENT_GOLD, 0.40);
      b.addBox( 0.00, 0.14, 0, 0.08, 0.025, 0.44, ACCENT_GOLD, 0.40);
      b.addBox( 0.20, 0.14, 0, 0.08, 0.025, 0.44, ACCENT_GOLD, 0.40);
    }
    compile("matItem");

    // =========================================================================
    // 8 & 9. EXTRA TIME & MYSTERY BOX ("extraTimeBox")
    // =========================================================================
    const sTime = getStyle("extraTimeBox");
    addCleanDiscBase(0.32, 0.04, ACCENT_SKY, 0.25);
    b.addBox(0, 0.10, 0, 0.38, 0.05, 0.38, PURE_WHITE, 0.15);
    b.addCylinderY(0, 0.13, 0.36, 0, 0.18, 0.03, sTime === 7 ? 4 : 10, ACCENT_SKY, 0.55);
    b.addCylinderY(0, 0.36, 0.59, 0, 0.03, 0.18, sTime === 7 ? 4 : 10, ACCENT_SKY, 0.55);
    b.addBox(0, 0.61, 0, 0.38, 0.05, 0.38, PURE_WHITE, 0.15);
    compile("extraTimeItem");

    b.addBevelledBox(0, 0.28, 0, 0.58, 0.48, 0.58, 0.05, OFF_WHITE, PURE_WHITE, 0.08);
    b.addBox(0, 0.28, 0, 0.61, 0.07, 0.10, LIGHT_GREY, 0.05);
    b.addBox(0, 0.28, 0, 0.10, 0.07, 0.61, LIGHT_GREY, 0.05);
    b.addOctahedron(0, 0.58, 0, 0.10, 0.10, 0.10, ACCENT_GOLD, 0.55);
    compile("mysteryBox");

    // =========================================================================
    // 10. LOCKED KEY-DOOR ("lockedDoor")
    // =========================================================================
    b.addBevelledBox(0, 0.36, 0, 0.92, 0.68, 0.38, 0.05, OFF_WHITE, PURE_WHITE, 0.05);
    b.addTorusXZ(0, 0.78, 0, 0.14, 0.038, 10, 6, ACCENT_GOLD, 0.50);
    b.addBevelledBox(0, 0.52, 0, 0.32, 0.36, 0.46, 0.03, ACCENT_GOLD, PURE_WHITE, 0.40);
    b.addBox(0, 0.52, 0, 0.08, 0.16, 0.49, CHARCOAL_DARK, 0.0);
    compile("lockedDoor");

    b.addBevelledBox(0, 0.36, 0, 0.92, 0.68, 0.38, 0.05, OFF_WHITE, PURE_WHITE, 0.05);
    b.addTorusXZ(0, 0.76, 0, 0.18, 0.036, 12, 6, ACCENT_SKY, 0.55);
    compile("proximityDoor");

    // =========================================================================
    // 11. AUTOMATIC LASER DOOR ("laserDoor")
    // =========================================================================
    const sLaser = getStyle("laserDoor");
    b.addBox(0, 0.04, -0.43, 0.92, 0.08, 0.10, OFF_WHITE, 0.04);
    b.addBox(0, 0.04,  0.43, 0.92, 0.08, 0.10, OFF_WHITE, 0.04);
    compile("laserPylons");

    b.addBox(-0.24, 0.02, 0, 0.08, 0.02, 0.64, PURE_WHITE, 0.35);
    b.addBox( 0.24, 0.02, 0, 0.08, 0.02, 0.64, PURE_WHITE, 0.35);
    compile("laserSafeOpen");

    b.addBox(0, 0.025, 0, 0.84, 0.03, 0.64, ACCENT_CORAL, 0.65);
    b.addOctahedron(0, 0.78, -0.42, 0.11, 0.11, 0.11, ACCENT_CORAL, 0.85);
    b.addOctahedron(0, 0.78,  0.42, 0.11, 0.11, 0.11, ACCENT_CORAL, 0.85);
    compile("laserDangerClosed");

    if (sLaser === 4 || sLaser === 10 || sLaser === 18) {
      // Multi-beam Aperture / ISS Laser Grid
      b.addBevelledBox(0, 0.34, 0, 0.88, 0.62, 0.28, 0.03, OFF_WHITE, PURE_WHITE, 0.06);
      b.addBox(0, 0.22, 0, 0.92, 0.06, 0.32, ACCENT_CORAL, 0.90);
      b.addBox(0, 0.48, 0, 0.92, 0.06, 0.32, ACCENT_CORAL, 0.90);
    } else {
      b.addBevelledBox(0, 0.34, 0, 0.88, 0.62, 0.32, 0.03, OFF_WHITE, PURE_WHITE, 0.08);
      b.addBox(0, 0.38, 0, 0.92, 0.12, 0.35, ACCENT_CORAL, 0.90);
    }
    compile("laserBeams");

    // =========================================================================
    // 12, 14 & 15. WARP, HAZARDS & EXIT PORTAL ("hazardsPortals")
    // =========================================================================
    const sHaz = getStyle("hazardsPortals");
    addCleanDiscBase(0.42, 0.05, ACCENT_SKY, 0.45);
    b.addTorusXZ(0, 0.10, 0, 0.26, 0.032, 14, 6, PURE_WHITE, 0.50);
    b.addCylinderY(0, 0.05, 0.09, 0, 0.18, 0.18, 12, ACCENT_SKY, 0.65);
    compile("warpPad");

    b.addBevelledBox(0, 0.34, 0, 0.82, 0.68, 0.82, 0.06, OFF_WHITE, PURE_WHITE, 0.05);
    b.addTorusXZ(0, 0.44, 0, 0.30, 0.035, 10, 6, ACCENT_SKY, 0.45);
    compile("warpFrame");

    b.addBevelledBox(0, 0.32, 0, 0.84, 0.60, 0.84, 0.05, OFF_WHITE, PURE_WHITE, 0.06);
    b.addOctahedron(0, 0.74, 0, 0.18, 0.22, 0.18, ACCENT_CORAL, 0.85);
    compile("hazardField");

    addCleanDiscBase(0.38, 0.05, ACCENT_CORAL, 0.40);
    b.addBevelledBox(0, 0.22, -0.02, 0.34, 0.22, 0.30, 0.04, PURE_WHITE, OFF_WHITE, 0.15);
    b.addBox(0, 0.12, 0.12, 0.20, 0.10, 0.12, OFF_WHITE, 0.10);
    b.addBox(-0.08, 0.24, 0.08, 0.07, 0.07, 0.07, ACCENT_CORAL, 0.85);
    b.addBox( 0.08, 0.24, 0.08, 0.07, 0.07, 0.07, ACCENT_CORAL, 0.85);
    compile("skullHazard");

    addCleanDiscBase(0.44, 0.06, ACCENT_SKY, 0.50);
    b.addBox(-0.34, 0.42, 0, 0.12, 0.78, 0.18, PURE_WHITE, 0.15);
    b.addBox( 0.34, 0.42, 0, 0.12, 0.78, 0.18, PURE_WHITE, 0.15);
    b.addBox(0, 0.82, 0, 0.82, 0.12, 0.22, PURE_WHITE, 0.20);
    b.addTorusXZ(0, 0.44, 0, 0.30, 0.04, sHaz === 7 ? 4 : 14, 6, ACCENT_SKY, 0.75);
    compile("exitPortal");

    // =========================================================================
    // 13. CRUMBLY DIGGABLE REGOLITH ("crumblyDirt") — 20 Source Variations
    // =========================================================================
    const sDirt = getStyle("crumblyDirt");
    if (sDirt === 6 || sDirt === 17) {
      // #06 Poly Pizza / #17 Bauhaus Octahedron Crystal Cluster
      b.addOctahedron(0, 0.22, 0, 0.38, 0.26, 0.38, ACCENT_SAND, 0.03);
      b.addOctahedron(-0.18, 0.32, -0.14, 0.22, 0.24, 0.22, LIGHT_GREY, 0.04);
      b.addOctahedron( 0.18, 0.30,  0.14, 0.22, 0.24, 0.22, OFF_WHITE, 0.04);
    } else if (sDirt === 16) {
      // #16 LDraw / LEGO Loose 1x1 Stud Bricks
      b.addBox(0, 0.14, 0, 0.78, 0.24, 0.78, ACCENT_SAND, 0.03, OFF_WHITE);
      b.addCylinderY(-0.18, 0.26, 0.34, -0.18, 0.12, 0.12, 10, OFF_WHITE, 0.04);
      b.addCylinderY( 0.18, 0.26, 0.34,  0.18, 0.12, 0.12, 10, LIGHT_GREY, 0.04);
    } else {
      b.addBevelledBox(0, 0.14, 0, 0.78, 0.26, 0.78, 0.05, ACCENT_SAND, OFF_WHITE, 0.03);
      b.addBevelledBox(-0.16, 0.30, -0.12, 0.34, 0.22, 0.34, 0.04, LIGHT_GREY, PURE_WHITE, 0.04);
      b.addBevelledBox( 0.16, 0.32,  0.14, 0.32, 0.24, 0.32, 0.04, ACCENT_SAND, OFF_WHITE, 0.04);
    }
    compile("crumblyDirt");

    b.addBevelledBox(0, 0.28, 0, 0.68, 0.52, 0.68, 0.06, LIGHT_GREY, OFF_WHITE, 0.02);
    compile("rockBlock");

    // =========================================================================
    // 16. ARTICULATED 3D GREY/WHITE PLAYER ROBOT ("player") — 20 Source Variations
    // =========================================================================
    const sPlayer = getStyle("player");
    const ROBOT_GREY_DARK  = [0.34, 0.37, 0.42];
    const ROBOT_GREY_MID   = [0.64, 0.68, 0.73];
    const ROBOT_GREY_LIGHT = [0.88, 0.90, 0.94];
    const ROBOT_FACE_DARK  = [0.14, 0.16, 0.20];
    const ROBOT_EYE_GLOW   = [0.92, 0.98, 1.00];

    // 16A. Player Robot Torso
    b.addBevelledBox(0, 0, 0, 0.42, 0.40, 0.26, 0.04, ROBOT_GREY_MID, ROBOT_GREY_LIGHT, 0.12);
    b.addBox(0, 0.04, 0.14, 0.30, 0.20, 0.03, PURE_WHITE, 0.18);
    b.addBox(0, 0.02, -0.17, 0.30, 0.30, 0.12, ROBOT_GREY_DARK, 0.08);
    b.addCylinderY(0, -0.24, -0.15, 0, 0.13, 0.15, 8, ROBOT_GREY_DARK, 0.10);
    compile("playerTorso");

    // 16B. Player Robot Head with 3D Robot Face (Styled per Source!)
    b.addCylinderY(0, -0.21, -0.12, 0, 0.10, 0.10, 8, ROBOT_GREY_DARK, 0.10);
    if (sPlayer === 2 || sPlayer === 5 || sPlayer === 15) {
      // #02 KayKit / #05 Three.js RobotExpressive Wide TV-Monitor Head with Twin V-Antennae
      b.addBevelledBox(0, 0.03, 0, 0.48, 0.36, 0.34, 0.05, PURE_WHITE, PURE_WHITE, 0.16);
      b.addCylinderY(-0.10, 0.21, 0.36, -0.02, 0.018, 0.012, 6, ROBOT_GREY_DARK, 0.15);
      b.addCylinderY( 0.10, 0.21, 0.36, -0.02, 0.018, 0.012, 6, ROBOT_GREY_DARK, 0.15);
      b.addOctahedron(-0.10, 0.38, -0.02, 0.038, 0.038, 0.038, ACCENT_SKY, 0.80);
      b.addOctahedron( 0.10, 0.38, -0.02, 0.038, 0.038, 0.038, ACCENT_SKY, 0.80);
    } else if (sPlayer === 10) {
      // #10 NASA Rover Twin-Lens Optical Mast Head
      b.addBevelledBox(0, 0.02, 0, 0.44, 0.32, 0.34, 0.04, PURE_WHITE, PURE_WHITE, 0.16);
      b.addCylinderY(0.12, 0.18, 0.34, 0, 0.03, 0.03, 8, ROBOT_GREY_MID, 0.15);
    } else if (sPlayer === 16) {
      // #16 LDraw / LEGO Minifig-Bot Cylindrical Stud Head
      b.addCylinderY(0, -0.15, 0.20, 0, 0.23, 0.23, 14, ROBOT_GREY_LIGHT, 0.15);
      b.addCylinderY(0, 0.20, 0.28, 0, 0.12, 0.12, 12, PURE_WHITE, 0.20);
    } else {
      // Standard Sculpted Grey-White Robot Head with Antenna & Ear Bolts
      b.addBevelledBox(0, 0.02, 0, 0.42, 0.38, 0.36, 0.05, ROBOT_GREY_MID, PURE_WHITE, 0.15);
      b.addCylinderY(0, 0.21, 0.34, -0.02, 0.022, 0.015, 6, ROBOT_GREY_LIGHT, 0.20);
      b.addOctahedron(0, 0.37, -0.02, 0.042, 0.042, 0.042, PURE_WHITE, 0.70);
      b.addBox(-0.23, 0.02, 0, 0.05, 0.12, 0.12, ROBOT_GREY_DARK, 0.12);
      b.addBox( 0.23, 0.02, 0, 0.05, 0.12, 0.12, ROBOT_GREY_DARK, 0.12);
    }
    // Expressive 3D Robot Face on +Z (Dark Screen, 2 Glowing Eyes + Pupils + Brow Ridges + Nose + Mouth Grille)
    b.addBox(0, 0.02, 0.175, 0.34, 0.28, 0.03, ROBOT_FACE_DARK, 0.05);
    b.addBox(-0.095, 0.075, 0.195, 0.10, 0.09, 0.03, ROBOT_EYE_GLOW, 0.90);
    b.addBox( 0.095, 0.075, 0.195, 0.10, 0.09, 0.03, ROBOT_EYE_GLOW, 0.90);
    b.addBox(-0.090, 0.078, 0.212, 0.038, 0.042, 0.015, ROBOT_FACE_DARK, 0.02);
    b.addBox( 0.090, 0.078, 0.212, 0.038, 0.042, 0.015, ROBOT_FACE_DARK, 0.02);
    b.addBox(-0.095, 0.140, 0.200, 0.12, 0.03, 0.04, PURE_WHITE, 0.30);
    b.addBox( 0.095, 0.140, 0.200, 0.12, 0.03, 0.04, PURE_WHITE, 0.30);
    b.addBox(0, 0.015, 0.200, 0.04, 0.07, 0.04, PURE_WHITE, 0.25);
    b.addBox(0, -0.075, 0.195, 0.20, 0.046, 0.025, ROBOT_EYE_GLOW, 0.85);
    b.addBox(-0.05, -0.075, 0.208, 0.016, 0.05, 0.015, ROBOT_FACE_DARK, 0.05);
    b.addBox( 0.00, -0.075, 0.208, 0.016, 0.05, 0.015, ROBOT_FACE_DARK, 0.05);
    b.addBox( 0.05, -0.075, 0.208, 0.016, 0.05, 0.015, ROBOT_FACE_DARK, 0.05);
    compile("playerHead");

    // 16C. Player Robot Limb
    b.addBox(0, -0.02, 0, 0.15, 0.07, 0.15, ROBOT_GREY_DARK, 0.12);
    b.addBevelledBox(0, -0.15, 0, 0.13, 0.25, 0.13, 0.02, ROBOT_GREY_MID, ROBOT_GREY_LIGHT, 0.15);
    b.addBox(0, -0.28, 0.02, 0.16, 0.09, 0.18, ROBOT_GREY_DARK, 0.15);
    compile("playerLimb");

    // =========================================================================
    // 17. COMPACT 3D ALIEN HUNTERS ("alienNormal" = Grey, "alienFast" = Dark Blue)
    // =========================================================================
    const sAlienN = getStyle("alienNormal");
    const sAlienF = getStyle("alienFast");
    const ALIEN_GREY_DARK  = [0.34, 0.37, 0.42];
    const ALIEN_GREY_MID   = [0.54, 0.58, 0.63];
    const ALIEN_GREY_LIGHT = [0.78, 0.81, 0.86];
    const ALIEN_GREY_EYE   = [0.96, 0.98, 1.00];

    const ALIEN_BLUE_DEEP  = [0.12, 0.22, 0.44];
    const ALIEN_BLUE_MID   = [0.20, 0.36, 0.64];
    const ALIEN_BLUE_HI    = [0.34, 0.52, 0.82];
    const ALIEN_BLUE_EYE   = [0.75, 0.90, 1.00];

    // 17a. Normal Alien Body ("Grau-in-Grau")
    if (sAlienN === 6 || sAlienN === 13 || sAlienN === 17) {
      b.addOctahedron(0, 0.08, 0.02, 0.18, 0.14, 0.22, ALIEN_GREY_DARK, 0.08);
    } else {
      b.addBevelledBox(0, 0.06, 0.02, 0.24, 0.16, 0.28, 0.035, ALIEN_GREY_DARK, ALIEN_GREY_MID, 0.08);
    }
    b.addOctahedron(0, 0.12, -0.14, 0.16, 0.14, 0.18, ALIEN_GREY_LIGHT, 0.12);
    b.addBox(-0.06, 0.08, 0.17, 0.05, 0.04, 0.03, ALIEN_GREY_EYE, 0.70);
    b.addBox( 0.06, 0.08, 0.17, 0.05, 0.04, 0.03, ALIEN_GREY_EYE, 0.70);
    compile("droidCore");

    // 17b. Articulated Spider Leg
    b.addBox(0.10, 0.09, 0, 0.16, 0.038, 0.038, [0.58, 0.62, 0.67], 0.08);
    b.addCylinderY(0.22, -0.16, 0.11, 0, 0.014, 0.028, 5, [0.44, 0.47, 0.52], 0.08);
    compile("alienSpiderLeg");

    // 17c. Mandible
    b.addBox(0, 0.0, 0.07, 0.038, 0.035, 0.12, ALIEN_GREY_LIGHT, 0.15);
    compile("alienMandible");

    // 17d. Fast Alien Body ("Dunkelblau")
    if (sAlienF === 6 || sAlienF === 13 || sAlienF === 17) {
      b.addOctahedron(0, 0.10, 0.0, 0.19, 0.16, 0.24, ALIEN_BLUE_DEEP, 0.12);
    } else {
      b.addBevelledBox(0, 0.09, 0.0, 0.25, 0.20, 0.30, 0.04, ALIEN_BLUE_DEEP, ALIEN_BLUE_MID, 0.12);
    }
    b.addOctahedron(0, 0.18, -0.14, 0.14, 0.12, 0.22, ALIEN_BLUE_HI, 0.18);
    b.addBox(-0.06, 0.14, 0.16, 0.055, 0.04, 0.035, ALIEN_BLUE_EYE, 0.80);
    b.addBox( 0.06, 0.14, 0.16, 0.055, 0.04, 0.035, ALIEN_BLUE_EYE, 0.80);
    compile("fastDroidBody");

    // 17e. Fast Alien Blade Arm
    b.addBox(0, 0.08, 0.10, 0.04, 0.045, 0.18, ALIEN_BLUE_MID, 0.15);
    b.addOctahedron(0, 0.03, 0.20, 0.03, 0.12, 0.09, ALIEN_BLUE_HI, 0.40);
    compile("alienScytheClaw");

    // 17f. Fast Alien Tail Fin
    b.addCylinderY(0, 0.06, 0.28, -0.18, 0.032, 0.014, 6, ALIEN_BLUE_MID, 0.15);
    b.addOctahedron(0, 0.30, -0.16, 0.035, 0.045, 0.08, ALIEN_BLUE_EYE, 0.55);
    compile("alienTailStinger");

    // 17g. Subtle Base Ring
    b.addTorusXZ(0, 0.02, 0, 0.24, 0.016, 12, 6, ALIEN_GREY_LIGHT, 0.20);
    compile("droidRing");

    // 18. 3D Particle Crystal Shard, Volumetric Fireball, Armor Shrapnel & Shockwave Ring
    b.addOctahedron(0, 0, 0, 0.12, 0.12, 0.12, [1.0, 1.0, 1.0], 0.95);
    compile("particleShard");

    b.addTorusXZ(0, 0, 0, 0.5, 0.04, 16, 6, [1.0, 1.0, 1.0], 1.0);
    compile("shockwaveRing");

    // 19. Volumetric 3D Explosion Fireball
    b.addOctahedron(0, 0, 0, 0.42, 0.42, 0.42, [1.0, 0.92, 0.55], 0.95);
    b.addBox(0, 0, 0, 0.54, 0.30, 0.30, [1.0, 0.55, 0.12], 0.9);
    b.addBox(0, 0, 0, 0.30, 0.54, 0.30, [1.0, 0.55, 0.12], 0.9);
    b.addBox(0, 0, 0, 0.30, 0.30, 0.54, [1.0, 0.55, 0.12], 0.9);
    b.addTorusXZ(0, 0, 0, 0.46, 0.07, 12, 6, ACCENT_CORAL, 0.95);
    compile("explosionFireball");

    // 20. Clean Light-Grey/White 3D Shrapnel Plate
    b.addBevelledBox(0, 0, 0, 0.26, 0.08, 0.22, 0.02, LIGHT_GREY, OFF_WHITE, 0.35);
    b.addOctahedron(0.06, 0.04, 0, 0.10, 0.07, 0.09, ACCENT_CORAL, 0.65);
    compile("debrisArmorChunk");

    // 21. Exploded Alien Carapace Fragment
    b.addBevelledBox(0, 0, 0, 0.20, 0.10, 0.22, 0.025, [0.52, 0.55, 0.60], [0.74, 0.78, 0.84], 0.25);
    b.addOctahedron(0, 0.05, 0, 0.11, 0.11, 0.11, [0.85, 0.88, 0.94], 0.40);
    compile("alienBioChunk");

    return meshes;
  }
}


  // =========================================================================
  // Module: graphics/SmoothAnimationTracker.js
  // =========================================================================
/**
 * @fileoverview Butter-Smooth 60fps Sub-Frame Animation, Entity Interpolation,
 * 3D Particle Physics, and Gameplay Event Detector for Zone X GFX Redesign.
 */
class SmoothAnimationTracker {
  /**
   * @param {import("../audio/FmSynthesizerEngine.js").FmSynthesizerEngine} fmSynth
   */
  constructor(fmSynth) {
    this.fmSynth = fmSynth;
    this.time = 0;

    // Smoothly interpolated player state in 3D tile space (X: 0..61, Z: 0..31)
    this.player = {
      x: 30,
      z: 15,
      targetX: 30,
      targetZ: 15,
      facingAngle: 0, // radians (0 = +Z South, PI = -Z North, PI/2 = +X East, -PI/2 = -X West)
      targetAngle: 0,
      walkCycle: 0,
      strideAmplitude: 0,
      bobY: 0,
      hurtFlash: 0,
      teleportFlash: 0,
      plutoniumGlow: 0,
      isExploding: false,
      explosionTimer: 0,
      explosionX: 30,
      explosionZ: 15,
      colliderX: 30,
      colliderZ: 15,
      chainPulse1: false,
      chainPulse2: false,
    };

    // Smoothly interpolated 3D camera target + explosion camera shake
    this.camera = {
      x: 30,
      z: 15,
      pitchDeg: 54, // Bird's-eye angle (90 = pure top-down, 45 = isometric tilt)
      distance: 14.5,
      fovDeg: 44,
      preset: "birdseye_tactical",
      shakeIntensity: 0,
      shakeX: 0,
      shakeY: 0,
      shakeZ: 0,
    };

    /**
     * Smoothly interpolated Alien Droid states keyed by slot index (0..119).
     */
    this.droids = Array.from({ length: 120 }, () => ({
      active: false,
      type: 0,
      x: 0,
      z: 0,
      targetX: 0,
      targetZ: 0,
      facingAngle: 0,
      ringSpin: 0,
      bankAngle: 0,
      explodedTimer: 0,
    }));

    /**
     * Smoothly interpolated laser beam intensity (0..1) per tile index.
     * @type {Float32Array}
     */
    this.laserIntensity = new Float32Array(GridConfig.TOTAL_TILES);

    /**
     * Snapshot of previous frame's effective tile states for diff/event detection.
     * @type {Uint8Array}
     */
    this.prevTileOccupied = new Uint8Array(GridConfig.TOTAL_TILES);
    /** @type {Uint8Array} */
    this.prevLogicalTiles = new Uint8Array(GridConfig.TOTAL_TILES);

    this.initializedZone = -1;
    this.prevLives = -1;
    this.prevDeathFlag = 0;
    this.prevPlutonium = -1;
    this.prevContainers = -1;
    this.prevHasKey = 0;
    this.prevHasMask = 0;
    this.prevHasSpade = 0;
    this.prevMatCount = 0;

    /**
     * Active 3D Mesh Particles (crystalline shards, plasma sparks, radiation embers).
     */
    this.particles = [];

    /**
     * Active 3D Expanding Shockwave Torus Rings.
     */
    this.shockwaves = [];

    /**
     * Active 3D Tumbling Debris Chunks (Astronaut helmet/torso/limbs, Alien legs/claws/tail/thorax, Door gates, Hull shrapnel).
     * @type {Array<{
     *   meshName: string,
     *   x: number, y: number, z: number,
     *   vx: number, vy: number, vz: number,
     *   rx: number, ry: number, rz: number,
     *   vrx: number, vry: number, vrz: number,
     *   scale: number, color: number[],
     *   life: number, maxLife: number, gravity: number
     * }>}
     */
    this.debrisChunks = [];

    /**
     * Active 3D Volumetric Plasma Fireballs.
     * @type {Array<{
     *   x: number, y: number, z: number,
     *   vy: number,
     *   rx: number, ry: number, rz: number,
     *   vrx: number, vry: number, vrz: number,
     *   scale: number, maxScale: number,
     *   color: number[], life: number, maxLife: number
     * }>}
     */
    this.fireballs = [];

    /**
     * Tiles temporarily shattered by a player collision explosion.
     * @type {Array<{ tx: number, tz: number, timer: number }>}
     */
    this.explodedTiles = [];
  }

  /**
   * Selects a 3D camera perspective preset.
   * @param {"birdseye_tactical"|"action_close"|"isometric_wide"|"topdown_ortho"} preset
   */
  setCameraPreset(preset) {
    this.camera.preset = preset;
    if (preset === "birdseye_tactical") {
      this.camera.pitchDeg = 55;
      this.camera.distance = 14.5;
      this.camera.fovDeg = 44;
    } else if (preset === "action_close") {
      this.camera.pitchDeg = 44;
      this.camera.distance = 10.2;
      this.camera.fovDeg = 48;
    } else if (preset === "isometric_wide") {
      this.camera.pitchDeg = 50;
      this.camera.distance = 20.5;
      this.camera.fovDeg = 40;
    } else if (preset === "topdown_ortho") {
      this.camera.pitchDeg = 82;
      this.camera.distance = 16.5;
      this.camera.fovDeg = 42;
    }
  }

  /**
   * Adjusts camera zoom distance.
   * @param {number} delta
   */
  adjustZoom(delta) {
    this.camera.distance = Math.max(7.5, Math.min(28.0, this.camera.distance + delta));
  }

  /**
   * Adjusts camera tilt pitch angle in degrees.
   * @param {number} deltaDeg
   */
  adjustPitch(deltaDeg) {
    this.camera.pitchDeg = Math.max(32, Math.min(86, this.camera.pitchDeg + deltaDeg));
  }

  /**
   * Spawns a 3D particle burst at tile coordinates (tx, ty).
   */
  spawnParticleBurst(tx, tz, count, color, speed = 3.2, yBase = 0.35, gravity = 7.5, scale = 1.0) {
    for (let i = 0; i < count; i++) {
      if (this.particles.length > 360) this.particles.shift();
      const angle = Math.random() * Math.PI * 2;
      const elev = (Math.random() * 0.7 + 0.15) * Math.PI * 0.5;
      const spd = speed * (0.45 + Math.random() * 0.75);
      this.particles.push({
        x: tx + (Math.random() - 0.5) * 0.35,
        y: yBase + Math.random() * 0.2,
        z: tz + (Math.random() - 0.5) * 0.35,
        vx: Math.cos(angle) * Math.cos(elev) * spd,
        vy: Math.sin(elev) * spd + 1.2,
        vz: Math.sin(angle) * Math.cos(elev) * spd,
        scale: scale * (0.65 + Math.random() * 0.7),
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 12,
        color,
        life: 0,
        maxLife: 0.38 + Math.random() * 0.35,
        gravity,
      });
    }
  }

  /**
   * Spawns an expanding 3D shockwave ring at (tx, tz).
   */
  spawnShockwave(tx, tz, color, maxRadius = 2.4, duration = 0.48, y = 0.18) {
    if (this.shockwaves.length > 36) this.shockwaves.shift();
    this.shockwaves.push({
      x: tx,
      y,
      z: tz,
      radius: 0.2,
      maxRadius,
      color,
      life: 0,
      maxLife: duration,
    });
  }

  /**
   * Spawns a 3D tumbling debris chunk (body part, helmet, spider leg, claw, door gate, or armor shrapnel)
   * with full 3-axis angular velocity and floor-bouncing physics.
   */
  spawnDebrisChunk(
    meshName,
    x,
    y,
    z,
    vx,
    vy,
    vz,
    scale = 1.0,
    color = [1, 1, 1],
    maxLife = 1.75,
    gravity = 11.5
  ) {
    if (this.debrisChunks.length > 160) this.debrisChunks.shift();
    this.debrisChunks.push({
      meshName,
      x,
      y,
      z,
      vx,
      vy,
      vz,
      rx: (Math.random() - 0.5) * 1.2,
      ry: Math.random() * Math.PI * 2,
      rz: (Math.random() - 0.5) * 1.2,
      vrx: (Math.random() - 0.5) * 18.0,
      vry: (Math.random() - 0.5) * 18.0,
      vrz: (Math.random() - 0.5) * 18.0,
      scale,
      color,
      life: 0,
      maxLife,
      gravity,
    });
  }

  /**
   * Spawns an expanding 3D volumetric plasma fireball sphere (`explosionFireball`).
   */
  spawnFireball(x, y, z, maxScale = 2.2, duration = 0.65, color = [1.0, 0.72, 0.2], vy = 1.1) {
    if (this.fireballs.length > 48) this.fireballs.shift();
    this.fireballs.push({
      x,
      y,
      z,
      vy,
      rx: Math.random() * Math.PI * 2,
      ry: Math.random() * Math.PI * 2,
      rz: Math.random() * Math.PI * 2,
      vrx: (Math.random() - 0.5) * 9.0,
      vry: (Math.random() - 0.5) * 9.0,
      vrz: (Math.random() - 0.5) * 9.0,
      scale: 0.25,
      maxScale,
      color,
      life: 0,
      maxLife: duration,
    });
  }

  /**
   * Returns true if a tile at (tx, tz) is currently shattered by a collision explosion.
   */
  isTileExploded(tx, tz) {
    for (let i = 0; i < this.explodedTiles.length; i++) {
      const et = this.explodedTiles[i];
      if (et.tx === tx && et.tz === tz && et.timer > 0) return true;
    }
    return false;
  }

  /**
   * Triggers a spectacular 3D disintegration & explosion of BOTH the Player (3D Astronaut)
   * AND whatever the Player collided with (Alien Hunter, Laser Door, Skull/Forcefield Hazard, or Reactor Wall).
   */
  triggerSpectacularCollisionExplosion(ram) {
    const px = this.player.x;
    const pz = this.player.z;

    this.player.isExploding = true;
    this.player.explosionTimer = 1.85;
    this.player.explosionX = px;
    this.player.explosionZ = pz;
    this.player.colliderX = px;
    this.player.colliderZ = pz;
    this.player.chainPulse1 = false;
    this.player.chainPulse2 = false;
    this.player.hurtFlash = 1.0;
    this.camera.shakeIntensity = 0.78;

    // =========================================================================
    // 1. SPECTACULAR 3D PLAYER ROBOT DISINTEGRATION
    // =========================================================================
    // Blast the Grey Robot's Head (with 3D Robot Face) high into the air, spinning wildly in 3D
    this.spawnDebrisChunk(
      "playerHead",
      px,
      0.85,
      pz,
      (Math.random() - 0.5) * 3.8,
      6.6,
      (Math.random() - 0.5) * 3.8,
      1.18,
      [1.0, 1.0, 1.0],
      1.85
    );
    // Blast the Grey Robot's Torso & Backpack outward
    this.spawnDebrisChunk(
      "playerTorso",
      px,
      0.48,
      pz,
      (Math.random() - 0.5) * 3.2,
      5.2,
      (Math.random() - 0.5) * 3.2,
      1.12,
      [1.0, 1.0, 1.0],
      1.85
    );
    // Blast all 4 Grey Robot Limbs (2 Arms + 2 Legs) in 4 radial directions
    for (let k = 0; k < 4; k++) {
      const a = (k * Math.PI) / 2 + (Math.random() - 0.5) * 0.45;
      const spd = 3.2 + Math.random() * 2.4;
      this.spawnDebrisChunk(
        "playerLimb",
        px + Math.cos(a) * 0.18,
        0.42,
        pz + Math.sin(a) * 0.18,
        Math.cos(a) * spd,
        4.4 + Math.random() * 2.0,
        Math.sin(a) * spd,
        1.1,
        [1.0, 1.0, 1.0],
        1.8
      );
    }
    // Spawn 14 jagged 3D suit/hull shrapnel plates from the player
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 + Math.random() * 0.3;
      const spd = 2.8 + Math.random() * 4.2;
      this.spawnDebrisChunk(
        "debrisArmorChunk",
        px,
        0.38 + Math.random() * 0.3,
        pz,
        Math.cos(a) * spd,
        3.5 + Math.random() * 4.2,
        Math.sin(a) * spd,
        0.85 + Math.random() * 0.55,
        i % 2 === 0 ? [1.0, 0.78, 0.35] : [0.35, 0.92, 1.0],
        1.55
      );
    }

    // Multi-layered Volumetric 3D Fireballs + Concentric Shockwaves + 75 Sparks at Player
    this.spawnFireball(px, 0.45, pz, 2.55, 0.72, [1.0, 0.88, 0.35], 1.1);
    this.spawnFireball(px + 0.18, 0.62, pz - 0.14, 1.95, 0.62, [1.0, 0.42, 0.12], 1.6);
    this.spawnFireball(px - 0.18, 0.35, pz + 0.16, 1.85, 0.58, [0.35, 0.95, 1.0], 0.9);
    this.spawnShockwave(px, pz, [1.0, 0.85, 0.25], 4.4, 0.72, 0.16);
    this.spawnShockwave(px, pz, [1.0, 0.22, 0.18], 3.4, 0.56, 0.42);
    this.spawnShockwave(px, pz, [0.25, 0.95, 1.0], 2.6, 0.45, 0.68);
    this.spawnParticleBurst(px, pz, 48, [1.0, 0.62, 0.15], 6.4, 0.45, 8.5, 1.35);
    this.spawnParticleBurst(px, pz, 32, [0.3, 0.95, 1.0], 5.6, 0.52, 7.5, 1.15);

    // =========================================================================
    // 2. DETECT & SPECTACULARLY EXPLODE WHAT THE PLAYER COLLIDED WITH!
    // =========================================================================
    let collidedWithSomething = false;

    // 2A. Check if the player collided with any active Alien Hunter (within 2.6 tiles)
    for (let i = 0; i < this.droids.length; i++) {
      const d = this.droids[i];
      if (!d.active) continue;
      const dist = Math.hypot(d.x - px, d.z - pz);
      if (dist <= 2.6) {
        collidedWithSomething = true;
        d.explodedTimer = 1.95;
        const ax = d.x;
        const az = d.z;
        this.player.colliderX = ax;
        this.player.colliderZ = az;
        const isFast = d.type !== 0;

        // Explode Alien Central Thorax / Horned Skull into the air
        this.spawnDebrisChunk(
          isFast ? "fastDroidBody" : "droidCore",
          ax,
          0.42,
          az,
          (ax - px) * 2.2 + (Math.random() - 0.5) * 2.5,
          5.8,
          (az - pz) * 2.2 + (Math.random() - 0.5) * 2.5,
          1.15,
          [1.0, 1.0, 1.0],
          1.85
        );

        // Blast all 6 Articulated Spider Legs outward in 6 directions, spinning in 3D!
        const alienTint = isFast ? [0.24, 0.44, 0.86] : [0.88, 0.90, 0.94];
        for (let leg = 0; leg < 6; leg++) {
          const la = (leg * Math.PI) / 3 + (Math.random() - 0.5) * 0.3;
          const lSpd = 3.5 + Math.random() * 3.0;
          this.spawnDebrisChunk(
            "alienSpiderLeg",
            ax + Math.cos(la) * 0.2,
            0.35,
            az + Math.sin(la) * 0.2,
            Math.cos(la) * lSpd,
            4.2 + Math.random() * 2.8,
            Math.sin(la) * lSpd,
            1.0,
            alienTint,
            1.8
          );
        }

        // Blast Mandibles or Scythe Claws + Scorpion Stinger Tail outward
        if (!isFast) {
          for (let m = 0; m < 2; m++) {
            const ma = (m === 0 ? -0.7 : 0.7) + d.facingAngle;
            this.spawnDebrisChunk(
              "alienMandible",
              ax,
              0.38,
              az,
              Math.sin(ma) * 4.2,
              4.8,
              Math.cos(ma) * 4.2,
              1.05,
              [1, 1, 1],
              1.7
            );
          }
        } else {
          for (let c = 0; c < 2; c++) {
            const ca = (c === 0 ? -0.8 : 0.8) + d.facingAngle;
            this.spawnDebrisChunk(
              "alienScytheClaw",
              ax,
              0.42,
              az,
              Math.sin(ca) * 4.6,
              5.2,
              Math.cos(ca) * 4.6,
              1.05,
              [1, 1, 1],
              1.75
            );
          }
          this.spawnDebrisChunk(
            "alienTailStinger",
            ax,
            0.52,
            az,
            (Math.random() - 0.5) * 4.0,
            6.2,
            (Math.random() - 0.5) * 4.0,
            1.05,
            [1, 1, 1],
            1.8
          );
        }

        // 14 Chitin Fragments + Volumetric Fireballs + Shockwaves at Alien
        for (let k = 0; k < 14; k++) {
          const ba = (k / 14) * Math.PI * 2;
          const bSpd = 2.6 + Math.random() * 4.0;
          this.spawnDebrisChunk(
            "alienBioChunk",
            ax,
            0.35,
            az,
            Math.cos(ba) * bSpd,
            3.4 + Math.random() * 3.8,
            Math.sin(ba) * bSpd,
            0.85 + Math.random() * 0.45,
            alienTint,
            1.6
          );
        }
        this.spawnFireball(ax, 0.45, az, 2.35, 0.70, isFast ? [0.22, 0.52, 1.0] : [0.78, 0.82, 0.90], 1.2);
        this.spawnFireball(ax, 0.6, az, 2.0, 0.62, [1.0, 0.55, 0.18], 1.6);
        this.spawnShockwave(ax, az, alienTint, 4.0, 0.65, 0.2);
        this.spawnShockwave(ax, az, [1.0, 0.65, 0.25], 3.2, 0.52, 0.45);
        this.spawnParticleBurst(ax, az, 45, alienTint, 6.0, 0.42, 8.5, 1.25);
        this.spawnParticleBurst(ax, az, 35, [1.0, 0.72, 0.25], 5.6, 0.45, 8.0, 1.15);
      }
    }

    // 2B. Check if the player collided with a Laser Door, Skull Hazard, Forcefield, or Obstacle Tile
    const baseTx = Math.round(px);
    const baseTz = Math.round(pz);
    let bestTileDist = 999;
    let hitTx = -1;
    let hitTz = -1;
    let hitTileType = 0;

    for (let dz = -1; dz <= 1; dz++) {
      for (let dx = -1; dx <= 1; dx++) {
        const tx = baseTx + dx;
        const tz = baseTz + dz;
        if (tx < 0 || tx >= GridConfig.WIDTH || tz < 0 || tz >= GridConfig.HEIGHT) continue;
        const t = ram[0x0b00 + tz * GridConfig.WIDTH + tx] & 0x1f;
        const isLaserDoor =
          t === TileType.LASER_DOOR_1A ||
          t === TileType.LASER_DOOR_1B ||
          t === TileType.LASER_DOOR_2A ||
          t === TileType.LASER_DOOR_2B;
        const isHazard = t === TileType.FORCEFIELD || t === TileType.SKULL_HAZARD;
        if (isLaserDoor || isHazard) {
          const d = Math.hypot(tx - px, tz - pz);
          if (d < bestTileDist) {
            bestTileDist = d;
            hitTx = tx;
            hitTz = tz;
            hitTileType = t;
          }
        }
      }
    }

    // Fallback: if neither an Alien nor a Laser/Hazard tile was within range (e.g. radiation overload or wall),
    // explode the tile directly in front of the player so the environment visibly blasts apart too!
    if (!collidedWithSomething && hitTx === -1) {
      hitTx = Math.max(0, Math.min(GridConfig.WIDTH - 1, Math.round(px + Math.sin(this.player.facingAngle) * 0.85)));
      hitTz = Math.max(0, Math.min(GridConfig.HEIGHT - 1, Math.round(pz + Math.cos(this.player.facingAngle) * 0.85)));
      hitTileType = ram[0x0b00 + hitTz * GridConfig.WIDTH + hitTx] & 0x1f;
    }

    if (hitTx !== -1) {
      this.player.colliderX = hitTx;
      this.player.colliderZ = hitTz;
      this.explodedTiles.push({ tx: hitTx, tz: hitTz, timer: 1.9 });

      const isLaser =
        hitTileType === TileType.LASER_DOOR_1A ||
        hitTileType === TileType.LASER_DOOR_1B ||
        hitTileType === TileType.LASER_DOOR_2A ||
        hitTileType === TileType.LASER_DOOR_2B;

      if (isLaser) {
        // Blast the North & South 3D Laser Blast Gate Leaves + Danger Beacons into the air!
        this.spawnDebrisChunk("laserBeams", hitTx, 0.45, hitTz - 0.25, -2.4, 5.6, -3.2, 0.95, [1, 1, 1], 1.8);
        this.spawnDebrisChunk("laserBeams", hitTx, 0.45, hitTz + 0.25, 2.4, 5.6, 3.2, 0.95, [1, 1, 1], 1.8);
        this.spawnDebrisChunk("laserDangerClosed", hitTx, 0.7, hitTz, (Math.random() - 0.5) * 3.5, 6.2, (Math.random() - 0.5) * 3.5, 1.0, [1, 1, 1], 1.75);
      } else if (hitTileType === TileType.SKULL_HAZARD) {
        this.spawnDebrisChunk("skullHazard", hitTx, 0.35, hitTz, (Math.random() - 0.5) * 3.5, 6.0, (Math.random() - 0.5) * 3.5, 1.15, [1, 1, 1], 1.8);
      } else if (hitTileType === TileType.FORCEFIELD) {
        this.spawnDebrisChunk("hazardField", hitTx, 0.45, hitTz, (Math.random() - 0.5) * 3.5, 5.8, (Math.random() - 0.5) * 3.5, 0.95, [1, 1, 1], 1.8);
      }

      // 16 Heavy 3D Door/Reactor Shrapnel Chunks + Volumetric Fireballs + Shockwaves at Colliding Tile
      for (let k = 0; k < 16; k++) {
        const ka = (k / 16) * Math.PI * 2;
        const kSpd = 2.8 + Math.random() * 4.4;
        this.spawnDebrisChunk(
          "debrisArmorChunk",
          hitTx,
          0.4,
          hitTz,
          Math.cos(ka) * kSpd,
          3.8 + Math.random() * 4.0,
          Math.sin(ka) * kSpd,
          0.95 + Math.random() * 0.55,
          [1.0, 0.45, 0.2],
          1.65
        );
      }
      this.spawnFireball(hitTx, 0.48, hitTz, 2.5, 0.72, [1.0, 0.35, 0.12], 1.25);
      this.spawnFireball(hitTx, 0.65, hitTz, 2.0, 0.62, [1.0, 0.85, 0.2], 1.65);
      this.spawnShockwave(hitTx, hitTz, [1.0, 0.25, 0.15], 4.2, 0.7, 0.2);
      this.spawnShockwave(hitTx, hitTz, [1.0, 0.85, 0.2], 3.2, 0.54, 0.48);
      this.spawnParticleBurst(hitTx, hitTz, 50, [1.0, 0.35, 0.15], 6.4, 0.45, 8.5, 1.35);
    }
  }

  /**
   * Determines whether a tile at (tx, ty) still has visible graphics in playfield RAM
   * (`0x1C00`). When an item is collected or dirt is dug, the 6502 engine clears the
   * 2x2 character block in `0x1C00` to zeros.
   */
  isTileVisuallyPresent(ram, tx, ty) {
    const charCol = (tx + 1) * 2;
    const r0 = 0x1c00 + ty * 2 * GridConfig.PLAYFIELD_ROW_STRIDE + charCol;
    const r1 = r0 + GridConfig.PLAYFIELD_ROW_STRIDE;
    return (ram[r0] | ram[r0 + 1] | ram[r1] | ram[r1 + 1]) !== 0;
  }

  /**
   * Computes the exact continuous sub-pixel player and camera coordinates in 3D tile space
   * directly from the Atari ANTIC Display List LMS0 ($3C94/$3C95), fine scroll registers
   * HSCROL ($D404) & VSCROL ($D405), and logical Player position $055D & PMGY ($055E).
   */
  readExactHardwarePlayerAndCamera(ram) {
    const lms0 =
      ram[SystemAddressMap.IN_GAME_LMS0_LO] |
      (ram[SystemAddressMap.IN_GAME_LMS0_HI] << 8);
    if (lms0 >= 0x1c00 && lms0 < 0x3c00) {
      const lmsCharX = (lms0 - 0x1c00) & 0x7f;
      const lmsCharY = (lms0 - 0x1c00) >> 7;
      const hscrol = ram[SystemAddressMap.HSCROL] & 0x0f;
      const vscrol = ram[SystemAddressMap.VSCROL] & 0x07;
      // Prefer $055D over $D000 so the 2D PMG death-explosion registers ($04C5->$D000) never shift playerX!
      const hpos = ram[0x055d] || ram[0xd000] || 120;
      const pmgY = ram[0x055e] || 112;

      const vpLeftPx = lmsCharX * 8 + (16 - hscrol) * 2 - 16;
      const vpTopPx = lmsCharY * 8 + vscrol;

      const playerX = Math.max(0, Math.min(61, (vpLeftPx + (hpos - 48) * 2) / 16.0));
      const playerZ = Math.max(0, Math.min(31, (vpTopPx + (pmgY - 32)) / 16.0));
      const camX = Math.max(0, Math.min(61, (vpLeftPx + 144) / 16.0));
      const camZ = Math.max(0, Math.min(31, (vpTopPx + 80) / 16.0));

      return { playerX, playerZ, camX, camZ };
    }

    const fallbackX = Math.max(0, Math.min(61, (ram[SystemAddressMap.PLAYER_CHAR_X] - 2) * 0.5));
    const fallbackZ = Math.max(0, Math.min(31, ram[SystemAddressMap.PLAYER_CHAR_Y] * 0.5));
    return { playerX: fallbackX, playerZ: fallbackZ, camX: fallbackX, camZ: fallbackZ };
  }

  /**
   * Resets tracking snapshot when a new Zone starts or respawns.
   */
  resetZoneSnapshot(ram) {
    const W = GridConfig.WIDTH;
    const H = GridConfig.HEIGHT;
    for (let ty = 0; ty < H; ty++) {
      for (let tx = 0; tx < W; tx++) {
        const idx = ty * W + tx;
        const t = ram[0x0b00 + idx] & 0x1f;
        this.prevLogicalTiles[idx] = t;
        const vis = this.isTileVisuallyPresent(ram, tx, ty) ? 1 : 0;
        this.prevTileOccupied[idx] = vis;
        this.laserIntensity[idx] = vis ? 1.0 : 0.0;
      }
    }

    const hw = this.readExactHardwarePlayerAndCamera(ram);
    this.player.x = hw.playerX;
    this.player.z = hw.playerZ;
    this.player.targetX = hw.playerX;
    this.player.targetZ = hw.playerZ;
    this.player.isExploding = false;
    this.player.explosionTimer = 0;
    this.camera.x = hw.camX;
    this.camera.z = hw.camZ;
    this.camera.shakeIntensity = 0;
    this.debrisChunks.length = 0;
    this.fireballs.length = 0;
    this.explodedTiles.length = 0;

    this.prevLives = ram[SystemAddressMap.LIVES_COUNT];
    this.prevDeathFlag = ram[0x059b] | ram[0x05ab];
    this.prevPlutonium = ram[SystemAddressMap.PLUTONIUM_REMAINING];
    this.prevContainers = ram[SystemAddressMap.CONTAINERS_REMAINING];
    this.prevHasKey = ram[SystemAddressMap.INV_HAS_KEY];
    this.prevHasMask = ram[SystemAddressMap.INV_HAS_MASK];
    this.prevHasSpade = ram[SystemAddressMap.INV_HAS_SPADE];
    this.prevMatCount = ram[SystemAddressMap.INV_MAT_COUNT];
    this.initializedZone = ram[SystemAddressMap.HUD_ZONE_BCD];
  }

  /**
   * Advances all 3D animations, interpolations, particle physics, and event triggers.
   * @param {Uint8Array} ram
   * @param {number} dtSeconds
   * @param {boolean} isInGame
   */
  update(ram, dtSeconds, isInGame) {
    const dt = Math.min(0.05, Math.max(0.001, dtSeconds));
    this.time += dt;

    if (!isInGame) {
      this.initializedZone = -1;
      return;
    }

    const curZoneBcd = ram[SystemAddressMap.HUD_ZONE_BCD];
    if (this.initializedZone !== curZoneBcd) {
      this.resetZoneSnapshot(ram);
      this.spawnShockwave(this.player.x, this.player.z, [0.2, 0.95, 1.0], 3.2, 0.65);
    }

    // 1. Update & Interpolate Continuous Hardware-Scrolled Player & Camera Position
    const hw = this.readExactHardwarePlayerAndCamera(ram);
    const rawX = hw.playerX;
    const rawZ = hw.playerZ;

    const jumpDist = Math.hypot(rawX - this.player.targetX, rawZ - this.player.targetZ);
    if (jumpDist > 3.5) {
      // Player warped via teleporter or respawned after death!
      this.player.isExploding = false;
      this.player.explosionTimer = 0;
      this.explodedTiles.length = 0;
      this.spawnShockwave(this.player.x, this.player.z, [0.75, 0.35, 1.0], 2.8, 0.5);
      this.spawnParticleBurst(this.player.x, this.player.z, 22, [0.3, 0.95, 1.0], 4.0);
      this.player.x = rawX;
      this.player.z = rawZ;
      this.camera.x = hw.camX;
      this.camera.z = hw.camZ;
      this.player.teleportFlash = 1.0;
      this.spawnShockwave(rawX, rawZ, [0.2, 0.95, 1.0], 3.0, 0.55);
      this.spawnParticleBurst(rawX, rawZ, 26, [0.75, 0.4, 1.0], 4.2);
      if (this.fmSynth) this.fmSynth.playTeleportSound();
    }

    const stepDx = rawX - this.player.targetX;
    const stepDz = rawZ - this.player.targetZ;
    this.player.targetX = rawX;
    this.player.targetZ = rawZ;

    const moveDx = rawX - this.player.x;
    const moveDz = rawZ - this.player.z;
    const distToTarget = Math.hypot(moveDx, moveDz);

    // Constant-velocity linear interpolation across the 2-frame (0.125 tile) Atari scroll steps
    if (distToTarget > 0.0001) {
      const linearSpeed = 3.45 + Math.max(0, distToTarget - 0.125) * 20.0;
      const step = Math.min(distToTarget, linearSpeed * dt);
      this.player.x += (moveDx / distToTarget) * step;
      this.player.z += (moveDz / distToTarget) * step;
    }

    // Continuous 3D Camera Scroll synchronized 1:1 with the Atari viewport scroll
    const camDx = hw.camX - this.camera.x;
    const camDz = hw.camZ - this.camera.z;
    const camDist = Math.hypot(camDx, camDz);
    if (camDist > 0.0001) {
      const camLinearSpeed = 3.45 + Math.max(0, camDist - 0.125) * 20.0;
      const camStep = Math.min(camDist, camLinearSpeed * dt);
      this.camera.x += (camDx / camDist) * camStep;
      this.camera.z += (camDz / camDist) * camStep;
    }

    if (distToTarget > 0.002 || Math.hypot(stepDx, stepDz) > 0.001) {
      this.player.targetAngle = Math.atan2(moveDx, moveDz);
      this.player.walkCycle += dt * 16.5;
      this.player.strideAmplitude = Math.min(1.0, this.player.strideAmplitude + dt * 12.0);
      this.player.bobY = Math.abs(Math.sin(this.player.walkCycle)) * 0.09;
      if (this.fmSynth) this.fmSynth.playFootstep();
    } else {
      this.player.strideAmplitude = Math.max(0.0, this.player.strideAmplitude - dt * 8.5);
      this.player.bobY = Math.sin(this.time * 3.2) * 0.02;
    }

    // Shortest-arc angular interpolation for player facing direction
    let angleDiff = this.player.targetAngle - this.player.facingAngle;
    while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
    while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
    this.player.facingAngle += angleDiff * (1.0 - Math.exp(-20.0 * dt));

    this.player.hurtFlash = Math.max(0, this.player.hurtFlash - dt * 1.4);
    this.player.teleportFlash = Math.max(0, this.player.teleportFlash - dt * 2.5);

    // Update 3D Camera Shake
    if (this.camera.shakeIntensity > 0.001) {
      this.camera.shakeIntensity = Math.max(0, this.camera.shakeIntensity - dt * 0.95);
      const s = this.camera.shakeIntensity * 0.42;
      this.camera.shakeX = Math.sin(this.time * 62.0) * s;
      this.camera.shakeY = Math.cos(this.time * 78.0) * s * 0.7;
      this.camera.shakeZ = Math.sin(this.time * 54.0 + 1.4) * s;
    } else {
      this.camera.shakeX = 0;
      this.camera.shakeY = 0;
      this.camera.shakeZ = 0;
    }

    // Check if carrying hot plutonium & radiation timer is actively counting down
    // In 6502 ROM ($4909 INC $0576 on pickup, $4941 DEC $0576 on deposit, $4D8F LDA $0576 timer gate):
    // $0576 > 0 means the player is carrying active Plutonium and the countdown timer is running!
    const carriedPlutoniumCount = ram[0x0576];
    const isCarryingPlutonium = carriedPlutoniumCount > 0;
    this.player.plutoniumGlow = isCarryingPlutonium
      ? 0.65 + 0.35 * Math.sin(this.time * 12.0)
      : 0.0;

    // 3. Detect Gameplay Events (Lives / Death Explosion, Plutonium, Containers, Inventory, Dug Tiles)
    const curLives = ram[SystemAddressMap.LIVES_COUNT];
    const curDeathFlag = ram[0x059b] | ram[0x05ab];
    if (
      (this.prevLives !== -1 && curLives < this.prevLives) ||
      (curDeathFlag !== 0 && this.prevDeathFlag === 0 && !this.player.isExploding)
    ) {
      this.triggerSpectacularCollisionExplosion(ram);
      if (this.fmSynth) this.fmSynth.playPlayerDeath();
    }
    this.prevLives = curLives;
    this.prevDeathFlag = curDeathFlag;

    // Step active player & collider explosion sequence (secondary chain detonations!)
    if (this.player.isExploding) {
      this.player.explosionTimer -= dt;
      if (!this.player.chainPulse1 && this.player.explosionTimer <= 1.62) {
        this.player.chainPulse1 = true;
        const ex = this.player.explosionX;
        const ez = this.player.explosionZ;
        const cx = this.player.colliderX;
        const cz = this.player.colliderZ;
        this.spawnFireball(ex, 0.55, ez, 2.2, 0.58, [1.0, 0.52, 0.15], 1.4);
        this.spawnFireball(cx, 0.55, cz, 2.2, 0.58, [1.0, 0.25, 0.35], 1.4);
        this.spawnShockwave((ex + cx) * 0.5, (ez + cz) * 0.5, [1.0, 0.65, 0.2], 4.8, 0.65, 0.28);
        this.spawnParticleBurst(ex, ez, 30, [1.0, 0.85, 0.25], 5.8, 0.55, 8.0, 1.25);
      }
      if (!this.player.chainPulse2 && this.player.explosionTimer <= 1.32) {
        this.player.chainPulse2 = true;
        const mx = (this.player.explosionX + this.player.colliderX) * 0.5;
        const mz = (this.player.explosionZ + this.player.colliderZ) * 0.5;
        this.spawnFireball(mx, 0.65, mz, 2.65, 0.65, [1.0, 0.9, 0.4], 1.6);
        this.spawnShockwave(mx, mz, [0.3, 0.95, 1.0], 5.2, 0.7, 0.35);
        this.spawnParticleBurst(mx, mz, 36, [1.0, 0.35, 0.2], 6.0, 0.6, 8.5, 1.3);
      }
      if (this.player.explosionTimer <= 0 && curDeathFlag === 0) {
        this.player.isExploding = false;
      }
    }

    const curPlutonium = ram[SystemAddressMap.PLUTONIUM_REMAINING];
    if (this.prevPlutonium !== -1 && curPlutonium < this.prevPlutonium) {
      this.spawnParticleBurst(this.player.x, this.player.z, 28, [0.2, 1.0, 0.65], 4.2, 0.45);
      this.spawnShockwave(this.player.x, this.player.z, [0.2, 1.0, 0.65], 2.8, 0.52);
      if (this.fmSynth) this.fmSynth.playPlutoniumPickup();
    }
    this.prevPlutonium = curPlutonium;

    const curContainers = ram[SystemAddressMap.CONTAINERS_REMAINING];
    if (this.prevContainers !== -1 && curContainers < this.prevContainers) {
      this.spawnParticleBurst(this.player.x, this.player.z, 30, [0.2, 0.9, 1.0], 4.0, 0.45);
      this.spawnShockwave(this.player.x, this.player.z, [1.0, 0.85, 0.2], 3.2, 0.58);
      if (this.fmSynth) {
        if (curContainers === 0) {
          this.fmSynth.playLevelComplete();
        } else {
          this.fmSynth.playContainerDeposit();
        }
      }
    }
    this.prevContainers = curContainers;

    const hasKey = ram[SystemAddressMap.INV_HAS_KEY];
    const hasMask = ram[SystemAddressMap.INV_HAS_MASK];
    const hasSpade = ram[SystemAddressMap.INV_HAS_SPADE];
    const matCount = ram[SystemAddressMap.INV_MAT_COUNT];
    if (
      hasKey > this.prevHasKey ||
      hasMask > this.prevHasMask ||
      hasSpade > this.prevHasSpade ||
      matCount > this.prevMatCount
    ) {
      this.spawnParticleBurst(this.player.x, this.player.z, 20, [1.0, 0.85, 0.25], 3.5, 0.4);
      this.spawnShockwave(this.player.x, this.player.z, [1.0, 0.88, 0.25], 2.2, 0.42);
      if (this.fmSynth) this.fmSynth.playItemPickup();
    }
    this.prevHasKey = hasKey;
    this.prevHasMask = hasMask;
    this.prevHasSpade = hasSpade;
    this.prevMatCount = matCount;

    // 4. Scan Map Tiles for Digging, Door Unlocks, and Smooth Laser Beam Interpolation
    const W = GridConfig.WIDTH;
    const H = GridConfig.HEIGHT;

    for (let ty = 0; ty < H; ty++) {
      for (let tx = 0; tx < W; tx++) {
        const idx = ty * W + tx;
        const origTile = this.prevLogicalTiles[idx];
        const isVis = this.isTileVisuallyPresent(ram, tx, ty) ? 1 : 0;

        if (
          origTile === TileType.LASER_DOOR_1A ||
          origTile === TileType.LASER_DOOR_1B ||
          origTile === TileType.LASER_DOOR_2A ||
          origTile === TileType.LASER_DOOR_2B
        ) {
          // Read exact hardware closure state (0 = 100% OPEN/SAFE, 1..6 = CLOSING/CLOSED & DEADLY)
          let rawClosure = 0;
          if (origTile === TileType.LASER_DOOR_1A) rawClosure = ram[0x0587] & 0x07;
          else if (origTile === TileType.LASER_DOOR_1B) rawClosure = ram[0x0588] & 0x07;
          else if (origTile === TileType.LASER_DOOR_2A) rawClosure = ram[0x0589] & 0x07;
          else if (origTile === TileType.LASER_DOOR_2B) rawClosure = ram[0x058a] & 0x07;

          const targetClosure = Math.min(1.0, rawClosure / 6.0);
          if (rawClosure === 0 && this.laserIntensity[idx] < 0.12) {
            this.laserIntensity[idx] = 0.0;
          } else {
            const diff = targetClosure - this.laserIntensity[idx];
            const step = Math.min(Math.abs(diff), 4.8 * dt);
            this.laserIntensity[idx] += Math.sign(diff) * step;
          }
        } else if (this.prevTileOccupied[idx] === 1 && isVis === 0) {
          // A tile at (tx, ty) was just dug, collected, or unlocked!
          this.prevTileOccupied[idx] = 0;
          if (origTile === TileType.CRUMBLY_DIRT) {
            this.spawnParticleBurst(tx, ty, 12, [0.68, 0.48, 0.26], 2.8, 0.25, 9.5, 0.85);
            if (this.fmSynth) this.fmSynth.playDigSound();
          } else if (origTile === TileType.LOCKED_DOOR || origTile === TileType.DOOR_MARKER_A) {
            this.spawnParticleBurst(tx, ty, 20, [1.0, 0.55, 0.2], 3.6, 0.4, 6.0, 1.0);
            this.spawnShockwave(tx, ty, [1.0, 0.6, 0.2], 2.0, 0.4);
            if (this.fmSynth) this.fmSynth.playDoorUnlock();
          } else if (origTile === TileType.EXTRA_TIME || origTile === TileType.MYSTERY_BOX) {
            this.spawnParticleBurst(tx, ty, 22, [0.4, 0.9, 1.0], 3.8, 0.4, 5.0, 1.0);
            this.spawnShockwave(tx, ty, [0.4, 0.9, 1.0], 2.4, 0.45);
            if (this.fmSynth) this.fmSynth.playItemPickup();
          }
        }
      }
    }

    // 5. Update & Smoothly Interpolate Moving Alien Patrol Droids ($0600..$06FF)
    const robotCount = Math.min(
      this.droids.length,
      ram[SystemAddressMap.ACTIVE_ROBOT_COUNT]
    );

    for (let i = 0; i < this.droids.length; i++) {
      const droid = this.droids[i];
      if (droid.explodedTimer > 0) {
        droid.explodedTimer = Math.max(0, droid.explodedTimer - dt);
      }
      if (i >= robotCount) {
        droid.active = false;
        continue;
      }
      const base = 0x0600 + i * 8;
      const rType = ram[base + 0] & 1;
      const rActive = ram[base + 1];
      const rCharX = ram[base + 3];
      const rCharY = ram[base + 4];

      if (!rActive || rCharX < 2) {
        droid.active = false;
        continue;
      }

      const targetX = (rCharX - 2) * 0.5;
      const targetZ = rCharY * 0.5;

      if (!droid.active || Math.hypot(targetX - droid.x, targetZ - droid.z) > 4.0) {
        droid.x = targetX;
        droid.z = targetZ;
        droid.active = true;
      }

      const dx = targetX - droid.x;
      const dz = targetZ - droid.z;
      const dDist = Math.hypot(dx, dz);
      droid.type = rType;
      droid.targetX = targetX;
      droid.targetZ = targetZ;

      if (dDist > 0.0001) {
        const baseDroidSpeed = rType === 0 ? 3.35 : 6.6;
        const droidSpeed = baseDroidSpeed + Math.max(0, dDist - 0.5) * 16.0;
        const dStep = Math.min(dDist, droidSpeed * dt);
        droid.x += (dx / dDist) * dStep;
        droid.z += (dz / dDist) * dStep;
      }

      if (dDist > 0.005) {
        const targetAngle = Math.atan2(dx, dz);
        let aDiff = targetAngle - droid.facingAngle;
        while (aDiff > Math.PI) aDiff -= Math.PI * 2;
        while (aDiff < -Math.PI) aDiff += Math.PI * 2;
        droid.facingAngle += aDiff * (1.0 - Math.exp(-15.0 * dt));
      }

      droid.ringSpin += dt * (rType === 0 ? 4.5 : 8.5);
    }

    // 6. Step 3D Particles, Tumbling 3D Debris Chunks, Volumetric Fireballs & Shockwaves
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      p.vy -= p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      if (p.y < 0.04) {
        p.y = 0.04;
        p.vy = Math.abs(p.vy) * 0.48;
        p.vx *= 0.78;
        p.vz *= 0.78;
      }
      p.rot += p.vrot * dt;
    }

    for (let i = this.debrisChunks.length - 1; i >= 0; i--) {
      const dc = this.debrisChunks[i];
      dc.life += dt;
      if (dc.life >= dc.maxLife) {
        this.debrisChunks.splice(i, 1);
        continue;
      }
      dc.vy -= dc.gravity * dt;
      dc.x += dc.vx * dt;
      dc.y += dc.vy * dt;
      dc.z += dc.vz * dt;
      if (dc.y < 0.1) {
        dc.y = 0.1;
        dc.vy = Math.abs(dc.vy) * 0.54;
        dc.vx *= 0.8;
        dc.vz *= 0.8;
      }
      dc.rx += dc.vrx * dt;
      dc.ry += dc.vry * dt;
      dc.rz += dc.vrz * dt;
    }

    for (let i = this.fireballs.length - 1; i >= 0; i--) {
      const fb = this.fireballs[i];
      fb.life += dt;
      if (fb.life >= fb.maxLife) {
        this.fireballs.splice(i, 1);
        continue;
      }
      const ratio = fb.life / fb.maxLife;
      // Fast explosive expansion followed by dissipation
      fb.scale = fb.maxScale * Math.sin(ratio * Math.PI * 0.85);
      fb.y += fb.vy * dt;
      fb.rx += fb.vrx * dt;
      fb.ry += fb.vry * dt;
      fb.rz += fb.vrz * dt;
    }

    for (let i = this.explodedTiles.length - 1; i >= 0; i--) {
      this.explodedTiles[i].timer -= dt;
      if (this.explodedTiles[i].timer <= 0) {
        this.explodedTiles.splice(i, 1);
      }
    }

    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.life += dt;
      if (sw.life >= sw.maxLife) {
        this.shockwaves.splice(i, 1);
        continue;
      }
      const t = sw.life / sw.maxLife;
      sw.radius = 0.2 + (sw.maxRadius - 0.2) * (1.0 - Math.pow(1.0 - t, 2.5));
    }
  }
}


  // =========================================================================
  // Module: graphics/WebGL3DMeshRenderer.js
  // =========================================================================
/**
 * @fileoverview True WebGL 3D Bird's-Eye Mesh Renderer for Zone X GFX Redesign.
 *
 * Renders the entire Zone X world from a customizable 3D bird's-eye perspective:
 * - Procedural 3D meshes for all 28 tile types (bevelled reactor bulkheads, rotating
 *   Cherenkov plutonium crystals, containment silos, plasma laser barriers, warp gates,
 *   crystalline regolith, and extraction beacons)
 * - Articulated 3D Astronaut Player with swinging arms/legs, glowing visor, and
 *   plutonium backpack light
 * - Smoothly interpolated 3D Alien Patrol Droids (hovering sentinel spheres &
 *   multi-thruster interceptor mechs)
 * - 3D Particle Shards & Expanding Torus Shockwaves
 * - Dynamic Blinn-Phong lighting with 8 real-time point lights + specular highlights
 *
 * Also maintains the underlying `AtariDisplayRenderer` so hardware P/M collision
 * registers (`collisionP0PF`, `collisionP1PF`), Title/Features screens, and the
 * full tactical zone map remain 100% cycle-accurate.
 */



const VERTEX_SHADER_SRC = `
  attribute vec3 aPosition;
  attribute vec3 aNormal;
  attribute vec3 aColor;
  attribute float aEmissive;

  uniform mat4 uViewProj;
  uniform mat4 uModel;
  uniform vec3 uTint;
  uniform float uEmissiveBoost;

  varying vec3 vWorldPos;
  varying vec3 vNormal;
  varying vec3 vColor;
  varying float vEmissive;

  void main() {
    vec4 worldPos = uModel * vec4(aPosition, 1.0);
    vWorldPos = worldPos.xyz;
    vNormal = normalize(mat3(uModel) * aNormal);
    vColor = aColor * uTint;
    vEmissive = clamp(aEmissive + uEmissiveBoost, 0.0, 1.5);
    gl_Position = uViewProj * worldPos;
  }
`;

const FRAGMENT_SHADER_SRC = `
  precision mediump float;

  varying vec3 vWorldPos;
  varying vec3 vNormal;
  varying vec3 vColor;
  varying float vEmissive;

  uniform vec3 uCameraPos;
  uniform vec3 uAmbientColor;
  uniform vec3 uSunDir;
  uniform vec3 uSunColor;
  uniform vec4 uPointLights[8]; // xyz = pos, w = radius
  uniform vec3 uPointColors[8];

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(uCameraPos - vWorldPos);

    // Sculptural architectural hemisphere + side-face contrast so white/light-grey blocks have crisp 3D depth
    float hemi = 0.5 + 0.5 * N.y;
    float faceContrast = 0.90 + 0.10 * abs(N.z);
    vec3 lighting = uAmbientColor * (0.62 + 0.46 * hemi) * faceContrast;

    float ndotl = max(dot(N, uSunDir), 0.0);
    vec3 H = normalize(uSunDir + V);
    float spec = pow(max(dot(N, H), 0.0), 34.0) * 0.22;
    lighting += uSunColor * (ndotl * 0.68 + spec);

    // 8 Dynamic Point Lights (subtle colored accents from Plutonium, Active Barrels, Lasers & Portals)
    for (int i = 0; i < 8; i++) {
      vec3 lVec = uPointLights[i].xyz - vWorldPos;
      float radius = uPointLights[i].w;
      if (radius > 0.01) {
        float dist = length(lVec);
        if (dist < radius) {
          vec3 L = lVec / max(dist, 0.001);
          float atten = pow(1.0 - dist / radius, 2.0);
          float diff = max(dot(N, L), 0.0);
          vec3 Hp = normalize(L + V);
          float pSpec = pow(max(dot(N, Hp), 0.0), 22.0) * 0.25;
          lighting += uPointColors[i] * atten * (diff * 0.42 + pSpec + 0.08);
        }
      }
    }

    vec3 baseLit = vColor * lighting;
    vec3 emissiveGlow = vColor * (1.18 * vEmissive);
    vec3 finalRgb = mix(baseLit, emissiveGlow, clamp(vEmissive * 0.68, 0.0, 1.0)) + emissiveGlow * 0.24;

    // Subtle distance depth fog toward calm studio slate-grey
    float camDist = length(uCameraPos - vWorldPos);
    float fogFactor = clamp((camDist - 22.0) / 28.0, 0.0, 0.45);
    vec3 fogColor = vec3(0.20, 0.22, 0.26);
    finalRgb = mix(finalRgb, fogColor, fogFactor);

    gl_FragColor = vec4(finalRgb, 1.0);
  }
`;
class WebGL3DMeshRenderer {
  /**
   * @param {Object} romBundle
   * @param {import("../models/GameState.js").GameState} gameState
   * @param {HTMLCanvasElement} screenCanvas2d
   * @param {HTMLCanvasElement} fullMapCanvas
   * @param {HTMLElement} fullMapPanel
   * @param {HTMLCanvasElement} webglCanvas
   * @param {import("./SmoothAnimationTracker.js").SmoothAnimationTracker} animTracker
   */
  constructor(
    romBundle,
    gameState,
    screenCanvas2d,
    fullMapCanvas,
    fullMapPanel,
    webglCanvas,
    animTracker
  ) {
    this.romBundle = romBundle;
    this.state = gameState;
    this.screenCanvas2d = screenCanvas2d;
    this.webglCanvas = webglCanvas;
    this.anim = animTracker;

    // Underlying cycle-accurate 2D Atari renderer (keeps hardware P/M collision registers exact)
    this.atari2d = new AtariDisplayRenderer(
      screenCanvas2d,
      gameState,
      romBundle
    );

    /** @type {"3d_birdseye"|"hybrid_pip"|"classic_2d"} */
    this.renderMode = "3d_birdseye";

    /** @type {WebGLRenderingContext|null} */
    this.gl = null;
    this.program = null;
    this.gpuMeshes = {};
    this.uniforms = {};
    this.attribs = {};

    this.modelMatrix = new Float32Array(16);
    this.viewMatrix = new Float32Array(16);
    this.projMatrix = new Float32Array(16);
    this.viewProjMatrix = new Float32Array(16);
    this.pointLightsFlat = new Float32Array(32);
    this.pointColorsFlat = new Float32Array(24);

    this._initWebGL();
  }

  _initWebGL() {
    if (!this.webglCanvas) return;
    const gl =
      this.webglCanvas.getContext("webgl2", { antialias: true, alpha: false }) ||
      this.webglCanvas.getContext("webgl", { antialias: true, alpha: false });
    if (!gl) return;
    this.gl = gl;

    const vs = this._compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SRC);
    const fs = this._compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SRC);
    if (!vs || !fs) return;

    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.error("WebGL shader link error:", gl.getProgramInfoLog(prog));
      return;
    }
    this.program = prog;
    gl.useProgram(prog);

    this.attribs = {
      aPosition: gl.getAttribLocation(prog, "aPosition"),
      aNormal: gl.getAttribLocation(prog, "aNormal"),
      aColor: gl.getAttribLocation(prog, "aColor"),
      aEmissive: gl.getAttribLocation(prog, "aEmissive"),
    };

    this.uniforms = {
      uViewProj: gl.getUniformLocation(prog, "uViewProj"),
      uModel: gl.getUniformLocation(prog, "uModel"),
      uTint: gl.getUniformLocation(prog, "uTint"),
      uEmissiveBoost: gl.getUniformLocation(prog, "uEmissiveBoost"),
      uCameraPos: gl.getUniformLocation(prog, "uCameraPos"),
      uAmbientColor: gl.getUniformLocation(prog, "uAmbientColor"),
      uSunDir: gl.getUniformLocation(prog, "uSunDir"),
      uSunColor: gl.getUniformLocation(prog, "uSunColor"),
      uPointLights: gl.getUniformLocation(prog, "uPointLights"),
      uPointColors: gl.getUniformLocation(prog, "uPointColors"),
    };

    this.currentMixConfig = { defaultSourceId: 20 };
    this.showcaseCompleteSetMode = false;
    this.rebuildMeshes(this.currentMixConfig);

    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.disable(gl.CULL_FACE);
  }

  /**
   * Dynamically rebuilds and uploads all 3D GPU VBO meshes from the selected 3D Mesh Source (`1..20`)
   * or a custom Mix-and-Match configuration across all 16 Zone X gameplay elements.
   * @param {Object} mixConfig
   */
  rebuildMeshes(mixConfig = {}) {
    const gl = this.gl;
    if (!gl) return;
    this.currentMixConfig = { ...this.currentMixConfig, ...mixConfig };
    const rawMeshes = MeshGeometryBuilder.buildAllGameMeshes(this.currentMixConfig);
    for (const [name, mesh] of Object.entries(rawMeshes)) {
      let entry = this.gpuMeshes[name];
      if (!entry) {
        const vbo = gl.createBuffer();
        entry = { vbo, vertexCount: 0 };
        this.gpuMeshes[name] = entry;
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, entry.vbo);
      gl.bufferData(gl.ARRAY_BUFFER, mesh.data, gl.STATIC_DRAW);
      entry.vertexCount = mesh.vertexCount;
    }
  }

  _compileShader(gl, type, source) {
    const s = gl.createShader(type);
    gl.shaderSource(s, source);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.error("WebGL shader compile error:", gl.getShaderInfoLog(s));
      return null;
    }
    return s;
  }

  /**
   * Switches between `"3d_birdseye"`, `"hybrid_pip"`, and `"classic_2d"`.
   * @param {"3d_birdseye"|"hybrid_pip"|"classic_2d"} mode
   */
  setRenderMode(mode) {
    this.renderMode = mode;
    this._syncCanvasVisibility();
  }

  _syncCanvasVisibility() {
    if (!this.webglCanvas || !this.screenCanvas2d) return;
    const dlAddr =
      this.state.ram[SystemAddressMap.DLIST_PTR_LO] |
      (this.state.ram[SystemAddressMap.DLIST_PTR_HI] << 8);
    const isInGame = dlAddr === DisplayListAddress[ScreenMode.IN_GAME];

    if (this.showcaseCompleteSetMode) {
      this.webglCanvas.style.display = "block";
      this.screenCanvas2d.className = "viewport-2d-hidden";
      return;
    }

    if (this.renderMode === "classic_2d") {
      this.webglCanvas.style.display = "none";
      this.screenCanvas2d.className = "viewport-2d-full";
    } else if (!isInGame) {
      // On Title / Features / Hall of Fame: show 3D showcase background + holographic 2D overlay!
      this.webglCanvas.style.display = "block";
      this.screenCanvas2d.className = "viewport-2d-hologram";
    } else if (this.renderMode === "hybrid_pip") {
      this.webglCanvas.style.display = "block";
      this.screenCanvas2d.className = "viewport-2d-pip";
    } else {
      // Pure 3D Bird's-Eye Mode during gameplay
      this.webglCanvas.style.display = "block";
      this.screenCanvas2d.className = "viewport-2d-hidden";
    }
  }

  renderFullZoneMapIfPresent() {
    this.atari2d.renderFullZoneMapIfPresent();
  }

  /**
   * Renders the cycle-accurate 2D frame (for P/M collisions & radar) and
   * updates the 3D WebGL scene.
   */
  renderFrame() {
    this.atari2d.renderFrame();
    this.render3DPass();
  }

  /**
   * Keeps the WebGL drawingbuffer resolution synchronized 1:1 with the actual CSS display size
   * (including when entering or exiting Fullscreen mode on 16:9 / ultrawide monitors).
   */
  _syncCanvasResolution() {
    if (!this.webglCanvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.max(320, Math.round(this.webglCanvas.clientWidth * dpr));
    const targetH = Math.max(200, Math.round(this.webglCanvas.clientHeight * dpr));
    if (this.webglCanvas.width !== targetW || this.webglCanvas.height !== targetH) {
      this.webglCanvas.width = targetW;
      this.webglCanvas.height = targetH;
    }
  }

  /**
   * Renders the 3D WebGL Bird's-Eye pass at full display refresh rate (60Hz/120Hz/144Hz).
   */
  render3DPass() {
    this._syncCanvasVisibility();
    if (!this.gl || !this.program || this.renderMode === "classic_2d") return;
    this._syncCanvasResolution();

    if (this.showcaseCompleteSetMode) {
      this._renderCompleteSetShowcase();
      return;
    }

    const dlAddr =
      this.state.ram[SystemAddressMap.DLIST_PTR_LO] |
      (this.state.ram[SystemAddressMap.DLIST_PTR_HI] << 8);
    const isInGame = dlAddr === DisplayListAddress[ScreenMode.IN_GAME];

    if (isInGame) {
      this._render3DInGameScene();
    } else {
      this._render3DShowcaseBackdrop();
    }
  }

  /**
   * Renders a 4x4 3D Diorama Pedestal Board showing ALL 16 Zone X Gameplay Elements side-by-side
   * so the user can inspect the complete 3D Mesh Set of any of the 20 sources (or their custom mix)!
   */
  _renderCompleteSetShowcase() {
    const gl = this.gl;
    const t = performance.now() * 0.001;
    this.anim.time = t;

    gl.viewport(0, 0, this.webglCanvas.width, this.webglCanvas.height);
    gl.clearColor(0.18, 0.20, 0.24, 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(this.program);

    const aspect = this.webglCanvas.width / Math.max(1, this.webglCanvas.height);
    const eyeX = 0;
    const eyeY = 8.4;
    const eyeZ = 7.4;
    this._perspective(this.projMatrix, (38 * Math.PI) / 180, aspect, 0.5, 45.0);
    this._lookAt(this.viewMatrix, [eyeX, eyeY, eyeZ], [0, 0.1, 0.3], [0, 1, 0]);
    this._multiplyMat4(this.viewProjMatrix, this.projMatrix, this.viewMatrix);

    gl.uniformMatrix4fv(this.uniforms.uViewProj, false, this.viewProjMatrix);
    gl.uniform3f(this.uniforms.uCameraPos, eyeX, eyeY, eyeZ);
    gl.uniform3f(this.uniforms.uAmbientColor, 0.56, 0.58, 0.62);
    gl.uniform3f(this.uniforms.uSunDir, 0.36, 0.84, 0.41);
    gl.uniform3f(this.uniforms.uSunColor, 0.55, 0.56, 0.58);

    this.pointLightsFlat.fill(0);
    this.pointColorsFlat.fill(0);
    // Highlight Plutonium & Active Barrel on Row 1
    this.pointLightsFlat.set([-1.2, 1.2, -2.5, 4.5, 3.6, 1.2, -2.5, 4.5], 0);
    this.pointColorsFlat.set([0.12, 0.95, 0.48, 0.12, 0.95, 0.48], 0);
    gl.uniform4fv(this.uniforms.uPointLights, this.pointLightsFlat);
    gl.uniform3fv(this.uniforms.uPointColors, this.pointColorsFlat);

    // Draw 9x7 Diorama Floor Stage
    for (let gz = -3; gz <= 3; gz++) {
      for (let gx = -5; gx <= 5; gx++) {
        const chk = (gx + gz) & 1 ? 1.02 : 0.98;
        this._drawMesh("floorTile", gx, 0, gz, 0, 1, 1, 1, [chk, chk, chk], 0);
      }
    }

    const xs = [-3.6, -1.2, 1.2, 3.6];
    const zs = [-2.3, -0.7, 0.9, 2.5];
    const bob = Math.sin(t * 3.5) * 0.06;

    // Row 1 (z = -2.3): 1. Wall Block, 2. Floor Tile Pedestal, 3. Plutonium Core, 4. Container (Standby & Active)
    this._drawMesh("wallBlock", xs[0], 0, zs[0], t * 0.4, 1, 1, 1, [1, 1, 1], 0.02);
    this._drawMesh("floorTile", xs[1], 0.22, zs[0], t * 0.4, 0.95, 2.2, 0.95, [1.05, 1.05, 1.05], 0.02);
    this._drawMesh("plutoniumHalo", xs[2], 0, zs[0], t * 1.2, 1.08, 1, 1.08, [1, 1, 1], 0.45);
    this._drawMesh("plutoniumCore", xs[2], bob, zs[0], t * 1.8, 1.18, 1.18, 1.18, [1, 1, 1], 0.45);
    this._drawMesh("plutoniumBeacon", xs[2], bob, zs[0], -t * 2.8, 1.18, 1.18, 1.18, [1, 1, 1], 0.25);
    // Container Standby (left half) + Container Active (right half)
    this._drawMesh("containerVault", xs[3] - 0.52, 0, zs[0], 0, 0.92, 0.92, 0.92, [1, 1, 1], 0.0);
    this._drawMesh("containerVault", xs[3] + 0.52, 0, zs[0], 0, 0.96, 0.96, 0.96, [0.95, 1.08, 0.98], 0.25);
    this._drawMesh("containerActiveGlow", xs[3] + 0.52, 0, zs[0], -t * 3.2, 1.0, 0.96, 1.0, [1, 1, 1], 0.65);
    this._drawMesh("containerArrow", xs[3] + 0.52, bob, zs[0], t * 3.5, 1.05, 1.05, 1.05, [1, 1, 1], 0.65);

    // Row 2 (z = -0.7): 5. Player Robot (with Face), 6. Alien Normal (Grey), 7. Alien Fast (Dark Blue), 8. Laser Door
    this._drawMesh("playerTorso", xs[0], 0.44, zs[1], Math.sin(t * 1.5) * 0.25, 1.05, 1.05, 1.05, [1, 1, 1], 0.02);
    this._drawMesh3DRot("playerHead", xs[0], 0.86, zs[1], -0.32, Math.sin(t * 2.0) * 0.22, 0, 1.12, 1.12, 1.12, [1, 1, 1], 0.06);
    this._drawMesh("playerLimb", xs[0] - 0.14, 0.30, zs[1], 0, 1, 1, 1, [1, 1, 1], 0);
    this._drawMesh("playerLimb", xs[0] + 0.14, 0.30, zs[1], 0, 1, 1, 1, [1, 1, 1], 0);
    this._drawMesh("playerLimb", xs[0] - 0.28, 0.56, zs[1], 0, 0.9, 0.9, 0.9, [1, 1, 1], 0);
    this._drawMesh("playerLimb", xs[0] + 0.28, 0.56, zs[1], 0, 0.9, 0.9, 0.9, [1, 1, 1], 0);

    this._renderCreepyAlien({ x: xs[1], z: zs[1], type: 0, facingAngle: Math.sin(t * 1.4) * 0.35 }, 0, t);
    this._renderCreepyAlien({ x: xs[2], z: zs[1], type: 1, facingAngle: Math.sin(t * 1.4) * 0.35 }, 1, t);

    this._drawMesh("laserPylons", xs[3], 0, zs[1], 0, 1, 1, 1, [1, 1, 1], 0);
    this._drawMesh("laserDangerClosed", xs[3], 0, zs[1], 0, 1, 1, 1, [1, 1, 1], 0.35);
    this._drawMesh("laserBeams", xs[3], 0, zs[1] - 0.18, 0, 1, 1, 0.85, [1, 1, 1], 0.08);
    this._drawMesh("laserBeams", xs[3], 0, zs[1] + 0.18, 0, 1, 1, 0.85, [1, 1, 1], 0.08);

    // Row 3 (z = +0.9): 9. Key, 10. Locked Door, 11. Spade, 12. Crumbly Dirt
    this._drawMesh("keyItem", xs[0], bob, zs[2], t * 1.8, 1.25, 1.25, 1.25, [1, 1, 1], 0.04);
    this._drawMesh("lockedDoor", xs[1], 0, zs[2], Math.sin(t * 0.8) * 0.2, 1, 1, 1, [1, 1, 1], 0.02);
    this._drawMesh("spadeItem", xs[2], bob, zs[2], t * 1.8, 1.25, 1.25, 1.25, [1, 1, 1], 0.04);
    this._drawMesh("crumblyDirt", xs[3], 0, zs[2], t * 0.5, 1.05, 1.05, 1.05, [1, 1, 1], 0);

    // Row 4 (z = +2.5): 13. Insulating Mat, 14. Shield Capsule, 15. Extra-Time & Mystery Box, 16. Exit Portal & Skull
    this._drawMesh("matItem", xs[0], bob * 0.5, zs[3], t * 0.8, 1.12, 1.12, 1.12, [1, 1, 1], 0.02);
    this._drawMesh("capsuleItem", xs[1], bob, zs[3], t * 1.6, 1.20, 1.20, 1.20, [1, 1, 1], 0.04);
    this._drawMesh("extraTimeItem", xs[2] - 0.45, bob, zs[3], t * 1.8, 1.05, 1.05, 1.05, [1, 1, 1], 0.05);
    this._drawMesh("mysteryBox", xs[2] + 0.45, bob * 0.6, zs[3], t * 1.1, 0.92, 0.92, 0.92, [1, 1, 1], 0.02);
    this._drawMesh("exitPortal", xs[3] - 0.45, 0, zs[3], t * 1.4, 0.95, 0.95, 0.95, [1, 1, 1], 0.15);
    this._drawMesh("skullHazard", xs[3] + 0.48, 0, zs[3], Math.sin(t * 2.2) * 0.25, 1.0, 1.0, 1.0, [1, 1, 1], 0.06);
  }

  // ===========================================================================
  // 3D In-Game Bird's-Eye Scene Renderer
  // ===========================================================================

  _render3DInGameScene() {
    const gl = this.gl;
    const ram = this.state.ram;
    const t = this.anim.time;

    gl.viewport(0, 0, this.webglCanvas.width, this.webglCanvas.height);
    gl.clearColor(0.20, 0.22, 0.26, 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(this.program);

    // Compute Camera Position from SmoothAnimationTracker + 3D Explosion Shake
    const camTargetX = this.anim.camera.x + (this.anim.camera.shakeX || 0);
    const camTargetZ = this.anim.camera.z + (this.anim.camera.shakeZ || 0);
    const pitchRad = (this.anim.camera.pitchDeg * Math.PI) / 180;
    const dist = this.anim.camera.distance;

    const eyeX = camTargetX;
    const eyeY = Math.sin(pitchRad) * dist + (this.anim.camera.shakeY || 0);
    const eyeZ = camTargetZ + Math.cos(pitchRad) * dist;

    const aspect = this.webglCanvas.width / Math.max(1, this.webglCanvas.height);
    this._perspective(this.projMatrix, (this.anim.camera.fovDeg * Math.PI) / 180, aspect, 0.5, 65.0);
    this._lookAt(this.viewMatrix, [eyeX, eyeY, eyeZ], [camTargetX, 0.15, camTargetZ], [0, 1, 0]);
    this._multiplyMat4(this.viewProjMatrix, this.projMatrix, this.viewMatrix);

    gl.uniformMatrix4fv(this.uniforms.uViewProj, false, this.viewProjMatrix);
    gl.uniform3f(this.uniforms.uCameraPos, eyeX, eyeY, eyeZ);

    // Keep walls crisp Alabaster-White & Light-Grey across all zones
    const wallTint = [1.0, 1.0, 1.0];

    // Balanced architectural studio lighting (sculptural top/front/side shading without blowing out white)
    const hurtFlash = this.anim.player.hurtFlash;
    gl.uniform3f(
      this.uniforms.uAmbientColor,
      0.54 + hurtFlash * 0.35,
      0.56 - hurtFlash * 0.12,
      0.59 - hurtFlash * 0.12
    );
    gl.uniform3f(this.uniforms.uSunDir, 0.38, 0.82, 0.42);
    gl.uniform3f(this.uniforms.uSunColor, 0.54, 0.55, 0.57);

    // Gather up to 8 dynamic point lights (Player + closest Plutonium/Active Barrels/Lasers/Portals/Droids)
    this._populateDynamicPointLights(ram, t);
    gl.uniform4fv(this.uniforms.uPointLights, this.pointLightsFlat);
    gl.uniform3fv(this.uniforms.uPointColors, this.pointColorsFlat);

    // Visible tile frustum bounds around camera target (scales with zoom & widescreen aspect ratio)
    const halfSpanZ = Math.max(11, Math.ceil(dist * 0.82));
    const halfSpanX = Math.max(15, Math.ceil(halfSpanZ * aspect + 3));
    const minTx = Math.max(-1, Math.floor(camTargetX - halfSpanX));
    const maxTx = Math.min(GridConfig.WIDTH, Math.ceil(camTargetX + halfSpanX));
    const minTz = Math.max(-1, Math.floor(camTargetZ - halfSpanZ));
    const maxTz = Math.min(GridConfig.HEIGHT, Math.ceil(camTargetZ + halfSpanZ));

    // 1. Render 3D Floor Grid & Playfield Tiles
    for (let tz = minTz; tz <= maxTz; tz++) {
      for (let tx = minTx; tx <= maxTx; tx++) {
        // Outer border walls around the 62x32 arena
        if (tx < 0 || tx >= GridConfig.WIDTH || tz < 0 || tz >= GridConfig.HEIGHT) {
          this._drawMesh("wallBlock", tx, 0, tz, 0, 1, 1, 1, wallTint, 0.02);
          continue;
        }

        // Subtle light-grey floor checkerboard
        const checker = (tx + tz) & 1 ? 1.02 : 0.98;
        this._drawMesh("floorTile", tx, 0, tz, 0, 1, 1, 1, [checker, checker, checker], 0);

        const idx = tz * GridConfig.WIDTH + tx;
        const rawTile = ram[0x0b00 + idx] & 0x1f;
        if (
          rawTile === TileType.FLOOR ||
          rawTile === TileType.PLAYER_START ||
          rawTile === TileType.ALIEN_DROID_NORMAL ||
          rawTile === TileType.ALIEN_DROID_FAST
        ) {
          continue;
        }

        const isVis = this.anim.isTileVisuallyPresent(ram, tx, tz);
        const isExploded = this.anim.isTileExploded(tx, tz);
        if (isExploded) continue;

        switch (rawTile) {
          case TileType.WALL:
            this._drawMesh("wallBlock", tx, 0, tz, 0, 1, 1, 1, wallTint, 0);
            break;

          case TileType.PLUTONIUM:
            if (isVis) {
              const bob = Math.sin(t * 4.2 + tx * 0.7 + tz * 0.5) * 0.08;
              const pulse = 0.35 + 0.25 * Math.sin(t * 7.5 + tx);
              const haloScale = 1.06 + 0.08 * Math.sin(t * 6.0 + tx);
              this._drawMesh("plutoniumHalo", tx, 0, tz, t * 1.2, haloScale, 1.0, haloScale, [1, 1, 1], 0.45);
              this._drawMesh("plutoniumCore", tx, bob, tz, t * 1.8 + tx, 1.15, 1.15, 1.15, [1, 1, 1], pulse);
              this._drawMesh("plutoniumBeacon", tx, bob, tz, -t * 3.0 + tz, 1.15, 1.15, 1.15, [1, 1, 1], 0.25);
            }
            break;

          case TileType.CONTAINER: {
            const carryingPlutonium = this.anim.player.plutoniumGlow > 0.05;
            if (carryingPlutonium) {
              // ACTIVE COUNTDOWN MODE: Plutonium is picked up & timer is running!
              // Barrel illuminates with Mint-Emerald rings & floating target arrow!
              const activePulse = 0.20 + 0.20 * Math.sin(t * 10.5 + tx);
              const ringScale = 1.06 + 0.10 * Math.sin(t * 9.0 + tx);
              this._drawMesh(
                "containerVault",
                tx,
                0,
                tz,
                0,
                1.08,
                1.08,
                1.08,
                [0.95, 1.08, 0.98],
                activePulse
              );
              this._drawMesh(
                "containerActiveGlow",
                tx,
                0,
                tz,
                -t * 3.5,
                ringScale,
                1.08,
                ringScale,
                [1, 1, 1],
                0.65
              );
              const arrowBob = Math.sin(t * 9.5 + tx) * 0.14;
              const arrowScale = 1.18 + 0.10 * Math.sin(t * 9.5 + tx);
              this._drawMesh(
                "containerArrow",
                tx,
                arrowBob,
                tz,
                t * 3.8,
                arrowScale,
                arrowScale,
                arrowScale,
                [1, 1, 1],
                0.65
              );
            } else {
              // STANDBY MODE: Clean, calm white/light-grey barrel
              this._drawMesh(
                "containerVault",
                tx,
                0,
                tz,
                0,
                1.04,
                1.04,
                1.04,
                [1, 1, 1],
                0.0
              );
            }
            break;
          }

          case TileType.KEY:
            if (isVis) {
              const bob = Math.sin(t * 3.8 + tx) * 0.07;
              this._drawMesh("keyItem", tx, bob, tz, t * 2.1, 1.12, 1.12, 1.12, [1, 1, 1], 0.04);
            }
            break;

          case TileType.RADIATION_CAPSULE:
            if (isVis) {
              const bob = Math.sin(t * 3.5 + tz) * 0.07;
              this._drawMesh("capsuleItem", tx, bob, tz, t * 1.9, 1.12, 1.12, 1.12, [1, 1, 1], 0.04);
            }
            break;

          case TileType.SPADE:
            if (isVis) {
              const bob = Math.sin(t * 3.5 + tz) * 0.07;
              this._drawMesh("spadeItem", tx, bob, tz, t * 1.9, 1.12, 1.12, 1.12, [1, 1, 1], 0.04);
            }
            break;

          case TileType.INSULATING_MAT:
            if (isVis) {
              const bob = Math.sin(t * 3.0 + tx) * 0.04;
              this._drawMesh("matItem", tx, bob, tz, t * 1.2, 1.06, 1.06, 1.06, [1, 1, 1], 0.02);
            }
            break;

          case TileType.EXTRA_TIME:
            if (isVis) {
              const bob = Math.sin(t * 4.0 + tx) * 0.07;
              this._drawMesh("extraTimeItem", tx, bob, tz, t * 2.2, 1.10, 1.10, 1.10, [1, 1, 1], 0.05);
            }
            break;

          case TileType.MYSTERY_BOX:
            if (isVis) {
              const bob = Math.sin(t * 3.2 + tx) * 0.05;
              this._drawMesh("mysteryBox", tx, bob, tz, t * 1.1, 1.06, 1.06, 1.06, [1, 1, 1], 0.02);
            }
            break;

          case TileType.LOCKED_DOOR:
          case TileType.DOOR_MARKER_A:
            if (isVis) {
              this._drawMesh("lockedDoor", tx, 0, tz, 0, 1, 1, 1, [1, 1, 1], 0.02);
            }
            break;

          case TileType.LASER_DOOR_1A:
          case TileType.LASER_DOOR_1B:
          case TileType.LASER_DOOR_2A:
          case TileType.LASER_DOOR_2B: {
            // 1. Clean White North & South floor threshold rails
            this._drawMesh("laserPylons", tx, 0, tz, 0, 1, 1, 1, [1, 1, 1], 0.0);

            // Check exact hardware state (0 = SAFE/OPEN, 1..6 = DEADLY/CLOSING-OR-CLOSED)
            let rawClosure = 0;
            if (rawTile === TileType.LASER_DOOR_1A) rawClosure = ram[0x0587] & 0x07;
            else if (rawTile === TileType.LASER_DOOR_1B) rawClosure = ram[0x0588] & 0x07;
            else if (rawTile === TileType.LASER_DOOR_2A) rawClosure = ram[0x0589] & 0x07;
            else if (rawTile === TileType.LASER_DOOR_2B) rawClosure = ram[0x058a] & 0x07;

            if (rawClosure === 0) {
              // 100% OPEN & SAFE: Calm unobstructed corridor with white guide lines
              this._drawMesh("laserSafeOpen", tx, 0, tz, 0, 1, 1, 1, [1, 1, 1], 0.15);
            } else {
              // CLOSING OR CLOSED & DEADLY: Coral-Red warning strip + sliding White/Coral-Red barrier blocks
              this._drawMesh("laserDangerClosed", tx, 0, tz, 0, 1, 1, 1, [1, 1, 1], 0.35);
              const closure = Math.max(0.22, this.anim.laserIntensity[idx]);
              const northZ = tz - 0.36 + closure * 0.18;
              const southZ = tz + 0.36 - closure * 0.18;
              this._drawMesh("laserBeams", tx, 0, northZ, 0, 1.0, 1.0, closure, [1, 1, 1], 0.08);
              this._drawMesh("laserBeams", tx, 0, southZ, 0, 1.0, 1.0, closure, [1, 1, 1], 0.08);
            }
            break;
          }

          case TileType.WARP_PAD:
            this._drawMesh("warpPad", tx, 0, tz, t * 2.8, 1, 1, 1, [1, 1, 1], 0.06);
            break;

          case TileType.WARP_FRAME_LEFT:
          case TileType.WARP_FRAME_RIGHT:
            this._drawMesh("warpFrame", tx, 0, tz, 0, 1, 1, 1, [1, 1, 1], 0.02);
            break;

          case 18: // Original Atari Crumbly Block (0x12) dug with Spade
          case TileType.CRUMBLY_DIRT:
            if (isVis) {
              this._drawMesh("crumblyDirt", tx, 0, tz, (tx * 1.7 + tz * 2.3) % 6.28, 1, 1, 1, [1, 1, 1], 0.0);
            }
            break;

          case TileType.FORCEFIELD:
            if (isVis) {
              this._drawMesh("hazardField", tx, 0, tz, t * 3.2, 1, 1, 1, [1, 1, 1], 0.08);
            }
            break;

          case TileType.SKULL_HAZARD:
            if (isVis) {
              this._drawMesh("skullHazard", tx, 0, tz, Math.sin(t * 2.5 + tx) * 0.2, 1, 1, 1, [1, 1, 1], 0.06);
            }
            break;

          case TileType.EXIT_PORTAL: {
            const plutLeft = ram[SystemAddressMap.PLUTONIUM_REMAINING];
            const exitBoost = plutLeft === 0 ? 0.35 + 0.25 * Math.sin(t * 8.0) : 0.04;
            this._drawMesh("exitPortal", tx, 0, tz, t * 1.8, 1.10, 1.10, 1.10, [1, 1, 1], exitBoost);
            break;
          }

          default:
            if (isVis) {
              this._drawMesh("rockBlock", tx, 0, tz, 0, 1, 1, 1, wallTint, 0);
            }
            break;
        }
      }
    }

    // 2. Render Articulated 3D Astronaut Player (hidden while disintegrated in 3D explosion!)
    if (!this.anim.player.isExploding) {
      this._renderArticulatedPlayer(t);
    }

    // 3. Render Creepy Articulated 3D Alien Hunters (hidden if currently blasted apart!)
    for (let i = 0; i < this.anim.droids.length; i++) {
      const d = this.anim.droids[i];
      if (!d.active || d.explodedTimer > 0) continue;
      if (d.x < minTx - 1 || d.x > maxTx + 1 || d.z < minTz - 1 || d.z > maxTz + 1) continue;
      this._renderCreepyAlien(d, i, t);
    }

    // 4. Render 3D Tumbling Explosion Debris Chunks (Astronaut Helmet/Torso/Limbs, Alien Legs/Claws/Thorax, Door Gates, Shrapnel)
    for (let i = 0; i < this.anim.debrisChunks.length; i++) {
      const dc = this.anim.debrisChunks[i];
      const lifeRatio = 1.0 - dc.life / dc.maxLife;
      const s = dc.scale * Math.min(1.0, lifeRatio * 1.45);
      this._drawMesh3DRot(
        dc.meshName,
        dc.x,
        dc.y,
        dc.z,
        dc.rx,
        dc.ry,
        dc.rz,
        s,
        s,
        s,
        dc.color,
        0.55 * lifeRatio
      );
    }

    // 5. Render Volumetric 3D Plasma Fireballs
    for (let i = 0; i < this.anim.fireballs.length; i++) {
      const fb = this.anim.fireballs[i];
      const lifeRatio = 1.0 - fb.life / fb.maxLife;
      const s = fb.scale;
      this._drawMesh3DRot(
        "explosionFireball",
        fb.x,
        fb.y,
        fb.z,
        fb.rx,
        fb.ry,
        fb.rz,
        s,
        s * 0.85,
        s,
        fb.color,
        0.95 * lifeRatio
      );
    }

    // 6. Render 3D Particle Shards & Expanding Shockwave Torus Rings
    for (let i = 0; i < this.anim.particles.length; i++) {
      const p = this.anim.particles[i];
      const lifeRatio = 1.0 - p.life / p.maxLife;
      const s = p.scale * lifeRatio;
      this._drawMesh("particleShard", p.x, p.y, p.z, p.rot, s, s, s, p.color, 0.85);
    }

    for (let i = 0; i < this.anim.shockwaves.length; i++) {
      const sw = this.anim.shockwaves[i];
      const lifeRatio = 1.0 - sw.life / sw.maxLife;
      this._drawMesh(
        "shockwaveRing",
        sw.x,
        sw.y,
        sw.z,
        t * 2.0,
        sw.radius,
        lifeRatio * 0.9,
        sw.radius,
        sw.color,
        0.95
      );
    }
  }

  /**
   * Renders the articulated 3D Astronaut mesh (Torso, Helmet, Left/Right Arms & Legs).
   */
  _renderArticulatedPlayer(t) {
    const p = this.anim.player;
    const px = p.x;
    const pz = p.z;
    const baseY = p.bobY;
    const yaw = p.facingAngle;
    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);

    const suitTint =
      p.hurtFlash > 0.05
        ? [1.0, 0.35, 0.35]
        : p.teleportFlash > 0.05
          ? [0.45, 0.98, 1.0]
          : [1.0, 1.0, 1.0];
    const boost = Math.max(p.hurtFlash * 0.6, p.teleportFlash * 0.7, p.plutoniumGlow * 0.35);

    // 1. Grey Robot Torso & Backpack
    this._drawMesh("playerTorso", px, baseY + 0.44, pz, yaw, 1, 1, 1, suitTint, boost);

    // 2. Grey Robot Head with 3D Robot Face:
    // Tilted slightly upward (rx = -0.35) toward the bird's-eye camera and swiveled (headYaw)
    // so the robot's eyes, nose bridge, and vocoder mouth are always clearly visible!
    const headYaw = Math.sin(yaw) * 0.45 + Math.sin(t * 2.5) * 0.08;
    const headPitch = -0.35 + Math.cos(t * 3.0) * 0.03;
    this._drawMesh3DRot(
      "playerHead",
      px,
      baseY + 0.84,
      pz,
      headPitch,
      headYaw,
      0,
      1.05,
      1.05,
      1.05,
      suitTint,
      boost + 0.06
    );

    // 3. Articulated Arms & Legs with smooth walk-cycle swing
    const swing = Math.sin(p.walkCycle) * 0.48 * p.strideAmplitude;
    const strideZ = Math.sin(p.walkCycle) * 0.14 * p.strideAmplitude;
    const liftL = Math.max(0, Math.cos(p.walkCycle)) * 0.08 * p.strideAmplitude;
    const liftR = Math.max(0, -Math.cos(p.walkCycle)) * 0.08 * p.strideAmplitude;

    // Left & Right Legs
    const legOffsetX = 0.13;
    const lLegX = px - cosY * legOffsetX + sinY * strideZ;
    const lLegZ = pz + sinY * legOffsetX + cosY * strideZ;
    const rLegX = px + cosY * legOffsetX - sinY * strideZ;
    const rLegZ = pz - sinY * legOffsetX - cosY * strideZ;

    this._drawMesh("playerLimb", lLegX, baseY + 0.3 + liftL, lLegZ, yaw + swing * 0.3, 1, 1, 1, suitTint, boost);
    this._drawMesh("playerLimb", rLegX, baseY + 0.3 + liftR, rLegZ, yaw - swing * 0.3, 1, 1, 1, suitTint, boost);

    // Left & Right Arms (counter-swinging for natural human gait)
    const armOffsetX = 0.28;
    const armStride = -strideZ * 1.15;
    const lArmX = px - cosY * armOffsetX + sinY * armStride;
    const lArmZ = pz + sinY * armOffsetX + cosY * armStride;
    const rArmX = px + cosY * armOffsetX - sinY * armStride;
    const rArmZ = pz - sinY * armOffsetX - cosY * armStride;

    this._drawMesh("playerLimb", lArmX, baseY + 0.56, lArmZ, yaw - swing * 0.4, 0.88, 0.9, 0.88, suitTint, boost);
    this._drawMesh("playerLimb", rArmX, baseY + 0.56, rArmZ, yaw + swing * 0.4, 0.88, 0.9, 0.88, suitTint, boost);
  }

  /**
   * Renders a creepy, articulated 3D Alien Hunter:
   * - Type 0: Xenomorph-Arachnid Stalker (obsidian-crimson carapace, pulsing bio-sac abdomen,
   *   6 venom-green eyes, 6 scuttling spider legs in alternating tripod gait, and 2 snapping mandibles).
   * - Type 1: Eldritch Shadow-Reaper (hunched biomechanical horror with exposed toxic-green ribcage,
   *   horned Xenomorph cranium, 6 fast-scuttling spider legs, 2 slashing mantis scythe-claws, and whipping scorpion stinger tail).
   */
  _renderCreepyAlien(d, index, t) {
    const ax = d.x;
    const az = d.z;
    const isFast = d.type !== 0;

    // Predatory player-stalking: subtly orient toward the player when within hunting range
    let yaw = d.facingAngle;
    const p = this.anim.player;
    if (p) {
      const toPlayerX = p.x - ax;
      const toPlayerZ = p.z - az;
      const distToPlayer = Math.hypot(toPlayerX, toPlayerZ);
      if (distToPlayer > 0.1 && distToPlayer < 10.0) {
        const angleToPlayer = Math.atan2(toPlayerX, toPlayerZ);
        let diff = angleToPlayer - yaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        const stalkBlend = (1.0 - distToPlayer / 10.0) * 0.45;
        yaw += diff * stalkBlend;
      }
    }

    const fwdX = Math.sin(yaw);
    const fwdZ = Math.cos(yaw);
    const rightX = Math.cos(yaw);
    const rightZ = -Math.sin(yaw);

    const gaitFreq = isFast ? 24.0 : 17.0;
    const gaitPhaseBase = t * gaitFreq + index * 1.9;
    const scuttleBob = Math.abs(Math.sin(gaitPhaseBase)) * 0.04;
    const baseY = 0.15 + scuttleBob;
    const breathe = 1.0 + 0.05 * Math.sin(t * 9.0 + index);
    const pulseBoost = 0.12 + 0.12 * Math.sin(t * (isFast ? 14.0 : 8.5) + index);

    // 1. Render Compact Central Alien Thorax / Abdomen / Skull (Normal = Grau-in-Grau, Fast = Dunkelblau)
    if (!isFast) {
      this._drawMesh(
        "droidCore",
        ax,
        baseY,
        az,
        yaw,
        0.86 * breathe,
        0.86,
        0.86 / breathe,
        [1, 1, 1],
        pulseBoost
      );

      // 2. Snapping Mandible Pincers (Left & Right, Grau-in-Grau)
      const jawOpen = 0.10 + 0.28 * Math.abs(Math.sin(t * 10.5 + index * 1.3));
      const lJawX = ax - rightX * 0.075 + fwdX * 0.04;
      const lJawZ = az - rightZ * 0.075 + fwdZ * 0.04;
      const rJawX = ax + rightX * 0.075 + fwdX * 0.04;
      const rJawZ = az + rightZ * 0.075 + fwdZ * 0.04;
      this._drawMesh("alienMandible", lJawX, baseY, lJawZ, yaw - jawOpen, 0.88, 0.88, 0.88, [1, 1, 1], 0.18);
      this._drawMesh("alienMandible", rJawX, baseY, rJawZ, yaw + jawOpen, 0.88, 0.88, 0.88, [1, 1, 1], 0.18);
    } else {
      // Fast Alien Torso & Skull (Dunkelblau)
      this._drawMesh(
        "fastDroidBody",
        ax,
        baseY + 0.02,
        az,
        yaw,
        0.88 * breathe,
        0.88,
        0.88,
        [1, 1, 1],
        pulseBoost + 0.06
      );

      // 2. Slashing Scythe Claws (Left & Right, Dunkelblau)
      const slash = Math.sin(t * 15.0 + index) * 0.44;
      const lClawX = ax - rightX * 0.14 + fwdX * 0.03;
      const lClawZ = az - rightZ * 0.14 + fwdZ * 0.03;
      const rClawX = ax + rightX * 0.14 + fwdX * 0.03;
      const rClawZ = az + rightZ * 0.14 + fwdZ * 0.03;
      this._drawMesh("alienScytheClaw", lClawX, baseY + 0.02, lClawZ, yaw + 0.16 + slash, 0.88, 0.88, 0.88, [1, 1, 1], 0.25);
      this._drawMesh("alienScytheClaw", rClawX, baseY + 0.02, rClawZ, yaw - 0.16 - slash, 0.88, 0.88, 0.88, [1, 1, 1], 0.25);

      // 3. Whipping Scorpion Stinger Tail (Dunkelblau)
      const tailWhip = Math.sin(t * 12.5 + index * 0.7) * 0.38;
      this._drawMesh("alienTailStinger", ax, baseY + 0.03, az, yaw + tailWhip, 0.88, 0.88, 0.88, [1, 1, 1], 0.25);
    }

    // 4. 6 Compact Articulated Spider Legs in Alternating Tripod Gait (Normal = Grau-in-Grau, Fast = Dunkelblau)
    const zOffsets = [0.11, 0.0, -0.11];
    const spreadAngles = [-0.46, 0.0, 0.46];
    const legTint = isFast ? [0.24, 0.44, 0.86] : [0.92, 0.94, 0.97];

    for (let pair = 0; pair < 3; pair++) {
      const zOff = zOffsets[pair];
      const spread = spreadAngles[pair];

      // Tripod group A vs B (alternating phase by PI)
      const rPhase = gaitPhaseBase + (pair % 2 === 0 ? 0 : Math.PI);
      const lPhase = gaitPhaseBase + (pair % 2 === 0 ? Math.PI : 0);

      const rSwing = Math.sin(rPhase) * 0.34;
      const lSwing = Math.sin(lPhase) * 0.34;
      const rLift = Math.max(0, Math.cos(rPhase)) * 0.06;
      const lLift = Math.max(0, Math.cos(lPhase)) * 0.06;

      const rLegX = ax + rightX * 0.055 + fwdX * zOff;
      const rLegZ = az + rightZ * 0.055 + fwdZ * zOff;
      const lLegX = ax - rightX * 0.055 + fwdX * zOff;
      const lLegZ = az - rightZ * 0.055 + fwdZ * zOff;

      this._drawMesh(
        "alienSpiderLeg",
        rLegX,
        baseY + rLift,
        rLegZ,
        yaw + spread + rSwing,
        0.86,
        0.86,
        0.86,
        legTint,
        0.10
      );
      this._drawMesh(
        "alienSpiderLeg",
        lLegX,
        baseY + lLift,
        lLegZ,
        yaw + Math.PI - spread - lSwing,
        0.86,
        0.86,
        0.86,
        legTint,
        0.10
      );
    }
  }

  /**
   * Populates the 8 dynamic WebGL point lights around the player and nearby active emitters.
   */
  _populateDynamicPointLights(ram, t) {
    this.pointLightsFlat.fill(0);
    this.pointColorsFlat.fill(0);

    const p = this.anim.player;
    const carryingPlutonium = p.plutoniumGlow > 0.05;
    // Light 0: Player suit & plutonium backpack light (or blazing Explosion Flash Light!)
    if (p.isExploding) {
      this.pointLightsFlat[0] = (p.explosionX + p.colliderX) * 0.5;
      this.pointLightsFlat[1] = 1.65;
      this.pointLightsFlat[2] = (p.explosionZ + p.colliderZ) * 0.5;
      this.pointLightsFlat[3] = 11.5;
      this.pointColorsFlat[0] = 1.0;
      this.pointColorsFlat[1] = 0.65;
      this.pointColorsFlat[2] = 0.22;
    } else {
      this.pointLightsFlat[0] = p.x;
      this.pointLightsFlat[1] = 1.25;
      this.pointLightsFlat[2] = p.z;
      this.pointLightsFlat[3] = carryingPlutonium ? 7.2 : 6.0;

      if (carryingPlutonium) {
        this.pointColorsFlat[0] = 0.12;
        this.pointColorsFlat[1] = 1.0;
        this.pointColorsFlat[2] = 0.32;
      } else {
        this.pointColorsFlat[0] = 0.70;
        this.pointColorsFlat[1] = 0.74;
        this.pointColorsFlat[2] = 0.80;
      }
    }

    let lightSlot = 1;
    // Add nearest active droids as subtle cool grey (Normal) or deep blue (Fast) point lights
    for (let i = 0; i < this.anim.droids.length && lightSlot < 3; i++) {
      const d = this.anim.droids[i];
      if (!d.active) continue;
      if (Math.hypot(d.x - p.x, d.z - p.z) < 12.0) {
        const b4 = lightSlot * 4;
        const b3 = lightSlot * 3;
        this.pointLightsFlat[b4] = d.x;
        this.pointLightsFlat[b4 + 1] = 0.7;
        this.pointLightsFlat[b4 + 2] = d.z;
        this.pointLightsFlat[b4 + 3] = 2.8;
        if (d.type === 0) {
          this.pointColorsFlat[b3] = 0.55;
          this.pointColorsFlat[b3 + 1] = 0.58;
          this.pointColorsFlat[b3 + 2] = 0.64;
        } else {
          this.pointColorsFlat[b3] = 0.18;
          this.pointColorsFlat[b3 + 1] = 0.38;
          this.pointColorsFlat[b3 + 2] = 0.85;
        }
        lightSlot++;
      }
    }

    // Add nearby glowing Plutonium Cores, Active Container Barrels (when timer runs!), or Portals
    const minTx = Math.max(0, Math.floor(p.x - 11));
    const maxTx = Math.min(GridConfig.WIDTH - 1, Math.ceil(p.x + 11));
    const minTz = Math.max(0, Math.floor(p.z - 8));
    const maxTz = Math.min(GridConfig.HEIGHT - 1, Math.ceil(p.z + 8));

    for (let tz = minTz; tz <= maxTz && lightSlot < 8; tz++) {
      for (let tx = minTx; tx <= maxTx && lightSlot < 8; tx++) {
        const idx = tz * GridConfig.WIDTH + tx;
        const tile = ram[0x0b00 + idx] & 0x1f;
        if (carryingPlutonium && tile === TileType.CONTAINER) {
          // When carrying Plutonium & timer is running, Container Barrels emit a strong pulsing emerald beacon light!
          const b4 = lightSlot * 4;
          const b3 = lightSlot * 3;
          this.pointLightsFlat[b4] = tx;
          this.pointLightsFlat[b4 + 1] = 1.05;
          this.pointLightsFlat[b4 + 2] = tz;
          this.pointLightsFlat[b4 + 3] = 6.2 + 0.8 * Math.sin(t * 9.0 + tx);
          this.pointColorsFlat[b3] = 0.14;
          this.pointColorsFlat[b3 + 1] = 1.0;
          this.pointColorsFlat[b3 + 2] = 0.34;
          lightSlot++;
        } else if (tile === TileType.PLUTONIUM && this.anim.isTileVisuallyPresent(ram, tx, tz)) {
          const b4 = lightSlot * 4;
          const b3 = lightSlot * 3;
          this.pointLightsFlat[b4] = tx;
          this.pointLightsFlat[b4 + 1] = 0.95;
          this.pointLightsFlat[b4 + 2] = tz;
          this.pointLightsFlat[b4 + 3] = 5.6 + 0.6 * Math.sin(t * 6.5);
          this.pointColorsFlat[b3] = 0.12;
          this.pointColorsFlat[b3 + 1] = 1.0;
          this.pointColorsFlat[b3 + 2] = 0.32;
          lightSlot++;
        } else if (tile === TileType.WARP_PAD || tile === TileType.EXIT_PORTAL) {
          const b4 = lightSlot * 4;
          const b3 = lightSlot * 3;
          this.pointLightsFlat[b4] = tx;
          this.pointLightsFlat[b4 + 1] = 1.0;
          this.pointLightsFlat[b4 + 2] = tz;
          this.pointLightsFlat[b4 + 3] = 4.6;
          this.pointColorsFlat[b3] = 0.2;
          this.pointColorsFlat[b3 + 1] = 0.88;
          this.pointColorsFlat[b3 + 2] = 1.0;
          lightSlot++;
        }
      }
    }
  }

  // ===========================================================================
  // 3D Orbital Showcase Backdrop for Title / Features / Hall of Fame
  // ===========================================================================

  _render3DShowcaseBackdrop() {
    const gl = this.gl;
    const t = performance.now() * 0.001;
    this.anim.time = t;

    gl.viewport(0, 0, this.webglCanvas.width, this.webglCanvas.height);
    gl.clearColor(0.02, 0.04, 0.09, 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(this.program);

    const camRadius = 9.5;
    const eyeX = Math.sin(t * 0.32) * camRadius;
    const eyeY = 6.2 + Math.sin(t * 0.5) * 0.8;
    const eyeZ = Math.cos(t * 0.32) * camRadius;

    const aspect = this.webglCanvas.width / Math.max(1, this.webglCanvas.height);
    this._perspective(this.projMatrix, (42 * Math.PI) / 180, aspect, 0.5, 50.0);
    this._lookAt(this.viewMatrix, [eyeX, eyeY, eyeZ], [0, 0.4, 0], [0, 1, 0]);
    this._multiplyMat4(this.viewProjMatrix, this.projMatrix, this.viewMatrix);

    gl.uniformMatrix4fv(this.uniforms.uViewProj, false, this.viewProjMatrix);
    gl.uniform3f(this.uniforms.uCameraPos, eyeX, eyeY, eyeZ);
    gl.uniform3f(this.uniforms.uAmbientColor, 0.3, 0.38, 0.52);
    gl.uniform3f(this.uniforms.uSunDir, 0.4, 0.85, 0.35);
    gl.uniform3f(this.uniforms.uSunColor, 0.9, 0.95, 1.0);

    this.pointLightsFlat.fill(0);
    this.pointColorsFlat.fill(0);
    this.pointLightsFlat.set([0, 1.5, 0, 8.0, 3.0, 1.2, 3.0, 6.0], 0);
    this.pointColorsFlat.set([0.2, 1.0, 0.7, 0.9, 0.3, 1.0], 0);
    gl.uniform4fv(this.uniforms.uPointLights, this.pointLightsFlat);
    gl.uniform3fv(this.uniforms.uPointColors, this.pointColorsFlat);

    // Draw circular reactor platform in 3D
    for (let z = -5; z <= 5; z++) {
      for (let x = -5; x <= 5; x++) {
        const d = Math.hypot(x, z);
        if (d > 5.4) continue;
        this._drawMesh("floorTile", x, 0, z, 0, 1, 1, 1, [1, 1, 1], 0);
        if (d > 4.4) {
          this._drawMesh("wallBlock", x, 0, z, 0, 1, 1, 1, [0.7, 0.85, 1.0], 0.1);
        }
      }
    }

    // Centerpiece: Giant Rotating Plutonium Core + Radioactive Beacon + Prowling 3D Aliens
    this._drawMesh("warpPad", 0, 0, 0, t * 1.8, 1.8, 1.5, 1.8, [1, 1, 1], 0.35);
    this._drawMesh("plutoniumCore", 0, 0.25 + Math.sin(t * 3.0) * 0.1, 0, t * 2.2, 1.5, 1.5, 1.5, [1, 1, 1], 0.45);
    this._drawMesh("plutoniumBeacon", 0, 0.25 + Math.sin(t * 3.0) * 0.1, 0, -t * 3.2, 1.5, 1.5, 1.5, [1, 1, 1], 0.65);

    for (let i = 0; i < 4; i++) {
      const a = t * 1.1 + (i * Math.PI) / 2;
      const rx = Math.cos(a) * 3.1;
      const rz = Math.sin(a) * 3.1;
      this._renderCreepyAlien(
        { x: rx, z: rz, type: i % 2, facingAngle: a + Math.PI * 0.5 },
        i,
        t
      );
    }
  }

  // ===========================================================================
  // Low-Level WebGL Draw & Matrix Helpers
  // ===========================================================================

  _drawMesh(meshName, tx, ty, tz, rotY, sx, sy, sz, tint, emissiveBoost) {
    const mesh = this.gpuMeshes[meshName];
    if (!mesh) return;
    const gl = this.gl;

    const c = Math.cos(rotY);
    const s = Math.sin(rotY);
    const m = this.modelMatrix;
    m[0] = c * sx;  m[1] = 0;  m[2] = -s * sx; m[3] = 0;
    m[4] = 0;       m[5] = sy; m[6] = 0;       m[7] = 0;
    m[8] = s * sz;  m[9] = 0;  m[10] = c * sz; m[11] = 0;
    m[12] = tx;     m[13] = ty; m[14] = tz;    m[15] = 1;

    gl.uniformMatrix4fv(this.uniforms.uModel, false, m);
    gl.uniform3f(this.uniforms.uTint, tint[0], tint[1], tint[2]);
    gl.uniform1f(this.uniforms.uEmissiveBoost, emissiveBoost);

    gl.bindBuffer(gl.ARRAY_BUFFER, mesh.vbo);
    const stride = 10 * 4;
    gl.enableVertexAttribArray(this.attribs.aPosition);
    gl.vertexAttribPointer(this.attribs.aPosition, 3, gl.FLOAT, false, stride, 0);

    gl.enableVertexAttribArray(this.attribs.aNormal);
    gl.vertexAttribPointer(this.attribs.aNormal, 3, gl.FLOAT, false, stride, 3 * 4);

    gl.enableVertexAttribArray(this.attribs.aColor);
    gl.vertexAttribPointer(this.attribs.aColor, 3, gl.FLOAT, false, stride, 6 * 4);

    gl.enableVertexAttribArray(this.attribs.aEmissive);
    gl.vertexAttribPointer(this.attribs.aEmissive, 1, gl.FLOAT, false, stride, 9 * 4);

    gl.drawArrays(gl.TRIANGLES, 0, mesh.vertexCount);
  }

  /**
   * Draws a 3D mesh with full 3-axis Euler rotation (rx, ry, rz) for tumbling 3D explosion debris & fireballs.
   */
  _drawMesh3DRot(meshName, tx, ty, tz, rx, ry, rz, sx, sy, sz, tint, emissiveBoost) {
    const mesh = this.gpuMeshes[meshName];
    if (!mesh) return;
    const gl = this.gl;

    const cx = Math.cos(rx), sxr = Math.sin(rx);
    const cy = Math.cos(ry), syr = Math.sin(ry);
    const cz = Math.cos(rz), szr = Math.sin(rz);

    const m = this.modelMatrix;
    m[0] = cy * cz * sx;
    m[1] = (cx * szr + sxr * syr * cz) * sx;
    m[2] = (sxr * szr - cx * syr * cz) * sx;
    m[3] = 0;

    m[4] = -cy * szr * sy;
    m[5] = (cx * cz - sxr * syr * szr) * sy;
    m[6] = (sxr * cz + cx * syr * szr) * sy;
    m[7] = 0;

    m[8] = syr * sz;
    m[9] = -sxr * cy * sz;
    m[10] = cx * cy * sz;
    m[11] = 0;

    m[12] = tx;
    m[13] = ty;
    m[14] = tz;
    m[15] = 1;

    gl.uniformMatrix4fv(this.uniforms.uModel, false, m);
    gl.uniform3f(this.uniforms.uTint, tint[0], tint[1], tint[2]);
    gl.uniform1f(this.uniforms.uEmissiveBoost, emissiveBoost);

    gl.bindBuffer(gl.ARRAY_BUFFER, mesh.vbo);
    const stride = 10 * 4;
    gl.enableVertexAttribArray(this.attribs.aPosition);
    gl.vertexAttribPointer(this.attribs.aPosition, 3, gl.FLOAT, false, stride, 0);

    gl.enableVertexAttribArray(this.attribs.aNormal);
    gl.vertexAttribPointer(this.attribs.aNormal, 3, gl.FLOAT, false, stride, 3 * 4);

    gl.enableVertexAttribArray(this.attribs.aColor);
    gl.vertexAttribPointer(this.attribs.aColor, 3, gl.FLOAT, false, stride, 6 * 4);

    gl.enableVertexAttribArray(this.attribs.aEmissive);
    gl.vertexAttribPointer(this.attribs.aEmissive, 1, gl.FLOAT, false, stride, 9 * 4);

    gl.drawArrays(gl.TRIANGLES, 0, mesh.vertexCount);
  }

  _perspective(out, fovy, aspect, near, far) {
    const f = 1.0 / Math.tan(fovy * 0.5);
    const nf = 1.0 / (near - far);
    out.fill(0);
    out[0] = f / aspect;
    out[5] = f;
    out[10] = (far + near) * nf;
    out[11] = -1;
    out[14] = 2 * far * near * nf;
  }

  _lookAt(out, eye, center, up) {
    let zx = eye[0] - center[0];
    let zy = eye[1] - center[1];
    let zz = eye[2] - center[2];
    let len = Math.hypot(zx, zy, zz) || 1;
    zx /= len; zy /= len; zz /= len;

    let xx = up[1] * zz - up[2] * zy;
    let xy = up[2] * zx - up[0] * zz;
    let xz = up[0] * zy - up[1] * zx;
    len = Math.hypot(xx, xy, xz) || 1;
    xx /= len; xy /= len; xz /= len;

    const yx = zy * xz - zz * xy;
    const yy = zz * xx - zx * xz;
    const yz = zx * xy - zy * xx;

    out[0] = xx; out[1] = yx; out[2] = zx; out[3] = 0;
    out[4] = xy; out[5] = yy; out[6] = zy; out[7] = 0;
    out[8] = xz; out[9] = yz; out[10] = zz; out[11] = 0;
    out[12] = -(xx * eye[0] + xy * eye[1] + xz * eye[2]);
    out[13] = -(yx * eye[0] + yy * eye[1] + yz * eye[2]);
    out[14] = -(zx * eye[0] + zy * eye[1] + zz * eye[2]);
    out[15] = 1;
  }

  _multiplyMat4(out, a, b) {
    for (let c = 0; c < 4; c++) {
      for (let r = 0; r < 4; r++) {
        out[c * 4 + r] =
          a[0 * 4 + r] * b[c * 4 + 0] +
          a[1 * 4 + r] * b[c * 4 + 1] +
          a[2 * 4 + r] * b[c * 4 + 2] +
          a[3 * 4 + r] * b[c * 4 + 3];
      }
    }
  }
}


  // =========================================================================
  // Module: engine/InputController.js
  // =========================================================================
/**
 * src/engine/InputController.js
 * Clean Keyboard, Joystick & Atari Console Button Input Controller.
 */

const ATARI_AZ_KEYCODES = Object.freeze([
  0x3F, 0x15, 0x12, 0x3A, 0x2A, 0x38, 0x3D, 0x39, 0x0D, 0x01, 0x05, 0x00, 0x25,
  0x23, 0x08, 0x0A, 0x2F, 0x28, 0x3E, 0x2D, 0x0B, 0x10, 0x2E, 0x16, 0x2B, 0x17,
]);

const ATARI_09_KEYCODES = Object.freeze([
  0x32, 0x1F, 0x1E, 0x1A, 0x18, 0x1D, 0x1B, 0x33, 0x35, 0x30,
]);
class InputController {
  constructor(gameState) {
    this.state = gameState;
    this.pressedKeys = new Set();
    this.lastKeyCode = 0xFF;
    this.consoleState = 0x07;
    this.bindBrowserEvents();
  }

  isEditorModalActive() {
    if (typeof document === "undefined") return false;
    const modal = document.getElementById("editor-modal");
    return Boolean(modal && !modal.classList.contains("hidden"));
  }

  bindBrowserEvents() {
    if (typeof window === "undefined") return;

    window.addEventListener("keydown", (e) => {
      if (this.isEditorModalActive()) return;

      if (
        [
          "ArrowUp",
          "ArrowDown",
          "ArrowLeft",
          "ArrowRight",
          "Space",
          "F2",
          "F3",
          "F4",
        ].includes(e.code)
      ) {
        if (document.activeElement && document.activeElement.tagName !== "SELECT") {
          e.preventDefault();
        }
      }
      this.pressedKeys.add(e.code);

      if (e.code === "F2") {
        this.consoleState = 0x05; // SELECT
      } else if (e.code === "F3") {
        this.consoleState = 0x03; // OPTION
      } else if (e.code === "F4") {
        this.consoleState = 0x06; // START
      }

      // In-game special keys: P = Pause ($21), K = Abort Life ($3F)
      if (e.code === "KeyP") {
        this.lastKeyCode = 0x21;
        this.state.ram[SystemAddressMap.CH_KEY] = 0x21;
      } else if (e.code === "KeyK") {
        this.lastKeyCode = 0x3F;
        this.state.ram[SystemAddressMap.CH_KEY] = 0x3F;
      }

      // Hall of Fame ($8F08) keyboard name entry ($91C8..$923D)
      const dlAddr = this.state.displayListAddress;
      if (
        dlAddr === DisplayListAddress[ScreenMode.HALL_OF_FAME] &&
        this.state.ram[0x05D5] === 0
      ) {
        if (e.code === "Enter") {
          this.state.ram[SystemAddressMap.CH_KEY] = 0x0C;
        } else if (e.code === "Backspace") {
          this.state.ram[SystemAddressMap.CH_KEY] = 0x34;
        } else if (e.code === "Space") {
          this.state.ram[SystemAddressMap.CH_KEY] = 0x21;
        } else if (e.code.startsWith("Key") && e.code.length === 4) {
          const chIdx = e.code.charCodeAt(3) - 65;
          if (chIdx >= 0 && chIdx < 26) {
            this.state.ram[SystemAddressMap.CH_KEY] = ATARI_AZ_KEYCODES[chIdx];
          }
        } else if (e.code.startsWith("Digit") && e.code.length === 6) {
          const dIdx = e.code.charCodeAt(5) - 48;
          if (dIdx >= 0 && dIdx < 10) {
            this.state.ram[SystemAddressMap.CH_KEY] = ATARI_09_KEYCODES[dIdx];
          }
        }
      }
    });

    window.addEventListener("keyup", (e) => {
      this.pressedKeys.delete(e.code);
      if (e.code === "F2" || e.code === "F3" || e.code === "F4") {
        this.consoleState = 0x07;
      }
    });
  }

  readJoystickState() {
    let stick = 0x0F;
    if (this.pressedKeys.has("ArrowUp") || this.pressedKeys.has("KeyW")) stick &= ~0x01;
    if (this.pressedKeys.has("ArrowDown") || this.pressedKeys.has("KeyS")) stick &= ~0x02;
    if (this.pressedKeys.has("ArrowLeft") || this.pressedKeys.has("KeyA")) stick &= ~0x04;
    if (this.pressedKeys.has("ArrowRight") || this.pressedKeys.has("KeyD")) stick &= ~0x08;

    const strig =
      this.pressedKeys.has("Space") ||
      this.pressedKeys.has("ControlLeft") ||
      this.pressedKeys.has("ControlRight") ||
      this.pressedKeys.has("KeyZ") ||
      this.pressedKeys.has("KeyX")
        ? 0
        : 1;

    return { stick, strig, consol: this.consoleState & 0x07 };
  }

  updateHardwareInputRegisters() {
    const { stick, strig, consol } = this.readJoystickState();
    const ram = this.state.ram;
    ram[SystemAddressMap.STICK0] = stick;
    ram[0xD300] = (stick << 4) | (stick & 0x0F);
    ram[SystemAddressMap.STRIG0] = strig;
    ram[0xD010] = strig;
    ram[SystemAddressMap.CONSOL] = consol;
  }
}


  // =========================================================================
  // Module: engine/GameEngine.js
  // =========================================================================
/**
 * src/engine/GameEngine.js
 * Clean Game Execution Engine for Zone X.
 * Encapsulates screen lifecycle transitions, level unpacking, custom/bonus level injection,
 * VBI timing, automatic laser doors, enemy movement, and transition audio silencing.
 */

const INSTRUCTION_SET = Object.freeze({
  0x00: ["BRK", "imp", 1, 7], 0x01: ["ORA", "izx", 2, 6], 0x05: ["ORA", "zp", 2, 3],
  0x06: ["ASL", "zp", 2, 5],  0x08: ["PHP", "imp", 1, 3], 0x09: ["ORA", "imm", 2, 2],
  0x0A: ["ASL", "acc", 1, 2], 0x0D: ["ORA", "abs", 3, 4], 0x0E: ["ASL", "abs", 3, 6],
  0x10: ["BPL", "rel", 2, 2], 0x11: ["ORA", "izy", 2, 5], 0x15: ["ORA", "zpx", 2, 4],
  0x16: ["ASL", "zpx", 2, 6], 0x18: ["CLC", "imp", 1, 2], 0x19: ["ORA", "aby", 3, 4],
  0x1D: ["ORA", "abx", 3, 4], 0x1E: ["ASL", "abx", 3, 7], 0x20: ["JSR", "abs", 3, 6],
  0x21: ["AND", "izx", 2, 6], 0x24: ["BIT", "zp", 2, 3],  0x25: ["AND", "zp", 2, 3],
  0x26: ["ROL", "zp", 2, 5],  0x28: ["PLP", "imp", 1, 4], 0x29: ["AND", "imm", 2, 2],
  0x2A: ["ROL", "acc", 1, 2], 0x2C: ["BIT", "abs", 3, 4], 0x2D: ["AND", "abs", 3, 4],
  0x2E: ["ROL", "abs", 3, 6], 0x30: ["BMI", "rel", 2, 2], 0x31: ["AND", "izy", 2, 5],
  0x35: ["AND", "zpx", 2, 4], 0x36: ["ROL", "zpx", 2, 6], 0x38: ["SEC", "imp", 1, 2],
  0x39: ["AND", "aby", 3, 4], 0x3D: ["AND", "abx", 3, 4], 0x3E: ["ROL", "abx", 3, 7],
  0x40: ["RTI", "imp", 1, 6], 0x41: ["EOR", "izx", 2, 6], 0x45: ["EOR", "zp", 2, 3],
  0x46: ["LSR", "zp", 2, 5],  0x48: ["PHA", "imp", 1, 3], 0x49: ["EOR", "imm", 2, 2],
  0x4A: ["LSR", "acc", 1, 2], 0x4C: ["JMP", "abs", 3, 3], 0x4D: ["EOR", "abs", 3, 4],
  0x4E: ["LSR", "abs", 3, 6], 0x50: ["BVC", "rel", 2, 2], 0x51: ["EOR", "izy", 2, 5],
  0x55: ["EOR", "zpx", 2, 4], 0x56: ["LSR", "zpx", 2, 6], 0x58: ["CLI", "imp", 1, 2],
  0x59: ["EOR", "aby", 3, 4], 0x5D: ["EOR", "abx", 3, 4], 0x5E: ["LSR", "abx", 3, 7],
  0x60: ["RTS", "imp", 1, 6], 0x61: ["ADC", "izx", 2, 6], 0x65: ["ADC", "zp", 2, 3],
  0x66: ["ROR", "zp", 2, 5],  0x68: ["PLA", "imp", 1, 4], 0x69: ["ADC", "imm", 2, 2],
  0x6A: ["ROR", "acc", 1, 2], 0x6C: ["JMP", "ind", 3, 5], 0x6D: ["ADC", "abs", 3, 4],
  0x6E: ["ROR", "abs", 3, 6], 0x70: ["BVS", "rel", 2, 2], 0x71: ["ADC", "izy", 2, 5],
  0x75: ["ADC", "zpx", 2, 4], 0x76: ["ROR", "zpx", 2, 6], 0x78: ["SEI", "imp", 1, 2],
  0x79: ["ADC", "aby", 3, 4], 0x7D: ["ADC", "abx", 3, 4], 0x7E: ["ROR", "abx", 3, 7],
  0x81: ["STA", "izx", 2, 6], 0x84: ["STY", "zp", 2, 3],  0x85: ["STA", "zp", 2, 3],
  0x86: ["STX", "zp", 2, 3],  0x88: ["DEY", "imp", 1, 2], 0x8A: ["TXA", "imp", 1, 2],
  0x8C: ["STY", "abs", 3, 4], 0x8D: ["STA", "abs", 3, 4], 0x8E: ["STX", "abs", 3, 4],
  0x90: ["BCC", "rel", 2, 2], 0x91: ["STA", "izy", 2, 6], 0x94: ["STY", "zpx", 2, 4],
  0x95: ["STA", "zpx", 2, 4], 0x96: ["STX", "zpy", 2, 4], 0x98: ["TYA", "imp", 1, 2],
  0x99: ["STA", "aby", 3, 5], 0x9A: ["TXS", "imp", 1, 2], 0x9D: ["STA", "abx", 3, 5],
  0xA0: ["LDY", "imm", 2, 2], 0xA1: ["LDA", "izx", 2, 6], 0xA2: ["LDX", "imm", 2, 2],
  0xA4: ["LDY", "zp", 2, 3],  0xA5: ["LDA", "zp", 2, 3],  0xA6: ["LDX", "zp", 2, 3],
  0xA8: ["TAY", "imp", 1, 2], 0xA9: ["LDA", "imm", 2, 2], 0xAA: ["TAX", "imp", 1, 2],
  0xAC: ["LDY", "abs", 3, 4], 0xAD: ["LDA", "abs", 3, 4], 0xAE: ["LDX", "abs", 3, 4],
  0xB0: ["BCS", "rel", 2, 2], 0xB1: ["LDA", "izy", 2, 5], 0xB4: ["LDY", "zpx", 2, 4],
  0xB5: ["LDA", "zpx", 2, 4], 0xB6: ["LDX", "zpy", 2, 4], 0xB8: ["CLV", "imp", 1, 2],
  0xB9: ["LDA", "aby", 3, 4], 0xBA: ["TSX", "imp", 1, 2], 0xBC: ["LDY", "abx", 3, 4],
  0xBD: ["LDA", "abx", 3, 4], 0xBE: ["LDX", "aby", 3, 4], 0xC0: ["CPY", "imm", 2, 2],
  0xC1: ["CMP", "izx", 2, 6], 0xC4: ["CPY", "zp", 2, 3],  0xC5: ["CMP", "zp", 2, 3],
  0xC6: ["DEC", "zp", 2, 5],  0xC8: ["INY", "imp", 1, 2], 0xC9: ["CMP", "imm", 2, 2],
  0xCA: ["DEX", "imp", 1, 2], 0xCC: ["CPY", "abs", 3, 4], 0xCD: ["CMP", "abs", 3, 4],
  0xCE: ["DEC", "abs", 3, 6], 0xD0: ["BNE", "rel", 2, 2], 0xD1: ["CMP", "izy", 2, 5],
  0xD5: ["CMP", "zpx", 2, 4], 0xD6: ["DEC", "zpx", 2, 6], 0xD8: ["CLD", "imp", 1, 2],
  0xD9: ["CMP", "aby", 3, 4], 0xDD: ["CMP", "abx", 3, 4], 0xDE: ["DEC", "abx", 3, 7],
  0xE0: ["CPX", "imm", 2, 2], 0xE1: ["SBC", "izx", 2, 6], 0xE4: ["CPX", "zp", 2, 3],
  0xE5: ["SBC", "zp", 2, 3],  0xE6: ["INC", "zp", 2, 5],  0xE8: ["INX", "imp", 1, 2],
  0xE9: ["SBC", "imm", 2, 2], 0xEA: ["NOP", "imp", 1, 2], 0xEC: ["CPX", "abs", 3, 4],
  0xED: ["SBC", "abs", 3, 4], 0xEE: ["INC", "abs", 3, 6], 0xF0: ["BEQ", "rel", 2, 2],
  0xF1: ["SBC", "izy", 2, 5], 0xF5: ["SBC", "zpx", 2, 4], 0xF6: ["INC", "zpx", 2, 6],
  0xF8: ["SED", "imp", 1, 2], 0xF9: ["SBC", "aby", 3, 4], 0xFD: ["SBC", "abx", 3, 4],
  0xFE: ["INC", "abx", 3, 7],
});

const TRANSITION_ENTRY_POINTS = new Set([
  0x6054, // Title Screen Init
  0x60B3, // Exit Title -> Features Showcase
  0x9325, // Features Showcase Init
  0x6580, // Disable VBI / Exit Features -> In-Game
  0x60B9, // New Game Init
  0x60E5, // Zone Unpack Init
  0x6113, // Zone Load / Next Zone Init
  0x62D7, // Player Respawn After Life Loss
  0x6491, // Hall of Fame / Game Over Init
  0x654D, // Zone Exit Portal / Level Complete
]);
class GameEngine {
  constructor(gameState, assetBundle) {
    this.state = gameState;
    this.ram = gameState.ram;
    this.bundle = assetBundle;
    this.activeCustomZone = null;

    this.rom3c80 = null;
    if (assetBundle && assetBundle.ram_3c80_bfff_b64) {
      const binStr = atob(assetBundle.ram_3c80_bfff_b64);
      this.rom3c80 = new Uint8Array(binStr.length);
      for (let i = 0; i < binStr.length; i++) {
        this.rom3c80[i] = binStr.charCodeAt(i) & 0xFF;
      }
    }

    this.a = 0;
    this.x = 0;
    this.y = 0;
    this.sp = 0xFF;
    this.pc = 0x6000;
    this.flagC = 0;
    this.flagZ = 1;
    this.flagI = 0;
    this.flagD = 0;
    this.flagV = 0;
    this.flagN = 0;
    this.cycles = 0;
    this.stopped = false;
    this.rng = 0x1FFFF;
    this.hofInitialized = false;
    this.totalCycles = 0;
    this.frameCycles = 0;
    this.lastFrameTotalCycles = 27000;
    this.recordingPokey = false;
    this.pokeyEvents = [];
    this.transitionOccurred = false;
  }

  loadBaseBinary() {
    if (!this.rom3c80) return;
    for (let i = 0; i < this.rom3c80.length && 0x3C80 + i < 0xC000; i++) {
      this.ram[0x3C80 + i] = this.rom3c80[i];
    }

    for (let i = 0; i < 6; i++) {
      this.ram[0xCFFA + i] = 0x00;
      this.ram[0xFFFA + i] = 0xE4;
    }

    this.ram[0x00C0] = 0x22;
    this.ram[0x00C1] = 0x34;
    this.ram[0x00C2] = 0x80;
    this.ram[0x00C3] = 0x38;
    this.ram[0x3E99] = 0xEA;
    this.ram[0x7F90] = 0xEA;
    this.ram[0x96AD] = 0xEA;

    this.ram[0xE45C] = 0x60;
    this.ram[0xE462] = 0x60;
    this.ram[0xE465] = 0x60;

    this.ram[SystemAddressMap.CONSOL] = 0x07;
    this.ram[SystemAddressMap.STICK0] = 0x0F;
    this.ram[SystemAddressMap.STRIG0] = 0x01;
    this.ram[SystemAddressMap.CH_KEY] = 0xFF;
    this.silencePokeyAndSfx();

    for (let i = 0; i < 1024; i++) {
      this.ram[0x1800 + i] = this.ram[0x706C + i];
    }

    if (!this.hofInitialized) {
      this.hofInitialized = true;
      this.callSubroutine(0x8F36, 5000);
    }
  }

  silencePokeyAndSfx() {
    for (let i = 0; i < 16; i++) {
      this.ram[SystemAddressMap.POKEY_BASE + i] = 0x00;
    }
    this.ram[SystemAddressMap.POKEY_BASE + 0x0F] = 0x03;

    for (
      let addr = SystemAddressMap.SFX_STATE_START;
      addr <= SystemAddressMap.SFX_STATE_END;
      addr++
    ) {
      this.ram[addr] = 0x00;
    }

    this.pokeyEvents = [];
    if (this.recordingPokey) {
      for (let i = 0; i < 9; i++) {
        this.pokeyEvents.push({
          cycle: this.frameCycles,
          addr: SystemAddressMap.POKEY_BASE + i,
          val: 0x00,
        });
      }
    }
  }

  getP() {
    return (
      (this.flagN ? 0x80 : 0) |
      (this.flagV ? 0x40 : 0) |
      0x20 |
      (this.flagD ? 0x08 : 0) |
      (this.flagI ? 0x04 : 0) |
      (this.flagZ ? 0x02 : 0) |
      (this.flagC ? 0x01 : 0)
    );
  }

  setP(val) {
    this.flagN = val & 0x80 ? 1 : 0;
    this.flagV = val & 0x40 ? 1 : 0;
    this.flagD = val & 0x08 ? 1 : 0;
    this.flagI = val & 0x04 ? 1 : 0;
    this.flagZ = val & 0x02 ? 1 : 0;
    this.flagC = val & 0x01 ? 1 : 0;
  }

  setZN(val) {
    val &= 0xFF;
    this.flagZ = val === 0 ? 1 : 0;
    this.flagN = val & 0x80 ? 1 : 0;
  }

  push(val) {
    this.ram[0x0100 + (this.sp & 0xFF)] = val & 0xFF;
    this.sp = (this.sp - 1) & 0xFF;
  }

  pull() {
    this.sp = (this.sp + 1) & 0xFF;
    return this.ram[0x0100 + (this.sp & 0xFF)];
  }

  read8(addr) {
    addr &= 0xFFFF;
    if (addr === 0xD20A) {
      for (let i = 0; i < 8; i++) {
        const bit = ((this.rng & 1) ^ ((this.rng >> 5) & 1)) & 1;
        this.rng = (this.rng >> 1) | (bit << 16);
      }
      return this.rng & 0xFF;
    }
    if (addr === 0xD004) return (this.state.collisionP0PF ?? this.ram[0xD004]) & 0x0F;
    if (addr === 0xD005) return (this.state.collisionP1PF ?? this.ram[0xD005]) & 0x0F;
    if (addr === 0xD010) return this.ram[SystemAddressMap.STRIG0] & 0x01;
    if (addr === 0xD300) return this.ram[SystemAddressMap.STICK0] & 0x0F;
    if (addr === 0xD40B) return ((this.frameCycles / 228) | 0) & 0xFF;
    return this.ram[addr];
  }

  write8(addr, val) {
    addr &= 0xFFFF;
    val &= 0xFF;
    if (addr === 0xD01E) {
      this.state.collisionP0PF = 0;
      this.state.collisionP1PF = 0;
    } else if (this.recordingPokey && addr >= 0xD200 && addr <= 0xD20F) {
      this.pokeyEvents.push({
        cycle: this.frameCycles,
        addr,
        val,
      });
    }
    this.ram[addr] = val;
  }

  read16(addr) {
    return this.read8(addr) | (this.read8((addr + 1) & 0xFFFF) << 8);
  }

  resolveAddr(mode, pc) {
    const b1 = this.read8(pc + 1);
    switch (mode) {
      case "imm":
        return (pc + 1) & 0xFFFF;
      case "zp":
        return b1;
      case "zpx":
        return (b1 + this.x) & 0xFF;
      case "zpy":
        return (b1 + this.y) & 0xFF;
      case "abs":
        return b1 | (this.read8(pc + 2) << 8);
      case "abx":
        return ((b1 | (this.read8(pc + 2) << 8)) + this.x) & 0xFFFF;
      case "aby":
        return ((b1 | (this.read8(pc + 2) << 8)) + this.y) & 0xFFFF;
      case "izx": {
        const zp = (b1 + this.x) & 0xFF;
        return this.read8(zp) | (this.read8((zp + 1) & 0xFF) << 8);
      }
      case "izy": {
        const base = this.read8(b1) | (this.read8((b1 + 1) & 0xFF) << 8);
        return (base + this.y) & 0xFFFF;
      }
      case "ind": {
        const ptr = b1 | (this.read8(pc + 2) << 8);
        const hiAddr = (ptr & 0xFF00) | ((ptr + 1) & 0xFF);
        return this.read8(ptr) | (this.read8(hiAddr) << 8);
      }
      case "rel": {
        const rel = b1 >= 128 ? b1 - 256 : b1;
        return (pc + 2 + rel) & 0xFFFF;
      }
      default:
        return 0;
    }
  }

  step() {
    if (this.stopped) return 0;
    const pc = this.pc;

    if (TRANSITION_ENTRY_POINTS.has(pc)) {
      this.silencePokeyAndSfx();
      this.transitionOccurred = true;
    }

    if (pc === 0xE45C) {
      if (this.a === 0x07) {
        this.ram[0x0224] = this.y & 0xFF;
        this.ram[0x0225] = this.x & 0xFF;
      } else if (this.a === 0x06) {
        this.ram[0x0222] = this.y & 0xFF;
        this.ram[0x0223] = this.x & 0xFF;
      }
      const lo = this.pull();
      const hi = this.pull();
      this.pc = (((hi << 8) | lo) + 1) & 0xFFFF;
      this.cycles += 6;
      return 6;
    }

    if (pc === 0xE462 || pc === 0xE465) {
      if (pc === 0xE465) {
        this.silencePokeyAndSfx();
      }
      const lo = this.pull();
      const hi = this.pull();
      this.pc = (((hi << 8) | lo) + 1) & 0xFFFF;
      this.cycles += 6;
      return 6;
    }

    const op = this.read8(pc);
    const entry = INSTRUCTION_SET[op];
    if (!entry) {
      this.pc = (pc + 1) & 0xFFFF;
      this.cycles += 2;
      return 2;
    }

    const [mnem, mode, length, baseCycles] = entry;
    const addr = mode !== "imp" && mode !== "acc" ? this.resolveAddr(mode, pc) : 0;
    this.pc = (pc + length) & 0xFFFF;
    this.cycles += baseCycles;
    this.totalCycles += baseCycles;
    this.frameCycles += baseCycles;

    switch (mnem) {
      case "LDA":
        this.a = this.read8(addr);
        this.setZN(this.a);
        break;
      case "LDX":
        this.x = this.read8(addr);
        this.setZN(this.x);
        break;
      case "LDY":
        this.y = this.read8(addr);
        this.setZN(this.y);
        break;
      case "STA":
        this.write8(addr, this.a);
        break;
      case "STX":
        this.write8(addr, this.x);
        break;
      case "STY":
        this.write8(addr, this.y);
        break;
      case "TAX":
        this.x = this.a;
        this.setZN(this.x);
        break;
      case "TAY":
        this.y = this.a;
        this.setZN(this.y);
        break;
      case "TXA":
        this.a = this.x;
        this.setZN(this.a);
        break;
      case "TYA":
        this.a = this.y;
        this.setZN(this.a);
        break;
      case "TSX":
        this.x = this.sp;
        this.setZN(this.x);
        break;
      case "TXS":
        this.sp = this.x;
        break;
      case "INX":
        this.x = (this.x + 1) & 0xFF;
        this.setZN(this.x);
        break;
      case "INY":
        this.y = (this.y + 1) & 0xFF;
        this.setZN(this.y);
        break;
      case "DEX":
        this.x = (this.x - 1) & 0xFF;
        this.setZN(this.x);
        break;
      case "DEY":
        this.y = (this.y - 1) & 0xFF;
        this.setZN(this.y);
        break;
      case "INC": {
        const v = (this.read8(addr) + 1) & 0xFF;
        this.write8(addr, v);
        this.setZN(v);
        break;
      }
      case "DEC": {
        const v = (this.read8(addr) - 1) & 0xFF;
        this.write8(addr, v);
        this.setZN(v);
        break;
      }
      case "AND":
        this.a &= this.read8(addr);
        this.setZN(this.a);
        break;
      case "ORA":
        this.a |= this.read8(addr);
        this.setZN(this.a);
        break;
      case "EOR":
        this.a ^= this.read8(addr);
        this.setZN(this.a);
        break;
      case "BIT": {
        const v = this.read8(addr);
        this.flagZ = (this.a & v) === 0 ? 1 : 0;
        this.flagN = v & 0x80 ? 1 : 0;
        this.flagV = v & 0x40 ? 1 : 0;
        break;
      }
      case "CMP":
        this.compare(this.a, this.read8(addr));
        break;
      case "CPX":
        this.compare(this.x, this.read8(addr));
        break;
      case "CPY":
        this.compare(this.y, this.read8(addr));
        break;
      case "ADC":
        this.adc(this.read8(addr));
        break;
      case "SBC":
        this.sbc(this.read8(addr));
        break;
      case "ASL":
        if (mode === "acc") {
          this.flagC = (this.a >> 7) & 1;
          this.a = (this.a << 1) & 0xFF;
          this.setZN(this.a);
        } else {
          let v = this.read8(addr);
          this.flagC = (v >> 7) & 1;
          v = (v << 1) & 0xFF;
          this.write8(addr, v);
          this.setZN(v);
        }
        break;
      case "LSR":
        if (mode === "acc") {
          this.flagC = this.a & 1;
          this.a = (this.a >> 1) & 0xFF;
          this.setZN(this.a);
        } else {
          let v = this.read8(addr);
          this.flagC = v & 1;
          v = (v >> 1) & 0xFF;
          this.write8(addr, v);
          this.setZN(v);
        }
        break;
      case "ROL":
        if (mode === "acc") {
          const oldC = this.flagC;
          this.flagC = (this.a >> 7) & 1;
          this.a = ((this.a << 1) | oldC) & 0xFF;
          this.setZN(this.a);
        } else {
          let v = this.read8(addr);
          const oldC = this.flagC;
          this.flagC = (v >> 7) & 1;
          v = ((v << 1) | oldC) & 0xFF;
          this.write8(addr, v);
          this.setZN(v);
        }
        break;
      case "ROR":
        if (mode === "acc") {
          const oldC = this.flagC;
          this.flagC = this.a & 1;
          this.a = ((this.a >> 1) | (oldC << 7)) & 0xFF;
          this.setZN(this.a);
        } else {
          let v = this.read8(addr);
          const oldC = this.flagC;
          this.flagC = v & 1;
          v = ((v >> 1) | (oldC << 7)) & 0xFF;
          this.write8(addr, v);
          this.setZN(v);
        }
        break;
      case "PHA":
        this.push(this.a);
        break;
      case "PLA":
        this.a = this.pull();
        this.setZN(this.a);
        break;
      case "PHP":
        this.push(this.getP() | 0x10);
        break;
      case "PLP":
        this.setP(this.pull());
        break;
      case "CLC":
        this.flagC = 0;
        break;
      case "SEC":
        this.flagC = 1;
        break;
      case "CLI":
        this.flagI = 0;
        break;
      case "SEI":
        this.flagI = 1;
        break;
      case "CLV":
        this.flagV = 0;
        break;
      case "CLD":
        this.flagD = 0;
        break;
      case "SED":
        this.flagD = 1;
        break;
      case "JMP":
        this.pc = addr;
        break;
      case "JSR": {
        const ret = (this.pc - 1) & 0xFFFF;
        this.push((ret >> 8) & 0xFF);
        this.push(ret & 0xFF);
        this.pc = addr;
        break;
      }
      case "RTS": {
        const lo = this.pull();
        const hi = this.pull();
        this.pc = (((hi << 8) | lo) + 1) & 0xFFFF;
        break;
      }
      case "RTI": {
        this.setP(this.pull());
        const lo = this.pull();
        const hi = this.pull();
        this.pc = (hi << 8) | lo;
        break;
      }
      case "BCC":
        if (!this.flagC) this.pc = addr;
        break;
      case "BCS":
        if (this.flagC) this.pc = addr;
        break;
      case "BEQ":
        if (this.flagZ) this.pc = addr;
        break;
      case "BNE":
        if (!this.flagZ) this.pc = addr;
        break;
      case "BMI":
        if (this.flagN) this.pc = addr;
        break;
      case "BPL":
        if (!this.flagN) this.pc = addr;
        break;
      case "BVC":
        if (!this.flagV) this.pc = addr;
        break;
      case "BVS":
        if (this.flagV) this.pc = addr;
        break;
      case "NOP":
        break;
      case "BRK":
        this.stopped = true;
        break;
    }

    return baseCycles;
  }

  compare(reg, val) {
    const diff = reg - val;
    this.flagC = reg >= val ? 1 : 0;
    this.setZN(diff & 0xFF);
  }

  adc(v) {
    if (this.flagD) {
      let lo = (this.a & 0x0F) + (v & 0x0F) + this.flagC;
      let cLo = 0;
      if (lo > 9) {
        lo += 6;
        cLo = 1;
      }
      let hi = (this.a >> 4) + (v >> 4) + cLo;
      let cHi = 0;
      if (hi > 9) {
        hi += 6;
        cHi = 1;
      }
      this.flagC = cHi;
      this.a = ((hi & 0x0F) << 4) | (lo & 0x0F);
      this.setZN(this.a);
    } else {
      const sum = this.a + v + this.flagC;
      this.flagV = (~(this.a ^ v) & (this.a ^ sum) & 0x80) !== 0 ? 1 : 0;
      this.flagC = sum > 0xFF ? 1 : 0;
      this.a = sum & 0xFF;
      this.setZN(this.a);
    }
  }

  sbc(v) {
    if (this.flagD) {
      const borrow = this.flagC ? 0 : 1;
      let lo = (this.a & 0x0F) - (v & 0x0F) - borrow;
      let bLo = 0;
      if (lo < 0) {
        lo -= 6;
        bLo = 1;
      }
      let hi = (this.a >> 4) - (v >> 4) - bLo;
      let bHi = 0;
      if (hi < 0) {
        hi -= 6;
        bHi = 1;
      }
      this.flagC = bHi ? 0 : 1;
      this.a = ((hi & 0x0F) << 4) | (lo & 0x0F);
      this.setZN(this.a);
    } else {
      const diff = this.a - v - (this.flagC ? 0 : 1);
      this.flagV = ((this.a ^ v) & (this.a ^ diff) & 0x80) !== 0 ? 1 : 0;
      this.flagC = diff < 0 ? 0 : 1;
      this.a = diff & 0xFF;
      this.setZN(this.a);
    }
  }

  callSubroutine(targetAddr, maxSteps = 200000) {
    const savedA = this.a;
    const savedX = this.x;
    const savedY = this.y;
    const savedP = this.getP();
    const savedPC = this.pc;
    const savedSP = this.sp;

    const ret = (0xE462 - 1) & 0xFFFF;
    this.push((ret >> 8) & 0xFF);
    this.push(ret & 0xFF);
    this.pc = targetAddr & 0xFFFF;
    this.stopped = false;

    let steps = 0;
    while (!this.stopped && this.sp !== savedSP && steps < maxSteps) {
      this.step();
      steps++;
    }

    this.a = savedA;
    this.x = savedX;
    this.y = savedY;
    this.setP(savedP);
    this.pc = savedPC;
    this.sp = savedSP;
    this.stopped = false;
    return steps;
  }

  syncShadowRegisters() {
    this.ram[0xD400] = this.ram[0x022F];
    this.ram[0xD402] = this.ram[SystemAddressMap.DLIST_PTR_LO];
    this.ram[0xD403] = this.ram[SystemAddressMap.DLIST_PTR_HI];
    this.ram[0xD409] = this.ram[0x02F4];
    this.ram[0xD01B] = this.ram[0x026F];
    for (let i = 0; i < 4; i++) {
      this.ram[0xD012 + i] = this.ram[0x02C0 + i];
    }
    for (let i = 0; i < 5; i++) {
      this.ram[0xD016 + i] = this.ram[SystemAddressMap.COLOR0_SHADOW + i];
    }
  }

  runVbi() {
    const nmiEn = this.ram[0xD40E];
    if ((nmiEn & 0x40) === 0) {
      this.syncShadowRegisters();
      return;
    }
    const vbiAddr = this.ram[0x0224] | (this.ram[0x0225] << 8);
    if (vbiAddr !== 0 && vbiAddr !== 0xE462) {
      this.callSubroutine(vbiAddr, 30000);
    }
    this.syncShadowRegisters();
  }

  runFrame(mainCycles = 23500) {
    this.frameCycles = 0;
    this.pokeyEvents = [];
    this.recordingPokey = true;
    this.transitionOccurred = false;

    const prevZoneIdx = this.ram[SystemAddressMap.SELECTED_ZONE_IDX];
    let used = 0;
    let guard = 0;
    while (!this.stopped && used < mainCycles && guard < 25000) {
      if (this.pc === 0x60E5) {
        let unpackSteps = 0;
        while (!this.stopped && this.pc !== 0x6447 && unpackSteps < 1000000) {
          this.step();
          unpackSteps++;
        }
        this.state.collisionP0PF = 0;
        this.state.collisionP1PF = 0;
        if (this.activeCustomZone && this.ram[SystemAddressMap.SELECTED_ZONE_IDX] === prevZoneIdx) {
          this.applyCustomZoneOverlay(this.activeCustomZone);
        } else {
          this.activeCustomZone = null;
        }
        break;
      }
      if (this.pc === 0x62D7 && this.activeCustomZone) {
        let respawnSteps = 0;
        while (!this.stopped && this.pc !== 0x6447 && respawnSteps < 50000) {
          this.step();
          respawnSteps++;
        }
        this.state.collisionP0PF = 0;
        this.state.collisionP1PF = 0;
        if (Array.isArray(this.activeCustomZone.colors) && this.activeCustomZone.colors.length >= 4) {
          for (let i = 0; i < 4; i++) {
            this.ram[SystemAddressMap.COLOR0_SHADOW + i] = this.activeCustomZone.colors[i] & 0xFF;
          }
        }
        const zNum = this.activeCustomZone.zone || 13;
        const bcdZone = ((((zNum / 10) | 0) << 4) | (zNum % 10)) & 0xFF;
        this.ram[SystemAddressMap.HUD_ZONE_BCD] = bcdZone;
        this.ram[SystemAddressMap.ACTIVE_ZONE_BCD] = bcdZone;
        break;
      }
      used += this.step();
      guard++;
    }
    this.runVbi();

    this.recordingPokey = false;
    this.lastFrameTotalCycles = Math.max(1, this.frameCycles);
  }

  startZone(zoneNumber = 1, optionLevel = 1, resetLivesAndScore = true) {
    this.activeCustomZone = null;
    this.loadBaseBinary();
    const zIdx = Math.max(0, Math.min(11, (zoneNumber | 0) - 1));
    const diffIdx = Math.max(0, Math.min(2, (optionLevel | 0) - 1));
    const bcdZone = ((((zIdx + 1) / 10) | 0) << 4) | ((zIdx + 1) % 10);

    this.ram[SystemAddressMap.SELECTED_ZONE_IDX] = zIdx;
    this.ram[SystemAddressMap.ACTIVE_ZONE_IDX] = zIdx;
    this.ram[SystemAddressMap.INTERNAL_ROM_ZONE_IDX] = this.ram[0xA3CC + zIdx];
    this.ram[SystemAddressMap.HUD_ZONE_BCD] = bcdZone;
    this.ram[SystemAddressMap.ACTIVE_ZONE_BCD] = bcdZone;
    this.ram[SystemAddressMap.SELECTED_DIFFICULTY] = diffIdx;
    this.ram[SystemAddressMap.ACTIVE_DIFFICULTY] = diffIdx;
    this.ram[0x05A9] = 0x00;

    this.sp = 0xFF;
    this.stopped = false;
    this.pc = resetLivesAndScore ? 0x60B9 : 0x60E5;

    let steps = 0;
    while (!this.stopped && this.pc !== 0x6447 && steps < 1000000) {
      this.step();
      steps++;
    }
    this.state.collisionP0PF = 0;
    this.state.collisionP1PF = 0;
    this.silencePokeyAndSfx();
    this.ram[SystemAddressMap.DOOR_TIMER_A] = 0x16;
    this.ram[SystemAddressMap.DOOR_TIMER_B] = 0x0C;
    this.runVbi();
    this.runVbi();
  }

  startCustomZone(zoneData, optionLevel = 1, resetLivesAndScore = false) {
    this.startZone(1, optionLevel, resetLivesAndScore);
    this.activeCustomZone = zoneData;
    this.applyCustomZoneOverlay(zoneData);
  }

  applyCustomZoneOverlay(zoneData) {
    if (!zoneData || !zoneData.playfield_bytes) return;
    const W = GridConfig.WIDTH;
    const H = GridConfig.HEIGHT;

    for (let r = 0; r < 64; r++) {
      const rowBase = 0x1C00 + r * GridConfig.PLAYFIELD_ROW_STRIDE;
      this.ram[rowBase + 0] = 0x81;
      this.ram[rowBase + 1] = 0x81;
      this.ram[rowBase + 126] = 0x81;
      this.ram[rowBase + 127] = 0x81;
    }

    const writeTileToRam = (tx, ty, tileId) => {
      if (tx < 0 || tx >= W || ty < 0 || ty >= H) return;
      const t = tileId & 0x1F;
      this.ram[0x0B00 + ty * W + tx] = t;
      const mb = 0x6D42 + t * 4;
      const charCol = (tx + 1) * 2;
      const r0 = 0x1C00 + ty * 2 * GridConfig.PLAYFIELD_ROW_STRIDE + charCol;
      const r1 = 0x1C00 + (ty * 2 + 1) * GridConfig.PLAYFIELD_ROW_STRIDE + charCol;
      this.ram[r0] = this.ram[mb];
      this.ram[r0 + 1] = this.ram[mb + 1];
      this.ram[r1] = this.ram[mb + 2];
      this.ram[r1 + 1] = this.ram[mb + 3];
    };

    let plutoniumCount = 0;
    let containerCount = 0;
    let doorCount = 0;
    const robots = [];

    for (let ty = 0; ty < H; ty++) {
      for (let tx = 0; tx < W; tx++) {
        const rawTile = zoneData.playfield_bytes[ty * W + tx] & 0x1F;
        if (rawTile === TileType.ALIEN_DROID_NORMAL || rawTile === TileType.ALIEN_DROID_FAST) {
          writeTileToRam(tx, ty, TileType.FLOOR);
          robots.push({
            x: tx,
            y: ty,
            type: rawTile === TileType.ALIEN_DROID_NORMAL ? 0 : 1,
          });
        } else {
          writeTileToRam(tx, ty, rawTile);
          if (rawTile === TileType.PLUTONIUM) plutoniumCount++;
          else if (rawTile === TileType.CONTAINER) containerCount++;
          else if (rawTile === TileType.DOOR_MARKER_A || rawTile === TileType.LOCKED_DOOR) {
            doorCount++;
          }
        }
      }
    }

    const px = zoneData.player_start ? zoneData.player_start.x : 30;
    const py = zoneData.player_start ? zoneData.player_start.y : 15;
    const ex = zoneData.exit_pos ? zoneData.exit_pos.x : 31;
    const ey = zoneData.exit_pos ? zoneData.exit_pos.y : 15;

    writeTileToRam(px, py, TileType.PLAYER_START);
    writeTileToRam(ex, ey, TileType.EXIT_PORTAL);

    const startOffset = (py * W + px) & 0xFFFF;
    const exitOffset = (ey * W + ex) & 0xFFFF;
    const charX = ((px + 1) * 2) & 0xFF;
    const charY = (py * 2) & 0xFF;

    const lmsX = charX < 0x16 ? 0 : Math.min(0x54, charX - 0x14);
    const lmsY = charY < 0x0C ? 0 : Math.min(0x28, charY - 0x0A);
    const hpos = (40 + (charX - lmsX) * 4) & 0xFF;
    const pmgY = (32 + (charY - lmsY) * 8) & 0xFF;

    this.ram[0x05B4] = startOffset & 0xFF;
    this.ram[0x05B5] = (startOffset >> 8) & 0xFF;
    this.ram[0x05B6] = hpos;
    this.ram[0x05B7] = pmgY;
    this.ram[0x05B8] = exitOffset & 0xFF;
    this.ram[0x05B9] = (exitOffset >> 8) & 0xFF;

    const exitScr = (0x1C00 + ey * 2 * GridConfig.PLAYFIELD_ROW_STRIDE + (ex + 1) * 2) & 0xFFFF;
    this.ram[0x05BA] = exitScr & 0xFF;
    this.ram[0x05BB] = (exitScr >> 8) & 0xFF;

    this.ram[0x055B] = startOffset & 0xFF;
    this.ram[0x055C] = (startOffset >> 8) & 0xFF;
    this.ram[0x055D] = hpos;
    this.ram[0xD000] = hpos;
    this.ram[0xD001] = hpos;
    this.ram[0x055E] = pmgY;
    this.ram[SystemAddressMap.PLAYER_CHAR_X] = charX;
    this.ram[SystemAddressMap.PLAYER_CHAR_Y] = charY;
    this.ram[0x0568] = 0x00;
    this.ram[0x056B] = 0x08;
    this.ram[0x056C] = 0x00;
    this.ram[SystemAddressMap.HSCROL] = 0x08;
    this.ram[SystemAddressMap.VSCROL] = 0x00;

    this.ram[SystemAddressMap.PLUTONIUM_REMAINING] = Math.max(1, plutoniumCount);
    this.ram[SystemAddressMap.CONTAINERS_REMAINING] = Math.max(1, containerCount);
    this.ram[SystemAddressMap.DOOR_COUNT] = doorCount & 0xFF;
    this.ram[0x05C1] = 0x09;

    if (Array.isArray(zoneData.colors) && zoneData.colors.length >= 4) {
      for (let i = 0; i < 4; i++) {
        this.ram[SystemAddressMap.COLOR0_SHADOW + i] = zoneData.colors[i] & 0xFF;
      }
    }

    for (let i = 0; i < 0x0300; i++) {
      this.ram[0x0600 + i] = 0;
    }
    this.ram[0x05A3] = 0x00;
    this.ram[0x05A4] = 0x00;
    this.ram[0x05A5] = 0xFF;
    this.ram[0x05A6] = 0xFF;
    const maxRobots = Math.min(GridConfig.MAX_MOVING_ENEMIES, robots.length);
    this.ram[SystemAddressMap.ACTIVE_ROBOT_COUNT] = maxRobots;
    for (let i = 0; i < maxRobots; i++) {
      const r = robots[i];
      const base = 0x0600 + i * 8;
      const rCharX = ((r.x + 1) * 2) & 0xFF;
      const rCharY = (r.y * 2) & 0xFF;
      const scrPtr = (0x1C00 + rCharY * GridConfig.PLAYFIELD_ROW_STRIDE + rCharX) & 0xFFFF;
      const etype = r.type & 1;

      this.ram[base + 0] = etype;
      this.ram[base + 1] = 1;
      this.ram[base + 2] = 0xFF;
      this.ram[base + 3] = rCharX;
      this.ram[base + 4] = rCharY;
      this.ram[base + 5] = scrPtr & 0xFF;
      this.ram[base + 6] = (scrPtr >> 8) & 0xFF;
      this.ram[base + 7] = 0;

      const cBase = etype === 0 ? 0xC8 : 0x4C;
      this.ram[scrPtr] = cBase;
      this.ram[scrPtr + 1] = cBase + 1;
      this.ram[scrPtr + 128] = cBase + 2;
      this.ram[scrPtr + 129] = cBase + 3;
    }

    const warps = Array.isArray(zoneData.warps) ? zoneData.warps : [];
    const internalZ = this.ram[SystemAddressMap.INTERNAL_ROM_ZONE_IDX] & 0x0F;
    const warpTableAddr = 0x0900;
    this.ram[0xA3D8 + internalZ * 2] = warpTableAddr & 0xFF;
    this.ram[0xA3D8 + internalZ * 2 + 1] = (warpTableAddr >> 8) & 0xFF;
    this.ram[SystemAddressMap.WARP_COUNT] = warps.length & 0xFF;

    for (let w = 0; w < warps.length && w < GridConfig.MAX_WARP_GATES; w++) {
      const wp = warps[w];
      const sOff = (wp.src_y * W + wp.src_x) & 0xFFFF;
      const dOff = (wp.dst_y * W + wp.dst_x) & 0xFFFF;
      const dCharX = ((wp.dst_x + 1) * 2) & 0xFF;
      const dCharY = (wp.dst_y * 2) & 0xFF;
      const dLmsX = dCharX < 0x16 ? 0 : Math.min(0x54, dCharX - 0x14);
      const dLmsY = dCharY < 0x0C ? 0 : Math.min(0x28, dCharY - 0x0A);
      const dHpos = (40 + (dCharX - dLmsX) * 4) & 0xFF;
      const dPmgY = (32 + (dCharY - dLmsY) * 8) & 0xFF;

      const p = warpTableAddr + w * 6;
      this.ram[p + 0] = sOff & 0xFF;
      this.ram[p + 1] = (sOff >> 8) & 0xFF;
      this.ram[p + 2] = dOff & 0xFF;
      this.ram[p + 3] = (dOff >> 8) & 0xFF;
      this.ram[p + 4] = dHpos;
      this.ram[p + 5] = dPmgY;
    }

    const zNum = zoneData.zone || 13;
    const bcdZone = ((((zNum / 10) | 0) << 4) | (zNum % 10)) & 0xFF;
    this.ram[SystemAddressMap.HUD_ZONE_BCD] = bcdZone;
    this.ram[SystemAddressMap.ACTIVE_ZONE_BCD] = bcdZone;

    this.callSubroutine(0x43BF, 5000);
    this.callSubroutine(0x435F, 5000);
    this.callSubroutine(0x4462, 5000);
    this.callSubroutine(0x47A0, 5000);
    this.state.collisionP0PF = 0;
    this.state.collisionP1PF = 0;
    this.silencePokeyAndSfx();
    this.runVbi();
    this.runVbi();
  }

  bootTitleScreen(zoneNumber = 1, optionLevel = 1) {
    this.activeCustomZone = null;
    this.loadBaseBinary();
    const zIdx = Math.max(0, Math.min(11, (zoneNumber | 0) - 1));
    const diffIdx = Math.max(0, Math.min(2, (optionLevel | 0) - 1));
    const bcdZone = ((((zIdx + 1) / 10) | 0) << 4) | ((zIdx + 1) % 10);

    this.ram[SystemAddressMap.SELECTED_ZONE_IDX] = zIdx;
    this.ram[SystemAddressMap.ACTIVE_ZONE_IDX] = zIdx;
    this.ram[SystemAddressMap.INTERNAL_ROM_ZONE_IDX] = this.ram[0xA3CC + zIdx];
    this.ram[SystemAddressMap.HUD_ZONE_BCD] = bcdZone;
    this.ram[SystemAddressMap.ACTIVE_ZONE_BCD] = bcdZone;
    this.ram[SystemAddressMap.SELECTED_DIFFICULTY] = diffIdx;
    this.ram[SystemAddressMap.ACTIVE_DIFFICULTY] = diffIdx;

    this.sp = 0xFF;
    this.stopped = false;
    this.pc = 0x6054;

    let steps = 0;
    while (!this.stopped && this.pc !== 0x75F2 && steps < 250000) {
      this.step();
      steps++;
    }
    this.runVbi();
  }

  bootFeaturesScreen() {
    this.activeCustomZone = null;
    this.loadBaseBinary();
    this.sp = 0xFF;
    this.stopped = false;
    this.pc = 0x60B3;

    let steps = 0;
    while (!this.stopped && this.pc !== 0x9368 && steps < 250000) {
      this.step();
      steps++;
    }
    this.silencePokeyAndSfx();
    this.runVbi();
    this.runVbi();
  }

  bootHallOfFameScreen() {
    this.activeCustomZone = null;
    this.loadBaseBinary();
    this.ram[0x05D5] = 0x01;
    this.sp = 0xFF;
    this.stopped = false;
    this.pc = 0x6491;

    let steps = 0;
    while (!this.stopped && this.pc !== 0x75F2 && steps < 100000) {
      this.step();
      steps++;
    }
    this.runVbi();
  }
}


  // =========================================================================
  // Module: editor/Puzzle.js
  // =========================================================================

// The editor uses a fixed engine stride even for smaller playable rectangles.
const T = TileType;
const STRIDE = GridConfig.WIDTH;
const MOVES = [-STRIDE, 1, STRIDE, -1, 0];
const FAMILIES = [
  ["Basis", [T.FLOOR, T.WALL, T.PLAYER_START, T.EXIT_PORTAL, T.PLUTONIUM, T.CONTAINER]],
  ["Schlüssel & Tür", [T.KEY, T.LOCKED_DOOR]],
  ["Spaten & Erde", [T.SPADE, T.CRUMBLY_DIRT]],
  ["Matte & Feld", [T.INSULATING_MAT, T.FORCEFIELD]],
  ["Zeit & Schutz", [T.EXTRA_TIME, T.RADIATION_CAPSULE, T.MYSTERY_BOX]],
  [
    "Laser & Gefahr",
    [T.LASER_DOOR_1A, T.LASER_DOOR_1B, T.LASER_DOOR_2A, T.LASER_DOOR_2B, T.SKULL_HAZARD],
  ],
  ["Warp & Droiden", [T.WARP_PAD, T.ALIEN_DROID_NORMAL, T.ALIEN_DROID_FAST]],
];
const PHASE = new Map([
  [10, 0],
  [13, 2],
  [14, 1],
  [15, 3],
]);
const SOLID = new Set([
  T.WALL,
  T.WARP_FRAME_LEFT,
  T.WARP_FRAME_RIGHT,
  T.SKULL_HAZARD,
  T.ALIEN_DROID_NORMAL,
  T.ALIEN_DROID_FAST,
]);
const pointIndex = (p) => p.y * STRIDE + p.x;
function validateZone(z) {
  const validPoint = (p) =>
    Number.isInteger(p?.x) &&
    Number.isInteger(p.y) &&
    p.x >= 0 &&
    p.x < width &&
    p.y >= 0 &&
    p.y < height;
  const { width = STRIDE, height = GridConfig.HEIGHT } = z?.area ?? {};
  const tiles = z?.playfield_bytes;
  if (z?.title !== undefined && typeof z.title !== "string") throw Error("Ungültiger Levelname.");
  if (z?.generator !== undefined) {
    const g = z.generator;
    if (
      !g ||
      typeof g.seed !== "string" ||
      g.seed.length > 40 ||
      !Array.isArray(g.disabled) ||
      !g.disabled.every((i) => Number.isInteger(i) && i >= 1 && i <= 6) ||
      ![g.pairs, g.difficulty, g.complexity, g.loops, g.attempts].every(Number.isInteger)
    )
      throw Error("Ungültige Generatorparameter.");
  }
  if (
    !Number.isInteger(width) ||
    !Number.isInteger(height) ||
    width < 13 ||
    width > STRIDE ||
    height < 9 ||
    height > GridConfig.HEIGHT ||
    !Array.isArray(tiles) ||
    tiles.length !== GridConfig.TOTAL_TILES ||
    tiles.some(
      (t, i) =>
        !Number.isInteger(t) ||
        t < 0 ||
        t > 31 ||
        ((i % STRIDE >= width || Math.floor(i / STRIDE) >= height) && t !== T.WALL),
    ) ||
    !validPoint(z.player_start) ||
    !validPoint(z.exit_pos) ||
    (pointIndex(z.player_start) === pointIndex(z.exit_pos)
      ? ![T.PLAYER_START, T.EXIT_PORTAL].includes(tiles[pointIndex(z.player_start)])
      : tiles[pointIndex(z.player_start)] !== T.PLAYER_START ||
        tiles[pointIndex(z.exit_pos)] !== T.EXIT_PORTAL) ||
    !Array.isArray(z.colors) ||
    z.colors.length !== 4 ||
    z.colors.some((c) => !Number.isInteger(c) || c < 0 || c > 255)
  ) {
    throw Error("Ungültiges Level. Raster, Start, Ziel oder Farben prüfen.");
  }
  if (
    z.warps !== undefined &&
    (!Array.isArray(z.warps) ||
      z.warps.length > GridConfig.MAX_WARP_GATES ||
      z.warps.some(
        (w) =>
          !w ||
          !validPoint({ x: w.src_x, y: w.src_y }) ||
          !validPoint({ x: w.dst_x, y: w.dst_y }) ||
          tiles[w.src_y * STRIDE + w.src_x] !== T.WARP_PAD ||
          tiles[w.dst_y * STRIDE + w.dst_x] !== T.WARP_PAD,
      ))
  ) {
    throw Error("Ungültige Warp-Verbindungen.");
  }
  return { width, height };
}

// Discrete 2D rules shared by manual play, solver and replay. No emulator timing.
class Puzzle {
  constructor(zone) {
    Object.assign(this, validateZone(zone));
    this.tiles = zone.playfield_bytes;
    this.exit = pointIndex(zone.exit_pos);
    this.pads = new Map(
      (zone.warps || []).map((w) => [w.src_y * STRIDE + w.src_x, w.dst_y * STRIDE + w.dst_x]),
    );
    this.cores = [];
    this.bins = [];
    this.bits = [];
    let mask = 1n;
    for (const [i, t] of this.tiles.entries()) {
      if (t === T.PLUTONIUM) this.cores.push(i);
      if (t === T.CONTAINER) this.bins.push(i);
      if (PHASE.has(t)) this.timed = true;
      if (
        [
          T.PLUTONIUM,
          T.CONTAINER,
          T.KEY,
          T.LOCKED_DOOR,
          T.INSULATING_MAT,
          T.FORCEFIELD,
          T.SPADE,
        ].includes(t)
      ) {
        this.bits[i] = mask;
        mask <<= 1n;
      }
    }
    this.start = {
      pos: pointIndex(zone.player_start),
      used: 0n,
      left: this.cores.length,
      load: false,
      keys: 0,
      mats: 0,
      spade: false,
      phase: 0,
    };
  }

  won(s) {
    return s.pos === this.exit && this.cores.length > 0 && !s.left;
  }

  tile(s, i) {
    return this.bits[i] && this.bits[i] & s.used ? T.FLOOR : this.tiles[i];
  }

  move(s, delta) {
    const next = s.pos + delta;
    if (
      !MOVES.includes(delta) ||
      next < 0 ||
      next >= this.tiles.length ||
      Math.abs((next % STRIDE) - (s.pos % STRIDE)) > 1
    )
      return null;
    const t = this.tile(s, next);
    const phase = this.timed ? (s.phase + 1) % 4 : 0;
    if (!delta) return { ...s, phase };
    if (
      SOLID.has(t) ||
      (PHASE.has(t) && !this.open(t, phase)) ||
      (t === T.LOCKED_DOOR && !s.keys) ||
      (t === T.CRUMBLY_DIRT && !s.spade) ||
      (t === T.FORCEFIELD && !s.mats)
    )
      return null;
    const n = { ...s, pos: next, phase };
    if (t === T.WARP_PAD) {
      if (!this.pads.has(next)) return null;
      n.pos = this.pads.get(next);
      if (SOLID.has(this.tiles[n.pos])) return null;
    }
    if (this.bits[next]) {
      if (t === T.PLUTONIUM && !s.load) n.load = true;
      else if (t === T.CONTAINER && s.load) {
        n.load = false;
        n.left--;
      } else if (t === T.KEY) n.keys++;
      else if (t === T.LOCKED_DOOR) n.keys--;
      else if (t === T.INSULATING_MAT) n.mats++;
      else if (t === T.FORCEFIELD) n.mats--;
      else if (t === T.SPADE) n.spade = true;
      else return n;
      n.used |= this.bits[next];
    }
    return n;
  }

  open(tile, phase) {
    const offset = PHASE.get(tile);
    return (
      offset === undefined ||
      (offset % 2 ? phase % 2 === Number(offset === 3) : (phase + offset) % 4 < 2)
    );
  }

  replay(moves) {
    const states = [this.start];
    for (const delta of moves) {
      const n = this.move(states.at(-1), delta);
      if (!n) throw Error("Ungültiger Lösungsschritt.");
      states.push(n);
    }
    return states;
  }
}
class SearchQueue {
  heap = [];
  push(node) {
    const a = this.heap;
    let i = a.length;
    while (i && a[(i - 1) >> 1].rank > node.rank) {
      a[i] = a[(i - 1) >> 1];
      i = (i - 1) >> 1;
    }
    a[i] = node;
  }
  pop() {
    const a = this.heap,
      first = a[0],
      last = a.pop();
    if (a.length) {
      let i = 0;
      while (i * 2 + 1 < a.length) {
        let j = i * 2 + 1;
        if (j + 1 < a.length && a[j + 1].rank < a[j].rank) j++;
        if (a[j].rank >= last.rank) break;
        a[i] = a[j];
        i = j;
      }
      a[i] = last;
    }
    return first;
  }
}

// Best-first search prioritises deliveries, then walking distance to live targets.
// Reverse flood maps ignore inventory gates. The search itself checks each action.
function solveZone(zone, limit = 100000) {
  const p = new Puzzle(zone);
  if (!p.cores.length || p.cores.length > p.bins.length)
    return { reason: "Pro Kern wird ein eigener Container benötigt. Mindestens einen Kern setzen." };
  if (p.tiles.some((t, i) => t === T.WARP_PAD && !p.pads.has(i)))
    return { reason: "Warp ohne Ziel. Setze einen zweiten Teleporter." };
  const reverse = Array.from(p.tiles, () => []);
  for (const [i, t] of p.tiles.entries()) {
    if (SOLID.has(t)) continue;
    for (const d of MOVES.slice(0, 4)) {
      const j = i + d;
      if (j >= 0 && j < p.tiles.length && Math.abs((i % STRIDE) - (j % STRIDE)) <= 1)
        reverse[p.pads.get(i) ?? i].push(j);
    }
  }
  const fields = new Map();
  function distance(from, target) {
    if (!fields.has(target)) {
      const dist = new Uint16Array(p.tiles.length).fill(65535),
        q = [target];
      dist[target] = 0;
      for (let k = 0; k < q.length; k++)
        for (const j of reverse[q[k]]) {
          if (dist[j] === 65535) {
            dist[j] = dist[q[k]] + 1;
            q.push(j);
          }
        }
      fields.set(target, dist);
    }
    return fields.get(target)[from];
  }
  if ([...p.cores, p.exit].some((i) => distance(p.start.pos, i) === 65535))
    return { reason: "Kern oder Ausgang ist abgetrennt." };
  const queue = new SearchQueue(),
    best = new Map();
  const exit = [p.exit];
  function visit(state, parent, delta) {
    if (!state) return;
    const g = parent ? parent.g + 1 : 0;
    // Carried items and remaining deliveries are determined by the consumed tile mask.
    const key = (state.used << 13n) | BigInt(state.pos * 4 + state.phase);
    if (best.get(key) <= g) return;
    best.set(key, g);
    let h = 65535;
    for (const i of !state.left ? exit : state.load ? p.bins : p.cores) {
      if (!p.bits[i] || !(state.used & p.bits[i])) h = Math.min(h, distance(state.pos, i));
    }
    if (h === 65535) return;
    const rank = g + 2 * h + 180 * (2 * state.left - Number(state.load));
    queue.push({ state, parent, delta, g, rank, key });
  }
  visit(p.start, null, 0);
  let visited = 0;
  const choices = p.timed ? MOVES : MOVES.slice(0, 4);
  while (queue.heap.length && visited < limit) {
    const n = queue.pop();
    if (best.get(n.key) !== n.g) continue;
    visited++;
    if (p.won(n.state)) {
      const moves = [];
      for (let cur = n; cur.parent; cur = cur.parent) moves.push(cur.delta);
      return { moves: moves.reverse(), visited };
    }
    for (const d of choices) visit(p.move(n.state, d), n, d);
  }
  return {
    visited,
    limited: queue.heap.length > 0,
    reason: queue.heap.length ? "Suchlimit erreicht. Lösbarkeit offen." : "Kein Weg nach den 2D-Regeln.",
  };
}


  // =========================================================================
  // Module: editor/Generator.js
  // =========================================================================



function randomStream(seed) {
  let s = 2166136261;
  for (const c of seed) s = Math.imul(s ^ c.charCodeAt(0), 16777619);
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let v = Math.imul(s ^ (s >>> 15), 1 | s);
    v ^= v + Math.imul(v ^ (v >>> 7), 61 | v);
    return ((v ^ (v >>> 14)) >>> 0) / 4294967296;
  };
}

function candidate(cfg, index) {
  const { width: w, height: h, difficulty, complexity, seed, loops, pairs, disabled } = cfg;
  const roll = randomStream(seed + "." + index);
  const pick = (a) => a[Math.floor(roll() * a.length)];
  const T = TileType;
  const active = (n) => complexity >= n && !disabled.includes(n);
  const map = new LevelMap({ zoneNumber: GridConfig.FIRST_CUSTOM_ZONE, fillTile: T.WALL });
  const cells = map.tiles,
    dirs = MOVES.slice(0, 4);
  const interior = (i) => i % STRIDE > 0 && i % STRIDE < w - 1 && i >= STRIDE && i < STRIDE * (h - 1);
  const sides = (i) => dirs.filter((d) => cells[i + d] === T.FLOOR);
  const start = STRIDE + 1,
    frontier = [start];
  cells[start] = T.FLOOR;
  // Growing tree: high difficulty favours deeper branches over broad rooms.
  while (frontier.length) {
    const k =
      roll() < 0.18 + difficulty * 0.078 ? frontier.length - 1 : Math.floor(roll() * frontier.length);
    const i = frontier[k];
    const d = pick(
      dirs.filter((d) => interior(i + d) && interior(i + 2 * d) && cells[i + 2 * d] === T.WALL),
    );
    if (d) {
      cells[i + d] = cells[i + 2 * d] = T.FLOOR;
      frontier.push(i + 2 * d);
    } else frontier.splice(k, 1);
  }
  const q = [start],
    parent = new Map([[start, -1]]),
    depth = new Map([[start, 0]]);
  for (let k = 0; k < q.length; k++) {
    const i = q[k];
    for (const d of sides(i))
      if (!parent.has(i + d)) {
        parent.set(i + d, i);
        depth.set(i + d, depth.get(i) + 1);
        q.push(i + d);
      }
  }
  const end = q.at(-1),
    spine = [];
  for (let i = end; i !== -1; i = parent.get(i)) spine.push(i);
  spine.reverse();
  map.setPlayerSpawn(1, 1).setExitPortal(end % STRIDE, Math.floor(end / STRIDE));
  const free = () => q.filter((i) => !cells[i]);
  const place = (i, t) => {
    if (i !== undefined) cells[i] = t;
  };
  const path = new Set(spine);
  const gates = [1, 2, 3].filter(active);
  const barriers = new Set();
  for (let k = 0; k < gates.length; k++) {
    const [tool, gate] = FAMILIES[gates[k]][1];
    const offset = Math.floor((spine.length * (k + 1)) / (gates.length + 1));
    const at = spine[offset];
    const before = free().filter((i) => depth.get(i) < offset);
    const side = before.filter((i) => !path.has(i) && sides(i).length <= 1);
    const source = pick(side.length && roll() < difficulty / 8 ? side : before);
    if (source !== undefined && !cells[at]) {
      place(source, tool);
      place(at, gate);
      barriers.add(at);
    }
  }
  // Label tree components separated by gates. Extra edges stay inside a
  // component, so increasing the loop density cannot bypass a required tool.
  const region = new Map();
  for (const i of q) region.set(i, barriers.has(i) ? i : (region.get(parent.get(i)) ?? start));
  for (let i = 0; i < cells.length; i++) {
    if (!interior(i) || cells[i] !== T.WALL) continue;
    const around = dirs.filter((d) => region.has(i + d));
    if (
      !around.length ||
      around.some((d) => barriers.has(i + d) || region.get(i + d) !== region.get(i + around[0]))
    )
      continue;
    const edge =
      (i % STRIDE === w - 2 && w % 2 === 0) || (Math.floor(i / STRIDE) === h - 2 && h % 2 === 0);
    if (
      (edge && around.length === 1 && roll() < 0.5) ||
      (around.length === 2 && around[0] === -around[1] && roll() < loops / 100)
    ) {
      cells[i] = T.FLOOR;
      region.set(i, region.get(i + around[0]));
    }
  }
  // Alternate pickup and delivery sites, preferring remote dead ends for hard puzzles.
  for (let j = 0; j < 2 * pairs; j++) {
    const available = free();
    const target = (j + 1) / (2 * pairs + 1);
    const near = available.filter((i) => Math.abs(depth.get(i) / spine.length - target) < 0.14);
    const branches = available.filter((i) => !path.has(i) && sides(i).length <= 1);
    const pool = roll() < difficulty / 11 && branches.length ? branches : near;
    place(pick(pool.length ? pool : available), j % 2 ? T.CONTAINER : T.PLUTONIUM);
  }
  if (active(4)) for (const t of FAMILIES[4][1]) place(pick(free()), t);
  if (active(5)) {
    const lasers = FAMILIES[5][1].slice(0, 4);
    for (let i = 0; i < Math.max(complexity === 6 ? lasers.length : 1, Math.ceil(difficulty / 2)); i++) {
      const open = spine.filter((j) => !cells[j]);
      place(pick(open.length ? open : free()), lasers[i % 4]);
    }
  }
  if (active(6)) {
    // Recesses keep the two frames out of the walking path.
    const sockets = Array.from(cells.keys()).filter(
      (i) =>
        interior(i) &&
        i % STRIDE > 1 &&
        i % STRIDE < w - 2 &&
        [i - 1, i, i + 1].every((j) => cells[j] === T.WALL) &&
        (!cells[i - STRIDE] || !cells[i + STRIDE]),
    );
    const warpRegion = (i) => region.get(i - STRIDE) ?? region.get(i + STRIDE);
    const safe = sockets.filter((i) =>
      [-STRIDE, STRIDE].every(
        (d) => !region.has(i + d) || (!barriers.has(i + d) && region.get(i + d) === warpRegion(i)),
      ),
    );
    const partners = (a) => safe.filter((i) => Math.abs(i - a) > 3 && warpRegion(i) === warpRegion(a));
    const a = pick(safe.filter((i) => partners(i).length)),
      b = pick(partners(a));
    if (b !== undefined) {
      for (const [i, j] of [
        [a, b],
        [b, a],
      ])
        map
          .placeWarpStructure(i % STRIDE, Math.floor(i / STRIDE))
          .addWarpLink(i % STRIDE, Math.floor(i / STRIDE), j % STRIDE, Math.floor(j / STRIDE));
    }
  }
  // Hazards go on side spurs. Solver rejects any arrangement that severs a delivery.
  const dangers = [];
  if (active(5)) dangers.push(T.SKULL_HAZARD);
  if (active(6)) dangers.push(T.ALIEN_DROID_NORMAL, T.ALIEN_DROID_FAST);
  for (const t of dangers) {
    const spurs = free().filter(
      (i) => !path.has(i) && dirs.filter((d) => cells[i + d] !== T.WALL).length === 1,
    );
    // If there are no spare dead ends, turn a wall facing the route into a hazard.
    const facing = spurs.length
      ? spurs
      : Array.from(cells.keys()).filter(
          (i) => interior(i) && cells[i] === T.WALL && dirs.some((d) => cells[i + d] === T.FLOOR),
        );
    place(pick(facing), t);
  }
  map.title = ["Nexus", "Orbit", "Helix", "Prisma", "Zenit", "Sektor"][index % 6] + " " + (index + 1);
  return { ...map.toZoneData(), area: { width: w, height: h }, generator: { ...cfg, index } };
}
function proposeZones(cfg, progress = () => {}) {
  const results = [];
  for (let i = 0; i < cfg.attempts; i++) {
    progress(i + 1);
    const zone = candidate(cfg, i);
    const answer = solveZone(zone, 20000);
    if (!answer.moves) continue;
    const puzzle = new Puzzle(zone);
    const frames = puzzle.replay(answer.moves);
    if (!puzzle.won(frames.at(-1))) continue;
    const unique = new Set(frames.map((f) => f.pos)).size;
    const detour = frames.length - unique;
    const score = unique + detour * 1.6 + Math.sqrt(answer.visited);
    const types = new Set(zone.playfield_bytes);
    const missing = FAMILIES.slice(1, cfg.complexity + 1)
      .filter((_, i) => !cfg.disabled.includes(i + 1))
      .flatMap(([, tiles]) => tiles)
      .filter((t) => !types.has(t)).length;
    results.push({ zone, ...answer, score, detour, missing });
  }
  // Select a difficulty band across the solved candidates of this exact size.
  results.sort((a, b) => a.score - b.score);
  const target = ((cfg.difficulty - 1) / 9) * (results.length - 1);
  return results
    .map((r, i) => ({ ...r, rank: Math.abs(i - target) }))
    .sort((a, b) => a.missing - b.missing || a.rank - b.rank)
    .slice(0, 3);
}


  // =========================================================================
  // Module: editor/StudioView.js
  // =========================================================================

// Compact symbols keep the map readable at 62 columns. Palette and board use the same atlas.
const ICONS = {
  0: ["Boden", "#688096", "M6 6h12v12H6z"],
  1: ["Wand", "#afc3d9", "M3 5h18v14H3z M3 12h18 M9 5v7 M15 12v7"],
  2: ["Warp L", "#c69bff", "M15 3H7v18h8"],
  3: ["Warp R", "#c69bff", "M9 3h8v18H9"],
  4: ["Key", "#ffd468", "M11 13a5 5 0 1 1 2-2l8 8-2 2-3-3-2 2-2-2 2-2z"],
  5: ["Kapsel", "#65dcf4", "M5 11l6-6a6 6 0 0 1 8 8l-6 6a6 6 0 0 1-8-8 M8 8l8 8"],
  6: ["Kern", "#baff5a", "M12 2l9 10-9 10-9-10z M12 9l2 3-2 3-2-3z"],
  7: ["Tür", "#ffbe68", "M6 21V4h12v17 M9 12h2"],
  8: ["Warp", "#c79bff", "M12 2a10 10 0 1 1-9 6 M8 8a6 6 0 1 1 0 8 M12 11v2"],
  9: ["Schloss", "#ffd468", "M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3 M12 14v3"],
  10: ["L1 A", "#ff7478", "M4 3v18 M20 3v18 M4 12h16"],
  11: ["Start", "#5ef1dd", "M5 3l16 9-16 9z"],
  13: ["L1 B", "#ff7478", "M4 3v18 M20 3v18 M4 12h4 M16 12h4"],
  14: ["L2 A", "#ffa284", "M4 3v18 M20 3v18 M4 9h16 M4 15h16"],
  15: ["L2 B", "#ffa284", "M4 3v18 M20 3v18 M4 9h5 M4 15h5 M15 9h5 M15 15h5"],
  16: ["Tank", "#58caff", "M5 5q7-4 14 0v14q-7 4-14 0z M5 6q7 4 14 0 M5 16q7 4 14 0"],
  17: ["Matte", "#f3acff", "M2 12l10-7 10 7-10 7z M8 8l10 7 M6 16l10-7"],
  19: ["Zeit", "#7bdcfa", "M12 4a9 9 0 1 0 .1 0 M12 8v5l4 2 M10 1h4"],
  20: ["Bonus", "#9ad7ff", "M8 8a4.5 4.5 0 1 1 6 4q-2 1-2 4 M12 20v1"],
  21: ["Spaten", "#ff9c5e", "M5 4l4 4-2 2-4-4z M8 9l6 6 M10 17l7-7 4 5v6h-6z"],
  22: ["Ziel", "#ff82c0", "M12 3H4v18h8 M9 12h12 M16 7l5 5-5 5"],
  23: ["Feld", "#f3acff", "M14 2L5 14h6l-1 8 9-13h-6z"],
  24: ["Gefahr", "#ff727e", "M7 17a8 8 0 1 1 10 0v4H7z M9 10v2 M15 10v2 M12 18v3"],
  25: ["Erde", "#ff9c5e", "M3 5h18v14H3z M10 5l4 5-5 3 4 6"],
  26: ["Droid", "#fa767f", "M4 8h16v12H4z M12 3v5 M9 12v3 M15 12v3"],
  27: ["Turbo", "#ff525e", "M7 8h14v12H7z M14 3v5 M11 12v3 M17 12v3 M2 11h2 M1 16h3"],
};

const studioPaths = new Map();
function symbol(ctx, t, x, y, size, highlight = false) {
  const [, color, path] = ICONS[t] || ICONS[20];
  if (!studioPaths.has(path)) studioPaths.set(path, new Path2D(path));
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 24, size / 24);
  ctx.lineWidth = 2.2;
  ctx.lineCap = ctx.lineJoin = "round";
  ctx.strokeStyle = color;
  if (highlight) {
    ctx.fillStyle = color + "25";
    ctx.fillRect(0, 0, 24, 24);
  }
  if (t === 6 || t === 11) {
    ctx.fillStyle = color;
    ctx.fill(studioPaths.get(path), "evenodd");
    ctx.strokeStyle = "#16222b";
    ctx.lineWidth = 0.7;
  }
  ctx.stroke(studioPaths.get(path));
  ctx.restore();
}
function paintBoard(canvas, puzzle, state, route = [], mini = false) {
  const { width: w, height: h } = puzzle;
  const u = mini ? 8 : 40;
  if (canvas.width !== w * u) canvas.width = w * u;
  if (canvas.height !== h * u) canvas.height = h * u;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#101823";
  ctx.fillRect(0, 0, w * u, h * u);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * STRIDE + x,
        t = puzzle.tile(state, i);
      const a = x * u,
        b = y * u;
      if (t === 1) {
        ctx.fillStyle = mini ? "#44566c" : "#37485d";
        ctx.fillRect(a + 1, b + 1, u - 2, u - 2);
        if (!mini) {
          ctx.fillStyle = "#50647c";
          ctx.fillRect(a + 1, b + 1, u - 2, 3);
          ctx.fillStyle = "#283748";
          ctx.fillRect(a + 1, b + u - 5, u - 2, 4);
        }
      } else {
        ctx.strokeStyle = "#1d2938";
        ctx.strokeRect(a, b, u, u);
        if (!t) continue;
        if (mini) {
          ctx.fillStyle = ICONS[t]?.[1] || "#fff";
          ctx.fillRect(a, b, u, u);
        } else {
          if (puzzle.timed && [10, 13, 14, 15].includes(t)) {
            ctx.fillStyle = puzzle.open(t, state.phase) ? "#55ef94" : "#ff4455";
            ctx.fillRect(a + 3, b + u - 5, u - 6, 4);
          }
          symbol(ctx, t, a + 2, b + 2, u - 4, true);
        }
      }
    }
  if (route.length) {
    ctx.lineWidth = 5;
    ctx.strokeStyle = "#c1fc6dc4";
    ctx.lineJoin = "round";
    ctx.beginPath();
    let last = -1000;
    for (const { pos } of route) {
      const d = Math.abs(last - pos);
      ctx[d === 1 || d === STRIDE ? "lineTo" : "moveTo"](
        ((pos % STRIDE) + 0.5) * u,
        (Math.floor(pos / STRIDE) + 0.5) * u,
      );
      last = pos;
    }
    ctx.stroke();
  }
  if (!mini) {
    const x = ((state.pos % STRIDE) + 0.5) * u,
      y = (Math.floor(state.pos / STRIDE) + 0.5) * u;
    ctx.strokeStyle = state.load ? "#bcf75e" : "#5ef1dd";
    ctx.lineWidth = 3;
    ctx.strokeRect(x - u / 2 + 1, y - u / 2 + 1, u - 2, u - 2);
    if (state !== puzzle.start) {
      ctx.fillStyle = ctx.strokeStyle;
      ctx.beginPath();
      ctx.arc(x, y, 11, 0, 2 * Math.PI);
      ctx.fill();
    }
  }
}
function paintPalette(element, entries, select) {
  for (const item of entries) {
    const btn = document.createElement("button"),
      icon = document.createElement("canvas");
    icon.width = icon.height = 48;
    symbol(icon.getContext("2d"), item.id, 0, 0, 48);
    btn.title = item.label;
    btn.dataset.tile = item.id;
    btn.append(icon, ICONS[item.id][0]);
    btn.onclick = () => select(item);
    element.append(btn);
  }
}


  // =========================================================================
  // Module: editor/LevelEditorController.js
  // =========================================================================






const STORAGE_KEY = "zonex_custom_levels_v1";
const ui = (id) => document.getElementById(id);
const numberAt = (id) => Number(ui(id).value);
const slotNumber = () => GridConfig.FIRST_CUSTOM_ZONE + numberAt("editor-slot-select");
class LevelEditorController {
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


  // =========================================================================
  // Module: app/ZoneXApp.js
  // =========================================================================
/**
 * @fileoverview Next-Gen Application Controller & Holographic UI Binder for Zone X GFX Redesign.
 *
 * Connects:
 * - `GameState` & `GameEngine` (Cycle-accurate Atari 800XL core + custom/bonus zones)
 * - `FmSynthesizerEngine` (Multi-Operator Web Audio FM Synthesizer + Hybrid POKEY + Spectrum Analyser)
 * - `SmoothAnimationTracker` (60/120fps sub-pixel entity interpolation + 3D particles & shockwaves)
 * - `WebGL3DMeshRenderer` (True 3D Bird's-Eye WebGL mesh renderer + dynamic lighting + articulated player/droids)
 * - `LevelEditorController` & `BonusLevelPack`
 */
class ZoneXApp {
  constructor(assetBundle) {
    this.bundle = assetBundle;
    this.state = new GameState(assetBundle);

    this.canvas = document.getElementById("atari-canvas");
    this.webglCanvas = document.getElementById("webgl-3d-canvas");
    this.fullMapCanvas = document.getElementById("full-map-canvas");
    this.fullMapPanel = document.querySelector(".full-map-panel");
    this.spectrumCanvas = document.getElementById("fm-spectrum-canvas");
    this.spectrumCtx = this.spectrumCanvas ? this.spectrumCanvas.getContext("2d") : null;

    // Multi-Operator FM Synthesizer + Hybrid POKEY Engine
    this.pokey = new FmSynthesizerEngine(this.state);

    // 60/120fps Smooth Sub-Frame Animation & 3D Particle Tracker
    this.animTracker = new SmoothAnimationTracker(this.pokey);

    // True WebGL 3D Bird's-Eye Mesh Renderer + Atari 2D Collision/Hologram Pass
    this.renderer = new WebGL3DMeshRenderer(
      assetBundle,
      this.state,
      this.canvas,
      this.fullMapCanvas,
      this.fullMapPanel,
      this.webglCanvas,
      this.animTracker
    );

    this.input = new InputController(this.state);
    this.engine = new GameEngine(this.state, assetBundle);
    this.bonusLevels = buildBonusLevels();
    this.currentSelectedZone = 1;

    this.refreshStandard = RefreshStandard.PAL_50HZ;
    this.targetHz = this.refreshStandard.hz;
    this.frameDurationMs = this.refreshStandard.frameDurationMs;
    this.lastFrameTimestamp = performance.now();
    this.lastRenderTimestamp = performance.now();
    this.accumulatorMs = 0.0;
    this.autoLoopEnabled = true;

    this.meshMixConfig = { defaultSourceId: 20 };
    for (const cat of MeshGeometryBuilder.ELEMENT_CATEGORIES) {
      this.meshMixConfig[cat.id] = 20;
    }

    this.pokey.setFrameStepper(() => this.stepFrame());

    this.levelEditor = new LevelEditorController(this);
    this.levelEditor.initUI();
    this.refreshZoneDropdown();
    this.bindUIControls();
    if (this.renderer.program) {
      this.initMeshStudioUI();
      this.webglCanvas.addEventListener("webglcontextlost", () => this.useClassicDisplay(), { once: true });
    } else {
      this.useClassicDisplay();
    }

    // Boot into the Title Screen with the available renderer.
    this.loadInteractiveScreen(ScreenMode.TITLE);
  }

  // The Atari canvas is already rendered for collision detection. Keep it
  // visible on desktops that cannot create a WebGL context or link shaders.
  useClassicDisplay() {
    this.renderer.showcaseCompleteSetMode = false;
    this.renderer.setRenderMode("classic_2d");
    document.body.classList.add("no-webgl");
    const mode = document.getElementById("ui-render-mode");
    mode.value = "classic_2d";
    mode.disabled = true;
    mode.title = "WebGL ist nicht verfügbar. Das Spiel läuft in der 2D-Ansicht.";
    document.querySelector(".brand h1 small").textContent = "ATARI 800XL & FM SYNTH";
    document.getElementById("btn-editor-play").textContent = "▷ Spielen";
    this.updateDisplayBadge();
  }

  updateDisplayBadge() {
    const display = this.renderer.renderMode === "classic_2d" ? "KLASSIK 2D" : "3D WEBGL";
    document.getElementById("ui-hz-badge").textContent = `${display} + FM SYNTH (${this.targetHz}Hz)`;
  }

  getZoneDataByNumber(zoneNumber) {
    const z = zoneNumber | 0;
    if (z >= 1 && z <= 12) {
      return this.bundle.zones[z - 1];
    }
    if (z >= GridConfig.FIRST_BONUS_ZONE && z <= 22) {
      return this.bonusLevels[z - GridConfig.FIRST_BONUS_ZONE];
    }
    if (
      z >= GridConfig.FIRST_CUSTOM_ZONE &&
      z < GridConfig.FIRST_CUSTOM_ZONE + GridConfig.CUSTOM_SLOT_COUNT &&
      this.levelEditor
    ) {
      const slot = this.levelEditor.customSlots[z - GridConfig.FIRST_CUSTOM_ZONE];
      if (slot) return slot;
    }
    return this.bundle.zones[0];
  }

  refreshZoneDropdown(selectZoneNum = null) {
    const group = document.getElementById("ui-custom-zones-group");
    const zoneSelect = document.getElementById("ui-zone-select");
    if (group && this.levelEditor) {
      group.innerHTML = "";
      this.levelEditor.customSlots.forEach((slot, idx) => {
        if (slot) {
          const opt = document.createElement("option");
          const zNum = GridConfig.FIRST_CUSTOM_ZONE + idx;
          opt.value = String(zNum);
          opt.textContent = `Zone ${zNum} 🛠 ${slot.title || "Custom Level " + (idx + 1)}`;
          group.appendChild(opt);
        }
      });
    }
    if (selectZoneNum !== null && zoneSelect) {
      zoneSelect.value = String(selectZoneNum);
      this.currentSelectedZone = selectZoneNum;
    }
  }

  stepFrame() {
    this.input.updateHardwareInputRegisters();
    const prevScreenMode = this.state.currentScreenMode;
    const prevZone = this.state.selectedZoneNumber;

    this.engine.runFrame(this.refreshStandard.mainLoopCycles);

    const newScreenMode = this.state.currentScreenMode;
    const newZone = this.state.selectedZoneNumber;

    if (
      prevScreenMode !== ScreenMode.IN_GAME &&
      newScreenMode === ScreenMode.IN_GAME &&
      this.currentSelectedZone >= GridConfig.FIRST_BONUS_ZONE
    ) {
      const customZoneData = this.getZoneDataByNumber(this.currentSelectedZone);
      if (customZoneData) {
        this.engine.activeCustomZone = customZoneData;
        this.engine.applyCustomZoneOverlay(customZoneData);
      }
    }

    if (
      this.engine.transitionOccurred ||
      prevScreenMode !== newScreenMode ||
      (newScreenMode === ScreenMode.IN_GAME && prevZone !== newZone)
    ) {
      this.pokey.triggerTransitionMute(55);
      this.pokey.syncRegistersFromRam();
    }

    // Run Atari 2D collision + display pass
    this.renderer.atari2d.renderFrame();

    return {
      events: this.engine.pokeyEvents,
      totalCycles: this.engine.lastFrameTotalCycles,
    };
  }

  setRefreshRate(hz) {
    this.refreshStandard =
      hz === 60 ? RefreshStandard.NTSC_60HZ : RefreshStandard.PAL_50HZ;
    this.targetHz = this.refreshStandard.hz;
    this.frameDurationMs = this.refreshStandard.frameDurationMs;
    this.accumulatorMs = 0.0;
    this.pokey.setRefreshRate(this.targetHz);

    const btnHz = document.getElementById("btn-hz-toggle");
    if (btnHz) {
      btnHz.textContent = this.refreshStandard.buttonLabel;
    }
    this.updateDisplayBadge();
    this._updateAudioButtonLabel();
  }

  _updateAudioButtonLabel() {
    const btnAudio = document.getElementById("btn-audio-toggle");
    if (!btnAudio) return;
    if (!this.pokey.audioCtx || this.pokey.muted) {
      btnAudio.textContent = "🔇 Audio Muted";
    } else {
      const modeName =
        this.pokey.synthMode === "fm_remaster"
          ? "FM Synth"
          : this.pokey.synthMode === "hybrid"
            ? "Hybrid FM+POKEY"
            : "Classic POKEY";
      btnAudio.textContent = `🔊 ${modeName} (${this.targetHz}Hz)`;
    }
  }

  loadAnyZone(zoneNumber = 1, optionLevel = 1, resetLivesAndScore = false) {
    this.currentSelectedZone = zoneNumber | 0;
    const screenSelect = document.getElementById("ui-screen-select");
    if (screenSelect) screenSelect.value = ScreenMode.IN_GAME;

    this.pokey.silenceAll(55);

    if (this.currentSelectedZone >= GridConfig.FIRST_BONUS_ZONE) {
      const zData = this.getZoneDataByNumber(this.currentSelectedZone);
      this.engine.startCustomZone(zData, optionLevel, resetLivesAndScore);
    } else {
      this.engine.startZone(this.currentSelectedZone, optionLevel, resetLivesAndScore);
    }
    this.animTracker.resetZoneSnapshot(this.state.ram);
    this.pokey.syncRegistersFromRam();
    this.renderer.renderFrame();
    this.renderer.renderFullZoneMapIfPresent();
    this.updateTelemetryUI();
  }

  loadInteractiveScreen(screenName) {
    const zoneSelect = document.getElementById("ui-zone-select");
    const levelSelect = document.getElementById("ui-level-select");
    const zNum = zoneSelect ? parseInt(zoneSelect.value, 10) || 1 : 1;
    const lNum = levelSelect ? parseInt(levelSelect.value, 10) || 1 : 1;
    this.currentSelectedZone = zNum;

    if (
      screenName !== ScreenMode.TITLE &&
      screenName !== ScreenMode.FEATURES &&
      screenName !== ScreenMode.HALL_OF_FAME &&
      screenName !== "hof"
    ) {
      this.loadAnyZone(zNum, lNum, false);
      return;
    }

    this.pokey.silenceAll(55);

    if (screenName === ScreenMode.TITLE) {
      this.engine.bootTitleScreen(Math.min(12, zNum), lNum);
    } else if (screenName === ScreenMode.FEATURES) {
      this.engine.bootFeaturesScreen();
    } else {
      this.engine.bootHallOfFameScreen();
    }
    this.pokey.syncRegistersFromRam();
    this.renderer.renderFrame();
    this.updateTelemetryUI();
  }

  bindUIControls() {
    const screenSelect = document.getElementById("ui-screen-select");
    const zoneSelect = document.getElementById("ui-zone-select");
    const levelSelect = document.getElementById("ui-level-select");
    const btnHz = document.getElementById("btn-hz-toggle");
    const btnAudio = document.getElementById("btn-audio-toggle");
    const synthModeSelect = document.getElementById("ui-synth-mode");
    const renderModeSelect = document.getElementById("ui-render-mode");
    const cameraPresetSelect = document.getElementById("ui-camera-preset");
    const btnCamZoomIn = document.getElementById("btn-cam-zoom-in");
    const btnCamZoomOut = document.getElementById("btn-cam-zoom-out");
    const btnCamTiltUp = document.getElementById("btn-cam-tilt-up");
    const btnCamTiltDown = document.getElementById("btn-cam-tilt-down");
    const btnCrt = document.getElementById("btn-crt-toggle");
    const crtOverlay = document.getElementById("crt-overlay");
    const btnSelect = document.getElementById("btn-console-select");
    const btnOption = document.getElementById("btn-console-option");
    const btnStart = document.getElementById("btn-console-start");

    const autoUnlockAudio = async (e) => {
      if (e && e.target && e.target.closest && e.target.closest("#btn-audio-toggle")) {
        return;
      }
      const active = await this.pokey.enableAudio();
      if (active) {
        this._updateAudioButtonLabel();
      }
    };

    if (typeof window !== "undefined") {
      window.addEventListener("keydown", autoUnlockAudio, { passive: true });
      window.addEventListener("pointerdown", autoUnlockAudio, { passive: true });
      window.addEventListener("mousedown", autoUnlockAudio, { passive: true });
    }

    if (btnHz) {
      btnHz.addEventListener("click", () => {
        this.setRefreshRate(this.targetHz === 50 ? 60 : 50);
      });
    }

    if (synthModeSelect) {
      synthModeSelect.addEventListener("change", () => {
        this.pokey.setSynthMode(synthModeSelect.value);
        this._updateAudioButtonLabel();
      });
    }

    if (renderModeSelect) {
      renderModeSelect.addEventListener("change", () => {
        this.renderer.setRenderMode(renderModeSelect.value);
        this.updateDisplayBadge();
      });
    }

    if (cameraPresetSelect) {
      cameraPresetSelect.addEventListener("change", () => {
        this.animTracker.setCameraPreset(cameraPresetSelect.value);
      });
    }

    if (btnCamZoomIn) {
      btnCamZoomIn.addEventListener("click", () => this.animTracker.adjustZoom(-1.8));
    }
    if (btnCamZoomOut) {
      btnCamZoomOut.addEventListener("click", () => this.animTracker.adjustZoom(1.8));
    }
    if (btnCamTiltUp) {
      btnCamTiltUp.addEventListener("click", () => this.animTracker.adjustPitch(6));
    }
    if (btnCamTiltDown) {
      btnCamTiltDown.addEventListener("click", () => this.animTracker.adjustPitch(-6));
    }

    if (this.webglCanvas) {
      this.webglCanvas.addEventListener(
        "wheel",
        (e) => {
          e.preventDefault();
          this.animTracker.adjustZoom(e.deltaY > 0 ? 1.2 : -1.2);
        },
        { passive: false }
      );
    }

    if (screenSelect) {
      screenSelect.addEventListener("change", () => {
        const val = screenSelect.value;
        if (val === ScreenMode.IN_GAME) {
          this.loadAnyZone(parseInt(zoneSelect.value, 10), parseInt(levelSelect.value, 10), false);
        } else {
          this.loadInteractiveScreen(val);
        }
      });
    }

    if (zoneSelect) {
      zoneSelect.addEventListener("change", () => {
        const z = parseInt(zoneSelect.value, 10) || 1;
        const l = levelSelect ? parseInt(levelSelect.value, 10) || 1 : 1;
        this.currentSelectedZone = z;
        this.loadAnyZone(z, l, false);
      });
    }

    if (levelSelect) {
      levelSelect.addEventListener("change", () => {
        const z = zoneSelect ? parseInt(zoneSelect.value, 10) || 1 : 1;
        const l = parseInt(levelSelect.value, 10) || 1;
        this.loadAnyZone(z, l, false);
      });
    }

    if (btnSelect) {
      btnSelect.addEventListener("click", () => {
        if (!zoneSelect) return;
        let z = parseInt(zoneSelect.value, 10) + 1;
        const maxOpts = zoneSelect.options.length;
        if (z > maxOpts) z = 1;
        zoneSelect.value = String(z);
        this.currentSelectedZone = z;
        const l = levelSelect ? parseInt(levelSelect.value, 10) || 1 : 1;
        if (this.state.currentScreenMode === ScreenMode.TITLE && z <= 12) {
          this.loadInteractiveScreen(ScreenMode.TITLE);
        } else {
          this.loadAnyZone(z, l, false);
        }
      });
    }

    if (btnOption) {
      btnOption.addEventListener("click", () => {
        if (!levelSelect) return;
        let l = parseInt(levelSelect.value, 10) + 1;
        if (l > 3) l = 1;
        levelSelect.value = String(l);
        const z = zoneSelect ? parseInt(zoneSelect.value, 10) || 1 : 1;
        if (this.state.currentScreenMode === ScreenMode.TITLE && z <= 12) {
          this.loadInteractiveScreen(ScreenMode.TITLE);
        } else {
          this.loadAnyZone(z, l, false);
        }
      });
    }

    if (btnStart) {
      btnStart.addEventListener("click", () => {
        const z = zoneSelect ? parseInt(zoneSelect.value, 10) || 1 : 1;
        const l = levelSelect ? parseInt(levelSelect.value, 10) || 1 : 1;
        this.loadAnyZone(z, l, true);
      });
    }

    if (btnAudio) {
      btnAudio.addEventListener("click", async () => {
        if (!this.pokey.audioCtx) {
          await this.pokey.enableAudio();
        } else {
          this.pokey.toggleMute();
        }
        this._updateAudioButtonLabel();
      });
    }

    if (btnCrt && crtOverlay) {
      btnCrt.addEventListener("click", () => {
        crtOverlay.classList.toggle("active");
      });
    }

    const crtContainer = document.getElementById("crt-container");
    const btnFullscreen = document.getElementById("btn-fullscreen-toggle");
    const btnCamFullscreen = document.getElementById("btn-cam-fullscreen");

    const updateFullscreenUI = () => {
      const nativeFs =
        document.fullscreenElement === crtContainer ||
        document.webkitFullscreenElement === crtContainer;
      const cssFs = crtContainer ? crtContainer.classList.contains("is-fullscreen") : false;
      const isFs = Boolean(nativeFs || cssFs);
      if (crtContainer && nativeFs && !cssFs) {
        crtContainer.classList.add("is-fullscreen");
      } else if (crtContainer && !nativeFs && this._wasNativeFs) {
        crtContainer.classList.remove("is-fullscreen");
      }
      this._wasNativeFs = Boolean(nativeFs);
      const activeFs = crtContainer ? crtContainer.classList.contains("is-fullscreen") : false;
      document.body.classList.toggle("fullscreen-active", activeFs);
      if (btnFullscreen) {
        btnFullscreen.textContent = activeFs ? "✕ Vollbild beenden" : "⛶ Vollbild";
      }
      if (btnCamFullscreen) {
        btnCamFullscreen.textContent = activeFs ? "✕ Beenden" : "⛶ Vollbild";
      }
      this.renderer.render3DPass();
    };

    this.toggleFullscreen = async () => {
      if (!crtContainer) return;
      const isCurrentlyFs =
        document.fullscreenElement === crtContainer ||
        document.webkitFullscreenElement === crtContainer ||
        crtContainer.classList.contains("is-fullscreen");

      if (isCurrentlyFs) {
        crtContainer.classList.remove("is-fullscreen");
        document.body.classList.remove("fullscreen-active");
        if (document.fullscreenElement || document.webkitFullscreenElement) {
          try {
            if (document.exitFullscreen) await document.exitFullscreen();
            else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
          } catch (_) {
            // Fallback already handled via CSS class removal
          }
        }
      } else {
        crtContainer.classList.add("is-fullscreen");
        document.body.classList.add("fullscreen-active");
        try {
          if (crtContainer.requestFullscreen) {
            await crtContainer.requestFullscreen();
          } else if (crtContainer.webkitRequestFullscreen) {
            crtContainer.webkitRequestFullscreen();
          }
        } catch (_) {
          // CSS .is-fullscreen fallback expands viewport to 100vw x 100vh
        }
      }
      updateFullscreenUI();
    };

    if (btnFullscreen) {
      btnFullscreen.addEventListener("click", () => this.toggleFullscreen());
    }
    if (btnCamFullscreen) {
      btnCamFullscreen.addEventListener("click", () => this.toggleFullscreen());
    }

    document.addEventListener("fullscreenchange", updateFullscreenUI);
    document.addEventListener("webkitfullscreenchange", updateFullscreenUI);

    window.addEventListener("keydown", (e) => {
      const tag = e.target && e.target.tagName ? e.target.tagName.toLowerCase() : "";
      if (tag === "input" || tag === "select" || tag === "textarea") return;
      if (this.input.isEditorModalActive()) return;
      // Start on the key press even when it falls entirely between engine frames.
      const mode = this.state.currentScreenMode;
      if (e.code === "Space" && (mode === ScreenMode.TITLE || mode === ScreenMode.FEATURES)) {
        e.preventDefault();
        if (!e.repeat) btnStart.click();
        return;
      }
      if (e.key === "f" || e.key === "F") {
        e.preventDefault();
        this.toggleFullscreen();
      } else if (e.key === "Escape" && crtContainer && crtContainer.classList.contains("is-fullscreen")) {
        crtContainer.classList.remove("is-fullscreen");
        document.body.classList.remove("fullscreen-active");
        updateFullscreenUI();
      }
    });
  }

  /**
   * Initializes the 20-Source 3D Mesh Studio & 16-Element Mix-and-Match Configurator UI.
   */
  initMeshStudioUI() {
    const topSelect = document.getElementById("ui-mesh-source-select");
    const btnOpenStudio = document.getElementById("btn-open-mesh-studio");
    const btnCamShowcase = document.getElementById("btn-cam-showcase-toggle");
    const drawer = document.getElementById("mesh-studio-drawer");
    const btnViewToggle = document.getElementById("btn-mesh-view-toggle");
    const btnPlayLive = document.getElementById("btn-mesh-play-live");
    const btnClose = document.getElementById("btn-mesh-studio-close");
    const sourcesListEl = document.getElementById("mesh-sources-list");
    const mixGridEl = document.getElementById("mesh-mix-grid");

    // Populate the 20 3D Mesh Sources cards
    if (sourcesListEl) {
      sourcesListEl.innerHTML = "";
      for (const src of MeshGeometryBuilder.MESH_SOURCES) {
        const card = document.createElement("div");
        card.className = "mesh-source-card" + (src.id === 20 ? " active" : "");
        card.dataset.sourceId = String(src.id);
        card.innerHTML = `
          <div class="mesh-source-top">
            <strong>#${String(src.id).padStart(2, "0")} ${src.name}</strong>
            <span class="mesh-source-badge">${src.license} &bull; ${src.styleTag}</span>
          </div>
          <div class="mesh-source-summary">${src.summary}</div>
          <div class="mesh-source-preview"><strong>Komplettsatz:</strong> ${src.setPreview}</div>
          <div class="mesh-source-links">
            <a href="${src.url}" target="_blank" rel="noopener noreferrer">🔗 GitHub / 3D-Repo</a>
            ${src.webUrl ? `<a href="${src.webUrl}" target="_blank" rel="noopener noreferrer">🌐 Katalog</a>` : ""}
            <button type="button" class="btn-apply-set" data-sid="${src.id}">✓ Komplettsatz #${src.id} laden</button>
          </div>
        `;
        card.addEventListener("click", (e) => {
          if (e.target && e.target.tagName && e.target.tagName.toLowerCase() === "a") return;
          this.selectCompleteMeshSet(src.id);
        });
        sourcesListEl.appendChild(card);
      }
    }

    // Populate the 16 Gameplay Element Mix-and-Match selectors
    if (mixGridEl) {
      mixGridEl.innerHTML = "";
      for (const cat of MeshGeometryBuilder.ELEMENT_CATEGORIES) {
        const row = document.createElement("div");
        row.className = "mesh-mix-item";
        const optionsHtml = MeshGeometryBuilder.MESH_SOURCES.map(
          (s) =>
            `<option value="${s.id}" ${s.id === 20 ? "selected" : ""}>#${String(s.id).padStart(2, "0")} ${s.name}</option>`
        ).join("");
        row.innerHTML = `
          <div class="mesh-mix-label">
            <strong>${cat.label}</strong>
            <span>Slot: ${cat.tileHint}</span>
          </div>
          <select class="mesh-mix-select" data-cat-key="${cat.id}">
            ${optionsHtml}
          </select>
        `;
        const sel = row.querySelector("select");
        if (sel) {
          sel.addEventListener("change", () => {
            this.setCategoryMeshSource(cat.id, parseInt(sel.value, 10) || 20);
          });
        }
        mixGridEl.appendChild(row);
      }
    }

    if (topSelect) {
      topSelect.addEventListener("change", () => {
        const val = parseInt(topSelect.value, 10);
        if (val >= 1 && val <= 20) {
          this.selectCompleteMeshSet(val);
        }
      });
    }

    if (btnOpenStudio && drawer) {
      btnOpenStudio.addEventListener("click", () => {
        const willOpen = drawer.classList.contains("hidden");
        drawer.classList.toggle("hidden", !willOpen);
        if (willOpen) {
          this.setShowcaseCompleteSetMode(true);
        }
      });
    }

    if (btnClose && drawer) {
      btnClose.addEventListener("click", () => {
        drawer.classList.add("hidden");
      });
    }

    if (btnCamShowcase) {
      btnCamShowcase.addEventListener("click", () => {
        this.setShowcaseCompleteSetMode(!this.renderer.showcaseCompleteSetMode);
      });
    }

    if (btnViewToggle) {
      btnViewToggle.addEventListener("click", () => {
        this.setShowcaseCompleteSetMode(!this.renderer.showcaseCompleteSetMode);
      });
    }

    if (btnPlayLive) {
      btnPlayLive.addEventListener("click", () => {
        this.setShowcaseCompleteSetMode(false);
        if (drawer) drawer.classList.add("hidden");
        if (this.state.currentScreenMode !== ScreenMode.IN_GAME) {
          this.loadAnyZone(this.currentSelectedZone || 1, 1, false);
        }
      });
    }
  }

  /**
   * Applies one of the 20 3D Mesh Sources across all 16 Zone X gameplay elements.
   */
  selectCompleteMeshSet(sourceId) {
    const sid = Math.max(1, Math.min(20, sourceId | 0));
    this.meshMixConfig.defaultSourceId = sid;
    for (const cat of MeshGeometryBuilder.ELEMENT_CATEGORIES) {
      this.meshMixConfig[cat.id] = sid;
    }
    this.renderer.rebuildMeshes(this.meshMixConfig);
    this._syncMeshStudioUI();
    this.renderer.render3DPass();
  }

  /**
   * Mix-and-match: sets the 3D Mesh Source (1..20) for a single gameplay element category.
   */
  setCategoryMeshSource(categoryKey, sourceId) {
    const sid = Math.max(1, Math.min(20, sourceId | 0));
    this.meshMixConfig[categoryKey] = sid;
    this.renderer.rebuildMeshes(this.meshMixConfig);
    this._syncMeshStudioUI();
    this.renderer.render3DPass();
  }

  /**
   * Toggles the 4x4 16-Element 3D Diorama Showcase mode vs. live level view.
   */
  setShowcaseCompleteSetMode(enabled) {
    this.renderer.showcaseCompleteSetMode = Boolean(enabled);
    const overlay = document.getElementById("mesh-showcase-overlay");
    const btnCamShowcase = document.getElementById("btn-cam-showcase-toggle");
    const btnViewToggle = document.getElementById("btn-mesh-view-toggle");
    if (overlay) {
      overlay.classList.toggle("hidden", !this.renderer.showcaseCompleteSetMode);
    }
    if (btnCamShowcase) {
      btnCamShowcase.classList.toggle("active", this.renderer.showcaseCompleteSetMode);
      btnCamShowcase.textContent = this.renderer.showcaseCompleteSetMode
        ? "🎮 Zurück zum Level"
        : "🧩 16-Elemente-Schau";
    }
    if (btnViewToggle) {
      btnViewToggle.textContent = this.renderer.showcaseCompleteSetMode
        ? "🧩 16-Elemente-Schau (Ein)"
        : "🧩 16-Elemente-Schau (Aus)";
    }
    this._syncMeshStudioUI();
    this.renderer.render3DPass();
  }

  _syncMeshStudioUI() {
    const cats = MeshGeometryBuilder.ELEMENT_CATEGORIES;
    const firstSid = this.meshMixConfig[cats[0].id] || 20;
    const isUniform = cats.every((c) => (this.meshMixConfig[c.id] || 20) === firstSid);

    const topSelect = document.getElementById("ui-mesh-source-select");
    if (topSelect && isUniform) {
      topSelect.value = String(firstSid);
    }

    const cards = document.querySelectorAll(".mesh-source-card");
    cards.forEach((card) => {
      const cid = parseInt(card.dataset.sourceId, 10);
      card.classList.toggle("active", isUniform && cid === firstSid);
    });

    const selects = document.querySelectorAll(".mesh-mix-select");
    selects.forEach((sel) => {
      const key = sel.dataset.catKey;
      if (key && this.meshMixConfig[key]) {
        sel.value = String(this.meshMixConfig[key]);
      }
    });

    const titleEl = document.getElementById("mesh-showcase-title");
    const subEl = document.getElementById("mesh-showcase-sub");
    if (titleEl && subEl) {
      if (isUniform) {
        const srcObj =
          MeshGeometryBuilder.MESH_SOURCES.find((s) => s.id === firstSid) ||
          MeshGeometryBuilder.MESH_SOURCES[19];
        titleEl.textContent = `KOMPLETTSATZ #${String(srcObj.id).padStart(2, "0")}: ${srcObj.name} (${srcObj.license})`;
        subEl.textContent = `${srcObj.setPreview} — [${srcObj.url}]`;
      } else {
        titleEl.textContent = `INDIVIDUELLER MIX & MATCH 3D-SATZ (AUS 20 QUELLEN ZUSAMMENGESTELLT)`;
        subEl.textContent = `Alle 16 Zone-X Gameplay-Elemente im einheitlichen Hellgrau-Weiß Design + Gameplay-Akzente`;
      }
    }
  }

  /**
   * Updates both the Holographic Sci-Fi HUD overlay and the diagnostic telemetry panel.
   */
  updateTelemetryUI() {
    const setTxt = (id, txt) => {
      const el = document.getElementById(id);
      if (el) el.textContent = txt;
    };

    const pos = this.state.playerPosition;
    const dl = this.state.displayListAddress;
    const lms0 = this.state.cameraLmsAddress;
    const scroll = this.state.scrollValues;
    const screenMode = this.state.currentScreenMode;

    const activeCustom = this.engine.activeCustomZone;
    const gameZoneNum = activeCustom
      ? activeCustom.zone
      : this.state.selectedZoneNumber;
    const romZoneIdx = this.state.romZoneIndex;

    const zoneStr = `ZONE ${String(gameZoneNum).padStart(2, "0")}`;
    const livesStr = `${this.state.ram[SystemAddressMap.LIVES_COUNT]}`;
    const plutStr = `${this.state.remainingPlutonium}`;
    const contStr = `${this.state.ram[SystemAddressMap.CONTAINERS_REMAINING]}`;
    const matsStr = `${this.state.insulatingMatsCount}`;

    // Holographic HUD cards
    setTxt("hud-zone-val", zoneStr);
    setTxt("hud-score-val", this.state.scoreHex);
    setTxt("hud-lives-val", livesStr);
    setTxt("hud-plutonium-val", plutStr);
    setTxt("hud-containers-val", contStr);
    setTxt("hud-mats-val", matsStr);

    // Compact Fullscreen HUD bar
    setTxt("fs-hud-zone", zoneStr);
    setTxt("fs-hud-score", this.state.scoreHex);
    setTxt("fs-hud-lives", livesStr);
    setTxt("fs-hud-plutonium", plutStr);
    setTxt("fs-hud-containers", contStr);

    // Radiation & Sector Countdown Gauge (4-digit BCD at $059D:$059E)
    const bcdHi = this.state.ram[0x059d] & 0xff;
    const bcdLo = this.state.ram[0x059e] & 0xff;
    const timerVal =
      ((bcdHi >> 4) & 0x0f) * 1000 +
      (bcdHi & 0x0f) * 100 +
      ((bcdLo >> 4) & 0x0f) * 10 +
      (bcdLo & 0x0f);
    const timerHexStr =
      bcdHi.toString(16).toUpperCase().padStart(2, "0") +
      bcdLo.toString(16).toUpperCase().padStart(2, "0");

    setTxt("fs-hud-timer", screenMode === ScreenMode.IN_GAME && timerVal > 0 ? timerHexStr : "SAFE");

    const radBar = document.getElementById("hud-radiation-fill");
    const radText = document.getElementById("hud-radiation-text");
    if (radBar && radText) {
      if (screenMode === ScreenMode.IN_GAME && timerVal > 0) {
        const pct = Math.max(5, Math.min(100, (timerVal / 3000) * 100));
        radBar.style.width = `${pct}%`;
        radBar.className = pct < 25 ? "rad-fill danger" : pct < 55 ? "rad-fill active" : "rad-fill safe";
        radText.textContent = `ZEIT-RESERVE: ${timerHexStr}`;
      } else {
        radBar.style.width = "100%";
        radBar.className = "rad-fill safe";
        radText.textContent = "STABLE (SAFE)";
      }
    }

    // Inventory Holographic Badges
    const toggleBadge = (id, active) => {
      const el = document.getElementById(id);
      if (el) el.classList.toggle("active", Boolean(active));
    };
    const hasKey = this.state.ram[SystemAddressMap.INV_HAS_KEY] > 0;
    const hasMask = this.state.ram[SystemAddressMap.INV_HAS_MASK] > 0;
    const hasSpade = this.state.ram[SystemAddressMap.INV_HAS_SPADE] > 0;
    const hasMats = this.state.insulatingMatsCount > 0;
    toggleBadge("badge-inv-key", hasKey);
    toggleBadge("badge-inv-mask", hasMask);
    toggleBadge("badge-inv-spade", hasSpade);
    toggleBadge("badge-inv-mats", hasMats);

    const fsInvIcons = [];
    if (hasKey) fsInvIcons.push("🔑");
    if (hasMask) fsInvIcons.push("🛡️");
    if (hasSpade) fsInvIcons.push("⛏️");
    if (hasMats) fsInvIcons.push(`🟨×${this.state.insulatingMatsCount}`);
    setTxt("fs-hud-inv", fsInvIcons.join(" "));

    // Hardware Diagnostics Telemetry
    setTxt("dbg-zone", `${gameZoneNum} (ROM #$${romZoneIdx.toString(16).toUpperCase()})`);
    setTxt("dbg-player-xy", `(${pos.tileX}, ${pos.tileY})`);
    setTxt("dbg-char-xy", `(${pos.charX}, ${pos.charY})`);
    setTxt("dbg-dlist", `$${dl.toString(16).toUpperCase().padStart(4, "0")}`);
    setTxt("dbg-lms0", `$${lms0.toString(16).toUpperCase().padStart(4, "0")}`);
    setTxt(
      "dbg-scroll",
      `$${scroll.hscrol.toString(16).padStart(2, "0")} / $${scroll.vscrol.toString(16).padStart(2, "0")}`
    );
    setTxt("dbg-timer", this.state.radiationTimerHex);
    setTxt("dbg-score", this.state.scoreHex);
    setTxt("dbg-plutonium", `${this.state.remainingPlutonium}`);
    setTxt("dbg-mats", `${this.state.insulatingMatsCount}`);

    const items = this.state.inventoryItems;
    setTxt("dbg-inv", items.length ? items.join("+") : "NONE");

    const pRegs = this.pokey
      .getActiveRegisters()
      .slice(0, 8)
      .map((v) => v.toString(16).toUpperCase().padStart(2, "0"))
      .join(" ");
    setTxt("dbg-pokey", pRegs);

    const screenSelect = document.getElementById("ui-screen-select");
    if (screenSelect && screenSelect.value !== screenMode) {
      screenSelect.value = screenMode;
    }

    const zoneSelect = document.getElementById("ui-zone-select");
    if (
      zoneSelect &&
      screenMode === ScreenMode.IN_GAME &&
      parseInt(zoneSelect.value, 10) !== gameZoneNum
    ) {
      zoneSelect.value = String(gameZoneNum);
      this.currentSelectedZone = gameZoneNum;
    }

    const banner = document.getElementById("ui-zone-banner");
    if (banner) {
      const classic = this.renderer.renderMode === "classic_2d";
      if (screenMode === ScreenMode.TITLE) {
        banner.textContent = classic
          ? "ZONE X · KLASSIK 2D — MISSION MIT „START MISSION“ STARTEN"
          : "3D ORBITAL SHOWCASE / INTRO — DRÜCKE [SPACE / START], UM DIE MISSION ZU STARTEN";
      } else if (screenMode === ScreenMode.FEATURES) {
        banner.textContent =
          "FEATURES HOLOGRAMM-SCHAU — DRÜCKE [SPACE / START], UM ZONE ZU STARTEN";
      } else if (screenMode === ScreenMode.HALL_OF_FAME) {
        banner.textContent = "HALL OF FAME — KOMMANDANTEN-HIGHSCORES";
      } else if (activeCustom) {
        banner.textContent = `${activeCustom.title} — ${activeCustom.subtitle || ""} | Plutonium: ${this.state.remainingPlutonium}`;
      } else {
        banner.textContent = `ZONE ${String(gameZoneNum).padStart(2, "0")} [${classic ? "KLASSIK 2D" : "3D VOGELPERSPEKTIVE"}] — Plutonium: ${this.state.remainingPlutonium} | Matten: ${this.state.insulatingMatsCount}`;
      }
    }
  }

  /**
   * Renders the real-time FM Synthesizer Spectrum & Waveform Oscilloscope in the HUD.
   */
  renderAudioSpectrumHUD() {
    if (!this.spectrumCtx || !this.spectrumCanvas) return;
    const ctx = this.spectrumCtx;
    const w = this.spectrumCanvas.width;
    const h = this.spectrumCanvas.height;

    ctx.fillStyle = "rgba(6, 11, 24, 0.85)";
    ctx.fillRect(0, 0, w, h);

    const freq = this.pokey.getSpectrumData();
    const wave = this.pokey.getWaveformData();

    // Draw glowing frequency bars
    const barCount = 24;
    const barW = w / barCount;
    for (let i = 0; i < barCount; i++) {
      const val = freq[i] / 255.0;
      const barH = Math.max(2, val * (h - 6));
      const hue = 175 + i * 5;
      ctx.fillStyle = `hsla(${hue}, 95%, 60%, 0.85)`;
      ctx.fillRect(i * barW + 1, h - barH, barW - 2, barH);
    }

    // Draw FM waveform oscilloscope line on top
    ctx.strokeStyle = "#5fffe0";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let i = 0; i < wave.length; i++) {
      const x = (i / (wave.length - 1)) * w;
      const y = ((wave[i] - 128) / 128.0) * (h * 0.38) + h * 0.5;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  startLoop() {
    const tick = (now) => {
      if (this.input.isEditorModalActive()) {
        this.lastFrameTimestamp = this.lastRenderTimestamp = now;
        requestAnimationFrame(tick);
        return;
      }
      const dtRenderSec = Math.min(0.05, Math.max(0.001, (now - this.lastRenderTimestamp) * 0.001));
      this.lastRenderTimestamp = now;

      if (this.autoLoopEnabled) {
        if (this.pokey.isAudioClockActive()) {
          this.lastFrameTimestamp = now;
          this.accumulatorMs = 0.0;
          if (this.pokey.consumeRenderedFrameFlag()) {
            this.updateTelemetryUI();
          }
        } else {
          let delta = now - this.lastFrameTimestamp;
          if (delta > 100) delta = 100;
          this.lastFrameTimestamp = now;
          this.accumulatorMs += delta;

          while (this.accumulatorMs >= this.frameDurationMs) {
            const info = this.stepFrame();
            this.pokey.enqueueFrameEvents(info.events, info.totalCycles);
            this.updateTelemetryUI();
            this.accumulatorMs -= this.frameDurationMs;
          }
        }
      }

      // Advance butter-smooth 60/120fps 3D animations & render 3D Bird's-Eye Mesh pass every frame!
      const isInGame = this.state.currentScreenMode === ScreenMode.IN_GAME;
      this.animTracker.update(this.state.ram, dtRenderSec, isInGame);
      this.renderer.render3DPass();
      this.renderAudioSpectrumHUD();

      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
}
async function bootstrapGfxRedesignZoneX() {
  let bundle = window.ZONEX_ROM_BUNDLE;
  if (!bundle) {
    const res = await fetch("assets/zonex_rom_bundle.json");
    bundle = await res.json();
  }
  const app = new ZoneXApp(bundle);
  window.zoneXApp = app;
  if (new URLSearchParams(location.search).has("editor")) app.levelEditor.openEditor();
  app.startLoop();
}

bootstrapGfxRedesignZoneX();


})();
