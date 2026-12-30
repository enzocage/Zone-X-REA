/*
 * Compile the pure geometry and easing code from Bloodshot for the browser.
 * The upstream film package also links native media and GPU hosts. Stage just
 * the independent Blood declarations, using the pinned Git object every time.
 */
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

import {pin, version as toolVersion} from './revisions.mjs';
const root = resolve(import.meta.dirname, '..');
const source = process.env.BLOODSHOT_DIR;
if (!source) throw new Error('Set BLOODSHOT_DIR to the anomalyco/bloodshot checkout (see README).');
const compiler = process.env.BLOOD_BIN || 'blood';
const version = execFileSync(compiler, ['--version'], {encoding: 'utf8'});
if (!version.startsWith('blood ' + toolVersion + ' ')) throw new Error('Please use the Bloodshot compiler pin 0.0.23.');
function from(path) {
  return execFileSync('git', ['-C', source, 'show', pin + ':src/' + path + '.blood'], {encoding: 'utf8'});
}
function mesh(file) {
  return from('geometry/mesh/' + file);
}
// Extract whole declarations between stable markers, never guessed line numbers.
function section(code, begin, end) {
  const start = code.indexOf(begin);
  const stop = end ? code.indexOf(end, start + begin.length) : code.length;
  if (start < 0 || stop < 0) throw new Error('Missing Bloodshot declaration ' + begin);
  return code.slice(start, stop);
}
const types = mesh('mesh3d');
const transform = mesh('transform3d');
const ops = mesh('mesh3d_ops');
const code = [
  'namespace bloodshot',
  'priv fn clamp01(x: f32) -> f32 { std.f32.clamp(x, 0.0, 1.0) }',
  section(types, '@derive(Copy)\npub struct UV3D', 'pub struct Geometry3D'),
  section(types, 'pub fn Mesh3D.vertex('),
  section(transform, '@derive(Copy)\npub struct V3', '/// Decode 8-bit'),
  section(transform, '/// Affine column-major', 'test "bloodshot.rolling'),
  section(from('scene/camera/viewfinder'), '@inline pub fn V3.dot(', '\n'),
  section(mesh('mesh3d_hardsurface'), 'priv fn mesh_has_valid_layout(', 'priv fn triangle_cross_f64('),
  section(ops, 'priv fn mops_unit_or(', 'priv fn mops_clone('),
  section(ops, 'pub fn mesh_torus(', '/// Revolve `profile`'),
  mesh('mesh3d_build'),
  mesh('mesh3d_primitives'),
  section(from('core/ease'), 'namespace bloodshot', '// ── Eased windows'),
];
// Only ui.clamp01 is needed from the native UI dependency.
export function geometry(dir) {
  writeFileSync(resolve(dir, 'geometry.blood'), code.join('\n').replaceAll('ui.clamp01(', 'clamp01('));
}
export {root, compiler, source};
