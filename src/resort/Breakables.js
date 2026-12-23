import * as THREE from 'three';
import { skin } from './skins.js';
import { PROPS } from './props.js';
import { land } from './land.js';

const RIDING = 3.2, RUNNING = 5;                        // m/s it takes to go through something, on the board and on foot
const AT_ONCE = 5;                                      // how many of one kind can lie about in bits
const LIE = 6, BACK = 45, FAR = 34;                     // s the bits lie there, s until somebody has put up another, and m she has to be away by then
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _p = new THREE.Vector3(), _e = new THREE.Euler(), UP = new THREE.Vector3(0, 1, 0), NONE = new THREE.Matrix4().makeScale(0, 0, 0);
const rand = (a, b) => a + (b - a) * Math.random();

/**
 * Everything in the village that breaks. A kind is drawn in one go while it stands; when she goes through one, it is swapped for
 * its bits, which fly on, tumble, lie in the snow and are cleared away. `on(prop, v)` is told. Village axes throughout.
 */
export class Breakables {
  constructor(group, material = skin(new THREE.MeshStandardMaterial()), ground = land) { // `ground(x, z)`: how high it lies there
    Object.assign(this, { group, material, ground, all: [], kinds: {}, bits: [], on: () => {} });
  }

  /** `words`: a painted panel that belongs to the first of its bits. */
  add(kind, x, z, rot = 0, words = null) {
    const [w] = PROPS[kind].box ?? [0], c = Math.cos(rot) * w, d = Math.sin(rot) * w, p = { kind, x, z, y: Math.min(this.ground(x + c, z - d), this.ground(x - c, z + d)) - (w ? 0.02 : 0), rot, words, down: false, t: 0, solid: null, collider: null, n: 0 };
    if (PROPS[kind].rope) { const a = this.ground(x + c, z - d), b = this.ground(x - c, z + d); p.y = (a + b) / 2; p.tilt = (a - b) / (2 * w); }
    this.all.push(p); return p;
  }

  /** Nothing there any more. */
  clear() { for (const k of Object.values(this.kinds)) for (const m of [k.whole, ...k.broken]) { m.removeFromParent(); m.geometry.dispose(); m.dispose(); } this.all = []; this.kinds = {}; this.bits = []; }
  /** Once everything has been put down. */
  build() {
    for (const [name, spec] of Object.entries(PROPS)) {
      const mine = this.all.filter((p) => p.kind === name); if (!mine.length) continue;
      const parts = spec.parts().map((k) => k.fuse()), cap = Math.min(mine.length, AT_ONCE);
      const many = (geo, n) => { const m = new THREE.InstancedMesh(geo, this.material, n); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; this.group.add(m); return m; };
      const k = this.kinds[name] = { spec, parts, cap, next: 0, whole: many(merge(parts), mine.length), broken: parts.map(({ geo }) => { const m = many(geo, cap); for (let i = 0; i < cap; i++) m.setMatrixAt(i, NONE); m.visible = false; return m; }) };
      mine.forEach((p, i) => { p.n = i; if (p.words) { const w = p.words; w.updateMatrix(); w.userData.place = w.matrix.clone(); w.userData.onBit = new THREE.Matrix4().makeTranslation(parts[0].at.clone().negate()).multiply(w.matrix); w.matrixAutoUpdate = false; this.group.add(p.words); } this.stand(p, k); });
    }
  }
  matrix(p, size = 1) { _m.compose(_p.set(p.x, p.y, p.z), _q.setFromAxisAngle(UP, p.rot), _s.setScalar(size)); if (p.tilt) _m.elements[1] += p.tilt * size; return _m; }
  stand(p, k = this.kinds[p.kind], size = 1) {
    k.whole.setMatrixAt(p.n, this.matrix(p, size)); k.whole.instanceMatrix.needsUpdate = true;
    if (p.words) { p.words.visible = true; p.words.matrix.copy(_m).multiply(p.words.userData.place); p.words.matrixWorldNeedsUpdate = true; }
  }

  /** What she is about to go through: at `p` (village axes, `y` her feet), `v` her speed, `dt` how long until this is asked again. Breaks it (but not `spared`), and returns the share of her speed she keeps. */
  through(p, v, dt, riding, spared = null) {
    const speed = Math.hypot(v.x, v.z); if (speed < (riding ? RIDING : RUNNING)) return 1;
    let keep = 1;
    for (const o of this.all) {
      if (o.down || o === spared || (!riding && PROPS[o.kind].rope)) continue;
      const dx = o.x - p.x, dz = o.z - p.z; if (Math.abs(dx) > 5 || Math.abs(dz) > 5 || dx * v.x + dz * v.z < 0) continue;
      const { spec } = this.kinds[o.kind], reach = (riding ? 0.62 : 0.42) + speed * dt * 2 + 0.06; if (p.y > o.y + spec.h + 0.15 || p.y < o.y - 1.5) continue;
      let gap; // from her to its nearest side
      if (spec.box) { const c = Math.cos(o.rot), s = Math.sin(o.rot), u = Math.abs(dx * c - dz * s) - spec.box[0], w = Math.abs(dx * s + dz * c) - spec.box[1]; gap = Math.hypot(Math.max(0, u), Math.max(0, w)); } else gap = Math.hypot(dx, dz) - spec.r;
      if (gap < reach) { this.smash(o, v); keep *= spec.slow; }
    }
    return Math.max(0.75, keep);
  }

  smash(o, v) {
    const k = this.kinds[o.kind], slot = k.next++ % k.cap, speed = Math.hypot(v.x, v.z), lift = 1 + speed * 0.13;
    o.down = true; o.t = BACK; o.collider?.setEnabled(false);
    k.whole.setMatrixAt(o.n, NONE); k.whole.instanceMatrix.needsUpdate = true;
    this.bits = this.bits.filter((b) => b.k !== k || b.slot !== slot);
    const turn = new THREE.Quaternion().setFromAxisAngle(UP, o.rot);
    k.parts.forEach((part, i) => {
      const at = part.at.clone().applyQuaternion(turn), share = rand(0.45, 0.95), out = new THREE.Vector3(at.x, 0, at.z).normalize().multiplyScalar(rand(0.4, 1.8)), high = 0.6 + at.y * 0.5;
      this.bits.push({ k, i, slot, o, t: 0, at: at.add(_p.set(o.x, o.y, o.z)).clone(), v: new THREE.Vector3(v.x * share + out.x + rand(-1, 1), lift * high * rand(0.7, 1.3) + rand(0.5, 1.5), v.z * share + out.z + rand(-1, 1)),
        q: turn.clone(), w: new THREE.Vector3(rand(-1, 1), rand(-1, 1), rand(-1, 1)).normalize(), rate: rand(4, 8) + speed * 0.45, half: part.half, words: i === 0 ? o.words : null });
      k.broken[i].visible = true;
    });
    this.on(o, v, k.spec);
  }

  /** `her`: { x, z }, or null. */
  update(dt, her = null) {
    for (const o of this.all) {
      if (o.t <= 0) continue;
      if (o.down) { if ((o.t -= dt) <= 0) { if (her && Math.hypot(her.x - o.x, her.z - o.z) < FAR) o.t = 3; else { o.down = false; o.collider?.setEnabled(true); this.stand(o); } } }
    }
    if (!this.bits.length) return;
    for (const b of this.bits) {
      b.t += dt; const { at, v, k, i, slot } = b;
      if (!b.still) {
        v.y -= 11 * dt; at.addScaledVector(v, dt); b.q.premultiply(_q.setFromAxisAngle(b.w, b.rate * dt));
        const floor = this.ground(at.x, at.z) + b.half;
        if (at.y < floor) { at.y = floor; const hard = -v.y; v.y = hard > 1.2 ? hard * 0.32 : 0; v.x *= 0.62; v.z *= 0.62; b.rate *= 0.55; if (Math.hypot(v.x, v.z) < 0.35 && !v.y) b.still = true; }
      }
      const size = 1 - THREE.MathUtils.smoothstep(b.t, LIE, LIE + 0.8);
      _m.compose(at, b.q, _s.setScalar(Math.max(size, 1e-4))); k.broken[i].setMatrixAt(slot, _m); k.broken[i].instanceMatrix.needsUpdate = true;
      if (b.words) { b.words.matrix.copy(_m).multiply(b.words.userData.onBit); b.words.matrixWorldNeedsUpdate = true; b.words.visible = size > 0.01; }
      if (size <= 0) { k.broken[i].setMatrixAt(slot, NONE); b.gone = true; }
    }
    if (this.bits.some((b) => b.gone)) { this.bits = this.bits.filter((b) => !b.gone); for (const k of Object.values(this.kinds)) k.broken.forEach((m, i) => { m.visible = this.bits.some((b) => b.k === k && b.i === i); }); }
  }
  /** Everything whole again, at once. */
  mend() { for (const o of this.all) if (o.down) { o.down = false; o.t = 0; o.collider?.setEnabled(true); this.stand(o); } for (const b of this.bits) b.t = 1e3; }
}

function merge(parts) {
  const total = parts.reduce((n, p) => n + p.geo.attributes.position.count, 0), out = new THREE.BufferGeometry();
  for (const p of parts) { p.geo.computeBoundingBox(); const s = p.geo.boundingBox.getSize(new THREE.Vector3()); p.half = Math.max(0.03, Math.min(s.x, s.y, s.z) / 2); }
  for (const [name, size] of [['position', 3], ['normal', 3], ['color', 3], ['run', 4], ['span', 2]]) {
    const a = new Float32Array(total * size); let n = 0;
    for (const { geo, at } of parts) { const b = geo.attributes[name].array; for (let i = 0; i < b.length; i += size) for (let j = 0; j < size; j++) a[n++] = b[i + j] + (name === 'position' ? at.getComponent(j) : 0); }
    out.setAttribute(name, new THREE.BufferAttribute(a, size));
  }
  return out;
}
