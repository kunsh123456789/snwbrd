import { LITE } from './Lite.js';
import * as THREE from 'three';
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js';
import { SUN, SUN_COLOR, HAZE_GLSL } from './Scenery.js';
import { AIR } from './air.js';
import { HILLSIDE_GLSL } from '../resort/runs.js';

/** How high it lies: about as far down as the middle of a run. */
export const SEA = -112;
const { smoothstep } = THREE.MathUtils;
/** How deep in it somebody at height `y` is: 0 clear, 1 in the thick of it. A couple of seconds, for her. */
export const within = (y) => (1 - smoothstep(y, SEA - 7, SEA + 5)) * smoothstep(y, SEA - 29, SEA - 13);
/** How much of its top can be seen from height `y`: all from above, nothing once she has come out underneath. */
export const above = (y) => smoothstep(y, SEA - 11, SEA - 4);

/** How much of its underside is over her: torn, with the sky and the peaks in the gaps. */
export const under = (y) => 1 - smoothstep(y, SEA - 34, SEA - 13);

const V3 = (a) => `vec3(${a.map((v) => v.toFixed(5)).join(',')})`;
const QUAD = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
/** Round heads, small ones on the shoulders of big ones; it repeats, so that one small picture does for the whole valley. */
const PUFFS = `varying vec2 vUv;
  vec2 h2(vec2 p) { vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
  float heads(vec2 p, float n) { vec2 i = floor(p * n), f = fract(p * n); float d = 9.0, e = 9.0; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(x, y), c = g + 0.15 + 0.7 * h2(mod(i + g, n) + n * 3.1) - f; float k = dot(c, c); e = min(max(k, d), e); d = min(d, k); } return exp(-2.6 * d) + 0.35 * exp(-3.4 * e); }
  void main() { vec2 p = vUv; float a = heads(p, 5.0), b = heads(p + 0.05 * a, 11.0), c = heads(p, 23.0), d = heads(p, 47.0), e = heads(p, 97.0); gl_FragColor = vec4((a + 0.52 * b + 0.27 * c + 0.13 * d + 0.06 * e) / 2.2, 0.0, 0.0, 1.0); }`;

/**
 * A sea of cloud filling the valley, with only the peaks out of it. She sets off above it, drops in and comes out underneath.
 * Its top is a landscape of its own: for every pixel of a small picture a ray runs down onto it, and it is lit by the sun or the moon.
 * That picture is then hung in the scene as far off as the cloud is, so that whatever is nearer stands before it, flying snow as well.
 * What it is like inside is the air's business: see `cloud` in Weather.js.
 */
export class CloudSea {
  constructor(scene, renderer, height, readHeight, turn) {
    this.renderer = renderer; this.time = 0;
    const puffs = new THREE.WebGLRenderTarget(512, 512, { type: THREE.HalfFloatType, format: THREE.RedFormat, depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, anisotropy: 4 });
    const paint = new FullScreenQuad(new THREE.ShaderMaterial({ vertexShader: QUAD, fragmentShader: PUFFS })), was = renderer.getRenderTarget(); renderer.setRenderTarget(puffs); paint.render(renderer); renderer.setRenderTarget(was); paint.material.dispose(); paint.dispose();

    this.target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: false, count: 2 }); // colour and how thick; how far off
    const u = this.uniforms = { uAir: AIR, uPuffs: { value: puffs.texture }, uHeight: { value: height }, uTurn: turn, uToWorld: { value: new THREE.Matrix4() }, uEye: { value: new THREE.Vector3() }, uDrift: { value: 0 }, uShow: { value: 0 }, uUnder: { value: 0 }, uSteps: { value: 56 }, uFlash: { value: 0 } };
    this.march = new FullScreenQuad(new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: u, depthTest: false, depthWrite: false, vertexShader: QUAD, fragmentShader: `
      layout(location = 0) out vec4 seen_; layout(location = 1) out vec4 far_; varying vec2 vUv;
      const float SEA = ${SEA.toFixed(1)}; const vec3 SUN = ${V3(SUN.toArray())}; ${HAZE_GLSL}${readHeight}${HILLSIDE_GLSL}
      uniform sampler2D uPuffs; uniform mat4 uToWorld; uniform vec3 uEye; uniform float uDrift, uShow, uUnder; uniform int uSteps;
      float puff(vec2 p, float lod) { return textureLod(uPuffs, p, lod).r - 0.42; }
      float rolls(vec2 p, float far) { // its top, over SEA; flat where she goes through it
        float wild = mix(0.05, 1.0, smoothstep(60.0, 430.0, length(vec2(p.x, max(p.y - 470.0, 0.0))))), l = log2(max(far, 1.0) * 0.0011 * 0.75);
        return wild * (120.0 * puff(p / 6400.0 + uDrift * vec2(0.4, 0.1), l - 3.4) + 125.0 * puff(p.yx / 2700.0 + uDrift, max(l - 1.9, 0.0)) + 40.0 * puff(p / 900.0 - uDrift * vec2(1.6, -0.9), max(l, 0.0))) + 7.0 * puff(p.yx / 210.0 + uDrift * vec2(3.0, 1.0), max(l + 1.6, 0.0));
      }
      float curls(vec2 p, float far, float flat_) { // finer than the shape of it: only in how the light falls
        float l = log2(max(far, 1.0) * 0.0011 * 0.75) + 0.4 + flat_, wild = mix(0.25, 1.0, smoothstep(60.0, 430.0, length(vec2(p.x, max(p.y - 470.0, 0.0)))));
        return wild * (34.0 * puff(p.yx / 460.0 + uDrift * 1.3, max(l + 0.6, 0.0)) + 12.0 * puff(p / 150.0 - uDrift * vec2(2.0, 1.0), max(l + 2.2, 0.0)) + 3.4 * puff(p.yx / 47.0 + uDrift * 5.0, max(l + 3.9, 0.0)));
      }
      float land(vec2 p) { return abs(p.x) < 60.0 && p.y > -112.0 ? hillside(p.y) + 1.4 : heightAt(turned(p, -turnBy(p))); }
      void below(vec3 dir) { // seen from underneath: one flat look at it, no need to walk
        if (dir.y < 0.012) return; float t = (SEA + 34.0 - uEye.y) / dir.y; if (t > 9000.0) return;
        vec2 p = uEye.xz + dir.xz * t; float l = max(log2(max(t, 1.0) * 0.0011 / max(dir.y, 0.05) * 0.2), 0.0), to = max(dot(dir, SUN), 0.0);
        float big = puff(p / 2300.0 + uDrift, l), mid = puff(p.yx / 640.0 - uDrift * 1.7, l + 0.5), fine = puff(p / 190.0 + uDrift * 4.0, l + 1.5), body = 1.5 * big + 0.62 * mid + 0.24 * fine;
        float open_ = 0.60 + 0.75 * pow(to, 7.0), k = smoothstep(open_ - 0.12, open_ + 0.42, body + 0.10); // open round the sun
        vec3 sun = ${V3(SUN_COLOR.toArray())} * uAir[3].rgb, c = vec3(0.54, 0.58, 0.76) * uAir[4].rgb * (1.05 - 0.45 * k);
        c += sun * (0.10 + 0.55 * pow(to, 3.0) + 1.6 * pow(to, 12.0)) * mix(1.0, 0.30, k) + uAir[1].rgb * 0.12; // thin at the edges, and there the light comes through
        c += sun * vec3(0.95, 0.62, 0.55) * 0.42 * smoothstep(0.34, 0.03, dir.y) * (1.0 - 0.55 * k) * (0.35 + 0.65 * smoothstep(-0.1, 0.5, fine + mid)); // the low sun gets in under them, and colours them from below
        c = mix(c, hazeColor(dir), 1.0 - exp(-t * uAir[0].a / 5200.0));
        float clear_ = SEA + 34.0 - heightAt(turned(p, -turnBy(p))); k *= smoothstep(20.0, 300.0, clear_); // no edge where it meets a peak
        seen_ = vec4(c, k * 0.80 * uUnder * smoothstep(0.012, 0.075, dir.y)); far_ = vec4(t);
      }
      void main() {
        vec4 q = uToWorld * vec4(vUv * 2.0 - 1.0, 1.0, 1.0); vec3 dir = normalize(q.xyz / q.w - uEye); seen_ = vec4(0.0); far_ = vec4(13000.0); if (uUnder > 0.0) { below(dir); return; }
        const float HIGH = 115.0; float t = uEye.y > SEA + HIGH ? (uEye.y - SEA - HIGH) / max(-dir.y, 1e-5) : 0.0;
        if (dir.y > 0.02 && uEye.y > SEA + HIGH || t > 9000.0) return;
        float was = t, over = 0.0, close_ = 1e3; bool hit = false; t += 12.0; was = t;
        for (int i = 0; i < uSteps; i++) {
          vec3 p = uEye + dir * t; over = p.y - SEA - rolls(p.xz, t);
          if (over < 0.0) { hit = true; break; }
          close_ = min(close_, over / t); if (t > 9000.0 || dir.y > 0.0 && p.y > SEA + HIGH) break;
          was = t; t += max(over * mix(0.75, 1.6, smoothstep(300.0, 3000.0, t)), 2.0 + t * 0.055);
        }
        if (!hit) { if (dir.y > -0.002) return; t = min((uEye.y - SEA) / -dir.y, 9000.0); } // skimmed along it: near enough
        else for (int i = 0; i < 5; i++) { float m = 0.5 * (was + t); vec3 p = uEye + dir * m; if (p.y - SEA - rolls(p.xz, m) < 0.0) t = m; else was = m; }
        vec3 p = uEye + dir * t; float e = 3.0 + t * 0.006, top = rolls(p.xz, t);
        vec3 n = normalize(vec3(rolls(p.xz - vec2(e, 0.0), t) - rolls(p.xz + vec2(e, 0.0), t), 2.0 * e, rolls(p.xz - vec2(0.0, e), t) - rolls(p.xz + vec2(0.0, e), t)));
        float deep = 0.0; if (uSteps > 50) { // folds and knuckles, down to a few metres
          float flat_ = 0.5 * log2(1.0 / clamp(-dir.y, 0.04, 1.0)), f = (1.6 + t * 0.0035) * exp2(0.5 * flat_), here = curls(p.xz, t, flat_); vec2 g = vec2(curls(p.xz + vec2(f, 0.0), t, flat_), curls(p.xz + vec2(0.0, f), t, flat_)) - here;
          n = normalize(n - vec3(g.x, 0.0, g.y) / f * n.y * 0.85); deep = clamp(0.5 + here / 26.0, 0.0, 1.0);
        } else deep = 0.6;
        vec3 L = normalize(vec3(SUN.x, 0.24, SUN.z)); float lit = 1.0, s = 14.0; // light from a little higher than the disc, or the troughs would be black
        for (int i = 0; i < 7; i++) { vec3 o = p + L * s; lit = min(lit, 0.55 + 7.0 * (o.y - SEA - rolls(o.xz, t + s)) / s); s *= 1.75; }
        lit = clamp(lit, 0.0, 1.0); lit *= lit * (3.0 - 2.0 * lit);
        float to = max(dot(dir, SUN), 0.0), high = smoothstep(-45.0, 45.0, top), face = clamp(0.5 + 0.5 * dot(n, L), 0.0, 1.0), rim = pow(1.0 - max(dot(n, -dir), 0.0), 2.0);
        vec3 sun = ${V3(SUN_COLOR.toArray())} * uAir[3].rgb, sky = vec3(0.30, 0.37, 0.58) * uAir[4].rgb;
        vec3 c = sky * mix(0.30, 0.84, high) * (0.75 + 0.25 * n.y) * (uSteps > 50 ? 0.80 : 1.0) + sun * lit * (0.04 + (uSteps > 50 ? 1.95 : 1.5) * pow(face, 3.5)) * mix(0.5, 1.0, high)
          + sun * (0.75 * pow(to, 4.0) + 1.9 * pow(to, 14.0)) * (0.10 + 0.90 * lit) * (0.30 + 0.70 * rim) // light comes through its edges when the sun is behind them
          + uAir[1].rgb * uAir[1].a * 0.10; c *= mix(0.72, 1.16, deep); // dim in the folds
        float haze = 1.0 - exp(-pow(t * uAir[0].a / 5200.0, 1.25)); c = mix(c, hazeColor(dir) * 1.06, haze);
        c = mix(hazeColor(dir) * 1.1, c, smoothstep(12.0, 150.0, t));
        float thick = 0.0, d = 5.0 + 0.01 * t, on = t; // how much of it there is along this line before the ground: thin where it laps at the slopes
        for (int i = 0; i < 9; i++) { on += d; vec3 o = uEye + dir * on; if (o.y < land(o.xz)) { thick += 0.3 * d; break; } thick += d * smoothstep(-2.0, 5.0, SEA + rolls(o.xz, on) - o.y + 1.5); d *= 1.6; }
        float a = 1.0 - exp(-thick * 0.032);
        seen_ = vec4(c, a * uShow * (1.0 - smoothstep(6500.0, 9000.0, t))); far_ = vec4(t + 60.0 * (1.0 - smoothstep(40.0, 220.0, t))); // what is close by goes into it bit by bit, by the haze
      }` }));

    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false,
      uniforms: { uSeen: { value: this.target.textures[0] }, uFar: { value: this.target.textures[1] }, uToView: { value: new THREE.Matrix4() }, uBack: { value: new THREE.Matrix4() } },
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.5, 1.0); }',
      fragmentShader: `varying vec2 vUv; uniform sampler2D uSeen, uFar; uniform mat4 uToView, uBack;
        void main() {
          vec2 px = 0.75 / vec2(textureSize(uSeen, 0)); vec4 c = vec4(0.0); // through its neighbours, so that its grain does not show
          for (int i = 0; i < 4; i++) { vec4 s = texture2D(uSeen, vUv + px * vec2(i < 2 ? -1.0 : 1.0, i % 2 == 0 ? -1.0 : 1.0)); c += vec4(s.rgb * s.a, s.a); }
          if (c.a < 0.016) discard; c = vec4(c.rgb / c.a, c.a * 0.25);
          vec4 v = uBack * vec4(vUv * 2.0 - 1.0, 1.0, 1.0), at = uToView * vec4(normalize(v.xyz / v.w) * texture2D(uFar, vUv).r, 1.0);
          gl_FragDepth = clamp(at.z / at.w * 0.5 + 0.5, 0.0, 0.9999999); gl_FragColor = c;
        }` }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = -8; this.mesh.visible = false; scene.add(this.mesh);
  }

  resize(w, h) { this.size = [w, h]; }
  /** Before every picture. `much`: how much of it there is in this weather, 0 to 1. `fine`: whether there is time for it to be sharp. */
  update(dt, camera, much, fine) {
    this.time += dt; const show = much * above(camera.position.y), low = much * under(camera.position.y); this.mesh.visible = show + low > 0.003; if (!this.mesh.visible) return;
    const [w, h] = this.size, d = LITE.value ? 4 : fine ? 2 : 3, W = Math.max(1, Math.round(w / d)), H = Math.max(1, Math.round(h / d)); this.target.setSize(W, H);
    camera.updateMatrixWorld(); const u = this.uniforms, m = this.mesh.material.uniforms;
    u.uToWorld.value.copy(camera.matrixWorld).multiply(camera.projectionMatrixInverse); u.uEye.value.setFromMatrixPosition(camera.matrixWorld); u.uDrift.value = this.time * 0.0009; u.uShow.value = show; u.uUnder.value = low; u.uSteps.value = LITE.value ? 30 : fine ? 56 : 46;
    m.uToView.value.copy(camera.projectionMatrix); m.uBack.value.copy(camera.projectionMatrixInverse);
    const gl = this.renderer, was = gl.getRenderTarget(); gl.setRenderTarget(this.target); this.march.render(gl); gl.setRenderTarget(was);
  }
}
