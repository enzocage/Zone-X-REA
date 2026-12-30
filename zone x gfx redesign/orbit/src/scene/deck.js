import * as THREE from "three";
import {coating,swatch} from "./matter.js";
import { TileType as T } from "../../../src/config/Constants.js";
import { STRIDE } from "../../../src/editor/Puzzle.js";
import { Lift, Bridge, Inverse, col, row } from "../sectors.js";
import { group, lamps as L, metal, paint as C, PI, random, texture } from "./forge.js";

export const RISE = .4;
const neighbors = [STRIDE, 1, -STRIDE, -1];
const walls = new Set([T.WALL, T.WARP_FRAME_LEFT, T.WARP_FRAME_RIGHT]);
const edge = i => [Math.sin(i * PI / 2), Math.cos(i * PI / 2)];
const serials = ["01", "07", "12", "A3"];

function panels(forge, bulkhead) {
  if (forge.graphic && bulkhead) return forge.surface("porcelain",()=>new THREE.MeshStandardMaterial({
    ...coating(forge,0),map:swatch(forge,0).diffuse,vertexColors:true,
  }));
  if (forge.graphic) return forge.surface("woven",()=>new THREE.MeshStandardMaterial({
    ...coating(forge,1,.39),vertexColors:true,
    map:texture(256, ctx=>{
      const g = ctx.createLinearGradient(0,0,256,256);
      g.addColorStop(0,"#e7ebff");
      g.addColorStop(1,"#fffdfa");
      ctx.fillStyle=g;
      ctx.fillRect(0,0,256,256);
      ctx.globalAlpha=.132;
      ctx.drawImage(swatch(forge,1).diffuse.image,0,0,256,256);
    }),
  }));
  return forge.surface(bulkhead ? "ceramic" : "deck", () => {
    const map = texture(256, ctx => {
      const rand = random(731);
      ctx.fillStyle = "#f4f7ff";
      ctx.fillRect(0, 0, 256, 256);
      ctx.globalAlpha=.59;
      ctx.drawImage(swatch(forge,bulkhead?0:2).diffuse.image,0,0,256,256);
      ctx.globalAlpha=1;
      for (let i = 0; i < 5200; i++) {
        ctx.fillStyle = "rgba(34,65,112," + rand() * .11 + ")";
        ctx.fillRect(rand() * 256, rand() * 256, rand() * 4, rand() * 2);
      }
      const line = (stroke, width, ...points) => {
        ctx.beginPath();
        for (const [x, y] of points) ctx.lineTo(x, y);
        ctx.lineWidth = width;
        ctx.strokeStyle = stroke;
        ctx.stroke();
      };
      for (let k = 0; k < 4; k++) {
        ctx.translate(256, 0);
        ctx.rotate(PI / 2);
        ctx.fillStyle = "#ffe";
        ctx.fillRect(19, 20, 7, 7);
        ctx.fillStyle = "#8492a8";
        ctx.fillRect(19, 19, 7, 6);
        if (!bulkhead) {
          line("#c0cbd9", 2, [11, 72], [11, 42], [42, 11], [72, 11]);
          line("#fff", 1, [12, 72], [12, 43], [43, 12], [72, 12]);
        } else {
          line("#adb8cc", 3, [0, 62], [45, 62], [62, 45], [62, 0]);
        }
        ctx.fillStyle = "#d1dce8";
        if (k % 2 === 0) ctx.fillRect(109, 13, 38, 4);
      }
      if (bulkhead) {
        ctx.fillStyle = "#95a7bd";
        for (let k = 0; k < 4; k++) ctx.fillRect(88 + k * 23, 205, 15, 5);
      }
    });
    return new THREE.MeshStandardMaterial({ ...coating(forge,bulkhead?0:2),map, vertexColors: true,metalness:.34 });
  });
}

// The top of a Bloodshot slab maps +Z to U and +X to V. Shade the
// footprint of the surrounding bulkheads directly into the brushed panels.
// Sixteen masks cover all neighbour combinations, including Studio mazes.
function floorPanel(forge, mask) {
  const clean = panels(forge, false);
  if (!mask) return clean;
  return forge.surface((forge.graphic?"porcelain-ao-":"deck-ao-") + mask, () => {
    const map = texture(256, ctx => {
      ctx.drawImage(clean.map.image, 0, 0);
      for (let k=0; k<4; k++) {
        if (mask & (1<<k)) {
          const g = ctx.createLinearGradient(256,0,149,0);
          g.addColorStop(0, "rgba(12,21,49,.55)");
          g.addColorStop(.31, "rgba(24,36,65,.24)");
          g.addColorStop(1,"rgba(24,36,65,0)");
          ctx.fillStyle = g;
          ctx.fillRect(149,0,107,256);
        }
        ctx.translate(0,256);
        ctx.rotate(-PI/2);
      }
    });
    const panel = clean.clone();
    panel.map = map;
    return panel;
  });
}

function serial(forge, id) {
  return forge.surface("serial-" + id, () => {
    const map = texture(256, ctx => {
      ctx.fillStyle = "#ced7de";
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "#394a61";
      ctx.font = "900 138px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(serials[id], 128, 183);
      ctx.fillRect(52, 48, 80, 8);
      ctx.fillRect(152, 48, 52, 8);
    });
    return new THREE.MeshStandardMaterial({ vertexColors: true, map });
  });
}

function bulkhead(p, x, y, z, id, ceramic, low) {
  const size = .956;
  if (low) {
    p.box(0x9cb8d3, x, y + .34, z, size, .68, size, 0, 0, ceramic);
    return;
  }
  p.box(metal(C.dark), x, y + .32, z, .91, .64, .91, .065);
  p.box(C.rim, x, y + .09, z, .97, .18, .97, .055);
  p.box(0x829bb5, x, y + .24, z, .945, .19, .945, .044);
  p.box(C.shell, x, y + .54, z, size, .34, size, .07, 2, ceramic);
  for (let k = 0; k < 4; k++) {
    const [dx, dz] = edge(k);
    p.box(k === 1 && id % 4 === 1 ? L.gold : L.cyan, x + dx * .46, y + .35,
      z + dz * .46, .35, .033, .018).rotation.y = k * PI / 2;
  }
  if (id % 4 === 0) {
    p.box(metal(C.dark), x, y + .71, z, .59, .018, .34, .009);
    for (let i = -2; i <= 2; i++)
      p.box(metal(C.trim), x, y + .733, z + i * .061, .5, .033, .027).rotation.x = .27;
  } else if (id % 3 === 0) {
    p.box(C.orange, x - .24, y + .712, z, .105, .006, .77);
    p.box(C.orange, x - .14, y + .712, z, .034, .006, .77);
  }
}

// An edge module is built along local +Z, then rotated around the tile.
// Amber hazard paint, inset vents and navigation lights break up the hull.
function rail(p, x, y, z, side, id, low) {
  const [dx, dz] = edge(side);
  function box(color, along, up, out, w, h, d, r = 0) {
    const part = p.box(color, x + dx * out + dz * along, y + up,
      z + dz * out - dx * along, w, h, d, r);
    part.rotation.y = side * PI / 2;
    return part;
  }
  box(C.rim, 0, -.38, .49, .99, .56, .11, low ? 0 : .036);
  box(metal(C.ink), 0, -.34, .546, .92, .33, .045);
  box(id % 5 === 1 ? C.orange : C.trim, 0, -.135, .539, .968, .147, .093, low ? 0 : .03);
  box(id % 3 === 1 ? L.gold : L.cyan, 0, -.235, .577, .71, .042, .027);
  if (low) return;
  box(0x73839a, 0, -.566, .55, .91, .135, .095, .032);
  for (const k of [-1, 1])
    box(metal(0x7490a8), k * .418, -.35, .56, .102, .466, .15, .026);
  if (id % 3 === 1) {
    for (let k = -2; k <= 2; k++) {
      const tab = box(C.yellow, k * .128, -.375, .58, .062, .16, .025);
      tab.rotateZ(-.45);
    }
  } else if (id % 3 === 2) {
    for (let k = -3; k <= 3; k++)
      box(metal(C.rim), k * .092, -.393, .579, .035, .196, .026);
  } else {
    box(0x52667e, 0, -.4, .58, .658, .15, .055, .018);
    box(metal(C.ink), 0, -.398, .612, .47, .061, .01);
    box(L.ice, -.12, -.398, .621, .18, .031, .01);
  }
  // Deck side safety lines are flush with the walking surface.
  if (id % 4 !== 0) {
    box(id % 3 === 1 ? C.yellow : 0xb2c7d7, 0, .009, .415, .68, .01, .022);
  }
}

function engine(forge, parent, p, x, z, id) {
  p.box(metal(C.dark), x, -.73, z, .9, .53, .9, .12);
  p.box(C.trim, x, -.815, z, .937, .108, .936, .052);
  p.cylinder(metal(C.ink), x, -1.02, z, .39, .2, 12);
  p.add(forge.shape(6, 0, 0, 0, 0, 18), metal(0x435373), x, -1.29, z);
  p.cylinder(L.cyan, x, -1.09, z, .391, .056, 20);
  p.cylinder(L.ice, x, -1.49, z, .303, .036);
  p.cylinder(L.blue, x, -1.498, z, .33, .023);
  const flare = forge.glowAt(parent, 0x1784ff, x, -1.81, z, 1.46, .78, 1.9);
  flare.userData.thruster = id;
  forge.glowAt(parent, 0x42caff, x, -1.55, z, .92, .86, 1.3);
}

function antenna(forge, parent, p, x, y, z) {
  p.cylinder(metal(C.rim), x, y + .09, z, .115, .18, 8);
  p.cylinder(metal(C.trim), x, y + .38, z, .049, .64, 8);
  p.cylinder(C.orange, x, y + .5, z, .052, .125, 8);
  p.cylinder(metal(C.dark), x, y + .8, z, .025, .48, 8);
  p.sphere(L.red, x, y + 1.06, z, .05);
  forge.glowAt(parent, 0xff172c, x, y + 1.06, z, .45, .8);
}

export function deck(forge, root, mission, simple = false) {
  const base = group(root);
  const p = forge.parts(simple);
  const ceramic = panels(forge, true);
  const low = mission.cells.length > 240;
  const { cells, floors, tiles, devices } = mission;
  const rand = random(991 + mission.index);
  let ports = 0;
  for (const i of cells) {
    const x = col(i), z = row(i), y = floors[i] * RISE;
    const id = Math.floor(rand() * 128);
    const open = neighbors.map(delta => !(floors[i + delta] >= 0) || Math.abs(col(i + delta) - x) > 1);
    const wall = walls.has(tiles[i]);
    if ([Bridge, Inverse].includes(devices[i])) continue;
    if (devices[i] === Lift) {
      p.box(C.ink, x, -.46, z, .97, .73, .97, .05);
      continue;
    }
    const hidden = wall && !open.includes(true) && neighbors.every(d => walls.has(tiles[i + d]));
    if (forge.graphic) {
      monolith(forge,p,mission,i,x,y,z,id,open,low);
      continue;
    }
    if (!hidden) p.box(metal(C.dark), x, y / 2 - .45, z, 1, .61 + y, 1, low ? 0 : .035);
    if (!hidden && !low) p.box(C.rim, x, y - .175, z, .995, .08, .995, .025);
    if (!wall) {
      const tint = [0x485f79,0x61768e,0x59708a,0x566a82,0x506983][id % 5];
      let mask = 0;
      for (const [k,d] of neighbors.entries())
        if (!open[k] && (walls.has(tiles[i+d]) || floors[i+d] > floors[i])) mask |= 1<<k;
      p.box(tint, x, y - .086, z, .972, .172, .972, low ? 0 : .045, 1, floorPanel(forge,mask));
      if (!low && tiles[i] === T.FLOOR && !devices[i]) {
        if (id % 9 === 2)
          p.box(0xbbcfdd, x, y + .001, z, .48, .005, .48, 0, 0, serial(forge, id % 4))
            .rotation.y = PI / 2;
        else if (id % 4 === 1)
          for (let j = -2; j <= 2; j++)
            p.box(C.rim, x + .296, y, z + j * .056, .135, .009, .024);
      }
      for (let k = 0; k < 4; k++) {
        const j = i + neighbors[k];
        if (open[k] || floors[j] !== floors[i] + 1 || walls.has(tiles[j]) || devices[j]) continue;
        const [dx, dz] = edge(k);
        for (let s = 0; s < 3; s++) {
          const distance = .236 + .103 * s;
          p.box(C.trim, x + dx * distance, y + .05 + .1 * s, z + dz * distance,
            .71, .097, .132, .013).rotation.y = PI / 2 * k;
          p.box(s === 2 ? L.gold : C.shell, x + dx * (distance - .046), y + .1 + .1 * s,
            z + dz * (distance - .046), .53, .008, .016).rotation.y = PI / 2 * k;
        }
      }
    } else {
      bulkhead(p, x, y, z, id, ceramic, low || hidden);
      if (open[2] && !low && id % 4 === 1) antenna(forge, base, p, x + .28, y + .71, z - .29);
    }
    for (let k = 0; k < 4; k++) {
      if (!open[k]) continue;
      rail(p, x, y, z, k, id + k, low || simple);
      if (low || simple) continue;
      const [dx, dz] = edge(k);
      if ((id + k) % 4 === 1) {
        p.cable(metal(C.ink), x + dx * .58, y - .61, z + dz * .58, .8, .25, .038)
          .rotation.y = PI / 2 * k;
        p.cable(C.orange, x + dx * .61, y - .61, z + dz * .61, .8, .18, .024)
          .rotation.y = PI / 2 * k;
      }
    }
    if (!low && (open[0] || open[3]) && ports++ % 4 === 0)
      engine(forge, base, p, x, z, id);
  }
  return p.build(base, true);
}

// One visual grammar for every board size. Pale, tall solids are walls.
// Cool paths have a bevel, a continuous lip, and a shaded edge against walls.
function monolith(forge,p,mission,i,x,y,z,id,open,low) {
  const {floors,tiles,devices}=mission;
  const wall=walls.has(tiles[i]);
  const height = .51 + y + (wall ? .385 : 0) + (low ? 0 : .098*(id%4));
  const top = y + (wall ? .336 : -.088);
  const bevel = low ? 0 : .034;
  p.box(0x151f38,x,top-height/2-.078,z,.957,height,.957,bevel);
  if(wall){
    p.box(0x6878a5,x,y+.13,z,.965,.37,.965,bevel);
    p.box(0xece8d9,x,y+.452,z,.972,.413,.972,low?0:.088,2,panels(forge,true));
    if (!low) {
      p.box(0x171d3d,x,y+.234,z,.97,.071,.97,.03);
      if (open.includes(true) && id%3===0) {
        p.ring(0x9aa2b6,x,y+.664,z,.085,.112,.012,.002,20);
        p.cylinder(0x465573,x,y+.663,z,.045,.013,16);
      }
    }
  } else {
    let mask=0;
    for(const [k,d] of neighbors.entries())
      if(!open[k]&&(walls.has(tiles[i+d])||floors[i+d]>floors[i])) mask|=1<<k;
    const tint = [0x435476,0x40516f,0x435474,0x495879][id%4];
    p.box(0x304162,x,y-.174,z,.97,.135,.97,bevel);
    p.box(tint,x,y-.089,z,.958,.178,.958,low?0:.052,1, floorPanel(forge,mask));
    for(let k=0;k<4;k++) {
      const j=i+neighbors[k];
      if(open[k] || floors[j]!==floors[i]+1 || walls.has(tiles[j]) || devices[j])continue;
      const [dx,dz]=edge(k);
      for(let step=0;step<3;step++) {
        const d=.226+.104*step;
        p.box(0x889ab4,x+dx*d,y+.052+.1*step,z+dz*d,.734,.098,.126,.016).rotation.y=k*PI/2;
        p.box(step===2?L.gold:0xfaf1da,x+dx*(d-.038),y+.104+.1*step,z+dz*(d-.038),.595,.012,.024).rotation.y=k*PI/2;
      }
    }
  }
  if(low || !open.includes(true))return;
  for(let k=0;k<4;k++) {
    if(!open[k])continue;
    const [dx,dz]=edge(k);
    // A continuous horizon line reads across adjacent blocks.
    p.box(wall?L.amber:0x759eb5,x+dx*.484,y-.227,z+dz*.484,.86,.043,.012).rotation.y=k*PI/2;
    if(id%4===0){
      p.box(0x4c5972,x+dx*.486,y-.413,z+dz*.486,.03,.196,.012).rotation.y=k*PI/2;
      p.box(L.ice,x+dx*.486,y-.562,z+dz*.486,.028,.047,.012).rotation.y=k*PI/2;
    }
  }
}
