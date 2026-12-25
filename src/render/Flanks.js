import * as THREE from 'three';
import { Forest, FIR, standing } from './Trees.js';
import { noise } from '../wild/land.js';
import { SUN } from './Scenery.js';

/**
 * The forest on the hill's own flanks, on both sides of the piste behind the lifts: thick here, open there. Nobody can ride in it, it is there
 * to be seen. Where its shade falls on the snow is drawn once, tree by tree, into a picture that the mountains' shader reads (Scenery.js).
 */
const FROM = 64.5, WIDE = 74, TOP = 16, END = 728, CELL = 4.7;  // m from the middle where it begins (the lifts run at 57), how wide it is; from where to where down the hill; one fir at most in a square of so many
const STEP = 0.5, X = 150;                                       // m to a dot of the picture of its shade, and half as far as that goes across
export const SHADE = { x: X, z0: 0, z1: 744 };
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** Where the firs stand: { x, z, size, turn }. The same every time. */
export function flankFirs() {
  let n = 90721; const rand = () => (n = (n * 16807) % 2147483647) / 2147483647, out = [];
  for (const side of [-1, 1]) for (let z = TOP; z < END; z += CELL) for (let d = 0; d < WIDE; d += CELL) {
    const x = side * (FROM + d + CELL * 0.8 * rand()), at = z + CELL * 0.8 * rand(), dice = rand(), big = rand(), turn = rand() * 6.283;
    const grove = noise(x, at, 120, 201) + 0.45 * noise(x, at, 34, 202), thick = smooth(-0.24, 0.02, grove) * (0.6 + 0.4 * smooth(0, 14, d)) * (1 - smooth(700, END, at));
    if (dice < 0.80 * thick) out.push({ x, z: at, size: 1.15 + 1.5 * big ** 1.3 * (0.5 + 0.5 * thick) + 0.35 * smooth(4, 34, d), turn });
  }
  return out;
}

/** The shade they throw: `high(x, z)` is the ground. One number for every half metre, 0 to 255. */
export function flankShade(firs, high) {
  const w = Math.round(2 * X / STEP), h = Math.round((SHADE.z1 - SHADE.z0) / STEP), data = new Uint8Array(w * h), flat = Math.hypot(SUN.x, SUN.z), dx = -SUN.x / flat, dz = -SUN.z / flat, rise = SUN.y / flat;
  for (const f of firs) {
    const tall = FIR.tall * f.size, wide = 1.15 * f.size;
    for (let s = 0; s < 60; s += STEP) {
      const x = f.x + dx * s, z = f.z + dz * s, up = s * rise + high(x, z) - f.y; if (up > tall) break; // this much of the way up it the sun goes by just over the snow here
      const r = Math.max(0.3, wide * (1 - Math.max(up, 0) / tall)), n = Math.ceil(r / STEP) + 1, i0 = Math.round((x + X) / STEP), j0 = Math.round((z - SHADE.z0) / STEP);
      for (let j = Math.max(0, j0 - n); j <= Math.min(h - 1, j0 + n); j++) for (let i = Math.max(0, i0 - n); i <= Math.min(w - 1, i0 + n); i++) {
        const d = Math.hypot(i * STEP - X - x, j * STEP + SHADE.z0 - z), v = 235 * (1 - smooth(r * 0.55, r + 0.45, d)) * (1 - 0.45 * s / 60), k = j * w + i; if (v > data[k]) data[k] = v;
      }
    }
  }
  return { data, w, h };
}

export class Flanks {
  constructor(scene, scenery) { this.scenery = scenery; this.group = new THREE.Group(); this.group.visible = false; scene.add(this.group); }
  /** They are planted when they are first wanted: on a phone never. */
  plant() {
    this.tried = true; const high = this.scenery.flanks(); if (!high) return; const firs = flankFirs(), o = new THREE.Object3D();
    this.list = firs.map((f) => { f.y = high(f.x, f.z); o.position.set(f.x, f.y - 0.3 - 0.1 * f.size, f.z); o.rotation.set(0, f.turn, 0); o.scale.set(f.size * 0.94, f.size, f.size * 0.94); o.updateMatrix(); return standing(o.matrix.clone()); });
    this.forest = new Forest(this.group, firs.length); this.forest.thrifty = true; this.forest.show(this.list);
    const { data, w, h } = flankShade(firs, high), t = new THREE.DataTexture(data, w, h, THREE.RedFormat, THREE.UnsignedByteType); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.unpackAlignment = 1; t.needsUpdate = true; this.scenery.firs.value = t;
  }
  /** Before every picture. When she is out in the wild the hill's flanks are not there, nor is this. */
  update(camera, lite) {
    const on = !lite && this.scenery.stones.visible; if (on && !this.tried) this.plant();
    this.group.visible = on && !!this.forest; this.scenery.wooded.value = +this.group.visible; if (this.group.visible) this.forest.update(camera);
  }
}
