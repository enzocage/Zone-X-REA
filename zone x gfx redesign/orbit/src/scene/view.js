import * as THREE from "three";
import { TileType as T } from "../../../src/config/Constants.js";
import { col, row } from "../sectors.js";
import { Forge, group, random } from "./forge.js";
import { deck, RISE } from "./deck.js";
import { pilot, drone } from "./actors.js";
import { core, portal, socket } from "./reactors.js";
import { Navigation } from "./navigation.js";
import { Scanner } from "./scanner.js";
import { DeckCache } from "./cache.js";
import { Raster } from "./raster.js";
import { device } from "./devices.js";
import { OrbitCamera } from "./camera.js";
import { animateFlux } from "./flux.js";
import { orbitingMobile } from "./mobile.js";
import { escort } from "./ship.js";
import { stars, debris, sky } from "./space.js";

import { printSky } from "./form-space.js";
import { formBoard, projectedShade } from "./form-board.js";
import { marble, pursuer, pressure, token, gate } from "./form-pieces.js";
import { formDevice } from "./form-devices.js";

export class View {
  constructor(canvas, module) {
    this.forge = new Forge(module);
    // Software WebGL still reports a working context on many cloud machines.
    // Probe a detached canvas so we can use Canvas2D on the original if needed.
    const request = new URLSearchParams(location.search).get("renderer");
    const options = { antialias:true, alpha:true, powerPreference:"high-performance" };
    const screen = canvas.cloneNode(false);
    const gl = request === "blood" ? null : screen.getContext("webgl2",options);
    const debug = gl?.getExtension("WEBGL_debug_renderer_info");
    this.software = debug && /swiftshader|llvmpipe|software/i.test(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL));
    if (gl && (!this.software || request === "webgl")) {
      canvas.replaceWith(screen);
      this.canvas = screen;
      this.renderer = new THREE.WebGLRenderer({canvas:screen, context:gl, ...options});
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFShadowMap;
      this.renderer.shadowMap.autoUpdate = false;
      this.cache = new DeckCache();
      screen.addEventListener("webglcontextrestored", () => {
        this.cache.matrix.identity();
        this.renderer.shadowMap.needsUpdate = true;
      });
    } else {
      this.canvas = canvas;
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
      this.raster = new Raster(canvas,module,this.forge);
    }
    this.canvas.dataset.renderer = this.renderer ? "webgl2" : "blood";
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(29, 1, .2, 650);
    this.scene.add(this.camera);
    const hemi = new THREE.HemisphereLight(0xcce5ff, 0x5377dc, 1.00);
    const key = this.key = new THREE.DirectionalLight(0xffeddb, 2.76);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.normalBias = .018;
    key.shadow.bias = -.00017;
    key.shadow.radius = 3;
    const edge = new THREE.DirectionalLight(0x5eaeff, 1.98);
    edge.position.set(1, .8, -2);
    const fill = new THREE.DirectionalLight(0x87ceff, .47);
    fill.position.set(-2, .5, 1.1);
    this.scene.add(hemi, key, key.target, edge, fill);
    this.world = group(this.scene);
    this.debrisRoot = group(this.camera);
    this.space = debris(this.forge, this.camera, this.debrisRoot);
    this.time = 0;
    if (this.cache) this.scene.add(this.cache.quad);
  }

  quality(config) {
    this.settings=config;
    const {quality,reduced,look}=config;
    const changed = this.forge.look !== look;
    this.forge.look=look;
    this.forge.form=look==="form";
    document.body.classList.toggle("form",this.forge.form);
    document.querySelector('meta[name="theme-color"]').content=this.forge.form?"#f7f5ed":"#060f21";
    this.forge.graphic = look === "graphic";
    document.body.classList.toggle("graphic", this.forge.graphic);
    this.debrisRoot.visible = look === "orbital";
    this.detail = quality;
    this.economy = quality === "low";
    this.reduced = reduced;
    this.useCache = this.economy || (quality === "auto" && !!this.software);
    this.cache?.matrix.identity();
    if (changed && this.mission) {
      const state = this.state, orbit = this.orbit, angle = this.angle;
      this.load(this.mission,orbit);
      this.angle=angle;
      this.sync(state);
    }
  }

  load(mission, camera) {
    this.forge.release(this.world);
    this.mission = mission;
    const { forge, key } = this;
    this.platform = group(this.world);
    const world = this.actorsRoot = group(this.world);
    this.cache?.matrix.identity();
    this.orbit = camera ?? new OrbitCamera(this.camera, mission);
    this.orbit.applyStyle(forge.form, !camera);
    this.sky = forge.form ? printSky(mission.index) : sky(mission.index,forge.graphic);
    this.cast = forge.form ? projectedShade(mission,this.camera) : null;
    if(this.raster) this.raster.matrix.identity();
    const center = this.orbit.origin;
    const span = this.orbit.span * .83;
    key.target.position.copy(center);
    key.position.set(-7, 14, 6).normalize().multiplyScalar(span * 2.8).add(center);
    Object.assign(key.shadow.camera, { left: -span, right: span, top: span, bottom: -span,
      near: .2, far: span * 5 });
    key.shadow.camera.updateProjectionMatrix();
    if (this.renderer) this.renderer.shadowMap.needsUpdate = true;

    const surface = forge.form?formBoard:deck;
    surface(forge, this.platform, mission);
    this.preview = null;
    if (this.raster && mission.cells.length <= 240) {
      this.preview = group(this.world);
      surface(forge,this.preview,mission,true);
    }
    this.actors = [];
    this.goal = null;
    this.patrols = [];
    const rand = random(805);
    for (const i of mission.cells) {
      const t = mission.tiles[i];
      if (i !== mission.exit && ((!t && !mission.devices[i]) || [T.PLAYER_START,T.WALL,T.WARP_FRAME_LEFT,T.WARP_FRAME_RIGHT].includes(t))) continue;
      const rig = group(world, col(i), RISE * mission.floors[i], row(i));
      let prop;
      if (t === T.PLUTONIUM) prop = mission.study ? pressure(forge,rig,Boolean(mission.bits[i]&mission.pair)) :
        forge.form ? token(forge,rig,false) : core(forge, rig, rand);
      if (t === T.CONTAINER) prop = forge.form ? token(forge,rig,true) : socket(forge, rig, rand);
      if (i === mission.exit) this.goal = prop = forge.form ? gate(forge,rig) : portal(forge, rig);
      prop ??= (forge.form ? formDevice : device)(forge, rig, mission, i);
      if (prop) this.actors.push({i,prop});
    }
    for (const route of mission.patrols) this.patrols.push({ ...(forge.form ? pursuer : drone)(forge, world), route });
    this.player = (forge.form ? marble : pilot)(forge, world);
    this.loadEscort();
    this.angle = -.12;
    this.travel = 0;
    this.nav = new Navigation(this);
    this.scanner = new Scanner(this,document.querySelector("#scanner"));
    this.stride = 1;
    this.sync(mission.start);
    this.resize();
  }

  loadEscort() {
    if(this.support?.parent === this.actorsRoot)this.forge.release(this.support);
    else this.support=group(this.actorsRoot);
    this.escort=(this.forge.form?orbitingMobile:escort)(this.forge,this.support,this.settings);
  }

  resize() {
    this.orbit.resize(innerWidth, innerHeight);
    if(!this.forge.form)stars(document.querySelector("#stars"));
    this.scanner.resize();
    if(this.raster) return this.raster.resize(innerWidth,innerHeight,this.detail);
    this.renderer.setPixelRatio(this.economy ? .78 : Math.min(window.devicePixelRatio || 1, this.useCache ? 1.25 : 1.75));
    this.renderer.setSize(innerWidth, innerHeight, false);
  }

  position(state, i) {
    return new THREE.Vector3(col(i), this.mission.elevation(state, i) * RISE, row(i));
  }

  sync(state) {
    this.jumpAngle=undefined;
    this.state = state;
    this.travel = 0;
    this.player.root.scale.setScalar(1);
    this.player.cursor.visible = true;
    this.player.body.position.x = this.player.body.position.z = 0;
    this.player.tilt.position.y = 0;
    this.nav.hover(-1);
    this.player.root.position.copy(this.position(state, state.pos));
    this.player.cargo.visible = state.load;
    for (const {i,prop} of this.actors)
      prop.sync?.(state, Boolean(this.mission.bits[i] && (this.mission.bits[i] & state.used)));
    for (const {root,warning,route} of this.patrols) {
      root.position.copy(this.position(state, route[state.phase]));
      warning.position.copy(this.position(state, route[(state.phase+1)%4]));
    }
  }

  animate({from, next, d, lift, warp, progress}) {
    const { forge, player, mission } = this;
    const curve = (kind, t) => forge.blood.curve(kind, t);
    const t = progress;
    const u = curve(5, t);
    const a = this.position(from, from.pos);
    const b = this.position(next, next.pos);
    const dirX = col(from.pos+d) - col(from.pos);
    const dirZ = row(from.pos+d) - row(from.pos);
    if (t === 0) {
      this.stride *= -1;
      this.fromAngle = this.angle;
      this.orbit.follow = true;
      this.nav.hover(-1);
    }
    if (d) {
      const turn = Math.atan2(dirX,dirZ) - this.fromAngle;
      this.angle = this.fromAngle + Math.atan2(Math.sin(turn), Math.cos(turn)) * curve(1,t);
    }
    this.travel = d ? Math.sin(Math.PI * t) : 0;
    player.tilt.position.y = .092*this.travel;
    player.root.position.lerpVectors(a,b,u);
    if (lift) {
      player.root.position.lerpVectors(a,b,curve(5,t*2.7));
      const height = THREE.MathUtils.lerp(a.y, b.y, curve(0,(t-.36)/.64));
      player.root.position.y = height;
      this.actors.find(e=>e.i===next.pos)?.prop.move(height);
    } else if (warp) {
      const entry = this.position(from, from.pos+d);
      player.root.position.lerpVectors(a,entry,curve(5,t*3));
      if (t >= .5) player.root.position.copy(b);
      player.root.scale.setScalar(1 - curve(3,(t-.13)*2.8) + curve(2,(t-.5)*2));
    } else if (a.y !== b.y) {
      player.root.position.y = THREE.MathUtils.lerp(a.y,b.y,
        a.y < b.y ? curve(0,t*1.52) : curve(0,(t-.33)*1.5));
      player.tilt.position.y += .079 * this.travel;
    }
    for (const {root,route} of this.patrols)
      root.position.lerpVectors(this.position(from,route[from.phase]),
        this.position(next,route[next.phase]),u);
  }

  land(segment) {
    const {from,next,warp} = segment;
    this.sync(next);
    if (next.used !== from.used || next.power !== from.power || warp || this.mission.won(next)) {
      const color = this.mission.won(next) || next.left < from.left ? 0x22ffd2 :
        warp ? 0xbe65ff : 0xffc333;
      this.nav.burst.fire(this.player.root.position,color);
    }
  }

  jump(fraction) {
    const t = this.forge.blood.curve(0, fraction*1.52);
    const {root, cursor} = this.player;
    cursor.visible = false;
    root.scale.setScalar(Math.max(.0001,1-t));
    root.position.y = this.mission.floors[this.mission.exit]*RISE + .91*t;
    this.angle = (this.jumpAngle ??= this.angle) + 1.65 * t;
    this.goal?.jump?.(fraction);
  }

  draw(dt) {
    const t = this.time += this.reduced ? 0 : dt;
    const {root, body, tilt, head, eyes, cursor, cargo} = this.player;
    this.orbit.update(this.reduced ? 1 : dt, root.position);
    const compact = this.orbit.tactical || this.orbit.scale > 1.12 ||
      !this.orbit.follow || this.mission.index < 0;
    document.body.classList.toggle("compact",compact);
    const yaw = this.orbit.yaw;
    animateFlux(t);
    this.sky(yaw,this.orbit.pitch,this.reduced,t,this.economy);
    if(this.reduced)this.nav.burst.reset();
    else this.nav.burst.tick(dt);
    if(this.player.pose) this.player.pose(t,this.camera,this.travel);
    else {
    body.position.y = .016 + .016 * Math.sin(t * 3);
    tilt.rotation.y = this.angle;
    tilt.rotation.x = .089 * Math.cos(this.angle) * this.travel;
    tilt.rotation.z = -.089 * Math.sin(this.angle) * this.travel;
    this.player.feet.forEach((foot,k) => {
      const v = this.stride*(k ? 1 : -1)*this.travel;
      foot.position.y = .088 * Math.max(0, v);
      foot.position.z = .116 * v;
    });
    head.rotation.x = -.35 - Math.max(0,this.orbit.pitch-.9)*.87;
    head.rotation.y = .128 * Math.sin(.99*t);
    eyes.scale.y = Math.abs(t%4.6 - 3.9) < .07 ? .075 : 1;
    cursor.position.y = 1.69 + .045 * Math.cos(t * 3.5);
    cursor.quaternion.copy(this.camera.quaternion);
    cargo.rotation.y = t;
    }
    for (const {prop} of this.actors) prop.tick?.(t, yaw, this.orbit.pitch);
    for (const {body} of this.patrols) {
      body.position.y = .52 + .072 * Math.sin(t * 3);
      body.rotation.y = yaw + .345 * Math.cos(t);
      body.rotation.x = -.32;
    }
    if(this.debrisRoot.visible) this.space(this.useCache || this.raster ? 0 : t, this.orbit);
    this.cast?.();
    this.nav.trail?.();
    this.escort?.(t,this.camera,this.orbit,this.settings.escort && !compact);
    this.scanner.draw();
    if (this.raster) return this.raster.render(this);
    if (this.useCache) this.cache.draw(this);
    else this.renderer.render(this.scene, this.camera);
  }
}
