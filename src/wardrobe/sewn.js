import * as THREE from 'three';
import { unzlibSync } from 'three/examples/jsm/libs/fflate.module.js';
import data from '../../assets/models/costumes.json' with { type: 'json' };

/**
 * Costumes modelled in Blender (tools/costumes.py): her own body in proportion, the cloth cut to it, and all that hangs on it.
 * Each comes as one geometry in three groups: cloth, skin and hair, which are painted by different hands.
 */
export const KINDS = ['cloth', 'skin', 'hair'];
export const has = (name) => !!data.sets[name];
const bytes = (s) => { const b = atob(s), out = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) out[i] = b.charCodeAt(i); return out; }, made = {};
/** `at(name)` is where a bone is in the skeleton. */
export function sewn(name, at) {
  if (made[name]) return made[name].clone(); const d = data.sets[name], n = d.count, g = new THREE.BufferGeometry(), c = new THREE.Color(), tint = d.colors.map((h) => { c.set(h); return [c.r, c.g, c.b]; }), raw = unzlibSync(bytes(d.data)); let o = 0;
  // one number of every point after another, whole ones as the step from the last
  const read = (Kind, count, wide, out, k = 1) => { const a = new Kind(raw.slice(o, o += count * wide * Kind.BYTES_PER_ELEMENT).buffer); for (let j = 0; j < wide; j++) { let v = 0; for (let i = 0; i < count; i++) { v = Kind === Int16Array ? (v + a[j * count + i]) : a[j * count + i]; if (out instanceof Uint16Array) v &= 65535; out[i * wide + j] = v * k; } } return out; };
  const pos = read(Int16Array, n, 3, new Float32Array(n * 3), 1 / 15000), index = read(Int16Array, d.groups[0] + d.groups[1] + d.groups[2], 1, new Uint16Array(d.groups[0] + d.groups[1] + d.groups[2])), nor = read(Int8Array, n, 3, new Float32Array(n * 3), 1 / 127), which = read(Uint8Array, n, 1, new Uint8Array(n)), col = new Float32Array(n * 3); for (let i = 0; i < n; i++) col.set(tint[which[i]], i * 3);
  const bones = data.bones.map(at), si = read(Uint8Array, n, 4, new Uint16Array(n * 4)).map((b) => bones[b]), sw = read(Uint8Array, n, 4, new Float32Array(n * 4)); for (let i = 0; i < n * 4; i += 4) { const s = sw[i] + sw[i + 1] + sw[i + 2] + sw[i + 3]; for (let k = 0; k < 4; k++) sw[i + k] /= s; }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)).setAttribute('normal', new THREE.BufferAttribute(nor, 3)).setAttribute('color', new THREE.BufferAttribute(col, 3)).setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)).setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
  g.setIndex(new THREE.BufferAttribute(index, 1)); let from = 0; d.groups.forEach((much, i) => { if (much) g.addGroup(from, much, i); from += much; });
  made[name] = g; return g.clone();
}
/** With these her head is a little bigger, and sits lower on her neck: her winter collar hid how long it is. The same as `fit` in tools/costume_kit.py. */
const { grow, sink, chin } = data.head;
/** Her arms in these: longer, from higher shoulders. Her winter jacket is cut for the ones she has under it, so her bones are only moved while she wears one of these. */
export class Figure {
  constructor({ bones, boneInverses }) {
    const rest = boneInverses.map((m) => m.clone().invert()), place = new THREE.Vector3(), was = bones.map((b) => b.position.clone());
    bones.forEach((b, i) => { const [, name, side] = /^(.*?)\.?([LR])$/.exec(b.name) ?? [], at = data.arms[name]; if (at) rest[i].setPosition(side === 'L' ? at[0] : -at[0], at[1], at[2]); });
    this.skeleton = new THREE.Skeleton(bones, rest.map((m) => m.clone().invert())); this.moved = [];
    bones.forEach((b, i) => { const over = bones.indexOf(b.parent); if (over < 0 || !data.arms[b.name.replace(/\.?[LR]$/, '')]) return; place.setFromMatrixPosition(rest[i]).applyMatrix4(this.skeleton.boneInverses[over]); this.moved.push({ b, was: was[i], now: place.clone() }); });
    this.on = false;
  }
  /** `on`: whether she has something on that is cut for them. */
  wear(on) { if (this.on === on) return; this.on = on; this.hold(true); }
  /** After her clips have run: they put every bone where it was made. */
  hold(all = false) { if (this.on || all) for (const m of this.moved) m.b.position.copy(this.on ? m.now : m.was); }
}
export const FIT = new THREE.Matrix4().makeScale(grow, grow, grow).setPosition(0, chin + sink - chin * grow, 0);
