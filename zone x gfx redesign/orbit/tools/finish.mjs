import { tangents } from "./tangent.mjs";
import { join } from "node:path";
import { readFileSync,writeFileSync,copyFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { deflateRawSync } from "node:zlib";
import assert from "node:assert/strict";
import validator from "gltf-validator";
import { reports,kit,game,stage,run,readJson,save,shot,compile,encode,set,directory } from "./production.mjs";

const bin=compile("orbit_finish");
const temp = file => join(stage,"target",file);
const maps = directory(kit,"maps");
const assets = directory(kit,"models");
const photos=directory(kit,"lookdev");
const report=[], stills=[], payload=[];
run(bin,["--bake"]);
copyFileSync(temp("observatory.hdr"),join(maps,"Observatory.hdr"));
const small=readFileSync(temp("observatory-small.hdr"));
const sky=small.subarray(small.indexOf("+X 256\n")+7);
assert.equal(sky.length,256*128*4);
payload.push(sky);
const meter=JSON.parse(run("./scripts/bloodshot",["daylight",temp("observatory.hdr")],{},true));
save(join(reports,"light.json"),meter);

for (const [i,name] of ["porcelain","graphite","alloy"].entries()) {
  const b=readFileSync(temp("surface-"+i+".bmsw"));
  assert.equal(b.toString("ascii",0,4),"BMSW");
  assert.equal(b.readUInt32LE(4),1);
  assert.equal(b.readUInt32LE(28),255); // All eight maps, +Y normal convention
  assert.ok(b.subarray(-32).equals(createHash("sha256").update(b.subarray(0,-32)).digest()));
  const w=b.readUInt32LE(8), h=b.readUInt32LE(12);
  assert.equal(w,1024);assert.equal(h,1024);
  const bytes=w*h*4;
  assert.equal(b.length,bytes*10+64);
  const normal=temp("normal-"+i+".rgba");
  const clear=temp("clear-"+i+".rgba");
  writeFileSync(normal,b.subarray(32+bytes,32+bytes*3));
  writeFileSync(clear,b.subarray(32+bytes*8,32+bytes*10));
  const folder=directory(maps,name);
  const data = [
    ["albedo-linear","rgb48le",temp("base-"+i+".rgb")],
    ["normal","rgba64le",normal],
    ["orm","rgb48le",temp("orm-"+i+".rgb")],
    ["height","gray16le",temp("height-"+i+".gray")],
    ["coat-roughness","gray16le",temp("coat-"+i+".gray")],
    ["coat-normal","rgba64le",clear],
  ];
  for (const [map,format,path] of data) {
    const source=["-f","rawvideo","-pixel_format",format,"-video_size",w+"x"+h,"-i",path,"-frames:v",1];
    const png=join(folder,map+".png");
    encode(...source,"-pix_fmt",format==="gray16le"?"gray16be":"rgb48be",png);
    assert.equal(readFileSync(png)[24],16,"Expected a 16-bit PNG");
    if (["normal","orm"].includes(map)) {
      const file=temp(map+i+".bytes");
      encode(...source,"-vf","scale=128:128:flags=area","-pix_fmt","rgb24","-f","rawvideo",file);
      const compressed=readFileSync(file);
      assert.equal(compressed.length,128*128*3);
      payload.push(compressed);
    }
  }
  // Diffuse reflectance uses the bake's sRGB transfer, not the linear master.
  writeFileSync(temp("srgb-"+i+".rgba"),b.subarray(32,32+bytes));
  const colour=["-f","rawvideo","-pixel_format","rgba","-video_size",w+"x"+h,"-i",temp("srgb-"+i+".rgba"),"-frames:v","1"];
  encode(...colour,"-pix_fmt","rgb24",join(folder,"albedo-srgb.png"));
  const tiny=temp("diffuse-"+i+".rgb");
  encode(...colour,"-vf","scale=128:128:flags=area","-pix_fmt","rgb24","-f","rawvideo",tiny);
  payload.push(readFileSync(tiny));
  const variants=[];
  for(const [suffix,height,wear] of [["slab",.172,.32],["wall",.66,.61]]) {
    const args=set({kind:i,height,wear,resolution:512});
    const file=join(assets,name+"-"+suffix+".glb");
    run(bin,[...args,"--export-glb",file,"--at","f0"]);
    await tangents(file);
    const {issues}=await validator.validateBytes(readFileSync(file),{uri:file});
    assert.equal(issues.numErrors+issues.numWarnings,0,JSON.stringify(issues.messages));
    const still=join(photos,name+"-"+suffix+".png");
    run(bin,[...args,"--at","f12","--still",still,"--size","640x360","--scale",1],{BLOODSHOT_SPP:48});
    stills.push(still);
    variants.push({suffix,height,wear,errors:issues.numErrors,warnings:issues.numWarnings});
  }
  const master={name,width:w,height:h,widthM:b.readFloatLE(16),heightM:b.readFloatLE(20),
    reliefMetres:b.readFloatLE(24),normal:"OpenGL +Y",orm:["AO","roughness","metallic"],variants};
  save(join(folder,"material.json"),master);
  report.push(master);
}
shot("sheet","--in",stills.join(","),"--cols",2,"--tile-w",512,"--out",join(kit,"Matter.png"));
const packed=deflateRawSync(Buffer.concat(payload),{level:9});
writeFileSync(join(game,"matter.zxm"),packed);
save(join(reports,"maps.json"),{surfaces:report,packed:packed.length});
