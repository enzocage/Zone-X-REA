import { join } from "node:path";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { reports,kit,stage,directory,save,readJson,run,set,shot,compile } from "./production.mjs";
import { packMeshes } from "./pack-ships.mjs";

const bin=compile("orbit_foundry");
const models=directory(kit,"models"), studio=directory(kit,"lookdev");
const meshList=[], thumbnails=[], probes=[];
const size=["--size","768x432","--scale",1];
const renderer={BLOODSHOT_SPP:16,BLOODSHOT_ADAPTIVE_ERROR:0};
for (const [hull,name] of ["swift","manta","mule","halo"].entries()) {
  for (const [coat,finish] of ["solar","lagoon","pulsar"].entries()) {
    const id=name+"-"+finish;
    const paint={hull,coat,wear:[.19,.47,.12][coat]};
    for (const lod of [0,1]) {
      const file=join(models,id+"-lod"+lod+".glb");
      const args=set({...paint,studio:false,draft:!!lod});
      const lint=readJson(bin,[...args,"--lint"]);
      assert.ok(lint.clean);
      run(bin,[...args,"--export-glb",file,"--at","f0"]);
      meshList.push({file,hull,coat,lod});
    }
    const args=[...set(paint),...size,"--at","f0"];
    const pick=readJson(bin,[...args,"--pick","384,216"]);
    assert.ok(pick.hit && pick.normal.every(Number.isFinite));
    probes.push({id,...pick});
    thumbnails.push({id,args,path:join(studio,id+".png")});
  }
}
save(join(reports,"surfaces.json"),probes);
await packMeshes(meshList);
if (!process.argv.includes("--meshes-only")) {
  for(const {args,path} of thumbnails)run(bin,[...args,"--still",path],renderer);
  const retry=join(stage,"target/repeat.png");
  run(bin,[...thumbnails[0].args,"--still",retry],renderer);
  const first=thumbnails[0].path;
  const comparison=readJson("./scripts/measure",["compare",first,retry,"--tol","0"]);
  save(join(reports,"repeat.json"),comparison);
  assert.ok(readFileSync(first).equals(readFileSync(retry)),"Unstable still render");
  shot("sheet","--in",thumbnails.map(t=>t.path).join(","),"--cols",3,"--tile-w",512,
    "--gap",4,"--out",join(kit,"Fleet.png"));
  const multi=directory(studio,"turn");
  run(bin,[...size,"--stills",multi,"--at","f0,f15,f30,f45,f60,f75,f90,f105"],renderer);
  shot("sheet","--in",multi,"--cols",4,"--tile-w",384,"--out",join(kit,"Turn.png"));
  save(join(reports,"turn.json"),readJson("./scripts/bloodshot",["qa","--frames",multi,"--fps","2"]));
}
