import * as THREE from "three";
import { group, paint as C, lamps as L, metal, PI, TAU, texture } from "./forge.js";
import {flux} from "./flux.js";
import { source, receptacle } from "./graphic.js";
import { moteCloud } from "./actors.js";

function crystal(forge, parent) {
  const p = forge.parts();
  const material = forge.surface("prism", () => new THREE.ShaderMaterial({
    vertexShader: `
      varying vec3 n;
      varying vec3 v;
      varying vec3 local;
      void main(){
        n = normalMatrix * normal;
        v = (modelViewMatrix * vec4(position,1.)).xyz;
        local = position;
        gl_Position = projectionMatrix * vec4(v,1.);
      }`,
    fragmentShader: `
      varying vec3 n;
      varying vec3 v;
      varying vec3 local;
      void main(){
        vec3 N = normalize(n);
        float f = dot(N,normalize(-v));
        float facet = max(dot(N, normalize(vec3(-.6,.72,.48))), 0.);
        float core = pow(max(0.,1. - length(local.xz) * 2.94),1.6);
        float glint = pow(max(dot(N,normalize(vec3(.44,.8,.42))),0.),14.);
        vec3 color=mix(vec3(1.,.135,.002),vec3(1.,.965,.083),facet);
        color+=vec3(.18,.65,.38)*(core+glint)+vec3(.035,.41,.13)*pow(1.-abs(f),2.);
        color+=.18*max(0.,1.-abs(local.y-.146)*53.);
        gl_FragColor=vec4(color,1.);
        #include <colorspace_fragment>
      }`,
  }));
  p.gem(C.yellow, 0, 0, 0, .292, .81, material);
  p.build(parent);
  const edges = new THREE.EdgesGeometry(parent.children[0].geometry, 20);
  const lines = new THREE.LineSegments(edges, forge.surface("facets", () =>
    new THREE.LineBasicMaterial({ color: 0xfff79b, transparent: true, opacity: .8 })));
  parent.add(lines);
  forge.glowAt(parent, 0xff9200, 0, 0, 0, 1.53, .9, 1.3);
}

export function core(forge, root, rand) {
  if(forge.graphic)return source(forge,root,rand,crystal);
  const p = forge.parts();
  const base = group(root);
  p.cylinder(metal(C.dark), 0, .032, 0, .349, .064, 12);
  p.ring(metal(C.trim), 0, .074, 0, .245, .354, .067, .015, 12);
  p.cylinder(C.ink, 0, .098, 0, .247, .015, 12);
  p.build(base, true);
  const active = group(root);
  p.ring(L.gold, 0, .115, 0, .233, .276, .016, .004, 24);
  p.cylinder(L.warm, 0, .114, 0, .11, .018, 20);
  for (let k = 0; k < 4; k++) {
    const a = k * PI / 2;
    p.box(C.orange, Math.sin(a) * .355, .104, Math.cos(a) * .355, .181, .09, .09, .023).rotation.y = a;
    p.box(L.gold, Math.sin(a) * .355, .154, Math.cos(a) * .355, .128, .018, .054).rotation.y = a;
  }
  p.build(active);
  const gem = group(active);
  crystal(forge, gem);
  forge.pool(active, 0xff9300, 0, .018, 0, .96, .89);
  forge.glowAt(active, 0xff8300, 0, .174, 0, 1.25, .72, .6);
  const float = moteCloud(forge, active, 0xffdf50, 20, .43, .95, rand);
  const phase = TAU * rand();
  return {
    sync(_s, used) { active.visible = !used; },
    tick(t) {
      if (!active.visible) return;
      gem.position.y = .755 + .063 * Math.sin(t * 2.55 + phase);
      gem.rotation.y = t * .92 + phase;
      gem.rotation.z = Math.cos(t * 2.1 + phase) * .072;
      float(t);
    },
  };
}

export function socket(forge, root, rand) {
  if(forge.graphic)return receptacle(forge,root);
  const p = forge.parts();
  p.cylinder(metal(C.dark), 0, .053, 0, .48, .105, 12);
  p.ring(0x398390, 0, .103, 0, .318, .48, .11, .021, 12);
  p.ring(L.mint, 0, .155, 0, .317, .365, .023, .004, 28);
  p.cylinder(C.glass, 0, .108, 0, .316, .015);
  p.ring(L.mint, 0, .116, 0, .209, .237, .017, .004, 28);
  for (let k = 0; k < 8; k++) {
    const a = k * PI / 4;
    const x = Math.sin(a) * .408, z = Math.cos(a) * .408;
    p.box(k % 2 ? C.shell : C.dark, x, .167, z, .181, .124, .103, .023).rotation.y = a;
    p.box(L.mint, x, .232, z, .126, .012, .04).rotation.y = a;
  }
  p.build(root, true);
  const active = group(root);
  const arrows = group(active);
  for (let k = 0; k < 4; k++) {
    const a = k * PI / 2;
    for (const sign of [-1, 1]) {
      const along = .068 * sign, out = .42;
      const x = Math.sin(a) * out + Math.cos(a) * along;
      const z = Math.cos(a) * out - Math.sin(a) * along;
      p.box(L.mint, x, 0, z, .176, .032, .046)
        .rotation.y = a - sign * .637;
    }
  }
  p.build(arrows);
  forge.glowAt(active, 0x00ffd6, 0, .19, 0, 1.53, .83, .74);
  forge.pool(active, 0x12ffbd, 0, .013, 0, 1.12, .72);
  const float = moteCloud(forge, active, 0x18ffdd, 14, .321, .63, rand);
  const filled = group(root);
  p.ring(L.warm, 0, .18, 0, .264, .305, .047, .008);
  p.gem(L.gold, 0, .28, 0, .191, .34);
  p.build(filled);
  forge.glowAt(filled, 0xffb61c, 0, .25, 0, 1.13, .57);
  return {
    sync(s, used) {
      active.visible = !used;
      arrows.visible = s.load;
      filled.visible = used;
    },
    tick(t) {
      arrows.position.y = .33 + .037 * Math.sin(t * 4);
      arrows.scale.setScalar(1 + .14 * Math.sin(t * 4));
      if (active.visible) float(t);
    },
  };
}

function tunnel() {
  return new THREE.ShaderMaterial({
    uniforms: { time: { value: 0 }, open: { value: 0 } },
    vertexShader: `
      varying vec2 coord;
      void main() {
        coord = uv * 2. - 1.;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec2 coord;
      uniform float time;
      uniform float open;
      void main() {
        float r=length(coord);
        if (r>1.) discard;
        float a=atan(coord.y, coord.x);
        float t=time*1.7;
        float f=sin(5.*a+9.*r-t*2.)*.19 + sin(3.*a+7.*r-t)*.26;
        float swirl=pow(.5+.5*sin(25.*r+t*2.+f*4.),4.);
        vec3 glow=mix(vec3(.45,.09,1.),vec3(.02,1.,.63),open);
        vec3 c=vec3(.014,.007,.08) + glow * (.16+swirl*.44+f*.23)*r;
        c+=glow*pow(r,6.)+vec3(.92,.8,1.)*pow(r,24.);
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`,
    side: THREE.DoubleSide,
  });
}

export function portal(forge, root) {
  const p = forge.parts();
  if (forge.graphic) {
    p.cylinder(C.ink,0,.068,0,.472,.142,32);
    p.ring(L.violet,0,.126,0,.391,.46,.046,.006,32);
  } else {
  p.box(C.dark, 0, .106, 0, .94, .2, .79, .087);
  p.box(C.trim, 0, .197, 0, .86, .116, .625, .05);
  for (const sign of [-1, 1])
    p.box(metal(C.rim), sign * .504, .33, 0, .184, .571, .36, .061).rotation.z = -sign * .348;
  }
  p.build(root, true);
  const arch = group(root, 0, .915);
  p.ring(metal(C.ink), 0, 0, 0, .539, .812, .274, .051, 40).rotation.x = PI / 2;
  if(forge.graphic) {
    p.ring(0xffeed4,0,0,.064,.713,.813,.174,.039,52).rotation.x=PI/2;
    p.ring(L.violet,0,0,0,.838,.855,.034,.006,60).rotation.x=PI/2;
  } else for (let k = -7; k <= 7; k++) {
    const a = k * PI / 9;
    p.box(k % 3 ? 0x9ba5cc : C.white, Math.sin(a) * .756, Math.cos(a) * .756, 0,
      .215, .158, .32, .032).rotation.z = -a;
  }
  p.build(arch, true);
  const disc = new THREE.Mesh(forge.plane, tunnel());
  disc.scale.setScalar(1.151);
  arch.add(disc);
  const lights = [L.violet, L.mint].map((color, k) => {
    const rig = group(arch);
    p.hoop(color, 0, 0, .12, .612, .056, 48).rotation.x = PI / 2;
    p.hoop(color, 0, 0, -.12, .612, .056, 48).rotation.x = PI / 2;
    p.hoop(L.white, 0, 0, .16, .6, .015, 48).rotation.x = PI / 2;
    if (!forge.graphic) for (let j = 0; j < 9; j++) {
      const a = j * TAU / 9;
      p.box(color, Math.sin(a) * .767, Math.cos(a) * .767, .166, .132, .033, .018)
        .rotation.z = -a;
    }
    p.build(rig);
    const hue = k ? 0x12ffbd : 0x833aff;
    flux(rig,"arc",k?0x36ffdc:0xbe89ff,[0,0,.135],1.957,1.957,k?.9:.41);
    forge.glowAt(rig, hue, 0, 0, 0, 2.78, .65);
    forge.pool(rig, hue, 0, -.894, 0, 1.52, .87);
    return rig;
  });
  const pulse = group(arch);
  p.hoop(L.mint,0,0,0,.62,.017,36).rotation.x = PI/2;
  p.build(pulse);
  pulse.visible=false;
  const symbol = forge.decal(arch, "lock", () => new THREE.MeshBasicMaterial({
    map: texture(128, ctx => {
      ctx.fillStyle = ctx.strokeStyle = "#fff";
      ctx.lineWidth = 12;
      ctx.beginPath(); ctx.arc(64, 51, 24, -PI, 0); ctx.stroke();
      ctx.beginPath(); ctx.roundRect(25, 48, 78, 60, 9); ctx.fill();
      ctx.fillStyle = "#7732ba";
      ctx.beginPath(); ctx.arc(64, 73, 8, 0, TAU); ctx.fill(); ctx.fillRect(60,73,8,17);
    }), transparent: true, depthWrite: false, side: THREE.DoubleSide,
  }), 0, 0, .05, .595, .595, false);
  return {
    jump(t) {
      pulse.visible = t>.26 && t<.85;
      pulse.scale.set(1+t*1.16,1+t*1.16,1);
      arch.scale.setScalar(1+.12*Math.sin(Math.PI*t));
    },
    sync(s) {
      pulse.visible=false;
      arch.scale.setScalar(1);
      lights[0].visible = symbol.visible = s.left > 0;
      lights[1].visible = !s.left;
      disc.material.uniforms.open.value = Number(!s.left);
    },
    tick(t, yaw, pitch) {
      disc.material.uniforms.time.value = t;
      const lean = .21 + Math.max(0,pitch-.88) * 1.82;
      arch.rotation.set(-lean,yaw,0,"YXZ");
    },
  };
}
