import * as THREE from 'three';

/** Of her body: which bones are written down. Her fingers and her hair are not. */
export const BONES = ['hips', 'spine', 'chest', 'neck', 'head', ...['L', 'R'].flatMap((s) => ['shoulder', 'upper_arm', 'forearm', 'thigh', 'shin', 'foot'].map((b) => b + s))];
export const WAY = 0.05, POSE = 0.1; // s from one place to the next, and from one pose to the next
const MOST = 240;                     // s: nobody races a ghost that slow
const ROOT = 17, BODY = 12 + 4 * (BONES.length + 1); // bytes: where the board is and how it lies; the whole of her, turned (a flip), her hips, and every bone
const FAR = 2 ** 23 - 1, clamp = (x, m) => Math.max(-m, Math.min(m, Math.round(x)));
const _a = new THREE.Quaternion(), _b = new THREE.Quaternion();

const pack = (bytes) => { let s = ''; for (let i = 0; i < bytes.length; i += 4096) s += String.fromCharCode(...bytes.subarray(i, i + 4096)); return btoa(s); };
const unpack = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

/** What `Tape` keeps of a body and gives back: `frame` is all of her about the board, `hips` how far they are from where they belong. */
export const body = () => ({ at: new THREE.Vector3(), turn: new THREE.Quaternion(), hips: new THREE.Vector3(), bones: BONES.map(() => new THREE.Quaternion()) });

/** One ride written down: where she was twenty times a second, and how she held herself ten times. Knows nothing about the page or the model. */
export class Tape {
  constructor() { this.way = new Uint8Array(ROOT * 1200); this.poses = new Uint8Array(BODY * 600); this.n = this.m = 0; this.time = 0; }
  get full() { return this.n * WAY > MOST; }
  room(name, need) { if (this[name].length >= need) return; const was = this[name]; this[name] = new Uint8Array(Math.max(need, was.length * 2)); this[name].set(was); }

  /** Is the next one due at `t` s? */
  wantsWay(t) { return !this.full && t >= this.n * WAY - 1e-6; }
  wantsPose(t) { return !this.full && t >= this.m * POSE - 1e-6; }
  addWay(p, q) {
    this.room('way', (this.n + 1) * ROOT); const d = new DataView(this.way.buffer), at = this.n++ * ROOT;
    [p.x, p.y, p.z].forEach((x, i) => { const v = clamp(x * 1000, FAR); d.setInt16(at + 3 * i, v >> 8); d.setUint8(at + 3 * i + 2, v & 255); });
    [q.x, q.y, q.z, q.w].forEach((x, i) => d.setInt16(at + 9 + 2 * i, clamp(x * 32767, 32767)));
  }
  addPose(b) {
    this.room('poses', (this.m + 1) * BODY); const d = new DataView(this.poses.buffer), at = this.m++ * BODY;
    [b.at.x, b.at.y, b.at.z].forEach((x, i) => d.setInt16(at + 2 * i, clamp(x * 1000, 32767)));
    [b.hips.x, b.hips.y, b.hips.z].forEach((x, i) => d.setInt16(at + 6 + 2 * i, clamp(x * 5000, 32767)));
    [b.turn, ...b.bones].forEach((q, k) => [q.x, q.y, q.z, q.w].forEach((x, i) => d.setInt8(at + 12 + 4 * k + i, clamp(x * 127, 127))));
  }

  place(i, p, q) {
    const d = new DataView(this.way.buffer, this.way.byteOffset), at = Math.min(i, this.n - 1) * ROOT, num = (k) => ((d.getInt16(at + 3 * k) << 8) | d.getUint8(at + 3 * k + 2)) / 1000;
    p.set(num(0), num(1), num(2)); if (q) q.set(...[0, 1, 2, 3].map((k) => d.getInt16(at + 9 + 2 * k))).normalize();
  }
  /** Where she was at `t` s, in between as well. */
  at(t, p, q) {
    const u = Math.max(0, Math.min(this.n - 1, t / WAY)), i = Math.floor(u), k = u - i; this.end ??= new THREE.Vector3();
    this.place(i, p, q); if (k < 1e-4) return; this.place(i + 1, this.end, _b); p.lerp(this.end, k); q.slerp(_b, k);
  }
  /** And how she held herself. `b`: a `body()`, filled in. */
  pose(t, b) {
    if (!this.m) return; const u = Math.max(0, Math.min(this.m - 1, t / POSE)), i = Math.floor(u), k = u - i, d = new DataView(this.poses.buffer, this.poses.byteOffset), one = i * BODY, two = Math.min(i + 1, this.m - 1) * BODY;
    const mix = (get) => get(one) * (1 - k) + get(two) * k;
    b.at.set(...[0, 1, 2].map((j) => mix((at) => d.getInt16(at + 2 * j)) / 1000)); b.hips.set(...[0, 1, 2].map((j) => mix((at) => d.getInt16(at + 6 + 2 * j)) / 5000));
    [b.turn, ...b.bones].forEach((q, j) => { const get = (o, at) => o.set(...[0, 1, 2, 3].map((c) => d.getInt8(at + 12 + 4 * j + c))).normalize(); get(q, one).slerp(get(_a, two), k); });
  }
  /** The moment she first got as far down as `z`, or null if she never did. */
  when(z) {
    if (!this.far) { const p = new THREE.Vector3(); let top = -Infinity; this.far = Float32Array.from({ length: this.n }, (_, i) => { this.place(i, p); return top = Math.max(top, p.z); }); }
    const f = this.far; if (!this.n || z > f[this.n - 1]) return null; let a = 0, b = this.n - 1; while (a < b) { const m = (a + b) >> 1; if (f[m] < z) a = m + 1; else b = m; }
    return a ? (a - 1 + (z - f[a - 1]) / Math.max(1e-6, f[a] - f[a - 1])) * WAY : 0;
  }

  /** To put away and get back. `of`: which hill it was, so that it is not run on another. */
  save(of) { return { v: 1, of, time: this.time, way: pack(this.way.subarray(0, this.n * ROOT)), poses: pack(this.poses.subarray(0, this.m * BODY)) }; }
  static load(d, of) {
    try {
      if (d?.v !== 1 || d.of !== of || !(d.time > 0)) return null;
      const t = new Tape(); t.way = unpack(d.way); t.poses = unpack(d.poses); t.n = t.way.length / ROOT; t.m = t.poses.length / BODY; t.time = d.time;
      return Number.isInteger(t.n) && Number.isInteger(t.m) && t.n > 20 && t.m > 10 ? t : null;
    } catch { return null; }
  }
}
