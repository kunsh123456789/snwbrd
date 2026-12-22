import * as THREE from 'three';
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js';
import { SUN_COLOR } from './Scenery.js';

const THICK = 0.0045;                                   // how much of what you see the village's air swallows per metre

/**
 * The slope is drawn in full brightness range first. Then: what is brighter than white bleeds (bloom),
 * streaks away from the sun wherever nothing blocks it (light shafts), and the picture is graded for the screen.
 * Among houses the shafts are real: along every line of sight the sun's shadow map says which bits of air it reaches.
 */
const VERT = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const pass = (fragmentShader, uniforms) => new FullScreenQuad(new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: `varying vec2 vUv; ${fragmentShader}`, uniforms, depthTest: false, depthWrite: false }));

export class Post {
  constructor(renderer, sunDir) {
    this.renderer = renderer;
    this.sunDir = sunDir;
    const half = { type: THREE.HalfFloatType, depthBuffer: false };
    this.scene = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(1, 1, THREE.UnsignedIntType) });
    this.bright = new THREE.WebGLRenderTarget(1, 1, half);
    this.rays = new THREE.WebGLRenderTarget(1, 1, half);
    this.beams = new THREE.WebGLRenderTarget(1, 1, half);
    this.a = new THREE.WebGLRenderTarget(1, 1, half);
    this.b = new THREE.WebGLRenderTarget(1, 1, half);
    const sun = { value: new THREE.Vector2() }, aspect = { value: 1 }, px = { value: new THREE.Vector2() };
    this.sun = sun; this.aspect = aspect; this.px = px; this.shine = { value: 0 }; this.rush = { value: 0 }; // rush: 0 to 1, how much the edges streak outward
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
    const depth = { value: this.scene.depthTexture }, air = this.air = { value: 0 };
    this.pBeams = pass(`uniform sampler2D uDepth; uniform highp sampler2DShadow uShade; uniform mat4 uToShade, uToWorld; uniform vec3 uEye, uSun;
      void main() {
        float z = texture2D(uDepth, vUv).r; vec4 q = uToWorld * vec4(vec3(vUv, z) * 2.0 - 1.0, 1.0); vec3 to = q.xyz / q.w - uEye;
        float far = length(to), len = min(far, 85.0); vec3 dir = to / far;
        float start = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))), lit = 0.0;
        for (int i = 0; i < 28; i++) {
          vec3 p = uEye + dir * len * (float(i) + start) / 28.0; vec3 s = (uToShade * vec4(p, 1.0)).xyz;
          bool known = all(greaterThan(s, vec3(0.0))) && all(lessThan(s, vec3(1.0)));
          lit += (known ? texture(uShade, vec3(s.xy, s.z - 0.0012)) : 0.8) * exp(-max(p.y - uEye.y - 4.0, 0.0) * 0.05); // thinner higher up
        }
        float to_ = max(dot(dir, uSun), 0.0), glow = 0.03 + 0.17 * pow(to_, 3.0) + 0.75 * pow(to_, 16.0);
        gl_FragColor = vec4(vec3(${SUN_COLOR.toArray().map((v) => (v ** 1.6).toFixed(3)).join(',')}) * 6.6 * glow * pow(lit / 28.0, 1.5) * len * ${(THICK * 0.62).toFixed(5)} * mix(1.0, 0.35, smoothstep(120.0, 500.0, far)), 1.0);
      }`, { uDepth: depth, uShade: { value: null }, uToShade: { value: new THREE.Matrix4() }, uToWorld: { value: new THREE.Matrix4() }, uEye: { value: new THREE.Vector3() }, uSun: { value: new THREE.Vector3() } });
    this.pBlur = pass(`uniform sampler2D uTex; uniform vec2 uStep;
      void main() {
        vec3 c = texture2D(uTex, vUv).rgb * 0.16;
        for (int i = 1; i < 6; i++) { float f = float(i); c += (texture2D(uTex, vUv + uStep * f).rgb + texture2D(uTex, vUv - uStep * f).rgb) * 0.147 * exp(-f * f * 0.1); }
        gl_FragColor = vec4(c, 1.0);
      }`, { uTex: { value: null }, uStep: { value: new THREE.Vector2() } });
    this.pFinal = pass(`uniform sampler2D uTex; uniform sampler2D uBloom; uniform sampler2D uRays; uniform float uShine; uniform sampler2D uDepth, uBeams; uniform float uAir, uRush; uniform vec2 uNearFar;
      vec3 film(vec3 x) { // filmic curve: soft highlights, a little contrast
        x = mat3(0.59719, 0.07600, 0.02840, 0.35458, 0.90834, 0.13383, 0.04823, 0.01566, 0.83777) * x;
        x = (x * (x + 0.0245786) - 0.000090537) / (x * (0.983729 * x + 0.4329510) + 0.238081);
        return clamp(mat3(1.60475, -0.10208, -0.00327, -0.53108, 1.10813, -0.07276, -0.07367, -0.00605, 1.07602) * x, 0.0, 1.0);
      }
      void main() {
        vec3 c = texture2D(uTex, vUv).rgb;
        if (uRush > 0.01) {
          vec2 out_ = vUv - 0.5; float k = uRush * smoothstep(0.2, 0.72, length(out_)) * 0.11, sum = 1.0, at = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
          for (int i = 0; i < 7; i++) { c += texture2D(uTex, vUv - out_ * k * (float(i) + at) / 7.0).rgb; sum += 1.0; }
          c /= sum;
        }
        if (uAir > 0.0) {
          float z = texture2D(uDepth, vUv).r, d = uNearFar.x * uNearFar.y / (uNearFar.y - z * (uNearFar.y - uNearFar.x));
          float gone = z >= 1.0 ? 0.0 : (1.0 - exp(-min(d, 110.0) * ${(THICK * 0.6).toFixed(4)})) * (1.0 - 0.85 * smoothstep(110.0, 320.0, d)); // the peaks have their own
          c = mix(c, c * (1.0 - gone) + vec3(0.30, 0.36, 0.52) * gone * 0.8 + texture2D(uBeams, vUv).rgb, uAir);
        }
        c += 0.16 * texture2D(uBloom, vUv).rgb + uShine * texture2D(uRays, vUv).rgb;
        c = film(c);
        c = max(mix(vec3(dot(c, vec3(0.2126, 0.7152, 0.0722))), c, 1.25), 0.0); // richer colour
        c = mix(c, c * c * (3.0 - 2.0 * c), 0.22);
        vec2 v = vUv - 0.5; c *= 1.0 - 0.32 * dot(v, v);
        c = mix(c * 12.92, 1.055 * pow(max(c, 0.0), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
        c += (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5) / 255.0; // no banding in the sky
        gl_FragColor = vec4(c, 1.0);
      }`, { uTex: { value: this.scene.texture }, uBloom: { value: this.b.texture }, uRays: { value: this.rays.texture }, uShine: this.shine, uRush: this.rush, uDepth: depth, uBeams: { value: this.beams.texture }, uAir: air, uNearFar: { value: new THREE.Vector2() } });
    this._v = new THREE.Vector3();
  }

  resize(w, h) {
    this.scene.setSize(w, h);
    const q = [Math.max(1, w >> 2), Math.max(1, h >> 2)];
    for (const t of [this.bright, this.rays, this.beams, this.a, this.b]) t.setSize(...q);
    this.px.value.set(1 / w, 1 / h);
    this.aspect.value = w / h;
    this.step = [1.5 / q[0], 1.5 / q[1]];
  }

  draw(quad, target) { this.renderer.setRenderTarget(target); quad.render(this.renderer); }

  /** `sun` is the light that casts the shadows, or nothing indoors; `air` is how thick the village's haze is, 0 to 1. */
  render(scene, camera, sun = null, air = 0) {
    const gl = this.renderer, tone = gl.toneMapping;
    gl.toneMapping = THREE.NoToneMapping;
    gl.setRenderTarget(this.scene);
    gl.render(scene, camera);
    this.draw(this.pBright, this.bright);
    const facing = camera.getWorldDirection(this._v).dot(this.sunDir);
    this._v.copy(this.sunDir).multiplyScalar(1000).add(camera.position).project(camera);
    this.sun.value.set(this._v.x * 0.5 + 0.5, this._v.y * 0.5 + 0.5);
    const beyond = Math.max(0, Math.abs(this._v.x) - 1, Math.abs(this._v.y) - 1);
    this.shine.value = sun && facing > 0.05 ? 0.2 * Math.max(0, 1 - beyond * 2.5) : 0;
    if (this.shine.value > 0) this.draw(this.pRays, this.rays);
    const { uTex, uStep } = this.pBlur.material.uniforms;
    if (this.shine.value > 0) { // smooths away the grain of the random start
      uTex.value = this.rays.texture; uStep.value.set(this.step[0] * 0.67, 0); this.draw(this.pBlur, this.a);
      uTex.value = this.a.texture; uStep.value.set(0, this.step[1] * 0.67); this.draw(this.pBlur, this.rays);
    }
    this.air.value = sun?.shadow.map ? air : 0;
    if (this.air.value > 0) {
      const u = this.pBeams.material.uniforms;
      u.uShade.value = sun.shadow.map.depthTexture; u.uToShade.value.copy(sun.shadow.matrix); u.uToWorld.value.copy(camera.matrixWorld).multiply(camera.projectionMatrixInverse);
      u.uEye.value.setFromMatrixPosition(camera.matrixWorld); u.uSun.value.copy(this.sunDir);
      this.pFinal.material.uniforms.uNearFar.value.set(camera.near, camera.far);
      this.draw(this.pBeams, this.beams);
      uTex.value = this.beams.texture; uStep.value.set(this.step[0] * 0.5, 0); this.draw(this.pBlur, this.a);
      uTex.value = this.a.texture; uStep.value.set(0, this.step[1] * 0.5); this.draw(this.pBlur, this.beams);
    }
    for (let i = 0; i < 2; i++) { // twice, the second time wider
      uTex.value = i ? this.b.texture : this.bright.texture; uStep.value.set(this.step[0] * (1 + 2 * i), 0); this.draw(this.pBlur, this.a);
      uTex.value = this.a.texture; uStep.value.set(0, this.step[1] * (1 + 2 * i)); this.draw(this.pBlur, this.b);
    }
    this.draw(this.pFinal, null);
    gl.toneMapping = tone;
  }
}
