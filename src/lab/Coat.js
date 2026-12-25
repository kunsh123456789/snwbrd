import { LITE } from '../render/Lite.js';
import * as THREE from 'three';
import data from '../../assets/models/lily_coat.json' with { type: 'json' };
import { Cloth } from './Cloth.js';
import { brush, outline } from '../wardrobe/painted.js';

const M = 1e-4, THICK = 0.0032, SKIN = 0.007; // m: what the file counts in; half as thick as it is; how far off her it stays
const _v = new THREE.Vector3(), _m = new THREE.Matrix4(), _w = new THREE.Matrix4(), _c = new THREE.Color();
/** Her, as round bars, in the pose she is modelled in: [bone, from, to, radius]. Those of her left side are her right side's too. */
const HER = [
  ['hips', [-0.06, 0.86, -0.030], [0.06, 0.86, -0.030], 0.134], ['hips', [-0.055, 0.93, -0.030], [0.055, 0.93, -0.030], 0.135], ['hips', [-0.035, 1.02, -0.018], [0.035, 1.02, -0.018], 0.106], ['spine', [-0.012, 1.1, 0], [0.012, 1.1, 0], 0.08], ['spine', [-0.015, 1.17, 0], [0.015, 1.17, 0], 0.08],
  ['chest', [-0.028, 1.25, 0], [0.028, 1.25, 0], 0.092], ['chest', [-0.045, 1.33, 0.012], [0.045, 1.33, 0.012], 0.1], ['chest', [-0.06, 1.39, 0], [0.06, 1.39, 0], 0.092], ['chest', [-0.12, 1.43, 0], [0.12, 1.43, 0], 0.055],
  ['thighL', [0.09, 0.88, 0], [0.102, 0.7, 0], 0.098], ['thighL', [0.102, 0.7, 0], [0.114, 0.5, 0], 0.07], ['shinL', [0.114, 0.5, 0], [0.13, 0.32, 0.01], 0.064], ['shinL', [0.13, 0.32, 0.01], [0.14, 0.1, 0.01], 0.058],
  ['upper_armL', [0.18, 1.408, 0], [0.443, 1.38, -0.012], 0.052], ['forearmL', [0.443, 1.38, -0.012], [0.69, 1.353, 0], 0.045], ['handL', [0.705, 1.352, 0], [0.8, 1.31, 0], 0.036],
].flatMap(([bone, a, b, r]) => (bone.endsWith('L') ? [[bone, a, b, r], [bone.replace(/L$/, 'R'), [-a[0], a[1], a[2]], [-b[0], b[1], b[2]], r]] : [[bone, a, b, r]]));

/**
 * Her lab coat, slipped off her shoulders. Cut, sewn and dropped on her in Blender (tools/lab_coat.py); from there it is cloth, hanging from her upper arms and her cuffs, lying on whatever she sits on.
 * Made while she sits in the pose it was dropped on her in.
 */
export class Coat {
  constructor(group, skin) {
    this.group = group; const at = data.at.map((n) => n * M), cut = data.cut.map((n) => n * M), n = at.length / 3, { kind, row } = data;
    this.cloth = new Cloth({ at, cut, quads: data.quads, held: data.pins, behind: Uint8Array.from({ length: n }, (_, i) => +(kind[i] === 'b' && cut[3 * i + 2] < -0.05 && Math.abs(cut[3 * i]) < 0.15)) }); this.home = Float32Array.from(at); this.bones = Object.fromEntries(skin.skeleton.bones.map((b) => [b.name.replace('.', ''), b])); this.held = new Uint8Array(n); for (const i of data.pins) this.held[i] = 1;
    group.updateWorldMatrix(true, true); const own = group.matrixWorld.clone().invert(), local = (name) => _m.multiplyMatrices(own, this.bones[name].matrixWorld).invert().clone(), ways = new Map(), way = (name) => { if (!ways.has(name)) ways.set(name, local(name)); return ways.get(name); };
    // what each point goes with, when she is put somewhere else at once; the sleeves always keep to her arms a little
    this.goes = Array.from({ length: n }, (_, i) => { const s = kind[i], name = s === 'b' ? (this.held[i] ? `upper_arm${at[3 * i] > 0 ? 'L' : 'R'}` : row[i] > 0.62 ? 'chest' : 'hips') : `${row[i] < 0.42 ? 'upper_arm' : 'forearm'}${s}`; const arm = s === 'b' ? (this.held[i] ? (at[3 * i] > 0 ? 1 : 2) : 0) : s === 'L' ? 1 : 2; return { bone: this.bones[name], top: arm, much: s === 'b' ? 1 : Math.max(0, 1 - row[i] / 0.9), at: new THREE.Vector3().fromArray(at, 3 * i).applyMatrix4(way(name)) }; });
    this.sleeve = [...kind].flatMap((s, i) => (s === 'b' || this.held[i] ? [] : [i])); this.want = new Float32Array(at); this.last = new Float32Array(at);
    const inverse = (name) => skin.skeleton.boneInverses[skin.skeleton.bones.indexOf(this.bones[name])];
    this.rods = HER.map(([name, a, b, r]) => ({ bone: this.bones[name], p: new THREE.Vector3(...a).applyMatrix4(inverse(name)), q: new THREE.Vector3(...b).applyMatrix4(inverse(name)), f: /hips|spine|chest/.test(name) && new THREE.Vector3(0, 0, 1).transformDirection(inverse(name)), a: [0, 0, 0], b: [0, 0, 0], front: /hips|spine|chest/.test(name) ? [0, 0, 1] : null, r: r + SKIN }));
    // how far it is round her back from one arm to the other, and how much coat there is for that
    this.behind = new THREE.Vector3(0, 0.985, -0.15).applyMatrix4(way('chest')); this.tops = ['L', 'R'].map((s) => { const own = data.pins.filter((i) => kind[i] === 'b' && (at[3 * i] > 0) === (s === 'L')), mid = own.reduce((v, i) => v.add(_v.fromArray(at, 3 * i)), new THREE.Vector3()).divideScalar(own.length); return { side: s, at: mid.applyMatrix4(way(`upper_arm${s}`)), up: new THREE.Vector3(), now: new THREE.Vector3() }; });
    this.slid = 0; this.round = Infinity; this.round = 1.07 * this.slide();
    this.box = { m: new Float32Array(16), w: new Float32Array(16), half: [0, 0, 0] };
    this.mesh = this.sew(n); group.add(this.mesh); outline(this.mesh); this.geometry.setAttribute('smoothed', this.geometry.attributes.normal); this.still = 0; this.place(true); this.draw();
  }

  /** Two sheets back to back with an edge round them, and the things sewn on. */
  sew(n) {
    const q = data.quads, sides = new Map(), index = [], colors = [], white = _c.set('#e6e4df').clone(), noise = (i) => 1 - 0.05 * ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) / 2;
    for (let k = 0; k < q.length; k += 4) {
      const [a, b, c, d] = q.slice(k, k + 4); index.push(a, b, c, a, c, d, n + a, n + c, n + b, n + a, n + d, n + c);
      for (const [i, j] of [[a, b], [b, c], [c, d], [d, a]]) if (!sides.delete(j * n + i)) sides.set(i * n + j, [i, j]);
    }
    for (const [i, j] of sides.values()) index.push(j, i, n + i, j, n + i, n + j);
    // each point's neighbours along the cloth; at an edge only those along the edge
    const next = Array.from({ length: n }, () => new Set()), rim = new Set([...sides.values()].flat()); for (const [i, j] of sides.values()) { next[i].add(j); next[j].add(i); }
    for (let k = 0; k < q.length; k += 4) for (let c = 0; c < 4; c++) { const i = q[k + c], j = q[k + (c + 1) % 4]; if (!rim.has(i)) next[i].add(j); if (!rim.has(j)) next[j].add(i); }
    this.beside = Int32Array.from(next.flatMap((s) => [...s, -1, -1, -1, -1].slice(0, 4))); this.even = new Float32Array(3 * n);
    this.faces = Uint32Array.from(q.flatMap((_, k) => (k % 4 ? [] : [q[k], q[k + 1], q[k + 2], q[k], q[k + 2], q[k + 3]])));
    for (let i = 0; i < 2 * n; i++) { const s = noise(i % n) * (i < n ? 1 : 0.86); colors.push(white.r * s, white.g * s, white.b * s); }
    let at = 2 * n; const mix = [], bits = [], cut = data.cut.map((n) => n * M), flat = [...data.kind].flatMap((k, i) => { const [x, y, z] = cut.slice(3 * i, 3 * i + 3); return k === 'b' ? [0.17 * Math.atan2(x, -z), y, 0] : [9 + 0.08 * Math.atan2(z, y - 1.37), Math.abs(x), 0]; }), cuts = [...flat, ...flat]; this.flaps = [];
    for (const t of data.trims) { _c.set(`#${t.c}`); const from = at; if (t.w) this.flaps.push([from, t.w, t.v.length / t.w]); for (const v of t.v) { for (let j = 0; j < 3; j++) cuts.push([0, 1, 2, 3].reduce((s, c) => s + v[4 + c] * flat[3 * v[c] + j], 0)); mix.push(...v); const s = noise(at); colors.push(_c.r * s, _c.g * s, _c.b * s); at++; } for (const f of t.f) { index.push(...f.map((i) => from + i)); bits.push(...f.map((i) => from + i)); } }
    this.mix = Float32Array.from(mix); this.bits = Uint32Array.from(bits); this.total = at;
    const g = (this.geometry = new THREE.BufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(3 * at), 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(3 * at), 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3)); g.setAttribute('cut', new THREE.Float32BufferAttribute(cuts, 3)); g.setIndex(index);
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.88, side: THREE.DoubleSide }); brush(m, 'linen');
    const mesh = new THREE.Mesh(g, m); mesh.name = 'COAT'; mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = true; return mesh;
  }

  /** With her elbows out or her arms in front of her there is not enough coat to go round her back: the sleeves ride up her arms by just as much as it takes. Gives how far round it is. */
  slide() {
    const back = this.behind; let long = 0;
    for (const t of this.tops) { const { [`upper_arm${t.side}`]: arm, [`forearm${t.side}`]: fore } = this.bones; t.now.copy(t.at).applyMatrix4(arm.matrixWorld); t.up.setFromMatrixPosition(arm.matrixWorld).sub(_v.setFromMatrixPosition(fore.matrixWorld)); long = t.up.length(); t.up.divideScalar(long); }
    const own = _m.copy(this.bones.chest.matrixWorld).invert(), far = (s) => this.tops.reduce((d, t) => { _v.copy(t.now).addScaledVector(t.up, s).applyMatrix4(own).sub(back); _v.y = 0; return d + _v.length(); }, 0); let lo = 0, hi = far(0) > this.round ? long * 0.7 : 0; // her chest's own y runs up her: how high does not matter
    for (let i = 0; i < 9 && hi; i++) { const mid = (lo + hi) / 2; if (far(mid) > this.round) lo = mid; else hi = mid; }
    this.slid = hi; return far(0);
  }

  /** Where her arms want it now. `all`: every point, as it was dropped on her. */
  place(all) {
    this.last.set(this.want); const { want, cloth } = this;
    this.slide(); const go = (i) => { const o = this.goes[i]; _v.copy(o.at).applyMatrix4(o.bone.matrixWorld); if (o.top && this.slid) _v.addScaledVector(this.tops[o.top - 1].up, this.slid * o.much); _v.toArray(want, 3 * i); };
    if (all) { for (let i = 0; i < cloth.n; i++) go(i); this.last.set(want); cloth.put(want); } else { for (const i of data.pins) go(i); for (const i of this.sleeve) go(i); }
  }

  /** `seat`: her stool, if she is on it. `on`: what else she sits on, half its sides, its height being her own; `air`: nothing under her. */
  update(dt, seat, on) {
    if (LITE.value && !this.still && this.on === on) { this.owed = (this.owed ?? 0) + dt; if ((this.turn = !this.turn)) return; dt = this.owed; } this.owed = 0; // on a phone every other picture
    this.group.updateWorldMatrix(true, true); const { cloth, rods, want, last, box } = this;
    const hips = _v.setFromMatrixPosition(this.bones.hips.matrixWorld), jump = this.hip ? hips.distanceTo(this.hip) : 0; (this.hip ??= new THREE.Vector3()).copy(hips);
    if (jump > 0.3 || this.on !== on) { if (this.on !== undefined || jump > 0.3) this.still = 24; this.on = on; this.place(true); } else this.place(false);
    for (const r of rods) { _v.copy(r.p).applyMatrix4(r.bone.matrixWorld).toArray(r.a); _v.copy(r.q).applyMatrix4(r.bone.matrixWorld).toArray(r.b); if (r.f) _v.copy(r.f).transformDirection(r.bone.matrixWorld).toArray(r.front); }
    let under = null; if (seat) { _w.copy(seat.matrixWorld).multiply(_m.makeTranslation(0, 0.535, 0)); under = [0.28, 0.045, 0.19]; } else if (on) { _w.copy(this.group.matrixWorld).multiply(_m.makeTranslation(0, -0.1, on[2] ?? 0)); under = [on[0], 0.1, on[1]]; }
    if (under) { _w.toArray(box.m); _w.invert().toArray(box.w); box.half = under.map((h) => h + 0.014); }
    const pins = data.pins, { x } = cloth, opts = { rods, box: under && box, hand: (k) => { for (const i of pins) for (let j = 3 * i; j < 3 * i + 3; j++) x[j] = last[j] + (want[j] - last[j]) * k; }, keep: () => { for (const i of this.sleeve) for (let j = 3 * i; j < 3 * i + 3; j++) x[j] += (want[j] - x[j]) * 0.05; } };
    if (this.still) { const more = Math.min(this.still, 6); this.still -= more; for (let i = 0; i < more; i++) cloth.step(1 / 60, { ...opts, times: 4 }); }
    cloth.step(Math.min(Math.max(dt, 1e-3), 1 / 30), { ...opts, times: LITE.value ? 5 : dt > 0.02 ? 8 : 6 }); this.draw();
  }

  draw() {
    const { cloth: { x, n }, mix, bits, faces, geometry: g } = this, p = g.attributes.position.array, N = g.attributes.normal.array, e = _w.copy(this.group.matrixWorld).invert().elements; N.fill(0);
    for (let k = 0; k < 3 * n; k += 3) { const X = x[k], Y = x[k + 1], Z = x[k + 2]; p[k] = e[0] * X + e[4] * Y + e[8] * Z + e[12]; p[k + 1] = e[1] * X + e[5] * Y + e[9] * Z + e[13]; p[k + 2] = e[2] * X + e[6] * Y + e[10] * Z + e[14]; }
    // drawn a little evener than it is: no fold is as sharp as one thread
    for (let t = 0; t < 2; t++) { const { beside: b, even: v } = this; for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { if (t && data.kind[i] !== 'b') { v[3 * i + j] = p[3 * i + j]; continue; } let s = 0, c = 0; for (let k = 4 * i; k < 4 * i + 4 && b[k] >= 0; k++, c++) s += p[3 * b[k] + j]; v[3 * i + j] = c ? 0.5 * p[3 * i + j] + 0.5 * s / c : p[3 * i + j]; } p.set(v); }
    this.shade(faces, p, N, 0, 3 * n); const o = 3 * n;
    for (let k = 0; k < o; k += 3) for (let j = k; j < k + 3; j++) { const at = p[j]; p[o + j] = at - N[j] * THICK; p[j] = at + N[j] * THICK; N[o + j] = -N[j]; }
    for (let v = 0, k = 2 * o; v < mix.length; v += 9, k += 3) for (let j = 0; j < 3; j++) { let s = 0; for (let c = 0; c < 4; c++) { const w = mix[v + 4 + c]; if (w) { const i = 3 * mix[v + c] + j; s += w * (p[i] + N[i] * mix[v + 8]); } } p[k + j] = s; }
    for (const [from, w, rows] of this.flaps) for (let t = 0; t < 4; t++) for (let i = 0; i < w; i++) for (let r = 1; r < rows - 1; r++) for (let j = 0; j < 3; j++) { const k = 3 * (from + r * w + i) + j; p[k] += 0.5 * ((p[k - 3 * w] + p[k + 3 * w]) / 2 - p[k]); } // the collar is stiffer than what it is on
    this.shade(bits, p, N, 2 * o, 3 * this.total); g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true;
  }
  /** Which way the cloth faces at each point, from the faces round it. */
  shade(f, p, N, from, to) {
    for (let t = 0; t < f.length; t += 3) {
      const a = 3 * f[t], b = 3 * f[t + 1], c = 3 * f[t + 2], ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
      N[a] += x; N[a + 1] += y; N[a + 2] += z; N[b] += x; N[b + 1] += y; N[b + 2] += z; N[c] += x; N[c + 1] += y; N[c + 2] += z;
    }
    for (let k = from; k < to; k += 3) { const l = 1 / (Math.sqrt(N[k] * N[k] + N[k + 1] * N[k + 1] + N[k + 2] * N[k + 2]) || 1); N[k] *= l; N[k + 1] *= l; N[k + 2] *= l; }
  }
}
