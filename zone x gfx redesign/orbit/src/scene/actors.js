import * as THREE from "three";
import { group, paint as C, lamps as L, metal, PI, TAU, light } from "./forge.js";

import {capsule,sentry} from "./graphic.js";

export function pilot(forge, parent) {
  if(forge.graphic) return capsule(forge,parent);
  const root = group(parent);
  const tilt = group(root);
  const body = group(tilt);
  const p = forge.parts();
  // Ceramic pressure shell with a black rubber gaiter and two magnetic feet.
  p.box(C.dark, 0, .35, 0, .43, .32, .36, .12, 3);
  p.box(C.white, 0, .4, .05, .49, .29, .38, .11, 3);
  p.box(C.orange, 0, .4, .243, .145, .09, .018, .008);
  p.box(C.ink, 0, .415, .258, .092, .039, .015);
  p.box(L.ice, 0, .414, .27, .046, .022, .012);
  p.cylinder(metal(C.dark), 0, .555, 0, .175, .125);
  p.box(C.orange, 0, .425, -.207, .46, .42, .24, .093, 2);
  p.box(C.dark, 0, .435, -.329, .26, .24, .035, .015);
  for (let k = -1; k <= 1; k++) p.box(L.cyan, 0, .44 + k * .056, -.35, .166, .022, .016);
  for (const sign of [-1, 1]) {
    const x = .32 * sign;
    p.sphere(C.dark, x * .87, .43, .004, .102);
    p.box(C.white, x, .36, .04, .166, .237, .21, .078, 2).rotation.z = sign * .18;
    p.box(C.orange, x, .318, .04, .18, .056, .22, .024);
    p.sphere(metal(C.ink), x + sign * .01, .252, .095, .09);
  }
  p.build(body);
  const feet = [-1, 1].map(sign => {
    const foot = group(tilt, .154 * sign);
    p.box(C.dark, 0, .158, 0, .179, .201, .23, .056, 2);
    p.box(C.white, 0, .103, .052, .225, .148, .32, .063, 2);
    p.box(metal(C.ink), 0, .047, .052, .236, .061, .331, .029);
    p.box(L.blue, 0, .027, -.015, .187, .025, .231, .012);
    return p.build(foot);
  });
  const head = group(body, 0, .816);
  // Articulated head, up-canted independently of the stance to keep the
  // expression readable from above. The eye assembly can blink as a unit.
  head.rotation.x = -.35;
  p.box(C.white, 0, .004, 0, .825, .609, .67, .217, 4);
  p.box(0x9caec6, 0, .004, .161, .793, .544, .396, .174, 4);
  p.box(metal(0x0b1628), 0, .012, .214, .758, .495, .354, .166, 4);
  p.box(0x030916, 0, .005, .264, .682, .431, .297, .143, 4);
  p.box(C.orange, 0, .311, -.041, .152, .014, .293, .007);
  p.box(C.orange, 0, .301, -.196, .151, .012, .062, .004).rotation.x = -.41;
  p.box(C.orange, .111, .313, -.04, .024, .012, .28);
  p.cylinder(C.dark, -.227, .304, -.108, .05, .066, 12);
  p.cylinder(metal(C.glass), -.243, .403, -.113, .018, .17, 8).rotation.z = .22;
  p.sphere(L.gold, -.263, .485, -.113, .051, 1);
  for (const sign of [-1, 1]) {
    p.cylinder(C.dark, sign * .39, 0, .018, .153, .107).rotation.z = PI / 2;
    p.cylinder(C.orange, sign * .446, 0, .018, .12, .058).rotation.z = PI / 2;
    p.cylinder(C.yellow, sign * .478, 0, .018, .085, .011).rotation.z = PI / 2;
    p.cylinder(C.white, sign * .487, 0, .018, .049, .012).rotation.z = PI / 2;
  }
  p.build(head);
  const eyes = group(head, 0, .027, .401);
  for (const sign of [-1, 1]) {
    p.box(L.cyan, .127 * sign, 0, 0, .079, .162, .041, .02, 2);
    p.sphere(L.ice, .127 * sign, .014, .022, .028).scale.y = 2.1;
    forge.glowAt(eyes, 0x00eaff, .127 * sign, 0, .048, .36, .67);
  }
  p.build(eyes);
  const cargo = group(body, 0, .82, -.51);
  p.gem(L.gold, 0, 0, 0, .175, .49);
  p.hoop(L.warm, 0, 0, 0, .19, .013, 16);
  p.build(cargo);
  forge.glowAt(cargo, 0xff9a15, 0, 0, 0, .88, .66);
  cargo.visible = false;
  const shade = forge.pool(root, 0, 0, .022, 0, .65, .93);
  const cursor = group(root, 0, 1.58);
  for (const sign of [-1, 1])
    p.box(L.gold, sign * .078, .04, 0, .235, .084, .073, .021, 2).rotation.z = sign * .591;
  p.build(cursor, false, false);
  forge.glowAt(cursor, 0xffa126, 0, .052, -.03, .67, .47, .77);
  return { root, body, tilt, head, eyes, feet, cargo, shade, cursor };
}

export function drone(forge, parent, fast = false) {
  if(forge.graphic)return sentry(forge,parent,fast);
  const root = group(parent);
  const body = group(root, 0, .45, 0);
  const p = forge.parts();
  const color = fast ? 0x46306f : 0xb01e38;
  p.box(metal(C.dark), 0, 0, 0, .62, .39, .51, .156, 3);
  p.box(color, 0, .075, 0, .66, .293, .54, .136, 2);
  p.box(C.ink, 0, .046, .192, .51, .268, .246, .11, 2);
  p.box(L.red, 0, .076, .319, .351, .065, .018, .009);
  p.sphere(L.warm, 0, .073, .335, .056);
  p.box(C.dark, 0, .223, 0, .2, .049, .31, .023);
  for (const sign of [-1, 1]) {
    p.box(metal(C.dark), sign * .333, .016, 0, .132, .18, .45, .05).rotation.z = sign * .32;
    p.box(C.red, sign * .38, .116, 0, .104, .28, .4, .049).rotation.z = -sign * .42;
    p.cylinder(L.red, sign * .285, -.154, 0, .055, .074, 8);
  }
  p.cylinder(C.glass, 0, -.17, 0, .211, .107, 12);
  p.cylinder(L.red, 0, -.23, 0, .17, .018, 12);
  p.build(body);
  forge.glowAt(body, 0xff1d19, 0, .075, .38, .71, .76);
  forge.glowAt(body, 0xff0a22, 0, -.236, 0, .88, .44);
  forge.pool(root, 0, 0, .012, 0, .62, .81);
  forge.pool(root, 0xf91c30, 0, .016, 0, .56, .55);
  const warning = group(parent);
  for (let k = 0; k < 4; k++) {
    const sign = k > 1 ? 1 : -1;
    const z = k % 2 ? 1 : -1;
    p.box(L.red, sign * .29, .016, z * .393, .23, .022, .03);
    p.box(L.red, sign * .393, .016, z * .29, .03, .022, .23);
  }
  p.build(warning);
  return {root, body, warning};
}

export function moteCloud(forge, parent, color, count, radius, height, random) {
  const geometry = new THREE.BufferGeometry();
  const points = new Float32Array(count * 3);
  const angles = Array.from({length: count}, () => [random() * TAU, random(), .6 + .4 * random()]);
  geometry.setAttribute("position", new THREE.BufferAttribute(points, 3));
  const mat = new THREE.PointsMaterial({ size: .069, color, map: forge.glow,
    depthWrite: false, blending: THREE.AdditiveBlending, transparent: true });
  const cloud = new THREE.Points(geometry, mat);
  cloud.frustumCulled = false;
  parent.add(cloud);
  return t => {
    for (let i = 0; i < count; i++) {
      const [a, u, v] = angles[i];
      const h = (u + t * .46) % 1;
      points[i * 3] = Math.sin(a + t * v) * v * radius;
      points[i * 3 + 1] = h * height;
      points[i * 3 + 2] = Math.cos(a + t * v) * v * radius;
    }
    geometry.attributes.position.needsUpdate = true;
  };
}
