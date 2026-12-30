import * as THREE from "three";
import { TileType as T } from "../../../src/config/Constants.js";
import { STRIDE } from "../../../src/editor/Puzzle.js";
import { Lift, Bridge, Inverse, col, row } from "../sectors.js";
import { RISE } from "./deck.js";
import { PI, texture } from "./forge.js";

export const ink = {
  ultramarine:0x2148ed, black:0x181b24, pale:0xfcfaf4, red:0xff412a,
  yellow:0xffc211, ochre:0xc57600, mint:0x00a78b, lilac:0x9a4cd6,
};

const solid = t => t===T.WALL || t===T.WARP_FRAME_LEFT || t===T.WARP_FRAME_RIGHT;
const edges = [STRIDE,1,-STRIDE,-1];

// Planar ink masks soften the base of each block. The board remains opaque
// and order-independent in both renderers, including the low-detail mesh.
function paper(forge,mask) {
  return forge.surface("paper-"+mask,()=>{
    const mat=forge.print().ink.clone();
    mat.userData.planar=true;
    mat.map=texture(128,ctx=>{
      ctx.fillStyle="#fff";ctx.fillRect(0,0,128,128);
      for(let k=0;k<4;k++){
        if(mask&(1<<k)){
          const end=k===2||k===1?52:85;
          const g=ctx.createLinearGradient(0,128,0,end);
          g.addColorStop(0,"rgba(24,28,69,.41)");
          g.addColorStop(.24,"rgba(40,40,82,.188)");
          g.addColorStop(.61,"rgba(66,63,102,.065)");
          g.addColorStop(1,"rgba(91,93,136,0)");
          ctx.fillStyle=g;
          ctx.fillRect(0,end,128,128-end);
        }
        ctx.translate(0,128);ctx.rotate(-PI/2);
      }
    });
    return mat;
  });
}

// A single die-cut platform with staggered relief. Every visible step refers
// to the same height field the Blood movement rules use.
export function formBoard(forge,root,m,low=false) {
  const cheap=low || m.cells.length>270;
  const p=forge.print(cheap);
  const {floors,tiles,devices}=m;
  for(const i of m.cells) {
    if([Lift,Bridge,Inverse].includes(devices[i]))continue;
    const x=col(i),z=row(i),y=floors[i]*RISE;
    const wall=solid(tiles[i]);
    const height=.565+y;
    let mask=0;
    for(const [k,d] of edges.entries()){
      const j=i+d;
      if(!(floors[j]>=0) || Math.abs(col(i)-col(j))>1 || devices[j]===Lift)continue;
      if(solid(tiles[j]) || floors[j]>floors[i])mask|=1<<k;
      if(wall || solid(tiles[j]) || floors[j]!==floors[i]+1)continue;
      const dx=col(j)-x,dz=row(j)-z;
      for(let r=0;r<3;r++) {
        const u=.218+.114*r;
        const h=.101*(r+1);
        p.box(ink.pale,x+dx*u,y+h/2,z+dz*u,.791,h,.118,.007).rotation.y=k*PI/2;
      }
    }
    const tone=wall?ink.ultramarine:ink.pale;
    p.box(tone,x,y-height/2,z,.988,height,.988,.017,1,
      !wall && mask?paper(forge,mask):p.ink);
    if(wall){
      const occludes=edges.some(d=>floors[i+d]>=0 && [
        T.PLUTONIUM,T.CONTAINER,T.PLAYER_START,T.WARP_PAD,T.KEY,
      ].includes(tiles[i+d]));
      const h=occludes?.337:.715;
      p.box(tone,x,y+h*.5-.01,z,.988,h,.988,.028,2);
    }else if(!tiles[i]&&!devices[i] && !cheap){
      p.cylinder(0xadaea9,x,y+.004,z,.025,.008,10);
    }
  }
  p.build(root);
}

// Cast the stepped silhouette onto the paper under the floating sculpture.
// Cache the projection, so actor animation never repaints this layer.
export function projectedShade(m,camera) {
  const canvas=document.querySelector("#shade");
  const ctx=canvas.getContext("2d");
  const v=new THREE.Vector3(),prev=new THREE.Matrix4(),vp=new THREE.Matrix4();
  return () => {
    vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    const w=Math.ceil(innerWidth*.52),h=Math.ceil(innerHeight*.52);
    if(canvas.width===w && canvas.height===h && prev.equals(vp))return;
    if(canvas.width!==w)canvas.width=w;
    if(canvas.height!==h)canvas.height=h;
    prev.copy(vp);
    ctx.clearRect(0,0,w,h);
    ctx.beginPath();
    for(const i of m.cells) {
      if([Bridge,Inverse].includes(m.devices[i]))continue;
      const x=col(i),z=row(i);
      for(const [j,dx,dz] of corners){
        v.set(x+dx+.38,-.88,z+dz+.23).applyMatrix4(vp);
        const px=(v.x+1)*w*.5,py=(1-v.y)*h*.5;
        if(!j)ctx.moveTo(px,py);
        else ctx.lineTo(px,py);
      }
      ctx.closePath();
    }
    ctx.fillStyle="#313041";
    ctx.fill();
  };
}
const corners=[[0,-.52,-.52],[1,.52,-.52],[2,.52,.52],[3,-.52,.52]];
