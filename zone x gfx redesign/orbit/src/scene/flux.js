import * as THREE from "three";
import { inflateSync } from "fflate";
import data from "../../../assets/orbit/flux.zxm";

// Six Bloodshot masters. The browser only needs an 8-bit intensity plane
// per frame. Tint at runtime and leave a half texel around each atlas cell.
const size=96, columns=6, rows=5, width=size*columns, height=size*rows;
const names=["ion","arc","impact","halo","vortex","vapour"];
const atlas=new Map();
let pixels;

function sheet(kind) {
  if(atlas.has(kind))return atlas.get(kind);
  pixels??=inflateSync(data);
  const canvas=document.createElement("canvas");
  canvas.width=width; canvas.height=height;
  const ctx=canvas.getContext("2d");
  const frame=ctx.createImageData(width,height);
  const start=names.indexOf(kind)*width*height;
  frame.data.fill(255);
  for(let i=0;i<width*height;i++)frame.data[i*4+3]=pixels[i+start];
  ctx.putImageData(frame,0,0);
  const map=new THREE.CanvasTexture(canvas);
  map.minFilter=THREE.LinearFilter;
  map.generateMipmaps=false;
  map.repeat.set((size-1)/width,(size-1)/height);
  map.userData={kind,size};
  seek(map,0);
  atlas.set(kind,map);
  return map;
}

function seek(map,index){
  if(map.userData.frame===index)return;
  const x=index%columns*size,y=Math.floor(index/columns)*size;
  Object.assign(map.userData,{x,y,frame:index});
  map.offset.set((x+.5)/width,1-(y+size-.5)/height);
}

export function animateFlux(t) {
  const idx=Math.floor(t*24)%30;
  for(const [kind,map] of atlas)if(kind!=="impact")seek(map,idx);
}
export function flashFrame(u) {
  seek(sheet("impact"),Math.max(0,Math.min(29,Math.floor(u*30))));
}

export function flux(parent,kind,color,position,w,h,opacity) {
  const map=sheet(kind);
  const material=new THREE.SpriteMaterial({
    map,color,opacity,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,
  });
  const sprite=new THREE.Sprite(material);
  sprite.position.set(...position);
  sprite.scale.set(w,h,1);
  sprite.userData.fx=map.userData;
  parent.add(sprite);
  return sprite;
}
