import { group, light, PI } from "./forge.js";
import { ink as c } from "./form-board.js";

function shade(forge,parent,size,offset=.13) {
  const spot=forge.pool(parent,0,offset,.017,offset*.58,size,.55);
  spot.scale.y*=.82;
  return spot;
}

export function marble(forge,parent) {
  const root=group(parent),tilt=group(root),body=group(tilt),cargo=group(body);
  const ball=forge.print(false,.85);
  ball.sphere(c.red,0,.434,0,.432,2);
  ball.build(body);
  const p=forge.print();
  p.hoop(c.yellow,0,.447,0,.509,.066,44);
  p.build(cargo);
  const cursor=group(root);
  // A solid registration triangle, readable from the overhead camera too.
  p.cylinder(light(c.black),0,0,0,.173,.033,3).rotation.x=PI/2;
  p.build(cursor);
  const contact=shade(forge,root,1.14);
  shade(forge,root,.58,.02);
  function pose(t,camera,travel,pitch) {
    body.scale.set(1+.036*travel,1-.054*travel,1+.036*travel);
    contact.scale.x=2.24-.48*travel;
    cursor.position.set(0,.465,0);
    cursor.position.y+=.084*Math.sin(t*2.35);
    // Offset along screen up rather than hiding behind the ball at high pitch.
    cursor.position.x+=camera.matrixWorld.elements[4]*.716;
    cursor.position.y+=camera.matrixWorld.elements[5]*.716;
    cursor.position.z+=camera.matrixWorld.elements[6]*.716;
    cursor.quaternion.copy(camera.quaternion);

    cargo.rotation.x=.448*Math.cos(t*1.35);
    cargo.rotation.z=.448*Math.sin(t*1.35);
  }
  return {root,body,tilt,cursor,cargo,pose};
}

export function pressure(forge,root,double) {
  const idle=group(root), active=group(root);
  const p=forge.print();
  shade(forge,root,.985,.09);
  p.cylinder(c.ochre,0,.055,0,.375,.104,40);
  p.cylinder(c.yellow,0,.139,0,.38,.118,40);
  p.ring(0xffdf6c,0,.202,0,.264,.296,.009,.002,40);
  p.build(idle);
  p.cylinder(c.red,0,.031,0,.36,.061,40);
  p.cylinder(c.pale,0,.066,0,.119,.012,28);
  p.build(active);
  if(double){
    for(const [parent,h] of [[idle,.214],[active,.079]]){
      if(parent===active)p.cylinder(c.red,0,.073,0,.18,.012,28);
      for(const d of [-.079,.079])p.box(light(c.black),d,h,0,.075,.016,.271);
      p.build(parent);
    }
  }
  return {
    sync(s,used){idle.visible=!used;active.visible=used;},
    tick(t){idle.scale.y=1+.088*Math.sin(t*2.1);},
  };
}

export function gate(forge,root) {
  const p=forge.print();
  shade(forge,root,1.23);
  const g=group(root),unlocked=group(g),closed=group(g);
  p.ring(c.black,0,0,0,.486,.716,.232,.029,64).rotation.x=PI/2;
  p.box(light(c.black),0,0,0,.391,.113,.135,.022);
  p.build(closed);
  p.ring(c.red,0,0,0,.501,.72,.238,.024,64).rotation.x=PI/2;
  p.ring(c.pale,0,0,.132,.583,.618,.024,.004,64).rotation.x=PI/2;
  p.build(unlocked);
  return {
    tick(t,yaw,pitch) {
      g.rotation.order="YXZ";g.rotation.y=yaw;
      g.rotation.x=-Math.max(.24,pitch-.48);
      g.position.y=.79+.053*Math.sin(t*1.5);
      const r=unlocked.visible?1+.047*Math.sin(3*t):1;
      g.scale.setScalar(r);
    },
    sync(s){unlocked.visible=!s.left;closed.visible=!!s.left;root.scale.setScalar(1);},
    jump(t){root.scale.setScalar(1+.23*Math.sin(t*PI));},
  };
}

export function pursuer(forge,parent) {
  const root=group(parent),body=group(root),warning=group(parent);
  const p=forge.print();
  p.box(c.black,0,0,0,.57,.57,.57,.033,2).rotation.z=PI/4;
  for (const sign of [-1,1])
    p.box(light(c.red),0,0,.291,.071,.333,.021).rotation.z=PI/4*sign;
  p.build(body);
  shade(forge,root,.92);
  for(const a of [-1,1]) for(const b of [-1,1]){
    p.box(c.red,a*.328,.055,b*.401,.21,.057,.061);
    p.box(c.red,a*.401,.055,b*.328,.061,.057,.21);
  }
  p.build(warning);
  return {root,body,warning};
}

export function token(forge,root,socket) {
  const p=forge.print();
  shade(forge,root,.96);
  if(socket){
    p.ring(c.mint,0,.092,0,.25,.414,.149,.01,4).rotation.y=PI/4;
    p.cylinder(c.black,0,.04,0,.253,.063,4).rotation.y=PI/4;
    p.build(root);
    const plug=group(root);
    p.box(c.yellow,0,.142,0,.38,.213,.38,.022);
    p.build(plug);
    return {sync(s,used){plug.visible=used;}};
  }
  const token=group(root);
  p.box(c.yellow,0,0,0,.517,.517,.517,.038,2).rotation.z=PI/4;
  p.build(token);
  return {sync(s,used){root.visible=!used;},tick(t){token.rotation.y=t*.72;token.position.y=.628+.075*Math.sin(t*2.4);}};
}
