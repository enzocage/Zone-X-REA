import { readFileSync,writeFileSync } from "node:fs";
import { deflateRawSync } from "node:zlib";
import { join } from "node:path";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import validator from "gltf-validator";
import { MeshoptEncoder } from "meshoptimizer";
import { game, reports, save } from "./production.mjs";
import { unpackShips, precision } from "../src/scene/ship-data.js";

// This is a deliberately narrow reader for Bloodshot's indexed, static GLB
// output. Fail on format changes instead of silently flattening transforms.
function parse(buffer, parts) {
  assert.equal(buffer.toString("ascii",0,4),"glTF");
  assert.equal(buffer.readUInt32LE(4),2);
  const end = 20 + buffer.readUInt32LE(12);
  const doc = JSON.parse(buffer.toString("utf8",20,end));
  assert.equal(buffer.readUInt32LE(end+4),0x004e4942);
  const bin = buffer.subarray(end+8);
  assert.equal(doc.nodes.length,parts);
  const chunks = [];
  let triangles = 0, vertices = 0, uvFlat = 0;
  let min = [Infinity,Infinity,Infinity], max = [-Infinity,-Infinity,-Infinity];
  const bits = n=> doc.accessors[n];
  for (const [k,node] of doc.nodes.entries()) {
    assert.deepEqual(node.matrix,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
    const mesh=doc.meshes[node.mesh];
    assert.equal(mesh.primitives.length,1);
    const p = mesh.primitives[0];
    assert.equal(p.material,k);
    const a=bits(p.attributes.POSITION), normal=bits(p.attributes.NORMAL), uv=bits(p.attributes.TEXCOORD_0);
    const index=bits(p.indices);
    const view=doc.bufferViews[a.bufferView];
    assert.equal(view.byteStride,32);
    assert.equal(normal.bufferView,a.bufferView);
    assert.equal(normal.byteOffset,12);
    assert.equal(uv.bufferView,a.bufferView);
    assert.equal(uv.byteOffset,24);
    assert.equal(index.componentType,5125);
    assert.equal(index.count%3,0);
    assert.ok(a.count<65536);
    const v=new Float32Array(bin.buffer,bin.byteOffset+(view.byteOffset??0),a.count*8);
    const iv=doc.bufferViews[index.bufferView];
    const indices=new Uint32Array(bin.buffer,bin.byteOffset+(iv.byteOffset??0),index.count).slice();
    assert.ok(v.every(Number.isFinite));
    assert.ok(indices.every(i=>i<a.count));
    for(let i=0;i<v.length;i+=8){
      assert.ok(Math.abs(Math.hypot(v[i+3],v[i+4],v[i+5])-1)<0.001,"Non-unit normal");
      for(let d=0;d<3;d++) {
        min[d]=Math.min(min[d],v[i+d]);
        max[d]=Math.max(max[d],v[i+d]);
      }
    }
    for(let i=0;i<indices.length;i+=3) {
      const x=indices[i]*8+6, y=indices[i+1]*8+6, z=indices[i+2]*8+6;
      if(Math.abs((v[y]-v[x])*(v[z+1]-v[x+1])-(v[y+1]-v[x+1])*(v[z]-v[x]))<1e-10) uvFlat++;
    }
    triangles += index.count/3;
    vertices += a.count;
    // Reorder before quantisation. Keep separate UVs at hard edges. Storing
    // attribute planes together gives the following DEFLATE pass longer runs.
    const [remap,count]=MeshoptEncoder.reorderMesh(indices,true,true);
    const header=Buffer.alloc(8);
    header.writeUInt32LE(count);
    header.writeUInt32LE(indices.length,4);
    const quant = new Int16Array(count*8);
    for(let i=0;i<a.count;i++) {
      if(remap[i]===0xffffffff)continue;
      for(let c=0;c<8;c++) {
        const q=Math.round(v[i*8+c]*precision[c]);
        assert.ok(q>=-32768 && q<32768,"Position or UV exceeds the pack range");
        quant[c*count+remap[i]]=q;
      }
    }
    chunks.push(header,Buffer.from(quant.buffer),Buffer.from(Uint16Array.from(indices).buffer));
  }
  const materials=doc.materials.map(m=>{
    const p=m.pbrMetallicRoughness, clear=m.extensions?.KHR_materials_clearcoat;
    return {
      color:m.emissiveFactor || p.baseColorFactor.slice(0,3),
      rough:p.roughnessFactor,metal:p.metallicFactor,
      gloss:clear?.clearcoatFactor??0,blur:clear?.clearcoatRoughnessFactor??0,
      strength:m.extensions?.KHR_materials_emissive_strength?.emissiveStrength??0,
    };
  });
  return {data:Buffer.concat(chunks),materials,stats:{triangles,vertices,uvFlat,min,max}};
}

export async function packMeshes(outputs, {name="fleet", parts=7, report="glb"}={}) {
  await MeshoptEncoder.ready;
  const stats=[], groups=[], hulls=[];
  let raw=0;
  for (const {file,hull,coat,lod} of outputs) {
    const glb=readFileSync(file);
    const {issues}=await validator.validateBytes(glb,{uri:file});
    assert.equal(issues.numErrors+issues.numWarnings,0,JSON.stringify(issues.messages));
    const {data,materials,stats:mesh}=parse(glb,parts);
    assert.equal(mesh.uvFlat,0,"Collapsed UV triangle in "+file);
    raw+=glb.length;
    const slot = hull*2+lod;
    const design = hulls[hull] ??= [];
    if (!design[coat]) design[coat]=materials;
    else assert.deepEqual(design[coat],materials);
    if (!groups[slot]) groups[slot]=data;
    else assert.ok(groups[slot].equals(data),"Paint must not alter topology");
    stats.push({hull,coat,lod,...mesh,errors:issues.numErrors,warnings:issues.numWarnings,bytes:glb.length,
      sha256:createHash("sha256").update(glb).digest("hex")});
  }
  const meta=Buffer.from(JSON.stringify(hulls));
  const size=Buffer.alloc(4);
  size.writeUInt32LE(meta.length);
  const pack=deflateRawSync(Buffer.concat([size,meta,...groups]),{level:9});
  const ready=unpackShips(pack);
  for (const {hull,lod,triangles} of stats)
    assert.equal(ready.models[hull*2+lod].reduce((n,g)=>n+g.indices.length/3,0),triangles);
  save(join(reports,report+".json"),{models:stats,raw,packed:pack.length});
  writeFileSync(join(game,name+".zxm"),pack);
  console.log("GLB",stats.length,"files,",raw,"bytes. Web payload",pack.length,"bytes.");
}
