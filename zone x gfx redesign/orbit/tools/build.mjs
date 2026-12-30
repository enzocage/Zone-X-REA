import { build } from "esbuild";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "../..");
const debug = process.argv.includes("--debug");
const read = name => readFileSync(resolve(root, name));
const output = resolve(root, "src/bundle/orbit.js");
await build({
  define: { ORBIT_DEBUG: String(debug) },
  entryPoints: [resolve(root, "orbit/src/main.js")],
  outfile: output,
  loader: { ".zxm": "binary", ".wasm": "binary" },
  bundle: true, target: "es2022", format: "iife", minify: true,
  legalComments: "inline",
});

if (!debug) {
  // Package only the Orbit game and notices. No ROM data, saves, Studio
  // work files, or dependencies on a server or a neighbouring file.
  const source = readFileSync(output, "utf8");
  const notices = ["Blood-LICENSE", "Three-LICENSE", "fflate-LICENSE", "oxanium-OFL", "space-grotesk-OFL"].map(
    name => name + "\n" + read("assets/orbit/" + name + ".txt").toString(),
  ).join("\n\n");
  if (/<\/script/i.test(source + notices)) throw Error("Unsafe closing script tag.");
  function data(name) {
    const mime = {woff2:"font/woff2", webp:"image/webp", mp3:"audio/mpeg"}[name.split(".").pop()];
    if (!mime) throw Error("Unknown asset " + name);
    return "data:" + mime + ";base64," + read("assets/orbit/" + name).toString("base64");
  }
  const styles = ["orbit","form"].map(name=>read("css/"+name+".css").toString()).join("\n").replace(
    /\.\.\/assets\/orbit\/([\w.-]+)/g, (_, file) => data(file),
  );
  const html = read("orbit.html").toString()
    .replace('<html lang="de">', '<html lang="de" data-offline>')
    .replace('<link rel="stylesheet" href="css/orbit.css">', () => "<style>\n" + styles + "\n</style>")
    .replace('<link rel="stylesheet" href="css/form.css">', "")
    .replace("assets/orbit/transit.mp3", () => data("transit.mp3"))
    .replace('<script src="src/bundle/orbit.js"></script>', () =>
      '<script type="text/plain" id="licenses">\nBlood & Bloodshot, Three.js, fflate, Oxanium, Space Grotesk\n' +
      notices + '\n</script>\n<script>\n' + source + '\n</script>');
  if (/<script src=|rel="stylesheet"|assets\/orbit\//i.test(html) || !html.includes("data-offline>"))
    throw Error("Missing inline resource. Check the template.");
  const dir = resolve(root, "orbit/dist");
  mkdirSync(dir, {recursive:true});
  writeFileSync(resolve(dir, "Zone-X-Orbit.html"), html);
  console.log("Built browser and offline editions (" + Buffer.byteLength(html) + " bytes offline)");
}
