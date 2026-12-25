import * as THREE from 'three';
import { WIND } from './air.js';

const NEAR = 48, KEEP = 6;      // m: nearer than this a tree has all its branches; it keeps them a little longer once it has them
export const KINDS = 4;
const _eye = new THREE.Vector3(), _way = new THREE.Vector3(), TURN = Math.cos(0.09), ROUND = 24, FAR = 420; // for a phone: how far she looks round before it is worked out anew; m within which all of them stand, for their shadows; m past which none do
export const FIR = { tall: 5, wide: 1.5 }; // m, at size 1: what the solid parts and the shadows on the hill go by

/** A fir: a trunk with branches in rings, each a bent sheet with a picture of a branch on it (tools/fir_bough.py). `far`: fewer and broader ones. */
export function firGeometry(seed, far = 0) {
  let n = seed * 7919 + 17; const rand = () => (n = (n * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 9; i++) rand();
  const pos = [], nor = [], uv = [], shade = [], index = [], v = new THREE.Vector3(), q = new THREE.Vector3(), out = new THREE.Vector3(), side = new THREE.Vector3(), lift = new THREE.Vector3();
  const lop = rand() * 6.28, rings = [18, 12, 9][+far], slim = 0.86 + 0.24 * rand();
  const put = (p, m, a, b, s) => { pos.push(p.x, p.y, p.z); nor.push(m.x, m.y, m.z); uv.push(a, b); shade.push(s, s, s); return pos.length / 3 - 1; };
  const bough = (y, turn, long, pitch, droop, broad, dark, taper = 0) => {
    const steps = [3, 2, 1][+far], half = rand() < 0.5 ? 0 : 0.5, flip = rand() < 0.5 ? 1 : -1, roll = (rand() - 0.5) * 0.7, rows = []; out.set(Math.cos(turn), 0, Math.sin(turn)); side.set(-Math.sin(turn), 0, Math.cos(turn)); v.set(0, y, 0).addScaledVector(out, 0.03);
    for (let i = 0; i <= steps; i++) {
      const u = i / steps, wide = broad * (1 - taper * u), a = pitch - droop * u, row = []; if (i) v.addScaledVector(out, Math.cos(a) * long / steps).setY(v.y + Math.sin(a) * long / steps);
      lift.set(0, Math.cos(a), 0).addScaledVector(out, -Math.sin(a));
      for (const w of [-1, 0, 1]) { // the sides hang from the stem, one more than the other
        q.copy(v).addScaledVector(side, w * wide * 0.5 * long).addScaledVector(lift, -Math.abs(w) * wide * long * 0.17 + w * roll * wide * long * 0.4);
        const soft = new THREE.Vector3(q.x, 0.28 * FIR.wide, q.z).normalize().lerp(lift, 0.45).addScaledVector(side, w * 0.25).normalize(); // lit as one soft shape, half and half
        row.push(put(q, soft, half + (0.012 + 0.976 * u) * 0.5, 0.75 + flip * w * 0.185, dark * (0.42 + 0.58 * Math.min(1, u * 1.5))));
      }
      rows.push(row);
    }
    for (let i = 0; i < steps; i++) for (let k = 0; k < 2; k++) { const [a, b, c, d] = [rows[i][k], rows[i][k + 1], rows[i + 1][k], rows[i + 1][k + 1]]; index.push(a, b, c, b, d, c); }
  };
  for (let k = 0; k < rings; k++) {
    const t = k / (rings - 1), y = 0.42 + 4.08 * t ** 0.86, many = Math.max(4, Math.round((far > 1 ? 4.6 : far ? 5.4 : 7.4) - (far ? 1.6 : 2.4) * t)), reach = (1.42 * (1 - t) ** 0.86 + 0.2) * slim;
    for (let i = 0; i < many; i++) {
      const turn = k * 2.4 + (i + 0.55 * (rand() - 0.5)) / many * 6.283, long = reach * (0.8 + 0.36 * rand()) * (1 + 0.1 * Math.sin(turn - lop));
      bough(y + (rand() - 0.5) * 0.16, turn, long, -0.12 + 0.62 * t ** 1.6 + 0.2 * (rand() - 0.5), 0.75 - 0.3 * t, (far > 1 ? 1.75 : far ? 1.15 : 0.92) + 0.25 * t, 0.62 + 0.38 * t);
    }
  }
  for (let i = 0; i < 3; i++) bough(4.32, i * 2.1 + lop, 0.5, 1.555, 0, 0.17, 1, 0.8); // the leader at the very top
  // the trunk, and the dark inside of the tree so that you do not see through it
  const cone = (y0, y1, r0, r1, sides, dark, spot) => { const at = pos.length / 3; for (let i = 0; i <= sides; i++) { const a = i / sides * 6.283; out.set(Math.cos(a), 0.2, Math.sin(a)); put(v.set(r0 * Math.cos(a), y0, r0 * Math.sin(a)), out, spot[0], spot[1], dark); put(v.set(r1 * Math.cos(a), y1, r1 * Math.sin(a)), out, spot[0], spot[1], dark); } for (let i = 0; i < sides; i++) index.push(at + i * 2, at + i * 2 + 1, at + i * 2 + 2, at + i * 2 + 1, at + i * 2 + 3, at + i * 2 + 2); };
  cone(-0.5, 4.2, 0.11, 0.02, far ? 4 : 7, 1, [-1, 0]); cone(0.62, 4.1, 0.5 * slim, 0.05, far ? 5 : 8, 0.3, [-2, 0]);
  const g = new THREE.BufferGeometry(); for (const [name, list, size] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2], ['color', shade, 3]]) g.setAttribute(name, new THREE.Float32BufferAttribute(list, size)); g.setIndex(index); return g;
}

export const MANY = 9;                 // firs that shake, or have lost their snow, at one time: the last ones touched
const SHAKE = { value: Array.from({ length: MANY }, () => new THREE.Vector4(1e6, 1e6, 0, 0)) }, BARE = { value: new Float32Array(MANY) }; // where it stands, how far its top is bent over; how much of its snow is gone

/** To the beat of the music (hud/Bop.js): how far the top leans (x, z in the world, m), how much lower it is. */
export const BOP = { value: new THREE.Vector4() };
/** Bends with the wind, more the higher up, each in its own time, and with whatever ran into it. */
const SWAY = `
  uniform vec4 uBop, uWind, uShake[${MANY}]; uniform float uBare[${MANY}]; varying float vBare;
  vec3 swayed(vec3 p, mat4 at) {
    vec3 root = (modelMatrix * at[3]).xyz; float t = uWind.w, v = length(uWind.xz), h = max(p.y, 0.0) / 5.0, own = dot(root.xz, vec2(0.13, 0.17)) ; vec2 way = v > 0.01 ? uWind.xz / v : vec2(1.0, 0.0), move = vec2(0.0); vBare = 0.0;
    float hard = 1.0 - exp(-v / 5.0), gust = 0.5 + 0.5 * sin(own * 0.6 - t * 0.9);
    move += way * h * h * hard * (0.22 * gust + 0.13 * sin(t * 2.1 + own * 9.0) * (0.4 + gust)) + vec2(-way.y, way.x) * h * h * hard * 0.07 * sin(t * 1.7 + own * 13.0);
    for (int i = 0; i < ${MANY}; i++) if (abs(root.x - uShake[i].x) + abs(root.z - uShake[i].y) < 0.1) { move += uShake[i].zw * pow(h, 1.4); vBare = uBare[i]; }
    float lively = 0.75 + 0.5 * fract(own * 7.3); move += uBop.xy * lively * length(at[0].xyz) * h * h;
    float bough = length(p.xz); vec3 o = vec3(move.x, 0.0, move.y); mat3 m = mat3(at); o = transpose(m) * o / dot(m[0], m[0]);
    o.y += bough * bough * (0.035 * hard * sin(t * 5.3 + own * 20.0 + atan(p.z, p.x) * 2.0 + p.y * 3.0) - 0.10 * length(o.xz)); // the tips of the branches nod
    o.y -= p.y * uBop.z * lively; o.xz += p.xz * uBop.z * lively * 0.9; o.y -= bough * bough * uBop.z * 0.6; // down on the beat, and wider
    return p + o;
  }`;

/** What the firs of the run she is on are dyed (Moods.js): the needles, not the snow on them. */
export const TINT = { value: new THREE.Vector4(1, 1, 1, 0) };
let made = null;
export function firMaterial() {
  if (made) return made;
  const map = new THREE.Texture(); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4; map.generateMipmaps = true; map.minFilter = THREE.LinearMipmapLinearFilter;
  const mat = made = new THREE.MeshStandardMaterial({ map, vertexColors: true, roughness: 0.9, side: THREE.DoubleSide, alphaTest: 0.42, alphaToCoverage: true });
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uWind = WIND; sh.uniforms.uBop = BOP; sh.uniforms.uShake = SHAKE; sh.uniforms.uBare = BARE; sh.uniforms.uTint = TINT;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\n${SWAY}`).replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\n transformed = swayed(transformed, instanceMatrix);\n#endif');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vBare; uniform vec4 uTint;')
      .replace('#include <map_fragment>', `
        vec4 leaf = texture2D(map, vMapUv);
        if (vBare > 0.0) { float snowy = smoothstep(0.05, 0.22, min(leaf.r, min(leaf.g, leaf.b))), keeps = step(0.80, fract(sin(dot(floor(vMapUv * 34.0), vec2(12.99, 78.23))) * 43758.5)); leaf.rgb = mix(leaf.rgb, vec3(0.022, 0.062, 0.036) + 0.035 * leaf.rgb, snowy * vBare * (1.0 - 0.8 * keeps)); }
        if (uTint.w > 0.0) { float white = smoothstep(0.30, 0.85, min(leaf.r, min(leaf.g, leaf.b))), l = dot(leaf.rgb, vec3(0.3, 0.6, 0.1)); leaf.rgb = mix(leaf.rgb, uTint.rgb * (0.09 + 1.35 * l), uTint.w * (1.0 - white)); }
        diffuseColor *= leaf;`)
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n reflectedLight.directDiffuse *= vec3(0.72, 0.70, 0.74);'); // as calm.js has it
  };
  mat.customProgramCacheKey = () => 'fir'; mat.userData.skin = true; // calm.js is to leave it alone
  return mat;
}

/** `src`: the picture of the branches (assets/textures/fir.webp). */
export function dressFirs(src) { const { map } = firMaterial(), img = new Image(); img.onload = () => { map.image = img; map.needsUpdate = true; }; img.src = src; }

export const standing = (m) => ({ m, x: m.elements[12], y: m.elements[13], z: m.elements[14], s: Math.hypot(m.elements[0], m.elements[1], m.elements[2]), near: false });
/** Many firs, drawn whole near the camera and simply further off. `thrifty`: a whole hillside of them, simpler still in the distance. */
export class Forest {
  constructor(parent, most) {
    const mat = firMaterial(); this.parent = parent; this.at = []; this.eye = new THREE.Vector3(1e9, 0, 0); this.way = new THREE.Vector3();
    this.kinds = Array.from({ length: KINDS }, (_, k) => [0, 1, 2].map((far) => { const m = new THREE.InstancedMesh(firGeometry(k + 1, far), mat, Math.ceil(most / KINDS) + 1); m.castShadow = !far; m.receiveShadow = true; m.frustumCulled = false; m.count = 0; parent.add(m); return m; }));
  }
  /** `list`: matrices. */
  set(list) { this.show(list.map(standing)); }
  /** The same for firs that come and go: a list of what `set` makes of a matrix. */
  show(list) { this.at = list; this.eye.set(1e9, 0, 0); }
  /** Something at `p` moving at `v`, both in the world, with this much room round it: the firs it has just got into. */
  touch(p, v, room = 0.25) {
    const o = this.parent.position, x = p.x - o.x, y = p.y - o.y, z = p.z - o.z, hit = [];
    for (const t of this.at) {
      if (t.gone || Math.abs(t.x - x) > 3 || Math.abs(t.z - z) > 3) { t.in = false; continue; }
      const high = (y + 0.9 - t.y) / (5 * t.s), near = high > -0.2 && high < 1 && Math.hypot(t.x - x, t.z - z) < 1.3 * t.s * (1 - Math.max(0, high)) + room;
      if (near && !t.in && Math.hypot(v.x, v.z) > 0.8) hit.push(t); t.in = near;
    }
    return hit;
  }
  /** The wind of something fast going by: the ones it has just passed, once each. Their snow stays on. */
  breeze(p, v, room = 5) {
    const o = this.parent.position, fast = Math.hypot(v.x, v.z); if (fast < 11) return;
    for (const t of this.at) {
      const dx = t.x + o.x - p.x, dz = t.z + o.z - p.z; if (t.gone || Math.abs(dx) > room || Math.abs(dz) > room) { t.blown = false; continue; }
      const d = Math.hypot(dx, dz); if (t.blown || d > room || dx * v.x + dz * v.z > 0) continue; t.blown = true; const k = 0.055 * (1 - 0.6 * d / room);
      shaken.push(t.x + o.x, t.z + o.z, v.x * k + dx / d * 0.5, v.z * k + dz / d * 0.5, 0);
    }
  }
  /** The one that stands at x, z (in the world) is no longer there. Returns the matrix it had, in the world, and which of the firs it was. */
  fell(x, z) {
    const o = this.parent.position; let j = -1, near = 0.5; this.at.forEach((t, i) => { const d = Math.hypot(t.x + o.x - x, t.z + o.z - z); if (!t.gone && d < near) { near = d; j = i; } }); if (j < 0) return null;
    const t = this.at[j]; t.gone = true; this.eye.set(1e9, 0, 0); return { m: t.m.clone().premultiply(new THREE.Matrix4().makeTranslation(o)), kind: (t.i ?? j) % KINDS };
  }
  /** All of them again. */
  mend() { for (const t of this.at) t.gone = false; this.eye.set(1e9, 0, 0); }
  /** Give it a push: `x`, `z` m/s at the top. `bare`: how much of its snow comes off. */
  shake(t, x, z, bare) { const o = this.parent.position; shaken.push(t.x + o.x, t.z + o.z, x, z, bare); return { x: t.x + o.x, y: t.y + o.y, z: t.z + o.z, s: t.s }; }
  /** `lite`: for a phone, only those in the picture, and fewer with all their branches. */
  update(camera, lite = false) {
    const eye = _eye.copy(camera.position).sub(this.parent.position); // the parent stands straight
    const way = lite ? camera.getWorldDirection(_way) : null, turned = lite !== this.lite || (lite && way.dot(this.way) < TURN);
    if (!turned && this.eye.distanceToSquared(eye) < (this.thrifty ? 20 : 4)) return; this.eye.copy(eye); this.lite = lite; const near = lite ? 15 : NEAR; let wide = -2;
    if (lite) { this.way.copy(way); const v = Math.tan(camera.fov * Math.PI / 360); wide = Math.cos(Math.min(3, Math.atan(v * Math.hypot(1, camera.aspect)) + 0.2)); }
    for (const k of this.kinds) for (const m of k) m.count = 0;
    this.at.forEach((t, j) => { if (t.gone) return; const i = t.i ?? j; const d = Math.hypot(t.x - eye.x, t.y - eye.y, t.z - eye.z); if (lite && d > ROUND && (d > FAR || (t.x - eye.x) * way.x + (t.y - eye.y) * way.y + (t.z - eye.z) * way.z < wide * d)) return; t.near = d < near + (t.near ? KEEP : 0); const mesh = this.kinds[i % KINDS][t.near ? 0 : (lite && d > 70) || (this.thrifty && d > 95) ? 2 : 1]; if (mesh.count < mesh.instanceMatrix.count) mesh.setMatrixAt(mesh.count++, t.m); });
    for (const k of this.kinds) for (const m of k) { m.visible = m.count > 0; m.instanceMatrix.needsUpdate = true; }
  }
}

/** The firs that have been pushed: each swings on its own until it is still again. */
export class Shaken {
  constructor() { this.list = []; }
  push(x, z, vx, vz, bare) {
    let s = this.list.find((o) => Math.abs(o.x - x) + Math.abs(o.z - z) < 0.1); if (s) this.list.splice(this.list.indexOf(s), 1); else s = { x, z, dx: 0, dz: 0, vx: 0, vz: 0, bare: 0, want: 0 };
    s.vx += vx; s.vz += vz; s.want = Math.min(1, Math.max(s.want, bare)); this.list.push(s); if (this.list.length > MANY) { const i = this.list.findIndex((o) => o !== s && o.want < 0.05); this.list.splice(i < 0 ? 0 : i, 1); } // rather one that still has its snow
  }
  clear() { this.list.length = 0; this.write(); }
  update(dt) {
    for (const s of this.list) {
      for (let left = Math.min(dt, 0.1); left > 1e-6; left -= 1 / 120) { const h = Math.min(left, 1 / 120), k = Math.exp(-2.2 * h); s.vx = (s.vx - 70 * s.dx * h) * k; s.vz = (s.vz - 70 * s.dz * h) * k; s.dx += s.vx * h; s.dz += s.vz * h; }
      const far = Math.hypot(s.dx, s.dz); if (far > 0.75) { s.dx *= 0.75 / far; s.dz *= 0.75 / far; } s.bare += (s.want - s.bare) * (1 - Math.exp(-3.5 * dt));
    }
    this.write();
  }
  write() { SHAKE.value.forEach((v, i) => { const s = this.list[i]; if (s) v.set(s.x, s.z, s.dx, s.dz); else v.set(1e6, 1e6, 0, 0); BARE.value[i] = s?.bare ?? 0; }); }
}
export const shaken = new Shaken();
