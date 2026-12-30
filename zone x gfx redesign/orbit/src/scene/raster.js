import * as THREE from "three";
import { Blood } from "../blood.js";

// The WebGL and software paths share the entire scene graph, including camera,
// picking, object animation and materials. Only the last drawing step changes.
const EMISSION = 1, POLISHED = 2, PRISM = 3, TUNNEL = 4, GLOW = 5, SHADOW = 6;
const WHITE = new THREE.Color(0xffffff);

function stream(geometry) {
  const { position, normal, color, uv } = geometry.attributes;
  const vertices = new Float32Array(position.count * 11);
  const index = geometry.getIndex();
  const indices = index ? new Uint32Array(index.array) : Uint32Array.from(
    {length:position.count}, (_, i) => i,
  );
  for (let k=0; k<position.count; k++) {
    const j = k*11;
    for (let c=0; c<3; c++) {
      vertices[j+c] = position.array[k*3+c];
      vertices[j+c+3] = normal?.array[k*3+c] ?? 0;
      vertices[j+c+6] = color?.array[k*3+c] ?? 1;
    }
    vertices[j+9] = uv?.array[k*2] ?? 0;
    vertices[j+10] = uv?.array[k*2+1] ?? 0;
  }
  return { vertices, indices, scratch:position.count*8 };
}

function styleOf(material, glow) {
  if (material.isShaderMaterial) return material.uniforms.open ? TUNNEL : PRISM;
  if (material.map === glow) return material.blending === THREE.AdditiveBlending ? GLOW : SHADOW;
  if (material.isMeshBasicMaterial) return EMISSION;
  return material.metalness > .4 ? POLISHED : 0;
}

export class Raster {
  constructor(canvas, module, forge) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d", {alpha:true});
    this.forge = forge;
    this.blood = new Blood(module);
    this.api = this.blood.api;
    this.fields = this.blood.reserve(35);
    this.buffers = new Map();
    this.meshes = new WeakMap();
    this.maps = new WeakMap();
    this.motes = new Map();
    this.mvp = new THREE.Matrix4();
    this.normal = new THREE.Matrix3();
    this.combined = new THREE.Matrix4();
    this.matrix = new THREE.Matrix4();
    this.lens = new THREE.Matrix4();
    this.vec = new THREE.Vector3();
    this.frustum = new THREE.Frustum();
  }

  // Bounded reusable staging slots. Never hold a JS view across memory.grow.
  reserve(key, words) {
    const existing = this.buffers.get(key);
    if (existing?.words >= words) return existing.ptr;
    if (existing) this.api.blood_free(existing.ptr, existing.words * 4);
    const ptr = this.blood.reserve(words);
    this.buffers.set(key, { ptr, words });
    return ptr;
  }

  resize(width, height, quality) {
    const factor = quality === "low" ? .75 : quality === "high" ? 1.65 : 1.27;
    const pixels = quality === "high" ? 3100000 : 1750000;
    const ratio = Math.min(factor, Math.sqrt(pixels / (width * height)));
    const fast = Math.min(ratio, Math.sqrt(390000 / (width * height)));
    this.full = [Math.max(1, Math.round(width * ratio)), Math.max(1, Math.round(height * ratio))];
    this.fast = [Math.max(1, Math.round(width * fast)), Math.max(1, Math.round(height * fast))];
    const maxPixels = this.full[0]*this.full[1];
    this.frame = this.reserve("frame", maxPixels * 2);
    this.plate = new Uint32Array(2 * maxPixels);
    this.matrix.identity();
  }

  resolution(moving) {
    const [w,h] = moving ? this.fast : this.full;
    if (this.canvas.width === w && this.canvas.height === h && this.n) return;
    this.canvas.width = w;
    this.canvas.height = h;
    this.n = w*h;
    this.matrix.identity();
  }

  texture(map) {
    if (!map) return { ptr:this.fields, side:0 };
    if (!this.maps.has(map)) {
      const canvas = map.image;
      const side = canvas.width;
      const ptr = this.blood.reserve(side*side);
      const rgba = canvas.getContext("2d").getImageData(0,0,side,side).data;
      new Uint8Array(this.api.memory.buffer, ptr, rgba.length).set(rgba);
      this.maps.set(map,{ ptr, side });
    }
    return this.maps.get(map);
  }

  drawMesh(object) {
    const { geometry, material, matrixWorld } = object;
    if (!this.meshes.has(geometry)) this.meshes.set(geometry, stream(geometry));
    const {vertices, indices, scratch} = this.meshes.get(geometry);
    const staging = this.reserve("mesh",vertices.length + indices.length + scratch);
    const ib = staging + vertices.byteLength;
    const {ptr, side} = this.texture(material.map);
    const memory = this.api.memory.buffer;
    new Float32Array(memory,staging,vertices.length).set(vertices);
    new Uint32Array(memory,ib,indices.length).set(indices);
    const m = new Float32Array(memory,this.fields,35);
    this.mvp.multiplyMatrices(this.combined,matrixWorld).toArray(m);
    this.normal.getNormalMatrix(matrixWorld).toArray(m,16);
    this.eye.toArray(m,25);
    (material.color ?? WHITE).toArray(m,28);
    m[31] = Number(material.side === THREE.DoubleSide);
    m[32] = material.uniforms?.time?.value || 0;
    m[33] = material.uniforms?.open?.value || 0;
    m[34] = material.opacity;
    const ok = this.api.orbit_raster(
      this.canvas.width, this.canvas.height, this.frame, this.n, this.frame+this.n*4, this.n,
      staging, vertices.length, ib, indices.length, ib+indices.byteLength,scratch,
      this.fields, m.length, ptr, side*side,side,styleOf(material, this.forge.glow),
    );
    if (!ok) throw Error("Ungültiges Dreiecksnetz.");
  }

  mote(color,sheet) {
    const id = (sheet?.userData.kind??"glow") + "-" + color.getHex();
    if (this.motes.has(id)) return this.motes.get(id);
    const canvas = document.createElement("canvas");
    const source=sheet?.image??this.forge.glow.image;
    canvas.width=source.width;canvas.height=source.height;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(source,0,0);
    ctx.globalCompositeOperation = "source-in";
    ctx.fillStyle = color.getStyle();
    ctx.fillRect(0,0,canvas.width,canvas.height);
    this.motes.set(id,canvas);
    return canvas;
  }

  // Glows are additive sprites. Check scene depth at the light source before
  // drawing so a light on the far side of the hull cannot bleed through it.
  flares(items, camera) {
    const {ctx, vec, canvas:{width:w, height:h}} = this;
    const depth = new Float32Array(this.api.memory.buffer,this.frame+this.n*4,this.n);
    const focal = camera.projectionMatrix.elements[5] * h * .5;
    ctx.globalCompositeOperation = "lighter";
    for (const obj of items) {
      const {material, matrixWorld} = obj;
      const fx=obj.userData.fx;
      const paint = this.mote(material.color,fx?material.map:null);
      const coords = obj.isPoints ? obj.geometry.attributes.position : null;
      const basis=matrixWorld.elements;
      const size = coords ? material.size : Math.hypot(basis[0],basis[1],basis[2]);
      const tall = coords ? size : Math.hypot(basis[4],basis[5],basis[6]);
      const thruster = obj.userData.thruster !== undefined;
      ctx.globalAlpha = material.opacity * (thruster || fx ? 1 : coords || size <= 1 ? .9 : .66);
      for (let i=0; i<(coords?.count ?? 1); i++) {
        if (coords) vec.fromBufferAttribute(coords,i).applyMatrix4(matrixWorld);
        else vec.setFromMatrixPosition(matrixWorld);
        vec.applyMatrix4(camera.matrixWorldInverse);
        const z = -vec.z;
        if (z < .2) continue;
        vec.applyMatrix4(camera.projectionMatrix);
        const x = (1 + vec.x) * w * .5, y = (1 - vec.y) * h * .5;
        if (x<0 || y<0 || x>=w || y>=h) continue;
        const sx = size * focal/z, sy = tall*focal/z;
        const below = Math.min(h-1,Math.floor(y+(thruster?sy*.23:0)));
        if (depth[below*w + Math.floor(x)] * (z-size*.29) > 1) continue;
        if (fx) {
          ctx.save();
          ctx.translate(x,y);
          ctx.rotate(-material.rotation);
          ctx.drawImage(paint,fx.x,fx.y,fx.size,fx.size,-sx*obj.center.x,-sy*(1-obj.center.y),sx,sy);
          ctx.restore();
        } else ctx.drawImage(paint,x-sx*.5,y-sy*.5,sx,sy);
      }
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  }

  render(view) {
    const { camera, scene, actorsRoot, platform, debrisRoot } = view;
    const moving = view.orbit.moving;
    this.resolution(moving);
    scene.updateMatrixWorld();
    this.combined.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    this.frustum.setFromProjectionMatrix(this.combined);
    this.eye = this.eye ?? new THREE.Vector3();
    this.eye.setFromMatrixColumn(camera.matrixWorld,2);
    const flares = [], blends = [];
    const submit = obj => {
      if (obj.isMesh) {
        if (!this.frustum.intersectsObject(obj)) return;
        if (obj.material.transparent) blends.push(obj);
        else this.drawMesh(obj);
      } else if (obj.isSprite || obj.isPoints) flares.push(obj);
    };
    const rgbaDepth = () => new Uint32Array(this.api.memory.buffer,this.frame,2*this.n);
    // Static geometry stays in color and depth until the camera moves.
    if (moving || this.moving || !this.matrix.equals(camera.matrixWorld) || !this.lens.equals(camera.projectionMatrix)) {
      this.matrix.copy(camera.matrixWorld);
      this.lens.copy(camera.projectionMatrix);
      rgbaDepth().fill(0);
      debrisRoot.traverseVisible(submit);
      const deck = moving && view.preview ? view.preview : platform;
      deck.traverseVisible(submit);
      for (const obj of blends) this.drawMesh(obj);
      blends.length = 0;
      if (!moving) this.plate.set(rgbaDepth());
      this.fixed = flares.slice();
    } else {
      rgbaDepth().set(this.plate.subarray(0,2*this.n));
      flares.push(...this.fixed);
    }
    this.moving = moving;
    actorsRoot.traverseVisible(submit);
    for (const obj of blends) this.drawMesh(obj);
    const rgba = new Uint8ClampedArray(this.api.memory.buffer,this.frame,this.n*4);
    this.ctx.putImageData(new ImageData(rgba,this.canvas.width,this.canvas.height),0,0);
    this.flares(flares,camera);
  }
}
