import * as THREE from "three";
import {group,light,TAU} from "./scene/forge.js";
import {coats, ship, ships} from "./scene/ship.js";
import {animateFlux, flux} from "./scene/flux.js";
import {mobile,forms,pigments,marks} from "./scene/mobile.js";
import {icon} from "./icons.js";

const $=id=>document.getElementById(id);
const silhouettes=[
  "M24 1 32 19 39 15 42 27 47 34 47 40 33 37 31 44 26 44 24 40 22 44 17 44 15 37 1 40 1 34 6 27 9 15 16 19Z",
  "M1 15Q13 24 20 9L24 3 28 9Q35 24 47 15L46 24Q39 35 33 36L31 44 25 41 24 36 23 41 17 44 15 36Q9 35 2 24Z",
  "M6 4H12V15H16L21 6H27L32 15H36V4H42L41 16H45V37H40V44H31V38H17V44H8V37H3V16H7Z",
  "M24 2A22 22 0 1 1 23.99 2ZM20 7A18 18 0 0 0 7 20H15ZM28 7 33 20H41A18 18 0 0 0 28 7M7 27Q10 38 20 41L15 27ZM41 27H33L28 41Q38 38 41 27",
];

function controls(form,objects,paints){
  const kind=form?"Mobile":"Schiff";
  return `
    <div class="bay-header">
      <span class="eyebrow">${icon(form?"shapes":"ship",24)} Zone X &nbsp;/&nbsp; ${form?"Galerie":"Hangar"}</span>
      <button class="key" data-action="resume" aria-label="Zurück zum Spiel">${icon("close")}</button>
    </div>
    <div id="showcase" aria-label="${kind} mit der Maus oder dem Finger drehen">
      <span>${icon("rotate")} Ziehen zum Drehen</span>
    </div>
    <div class="ship-copy" aria-live="polite">
      <span class="eyebrow"><i class="bars"></i><b id="bay-index"></b><span id="bay-type"></span></span>
      <h2 id="modal-title"></h2>
      <p id="description"></p>
    </div>
    <div class="finishes">
      <div class="tag">${form?"Palette":"Lackierung"} <b id="finish-name"></b></div>
      <nav aria-label="${form?"Palette":"Lackierung"}">
        ${paints.map(([label,colour],i)=>`<button data-coat="${i}" style="--coat:${colour}" title="${label}" aria-label="${label}">${icon("check",18)}</button>`).join("")}
      </nav>
      <button class="key gold" data-action="choose">${icon("check",20)} ${form?"Als Mobile wählen":"Als Begleiter wählen"}</button>
    </div>
    <nav class="hulls" aria-label="${form?"Skulpturen":"Raumschiffe"}">
      ${objects.map(([title],i)=>`<button data-hull="${i}" aria-label="${title}">
        <svg viewBox="0 0 48 48" width="31" height="31" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="${(form?marks:silhouettes)[i]}"/></svg>
        <span>${title}</span></button>`).join("")}
    </nav>`;
}

// A second scene, on the same renderer. No game turns, play time or replay
// state advance while the viewer is open. The frame/depth cache is invalidated
// on both transitions because the two cameras can have the same transform.
export class Hangar {
  constructor(game){
    this.game=game;
    this.view=game.view;
    const {view:{forge},dialog,log:{settings}}=game;
    game.input.clear();
    game.mode="hangar";
    this.form=forge.form;
    this.objects=this.form?forms:ships;
    this.paints=this.form?pigments:coats;
    this.scene=new THREE.Scene();
    this.camera=new THREE.PerspectiveCamera(29,1,.1,100);
    this.scene.add(this.camera);
    this.platform=group(this.scene);
    this.actorsRoot=group(this.scene);
    this.debrisRoot=group(this.scene);
    this.orbit={moving:false};
    this.clock=this.view.time;
    this.reset();
    this.coat=this.form?settings.pigment:settings.coat;
    const key=new THREE.DirectionalLight(0xffead5,2.06);
    const rim=new THREE.DirectionalLight(0x71b5ff,2.84);
    key.position.set(-4,7,5);rim.position.set(1,2,-4);
    this.scene.add(key,rim,new THREE.HemisphereLight(0xd0e7ff,0xa86174,1.12));
    if(!this.form){
    const stand=forge.parts();
    for(const [r,s,c] of [[2.3,.014,0x596c86],[2.43,.009,0x354763],[1.84,.01,0x6786a8]])
      stand.ring(light(c),0,-.903,0,r-s,r+s,.011,.002,96);
    for(let i=0;i<48;i++){
      const angle=TAU*i/48,mark=i%4===0;
      stand.box(light(mark?0xf9bd50:0x7087aa),Math.sin(angle)*2.366,-.9,Math.cos(angle)*2.366,
        .016,.013,mark?.113:.043).rotation.y=angle;
    }
    stand.build(this.platform);
    for (const x of [-1.47,1.47])flux(this.actorsRoot,"vapour",0x8dbdff,[x,-.3,-1],1.5,1.76,.49);
    forge.pool(this.platform,0x294687,0,-.93,0,3.8,.82);
    forge.pool(this.platform,0,0,-.917,0,2.2,.9);
    }
    dialog.className="hangar";
    dialog.innerHTML=controls(this.form,this.objects,this.paints);
    dialog.setAttribute("aria-labelledby","modal-title");
    document.body.classList.add("in-bay");
    dialog.showModal();
    this.pick(this.form?settings.mobile:settings.hull);
    this.events();
    this.dirty();
    this.draw(0);
  }

  dirty(){
    this.view.raster?.matrix.identity();
    this.view.cache?.matrix.identity();
  }
  reset(){
    this.yaw=this.form?-.185:-.73;
    this.pitch=this.form?.265:.483;
    this.spin=0;
    this.zoom=1;
  }
  pick(hull){
    if(hull!==this.hull){
      this.hull=hull;
      const {forge}=this.view;
      if(this.model){forge.release(this.model.root);this.actorsRoot.remove(this.model.root);}
      this.model=(this.form?mobile:ship)(forge,this.actorsRoot,this.hull,this.coat);
      this.reset();
    }
    const [name,role,description]=this.objects[hull];
    $("modal-title").textContent=name;
    $("bay-index").textContent="0"+(hull+1)+" / 04";
    $("bay-type").textContent=role;
    $("description").textContent=description;
    $("finish-name").textContent=this.paints[this.coat][0];
    for(const b of this.game.dialog.querySelectorAll("[data-hull],[data-coat]")){
      const selected=+b.dataset.hull===this.hull||+b.dataset.coat===this.coat;
      b.setAttribute("aria-pressed",String(selected));
    }
  }
  action(button) {
    if(button.dataset.action==="choose") {
      Object.assign(this.game.log.settings,this.form?{mobile:this.hull,pigment:this.coat,escort:true}:
        {hull:this.hull,coat:this.coat,escort:true});
      this.view.loadEscort();
      this.game.log.save(this.game.run);
      this.game.close();
      this.game.notify(this.objects[this.hull][0]+" · "+this.paints[this.coat][0]);
    } else if (button.dataset.action==="resume") this.game.close();
    else {
      this.game.audio.play("click");
      if(button.dataset.coat!==undefined){
        this.coat=Number(button.dataset.coat);
        this.model.finish(this.coat);
      }
      this.pick(Number(button.dataset.hull??this.hull));
    }
  }
  cycle(k){this.pick((this.hull+k+ships.length)%ships.length);}
  magnify(factor){this.zoom=THREE.MathUtils.clamp(this.zoom*factor,.75,1.67);}
  events(){
    this.controller=new AbortController();
    const on=(target,name,handler)=>target.addEventListener(name,handler,{signal:this.controller.signal});
    const area=$("showcase");
    on(area,"pointerdown",e=>{
      if(this.drag)return;
      area.setPointerCapture(e.pointerId);
      this.drag={id:e.pointerId,x:e.clientX,y:e.clientY};
      this.orbit.moving=true;
    });
    on(area,"pointermove",e=>{
      if(this.drag?.id!==e.pointerId)return;
      this.yaw+=(e.clientX-this.drag.x)*.012;
      this.pitch=THREE.MathUtils.clamp(this.pitch+(e.clientY-this.drag.y)*.009,-1.28,1.49);
      Object.assign(this.drag,{x:e.clientX,y:e.clientY});
      this.spin=-3;
    });
    on(area,"lostpointercapture",()=>{
      this.drag=null;
      this.orbit.moving=false;
    });
    on(area,"dblclick",()=>this.reset());
    on(area,"wheel",e=>this.magnify(Math.exp(-e.deltaY*.001)));
    on(this.game.dialog,"keydown",e=>{
      if(e.altKey||e.ctrlKey||e.metaKey)return;
      if(e.code==="ArrowLeft")this.cycle(-1);
      else if(e.code==="ArrowRight")this.cycle(1);
      else if(e.code==="ArrowUp"||e.code==="ArrowDown")
        this.game.dialog.querySelector('[data-coat="'+(this.coat+(e.code==="ArrowUp"?1:2))%3+'"]').click();
      else if(e.code==="Equal"||e.code==="Minus")this.magnify(e.code==="Equal"?1.1:1/1.1);
      else if(e.code==="KeyC")this.reset();
      else if(e.code==="KeyG")this.game.close();
      else return;
      e.preventDefault();
    });
  }
  draw(dt) {
    const {view,camera,model}=this;
    const seconds=view.reduced?0:dt;
    this.clock+=seconds;
    if(!this.drag) {
      this.spin=Math.min(1,this.spin+seconds);
      this.yaw-=Math.max(0,this.spin)*seconds*(this.form?.064:.187);
    }
    const rect=$("showcase").getBoundingClientRect();
    const width=innerWidth,height=innerHeight;
    const px=Math.min(rect.width/(this.hull===1?5.71:5.22),rect.height/4.32)*this.zoom;
    const dist=height/(Math.max(1,px)*2*Math.tan(camera.fov*Math.PI/360));
    camera.setViewOffset(width,height,(width-rect.width)/2-rect.x,(height-rect.height)/2-rect.y,width,height);
    camera.position.set(0,dist*Math.sin(.43),dist*Math.cos(.43));
    camera.lookAt(0,0,0);
    model.root.rotation.set(this.pitch-.43,this.yaw,Math.sin(this.clock*.76)*.035,"XYZ");
    model.root.position.y=Math.cos(this.clock*1.76)*.059;
    animateFlux(this.clock);
    if(this.form)model.articulate(this.clock*.465);
    else model.exhaust(camera);
    view.sky(-.393,.813,view.reduced,this.clock,view.economy);
    if(view.raster)view.raster.render(this);
    else view.renderer.render(this.scene,camera);
  }
  dispose(){
    this.controller.abort();
    this.view.forge.release(this.platform);
    this.view.forge.release(this.actorsRoot);
    document.body.classList.remove("in-bay");
    this.game.dialog.className="";
    this.dirty();
  }
}
