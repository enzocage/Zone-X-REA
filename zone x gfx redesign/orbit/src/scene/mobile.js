import * as THREE from "three";
import data from "../../../assets/orbit/mobile.zxm";
import {group} from "./forge.js";
import {unpackShips} from "./ship-data.js";

export const forms = [
  ["Bahn","Umlauf","Eine rote Kugel umläuft den Kern. Der innere Ring kippt um eine zweite Achse."],
  ["Fächer","Drehung","Scheibe, Quadrat und Ring teilen sich einen Drehpunkt."],
  ["Welle","Schichtung","Fünfzehn Leisten fächern sich um eine gemeinsame Achse auf."],
  ["Knoten","Schleife","Drei gleich lange Bögen bilden eine einzige geschlossene Kurve."],
];
export const pigments=[["Primär","#ff4126"],["Küste","#00b5a2"],["Abend","#ec478f"]];
export const marks=[
  "M24 2A22 22 0 1 1 23.99 2ZM24 6A18 18 0 1 0 24.01 6ZM24 15A9 9 0 1 1 23.99 15Z",
  "M22 23C6 -5 42 -5 26 23C59 25 40 56 24 26C8 56 -11 25 22 23Z",
  "M3 32 40 39 39 45 2 38ZM5 22 45 27 44 33 4 28ZM6 13 44 11 45 17 6 19ZM6 4 36 1 37 7 6 10Z",
  "M14 6Q24 -2 34 6Q42 17 18 36Q10 43 8 31Q4 19 24 19Q44 19 40 31Q38 43 30 36Q6 17 14 6ZM24 12C16 26 3 26 3 39C6 52 43 45 44 30C45 10 5 10 4 28C3 47 42 51 46 37C47 27 33 25 24 12Z",
];
let bank;
export function mobile(forge,parent,hull,coat,distant=false) {
  bank??=unpackShips(data);
  const design=bank.materials[hull];
  const root=group(parent);
  const meshes=bank.models[hull*2+Number(distant)];
  const arms=meshes.map(mesh=>{
    const arm=group(root);
    const p=forge.parts();
    const m=new THREE.MeshStandardMaterial({roughness:.48,metalness:.035});
    p.add(mesh,0xffffff,0,0,0,m);
    p.build(arm);
    return {arm,m};
  });
  function finish(id){
    arms.forEach(({m},i)=>{
      m.color.fromArray(design[id][i].color);
      m.roughness=design[id][i].rough;
    });
  }
  finish(coat);
  const [,red,blue,gold]=arms.map(({arm})=>arm.rotation);
  function articulate(t){
    switch(hull) {
      case 0:
        red.z=t;
        blue.x=t*.89;
        break;
      case 1:
        red.z=blue.z=gold.z=-t*.73;
        break;
      case 2:
        red.y=t;
        blue.y=-t;
        gold.y=t*1.35;
        break;
      case 3:
        red.z=blue.z=gold.z=.47*t;
        break;
    }
  }
  return {root,finish,articulate};
}

// The decorative mobile follows a printed orbit outside the board. Its
// transforms never enter the board pick test, collision rules or replays.
export function orbitingMobile(forge,parent,config) {
  const piece=mobile(forge,parent,config.mobile,config.pigment,true);
  const root=piece.root, q=new THREE.Quaternion(), euler=new THREE.Euler();
  return (time,camera,orbit,visible) => {
    root.visible=visible && camera.aspect>1.315 && orbit.width>900 && orbit.height>555;
    document.body.classList.toggle("kinetic",root.visible);
    if(!root.visible)return;
    const distance=Math.min(520,Math.max(58,orbit.distance+orbit.span*1.39));
    const height=2*distance*Math.tan(camera.fov*Math.PI/360);
    const x=-.409+.012*Math.sin(.165*time);
    const y=-.07+.039*Math.sin(.125*time+.33);
    root.position.set(x*height*camera.aspect,y*height,-distance).applyMatrix4(camera.matrixWorld);
    euler.set(.24+.218*Math.sin(.23*time),.37+.256*Math.cos(.15*time),-.37,"YXZ");
    root.quaternion.copy(camera.quaternion).multiply(q.setFromEuler(euler));
    root.scale.setScalar(height*.033);
    piece.articulate(.39*time);
  };
}
