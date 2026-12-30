import { TileType as T } from "../../../src/config/Constants.js";
import { gates } from "../mission.js";
import { TAU } from "./forge.js";

// Annotations use the real 3D anchors, including raised decks. The overlay
// passes pointer input straight through to the normal world-space ray caster.
export class Scanner {
  constructor(view, canvas) {
    this.view = view;
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.canvas.hidden = true;
  }

  resize() {
    this.ratio = Math.min(devicePixelRatio,2);
    this.canvas.width = Math.ceil(innerWidth * this.ratio);
    this.canvas.height = Math.ceil(innerHeight * this.ratio);
    this.ctx.scale(this.ratio,this.ratio);
    this.previous = null;
  }

  project(i, lift = .23) {
    const {state,camera} = this.view;
    const pos = this.view.position(state,i);
    pos.y += lift;
    pos.project(camera);
    return [(pos.x+1)*innerWidth/2,(1-pos.y)*innerHeight/2];
  }

  line(from,to,color,offset) {
    const [x,y] = this.project(from), [u,v] = this.project(to);
    const length = Math.hypot(u-x,v-y);
    if (length<10) return;
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(Math.atan2(v-y,u-x));
    ctx.strokeStyle = ctx.fillStyle = color;
    ctx.lineWidth = 2;
    ctx.shadowColor = "#050b1a";
    ctx.shadowBlur = 3;
    ctx.setLineDash([5,5]);
    ctx.beginPath();
    ctx.moveTo(6,offset);
    ctx.lineTo(length-9,offset);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(length-4,offset);
    ctx.lineTo(length-14,offset+5);
    ctx.lineTo(length-14,offset-5);
    ctx.fill();
    ctx.restore();
  }

  badge(index,text,tint) {
    const [x,y] = this.project(index,.6);
    const ctx = this.ctx;
    ctx.fillStyle = "#030b20ea";
    ctx.beginPath();
    ctx.arc(x,y,10,0,TAU);
    ctx.fill();
    ctx.strokeStyle = tint;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.font = "700 13px Oxanium, sans-serif";
    ctx.fillStyle = tint;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text,x,y+1);
  }

  draw() {
    const {orbit,state,mission:m, camera} = this.view;
    if (!orbit.tactical || orbit.pitch < 1.45) {
      this.canvas.hidden = true;
      this.previous = null;
      return;
    }
    const key = camera.matrixWorld.elements.join();
    if (this.previous === key && this.state === state) return;
    this.previous = key;
    this.state = state;
    this.canvas.hidden = false;
    const ctx = this.ctx;
    ctx.clearRect(0,0,innerWidth,innerHeight);
    for(const [a,b] of m.pads) {
      this.line(a,b,"#d1a5ffde",m.pads.get(b)===a ? 4 : 0);
    }
    for (const route of m.patrols) {
      const current = route[state.phase], next = route[(state.phase+1)%4];
      this.line(current,next,"#ffa2a0",0);
      this.badge(next,"!","#ff7076");
    }
    const cell = innerHeight*camera.projectionMatrix.elements[5]/(2*orbit.distance);
    for (const i of m.cells) {
      const t = m.tile(state,i);
      if (cell >= 29 && gates.has(t) && i!==state.pos) {
        const open = m.open(t, (state.phase+1)%4);
        this.badge(i,open ? "✓" : "×",open ? "#4cffe8" : "#ff7790");
      }
      if (cell >= 35 && t===T.LOCKED_DOOR && i!==state.pos)
        this.badge(i,"K","#ffd464");
      if (cell >= 25 || (t!==T.PLUTONIUM && t!==T.CONTAINER && i!==m.exit)) continue;
      const [x,y] = this.project(i);
      ctx.strokeStyle = "#040b21";
      ctx.lineWidth = 2;
      ctx.fillStyle = t===T.PLUTONIUM ? "#ffd253" : i===m.exit ? "#cb84ff" : "#16ffda";
      ctx.beginPath();
      ctx.arc(x,y,4.2,0,TAU);
      ctx.stroke();
      ctx.fill();
    }
    const [x,y] = this.project(state.pos,.77);
    ctx.beginPath();
    ctx.arc(x,y,Math.max(7,.47*cell),0,TAU);
    ctx.strokeStyle = "#ffcf3a";
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}
