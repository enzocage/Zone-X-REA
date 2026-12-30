import * as THREE from "three";

// On software WebGL the station costs much more than the moving pieces.
// Reuse both color and depth until the view changes. The pilot can still
// pass behind a wall, and the animated emitters still occlude correctly.
export class DeckCache {
  constructor() {
    this.depth = new THREE.DepthTexture(1, 1);
    this.target = new THREE.WebGLRenderTarget(1, 1, {
      depthTexture: this.depth, samples: 4, colorSpace: THREE.SRGBColorSpace,
      minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter,
    });
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
      uniforms: { plate: { value: this.target.texture }, depth: { value: this.depth } },
      vertexShader: `
        void main() { gl_Position = vec4(position.xy,0.,1.); }
      `,
      fragmentShader: `
        uniform sampler2D plate;
        uniform sampler2D depth;
        void main() {
          ivec2 at = ivec2(gl_FragCoord.xy);
          gl_FragDepth = texelFetch(depth,at,0).x;
          gl_FragColor = texelFetch(plate,at,0);
          #include <colorspace_fragment>
        }
      `,
      depthFunc: THREE.AlwaysDepth,
    }));
    this.quad.frustumCulled = false;
    this.quad.renderOrder = -100;
    this.quad.visible = false;
    this.matrix = new THREE.Matrix4();
  }

  draw({renderer, scene, camera, canvas, platform, actorsRoot, debrisRoot}) {
    const changed = !this.matrix.equals(camera.matrixWorld)
      || this.target.width !== canvas.width || this.target.height !== canvas.height;
    if (changed) {
      this.matrix.copy(camera.matrixWorld);
      this.target.setSize(canvas.width, canvas.height);
      actorsRoot.visible = false;
      renderer.setRenderTarget(this.target);
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      actorsRoot.visible = true;
    }
    const debrisVisible = debrisRoot.visible;
    platform.visible = false;
    debrisRoot.visible = false;
    this.quad.visible = true;
    renderer.render(scene, camera);
    this.quad.visible = false;
    platform.visible = true;
    debrisRoot.visible = debrisVisible;
  }
}
