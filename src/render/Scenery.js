import { LITE, gridIndex, thinned } from './Lite.js';
import * as THREE from 'three';
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { SLOPE } from '../config.js';
import { TERRACE, HILLSIDE_GLSL } from '../resort/runs.js';
import { ground as wildGround } from '../wild/land.js';
import { lumpTexture, LUMP_GLSL } from '../sim/lumps.js';
import { AIR, hazeGlsl } from './air.js';
import { PAINTED } from './Weather.js';
import { isTouch } from '../touch/device.js';

/**
 * Everything beyond the piste: a sunset sky, a range of jagged peaks round a misty valley, the
 * shoulders of our own hill, and snowy rocks along its edges.
 *
 * The sun never moves, so the costly part happens once, on the graphics card, at start-up: the
 * peaks are carved into a height map, then a ray is traced from every point of it toward the sun
 * to find what lies in shadow. After that they cost one texture read. What does change is the light itself (Weather.js).
 */
export const SUN = new THREE.Vector3(0.43, 0.235, 0.87).normalize(); // ahead and to the left, low
// What lights the hill comes in lower and more from the side than the disc in the sky, so every lump catches it.
export const SUN_ON_SNOW = new THREE.Vector3(0.58, 0.13, 0.80).normalize();
export const SUN_COLOR = new THREE.Color(1.0, 0.74, 0.47);
const SIZE = 10000, MAP = 2048;                    // m across, texels
const CENTER = [0, 400];                           // world x, z of its middle

const COMMON = `
  const vec3 SUN = vec3(${SUN.toArray().map((v) => v.toFixed(5)).join(',')});
  // The range is lit from further round to the side than the sun you see, so its faces are modelled instead of all in shade.
  const vec3 SIDE = vec3(0.86, 0.34, 0.38);
  const float SIZE = ${SIZE.toFixed(1)}; const vec2 CENTER = vec2(${CENTER.map((v) => v.toFixed(1)).join(',')});
  float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  vec3 noised(vec2 p) { // value and slope
    vec2 i = floor(p), f = fract(p), u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0), du = 30.0 * f * f * (f * (f - 2.0) + 1.0);
    float a = hash(i), b = hash(i + vec2(1, 0)), c = hash(i + vec2(0, 1)), d = hash(i + vec2(1, 1));
    return vec3(a + (b - a) * u.x + (c - a) * u.y + (a - b - c + d) * u.x * u.y, du * (vec2(b - a, c - a) + (a - b - c + d) * u.yx));
  }
  float fbm(vec2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 6; i++) { s += a * noised(p).x; p = mat2(1.6, 1.2, -1.2, 1.6) * p; a *= 0.5; } return s; }
`;
/** Air between you and what you look at, for every material: see air.js. */
export const HAZE_GLSL = hazeGlsl(SUN.toArray().map((v) => v.toFixed(5)).join(','));
// Our own hill: the piste's plane, rounding off into steep shoulders. d is the distance from the piste.
const HILL = `${HILLSIDE_GLSL}
  float boxDist(vec2 q) { return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0); }
  float hillDist(vec2 p) { // from the piste, or from the terrace the resort stands on
    return min(boxDist(abs(p - vec2(0.0, 404.0)) - vec2(${(SLOPE.width / 2).toFixed(1)}, 516.0)), boxDist(abs(p - vec2(0.0, ${TERRACE.mid.toFixed(1)})) - vec2(${TERRACE.half.map((v) => v.toFixed(1)).join(', ')})));
  }
  float hillHeight(vec2 p, float d) {
    float out_ = max(d, 0.0);
    return hillside(p.y) - 0.12 - (1.4 + 1.6 * smoothstep(-4.0, -14.0, d)) * smoothstep(0.0, -4.0, d) - 0.05 * out_ - 0.0026 * out_ * out_
      + smoothstep(4.0, 60.0, d) * (14.0 * (fbm(p / 70.0) - 0.5) + 5.0 * abs(fbm(p / 22.0 + 9.0) - 0.5));
  }`;

/** The peaks may stand turned round the mountain, `uTurn` rad: so that every side of it looks out on others. The mountain itself stays, and what lies between goes part of the way. */
const TURN_GLSL = `uniform float uTurn;
  float turnBy(vec2 p) { vec2 q = max(abs(p - vec2(0.0, 404.0)) - vec2(${(SLOPE.width / 2).toFixed(1)}, 516.0), 0.0); return uTurn * smoothstep(90.0, 520.0, length(q)); }
  vec2 turned(vec2 p, float a) { p.y -= 400.0; return vec2(p.x * cos(a) - p.y * sin(a), p.x * sin(a) + p.y * cos(a) + 400.0); }`;
const HEIGHT_PASS = `${COMMON}${HILL}
  varying vec2 vUv;
  float peaks(vec2 p) {
    p += 0.35 * vec2(noised(p * 1.3 + 7.0).x, noised(p * 1.3 + 31.0).x);
    float h = 0.0, b = 1.0, w = 1.0; vec2 d = vec2(0.0);
    for (int i = 0; i < 11; i++) { // sharp ridges; steep faces keep less of the finer detail, like weathered rock
      vec3 n = noised(p); float v = n.x * 2.0 - 1.0;
      float r = 1.0 - sqrt(v * v + 0.0015);
      d += -sign(v) * 2.0 * n.yz * b * 0.55;
      h += b * r * r * w / (1.0 + 0.55 * dot(d, d));
      w = clamp(r * 1.7, 0.25, 1.0);
      b *= 0.5; p = mat2(1.6, 1.2, -1.2, 1.6) * p;
    }
    return h;
  }
  void main() {
    vec2 p = (vUv - 0.5) * SIZE + CENTER, c = p - vec2(0.0, 400.0);
    float r = length(c), a = atan(c.x, c.y); // a: 0 straight down the hill, + to the left
    float ring = smoothstep(700.0, 2300.0, r) * (1.0 - 0.35 * smoothstep(3600.0, 5000.0, r));
    float gap = 1.0 - 0.52 * exp(-pow((a - 0.43) / 0.2, 2.0));              // a lower saddle for the sun to stand over
    float tall = 1.0 + 0.38 * exp(-pow((a - 0.03) / 0.2, 2.0)) + 0.4 * exp(-pow((a - 1.0) / 0.25, 2.0)) - 0.25 * exp(-pow((a + 0.62) / 0.25, 2.0));
    float far = -640.0 + 60.0 * fbm(p / 500.0) + 1020.0 * ring * gap * tall * peaks(p / 1250.0 + vec2(3.7, 1.9));
    float d = hillDist(p);
    gl_FragColor = vec4(mix(hillHeight(p, d), far, smoothstep(90.0, 620.0, d)), 0.0, 0.0, 1.0);
  }`;

/** The land as it was carved, for whoever has to know how high it is. */
export const HEIGHT_GLSL = () => `${TURN_GLSL} const float SIZE = ${SIZE.toFixed(1)}; const vec2 CENTER = vec2(${CENTER.map((v) => v.toFixed(1)).join(',')});${READ_HEIGHT}`;
const READ_HEIGHT = `
  uniform highp sampler2D uHeight;
  float heightAt(vec2 p) {
    vec2 t = ((p - CENTER) / SIZE + 0.5) * ${MAP.toFixed(1)} - 0.5, f = fract(t); ivec2 i = ivec2(floor(t)), m = ivec2(${MAP - 1});
    #define TX(o) texelFetch(uHeight, clamp(i + o, ivec2(0), m), 0).r
    return mix(mix(TX(ivec2(0)), TX(ivec2(1, 0)), f.x), mix(TX(ivec2(0, 1)), TX(ivec2(1, 1)), f.x), f.y);
  }`;

const LIGHT_PASS = `${COMMON}${HILL}${READ_HEIGHT}
  layout(location = 0) out vec4 seen_; layout(location = 1) out vec4 share_; varying vec2 vUv;
  void main() {
    vec2 p = (vUv - 0.5) * SIZE + CENTER; float e = SIZE / ${MAP.toFixed(1)}, h = heightAt(p);
    vec3 n = normalize(vec3(heightAt(p - vec2(e, 0)) - heightAt(p + vec2(e, 0)), 2.0 * e, heightAt(p - vec2(0, e)) - heightAt(p + vec2(0, e))));
    vec3 L = normalize(mix(SUN, SIDE, smoothstep(150.0, 900.0, hillDist(p))));
    // Trace a ray to the sun over the peaks. How narrowly it clears them gives a soft edge.
    float sun = 1.0, t = 8.0;
    for (int i = 0; i < 130; i++) {
      float over = h + 1.5 + L.y * t - heightAt(p + L.xz * t);
      sun = min(sun, 0.5 + 22.0 * over / t);
      if (sun <= 0.0 || t > 4500.0) break;
      t += clamp(over * 0.7, 6.0, 60.0);
    }
    sun = smoothstep(0.0, 1.0, sun);
    float around = 0.0; // sky blocked by the ground nearby
    for (int i = 0; i < 24; i++) { float a = float(i) * 2.39996, r = 14.0 * sqrt(float(i) + 0.5) * (1.0 + float(i) * 0.12); around += max(0.0, heightAt(p + r * vec2(cos(a), sin(a))) - h) / r; }
    float open = 1.0 / (1.0 + 1.6 * around / 24.0 * 2.0);
    float grit = fbm(p / 38.0), fine = fbm(p / 11.0 + 40.0);
    float cover = smoothstep(0.44, 0.60, n.y + 0.34 * (grit - 0.5) + 0.22 * (fine - 0.5) + 0.05 * smoothstep(-100.0, -600.0, h));
    float ours = 1.0 - smoothstep(60.0, 260.0, hillDist(p)); // the shoulders of the piste: the same snow as on it
    cover = max(cover, ours);
    float strata = fbm(vec2(h / 16.0 + 3.0 * grit, dot(p, vec2(0.004))));
    vec3 rock = mix(vec3(0.040, 0.040, 0.047), vec3(0.17, 0.145, 0.130), strata) * (0.6 + 0.8 * fine);
    vec3 albedo = mix(rock, vec3(0.80, 0.83, 0.88), cover);
    float facing = max(dot(n, L), 0.0);
    vec3 light = mix(1.0, 0.72, ours) * vec3(${SUN_COLOR.toArray().map((v) => v.toFixed(3)).join(',')}) * 2.0 * facing * sun
      + vec3(0.27, 0.36, 0.60) * (0.85 + 0.2 * ours) * (0.45 + 0.55 * n.y) * open + vec3(0.30, 0.20, 0.13) * 0.35 * open * max(0.0, dot(n, normalize(vec3(SUN.x, 0.0, SUN.z))));
    vec3 direct = mix(1.0, 0.72, ours) * vec3(${SUN_COLOR.toArray().map((v) => v.toFixed(3)).join(',')}) * 2.0 * facing * sun;
    seen_ = vec4(albedo * light, cover); share_ = vec4(dot(direct, vec3(0.33)) / max(dot(light, vec3(0.33)), 1e-4), 0.0, 0.0, 1.0); // and how much of it is the sun's own
  }`;

const SKY_PASS = `${COMMON}${HAZE_GLSL}
  varying vec2 vUv; uniform vec3 uLow, uHigh, uGlow, uBlaze, uDim, uDimSun, uLit, uLitSun, uCover;
  void main() {
    float el = (vUv.y - 0.5) * 3.14159265, az = (vUv.x - 0.5) * 6.2831853;
    vec3 d = vec3(sin(az) * cos(el), sin(el), cos(az) * cos(el));
    float s = max(dot(d, SUN), 0.0), up = max(d.y, 0.0);
    vec3 sky = mix(uLow, uHigh, smoothstep(0.0, 0.7, up));
    sky = mix(sky, uGlow, 0.95 * pow(s, 3.5) * (1.0 - 0.6 * smoothstep(0.1, 0.75, up)));
    sky += uBlaze * (0.55 * pow(s, 24.0) + 1.1 * pow(s, 220.0));
    float dens_ = 0.0; // Two decks of cloud, seen from below: bright where they thin out toward the sun.
    for (int k = 0; k < 2; k++) {
      float high = float(k);
      vec2 q = d.xz / (up + 0.10 + 0.06 * high) * mix(0.75, 1.7, high) * vec2(1.0, 1.35) + 20.0 * high + 4.0;
      q += 0.7 * vec2(fbm(q * 0.8), fbm(q * 0.8 + 19.0));
      float c = fbm(q), toward = fbm(q + normalize(SUN.xz) * 0.22);
      #ifdef FINE // billows and frayed edges
        vec2 w = q * 3.1 + 1.3 * vec2(fbm(q * 2.3 + 5.0), fbm(q * 2.3 + 47.0)); float puffy = 1.0 - abs(2.0 * fbm(w) - 1.0), wisp = fbm(w * vec2(3.4, 5.2) + 11.0); c += mix(0.13, 0.05, high) * (puffy - 0.62) + mix(0.07, 0.12, high) * (wisp - 0.5);
        toward = 0.0; for (int j = 1; j <= 4; j++) toward += 0.25 * fbm(q + normalize(SUN.xz) * 0.09 * float(j)); toward += 0.02;
      #endif
      float dens = min(1.0, smoothstep(uCover.x, uCover.y, c) * smoothstep(0.0, 0.10, up) * mix(0.9, 0.55, high) * uCover.z);
      float lit = clamp(0.5 + 4.5 * (c - toward), 0.0, 1.0);
      vec3 shade = mix(uDim, uDimSun, pow(s, 3.0));
      vec3 glow = mix(uLit, uLitSun, pow(s, 3.0));
      #ifdef FINE // a bright lining where they thin out in front of the sun
        glow *= 1.0 + 0.9 * pow(s, 8.0) * (1.0 - dens) * smoothstep(0.02, 0.35, dens); lit = pow(lit, 1.25);
      #endif
      sky = mix(sky, mix(shade, glow, lit * (0.45 + 0.55 * (1.0 - dens))), dens); dens_ = max(dens_, dens);
    }
    sky = mix(sky, hazeColor(d) * 1.12, 1.0 - smoothstep(-0.02, 0.16, d.y));
    gl_FragColor = vec4(sky, dens_); // how much cloud there is, for the stars
  }`;

const UV_VERTEX = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';

function bake(renderer, fragmentShader, w, h, opts, uniforms = {}, target = new THREE.WebGLRenderTarget(w, h, { depthBuffer: false, ...opts })) {
  const two = opts.count > 1; if (two) Object.assign(target.textures[1], { format: THREE.RedFormat, type: THREE.UnsignedByteType });
  const quad = new FullScreenQuad(new THREE.ShaderMaterial({ vertexShader: UV_VERTEX, fragmentShader, uniforms, ...(two ? { glslVersion: THREE.GLSL3 } : {}) }));
  const was = renderer.getRenderTarget();
  renderer.setRenderTarget(target);
  quad.render(renderer);
  renderer.setRenderTarget(was);
  quad.material.dispose(); quad.dispose();
  return target;
}

/** A boulder about 1 m across, broken along flat faces. What it is made of, and the snow on it, is `stone` in surfaces.js. */
export function rockGeometry(seed, detail = 6) {
  let n = Math.floor(seed * 7919) + 11; const rand = () => (n = (n * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 6; i++) rand();
  const raw = new THREE.IcosahedronGeometry(1, detail); raw.deleteAttribute('normal'); raw.deleteAttribute('uv');
  const geo = mergeVertices(raw, 1e-4), pos = geo.attributes.position, v = new THREE.Vector3();
  const cuts = Array.from({ length: 13 }, (_, i) => { const y = 1 - 2 * (i + 0.5) / 13, a = i * 2.4 + rand() * 1.1, r = Math.sqrt(1 - y * y); return [new THREE.Vector3(r * Math.cos(a), y + 0.25 * (rand() - 0.5), r * Math.sin(a)).normalize(), i < 1 ? 0.42 : 0.31 + 0.17 * rand()]; });
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i); let far = 0.6 + 0.03 * Math.sin(v.x * 4 + seed) * Math.sin(v.z * 5 + seed * 2);
    for (const [c, d] of cuts) { const k = v.dot(c); if (k > 0.15) far = Math.min(far, d / k); }
    v.multiplyScalar(far * (1 + 0.012 * Math.sin(v.x * 23 + seed) * Math.sin(v.y * 19) * Math.sin(v.z * 27))); pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(pos.count * 2), 2)); geo.computeVertexNormals(); return geo;
}

/** Grid lines from fine around `at` to coarse at the rim. */
function axis(at, fineHalf, fine, half, grow, most = 42) {
  const side = (dir) => { const out = []; let x = 0, step = fine; while (x < half) { if (x >= fineHalf) step = Math.min(step * grow, most); x = Math.min(half, x + step); out.push(at + dir * x); } return out; };
  return [...side(-1).reverse(), at, ...side(1)];
}

export class Scenery {
  /** `stone`: what its boulders are made of (surfaces.js). */
  constructor(scene, renderer, slope, stone) {
    this.group = new THREE.Group();
    scene.add(this.group);
    this.renderer = renderer;
    this.height = bake(renderer, HEIGHT_PASS, MAP, MAP, { type: THREE.FloatType, format: THREE.RedFormat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }).texture;
    [this.light, this.share] = bake(renderer, LIGHT_PASS, MAP, MAP, { count: 2, type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, anisotropy: 8 }, { uHeight: { value: this.height } }).textures;
    this.skies = []; this.look = { uSkyMap: { value: null }, uSkyNext: { value: null }, uTurn: { value: 0 }, uDisc: { value: new THREE.Vector3() }, uHalo: { value: 1 }, uAir: AIR, uFine: { value: 1 }, uCloud: { value: 0 }, uNorth: { value: 0 }, uShoot: { value: [new THREE.Vector4(), new THREE.Vector4(), new THREE.Vector4()] } }; this.sky('sunset', 'sunset', 1);
    this.firs = { value: null }; this.wooded = { value: 0 }; this.time = { value: 0 }; this.shift = { value: new THREE.Vector3() }; this.away = { value: 0 }; this.turn = { value: 0 }; this.clear = { value: new THREE.Vector4(1, 1, 0, 0) }; // how far the mountains have come along with her, and whether she is out there
    this.buildSky();
    this.buildPeaks();
    this.buildRocks(slope, stone);
  }

  buildSky() {
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(100, 48, 24), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, depthTest: false, uniforms: this.look,
      vertexShader: 'varying vec3 vDir; void main() { vDir = position; gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0); }',
      fragmentShader: `${COMMON.replace(/const vec3 SUN = .*\n/, '')} varying vec3 vDir; uniform sampler2D uSkyMap, uSkyNext; uniform float uTurn, uHalo, uFine, uCloud, uNorth; uniform vec4 uShoot[3]; uniform vec3 uDisc; uniform vec4 uAir[6]; const vec3 SUN = vec3(${SUN.toArray().map((v) => v.toFixed(5)).join(',')});
        vec3 stars(vec3 d) {
          vec3 sum = vec3(0.0); vec3 a = abs(d); vec2 f = a.y > max(a.x, a.z) ? d.xz / d.y : a.x > a.z ? d.zy / d.x + 7.0 : d.xy / d.z + 13.0; // on the sides of a cube, so that they are round everywhere
          for (int k = 0; k < 2; k++) {
            vec2 q = f * (k == 0 ? 46.0 : 105.0), i = floor(q); float px = length(fwidth(q)) * 0.7, h = hash(i + float(k) * 50.0), m = hash(i + 17.0);
            if (h < (k == 0 ? 0.13 : 0.24)) { vec2 o = q - i - 0.2 - 0.6 * vec2(hash(i + 3.0), hash(i + 9.0)); float size = k == 0 ? 0.045 + 0.05 * m * m : 0.05, r = max(size, px);
              sum += mix(vec3(0.75, 0.86, 1.15), vec3(1.15, 0.95, 0.75), hash(i + 29.0)) * (k == 0 ? 0.35 + 1.9 * m * m * m : 0.28) * min(1.0, size * size / (r * r) * 2.0) * (1.0 - smoothstep(0.3, 1.0, length(o) / r)) * (0.8 + 0.2 * sin(uAir[5].w * (1.5 + 3.0 * m) + m * 60.0)); }
          }
          float band = exp(-pow(dot(d, normalize(vec3(-0.55, 0.42, 0.72))) / 0.16, 2.0)); // the milky way
          return sum * (1.0 + 0.6 * band) + vec3(0.020, 0.024, 0.040) * band * (0.35 + 1.3 * fbm(f * 3.5));
        }
        vec3 northern(vec3 d) { // curtains of light over the peaks before her: green and sharp along their hem, violet where they thin out above
          float t = uAir[5].w, a = atan(d.x, d.z), e = asin(clamp(d.y, -1.0, 1.0)); vec3 c = vec3(0.0); if (e < 0.02) return c;
          int many = uFine > 0.5 ? 5 : 3;
          for (int j = 0; j < many; j++) {
            float n = float(j), x = a * (1.0 + 0.18 * n) + n * 5.3, slow = t * (0.012 + 0.004 * n);
            float wave = noised(vec2(x * 1.7 + slow, n * 3.1)).x + 0.42 * noised(vec2(x * 4.6 - slow * 2.6, n * 7.7 + slow)).x + 0.12 * noised(vec2(x * 13.0 + slow * 6.0, n)).x;
            float near = noised(vec2(x * 1.7 + 0.03 + slow, n * 3.1)).x + 0.42 * noised(vec2((x + 0.0176) * 4.6 - slow * 2.6, n * 7.7 + slow)).x, steep = abs(near + 0.12 * noised(vec2(x * 13.0 + slow * 6.0, n)).x - wave) / 0.03;
            float hem = 0.06 + 0.055 * n + 0.17 * (wave - 0.5), h = e - hem; if (h < -0.02) continue;
            float rays = noised(vec2(x * 30.0 + wave * 9.0, t * 0.10 + n)).x, thin = noised(vec2(x * 85.0 + wave * 22.0, t * 0.22 + n * 4.0)).x, tall = 0.075 + 0.17 * rays + 0.05 * thin;
            float here = smoothstep(0.30, 0.66, noised(vec2(x * 1.15 - t * 0.017, n * 5.0 + t * 0.010)).x), up = h / tall;
            float lit = (smoothstep(-0.010, 0.012, h) * exp(-1.25 * up) + 0.5 * exp(-pow(h / 0.016, 2.0))) * (0.30 + 0.75 * rays + 0.35 * thin) * (0.55 + 0.75 * min(steep, 1.6));
            c += mix(vec3(0.05, 1.0, 0.42), mix(vec3(0.12, 0.50, 0.80), vec3(1.25, 0.24, 1.75), smoothstep(0.7, 1.9, up)), smoothstep(0.35, 1.3, up)) * lit * here;
            c += vec3(0.02, 0.22, 0.12) * here * exp(-abs(h) * 7.0) * 0.5; // the glow about it
          }
          return c * 0.30 * smoothstep(0.988, 0.90, dot(d, SUN)) * smoothstep(0.02, 0.10, e) * uNorth;
        }
        vec3 shooting(vec3 d) { // [0] where from and how far on, [1] which way and how long, [2] how bright
          vec3 a = uShoot[0].xyz, b = uShoot[1].xyz; float along = atan(dot(d, b), dot(d, a)), off = abs(dot(d, cross(a, b))), head = uShoot[0].w * uShoot[1].w * 1.25, tail = head - along, bright = uShoot[2].x * smoothstep(0.0, 0.12, uShoot[0].w) * smoothstep(1.0, 0.72, uShoot[0].w);
          if (tail < -0.01 || tail > 0.4 || off > 0.02) return vec3(0.0); float wide = 0.0011 + 0.0006 * uShoot[2].x;
          float line = exp(-pow(off / wide, 2.0)) * smoothstep(-0.002, 0.004, tail) * exp(-tail * 13.0), ball = exp(-(off * off + tail * tail) / (wide * wide * 5.0));
          return (mix(vec3(1.0, 1.0, 1.1), vec3(0.35, 0.75, 1.0), smoothstep(0.0, 0.12, tail)) * line * 2.4 + vec3(3.2, 3.3, 3.6) * ball) * bright;
        }
        void main() {
          vec3 d = normalize(vDir);
          vec2 at = vec2(atan(d.x, d.z) / 6.2831853 + 0.5, asin(clamp(d.y, -1.0, 1.0)) / 3.14159265 + 0.5); vec4 seen = textureLod(uSkyMap, at, 0.0);
          if (uTurn > 0.0) seen = mix(seen, textureLod(uSkyNext, at, 0.0), uTurn);
          vec3 c = seen.rgb; float night = uAir[5].z, clear = 1.0 - seen.a;
          if (night > 0.01 && d.y > 0.0) c += night * clear * clear * smoothstep(0.02, 0.25, d.y) * stars(d);
          if (uNorth > 0.01) c += northern(d) * mix(0.30, 1.0, clear); // the thin clouds let some of it through
          if (uShoot[2].x > 0.0) c += night * clear * shooting(d);
          float a = acos(clamp(dot(d, SUN), -1.0, 1.0));
          // Ice in the air: a faint ring round the sun, brighter level with it on either side.
          float ring = a - 0.384, side = exp(-pow((d.y - SUN.y) / 0.035, 2.0));
          c += (mix(vec3(0.42, 0.20, 0.08), vec3(0.22, 0.24, 0.26), smoothstep(-0.006, 0.012, ring)) * exp(-pow(ring / (ring < 0.0 ? 0.009 : 0.03), 2.0))) * (0.16 + 0.9 * side) * smoothstep(-0.02, 0.10, d.y) * uHalo;
          vec3 warm = uDisc / 26.0; float moon = smoothstep(0.3, 0.9, night), disc = 1.0 - smoothstep(0.010, 0.022, a);
          if (moon > 0.0 && a < 0.05) { // the moon has an edge, and seas
            vec3 e = normalize(cross(vec3(0.0, 1.0, 0.0), SUN)), u = cross(SUN, e); vec2 q = vec2(dot(d, e), dot(d, u)) / 0.021; float seas = smoothstep(0.42, 0.62, fbm(q * 1.3 + 3.1));
            disc = mix(disc, (1.0 - smoothstep(0.94, 1.02, length(q))) * (1.0 - 0.42 * seas) * sqrt(max(0.0, 1.0 - 0.35 * dot(q, q))), moon);
          }
          c += warm * (26.0 * disc + 7.0 * exp(-a * 24.0) * mix(1.0, 0.35, moon) + 1.0 * exp(-a * 4.6) * mix(1.0, 0.25, moon));
          if (uCloud > 0.0) { float s = max(dot(d, SUN), 0.0); c = mix(c, mix(uAir[0].rgb, uAir[1].rgb, uAir[1].a * pow(s, 5.0)), uCloud); } // no sky to be seen from inside a cloud
          gl_FragColor = vec4(c, 1.0);
        }`,
    }));
    this.dome.frustumCulled = false; this.dome.renderOrder = -10;
    this.group.add(this.dome);
  }

  /** How high the hill's own flanks lie: a function of x and z, from what the graphics card makes of them. Nothing if it will not tell. */
  flanks() {
    const x0 = -200, z0 = -40, step = 2, w = 200, h = 410, gl = this.renderer, all = new Float32Array(w * h * 4);
    const t = bake(gl, `${COMMON}${HILL} varying vec2 vUv; void main() { vec2 p = vec2(${x0}.0, ${z0}.0) + vUv * vec2(${w * step}.0, ${h * step}.0); float d = hillDist(p); gl_FragColor = vec4(hillHeight(p, d) - 260.0 * smoothstep(40.0, 110.0, boxDist(abs(p - vec2(0.0, 404.0)) - vec2(${(SLOPE.width / 2).toFixed(1)}, 516.0))) * (1.0 - smoothstep(500.0, 1200.0, d)), 0.0, 0.0, 1.0); }`, w, h, { type: THREE.FloatType });
    gl.readRenderTargetPixels(t, 0, 0, w, h, all); t.dispose(); if (!all.some((v, i) => i % 4 === 0 && v < -20)) return null;
    return (x, z) => {
      const u = Math.min(w - 1.001, Math.max(0, (x - x0) / step - 0.5)), v = Math.min(h - 1.001, Math.max(0, (z - z0) / step - 0.5)), i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, at = (a, b) => all[(b * w + a) * 4];
      return Math.max((at(i, j) * (1 - f) + at(i + 1, j) * f) * (1 - g) + (at(i, j + 1) * (1 - f) + at(i + 1, j + 1) * f) * g, wildGround(x, z) - 0.12 - 30 * (1 - THREE.MathUtils.smoothstep(Math.abs(x) - 55, 20, 50))); // further out the land beyond lies over them (wild/)
    };
  }

  buildPeaks() {
    const most = isTouch ? 42 : 24, xs = axis(0, 150, 5, SIZE / 2 - 60, 1.05, most), zs = axis(CENTER[1], 720, 14, SIZE / 2 - 60, 1.05, most); // finer peaks against the sky
    const pos = new Float32Array(xs.length * zs.length * 3), index = [];
    zs.forEach((z, j) => xs.forEach((x, i) => {
      const k = j * xs.length + i;
      pos.set([x, 0, z], k * 3);
      if (i && j) { const a = k - xs.length - 1, b = a + 1, c = k - 1; index.push(a, c, b, b, c, k); }
    }));
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setIndex(index); // for a phone, coarser away from the hill
    const lines = (l, mid, all) => thinned(l, (v, i) => Math.abs(v - mid) < all || i % 2 === 0), whole = geo.index; let few = null, was = 0;
    this.coarse = () => { if (LITE.value === was) return; was = LITE.value; few ??= new THREE.BufferAttribute(new Uint32Array(gridIndex(lines(xs, 0, 160), lines(zs, CENTER[1], 560), xs.length)), 1); geo.setIndex(was ? few : whole); };
    const mesh = new THREE.Mesh(geo, new THREE.ShaderMaterial({
      uniforms: { uLite: LITE, uHeight: { value: this.height }, uLight: { value: this.light }, uShare: { value: this.share }, uAir: AIR, uLumps: { value: lumpTexture() }, uTime: this.time, uShift: this.shift, uAway: this.away, uClear: this.clear, uTurn: this.turn, uFirs: this.firs, uWooded: this.wooded },
      vertexShader: `${COMMON}${HILL}${READ_HEIGHT}${TURN_GLSL} varying vec3 vP; varying vec2 vGo; uniform vec3 uShift; uniform vec4 uClear; uniform float uAway;
        void main() {
          float d = hillDist(position.xz);
          vP = vec3(position.x, d < 60.0 ? hillHeight(position.xz, d) : heightAt(position.xz), position.z);
          // Below the shoulders of the hill other land lies here, and goes on for ever (wild/). This makes room for it, and comes along with her.
          float side = boxDist(abs(position.xz - vec2(0.0, 404.0)) - vec2(${(SLOPE.width / 2).toFixed(1)}, 516.0)), under = max(uAway, max(smoothstep(40.0, 110.0, side), smoothstep(738.0, 758.0, position.z)));
          vec2 inner = min(position.xz - uClear.xy, uClear.zw - position.xz); if (min(inner.x, inner.y) > 4.0) under = 1.0; // where she has better snow round her
          vGo = turned(vP.xz, turnBy(vP.xz)) - vP.xz;
          vP.y -= 260.0 * under * (1.0 - smoothstep(500.0, 1200.0, d));
          gl_Position = projectionMatrix * viewMatrix * vec4(vP + uShift + vec3(vGo.x, 0.0, vGo.y), 1.0);
        }`,
      fragmentShader: `${COMMON}${HAZE_GLSL}${LUMP_GLSL} uniform sampler2D uLight, uShare, uFirs; uniform float uTime, uLite, uWooded; uniform vec3 uShift; varying vec3 vP; varying vec2 vGo;
        void main() {
          vec4 base = texture2D(uLight, (vP.xz - CENTER) / SIZE + 0.5);
          float own = texture2D(uShare, (vP.xz - CENTER) / SIZE + 0.5).r; vec3 direct = vec3(1.357, 1.004, 0.638) * own, open = vec3(0.659, 0.878, 1.463) * (1.0 - own); base.rgb *= (direct * uAir[3].rgb + open * uAir[4].rgb) / (direct + open); // sun and sky, in today's colours
          vec3 to = vP + uShift + vec3(vGo.x, 0.0, vGo.y) - cameraPosition; float dist = length(to); vec3 dir = to / dist;
          // Close by, the map is too coarse: lay the same lumps as the piste over it.
          float near = 1.0 - smoothstep(150.0, 700.0, dist), px = max(length(dFdx(vP.xz)), length(dFdy(vP.xz)));
          vec3 col = base.rgb;
          if (near > 0.0) {
            vec2 q = vP.xz * 0.8, t = normalize(SUN.xz);
            float l = near * clamp((lumps(q + t * 0.12, px * 0.8) - lumps(q - t * 0.12, px * 0.8)) * 12.0, -1.0, 1.0);
            l *= 1.0 - 0.85 * (1.0 - smoothstep(20.0, 110.0, dist)) * step(0.995, base.a); // from the lift it lies right under you, beside the piste
            col *= l < 0.0 ? mix(vec3(1.0), vec3(0.42, 0.56, 0.95), -l) : vec3(1.0 + 0.25 * l); // shade on snow is blue
          }
          if (uWooded > 0.5) { // the shade of the firs on the hill's flanks (Flanks.js); under them, needles and bark
            vec2 q = vec2((vP.x + 150.0) / 300.0, vP.z / 744.0); if (q.x > 0.0 && q.x < 1.0 && q.y > 0.0 && q.y < 1.0) { float fir = texture2D(uFirs, q).r; vec3 shade = col * open * uAir[4].rgb / max(direct * uAir[3].rgb + open * uAir[4].rgb, vec3(1e-3)); col = mix(col, shade * vec3(0.82, 0.92, 1.05), fir); }
          }
          // The map knows where rock and snow are to a few metres. Finer than that they are cut out here: ledges that hold snow, gullies, layers of stone.
          float crisp = 1.0 - smoothstep(2600.0, 6500.0, dist);
          if (crisp > 0.0) {
            vec2 w = vec2(dot(vP.xz, vec2(0.75, -0.66)), vP.y * 0.8 + 0.35 * dot(vP.xz, vec2(0.66, 0.75))), tip = vec2(0.0); float pw = max(length(dFdx(w)), length(dFdy(w))), g = 0.0, sum = 0.0, size = 30.0, k = 1.0;
            w += 9.0 * (vec2(noised(w / 60.0).x, noised(w / 60.0 + 17.0).x) - 0.5);
            for (int i = 0; i < 5; i++) {
              if (uLite > 0.5 && i > 2) break;
              float vis = 1.0 - smoothstep(0.2, 0.6, pw / size); vec3 n = noised(w * (i % 2 == 0 ? vec2(0.95, 0.55) : vec2(0.5, 1.15)) / size + float(i) * 7.3); float v = n.x * 2.0 - 1.0;
              g += k * mix(0.5, 1.0 - abs(v), vis); tip += -sign(v) * n.yz * k * vis; sum += k; size *= 0.47; k *= 0.82;
            }
            g /= sum; tip /= sum;
            float snow = smoothstep(0.40, 0.58, base.a + 0.85 * (0.52 - g) + 0.10 * tip.y * (1.0 - base.a) * step(0.05, base.a)), band = noised(vec2(vP.y / 9.0 + 2.0 * g, w.x / 90.0)).x;
            vec3 light = base.rgb / mix(vec3(0.105, 0.093, 0.088), vec3(0.80, 0.83, 0.88), base.a), rock = mix(vec3(0.045, 0.043, 0.048), vec3(0.180, 0.150, 0.130), 0.6 * band + 0.4 * g);
            vec3 cut = light * mix(rock, vec3(0.80, 0.83, 0.88), snow) * clamp(1.0 + dot(tip, vec2(0.55, 0.4)) * mix(0.95, 0.30, snow), 0.35, 1.8);
            col = mix(col, cut * (col / max(base.rgb, vec3(1e-4))), crisp * (1.0 - near * step(0.995, base.a)));
          }
          if (uLite < 0.5) col += uAir[1].rgb * uAir[3].rgb * vec3(1.0, 0.72, 0.80) * (0.03 + 0.17 * base.a) * smoothstep(40.0, 520.0, vP.y); // the last of the sun stays longest up there
          // Haze with distance, and mist lying in the valley, thicker the lower you look.
          float drift = noised(vP.xz / 420.0 + vec2(uTime * 0.012, 0.0)).x * 0.6 + noised(vP.xz / 170.0 - vec2(0.0, uTime * 0.02)).x * 0.4;
          float mist = smoothstep(-120.0, -640.0, vP.y + 260.0 * (drift - 0.5)) * (1.0 - exp(-dist / 1100.0));
          float haze = 1.0 - (1.0 - mist * 0.82) * exp(-dist * uAir[0].a / 5600.0);
          gl_FragColor = vec4(mix(col, hazeColor(dir) * (1.0 + 0.25 * mist), haze), 1.0);
        }`,
    }));
    mesh.frustumCulled = false;
    this.group.add(mesh);
  }

  /** Boulders on the shoulders of the hill, just outside where anyone can ride. */
  buildRocks(slope, mat) {
    let seed = 5; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 40; i++) rand(); this.stones = new THREE.Group(); this.group.add(this.stones);
    const kinds = 4, each = 46, o = new THREE.Object3D(), half = slope.cfg.width / 2;
    for (let k = 0; k < kinds; k++) {
      const mesh = new THREE.InstancedMesh(rockGeometry(k * 7.3 + 1, 4), mat, each);
      let s = 0, side = 1;
      for (let i = 0; i < each; i++) {
        if (i % 3 === 0) { s = rand() * slope.cfg.length; side = rand() < 0.5 ? -1 : 1; } // in little groups
        const size = 1 + 7 * rand() ** 2, off = 6 + size * 0.6 + 16 * rand() ** 1.6;
        slope.surfacePoint(side * (half + off), s + (rand() - 0.5) * 9, o.position);
        o.position.y -= 0.12 + 0.05 * off + 0.0026 * off * off + size * 0.12;
        o.rotation.set(0, rand() * 6.28, 0);
        o.scale.set(size * (0.9 + 0.7 * rand()), size * (0.6 + 0.5 * rand()), size * (0.9 + 0.5 * rand()));
        o.updateMatrix();
        mesh.setMatrixAt(i, o.matrix);
      }
      mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false;
      this.stones.add(mesh);
    }
  }

  /** The sky of one kind of weather, painted when it is first wanted; the last two are kept. */
  painted(kind) {
    let s = this.skies.find((q) => q.kind === kind);
    if (!s) {
      s = this.skies.length < 2 ? {} : this.skies.shift(); s.kind = kind;
      const { sky: k, air: a } = PAINTED[kind], v = (c) => ({ value: new THREE.Vector3(...c) });
      const wide = isTouch ? 2048 : 3072; s.target = bake(this.renderer, `${isTouch ? '' : '#define FINE\n'}${SKY_PASS}`, wide, wide / 2, { type: THREE.HalfFloatType }, { uLow: v(k.low), uHigh: v(k.high), uGlow: v(k.glow), uBlaze: v(k.blaze), uDim: v(k.shade), uDimSun: v(k.shadeSun), uLit: v(k.lit), uLitSun: v(k.litSun), uCover: v([...k.cover, k.thick]),
        uAir: { value: new Float32Array([...a.away, a.thick, ...a.toward, a.much, ...new Array(16).fill(0)]) } }, s.target);
    } else this.skies.splice(this.skies.indexOf(s), 1);
    this.skies.push(s); return s.target.texture;
  }
  /** From one kind of weather to another, `k` of the way. */
  sky(was, now, k, soft = true) {
    const u = this.look; if (this.seen !== `${was} ${now}`) { this.seen = `${was} ${now}`; this.a = this.painted(was); this.b = this.painted(now); }
    u.uSkyMap.value = k >= 1 ? this.b : this.a; u.uSkyNext.value = this.b; u.uTurn.value = k >= 1 ? 0 : soft ? k * k * (3 - 2 * k) : k;
  }

  /** What is to be seen up there at night: see NightSky.js. */
  night(n) {
    const u = this.look, s = n.star, [a, b, c] = u.uShoot.value; u.uNorth.value = n.power; c.x = s ? s.bright : 0; if (s) { a.set(...s.from, s.t); b.set(...s.way, s.long); }
  }
  update(dt) { this.coarse?.(); this.time.value += dt; }
}
