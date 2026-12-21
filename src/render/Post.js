import * as THREE from 'three';
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js';

/**
 * The slope is drawn in full brightness range first. Then: what is brighter than white bleeds (bloom),
 * streaks away from the sun wherever nothing blocks it (light shafts), and the picture is graded for the screen.
 */
const VERT = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const pass = (fragmentShader, uniforms) => new FullScreenQuad(new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: `varying vec2 vUv; ${fragmentShader}`, uniforms, depthTest: false, depthWrite: false }));

export class Post {
  constructor(renderer, sunDir) {
    this.renderer = renderer;
    this.sunDir = sunDir;
    const half = { type: THREE.HalfFloatType, depthBuffer: false };
    this.scene = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
    this.bright = new THREE.WebGLRenderTarget(1, 1, half);
    this.rays = new THREE.WebGLRenderTarget(1, 1, half);
    this.a = new THREE.WebGLRenderTarget(1, 1, half);
    this.b = new THREE.WebGLRenderTarget(1, 1, half);
    const sun = { value: new THREE.Vector2() }, aspect = { value: 1 }, px = { value: new THREE.Vector2() };
    this.sun = sun; this.aspect = aspect; this.px = px; this.shine = { value: 0 };
    this.pBright = pass(`uniform sampler2D uTex; uniform vec2 uPx;
      void main() {
        vec3 c = vec3(0.0);
        for (int j = 0; j < 2; j++) for (int i = 0; i < 2; i++) c += min(texture2D(uTex, vUv + (vec2(i, j) - 0.5) * uPx * 2.0).rgb, vec3(6.0));
        c *= 0.25; float l = max(c.r, max(c.g, c.b));
        gl_FragColor = vec4(c * smoothstep(1.3, 3.0, l), 1.0);
      }`, { uTex: { value: this.scene.texture }, uPx: px });
    this.pRays = pass(`uniform sampler2D uTex; uniform vec2 uSun; uniform float uAspect;
      void main() {
        vec2 to = uSun - vUv; vec3 c = vec3(0.0); float w = 1.0, sum = 0.0;
        float start = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
        for (int i = 0; i < 40; i++) {
          vec2 p = vUv + to * (float(i) + start) / 40.0; vec2 off = (p - uSun) * vec2(uAspect, 1.0);
          vec2 in_ = step(vec2(0.0), p) * step(p, vec2(1.0));
          c += w * in_.x * in_.y * texture2D(uTex, p).rgb * exp(-dot(off, off) * 14.0); sum += w; w *= 0.985; // only light from round the sun
        }
        gl_FragColor = vec4(c / sum, 1.0);
      }`, { uTex: { value: this.bright.texture }, uSun: sun, uAspect: aspect });
    this.pBlur = pass(`uniform sampler2D uTex; uniform vec2 uStep;
      void main() {
        vec3 c = texture2D(uTex, vUv).rgb * 0.16;
        for (int i = 1; i < 6; i++) { float f = float(i); c += (texture2D(uTex, vUv + uStep * f).rgb + texture2D(uTex, vUv - uStep * f).rgb) * 0.147 * exp(-f * f * 0.1); }
        gl_FragColor = vec4(c, 1.0);
      }`, { uTex: { value: null }, uStep: { value: new THREE.Vector2() } });
    this.pFinal = pass(`uniform sampler2D uTex; uniform sampler2D uBloom; uniform sampler2D uRays; uniform float uShine;
      vec3 film(vec3 x) { // filmic curve: soft highlights, a little contrast
        x = mat3(0.59719, 0.07600, 0.02840, 0.35458, 0.90834, 0.13383, 0.04823, 0.01566, 0.83777) * x;
        x = (x * (x + 0.0245786) - 0.000090537) / (x * (0.983729 * x + 0.4329510) + 0.238081);
        return clamp(mat3(1.60475, -0.10208, -0.00327, -0.53108, 1.10813, -0.07276, -0.07367, -0.00605, 1.07602) * x, 0.0, 1.0);
      }
      void main() {
        vec3 c = texture2D(uTex, vUv).rgb + 0.16 * texture2D(uBloom, vUv).rgb + uShine * texture2D(uRays, vUv).rgb;
        c = film(c);
        c = max(mix(vec3(dot(c, vec3(0.2126, 0.7152, 0.0722))), c, 1.25), 0.0); // richer colour
        c = mix(c, c * c * (3.0 - 2.0 * c), 0.22);
        vec2 v = vUv - 0.5; c *= 1.0 - 0.32 * dot(v, v);
        c = mix(c * 12.92, 1.055 * pow(max(c, 0.0), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
        c += (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5) / 255.0; // no banding in the sky
        gl_FragColor = vec4(c, 1.0);
      }`, { uTex: { value: this.scene.texture }, uBloom: { value: this.b.texture }, uRays: { value: this.rays.texture }, uShine: this.shine });
    this._v = new THREE.Vector3();
  }

  resize(w, h) {
    this.scene.setSize(w, h);
    const q = [Math.max(1, w >> 2), Math.max(1, h >> 2)];
    for (const t of [this.bright, this.rays, this.a, this.b]) t.setSize(...q);
    this.px.value.set(1 / w, 1 / h);
    this.aspect.value = w / h;
    this.step = [1.5 / q[0], 1.5 / q[1]];
  }

  draw(quad, target) { this.renderer.setRenderTarget(target); quad.render(this.renderer); }

  render(scene, camera) {
    const gl = this.renderer, tone = gl.toneMapping;
    gl.toneMapping = THREE.NoToneMapping;
    gl.setRenderTarget(this.scene);
    gl.render(scene, camera);
    this.draw(this.pBright, this.bright);
    const facing = camera.getWorldDirection(this._v).dot(this.sunDir);
    this._v.copy(this.sunDir).multiplyScalar(1000).add(camera.position).project(camera);
    this.sun.value.set(this._v.x * 0.5 + 0.5, this._v.y * 0.5 + 0.5);
    const beyond = Math.max(0, Math.abs(this._v.x) - 1, Math.abs(this._v.y) - 1);
    this.shine.value = facing > 0.05 ? 0.2 * Math.max(0, 1 - beyond * 2.5) : 0;
    if (this.shine.value > 0) this.draw(this.pRays, this.rays);
    const { uTex, uStep } = this.pBlur.material.uniforms;
    if (this.shine.value > 0) { // smooths away the grain of the random start
      uTex.value = this.rays.texture; uStep.value.set(this.step[0] * 0.67, 0); this.draw(this.pBlur, this.a);
      uTex.value = this.a.texture; uStep.value.set(0, this.step[1] * 0.67); this.draw(this.pBlur, this.rays);
    }
    for (let i = 0; i < 2; i++) { // twice, the second time wider
      uTex.value = i ? this.b.texture : this.bright.texture; uStep.value.set(this.step[0] * (1 + 2 * i), 0); this.draw(this.pBlur, this.a);
      uTex.value = this.a.texture; uStep.value.set(0, this.step[1] * (1 + 2 * i)); this.draw(this.pBlur, this.b);
    }
    this.draw(this.pFinal, null);
    gl.toneMapping = tone;
  }
}
