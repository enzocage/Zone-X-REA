import { MeshoptTangents } from "meshoptimizer";
import { readFileSync,writeFileSync } from "node:fs";
import assert from "node:assert/strict";

// Bloodshot exports its tangent-space maps and UVs. Bake the tangent frame
// explicitly for engines that do not generate compatible normals at import.
export async function tangents(path) {
  await MeshoptTangents.ready;
  const glb=readFileSync(path);
  const end=20+glb.readUInt32LE(12);
  const doc=JSON.parse(glb.toString("utf8",20,end));
  const bin=glb.subarray(end+8);
  const primitive=doc.meshes[0].primitives[0], attr=primitive.attributes;
  const xyz=doc.accessors[attr.POSITION];
  const idx=doc.accessors[primitive.indices];
  const view=doc.bufferViews[xyz.bufferView];
  assert.equal(view.byteStride,32);
  assert.equal(idx.componentType,5125);
  const v=new Float32Array(bin.buffer,bin.byteOffset+view.byteOffset,xyz.count*8);
  const iv=doc.bufferViews[idx.bufferView];
  const indices=new Uint32Array(bin.buffer,bin.byteOffset+iv.byteOffset,idx.count);
  const plane=(start,n)=>Float32Array.from({length:xyz.count*n},(_,k)=>v[Math.floor(k/n)*8+start+k%n]);
  const corners=MeshoptTangents.generateTangents(indices,plane(0,3),3,plane(3,3),3,plane(6,2),2,["Compatible"]);
  const stream=new Float32Array(xyz.count*4);
  for (const [k,i] of indices.entries()) {
    // All six faces of a Bloodshot slab already have split UV seams.
    const facet=corners.subarray(k*4,k*4+4);
    if(stream[i*4+3]) assert.ok(facet.every((x,j)=>Math.abs(stream[i*4+j]-x)<1e-4),"Split tangent seam");
    stream.set(facet,i*4);
  }
  const bufferView=doc.bufferViews.push({buffer:0,byteOffset:bin.length,byteLength:stream.byteLength,target:34962})-1;
  attr.TANGENT=doc.accessors.push({bufferView,componentType:5126,count:xyz.count,type:"VEC4"})-1;
  doc.buffers[0].byteLength=bin.length+stream.byteLength;
  const body=Buffer.from(JSON.stringify(doc));
  const pad=Buffer.alloc((4-body.length%4)%4,32);
  const header=glb.subarray(0,20);
  header.writeUInt32LE(28+body.length+pad.length+doc.buffers[0].byteLength,8);
  header.writeUInt32LE(body.length+pad.length,12);
  const chunk=glb.subarray(end,end+8);
  chunk.writeUInt32LE(doc.buffers[0].byteLength,0);
  writeFileSync(path,Buffer.concat([header,body,pad,chunk,bin,Buffer.from(stream.buffer)]));
}
