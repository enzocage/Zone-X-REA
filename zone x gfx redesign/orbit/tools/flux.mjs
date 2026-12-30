import { join } from "node:path";
import { readFileSync,writeFileSync } from "node:fs";
import { deflateRawSync } from "node:zlib";
import assert from "node:assert/strict";
import { reports,kit,game,stage,run,readJson,save,shot,compile,encode,set,directory } from "./production.mjs";

const bin=compile("orbit_flux");
const atlases=directory(kit,"fx");
const payload=[],samples=[],sheets=[];
const names=["ion","arc","impact","halo","vortex","vapour"];
const frames=Array.from({length:31},(_,i)=>"f"+i);

for(const [kind,name] of names.entries()){
  const source=directory(stage,"target/flux",name);
  const settings=set({kind,seed:17,power:1});
  const args=[...settings,"--loop"];
  const audit=readJson(bin,[...args,"--lint"]);
  assert.ok(audit.clean);
  const stills=frames.map(f=>join(source,f+".png"));
  run(bin,[...args,"--stills",source,"--at",frames.join(",")]);
  const comparison=readJson("./scripts/measure",["compare",stills[0],stills.at(-1),"--tol",0]);
  assert.equal(comparison.max_err,0,"Visible loop discontinuity in "+name);
  const qa=readJson("./scripts/bloodshot",["qa","--strict-peak","--fps",24,"--loop","--seam","--flicker",...stills.slice(0,30)]);
  assert.ok(qa.passed && qa.picture.frames===30);
  save(join(reports,name+".json"),{qa,comparison});
  // Exclude the duplicate endpoint in both the authoring and runtime atlases.
  const input=["-framerate",24,"-start_number",0,"-i",join(source,"f%d.png")];
  const sheet=join(atlases,name+".png");
  encode(...input,"-vf","format=gray,tile=6x5","-frames:v",1,sheet);
  const raw=join(source,"small.raw");
  encode(...input,"-vf","scale=96:96:flags=area,format=gray,tile=6x5",
    "-frames:v",1,"-f","rawvideo",raw);
  const b=readFileSync(raw);
  assert.equal(b.length,96*96*30);
  assert.ok(b.some(x=>x>48),name+" is blank");
  // The K channel feeds sprite opacity. Remove invisible sub-code noise.
  for(let i=0;i<b.length;i++) b[i]=b[i]<4?0:Math.min(255,Math.round(b[i]/4)*4);
  payload.push(b);
  samples.push(...[3,8,15,22,27].map(i=>stills[i]));
  sheets.push({name,loop:name!=="impact",frames:30,columns:6,rows:5,fps:24,cell:256,
    seamMaxError:comparison.max_err,flashViolations:qa.picture.flash_violations});
}
shot("sheet","--in",samples.join(","),"--cols",5,"--tile-w",176,"--out",join(kit,"Flux.png"));
save(join(atlases,"sheets.json"),sheets);
const pack=deflateRawSync(Buffer.concat(payload),{level:9});
writeFileSync(join(game,"flux.zxm"),pack);
console.log("Packed",sheets.length,"effects into",pack.length,"bytes.");
