import { execFileSync } from "node:child_process";
import { mkdirSync, existsSync, cpSync, readFileSync, writeFileSync, readdirSync } from "node:fs";
import { resolve, join } from "node:path";
import { pin, bloodRev, version } from "./revisions.mjs";

export const root = resolve(import.meta.dirname, "..");
export const stage = resolve(root, ".film-build", pin.slice(0,12));
export function directory(...path) {
  const full = resolve(...path);
  mkdirSync(full, {recursive:true});
  return full;
}
export const kit = directory(root,"dist/creator");
export const reports = directory(kit,"qa");
export const game = directory(root,"../assets/orbit");
export const save = (file, record) => writeFileSync(file, JSON.stringify(record,null,2)+"\n");
const source = process.env.BLOODSHOT_DIR;
if (!source) throw new Error("Set BLOODSHOT_DIR to the pinned checkout after running Bloodshot setup.");
const toolchain = resolve(source,".toolchain","blood-"+version+"-"+bloodRev.slice(0,9));
const env = { ...process.env,
  BLOOD_BIN: join(toolchain,"bin/blood"),
  BLOOD_STD_STORE: join(toolchain,"bin/std-store"),
  BLOODSHOT_TRACE: process.env.BLOODSHOT_TRACE || "cpu",
};
delete env.BLOOD_DB; // Blood 0.0.23 keys the cache on workspace identity.
if (!existsSync(env.BLOOD_BIN)) throw new Error("Run ./scripts/bloodshot setup at the pinned revision first.");
function prepare() {
  const stamp = join(stage,".orbit-revision");
  if (existsSync(stamp) && readFileSync(stamp,"utf8") === pin) return;
  directory(stage);
  // A pristine, private staging area keeps authored films and caches out of
  // the developer's checkout. Use the actual Git object, even on a dirty HEAD.
  const input = execFileSync("git",["-C",source,"archive",pin],{maxBuffer:192*1024*1024});
  execFileSync("tar",["-xf","-"], {cwd:stage,input});
  if (readFileSync(join(stage,"scripts/BLOOD_SHA"),"utf8").trim() !== bloodRev)
    throw Error("Inconsistent Bloodshot and Blood revisions");
  cpSync(join(toolchain,"pkg"), join(stage,"pkg"), {recursive:true});
  writeFileSync(stamp,pin);
}
prepare();

export function run(bin,args,overrides={},capture=false) {
  return execFileSync(bin,args.map(String),{
    cwd:stage,env:{...env,...overrides},stdio:["ignore",capture?"pipe":"inherit","inherit"],
    encoding:"utf8",maxBuffer:64*1024*1024,
  });
}
export function shot(...args) {return run("./scripts/bloodshot",args);}
export function readJson(bin,args) {
  return JSON.parse(run(bin,[...args,"--json"],{},true));
}
export function compile(name) {
  const from = join(root,"production",name);
  const target = directory(stage,"src/examples/flagship",name);
  for (const file of readdirSync(from).filter(f=>f.endsWith(".blood"))) {
    const input=readFileSync(join(from,file));
    const out=join(target,file);
    if (!existsSync(out) || !readFileSync(out).equals(input)) writeFileSync(out,input);
  }
  shot("verify",name);
  const bin = join(stage,"target",name);
  save(join(reports,name+"-params.json"),readJson(bin,["--params"]));
  return bin;
}
export const set = params => Object.entries(params).flatMap(([k,v])=>["--set",k+"="+v]);
export const encode = (...args) => run("ffmpeg",["-hide_banner","-loglevel","error","-y",...args]);
