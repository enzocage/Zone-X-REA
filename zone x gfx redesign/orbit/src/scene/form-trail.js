import {group,light,TAU} from "./forge.js";
import {ink} from "./form-board.js";

// Reuse five short lengths of ink. They follow actual completed turns during
// undo and seeking. No stroke crosses a gap, a lift, or a warp jump.
export function trail(view) {
  const {forge,actorsRoot}=view;
  const strokes=[ink.red,0xfa6b50,0xf69076,0xf2b19e,0xf1d1c0].map((tint,k)=>{
    const g=group(actorsRoot);
    const p=forge.print();
    const width=.094-.01*k;
    p.box(light(tint),0,0,.5,width,.01,1);
    p.cylinder(light(tint),0,0,0,width/2,.01,12);
    p.build(g);
    return g;
  });
  return () => {
    const run=view.history;
    if(!run)return;
    const {states,segment}=run;
    let j=states.length-1;
    for(const [k,g] of strokes.entries()) {
      g.visible=false;
      if(j<=0)continue;
      const to=states[j], from=states[--j];
      const b=k===0 && segment?view.player.root.position:view.position(to,to.pos);
      const a=view.position(from,from.pos);
      const dx=b.x-a.x,dz=b.z-a.z;
      const length=Math.hypot(dx,dz);
      if(length<.01 || length>1.01 || a.y!==b.y || (!k&&segment?.warp))continue;
      g.visible=true;
      g.position.copy(a);
      g.position.y+=.031-k*.003;
      g.scale.z=length;
      g.rotation.y=Math.atan2(dx,dz);
    }
  };
}

// A quiet radial mark replaces light bloom on paper.
export class Pulse {
  constructor(forge,parent) {
    this.root=group(parent);
    const p=forge.print();
    for(let i=0;i<10;i++) {
      const angle=TAU*i/10;
      p.box(light(i%2?ink.red:ink.black),Math.sin(angle)*.57,0,Math.cos(angle)*.57,
        .038,.027,.154).rotation.y=angle;
    }
    p.build(this.root);
    this.reset();
  }
  reset() {this.root.visible=false;}
  fire(position) {
    this.root.position.copy(position);
    this.age=0;
    this.root.visible=true;
  }
  tick(dt) {
    if(!this.root.visible)return;
    const t=(this.age+=dt)/.39;
    if(t>=1)return this.reset();
    const r=.64+.91*(1-(1-t)**3);
    this.root.scale.set(r,1,r);
    this.root.position.y+=dt*.78;
  }
}
