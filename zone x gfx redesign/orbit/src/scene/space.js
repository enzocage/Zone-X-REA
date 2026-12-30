import * as THREE from "three";
import { random, TAU } from "./forge.js";

// Distant, cratered bodies are genuine meshes. Screen-space placement keeps
// them outside the playable footprint as the inspection camera orbits.
export function debris(forge, camera, root) {
  const rand = random(6925);
  const rocks = [];
  const fragments = [1,2,3].map(detail=>forge.shape(8, 1, 0, 0, 0, detail));
  const mat = new THREE.MeshStandardMaterial({
    roughness: .97, vertexColors: true, flatShading: true,
  });
  for (let k = 0; k < 39; k++) {
    const pos = [], colors = [];
    const source = fragments[k<5 ? 2 : k<16 ? 1 : 0];
    const size = k < 5 ? .021 + rand() * .026 : .0015 + rand() ** 3 * .012;
    const scale = [.7 + rand() * .8, .64 + rand() * .5, .8 + rand() * .56];
    const seed = rand() * 32;
    const a = source.vertices;
    for (let j = 0; j < a.length; j += 8) {
      const dist = 1 + .21 * Math.sin(4*a[j]+3*a[j+1]+seed) * Math.cos(5*a[j+2])
        + .11 * Math.cos(17*a[j+1]+12*a[j+2]+seed) + .09 * Math.sin(54*a[j]+31*a[j+2]);
      const vein = .5+.5*Math.sin(16*a[j]+24*a[j+2]+seed);
      const value = .39 + .27*vein + Math.max(0,dist-.83)*1.76;
      colors.push(.014*value,.025*value,.056*value);
      for (let n = 0; n < 3; n++) pos.push(a[j+n] * scale[n] * dist);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute("color", new THREE.Float32BufferAttribute(colors,3));
    geo.setIndex(new THREE.BufferAttribute(source.indices, 1));
    geo.computeVertexNormals();
    const rock = new THREE.Mesh(geo, mat);
    const side = k % 2 ? 1 : -1;
    const big = [[-.452, -.137], [.418, -.14], [-.34,.265], [.319,-.325], [-.52,.053]];
    const [nx, ny] = big[k] || [side * (.28 + rand() * .258), -.44 + .91 * rand()];
    rock.rotation.set(rand()*TAU, rand()*TAU, rand()*TAU);
    root.add(rock);
    rocks.push({ rock, nx, ny, size, phase: rand()*TAU });
  }
  return (time, orbit) => {
    const depth = Math.max(orbit.distance + orbit.span * 1.6, 60);
    const height = 2 * depth * Math.tan(camera.fov * Math.PI / 360);
    for (const { rock, nx, ny, size, phase } of rocks) {
      rock.position.set(
        (nx * camera.aspect + Math.sin(orbit.yaw+phase) * .033) * height,
        (ny + Math.cos(time*.12+phase) * .017) * height, -depth,
      );
      rock.scale.setScalar(height * size * Math.min(camera.aspect, 1));
      rock.rotation.z = phase + time * .026;
      rock.rotation.y = phase + time * .042;
    }
  };
}

export function stars(canvas) {
  const ctx = canvas.getContext("2d");
  const rand = random(437);
  const ratio = Math.min(2, window.devicePixelRatio || 1);
  const w = innerWidth, h = innerHeight;
  canvas.width = w * ratio; canvas.height = h * ratio;
  ctx.scale(ratio, ratio);
  for (let k = 0; k < w * h / 972; k++) {
    const x = rand()*w, y = rand()*h, a = rand();
    const size = .28 + rand() ** 4 * .88;
    ctx.fillStyle = ["#7fc5ff", "#e7faff", "#b4aeff", "#ffd9b1"][k%4];
    ctx.globalAlpha = .25 + a*.67;
    if (size > .93 && a > .75) {
      ctx.shadowColor = "#6abaff";
      ctx.shadowBlur = 7;
      ctx.fillRect(x-4.5, y-.21, 9, .42);
      ctx.fillRect(x-.21, y-3.5, .42, 7);
    }
    ctx.beginPath();
    ctx.arc(x, y, size, 0, TAU);
    ctx.fill();
    ctx.shadowBlur = 0;
  }
  ctx.globalAlpha = 1;
}


// One game clock drives every sky layer. A pause, a recorded frame and the
// reduced-motion setting all freeze exactly the same composition.
const worlds = ["giant","lava","ice","equinox","ember","tunnel","frost","twilight","binary","rift"];
export function sky(index,graphic) {
  document.querySelector(".space").dataset.sky = worlds[index] ?? "giant";
  const moon = document.querySelector("#moon");
  const satellite = document.querySelector("#satellite");
  const planet = document.querySelector("#planet");
  const stars = document.querySelector("#stars");
  const nebula = document.querySelector("#nebula");
  const veil = document.querySelector("#veil");
  const glints = document.querySelector("#glints");
  const meteor = document.querySelector("#meteor");
  const rand = random(437 + index);
  const lights = Array.from({length: 44}, () => {
    const node = document.createElement("i");
    node.style.left = rand() * 100 + "%";
    node.style.top = rand() * 100 + "%";
    node.style.transform = "scale(" + (.29 + .61 * rand()**2) + ")";
    return {node, phase: rand()*TAU, speed: .49 + rand()*.73};
  });
  glints.replaceChildren(...lights.map(light => light.node));
  const move = (x,y) => "translate3d(" + x + "%," + y + "%,0)";
  let previous, previousSparkle;
  return (yaw,pitch,reduced,clock,economy) => {
    const t = reduced ? 0 : clock;
    const dx = reduced ? 0 : Math.sin(yaw+.393);
    const dy = reduced ? 0 : pitch-.813;
    if (previous === t && reduced) return;
    previous = t;
    // Incommensurate slow arcs keep the parallax bounded. Nothing wraps
    // through the edge of the screen and no full-frame bitmap is repainted.
    const u = Math.sin(t*.068), v = Math.sin(t*.093);
    nebula.style.transform = move(-dx*.65 - u*1.52,dy*1.2 + v*1.16);
    veil.style.transform = move(5*Math.sin(t*.092), -4*Math.sin(t*.14));
    veil.style.opacity = .54 + .23*Math.sin(t*.19);
    stars.style.transform = "scale(1.09) " + move(-dx*1.65 + u*1.4, dy*3.1 - v*.94);
    glints.style.transform = move(-dx*2.7 + Math.sin(t*.079)*1.8,dy*3.6 - Math.sin(t*.13)*1.45);
    planet.style.transform = move(-50-dx*7 + Math.sin(t*.088)*1.93,-50+dy*18 + Math.sin(t*.114)*2.21)
      + " rotate(" + (Math.sin(t*.063)*1.85) + "deg)";
    if(graphic) {
      const a = 2.339 + .155*Math.sin(t*.068);
      satellite.setAttribute("cx",882*Math.cos(a));
      satellite.setAttribute("cy",153*Math.sin(a));
      moon.style.transform=move(-50+Math.sin(t*.079)*17,-50+Math.sin(t*.124)*8);
    }
    const tick = Math.floor(t * (economy ? 6 : 16));
    if (previousSparkle !== tick) {
      previousSparkle = tick;
      for (const {node,phase,speed} of lights) {
        const a = .5 + .5*Math.sin(phase + t*speed);
        node.style.opacity = .11 + .71*a*a;
      }
    }
    const p = ((t + 16) % 23) / 2.45;
    meteor.style.opacity = p < 1 ? .57 * Math.sin(Math.PI*p)**2 : 0;
    if (p < 1) {
      const x = [41, 96, 29][Math.floor((t+16)/23)%3];
      meteor.style.transform = "translate3d(" + (x-28*p) + "vw," + (5+12.47*p) + "vw,0) rotate(-24deg)";
    }
  };
}
