import { FLASH_GLSL } from './Landing.js';
import { SPEED_GLSL } from './speed.js';
import * as THREE from 'three';
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js';
import { SUN_COLOR } from './Scenery.js';
import { AIR, AIR_GLSL } from './air.js';
import { Grade, LOOK_GLSL, RIM_GLSL } from './looks.js';

const THICK = 0.0045;                                   // how much of what you see the village's air swallows per metre

/**
 * The slope is drawn in full brightness range first. Then: what is brighter than white bleeds (bloom),
 * streaks away from the sun wherever nothing blocks it (light shafts), and the picture is graded for the screen.
 * Where things meet, the light of the sky or the room gets in less: that is worked out from how far off everything is (`shade`).
 * Among houses the shafts are real: along every line of sight the sun's shadow map says which bits of air it reaches.
 */
const VERT = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const pass = (fragmentShader, uniforms) => new FullScreenQuad(new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: `varying vec2 vUv; ${fragmentShader}`, uniforms, depthTest: false, depthWrite: false }));

/** What the glass does: `soft`, out of focus behind what it is set to, and `drops`, melted snow on it, clear of the middle where she is. */
const LENS_GLSL = `
      vec3 soft(vec2 uv, vec3 c) {
        float d = away(texture2D(uDepth, uv).r), wide = uFocus.y * smoothstep(1.6, 6.5, d / uFocus.x) * 0.0085; if (wide < 0.0004) return c;
        float turn = 6.2832 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))); vec3 sum = min(c, vec3(8.0)); float w = 1.0;
        for (int i = 0; i < 20; i++) {
          float k = sqrt((float(i) + 0.5) / 20.0), a = turn + float(i) * 2.39996; vec2 at = uv + vec2(cos(a) / uAspect, sin(a)) * wide * k;
          float q = smoothstep(1.3, 1.9, away(texture2D(uDepth, at).r) / uFocus.x); // nothing of what is sharp runs out into it
          sum += min(texture2D(uTex, at).rgb, vec3(8.0)) * q; w += q;
        }
        return sum / w;
      }
      vec3 drops(vec2 uv) { // xy: how far the picture is bent, z: the rim's shade
        vec2 mid = (uv - 0.5) * vec2(1.0, 1.15); float clear_ = smoothstep(0.2, 0.42, length(mid)); vec3 sum = vec3(0.0); if (clear_ <= 0.0) return sum;
        for (int n = 0; n < 2; n++) {
          float many = n == 0 ? 7.0 : 15.0; vec2 p = uv * vec2(uAspect, 1.0) * many + float(n) * 17.3, cell = floor(p);
          vec3 h = fract(sin(vec3(dot(cell, vec2(127.1, 311.7)), dot(cell, vec2(269.5, 183.3)), dot(cell, vec2(419.2, 371.9)))) * 43758.5453);
          float age = fract(uWet.y / 11.0 + h.z), round_ = floor(uWet.y / 11.0 + h.z); h = fract(h + round_ * vec3(0.37, 0.61, 0.23));
          float size = (0.12 + 0.2 * h.x) * step(fract(h.x * 7.31 + h.y * 3.17), uWet.x * (n == 0 ? 0.3 : 0.2)) * smoothstep(0.0, 0.03, age) * (1.0 - smoothstep(0.45, 1.0, age)); if (size < 0.01) continue;
          vec2 o = fract(p) - (0.35 + 0.3 * h.xy); float a = atan(o.y, o.x); o.y *= o.y > 0.0 ? 0.8 : 1.12; float r = length(o) / size * (1.0 + 0.13 * sin(2.0 * a + h.x * 40.0) + 0.09 * sin(3.0 * a + h.y * 40.0)); if (r > 1.0) continue;
          float edge = 1.0 - smoothstep(0.35, 1.0, r); sum += clear_ * edge * vec3(-o / many * 2.4 / vec2(uAspect, 1.0), 0.10 - 0.22 * o.y / size); // far too near to be sharp: soft at the rim, the sky in its lower half
        }
        return sum;
      }`;

export class Post {
  constructor(renderer, sunDir) {
    this.renderer = renderer;
    this.sunDir = sunDir; this.bright_ = 1; this.grade = new Grade(); this.rim = { value: new THREE.Color(0, 0, 0) }; this.rimAt = { value: new THREE.Vector4(0, 1, 0, 0.032) }; this.rimmed = 1; // see looks.js
    const half = { type: THREE.HalfFloatType, depthBuffer: false };
    this.scene = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(1, 1, THREE.UnsignedIntType) });
    this.bright = new THREE.WebGLRenderTarget(1, 1, half);
    this.rays = new THREE.WebGLRenderTarget(1, 1, half);
    this.beams = new THREE.WebGLRenderTarget(1, 1, half);
    const pair = { ...half, format: THREE.RGFormat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter };
    this.shade = new THREE.WebGLRenderTarget(1, 1, pair); this.shade2 = new THREE.WebGLRenderTarget(1, 1, pair); this.fine = true; // fine: whether there is time for it
    this.a = new THREE.WebGLRenderTarget(1, 1, half);
    this.b = new THREE.WebGLRenderTarget(1, 1, half);
    this.wide = [1, 2, 3, 4].map(() => new THREE.WebGLRenderTarget(1, 1, half)); this.halo = { value: 0 }; // the glow that reaches far: each half the size of the one before
    const sun = { value: new THREE.Vector2() }, aspect = { value: 1 }, px = { value: new THREE.Vector2() };
    this.sun = sun; this.aspect = aspect; this.px = px; this.shine = { value: 0 }; this.rush = { value: 0 }; this.flash = { value: new THREE.Vector4() }; this.rushAt = { value: 0 }; this.aim = { value: new THREE.Vector2(0.5, 0.5) }; this.focus = { value: new THREE.Vector2(5, 0) }; this.wet = { value: new THREE.Vector2() }; // focus: how far off, and how soft the rest is; wet: how much snow has melted on the glass, and the time // rush: 0 to 1, how much the edges streak outward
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
    this.pBeams = pass(`${AIR_GLSL} uniform sampler2D uDepth; uniform highp sampler2DShadow uShade; uniform mat4 uToShade, uToWorld; uniform vec3 uEye, uSun;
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
        gl_FragColor = vec4(vec3(${SUN_COLOR.toArray().map((v) => (v ** 1.6).toFixed(3)).join(',')}) * 6.6 * glow * pow(lit / 28.0, 1.5) * len * ${(THICK * 0.62).toFixed(5)} * mix(1.0, 0.35, smoothstep(120.0, 500.0, far)) * uAir[3].rgb, 1.0);
      }`, { uAir: AIR, uDepth: depth, uShade: { value: null }, uToShade: { value: new THREE.Matrix4() }, uToWorld: { value: new THREE.Matrix4() }, uEye: { value: new THREE.Vector3() }, uSun: { value: new THREE.Vector3() } });
    const lens = this.lens = { uLens: { value: new THREE.Vector4() }, uNearFar: { value: new THREE.Vector2() }, uSize: { value: new THREE.Vector2() } };
    const EYE = `uniform vec4 uLens; uniform vec2 uNearFar, uSize; float away(float z) { return uNearFar.x * uNearFar.y / (uNearFar.y - z * (uNearFar.y - uNearFar.x)); }`;
    this.pShade = pass(`uniform sampler2D uDepth; uniform float uReach; uniform vec2 uPx; ${EYE}
      vec3 place(vec2 uv) { float d = away(texture2D(uDepth, uv).r); return vec3((uv * 2.0 - 1.0 + uLens.zw) * d / uLens.xy, -d); }
      void main() {
        vec2 uv = (floor(vUv / uPx) + 0.5) * uPx; vec3 p = place(uv); float d = -p.z, dark = 0.0; // exactly on a pixel of the depth, not between two
        if (d < 130.0) {
          vec3 l = p - place(uv - vec2(uPx.x, 0.0)), r = place(uv + vec2(uPx.x, 0.0)) - p, b = p - place(uv - vec2(0.0, uPx.y)), t = place(uv + vec2(0.0, uPx.y)) - p;
          vec3 n = normalize(cross(abs(l.z) < abs(r.z) ? l : r, abs(b.z) < abs(t.z) ? b : t));
          float reach = uReach * (1.0 + 0.02 * d), wide = reach * uLens.y * 0.5 / d, turn = 6.2832 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
          wide = min(wide, 0.16); float r2 = reach * reach;
          for (int i = 0; i < 12; i++) {
            float k = (float(i) + 0.5) / 12.0, a = turn + float(i) * 2.39996; vec2 off = vec2(cos(a) * uLens.x / uLens.y, sin(a)) * wide * k;
            vec3 v = place(uv + off) - p; float vv = dot(v, v), near = max(0.0, 1.0 - vv / r2);
            dark += near * max(0.0, dot(v, n) - 0.002 * d - 0.01 * reach) / sqrt(vv + 1e-5);
          }
          dark = min(0.72, dark / 12.0 * 4.6) * (1.0 - smoothstep(60.0, 130.0, d));
        }
        gl_FragColor = vec4(1.0 - dark, min(d, 6e4), 0.0, 1.0);
      }`, { uDepth: depth, uReach: { value: 0.5 }, uPx: px, ...lens });
    this.pSmooth = pass(`uniform sampler2D uTex; uniform vec2 uStep;
      void main() {
        vec2 m = texture2D(uTex, vUv).rg; float sum = m.r, w = 1.0;
        for (int i = -3; i <= 3; i++) if (i != 0) { vec2 s = texture2D(uTex, vUv + uStep * float(i)).rg; float k = exp(-float(i * i) * 0.12) * max(0.0, 1.0 - abs(s.g - m.g) / (0.03 * m.g + 0.02)); sum += s.r * k; w += k; }
        gl_FragColor = vec4(sum / w, m.g, 0.0, 1.0);
      }`, { uTex: { value: null }, uStep: { value: new THREE.Vector2() } });
    this.pBlur = pass(`uniform sampler2D uTex; uniform vec2 uStep;
      void main() {
        vec3 c = texture2D(uTex, vUv).rgb * 0.16;
        for (int i = 1; i < 6; i++) { float f = float(i); c += (texture2D(uTex, vUv + uStep * f).rgb + texture2D(uTex, vUv - uStep * f).rgb) * 0.147 * exp(-f * f * 0.1); }
        gl_FragColor = vec4(c, 1.0);
      }`, { uTex: { value: null }, uStep: { value: new THREE.Vector2() } });
    const TENT = 'uniform sampler2D uTex; uniform vec2 uStep; vec3 four(float r) { return 0.25 * (texture2D(uTex, vUv + uStep * vec2(-r, -r)).rgb + texture2D(uTex, vUv + uStep * vec2(r, -r)).rgb + texture2D(uTex, vUv + uStep * vec2(-r, r)).rgb + texture2D(uTex, vUv + uStep * vec2(r, r)).rgb); }';
    this.pDown = pass(`${TENT} void main() { gl_FragColor = vec4(0.5 * four(0.5) + 0.5 * four(1.5), 1.0); }`, { uTex: { value: null }, uStep: { value: new THREE.Vector2() } });
    this.pUp = pass(`${TENT} void main() { gl_FragColor = vec4(0.6 * four(0.5) + 0.4 * four(1.0), 0.62); }`, { uTex: { value: null }, uStep: { value: new THREE.Vector2() } }); Object.assign(this.pUp.material, { transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.SrcAlphaFactor });
    this.pFinal = pass(`${AIR_GLSL} uniform sampler2D uTex, uWide; uniform float uHalo; uniform vec2 uPx, uSun; uniform sampler2D uBloom; uniform sampler2D uRays; uniform float uShine; uniform sampler2D uDepth, uBeams; uniform float uAiry, uRush, uDark, uLamplit, uAspect; uniform vec2 uFocus, uWet; uniform sampler2D uShadow; ${EYE}
      ${LENS_GLSL}
      ${SPEED_GLSL}
      ${FLASH_GLSL}
      ${LOOK_GLSL}
      ${RIM_GLSL}
      float shaded(float d, vec2 uv) { // from the half-size picture, only from what is as far away
        vec2 at = uv * uSize - 0.5, f = fract(at), i = floor(at); float sum = 0.0, w = 0.0;
        for (int y = 0; y < 2; y++) for (int x = 0; x < 2; x++) { vec2 o = vec2(x, y), s = texture2D(uShadow, (i + o + 0.5) / uSize).rg, k = mix(1.0 - f, f, o); float q = (k.x * k.y + 0.02) / (0.02 + abs(s.g - d) / d); sum += s.r * q; w += q; }
        return sum / w;
      }
      vec3 film(vec3 x) { // filmic curve: soft highlights, a little contrast
        x = mat3(0.59719, 0.07600, 0.02840, 0.35458, 0.90834, 0.13383, 0.04823, 0.01566, 0.83777) * x;
        x = (x * (x + 0.0245786) - 0.000090537) / (x * (0.983729 * x + 0.4329510) + 0.238081);
        return clamp(mat3(1.60475, -0.10208, -0.00327, -0.53108, 1.10813, -0.07276, -0.07367, -0.00605, 1.07602) * x, 0.0, 1.0);
      }
      vec3 flare(vec2 uv) { // the sun in the lens: a string of faint discs through the middle of the picture, and a long thin streak
        vec3 at = texture2D(uRays, clamp(uSun, 0.0, 1.0)).rgb; float much = max(at.r, max(at.g, at.b)); if (much < 0.02) return vec3(0.0);
        vec2 k = vec2(uAspect, 1.0), mid = (0.5 - uSun) * k, p = (uv - uSun) * k; vec3 sum = vec3(0.0);
        for (int i = 0; i < 5; i++) {
          float f = float(i), far = i == 0 ? 0.55 : i == 1 ? 1.25 : i == 2 ? 1.62 : i == 3 ? 2.05 : 2.5, r = i == 0 ? 0.030 : i == 1 ? 0.052 : i == 2 ? 0.022 : i == 3 ? 0.105 : 0.060, d = length(p - mid * far) / r;
          vec3 dye = i == 0 ? vec3(1.0, 0.62, 0.30) : i == 1 ? vec3(0.35, 0.85, 0.60) : i == 2 ? vec3(0.95, 0.80, 0.45) : i == 3 ? vec3(0.35, 0.50, 1.0) : vec3(1.0, 0.45, 0.35);
          sum += dye * (smoothstep(1.0, 0.82, d) * (0.35 + 0.65 * d * d)) * (i == 3 ? 0.030 : 0.050);
        }
        sum += vec3(1.0, 0.86, 0.66) * 0.10 * exp(-abs(p.y) * 150.0) * exp(-abs(p.x) * 3.2);
        return sum * min(much, 2.0) * mix(at / much, vec3(1.0), 0.4);
      }
      void main() {
        vec3 drop = uWet.x > 0.01 ? drops(vUv) : vec3(0.0); vec2 uv = clamp(vUv + drop.xy, 0.001, 0.999);
        vec4 seen = texture2D(uTex, uv); vec3 c = seen.rgb;
        if (uFocus.y > 0.01) c = soft(uv, c);
        if (uRush > 0.01) {
          vec2 out_ = uv - uAim; float k = uRush * smoothstep(0.24, 0.72, length(out_)) * 0.13, sum = 1.0, at = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
          for (int i = 0; i < 7; i++) { c += texture2D(uTex, uv - out_ * k * (float(i) + at) / 7.0).rgb; sum += 1.0; }
          c /= sum;
        }
        float own = 1.0 - smoothstep(0.0, 0.3, abs(seen.a - 0.22)); // somebody, not something: see wardrobe/painted.js
        if (uDark > 0.0) { // people are drawn, and take little of it; what shines or stands in the sun takes less
          float s = shaded(away(texture2D(uDepth, uv).r), uv); s = mix(1.0, s, uDark * clamp(seen.a, 0.0, 1.0) * (1.0 - 0.5 * smoothstep(1.1, 3.0, max(c.r, max(c.g, c.b)))));
          c *= mix(pow(vec3(s), vec3(1.2, 1.0, 0.72)), pow(vec3(s), vec3(0.92, 1.0, 1.08)), uLamplit); // blue in the shade outdoors, warm by lamplight
        }
        if (own > 0.01 && uRim.r + uRim.g + uRim.b > 0.0) c = rimmed(c, uv, own);
        if (uAiry > 0.0) {
          float z = texture2D(uDepth, uv).r, d = away(z);
          float gone = z >= 1.0 ? 0.0 : (1.0 - exp(-min(d, 110.0) * ${(THICK * 0.6).toFixed(4)})) * (1.0 - 0.85 * smoothstep(110.0, 320.0, d)); // the peaks have their own
          c = mix(c, c * (1.0 - gone) + uAir[0].rgb * vec3(1.0, 0.973, 0.963) * gone * 0.8 + texture2D(uBeams, vUv).rgb, uAiry);
        }
        if (uHalo > 0.0 && uFocus.y < 0.01 && own < 0.01) { // crisp: what is a little lighter or darker than what lies round it, a little more so
          vec3 l3 = vec3(0.3, 0.6, 0.1); float l = dot(seen.rgb, l3) + 0.01, round_ = 0.25 * dot(texture2D(uTex, uv + vec2(uPx.x, 0.0)).rgb + texture2D(uTex, uv - vec2(uPx.x, 0.0)).rgb + texture2D(uTex, uv + vec2(0.0, uPx.y)).rgb + texture2D(uTex, uv - vec2(0.0, uPx.y)).rgb, l3) + 0.01;
          c *= clamp(sqrt(l / round_), 0.86, 1.14);
        }
        c *= 1.0 + drop.z;
        c += 0.16 * texture2D(uBloom, vUv).rgb + uShine * texture2D(uRays, vUv).rgb; if (uHalo > 0.0) { c += uHalo * texture2D(uWide, vUv).rgb; if (uShine > 0.0) c += flare(vUv) * uShine * 5.0; }
        if (uLamplit > 0.5) c = film(c * 1.9167); // Lily's rooms, as they are lit: no grading
        else { c = film(c);
        c = graded(c, own);
        vec2 v = vUv - 0.5; c *= 1.0 - 0.32 * dot(v, v); }
        c = mix(c * 12.92, 1.055 * pow(max(c, 0.0), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
        if (uFlash.w > 0.0) c = flashed(vUv, c);
        if (uRush > 0.02) c = speedLines(vUv, c, uRush);
        c += (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5) / 255.0; // no banding in the sky
        gl_FragColor = vec4(c, 1.0);
      }`, { uTex: { value: this.scene.texture }, uBloom: { value: this.b.texture }, uWide: { value: this.wide[0].texture }, uHalo: this.halo, uPx: px, uSun: sun, uRays: { value: this.rays.texture }, uShine: this.shine, uRush: this.rush, uFlash: this.flash, uRushAt: this.rushAt, uAim: this.aim, uFocus: this.focus, uWet: this.wet, uAspect: aspect, uDepth: depth, uBeams: { value: this.beams.texture }, uAiry: air, uShadow: { value: this.shade.texture }, uAir: AIR, uDark: { value: 0 }, uLamplit: { value: 0 }, uGradeShade: { value: this.grade.shade }, uGradeLight: { value: this.grade.light }, uRim: this.rim, uRimAt: this.rimAt, ...lens });
    this._v = new THREE.Vector3();
  }

  /** For a phone: softer edges cost less, and the glow is smoothed once. */
  setLite(on) { this.lite = on; this.scene.samples = on ? 2 : 4; this.scene.dispose(); }
  /** What shines and what does not: see Weather.js. */
  weather(s) { this.bright_ = s.shine; }

  resize(w, h) {
    this.scene.setSize(w, h);
    const q = [Math.max(1, w >> 2), Math.max(1, h >> 2)];
    for (const t of [this.bright, this.rays, this.beams, this.a, this.b]) t.setSize(...q);
    const h2 = [Math.max(1, w >> 1), Math.max(1, h >> 1)]; this.shade.setSize(...h2); this.shade2.setSize(...h2); this.lens.uSize.value.set(...h2);
    this.wide.forEach((t, i) => t.setSize(Math.max(1, w >> (3 + i)), Math.max(1, h >> (3 + i))));
    this.px.value.set(1 / w, 1 / h);
    this.aspect.value = w / h;
    this.step = [1.5 / q[0], 1.5 / q[1]];
  }

  draw(quad, target) { this.renderer.setRenderTarget(target); quad.render(this.renderer); }

  /** Makes a scene's materials ready for being drawn here, so that the first look at it does not stutter. */
  warm(scene, camera) { const gl = this.renderer, was = gl.getRenderTarget(); gl.setRenderTarget(this.scene); gl.compileAsync(scene, camera).catch(() => {}); gl.setRenderTarget(was); }

  /** The far-reaching glow: smaller and smaller pictures of what is bright, and all of them back into one. */
  glow() {
    const gl = this.renderer, clear = gl.autoClear, go = (quad, from, to) => { const u = quad.material.uniforms; u.uTex.value = from.texture; u.uStep.value.set(1 / from.width, 1 / from.height); this.draw(quad, to); };
    [this.bright, ...this.wide].forEach((t, i, all) => { if (i) go(this.pDown, all[i - 1], t); });
    gl.autoClear = false; for (let i = this.wide.length - 1; i > 0; i--) go(this.pUp, this.wide[i], this.wide[i - 1]); gl.autoClear = clear;
  }

  /** The dark where things meet: `reach` is how far, in metres, one thing keeps the light off another. */
  contact(camera, reach) {
    const P = camera.projectionMatrix.elements, s = this.lens.uSize.value, u = this.pSmooth.material.uniforms;
    this.lens.uLens.value.set(P[0], P[5], P[8], P[9]); this.lens.uNearFar.value.set(camera.near, camera.far); this.pShade.material.uniforms.uReach.value = reach;
    this.draw(this.pShade, this.shade);
    u.uTex.value = this.shade.texture; u.uStep.value.set(1 / s.x, 0); this.draw(this.pSmooth, this.shade2);
    u.uTex.value = this.shade2.texture; u.uStep.value.set(0, 1 / s.y); this.draw(this.pSmooth, this.shade);
  }

  /** The light round people: of the sun or the moon, strongest when it stands behind them, and none indoors or in a storm. */
  rimLight(camera, sun) {
    const { rim, rimAt } = this; if (!sun || !this.rimmed) { rim.value.setRGB(0, 0, 0); return; }
    const v = this._v.copy(this.sunDir).transformDirection(camera.matrixWorldInverse), behind = 0.5 - 0.5 * v.z, side = Math.hypot(v.x, v.y) || 1; // v.z -1: she stands right between you and it
    v.y += 0.35 * side; const l = Math.hypot(v.x, v.y) || 1; rimAt.value.set(v.x / l, v.y / l, behind ** 4, 0.032);
    const c = sun.color, top = Math.max(c.r, c.g, c.b, 1e-3), k = this.rimmed * (0.15 + 1.6 * behind * behind) * Math.min(1, 0.25 + top) * 1.7 / top;
    rim.value.setRGB(c.r * k, c.g * k, c.b * k);
  }

  /** `sun` is the light that casts the shadows, or nothing indoors; `air` is how thick the village's haze is, 0 to 1. `lamplit`: one of Lily's rooms, where `paint` draws more than one scene. */
  render(scene, camera, sun = null, air = 0, { reach = 0.75, dark = 1, lamplit = false, paint = null } = {}) {
    const gl = this.renderer, tone = gl.toneMapping;
    gl.toneMapping = THREE.NoToneMapping;
    gl.setRenderTarget(this.scene);
    if (paint) paint(); else gl.render(scene, camera);
    const f = this.pFinal.material.uniforms; f.uLamplit.value = +lamplit; f.uDark.value = this.fine ? dark : 0;
    this.lens.uNearFar.value.set(camera.near, camera.far); { const P = camera.projectionMatrix.elements; this.lens.uLens.value.set(P[0], P[5], P[8], P[9]); } this.rimLight(camera, sun); if (this.fine) this.contact(camera, reach);
    this.draw(this.pBright, this.bright);
    const facing = camera.getWorldDirection(this._v).dot(this.sunDir);
    this._v.copy(this.sunDir).multiplyScalar(1000).add(camera.position).project(camera);
    this.sun.value.set(this._v.x * 0.5 + 0.5, this._v.y * 0.5 + 0.5);
    const beyond = Math.max(0, Math.abs(this._v.x) - 1, Math.abs(this._v.y) - 1);
    this.shine.value = sun && facing > 0.05 ? 0.2 * this.bright_ * Math.max(0, 1 - beyond * 2.5) : 0;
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
      this.draw(this.pBeams, this.beams);
      uTex.value = this.beams.texture; uStep.value.set(this.step[0] * 0.5, 0); this.draw(this.pBlur, this.a);
      uTex.value = this.a.texture; uStep.value.set(0, this.step[1] * 0.5); this.draw(this.pBlur, this.beams);
    }
    for (let i = 0; i < (this.lite ? 1 : 2); i++) { // twice, the second time wider
      uTex.value = i ? this.b.texture : this.bright.texture; uStep.value.set(this.step[0] * (1 + 2 * i), 0); this.draw(this.pBlur, this.a);
      uTex.value = this.a.texture; uStep.value.set(0, this.step[1] * (1 + 2 * i)); this.draw(this.pBlur, this.b);
    }
    this.halo.value = this.fine && !this.lite ? 0.12 : 0; if (this.halo.value) this.glow();
    this.draw(this.pFinal, null);
    gl.toneMapping = tone;
  }
}
