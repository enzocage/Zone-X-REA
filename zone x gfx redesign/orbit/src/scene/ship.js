import * as THREE from "three";
import fleet from "../../../assets/orbit/fleet.zxm";
import {flux} from "./flux.js";
import {group} from "./forge.js";
import {panorama,swatch} from "./matter.js";
import {unpackShips} from "./ship-data.js";

export const ships=[
  ["Pfeil","Kurier","Die beiden Seitenleitwerke stabilisieren den Kurier auf kurzen Sprüngen.",1.001,.061,-.622],
  ["Manta","Aufklärer","Die Sensoren an den Flügelspitzen tasten die Ränder der Sektoren ab.",.802,.023,-.845],
  ["Muli","Transporter","Zwei Greifarme bringen schwere Fracht vom Außenring zur Station.",1.113,0,-.88],
  ["Halo","Relais","Die leuchtende Ringspule verbindet weit entfernte Außenposten.",1.277,.037,-1.087],
];
export const coats = [["Solar","#ff812b"],["Lagune","#33eec5"],["Pulsar","#ff5eae"]];
let bank;
const colour = parts => new THREE.Color().fromArray(parts);

// Indexed, right-handed meshes from the actual Bloodshot exports. Seven
// finishes share the same local origin, so changing paint is a material swap.
export function ship(forge,parent,hull,coat,distant=false) {
  bank ??= unpackShips(fleet);
  const design=bank.materials[hull];
  const model=bank.models[hull*2+Number(distant)];
  const root=group(parent);
  const p=forge.parts();
  const materials=model.map((part,k)=>{
    const mat=design[coat][k].strength ? new THREE.MeshBasicMaterial({toneMapped:false})
      : distant ? new THREE.MeshStandardMaterial() : new THREE.MeshPhysicalMaterial();
    p.add(part,0xffffff,0,0,0,mat);
    if(!distant && mat.isMeshPhysicalMaterial) {
      mat.envMap=panorama(forge);
      mat.envMapIntensity=.74;
      if(k<4) {
        const finish=swatch(forge,[0,0,1,2][k]);
        mat.normalMap=finish.normal;
        mat.normalScale.setScalar(.52);
        mat.roughnessMap=finish.orm;
      }
    }
    return mat;
  });
  p.build(root);
  const [,,,x,y,z]=ships[hull];
  const jets=[];
  for(const [a,b,c] of [[-x,y,z-.925],[x,y,z-.925],[0,0,-1.472]]) {
    const node=group(root,a,b,c);
    const flare=forge.glowAt(node,0xffffff,0,0,0,a ? 1.324 : .923,distant?.5:.8);
    const trail=flux(node,"ion",0xffffff,[0,0,-.061],a?1.64:.99,1,distant?.86:.68);
    trail.center.set(.5,.828);
    jets.push({node,flare,trail,span:a?2.16:1.26});
  }
  function finish(id){
    const paint=design[id];
    for(const [k,material] of materials.entries()) {
      const m=paint[k];
      const tone=colour(m.color);
      material.color.copy(tone);
      if(m.strength) material.color.multiplyScalar(distant?.93:1.55);
      else {
        material.roughness=material.roughnessMap?Math.min(1,m.rough*2.37):m.rough;
        material.metalness=m.metal;
        if(distant)material.color.multiplyScalar(.47);
        else {
          material.clearcoat=m.gloss;
          material.clearcoatRoughness=m.blur;
        }
      }
    }
    const tint=colour(paint[5].color);
    for(const jet of jets)jet.trail.material.color.copy(tint);
    for(const jet of jets)jet.flare.material=forge.surface("jet"+id+distant,()=>
      new THREE.SpriteMaterial({map:forge.glow,color:tint,transparent:true,opacity:distant?.47:.79,
        depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));
  }
  finish(coat);
  const axis=new THREE.Vector3(), inverse=new THREE.Quaternion();
  function exhaust(camera) {
    // Project local -Z into the image plane. Exhaust is foreshortened
    // when the aft bank faces the viewer, and turns with the airframe.
    inverse.copy(camera.quaternion).invert();
    axis.set(0,0,-1).applyQuaternion(root.quaternion).applyQuaternion(inverse);
    const angle=Math.atan2(axis.x,-axis.y);
    const len=Math.hypot(axis.x,axis.y);
    for(const {trail,span} of jets){
      trail.material.rotation=angle;
      trail.scale.y=span*(.16+len);
    }
  }
  return {root,finish,exhaust};
}

export function escort(forge,root,config) {
  const pilot=ship(forge,root,config.hull,config.coat,true);
  const craft=pilot.root;
  const position=new THREE.Vector3();
  const bank=new THREE.Quaternion();
  const rotation=new THREE.Euler(0,0,0,"YXZ");
  return function fly(t,camera,orbit,visible) {
    craft.visible=visible && camera.aspect>1.315 && orbit.width>900 && orbit.height>555;
    if(!craft.visible)return;
    const distance=Math.min(500,Math.max(44,orbit.distance+orbit.span*1.72));
    const height=2*distance*Math.tan(camera.fov*Math.PI/360);
    // Keep the escort behind even the furthest edge of a rotating deck.
    const x=-.397+.018*Math.sin(.109*t);
    const y=-.045+.058*Math.sin(.097*t+.4);
    position.set(x*height*camera.aspect,y*height,-distance);
    craft.position.copy(position.applyMatrix4(camera.matrixWorld));
    rotation.set(.55+.105*Math.cos(.132*t),.98+.15*Math.sin(.081*t),.37+.14*Math.sin(.123*t),"ZXY");
    craft.quaternion.copy(camera.quaternion).multiply(bank.setFromEuler(rotation));
    craft.scale.setScalar(height*.039);
    pilot.exhaust(camera);
  };
}
