import { TileType as T } from "../../../src/config/Constants.js";
import { STRIDE } from "../../../src/editor/Puzzle.js";
import { Bridge, Inverse, Lift, Switch } from "../sectors.js";
import { gates, obstacles } from "../mission.js";
import { group, light, PI } from "./forge.js";
import { RISE } from "./deck.js";
import { ink as c } from "./form-board.js";
import { pursuer } from "./form-pieces.js";

function barrier(forge,root,m,i,t) {
  const block=j=>Number(!(m.floors[j]>=0)||obstacles.has(m.tiles[j]));
  if(block(i-STRIDE)+block(i+STRIDE)>block(i+1)+block(i-1))root.rotation.y=PI/2;
  const wall=group(root),path=group(root),p=forge.print();
  for(const s of [-1,1])p.box(c.black,s*.423,.335,0,.108,.67,.144,.012);
  p.build(root);
  if(t===T.LOCKED_DOOR){
    p.box(0xff8418,0,.373,0,.737,.712,.154,.023);
    for(const s of [-1,1]){
      p.cylinder(c.black,0,.432,s*.088,.112,.028).rotation.x=PI/2;
      p.box(c.black,0,.294,s*.088,.074,.223,.03);
    }
  }else{
    const n=t===T.FORCEFIELD?5:3;
    for(let k=0;k<n;k++)
      p.box(light(n===3?c.red:0xe32a8e),0,(k+.67)*.71/n,0,.797,.066,.059,.011);
  }
  p.build(wall);
  p.box(c.mint,0,.023,0,.737,.04,.103);
  p.build(path);
  return {sync(s,used){
    path.visible=used||(gates.has(t)&&m.open(t,(s.phase+1)%4));
    wall.visible=!path.visible&&s.pos!==i;
  }};
}

export function formDevice(forge,root,m,i) {
  const t=m.tiles[i],mech=m.devices[i];
  const p=forge.print();
  if(mech===Lift){
    root.position.y=0;
    const platform=group(root);
    p.box(c.black,0,-.139,0,.987,.278,.987,.023);
    p.box(c.yellow,0,-.722,0,.544,1.31,.544,.018);
    for(const a of [-1,1])for(const b of [-1,1])
      p.box(light(c.pale),a*.118,.028,b*.193,.355,.046,.078).rotation.y=a*b*.61;
    p.build(platform);
    return {sync(s){platform.position.y=s.deck===3?3*RISE:0;},move(y){platform.position.y=y;}};
  }
  if(mech===Bridge||mech===Inverse) {
    const span=group(root),inverse=mech===Inverse;
    for(const d of [-1,1])p.box(c.black,0,-.096,d*.432,.85,.051,.041);
    p.build(root);
    p.box(c.mint,0,-.126,0,.983,.256,.952,.019);
    if(inverse){
      for(const d of [-1,1])p.box(c.pale,.226*d,.011,0,.317,.018,.071);
    }else p.box(c.pale,0,.011,0,1,.018,.071);
    p.build(span);
    return {sync(s){span.visible=Boolean(s.power)!==inverse;}};
  }
  if(mech===Switch){
    p.cylinder(c.mint,0,.062,0,.433,.121,6);
    p.box(c.black,0,.134,0,.214,.027,.077);
    for(const s of [-1,1])p.box(c.black,s*.053,.134,-s*.121,.105,.027,.319).rotation.y=.52;
    p.build(root);
    return {};
  }
  if(gates.has(t)||t===T.LOCKED_DOOR||t===T.FORCEFIELD)return barrier(forge,root,m,i,t);
  if(t===T.WARP_PAD) {
    p.cylinder(c.black,0,.024,0,.437,.048,40);
    p.build(root);
    const rotor=group(root);
    for(let j=0;j<3;j++){
      const radius=.142+j*.112;
      p.ring(light(c.lilac),j%2?.033:-.033,.061+j*.008,0,radius-.061,radius,.021,.004,40);
    }
    p.build(rotor);
    return {tick(t){rotor.rotation.y=-t*1.83;}};
  }
  if(t===T.ALIEN_DROID_NORMAL||t===T.ALIEN_DROID_FAST) {
    const bot=pursuer(forge,root);
    bot.warning.visible=false;
    return {tick(t,yaw){bot.body.position.y=.517+.043*Math.cos(i+t*2);bot.body.rotation.y=yaw;}};
  }
  if(t===T.SKULL_HAZARD){
    for(const s of [-1,1])p.box(c.red,0,.047,0,.848,.091,.149).rotation.y=s*PI/4;
  }else if(t===T.CRUMBLY_DIRT) {
    for(const d of [-1,0,1])p.box(0xbc7148,0,.331,d*.279,.863,.423-.202*d,.242,.029);
  }else if(t===T.KEY){
    p.ring(0xff8418,0,.57,0,.118,.218,.088).rotation.x=PI/2;
    p.box(0xff8418,0,.274,0,.094,.343,.094);
    p.box(0xff8418,.06,.17,0,.19,.085,.094);
  }else if(t===T.INSULATING_MAT){
    for(let k=0;k<4;k++)p.box(0xe32a8e,0,.082+k*.093,0,.561,.068,.459,.018);
  }else if(t===T.SPADE) {
    for(let k=0;k<4;k++)p.cylinder(c.black,0,.196+.133*k,0,.288-k*.067,.116,8);
  }else if([T.EXTRA_TIME,T.RADIATION_CAPSULE,T.MYSTERY_BOX].includes(t)){
    p.ring(c.black,0,.045,0,.138,.187,.041,.013,6);
  }else return;
  p.build(root);
  return {
    sync(s,used){root.visible=t===T.CRUMBLY_DIRT?!s.spade:!used;},
    tick(t,yaw){if(m.tiles[i]===T.KEY)root.rotation.y=yaw;},
  };
}
