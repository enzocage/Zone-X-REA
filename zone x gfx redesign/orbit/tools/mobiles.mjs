import {join} from "node:path";
import assert from "node:assert/strict";
import {reports,kit,directory,save,readJson,run,set,shot,compile} from "./production.mjs";
import {packMeshes} from "./pack-ships.mjs";

const bin=compile("orbit_mobile");
const models=directory(kit,"mobiles"),studio=directory(kit,"lookdev","form");
const meshList=[],stills=[],probes=[];
const size=["--size","768x432","--scale",1];
for(const [hull,name] of ["orbit","fan","wave","knot"].entries()){
  for(const [coat,colour] of ["primary","coast","dusk"].entries()){
    const id=name+"-"+colour,params={kind:hull,coat};
    for (const lod of [0,1]){
      const file=join(models,id+"-lod"+lod+".glb");
      const args=set({...params,studio:false,draft:!!lod});
      assert.ok(readJson(bin,[...args,"--lint"]).clean);
      run(bin,[...args,"--export-glb",file,"--at","f0"]);
      meshList.push({file,hull,coat,lod});
    }
    const args=[...set(params),...size,"--at","f0"];
    const pick=readJson(bin,[...args,"--pick","384,216"]);
    assert.ok(pick.hit&&pick.normal.every(Number.isFinite));
    probes.push({id,...pick});
    stills.push({args,file:join(studio,id+".png")});
  }
}
save(join(reports,"pigments.json"),probes);
await packMeshes(meshList,{name:"mobile",parts:4,report:"mobiles"});
if(!process.argv.includes("--meshes-only")){
  for(const {args,file} of stills)run(bin,[...args,"--still",file],{BLOODSHOT_SPP:24});
  shot("sheet","--in",stills.map(t=>t.file).join(","),"--cols",3,"--tile-w",512,
    "--gap",4,"--out",join(kit,"Form.png"));
}
