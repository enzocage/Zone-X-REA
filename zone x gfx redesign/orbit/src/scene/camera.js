import * as THREE from "three";
import { FORM, col, row } from "../sectors.js";
import { RISE } from "./deck.js";
import { PI } from "./forge.js";

export const AZIMUTH = -.393;
const ELEVATION = .813;
const {sin, cos, tan} = Math;

// Project the occupied footprint instead of fitting the 62 × 32 storage grid.
// This also fits rotated, irregular sectors without clipping the tallest tower.
export class OrbitCamera {
  constructor(camera, mission) {
    this.camera = camera;
    this.points = [];
    let left = Infinity, right = -Infinity, top = Infinity, bottom = -Infinity;
    for (const i of mission.cells) {
      const x = col(i), z = row(i);
      left = Math.min(left, x); right = Math.max(right, x);
      top = Math.min(top, z); bottom = Math.max(bottom, z);
      const y = mission.floors[i] * RISE;
      const cap = i === mission.exit ? 1.86 : 1.04;
      for (const a of [-.5, .5])
        for (const b of [-.5, .5]) this.points.push([x + a, z + b, y + cap]);
    }
    this.origin = new THREE.Vector3((right + left) / 2, 0, (top + bottom) / 2);
    this.bounds = [left, right, top, bottom];
    this.span = Math.max(right - left + 1, bottom - top + 1);
    this.orbitalPitch = mission.study && mission.index!==FORM ? .961 : mission.index >= 8 && !mission.study ? .94 : mission.index < 0 ? 1.01 : ELEVATION;
    this.defaultPitch=this.orbitalPitch;
    this.azimuth=AZIMUTH;
    this.initial = true;
    this.reset(true);
  }

  applyStyle(form, snap) {
    this.form=form;
    this.azimuth=form?-.398:AZIMUTH;
    this.defaultPitch=form?Math.max(.725,this.orbitalPitch-.095):this.orbitalPitch;
    if (snap) this.reset(true);
  }

  reset(snap = false) {
    this.angle = this.azimuth;
    this.elevation = this.defaultPitch;
    this.tactical = false;
    this.scale = this.span > 22 ? 1.86 : 1;
    this.panX = this.panZ = 0;
    this.follow = true;
    if (snap) {
      this.yaw = this.angle; this.pitch = this.elevation;
      this.zoom = this.scale; this.x = this.origin.x; this.z = this.origin.z;
    }
  }

  resize(width, height) {
    this.width = width;
    this.height = height;
    this.camera.aspect = width / height;
    this.camera.fov = this.form ? 18 : 29;
    this.verticalFill = height < 500 ? .69 : .779;
    this.camera.clearViewOffset();
    // In portrait, place the board between the objective and touch controls.
    // An off-axis frustum keeps ray picking and the projected tiles in sync.
    if (height >= width || (width <= 720 && height > 570)) {
      const top = document.querySelector("#objective").getBoundingClientRect().bottom + 17;
      const pad = document.querySelector("#directions").getBoundingClientRect();
      const bottom = (pad.width ? pad.top : document.querySelector("footer").getBoundingClientRect().top) - 12;
      this.verticalFill = Math.max(.39, (bottom - top) / height);
      this.camera.setViewOffset(width, height, 0, (height - top - bottom) / 2, width, height);
    }
    this.fitKey = "";
    this.camera.updateProjectionMatrix();
  }

  toggleScan() {
    this.tactical = !this.tactical;
    if (this.tactical) {
      const {angle,elevation,scale,panX,panZ,follow} = this;
      this.saved = {angle,elevation,scale,panX,panZ,follow};
      this.angle = Math.round(this.yaw / (2*PI)) * (2*PI);
      this.elevation = PI/2 - .007;
      this.scale = 1;
      this.follow = true;
    } else {
      this.saved.angle += Math.round((this.yaw-this.saved.angle)/(2*PI))*2*PI;
      Object.assign(this,this.saved);
    }
  }

  pan(dx, dy) {
    if (this.follow) { this.panX = this.x; this.panZ = this.z; this.follow = false; }
    const factor = 2 * this.distance * tan(this.camera.fov * PI / 360) / this.height;
    const [x0, x1, z0, z1] = this.bounds;
    this.panX = THREE.MathUtils.clamp(this.panX - factor * (dx * cos(this.yaw)
      + dy * sin(this.yaw) / sin(this.pitch)), x0, x1);
    this.panZ = THREE.MathUtils.clamp(this.panZ - factor * (-dx * sin(this.yaw)
      + dy * cos(this.yaw) / sin(this.pitch)), z0, z1);
  }

  rotate(steps) { this.angle += steps * PI / 2; }
  magnify(factor) {
    this.scale = THREE.MathUtils.clamp(this.scale * factor, .74, Math.max(2.4, this.span / 6));
    if (this.scale <= 1.01) this.follow = true;
  }
  get quadrant() { return Math.round(this.yaw / (PI / 2)); }

  fit() {
    const {yaw, pitch, origin, width, height} = this;
    const w = cos(yaw), v = sin(yaw), u = cos(pitch), h = sin(pitch);
    const half = tan(this.camera.fov * PI / 360);
    const hs = half * this.camera.aspect * (width < 700 ? .956 : .917);
    const vs = half * this.verticalFill;
    let far = -Infinity, near = Infinity, left = Infinity, right = -Infinity;
    let dist = 3;
    for (const [px, pz, y] of this.points) {
      const x = px - origin.x, z = pz - origin.z;
      const across = w*x - v*z, back = v*x + w*z;
      const depth = u*back;
      const top = u*y - h*back;
      const bottom = -u*1.03 - h*back;
      // Required distance for the two projected limits of every occupied tile.
      right = Math.max(right, across + hs * (depth + h*y));
      left = Math.min(left, across - hs * (depth + h*y));
      far = Math.max(far, top + vs * (depth + h*y));
      near = Math.min(near, bottom - vs * (depth - h*1.03));
    }
    dist = Math.max(dist, (far - near) / (2 * vs), (right - left) / (2 * hs));
    this.correctionX = (right + left) * .5;
    this.correctionY = (far + near) * .5;
    this.fitted = dist;
    this.fitKey = [width, height, pitch, yaw].join();
  }

  update(dt, player, shake = 0) {
    const weight = this.initial ? 1 : 1 - Math.exp(-dt * 13);
    const blend = (v, end) => Math.abs(v-end) < .0005 ? end : THREE.MathUtils.lerp(v, end, weight);
    this.yaw = blend(this.yaw, this.angle);
    this.pitch = blend(this.pitch, this.elevation);
    this.zoom = blend(this.zoom, this.scale);
    if (this.fitKey !== [this.width,this.height,this.pitch,this.yaw].join()) this.fit();
    const d = this.distance = this.fitted / this.zoom;
    const {camera, yaw, pitch} = this;
    const amount = THREE.MathUtils.clamp((this.zoom - 1) * 1.55, 0, 1);
    const towards = (a,b) => THREE.MathUtils.lerp(a, b, amount);
    // With a large Studio maze in follow mode, keep the pilot in the inner
    // half of the screen and leave some explorable space around the edges.
    const [left,right,top,bottom] = this.bounds;
    const inset = Math.min(d * .115, (right-left)/2, (bottom-top)/2);
    const focusX = THREE.MathUtils.clamp(player.x, left+inset, right-inset);
    const focusZ = THREE.MathUtils.clamp(player.z, top+inset, bottom-inset);
    const nextX = this.follow ? towards(this.origin.x, focusX) : this.panX;
    const nextZ = this.follow ? towards(this.origin.z, focusZ) : this.panZ;
    this.x = blend(this.x, nextX);
    this.z = blend(this.z, nextZ);
    this.moving = this.angle !== this.yaw || this.zoom !== this.scale ||
      this.pitch !== this.elevation || this.x !== nextX || this.z !== nextZ;
    this.initial = false;
    const x = towards(this.correctionX, 0), y = towards(this.correctionY, player.y + .5);
    const center = new THREE.Vector3(
      this.x + cos(yaw)*x - sin(yaw)*sin(pitch)*y + shake,
      y*cos(pitch),
      this.z - sin(yaw)*x - cos(yaw)*sin(pitch)*y,
    );
    camera.position.set(sin(yaw)*cos(pitch)*d, sin(pitch)*d, cos(yaw)*cos(pitch)*d).add(center);
    camera.lookAt(center);
    camera.updateMatrixWorld();
  }
}
