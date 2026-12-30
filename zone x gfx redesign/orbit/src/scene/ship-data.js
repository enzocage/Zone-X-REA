import { inflateSync } from "fflate";

// Signed, planar fixed point. UVs retain wrap coordinates outside [0,1].
export const precision = [8192,8192,8192,32767,32767,32767,4096,4096];
export function unpackShips(bytes) {
  const b=inflateSync(bytes);
  const data = new DataView(b.buffer,b.byteOffset,b.byteLength);
  let p=0;
  const u32=()=>{ const v=data.getUint32(p,true); p+=4; return v; };
  const n=u32();
  const materials=JSON.parse(new TextDecoder().decode(b.subarray(p,p+n)));
  p+=n;
  const models=Array.from({length:materials.length*2},()=>materials[0][0].map(()=>{
    const count=u32(), total=u32();
    const vertices=new Float32Array(count*8);
    for (let c=0;c<8;c++) for (let i=0;i<count;i++,p+=2)
      vertices[i*8+c]=data.getInt16(p,true)/precision[c];
    const indices=new Uint16Array(total);
    for(let i=0;i<total;i++,p+=2)indices[i]=data.getUint16(p,true);
    return {vertices,indices};
  }));
  if (p!==b.byteLength) throw Error("Unerwartete Größe der Hangardatei");
  return {models,materials};
}
