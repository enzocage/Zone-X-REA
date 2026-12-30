import * as THREE from "three";
import { Blood } from "../blood.js";

export const PI = Math.PI;
export const TAU = Math.PI * 2;
export const paint = {
  shell: 0xd5e6f4, white: 0xf6fcff, blue: 0x2261ac, trim: 0x57789e,
  rim: 0x344c6c, dark: 0x16233a, glass: 0x071429, ink: 0x080f20,
  yellow: 0xffc329, orange: 0xff7716, red: 0xe43442, mint: 0x02e6c6,
};
// Material in the upper byte lets the parts of a model share vertex buffers.
export const light = color => color + 0x1000000;
export const metal = color => color + 0x2000000;
export const lamps = {
  gold: light(0xffbf22), amber: light(0xff8011), warm: light(0xfff593),
  cyan: light(0x49edff), blue: light(0x3288ff), ice: light(0xc9f9ff),
  mint: light(0x19ffdc), violet: light(0xb080ff), red: light(0xff264b),
  white: light(0xffffff), pink: light(0xff75a9),
};

export function random(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

export function group(parent, x = 0, y = 0, z = 0) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  parent.add(g);
  return g;
}

export function texture(size, paint) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  paint(canvas.getContext("2d"), size);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

export function glowMap() {
  return texture(128, ctx => {
    const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [k, a] of [[0, 1], [.11, .77], [.28, .4], [.55, .116], [.8, .024], [1, 0]])
      grad.addColorStop(k, `rgba(255,255,255,${a})`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  });
}

// All solid components use Bloodshot vertex/index streams. Cache a single
// copy of each primitive and bake local transforms once per rigid assembly.
export class Forge {
  constructor(module) {
    this.blood = new Blood(module);
    this.shapes = new Map();
    this.materials = [
      new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .48, metalness: .1 }),
      new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }),
      new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .31, metalness: .54 }),
    ];
    this.plane = new THREE.PlaneGeometry(1, 1);
    this.glow = glowMap();
    this.textures = new Map();
    this.surfaces = new Map();
  }

  shape(...args) {
    const key = args.join();
    if (!this.shapes.has(key)) this.shapes.set(key, this.blood.mesh(...args));
    return this.shapes.get(key);
  }

  surface(key, create) {
    if (!this.surfaces.has(key)) this.surfaces.set(key, create());
    return this.surfaces.get(key);
  }

  decal(parent, key, create, x, y, z, width, depth = width, flat = true) {
    const mat = this.surface(key, create);
    const mesh = new THREE.Mesh(this.plane, mat);
    if (flat) mesh.rotation.x = -PI / 2;
    mesh.position.set(x, y, z);
    mesh.scale.set(width, depth, 1);
    parent.add(mesh);
    return mesh;
  }

  glowAt(parent, color, x, y, z, size, opacity = .55, aspect = 1) {
    const mat = this.surface("glow-" + color + "-" + opacity, () =>
      new THREE.SpriteMaterial({
        map: this.glow, color, transparent: true, opacity, depthWrite: false,
        blending: THREE.AdditiveBlending, toneMapped: false,
      }));
    const glow = new THREE.Sprite(mat);
    glow.position.set(x, y, z);
    glow.scale.set(size, size * aspect, 1);
    parent.add(glow);
    return glow;
  }

  pool(parent, color, x, y, z, radius, opacity = .65) {
    return this.decal(parent, "pool-" + color + "-" + opacity, () =>
      new THREE.MeshBasicMaterial({
        map: this.glow, color, opacity, transparent: true, depthWrite: false,
        blending: color ? THREE.AdditiveBlending : THREE.NormalBlending,
        toneMapped: false,
      }), x, y, z, radius * 2);
  }

  parts(simple = false) { return new Parts(this,simple); }

  print(simple = false, lacquer = 0) {
    const ink = this.surface("ink-" + lacquer, () => {
      const m = new THREE.MeshBasicMaterial({vertexColors:true, toneMapped:false});
      m.userData.ink = lacquer;
      return m;
    });
    return new Parts(this,simple,ink);
  }

  // GPU objects in a level are disposed when the level changes. The small
  // primitive and texture cache lives for the lifetime of the renderer.
  release(root) {
    const shared = new Set([...this.materials, ...this.surfaces.values()]);
    const geometries = new Set(), materials = new Set();
    root.traverse(obj => {
      if (obj.geometry && obj.geometry !== this.plane && !obj.isSprite) geometries.add(obj.geometry);
      if (obj.material && !shared.has(obj.material)) materials.add(obj.material);
    });
    for (const geo of geometries) geo.dispose();
    for (const mat of materials) mat.dispose();
    root.clear();
  }
}

class Parts {
  constructor(forge, simple, ink) {
    this.forge = forge;
    this.simple = simple;
    this.ink = ink;
    this.batches = new Map();
  }

  add(shape, color, x, y, z, material = color >>> 24 ? this.forge.materials[color >>> 24] :
    this.ink ?? this.forge.materials[0]) {
    const pose = new THREE.Object3D();
    pose.position.set(x, y, z);
    if (!this.batches.has(material)) this.batches.set(material, []);
    this.batches.get(material).push({ shape, pose, color: color & 0xffffff });
    return pose;
  }

  box(color, x, y, z, w, h, d, radius = 0, steps = 1, material) {
    if (this.simple) radius = 0;
    return this.add(this.forge.shape(0, w, h, d, radius, radius ? steps : 0), color, x, y, z, material);
  }
  ring(color, x, y, z, inner, outer, h, chamfer = .012, sides = 28) {
    return this.add(this.forge.shape(1, inner, outer, h, chamfer, sides), color, x, y, z);
  }
  cylinder(color, x, y, z, r, h, sides = 20) {
    return this.add(this.forge.shape(2, r, h, 0, 0, sides), color, x, y, z);
  }
  sphere(color, x, y, z, r, detail = 0) {
    return this.add(this.forge.shape(3, r, 0, 0, 0, detail), color, x, y, z);
  }
  hoop(color, x, y, z, r, tube, sides = 32) {
    return this.add(this.forge.shape(4, r, tube, 0, 0, sides), color, x, y, z);
  }
  gem(color, x, y, z, r, h, material) {
    return this.add(this.forge.shape(5, r, h), color, x, y, z, material);
  }
  cable(color, x, y, z, span, sag, radius) {
    return this.add(this.forge.shape(7, span, sag, radius), color, x, y, z);
  }

  // One draw per material per assembly, regardless of bolts, ribs or panels.
  build(parent, cast = false, receive = true) {
    const v = new THREE.Vector3(), normal = new THREE.Matrix3(), rgb = new THREE.Color();
    for (const [mat, pieces] of this.batches) {
      let nv = 0, ni = 0;
      for (const {shape} of pieces) {
        nv += shape.vertices.length / 8;
        ni += shape.indices.length;
      }
      const pos = new Float32Array(nv * 3);
      const normals = new Float32Array(nv * 3);
      const colors = new Float32Array(nv * 3);
      const uvs = new Float32Array(nv * 2);
      const tris = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
      let offset = 0, idx = 0;
      for (const { shape: { vertices, indices }, pose, color } of pieces) {
        pose.updateMatrix();
        normal.getNormalMatrix(pose.matrix);
        rgb.setHex(color);
        for (const index of indices) tris[idx++] = offset + index;
        for (let k = 0; k < vertices.length; k += 8, offset++) {
          v.fromArray(vertices, k).applyMatrix4(pose.matrix).toArray(pos, offset * 3);
          v.fromArray(vertices, k + 3).applyNormalMatrix(normal).toArray(normals, offset * 3);
          rgb.toArray(colors, offset * 3);
          uvs[offset * 2] = mat.userData.planar ? .5+vertices[k] : vertices[k + 6];
          uvs[offset * 2 + 1] = mat.userData.planar ? .5-vertices[k+2] : vertices[k + 7];
        }
      }
      if (mat.userData.ink !== undefined) this.forge.blood.ink(normals, colors, mat.userData.ink);
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      geo.setAttribute("normal", new THREE.BufferAttribute(normals, 3));
      geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
      geo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
      geo.setIndex(new THREE.BufferAttribute(tris, 1));
      const obj = new THREE.Mesh(geo, mat);
      obj.castShadow = cast && !mat.isMeshBasicMaterial;
      obj.receiveShadow = receive;
      parent.add(obj);
    }
    this.batches.clear();
    return parent;
  }
}
