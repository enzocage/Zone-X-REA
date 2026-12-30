import * as THREE from "three";
import { TileType as T } from "../../../src/config/Constants.js";
import { obstacles } from "../mission.js";
import { col, row } from "../sectors.js";
import { lamps, light, group, PI, TAU, random } from "./forge.js";
import {flux, flashFrame} from "./flux.js";
import { RISE } from "./deck.js";

import { Pulse, trail } from "./form-trail.js";

export class Navigation {
  constructor(view) {
    this.view = view;
    this.caster = new THREE.Raycaster();
    this.box = new THREE.Box3();
    this.hit = new THREE.Vector3();
    const { forge, actorsRoot } = view;
    this.highlight = group(actorsRoot);
    this.highlight.visible = false;
    this.markers = group(actorsRoot);
    const p = forge.parts(), color=forge.form?light(0x17181c):lamps.ice;
    for (let k = 0; k < 4; k++) {
      const dx = k % 2 ? 1 : -1;
      const dz = k < 2 ? 1 : -1;
      p.box(color, .327*dx, 0, .445*dz, .271,.017,.041);
      p.box(color, .445*dx, 0, .327*dz, .041,.017,.271);
    }
    p.build(this.highlight);
    if(!forge.form)forge.pool(this.highlight, 0x3adcff, 0, 0, 0, .68, .47);
    this.burst = forge.form ? new Pulse(forge, actorsRoot) : new Burst(forge, actorsRoot);
    if(forge.form)this.trail=trail(view);
  }

  pick(x, y, state) {
    this.caster.setFromCamera({ x: x * 2 / innerWidth - 1, y: 1 - y * 2 / innerHeight },
      this.view.camera);
    const m = this.view.mission;
    const ray = this.caster.ray;
    let distance = Infinity, picked = -1;
    const test = (i, base, size, height) => {
      this.box.min.set(col(i) - size, base - .06, row(i) - size);
      this.box.max.set(col(i) + size, base + height, row(i) + size);
      if (!ray.intersectBox(this.box, this.hit)) return;
      const d = this.hit.distanceToSquared(ray.origin);
      if (d < distance) {
        distance = d;
        picked = i;
      }
    };
    for (const i of m.cells) {
      const t = m.tile(state, i);
      const y0 = m.elevation(state,i)*RISE;
      // Use the physical cell footprint, plus a separate hit volume around
      // tall objects so the crystal itself can also be clicked.
      test(i, y0, .5, obstacles.has(t) ? .69 : .04);
      if (t === T.PLUTONIUM) test(i, y0, .36, m.study?.21:1.14);
      if (t === T.CONTAINER) test(i, y0, .432, .25);
      if (i === m.exit) test(i, y0, .554, 1.57);
      if (i === state.pos) test(i,y0,.331,1.12);
      if ([T.KEY,T.SPADE,T.INSULATING_MAT].includes(t)) test(i, y0, .29, .75);
    }
    return picked;
  }

  hover(i) {
    const { state, mission } = this.view;
    this.highlight.visible = i >= 0 && !obstacles.has(mission.tiles[i]) && state.pos !== i;
    if (this.highlight.visible) {
      this.highlight.position.copy(this.view.position(state, i));
      this.highlight.position.y += .067;
    }
  }

  trace(state, moves, hint = false) {
    const { mission, forge } = this.view;
    forge.release(this.markers);
    if (!moves.length) return;
    const p = forge.parts(), color = forge.form ? light(hint?0x17181c:0x2145dd) : hint ? lamps.gold : lamps.ice;
    for (let j = 0; j < Math.min(moves.length, 72); j++) {
      const d = moves[j], next = mission.move(state, d);
      if (!next) break;
      const i = state.pos + d;
      const a = this.view.position(state, state.pos);
      const b = this.view.position(next, i);
      const h = Math.max(a.y,b.y) + .106;
      if (d) {
        const v = b.clone().sub(a);
        for (const q of [.36,.63,.89]) {
          const spot = a.clone().lerp(b,q);
          p.cylinder(color, spot.x, h, spot.z, .049, .026, 8);
        }
        if (j === 0 && hint) {
          const angle = Math.atan2(v.x,v.z);
          for (const sign of [-1,1]) {
            p.box(color, a.x + v.x*.57 + sign*v.z*.09, h+.017, a.z + v.z*.57 - sign*v.x*.09,
              .252,.033,.075).rotation.y=angle+sign*.61;
          }
        }
      } else p.ring(forge.form ? color : lamps.warm, a.x, h, a.z, .278, .319, .03);
      if (j === moves.length - 1) {
        p.ring(color, b.x, b.y + .071, b.z, .453, .486, .025, .004, 32);
      }
      state = next;
    }
    p.build(this.markers);
  }
}

class Burst {
  constructor(forge, parent) {
    const rand = random(17);
    this.count = 42;
    this.shock=flux(parent,"impact",0xffca41,[0,0,0],2.42,2.42,.89);
    this.shock.visible=false;
    this.velocity = [];
    this.points = new Float32Array(this.count * 3);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(this.points,3));
    const material = new THREE.PointsMaterial({ size: .17, map: forge.glow, transparent: true,
      depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
    this.cloud = new THREE.Points(geometry,material);
    parent.add(this.cloud);
    this.cloud.visible = false;
    this.cloud.frustumCulled = false;
    for (let i=0; i<this.count; i++) {
      const a = rand()*TAU, r = .6 + rand()*1.84;
      this.velocity.push(new THREE.Vector3(Math.cos(a)*r,1.55+rand()*2.9,Math.sin(a)*r));
    }
  }

  reset() { this.shock.visible=this.cloud.visible = false; }

  fire(position, color) {
    this.age = 0;
    this.cloud.material.color.setHex(color);
    this.cloud.visible = true;
    this.cloud.position.copy(position);
    this.cloud.position.y += .32;
    this.shock.position.copy(this.cloud.position);
    this.shock.material.color.setHex(color);
    this.shock.visible=true;
    flashFrame(0);
  }

  tick(dt) {
    if (!this.cloud.visible) return;
    const t = this.age += dt;
    if (t >= .73) return this.reset();
    flashFrame(t/.73);
    this.cloud.material.opacity = 1 - (t/.73)**2;
    for (let k = 0; k < this.count; k++) {
      const v = this.velocity[k];
      this.points[3*k] = v.x * t;
      this.points[3*k+1] = v.y*t - 4.77*t*t;
      this.points[3*k+2] = v.z*t;
    }
    this.cloud.geometry.attributes.position.needsUpdate = true;
  }
}
