import * as THREE from 'three';
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js';
import { SLOPE } from '../config.js';
import { TERRACE, HILLSIDE_GLSL } from '../resort/runs.js';
import { lumpTexture, LUMP_GLSL } from '../sim/lumps.js';

/**
 * Everything beyond the piste: a sunset sky, a range of jagged peaks round a misty valley, the
 * shoulders of our own hill, and snowy rocks along its edges.
 *
 * The sun never moves, so the costly part happens once, on the graphics card, at start-up: the
 * peaks are carved into a height map, then a ray is traced from every point of it toward the sun
 * to find what lies in shadow. After that they cost one texture read.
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
/** Air between you and what you look at: golden toward the sun, blue-violet away from it. */
export const HAZE_GLSL = `
  vec3 hazeColor(vec3 dir) {
    float s = max(dot(dir, vec3(${SUN.toArray().map((v) => v.toFixed(5)).join(',')})), 0.0);
    return mix(vec3(0.30, 0.37, 0.54), vec3(0.95, 0.56, 0.27), 0.75 * pow(s, 5.0));
  }`;
// Our own hill: the piste's plane, rounding off into steep shoulders. d is the distance from the piste.
const HILL = `${HILLSIDE_GLSL}
  float boxDist(vec2 q) { return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0); }
  float hillDist(vec2 p) { // from the piste, or from the terrace the resort stands on
    return min(boxDist(abs(p - vec2(0.0, 300.0)) - vec2(${(SLOPE.width / 2).toFixed(1)}, 620.0)), boxDist(abs(p - vec2(0.0, ${TERRACE.mid.toFixed(1)})) - vec2(${TERRACE.half.map((v) => v.toFixed(1)).join(', ')})));
  }
  float hillHeight(vec2 p, float d) {
    float out_ = max(d, 0.0);
    return hillside(p.y) - 0.12 - (1.4 + 1.6 * smoothstep(-4.0, -14.0, d)) * smoothstep(0.0, -4.0, d) - 0.05 * out_ - 0.0026 * out_ * out_
      + smoothstep(4.0, 60.0, d) * (14.0 * (fbm(p / 70.0) - 0.5) + 5.0 * abs(fbm(p / 22.0 + 9.0) - 0.5));
  }`;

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

const READ_HEIGHT = `
  uniform highp sampler2D uHeight;
  float heightAt(vec2 p) {
    vec2 t = ((p - CENTER) / SIZE + 0.5) * ${MAP.toFixed(1)} - 0.5, f = fract(t); ivec2 i = ivec2(floor(t)), m = ivec2(${MAP - 1});
    #define TX(o) texelFetch(uHeight, clamp(i + o, ivec2(0), m), 0).r
    return mix(mix(TX(ivec2(0)), TX(ivec2(1, 0)), f.x), mix(TX(ivec2(0, 1)), TX(ivec2(1, 1)), f.x), f.y);
  }`;

const LIGHT_PASS = `${COMMON}${HILL}${READ_HEIGHT}
  varying vec2 vUv;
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
    gl_FragColor = vec4(albedo * light, cover);
  }`;

const SKY_PASS = `${COMMON}${HAZE_GLSL}
  varying vec2 vUv;
  void main() {
    float el = (vUv.y - 0.5) * 3.14159265, az = (vUv.x - 0.5) * 6.2831853;
    vec3 d = vec3(sin(az) * cos(el), sin(el), cos(az) * cos(el));
    float s = max(dot(d, SUN), 0.0), up = max(d.y, 0.0);
    vec3 sky = mix(vec3(0.44, 0.50, 0.64), vec3(0.13, 0.23, 0.45), smoothstep(0.0, 0.7, up));
    sky = mix(sky, vec3(1.35, 0.78, 0.32), 0.95 * pow(s, 3.5) * (1.0 - 0.6 * smoothstep(0.1, 0.75, up)));
    sky += vec3(1.0, 0.62, 0.28) * (0.55 * pow(s, 24.0) + 1.1 * pow(s, 220.0));
    // Two decks of cloud, seen from below: bright where they thin out toward the sun.
    for (int k = 0; k < 2; k++) {
      float high = float(k);
      vec2 q = d.xz / (up + 0.10 + 0.06 * high) * mix(0.75, 1.7, high) * vec2(1.0, 1.35) + 20.0 * high + 4.0;
      q += 0.7 * vec2(fbm(q * 0.8), fbm(q * 0.8 + 19.0));
      float c = fbm(q), toward = fbm(q + normalize(SUN.xz) * 0.22);
      float dens = smoothstep(0.44, 0.72, c) * smoothstep(0.0, 0.10, up) * mix(0.9, 0.55, high);
      float lit = clamp(0.5 + 4.5 * (c - toward), 0.0, 1.0);
      vec3 shade = mix(vec3(0.24, 0.27, 0.37), vec3(0.62, 0.42, 0.33), pow(s, 3.0));
      vec3 glow = mix(vec3(0.78, 0.70, 0.70), vec3(2.0, 1.28, 0.66), pow(s, 3.0));
      sky = mix(sky, mix(shade, glow, lit * (0.45 + 0.55 * (1.0 - dens))), dens);
    }
    sky = mix(sky, hazeColor(d) * 1.12, 1.0 - smoothstep(-0.02, 0.16, d.y));
    gl_FragColor = vec4(sky, 1.0);
  }`;

const UV_VERTEX = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';

function bake(renderer, fragmentShader, w, h, opts, uniforms = {}) {
  const target = new THREE.WebGLRenderTarget(w, h, { depthBuffer: false, ...opts });
  const quad = new FullScreenQuad(new THREE.ShaderMaterial({ vertexShader: UV_VERTEX, fragmentShader, uniforms }));
  const was = renderer.getRenderTarget();
  renderer.setRenderTarget(target);
  quad.render(renderer);
  renderer.setRenderTarget(was);
  quad.material.dispose(); quad.dispose();
  return target.texture;
}

/** Knobbly boulder, about 1 m, with snow settled on whatever faces up. */
export function rockGeometry(seed, detail = 3, boxy = 0) {
  const geo = new THREE.IcosahedronGeometry(1, detail), pos = geo.attributes.position, v = new THREE.Vector3(), color = new Float32Array(pos.count * 3);
  const f = (x, y, z) => Math.sin(x * 2.3 + seed) * Math.sin(y * 2.9 + seed * 1.7) + 0.6 * Math.sin(z * 4.7 + x * 3.1 + seed * 2.3) + 0.35 * Math.sin(y * 9.1 - x * 7.7 + seed) * Math.sin(z * 8.3);
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const cube = 1 / Math.max(Math.abs(v.x), Math.abs(v.y), Math.abs(v.z));
    const k = (1 + (cube - 1) * boxy) * (1 + 0.17 * (1 - 0.6 * boxy) * f(v.x, v.y, v.z));
    pos.setXYZ(i, v.x * k * 0.5, v.y * k * 0.5, v.z * k * 0.5);
  }
  geo.computeVertexNormals();
  const n = geo.attributes.normal;
  for (let i = 0; i < pos.count; i += 3) { // whole faces, so the snow line is crisp
    const up = n.getY(i) + 0.22 * Math.sin(pos.getX(i) * 13 + seed) + (pos.getY(i) - 0.1) * 0.35, snow = THREE.MathUtils.smoothstep(up, 0.42, 0.58), tone = 0.8 + 0.4 * Math.abs(Math.sin(i * 12.9 + seed));
    for (let c = 0; c < 3; c++) color.set([0.115 * tone, 0.098 * tone, 0.092 * tone].map((r, j) => r + ([0.8, 0.83, 0.88][j] - r) * snow), (i + c) * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(color, 3));
  return geo;
}
export const rockMaterial = () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 });

/** Grid lines from fine around `at` to coarse at the rim. */
function axis(at, fineHalf, fine, half, grow) {
  const side = (dir) => { const out = []; let x = 0, step = fine; while (x < half) { if (x >= fineHalf) step = Math.min(step * grow, 42); x = Math.min(half, x + step); out.push(at + dir * x); } return out; };
  return [...side(-1).reverse(), at, ...side(1)];
}

export class Scenery {
  constructor(scene, renderer, slope) {
    this.group = new THREE.Group();
    scene.add(this.group);
    this.height = bake(renderer, HEIGHT_PASS, MAP, MAP, { type: THREE.FloatType, format: THREE.RedFormat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    this.light = bake(renderer, LIGHT_PASS, MAP, MAP, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, anisotropy: 8 }, { uHeight: { value: this.height } });
    this.sky = bake(renderer, SKY_PASS, 2048, 1024, { type: THREE.HalfFloatType });
    this.time = { value: 0 };
    this.buildSky();
    this.buildPeaks();
    this.buildRocks(slope);
  }

  buildSky() {
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(100, 48, 24), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, depthTest: false, uniforms: { uSkyMap: { value: this.sky } },
      vertexShader: 'varying vec3 vDir; void main() { vDir = position; gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0); }',
      fragmentShader: `varying vec3 vDir; uniform sampler2D uSkyMap; const vec3 SUN = vec3(${SUN.toArray().map((v) => v.toFixed(5)).join(',')});
        void main() {
          vec3 d = normalize(vDir);
          vec3 c = textureLod(uSkyMap, vec2(atan(d.x, d.z) / 6.2831853 + 0.5, asin(clamp(d.y, -1.0, 1.0)) / 3.14159265 + 0.5), 0.0).rgb;
          float a = acos(clamp(dot(d, SUN), -1.0, 1.0));
          c += vec3(1.0, 0.80, 0.52) * (26.0 * (1.0 - smoothstep(0.010, 0.022, a)) + 7.0 * exp(-a * 26.0) + 0.9 * exp(-a * 5.0));
          gl_FragColor = vec4(c, 1.0);
        }`,
    }));
    this.dome.frustumCulled = false; this.dome.renderOrder = -10;
    this.group.add(this.dome);
  }

  buildPeaks() {
    const xs = axis(0, 150, 5, SIZE / 2 - 60, 1.05), zs = axis(CENTER[1], 720, 14, SIZE / 2 - 60, 1.05);
    const pos = new Float32Array(xs.length * zs.length * 3), index = [];
    zs.forEach((z, j) => xs.forEach((x, i) => {
      const k = j * xs.length + i;
      pos.set([x, 0, z], k * 3);
      if (i && j) { const a = k - xs.length - 1, b = a + 1, c = k - 1; index.push(a, c, b, b, c, k); }
    }));
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setIndex(index);
    const mesh = new THREE.Mesh(geo, new THREE.ShaderMaterial({
      uniforms: { uHeight: { value: this.height }, uLight: { value: this.light }, uLumps: { value: lumpTexture() }, uTime: this.time },
      vertexShader: `${COMMON}${HILL}${READ_HEIGHT} varying vec3 vP;
        void main() {
          float d = hillDist(position.xz);
          vP = vec3(position.x, d < 60.0 ? hillHeight(position.xz, d) : heightAt(position.xz), position.z);
          gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0);
        }`,
      fragmentShader: `${COMMON}${HAZE_GLSL}${LUMP_GLSL} uniform sampler2D uLight; uniform float uTime; varying vec3 vP;
        void main() {
          vec4 base = texture2D(uLight, (vP.xz - CENTER) / SIZE + 0.5);
          vec3 to = vP - cameraPosition; float dist = length(to); vec3 dir = to / dist;
          // Close by, the map is too coarse: lay the same lumps as the piste over it.
          float near = 1.0 - smoothstep(150.0, 700.0, dist), px = max(length(dFdx(vP.xz)), length(dFdy(vP.xz)));
          vec3 col = base.rgb;
          if (near > 0.0) {
            vec2 q = vP.xz * 0.8, t = normalize(SUN.xz);
            float l = near * clamp((lumps(q + t * 0.12, px * 0.8) - lumps(q - t * 0.12, px * 0.8)) * 12.0, -1.0, 1.0);
            col *= l < 0.0 ? mix(vec3(1.0), vec3(0.42, 0.56, 0.95), -l) : vec3(1.0 + 0.25 * l); // shade on snow is blue
          }
          // Grain that runs down the cliffs, which a map drawn from above can only smear.
          float crisp = (1.0 - smoothstep(1500.0, 4500.0, dist));
          if (crisp > 0.0) {
            vec2 w = vec2(dot(vP.xz, vec2(0.75, -0.66)), vP.y * 0.55 + 0.4 * dot(vP.xz, vec2(0.66, 0.75)));
            float g = noised(w / 26.0).x * 0.45 + noised(w / 9.0 + 7.0).x * 0.35 + noised(w / 3.4 + 3.0).x * 0.2 - 0.5;
            col *= 1.0 + crisp * g * mix(1.9, 0.55, base.a);
          }
          // Haze with distance, and mist lying in the valley, thicker the lower you look.
          float drift = noised(vP.xz / 420.0 + vec2(uTime * 0.012, 0.0)).x * 0.6 + noised(vP.xz / 170.0 - vec2(0.0, uTime * 0.02)).x * 0.4;
          float mist = smoothstep(-120.0, -640.0, vP.y + 260.0 * (drift - 0.5)) * (1.0 - exp(-dist / 1100.0));
          float haze = 1.0 - (1.0 - mist * 0.82) * exp(-dist / 7500.0);
          gl_FragColor = vec4(mix(col, hazeColor(dir) * (1.0 + 0.25 * mist), haze), 1.0);
        }`,
    }));
    mesh.frustumCulled = false;
    this.group.add(mesh);
  }

  /** Boulders on the shoulders of the hill, just outside where anyone can ride. */
  buildRocks(slope) {
    let seed = 5; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 40; i++) rand();
    const kinds = 4, each = 46, mat = rockMaterial(), o = new THREE.Object3D(), half = slope.cfg.width / 2;
    for (let k = 0; k < kinds; k++) {
      const mesh = new THREE.InstancedMesh(rockGeometry(k * 7.3 + 1), mat, each);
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
      mesh.castShadow = true; mesh.frustumCulled = false;
      this.group.add(mesh);
    }
  }

  update(dt) { this.time.value += dt; }
}
