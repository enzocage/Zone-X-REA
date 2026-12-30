import {random,TAU} from "./forge.js";

const el=id=>document.getElementById(id);
const svgns="http://www.w3.org/2000/svg";
function element(tag,attrs) {
  const shape=document.createElementNS(svgns,tag);
  for(const [key,value] of Object.entries(attrs))shape.setAttribute(key,value);
  return shape;
}

function curves(container,n,x,y,radius,step,stroke,opacity) {
  const g=element("g",{fill:"none",stroke,opacity,"stroke-width":.93});
  for(let j=0;j<n;j++)
    g.append(element("circle",{cx:x,cy:y,r:radius+j*step}));
  container.replaceChildren(g);
}

function grain() {
  const sample=el("fibre");
  if(sample.dataset.ink)return;
  sample.dataset.ink="1";
  const ctx=sample.getContext("2d");
  const rng=random(2618);
  const image=ctx.createImageData(768,768);
  for(let i=0;i<image.data.length;i+=4){
    const value=rng()*255;
    image.data[i]=image.data[i+1]=image.data[i+2]=value;
    image.data[i+3]=255;
  }
  ctx.putImageData(image,0,0);
  curves(el("form-rings"),29,485,507,162,11,"#141d2e",.51);
  curves(el("form-waves"),19,104,729,178,11,"#343746",.59);
}

export function printSky(index) {
  grain();
  const a=el("form-a"),b=el("form-b"),p=el("form-orbit");
  const s=el("form-drift"),r=el("form-rings"),w=el("form-waves");
  const phase=index*TAU/18;
  let previous;
  return (yaw,pitch,reduced,clock)=>{
    const t=reduced?0:clock;
    const dx=reduced?0:Math.sin(yaw+.591),dy=reduced?0:pitch-.758;
    if(previous===t && reduced)return;
    previous=t;
    const shift=(x,y)=>"translate3d("+x+"%,"+y+"%,0)";
    a.style.transform=shift(1.43*Math.sin(t*.084+phase)-dx*2,1.9*Math.cos(t*.112)+dy*3);
    b.style.transform=shift(-1.6*Math.cos(t*.094)-dx*1.7,1.58*Math.sin(t*.086+phase)+dy*2);
    r.style.transform=shift(3.82*Math.sin(t*.068+phase)-dx*.9,4.91*Math.cos(t*.064+.65)-dy*1.45);
    w.style.transform=shift(2.78*Math.cos(t*.096+phase),2.27*Math.sin(t*.057+phase));
    p.style.transform=shift(-dx*1.4+Math.sin(t*.086)*1.24,dy*1.6+Math.cos(t*.073)*1.63);
    s.style.transform="rotate("+(Math.sin(t*.105+phase)*9)+"deg)";
  };
}
