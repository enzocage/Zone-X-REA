import * as THREE from "three";
import {inflateSync} from "fflate";
import matter from "../../../assets/orbit/matter.zxm";
import {texture} from "./forge.js";

// The 1k 16-bit masters stay in the creator pack. These 128px mip sources
// travel in the offline edition, including the reduced Radiance panorama.
const side=128;
const size=side*side*3;
const dome=256*128*4;
let bytes;
const data=()=>bytes??=inflateSync(matter);

export function panorama(forge) {
  if(forge.dome)return forge.dome;
  const raw=data();
  const values=new Uint16Array(dome);
  for(let i=0;i<dome;i+=4){
    const scale=raw[i+3] ? 2**(raw[i+3]-136) : 0;
    for(let k=0;k<3;k++) values[i+k]=THREE.DataUtils.toHalfFloat((raw[i+k]+.5)*scale);
    values[i+3]=0x3c00;
  }
  const hdr=new THREE.DataTexture(values,256,128,THREE.RGBAFormat,THREE.HalfFloatType);
  hdr.mapping=THREE.EquirectangularReflectionMapping;
  hdr.flipY=true;
  hdr.magFilter=hdr.minFilter=THREE.LinearFilter;
  hdr.needsUpdate=true;
  return forge.dome=hdr;
}

export function swatch(forge,index) {
  if(forge.textures.has(index))return forge.textures.get(index);
  const bytes=data();
  const base=dome+index*size*3;
  const [normal,orm,diffuse]=[0,1,2].map(channel=>{
    const offset=base+channel*size;
    const map=texture(side,ctx=>{
      const image=ctx.createImageData(side,side), out=image.data;
      for(let k=0;k<side*side;k++){
        // Diffuse-only renderers use the same baked ambient occlusion.
        const ao=channel===2 ? Math.sqrt(bytes[base+size+3*k]/255):1;
        for(let c=0;c<3;c++) out[k*4+c]=bytes[offset+k*3+c]*ao;
        out[k*4+3]=255;
      }
      ctx.putImageData(image,0,0);
    });
    if(channel!==2)map.colorSpace=THREE.NoColorSpace;
    map.wrapS=map.wrapT=THREE.RepeatWrapping;
    return map;
  });
  const result={normal,orm,diffuse};
  forge.textures.set(index,result);
  return result;
}

export function coating(forge,index,strength=.6) {
  const {normal,orm}=swatch(forge,index);
  return {
    normalMap:normal,normalScale:new THREE.Vector2(strength,strength),
    metalnessMap:orm,roughnessMap:orm,
    roughness:1.0,metalness:.69,
  };
}
