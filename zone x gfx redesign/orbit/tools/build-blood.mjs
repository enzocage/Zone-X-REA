import { execFileSync } from 'node:child_process';
import { mkdirSync, copyFileSync, readdirSync, writeFileSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { geometry, root, compiler } from './bloodshot.mjs';

const dir = resolve(root, '.blood-build');
mkdirSync(dir, {recursive: true});
for (const name of readdirSync(resolve(root, 'engine'))) {
  if (name.endsWith('.blood')) copyFileSync(resolve(root, 'engine', name), resolve(dir, name));
}
geometry(dir);
for (const args of [
  ['check'], ['test'], ['lint'],
  ['build', 'bloodshot', '--emit', 'cdylib', '--target', 'wasm32', '--release', '--opt', '3', '-o', 'orbit.wasm']
]) execFileSync(compiler, args, {cwd: dir, stdio: 'inherit'});
const data = readFileSync(resolve(dir, 'orbit.wasm'));
const module = new WebAssembly.Module(data);
if (WebAssembly.Module.imports(module).length) throw new Error('Unexpected native dependency.');
writeFileSync(resolve(root, 'engine/orbit.wasm'), data);
console.log('Compiled Orbit + Bloodshot (' + data.length + ' bytes)');
