import * as THREE from 'three';
import { Kit } from './bays/Kit.js';
import { CHOICES, PARTS, onBench } from './parts.js';

const BRASS = 0.9, BRASS_AT = 0.86;                    // kg of the little weight, and how far out it goes, in halves of the board
const HALF = 0.78, WIDTH = 0.26, BARE_MASS = 4, TOP = 0.017;
const MAX_STACK = 3;
const { clamp } = THREE.MathUtils;

/**
 * The board on its stand: what it is made of, where parts can go, and what all of that weighs.
 * Local frame matches the riding physics: +Z nose, +Y up from the base, +X right edge, origin mid-board.
 * It really balances: the stand tips toward whichever end is heavier.
 */
export class LabBoard {
  constructor() {
    this.group = new THREE.Group();      // turned by hand
    this.tip = new THREE.Group();        // tipped by weight
    this.group.add(this.tip);
    this.choice = Object.fromEntries(Object.entries(CHOICES).map(([k, c]) => [k, c.start]));
    this.sockets = [];
    const add = (id, type, f, x, y, rot = [0, 0, 0]) => {
      const at = new THREE.Object3D();
      at.rotation.set(...rot);
      this.tip.add(at);
      this.sockets.push({ id, type, at, f, x, y, part: null, owner: null });
    };
    add('nose', 'top', 0.72, 0, TOP);
    add('middle', 'top', 0, 0, TOP);
    add('tail', 'top', -0.72, 0, TOP);
    add('right edge', 'side', 0, WIDTH / 2 - 0.013, 0.01, [0, 0, -Math.PI / 2]);
    add('left edge', 'side', 0, -WIDTH / 2 + 0.013, 0.01, [0, Math.PI, -Math.PI / 2]);
    add('under the nose', 'under', 0.52, 0, 0, [0, 0, Math.PI]);
    add('under the tail', 'under', -0.52, 0, 0, [0, 0, Math.PI]);
    this.pitch = { x: 0, v: 0 };
    this.roll = { x: 0, v: 0 };
    this.fittings();
    this.shape();
    this.weigh();
  }

  /** The painted deck comes out of Lily's model file, nose along +X there. */
  setDeck(node) {
    const pivot = new THREE.Group();
    pivot.rotation.y = -Math.PI / 2;
    node.removeFromParent();
    pivot.add(node);
    pivot.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(pivot), c = box.getCenter(new THREE.Vector3());
    pivot.position.set(-c.x, -box.min.y, -c.z);
    this.deck = new THREE.Group();
    this.deck.add(pivot);
    this.deck.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
    this.tip.add(this.deck);
    this.shape();
  }

  fittings() {
    // bindings
    this.bindings = [1, -1].map((s) => {
      const k = new Kit(), dark = '#2b2e35';
      k.box([0.25, 0.014, 0.1], dark, { soft: 0.005, at: [0, 0.007, 0] }).cyl(0.045, 0.045, 0.01, '#8d8d94', { at: [0, 0.016, 0], sides: 32, mat: 'metal' });
      k.box([0.014, 0.11, 0.085], '#454b54', { skin: 'paint', soft: 0.006, at: [0.115, 0.07, 0], rot: [0, 0, -0.25] }).box([0.012, 0.03, 0.06], '#454b54', { skin: 'paint', soft: 0.005, at: [0.132, 0.135, 0], rot: [0, 0, -0.25] }).box([0.045, 0.035, 0.095], dark, { soft: 0.01, at: [0.095, 0.035, 0] });
      for (const [x, y] of [[-0.075, 0.035], [0.035, 0.06]]) k.torus(0.05, 0.01, '#e0703c', { at: [x, 0.012, 0], rot: [0, Math.PI / 2, 0], arc: Math.PI, sides: 24, tube: 8, scale: [1, y / 0.045, 1] });
      const b = k.build();
      b.rotation.y = s * 0.2;
      b.position.y = TOP;
      b.userData.f = s * 0.36;
      this.tip.add(b);
      return b;
    });
    // stiffening rods, along the top beside the bindings
    this.rods = [[0], [-1, 1]].map((xs) => {
      const k = new Kit();
      for (const x of xs) k.box([0.014, 0.008, 1.02], '#e0703c', { soft: 0.003, at: [x * 0.085, TOP + 0.003, 0], vary: 0.02 });
      const r = k.build(); this.tip.add(r); return r;
    });
    const k = new Kit();
    for (let i = 0; i < 26; i++) for (const s of [-1, 1]) k.cyl(0.011, 0.001, 0.02, '#dfe4ea', { at: [s * (WIDTH / 2 - 0.011), 0.008, -0.55 + i * 0.044], rot: [0, 0, -s * Math.PI / 2], sides: 4, mat: 'metal' });
    this.teeth = k.build();
    this.tip.add(this.teeth);
    this.brass = new Kit().box([0.12, 0.012, 0.05], '#454b54', { soft: 0.004, at: [0, TOP + 0.005, 0], mat: 'metal' }).cyl(0.026, 0.026, 0.026, '#c4933f', { at: [0, TOP + 0.022, 0], sides: 32, mat: 'metal' }).cyl(0.017, 0.017, 0.006, '#e0b056', { at: [0, TOP + 0.036, 0], sides: 6, mat: 'metal' }).build(); this.tip.add(this.brass);
    this.lamp = new Kit().box([0.075, 0.02, 0.045], '#23262c', { soft: 0.006, at: [0, TOP + 0.012, 0] }).cyl(0.021, 0.024, 0.026, '#454b54', { at: [0, TOP + 0.022, 0.032], rot: [Math.PI / 2, 0, 0], sides: 24, mat: 'metal' }).cyl(0.019, 0.019, 0.003, '#ffe9b8', { at: [0, TOP + 0.022, 0.047], rot: [Math.PI / 2, 0, 0], sides: 24, mat: 'glow', vary: 0 }).torus(0.055, 0.007, '#d9693a', { at: [0, TOP + 0.006, -0.055], rot: [Math.PI / 2, 0, 0], sides: 28, tube: 6 }).build(); this.lamp.position.z = 0.17; this.tip.add(this.lamp); // hers, laid out on the deck
    // little brass plates mark where parts go
    this.plates = this.sockets.map((s) => {
      const p = new Kit().cyl(0.024, 0.024, 0.004, '#c4933f', { at: [0, 0.001, 0], sides: 32, mat: 'metal' }).cyl(0.008, 0.008, 0.007, '#454b54', { at: [0, 0.002, 0], sides: 6, mat: 'metal' }).build();
      s.at.add(p);
      return p;
    });
    this.joint = new Kit().box([0.1, 0.02, 0.12], '#454b54', { soft: 0.005, at: [0, -0.012, 0], mat: 'metal' }).ball(0.036, '#c4933f', { at: [0, -0.045, 0], detail: 2, mat: 'metal' }).build();
    this.tip.add(this.joint);
    onBench(this.tip);
  }

  get options() { return Object.fromEntries(Object.entries(CHOICES).map(([k, c]) => [k, c.options[this.choice[k]]])); }

  choose(key, i) { this.choice[key] = i; this.shape(); this.weigh(); this.kick(0.25); }

  shape() {
    const { length, flex, edges, stance, weight, shape, lamp } = this.options;
    this.half = HALF * length.scale;
    if (this.deck) this.deck.scale.z = length.scale;
    for (const s of this.sockets) if (!s.owner) s.at.position.set(s.x, s.y, s.f * this.half);
    for (const b of this.bindings) b.position.z = b.userData.f * this.half * stance.apart;
    this.brass.visible = !!weight.brass; this.brass.position.z = weight.brass * BRASS_AT * this.half;
    this.rods.forEach((r, i) => { r.visible = flex.rods === i + 1; r.scale.z = length.scale; });
    this.bow(shape.bow); this.lamp.visible = !!lamp.lit;
    this.teeth.visible = edges.teeth;
    this.teeth.scale.z = length.scale;
  }

  /** The ends of the deck turned up, or as they came. */
  bow(k) {
    if (!this.deck || this.bowed === k) return; this.bowed = k; this.deck.updateMatrixWorld(true); const back = this.deck.matrixWorld.clone().invert(), m = new THREE.Matrix4(), v = new THREE.Vector3();
    this.deck.traverse((o) => {
      if (!o.isMesh || o.isSkinnedMesh) return; const p = o.geometry.attributes.position, flat = o.userData.flat ??= p.clone(); m.multiplyMatrices(back, o.matrixWorld); const undo = m.clone().invert();
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(flat, i).applyMatrix4(m); v.y += k * 0.085 * Math.max(0, (Math.abs(v.z) / HALF - 0.42) / 0.58) ** 2; v.applyMatrix4(undo); p.setXYZ(i, v.x, v.y, v.z); } p.needsUpdate = true; o.geometry.computeVertexNormals();
    });
  }

  /** All sockets there are right now, including the ones on top of mounted parts. */
  all() {
    const out = [...this.sockets];
    for (const s of out) if (s.part?.top) out.push(s.part.top); // grows as it goes
    return out;
  }

  depth(socket) { let n = 1; for (let s = socket; s.owner; s = s.owner.socket) n++; return n; }

  /** Free sockets a part could go in. */
  open(part) {
    const kids = (p) => (p?.top?.part ? 1 + kids(p.top.part) : 0);
    return this.all().filter((s) => !s.part && part.def.fits.includes(s.type) && (s.type !== 'top' || this.depth(s) + kids(part) <= MAX_STACK));
  }

  get mounted() { return this.all().filter((s) => s.part).map((s) => s.part); }

  /** Mass, centre of mass and swing weight, from what is really on the board. */
  weigh() {
    const { length, flex, weight } = this.options;
    const deck = BARE_MASS * length.scale + flex.mass, L = this.half * 2;
    const things = [{ m: deck, at: new THREE.Vector3(0, 0.02, 0), size: [WIDTH, 0.02, L] }]; if (weight.brass) things.push({ m: BRASS, at: new THREE.Vector3(0, TOP + 0.02, weight.brass * BRASS_AT * this.half), size: [0.12, 0.04, 0.05] });
    // Where each socket is on the board, worked out from the sockets themselves: a part may still be flying to its place.
    const where = (s) => { s.at.updateMatrix(); return s.owner ? where(s.owner.socket).multiply(s.at.matrix) : s.at.matrix.clone(); };
    for (const s of this.all()) {
      if (!s.part) continue;
      const { mass, size } = s.part.def, m = where(s);
      things.push({ m: mass, at: new THREE.Vector3(0, size[1] / 2, 0).applyMatrix4(m), size: s.type === 'side' ? [size[1], size[0], size[2]] : size });
    }
    const mass = things.reduce((a, t) => a + t.m, 0), com = new THREE.Vector3();
    for (const t of things) com.addScaledVector(t.at, t.m / mass);
    const swing = things.reduce((a, t) => a + t.m * ((t.size[0] ** 2 + t.size[2] ** 2) / 12 + (t.at.x - com.x) ** 2 + (t.at.z - com.z) ** 2), 0);
    this.stats = { mass, com, swing, swingRatio: swing / ((BARE_MASS * (WIDTH ** 2 + (HALF * 2) ** 2)) / 12), toNose: com.z, toRight: com.x, height: com.y };
    return this.stats;
  }

  /** Give the board a shove, as when something clamps on at `z`. */
  kick(amount, z = 0) { this.pitch.v += amount * (z ? clamp(z / 0.5, -1, 1) : 0.3); this.roll.v += amount * 0.25; }

  update(dt) {
    const { toNose, toRight, mass } = this.stats;
    const spring = (s, to, k, d) => { const n = 4, h = dt / n; for (let i = 0; i < n; i++) { s.v += ((to - s.x) * k - s.v * d) * h; s.x += s.v * h; } };
    const slow = 60 / (1 + mass * 0.06); // a heavier board rocks more slowly
    spring(this.pitch, clamp(toNose * 0.85, -0.16, 0.16), slow, 5);
    spring(this.roll, clamp(-toRight * 3, -0.18, 0.18), slow, 5);
    this.tip.rotation.set(this.pitch.x, 0, this.roll.x);
  }
}
export { PARTS, CHOICES };
