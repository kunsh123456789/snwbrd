import * as THREE from 'three';
import { HAZE_GLSL } from './Scenery.js';

const NEAR = 48, KEEP = 6;      // m: nearer than this a tree has all its branches; it keeps them a little longer once it has them
const KINDS = 4, _eye = new THREE.Vector3();
export const FIR = { tall: 5, wide: 1.5 }; // m, at size 1: what the solid parts and the shadows on the hill go by

/** A fir: a trunk with branches in rings, each a bent sheet with a picture of a branch on it (tools/fir_bough.py). `far`: fewer and broader ones. */
export function firGeometry(seed, far = false) {
  let n = seed * 7919 + 17; const rand = () => (n = (n * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 9; i++) rand();
  const pos = [], nor = [], uv = [], shade = [], index = [], v = new THREE.Vector3(), q = new THREE.Vector3(), out = new THREE.Vector3(), side = new THREE.Vector3(), lift = new THREE.Vector3();
  const lop = rand() * 6.28, rings = far ? 12 : 18, slim = 0.86 + 0.24 * rand();
  const put = (p, m, a, b, s) => { pos.push(p.x, p.y, p.z); nor.push(m.x, m.y, m.z); uv.push(a, b); shade.push(s, s, s); return pos.length / 3 - 1; };
  const bough = (y, turn, long, pitch, droop, broad, dark, taper = 0) => {
    const steps = far ? 2 : 3, half = rand() < 0.5 ? 0 : 0.5, flip = rand() < 0.5 ? 1 : -1, roll = (rand() - 0.5) * 0.7, rows = []; out.set(Math.cos(turn), 0, Math.sin(turn)); side.set(-Math.sin(turn), 0, Math.cos(turn)); v.set(0, y, 0).addScaledVector(out, 0.03);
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
    const t = k / (rings - 1), y = 0.42 + 4.08 * t ** 0.86, many = Math.max(4, Math.round((far ? 5.4 : 7.4) - (far ? 1.6 : 2.4) * t)), reach = (1.42 * (1 - t) ** 0.86 + 0.2) * slim;
    for (let i = 0; i < many; i++) {
      const turn = k * 2.4 + (i + 0.55 * (rand() - 0.5)) / many * 6.283, long = reach * (0.8 + 0.36 * rand()) * (1 + 0.1 * Math.sin(turn - lop));
      bough(y + (rand() - 0.5) * 0.16, turn, long, -0.12 + 0.62 * t ** 1.6 + 0.2 * (rand() - 0.5), 0.75 - 0.3 * t, (far ? 1.15 : 0.92) + 0.25 * t, 0.62 + 0.38 * t);
    }
  }
  for (let i = 0; i < 3; i++) bough(4.32, i * 2.1 + lop, 0.5, 1.555, 0, 0.17, 1, 0.8); // the leader at the very top
  // the trunk, and the dark inside of the tree so that you do not see through it
  const cone = (y0, y1, r0, r1, sides, dark, spot) => { const at = pos.length / 3; for (let i = 0; i <= sides; i++) { const a = i / sides * 6.283; out.set(Math.cos(a), 0.2, Math.sin(a)); put(v.set(r0 * Math.cos(a), y0, r0 * Math.sin(a)), out, spot[0], spot[1], dark); put(v.set(r1 * Math.cos(a), y1, r1 * Math.sin(a)), out, spot[0], spot[1], dark); } for (let i = 0; i < sides; i++) index.push(at + i * 2, at + i * 2 + 1, at + i * 2 + 2, at + i * 2 + 1, at + i * 2 + 3, at + i * 2 + 2); };
  cone(-0.5, 4.2, 0.11, 0.02, far ? 4 : 7, 1, [-1, 0]); cone(0.62, 4.1, 0.5 * slim, 0.05, far ? 5 : 8, 0.3, [-2, 0]);
  const g = new THREE.BufferGeometry(); for (const [name, list, size] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2], ['color', shade, 3]]) g.setAttribute(name, new THREE.Float32BufferAttribute(list, size)); g.setIndex(index); return g;
}

let made = null;
export function firMaterial() {
  if (made) return made;
  const map = new THREE.Texture(); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4; map.generateMipmaps = true; map.minFilter = THREE.LinearMipmapLinearFilter;
  const mat = made = new THREE.MeshStandardMaterial({ map, vertexColors: true, roughness: 0.9, side: THREE.DoubleSide, alphaTest: 0.42, alphaToCoverage: true });
  mat.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\n${HAZE_GLSL}`)
      .replace('#include <map_fragment>', `
        vec2 leaf = vMapUv; float bare = 0.0;
        if (leaf.x < -0.5) { bare = 1.0; diffuseColor.rgb *= leaf.x < -1.5 ? vec3(0.020, 0.040, 0.026) : vec3(0.085, 0.055, 0.040); }
        else {
          if (!gl_FrontFacing) leaf.y -= 0.5; // from below there is no snow on it
          vec4 t = texture2D(map, leaf); vec2 fine = fwidth(vMapUv) * 1024.0;
          t.a *= 1.0 + 0.22 * max(0.0, log2(max(fine.x, fine.y))); // the needles do not thin out with distance
          diffuseColor *= vec4(t.rgb, min(t.a, 1.0));
        }`)
      .replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;') // the soft shape, whichever way the sheet faces
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        #if NUM_DIR_LIGHTS > 0
          // Sun behind the tree comes through at the edges: green through needles, warm through snow.
          float into = pow(max(dot(normalize(-vViewPosition), directionalLights[0].direction), 0.0), 5.0) * (1.0 - bare);
          reflectedLight.directDiffuse += into * 0.10 * vColor.r * directionalLights[0].color * diffuseColor.rgb;
        #endif
        float up = clamp(0.5 + 0.5 * (vec4(normal, 0.0) * viewMatrix).y, 0.0, 1.0); reflectedLight.indirectDiffuse *= 0.62 + 0.5 * up;`)
      .replace('#include <fog_fragment>', `gl_FragColor.rgb = mix(gl_FragColor.rgb, hazeColor(normalize((vec4(-vViewPosition, 0.0) * viewMatrix).xyz)), 1.0 - exp(-pow(length(vViewPosition) / 1500.0, 1.4)));`);
  };
  mat.customProgramCacheKey = () => 'fir';
  return mat;
}

/** `src`: the picture of the branches (assets/textures/fir.webp). */
export function dressFirs(src) { const { map } = firMaterial(), img = new Image(); img.onload = () => { map.image = img; map.needsUpdate = true; }; img.src = src; }

/** Many firs, drawn whole near the camera and simply further off. */
export class Forest {
  constructor(parent, most) {
    const mat = firMaterial(); this.parent = parent; this.at = []; this.eye = new THREE.Vector3(1e9, 0, 0);
    this.kinds = Array.from({ length: KINDS }, (_, k) => [false, true].map((far) => { const m = new THREE.InstancedMesh(firGeometry(k + 1, far), mat, Math.ceil(most / KINDS)); m.castShadow = !far; m.receiveShadow = true; m.frustumCulled = false; m.count = 0; parent.add(m); return m; }));
  }
  /** `list`: matrices. */
  set(list) { this.at = list.map((m) => ({ m, x: m.elements[12], y: m.elements[13], z: m.elements[14], near: false })); this.eye.set(1e9, 0, 0); }
  update(camera) {
    const eye = _eye.copy(camera).sub(this.parent.position); // the parent stands straight
    if (this.eye.distanceToSquared(eye) < 4) return; this.eye.copy(eye);
    for (const k of this.kinds) for (const m of k) m.count = 0;
    this.at.forEach((t, i) => { const d = Math.hypot(t.x - eye.x, t.y - eye.y, t.z - eye.z); t.near = d < NEAR + (t.near ? KEEP : 0); const mesh = this.kinds[i % KINDS][t.near ? 0 : 1]; mesh.setMatrixAt(mesh.count++, t.m); });
    for (const k of this.kinds) for (const m of k) { m.visible = m.count > 0; m.instanceMatrix.needsUpdate = true; }
  }
}
