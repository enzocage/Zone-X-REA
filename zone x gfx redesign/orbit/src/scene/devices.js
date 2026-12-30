import { TileType as T } from "../../../src/config/Constants.js";
import { STRIDE } from "../../../src/editor/Puzzle.js";
import { Bridge, Inverse, Lift, Switch } from "../sectors.js";
import { gates, obstacles } from "../mission.js";
import { paint as C, lamps as L, group, metal, light, PI, TAU } from "./forge.js";
import { RISE } from "./deck.js";
import {flux} from "./flux.js";
import { drone } from "./actors.js";

function lift(forge, root) {
  const car = group(root);
  const p = forge.parts();
  root.position.y = 0;
  p.box(C.dark, 0, -.078, 0, .972, .16, .97, .056);
  p.box(C.yellow, 0, -.02, 0, .887, .071, .887, .034);
  p.box(C.dark, 0, .022, 0, .642, .022, .692);
  for (const sign of [-1, 1]) {
    for (const k of [-1, 1])
      p.box(L.gold, sign * .104, .047, .133 * k, .297, .023, .074)
        .rotation.y = -sign * .53;
    p.box(metal(C.rim), sign * .383, -.707, 0, .105, 1.26, .72, .039);
    p.box(L.gold, sign * .438, -.698, 0, .024, 1.203, .061);
  }
  p.build(car);
  return { sync(s) { car.position.y = s.deck === 3 ? 3*RISE : 0; },
    move(y) { car.position.y = y; } };
}

function bridge(forge, root, inverse) {
  const span = group(root), p = forge.parts();
  const color = inverse ? L.violet : L.blue;
  for (const s of [-1, 1]) {
    p.box(metal(C.rim), 0, -.16, s * .437, .998, .125, .094, .038);
    p.box(color, 0, -.083, s * .437, .82, .045, .046);
  }
  p.build(root);
  for (let k = -2; k <= 2; k++) {
    p.box(inverse ? 0x8462ab : 0x418ec4, k * .197, -.061, 0, .175, .125, .87, .026);
    p.box(color, k * .197, .004, 0, .03, .014, .53);
  }
  p.build(span);
  return { sync(s) { span.visible = Boolean(s.power) !== inverse; } };
}

function relay(forge, root) {
  const p = forge.parts();
  p.cylinder(C.dark, 0, .057, 0, .46, .114, 8);
  p.cylinder(C.glass, 0, .1, 0, .34, .05);
  p.build(root);
  const modes = [L.violet, L.blue].map((live, k) => {
    const on = group(root);
    p.ring(live, 0, .122, 0, .316, .393, .033, .007, 8);
    p.box(L.white, -.049, .143, -.08, .117, .027, .286).rotation.y = -.42;
    p.box(L.white, .049, .143, .08, .117, .027, .286).rotation.y = -.42;
    p.box(L.white, 0, .143, 0, .217, .027, .059);
    p.build(on);
    forge.glowAt(on, k ? 0x138aff : 0x8233ff, 0, .18, 0, 1.18, .79);
    return on;
  });
  return { sync(s) { modes[0].visible = !s.power; modes[1].visible = !!s.power; } };
}

function gate(forge, root, mission, i, t) {
  const p = forge.parts(), wall = group(root);
  const blocked = j => !(mission.floors[j] >= 0) || obstacles.has(mission.tiles[j]);
  const l = Number(blocked(i-1)) + Number(blocked(i+1));
  const v = Number(blocked(i-STRIDE)) + Number(blocked(i+STRIDE));
  if (v > l) wall.rotation.y = PI / 2;
  for (const s of [-1, 1]) {
    p.box(metal(C.dark), .418*s, .387, 0, .121, .79, .205, .036);
    p.box(C.shell, .418*s, .783, 0, .155, .12, .245, .037);
  }
  p.build(wall);
  const active = group(wall);
  const pass = group(wall);
  const key = t === T.LOCKED_DOOR;
  if (key) {
    p.box(metal(0x86501c), 0, .372, 0, .749, .722, .159, .058);
    for (const sign of [-1, 1]) {
      p.box(C.orange, 0, .342, sign*.081, .609, .549, .079, .032);
      p.cylinder(C.dark,0,.431,sign*.138,.113,.044).rotation.x = PI/2;
      p.box(C.dark, 0, .292, sign*.139, .078, .225, .047);
    }
    p.box(L.gold, 0, .74, 0, .748, .022, .162);
  } else {
    const field = t === T.FORCEFIELD;
    for (let k = 0; k < (field ? 5 : 3); k++)
      p.cylinder(field ? L.pink : L.red, 0, .17 + k * (field ? .116 : .218), 0, .023, .817, 8)
        .rotation.z = PI / 2;
    forge.glowAt(active, field ? 0xf921cf : 0xff0022, 0, .369, 0, 1.315, .76, .86);
    forge.pool(active, 0xff1133, 0, .018, 0, .817, .67);
  }
  p.build(active);
  for (const s of [-1, 1]) p.box(L.mint, .418*s, .86, 0, .11, .047, .13);
  p.box(L.mint, 0, .025, 0, .712, .024, .061);
  p.build(pass);
  return {
    sync(s, used) {
      // The visible barrier always describes the turn the user can take now.
      const open = used || (gates.has(t) && mission.open(t, (s.phase + 1) % 4));
      active.visible = !open && s.pos !== i;
      pass.visible = open;
    },
  };
}

function item(forge, root, t) {
  const p = forge.parts();
  const model = group(root, 0, .46);
  if (t === T.KEY) {
    p.ring(C.yellow, -.175, 0, 0, .092, .204, .093, .016, 12).rotation.x = PI / 2;
    p.box(L.gold, .161, 0, 0, .431, .084, .087, .016);
    for (const x of [.195,.334]) p.box(C.yellow, x, -.095, 0, .093, .209, .096, .022);
    forge.glowAt(model, 0xffbc28, 0, 0, 0, 1.25, .6);
  } else if (t === T.SPADE) {
    p.cylinder(C.orange, 0, .143, 0, .165, .349);
    p.cylinder(L.gold, 0, .102, 0, .168, .053);
    for (let k = 0; k < 5; k++)
      p.cylinder(metal(C.shell), 0, -.056-k*.06, 0, .149-k*.025, .049, 9);
  } else if (t === T.INSULATING_MAT) {
    for (let k = 0; k < 3; k++) p.box(k === 1 ? L.pink : 0xd55cba, 0, k*.086, 0, .633, .067, .453, .032);
    for (const sign of [-1,1]) p.box(L.white, .174 * sign, .22, 0, .057, .018, .41);
    model.rotation.x = .27;
  } else {
    p.box(metal(C.dark), 0, 0, 0, .45, .45, .45, .075);
    const color = t === T.RADIATION_CAPSULE ? L.mint : t === T.MYSTERY_BOX ? L.violet : L.blue;
    for (const sign of [-1,1])
      p.box(color, 0, .122 * sign, 0, .475, .064, .475, .027);
    p.box(L.white, 0, .23, 0, .081, .012, .35);
    p.box(L.white, 0, .23, 0, .35, .012, .081);
  }
  p.build(model);
  forge.pool(root,0,0,.018,0,.573);
  return {
    sync(s, used) { root.visible = !used && (t !== T.SPADE || !s.spade); },
    tick(time, yaw) {
      model.position.y = .461 + .063 * Math.sin(time * 2.67);
      model.rotation.y = yaw + .27 * Math.sin(time * 2);
      if (t === T.KEY) { model.rotation.z = -.48; model.rotation.x = -.52; }
    },
  };
}

export function device(forge, root, m, i) {
  const mech = m.devices[i], t = m.tiles[i], p = forge.parts();
  if (mech === Lift) return lift(forge,root);
  if (mech === Bridge || mech === Inverse) return bridge(forge,root,mech === Inverse);
  if (mech === Switch) return relay(forge,root);
  if (gates.has(t) || t === T.LOCKED_DOOR || t === T.FORCEFIELD) return gate(forge,root,m,i,t);
  if (t === T.ALIEN_DROID_NORMAL || t === T.ALIEN_DROID_FAST) {
    const bot = drone(forge,root,t === T.ALIEN_DROID_FAST);
    bot.warning.visible = false;
    return { tick(time, yaw) {
      bot.body.rotation.y = yaw;
      bot.body.position.y = .48 + .05*Math.sin(time*2.7 + i);
    }};
  }
  if (t === T.WARP_PAD) {
    p.cylinder(C.glass,0,.061,0,.465,.118);
    p.hoop(L.violet,0,.135,0,.393,.029);
    p.hoop(L.pink,0,.164,0,.262,.015);
    p.hoop(L.ice,0,.185,0,.191,.012);
    p.build(root);
    const arc = group(root);
    for (let k = 0; k < 6; k++) {
      const a = k * TAU / 6;
      p.box(L.violet,Math.sin(a)*.429,0,Math.cos(a)*.429,.228,.029,.045).rotation.y=a;
    }
    p.build(arc);
    forge.glowAt(root,0x9234ff,0,.209,0,1.8,.89);
    const whirl=flux(root,"vortex",0xcc9eff,[0,.246,0],1.06,1,.89);
    return {tick(time,yaw,pitch) { whirl.scale.y=1.06*Math.sin(pitch); arc.rotation.y = time; arc.position.y = .244 + .056*Math.cos(time*3); }};
  }
  if (t === T.CRUMBLY_DIRT) {
    for (let k = 0; k < 5; k++) {
      const a = k * TAU / 5;
      p.add(forge.shape(8,.279,0,0,0,0), k % 2 ? 0xb16834 : 0xd88a56,
        Math.sin(a)*.225,.21,Math.cos(a)*.225).rotation.y=a;
    }
    p.add(forge.shape(8,.343,0,0,0,0),0xc48156,0,.48,0);
    p.build(root);
    return {sync(s) {root.visible = !s.spade;}};
  }
  if (t === T.SKULL_HAZARD) {
    p.box(C.glass,0,.043,0,.92,.083,.92,.037);
    for (const sign of [-1,1]) p.box(L.red,0,.099,0,.864,.031,.088).rotation.y=sign*PI/4;
    forge.glowAt(root,0xff0030,0,.136,0,1.226,.72);
    p.build(root);
    return {};
  }
  if ([T.KEY,T.INSULATING_MAT,T.SPADE,T.MYSTERY_BOX,T.EXTRA_TIME,T.RADIATION_CAPSULE].includes(t))
    return item(forge,root,t);
}
