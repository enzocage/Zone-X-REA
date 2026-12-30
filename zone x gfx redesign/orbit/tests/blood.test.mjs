import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {Blood} from "../src/blood.js";
import {Bridge, Lift, Inverse, Switch} from "../src/sectors.js";

const module = new WebAssembly.Module(readFileSync(new URL("../engine/orbit.wasm",import.meta.url)));
test("Bloodshot geometry has valid triangle indices, finite attributes and unit normals", () => {
  assert.deepEqual(WebAssembly.Module.imports(module),[]);
  const engine = new Blood(module);
  const shapes = [
    [0,1,.4,1,.1,3], [1,.2,.3,.04,.01,24], [2,1,1,0,0,19],
    [3,1,0,0,0,2], [4,1,.1,0,0,40], [5,.3,.75], [6,0,0,0,0,32],
    [7,.82,.33,.15], [8,1,0,0,0,3],
  ];
  for (const shape of shapes) {
    const {vertices:v,indices:t} = engine.mesh(...shape);
    assert.ok(v.length >= 24 && v.length % 8 === 0);
    assert.ok(t.length > 0 && t.length % 3 === 0);
    assert.ok(t.every(index => index < v.length/8));
    assert.ok(v.every(Number.isFinite));
    for(let i=0;i<v.length;i+=8) {
      assert.ok(Math.abs(Math.hypot(v[i+3],v[i+4],v[i+5])-1) < 1e-5);
    }
  }
  assert.throws(() => engine.mesh(255),/Modell/);
  const p = engine.reserve(2);
  assert.equal(engine.api.orbit_mesh(0,1,1,1,.12,3,p,2),0);
});

test("Bloodshot easing endpoints are stable, including a clamped lift or warp", () => {
  const b = new Blood(module);
  for (let i=0;i<6;i++) {
    for (const x of [-1,0]) assert.equal(b.curve(i,x),0);
    for (const x of [1,2.1]) assert.equal(b.curve(i,x),1);
    assert.ok(Number.isFinite(b.curve(i,.55)));
  }
  assert.equal(b.curve(5,.25),.125);
});

test("Blood resolves height, bridge polarity, simultaneous patrols and swaps", () => {
  const blood = new Blood(module, [[61,62,63,62],[205,206,207,206]]);
  const s = {pos:64, phase:0, deck:0, power:0};
  assert.equal(blood.traverse(s,62,0,0),-1);
  assert.equal(blood.traverse(s,206,0,0),-1);
  assert.equal(blood.traverse({...s,pos:62},61,0,0),-1);
  assert.equal(blood.traverse({...s,phase:3},61,0,0),-1);
  assert.equal(blood.traverse(s,61,0,0),0);
  assert.equal(blood.traverse(s,65,0,Bridge),-2);
  assert.equal(blood.traverse(s,65,0,Inverse),0);
  assert.equal(blood.traverse(s,65,1,Switch),9);
  assert.equal(blood.traverse({...s,power:1},65,0,Inverse),-2);
  assert.equal(blood.traverse({...s,power:1},65,0,Bridge),8);
  assert.equal(blood.traverse(s,65,3,0),-3);
  assert.equal(blood.traverse(s,65,0,Lift),3);
  assert.equal(blood.traverse({...s,deck:3},65,3,Lift),0);
});

test("Software rasterizer depth-tests overlapping triangles in either draw order", () => {
  const b = new Blood(module), api=b.api;
  const allocate = (type, size, data) => {
    const ptr=b.reserve(size);
    if(data) new type(api.memory.buffer,ptr,size).set(data);
    return ptr;
  };
  const rgba=allocate(Uint32Array,64), depth=allocate(Float32Array,64);
  const geometry=allocate(Float32Array,33,[-1,-1,0,0,0,1,1,1,1,0,0,
    1,-1,0,0,0,1,1,1,1,1,0, 0,1,0,0,0,1,1,1,1,.5,1]);
  const indices=allocate(Uint32Array,3,[0,1,2]);
  const uniforms=allocate(Float32Array,35);
  const scratch=b.reserve(24);
  const pixels=new Uint32Array(api.memory.buffer,rgba,64);
  const z=new Float32Array(api.memory.buffer,depth,64);
  const u=new Float32Array(api.memory.buffer,uniforms,35);
  const draw=(d,red,count=64)=>{
    u.fill(0);
    u[0]=u[5]=u[10]=u[16]=u[20]=u[24]=u[27]=1;
    u[15]=d; u[28]=red; u[29]=1-red;
    return api.orbit_raster(8,8,rgba,count,depth,64,geometry,33,indices,3,scratch,24,
      uniforms,35,uniforms,0,0,1);
  };
  for (const order of [[2,1],[1,2]]) {
    pixels.fill(0); z.fill(0);
    for (const d of order) assert.equal(draw(d,d===1?1:0),1);
    assert.equal(pixels[3+3*8],0xff0000ff);
    assert.equal(z[3+3*8],1);
    assert.equal(pixels[0],0);
  }
  assert.equal(draw(1,1,63),0);
  new Uint32Array(api.memory.buffer,indices,3)[0] = 10000;
  assert.equal(draw(1,1),0);
});
