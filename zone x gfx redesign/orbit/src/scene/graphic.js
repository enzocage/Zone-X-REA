import {flux} from "./flux.js";
import {group, lamps as L, light, PI, TAU} from "./forge.js";

const ivory=0xffeed4, ink=0x101731, lake=0x40f0de, teal=light(lake), hot=light(0xff6645);

// The pilot is built from the same porcelain solids as the board. Only the
// visor and the two independent feet articulate during a turn.
export function capsule(forge,parent) {
  const root=group(parent),tilt=group(root),body=group(tilt);
  const p=forge.parts();
  p.box(ink,0,.329,0,.49,.331,.392,.148,3);
  p.box(ivory,0,.384,0,.569,.301,.453,.135,3);
  p.cylinder(0x28264d,0,.526,0,.223,.118,20);
  p.box(0xff5d2f,0,.38,.213,.124,.125,.043,.02).rotation.z=PI/4;
  for(const sign of [-1,1]) {
    p.sphere(ivory,.376*sign,.357,0,.102,1).scale.set(.85,1.39,.96);
  }
  p.build(body);
  const feet=[-1,1].map(s=>{
    const foot=group(tilt,s*.159,0,.05);
    p.box(0x151932,0,.088,0,.244,.16,.339,.067,2);
    p.box(ivory,0,.136,.021,.247,.13,.332,.064,3);
    return p.build(foot);
  });
  const head=group(body,0,.798);
  p.box(ivory,0,0,0,.858,.626,.661,.253,4);
  p.box(ink,0,.009,.221,.75,.465,.33,.15,4);
  for(const side of [-1,1]) {
    p.cylinder(0xff774a,.416*side,0,.022,.121,.064,20).rotation.z=PI/2;
    p.cylinder(hot,.452*side,0,.022,.072,.012,20).rotation.z=PI/2;
  }
  p.build(head);
  const eyes=group(head,0,.014,.392);
  for(const s of [-1,1]) {
    p.box(teal,.134*s,0,0,.083,.177,.034,.016,2);
    forge.glowAt(eyes,lake,.134*s,0,.04,.322,.52);
  }
  p.build(eyes);
  const cursor=group(root,0,1.58);
  for(const s of [-1,1])
    p.box(L.gold,.085*s,.042,0,.254,.101,.059,.022).rotation.z=.554*s;
  p.build(cursor);
  const cargo=group(body,0,.936,-.443);
  p.gem(L.gold,0,0,0,.181,.462);
  p.hoop(L.warm,0,0,0,.231,.015);
  p.build(cargo);
  forge.glowAt(cargo,0xffac20,0,0,0,1.107,.7);
  const shade=forge.pool(root,0,0,.021,0,.717,.94);
  return {root,body,tilt,feet,cursor,cargo,head,eyes,shade};
}

export function sentry(forge,parent,fast) {
  const root=group(parent),body=group(root,0,.5);
  const p=forge.parts();
  const color=fast ? 0xb237e4:0xf32b39;
  p.box(color,0,0,0,.61,.61,.422,.115,3).rotation.z=PI/4;
  p.cylinder(ink,0,0,.193,.227,.098,32).rotation.x=PI/2;
  p.ring(L.red,0,0,.242,.159,.189,.023,.005,28).rotation.x=PI/2;
  p.sphere(L.white,0,0,.263,.093,1).scale.z=.53;
  for(const s of [-1,1])
    p.box(hot,s*.434,0,.03,.095,.095,.134,.009).rotation.z=PI/4;
  p.build(body);
  forge.glowAt(body,0xff2e1d,0,0,.31,.695,.91);
  forge.pool(root,0,0,.011,0,.681,.98);
  forge.pool(root,0xff0832,0,.018,0,.714,.78);
  const warning=group(parent);
  for(let k=0;k<4;k++){
    const a=TAU*k/4;
    p.box(L.red,.393*Math.sin(a),.018,.393*Math.cos(a),.424,.031,.047).rotation.y=a;
  }
  p.build(warning);
  return {body,root,warning};
}

export function source(forge,root,rand,crystal) {
  const p=forge.parts();
  p.cylinder(ink,0,.024,0,.36,.044,32);
  p.ring(0x715658,0,.049,0,.293,.364,.023,.006,32);
  p.build(root);
  const active=group(root),gem=group(active);
  p.ring(L.gold,0,.064,0,.271,.334,.044,.008,32);
  p.cylinder(L.warm,0,.062,0,.085,.014,24);
  p.build(active);
  crystal(forge,gem);
  forge.pool(active,0xff9f00,0,.018,0,.929,.73);
  const phase=TAU*rand();
  return {
    sync(_s,used){active.visible=!used;},
    tick(t) {
      gem.rotation.y=t*.66+phase;
      gem.position.y=.724+.053*Math.cos(phase+t*2.159);
    },
  };
}

export function receptacle(forge,root) {
  const p=forge.parts();
  p.cylinder(ink,0,.023,0,.449,.062,40);
  p.ring(0x19989c,0,.072,0,.36,.442,.084,.013,36);
  p.build(root);
  const active=group(root),filled=group(root);
  p.ring(teal,0,.113,0,.354,.421,.052,.012,40);
  p.ring(teal,0,.068,0,.209,.231,.026,.004,32);
  p.build(active);
  const pulse=flux(active,"halo",lake,[0,.173,0],1.383,1,.77);
  const arrow=group(active,0,.27,0);
  for (let k=0;k<4;k++) {
    const a=k*PI/2;
    p.box(teal,.34*Math.sin(a),0,.34*Math.cos(a),.126,.065,.126,.019).rotation.y=PI/4;
  }
  p.build(arrow);
  p.ring(L.gold,0,.114,0,.354,.421,.052,.012,40);
  p.gem(L.warm,0,.164,0,.206,.271);
  p.build(filled);
  forge.glowAt(active,lake,0,.173,0,1.186,.635,.83);
  forge.pool(active,0x1afade,0,.016,0,1.086,.73);
  forge.glowAt(filled,0xffbb27,0,.227,0,1.137,.57);
  return {
    sync(s,used){ active.visible=!used;arrow.visible=s.load;filled.visible=used; },
    tick(t,yaw,pitch){ pulse.scale.y=1.383*Math.sin(pitch); arrow.rotation.y=t*.74;arrow.position.y=.24+.055*Math.sin(t*3); },
  };
}
