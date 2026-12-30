import { copyFileSync, cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';

import { geometry, root, source, compiler as blood } from './bloodshot.mjs';
const dir = resolve(root, '.sky-build');
const run = (binary, ...args) => execFileSync(binary, args, { cwd: dir, stdio: 'inherit' });
mkdirSync(resolve(dir, 'render'), { recursive: true });
cpSync(resolve(source, 'pkg/noise'), resolve(dir, 'pkg/noise'), { recursive: true });
geometry(resolve(dir, 'render'));
copyFileSync(resolve(root, 'tools/sky.blood'), resolve(dir, 'render/sky.blood'));
writeFileSync(resolve(dir, 'render/package.blood'), `Package {
    name: "bloodshot"
    deps: [Dep { name: "noise" }]
    caps: [.Fs]
}
`);
writeFileSync(resolve(dir, 'workspace.blood'), 'Workspace { toolchain: "0.0.23", members: ["render", "pkg/noise"] }\n');
run(blood, 'check');
run(blood, 'build', 'bloodshot.main', '--release', '-o', 'paint');
run('./paint');
for (const [part, size] of [['print','1920x1200'],['sun','1536x1536'],['giant', '1920x1200'], ['nebula', '2560x1600'],['rift','1600x1000'],['ice','1280x800'],['lava','1280x800']]) {
  run('ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pixel_format', 'rgba', '-video_size', size,
    '-i', part + '.rgba', '-frames:v', '1', '-quality', '91', '-compression_level', '6',
    resolve(root, '../assets/orbit', part + '.webp'));
}
