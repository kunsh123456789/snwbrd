import * as THREE from 'three';
import { Hands, GRIPS, facing } from '../story/Hands.js';
import { oldHelmet } from '../story/old.js';
import { SPEECH } from '../story/errands.js';

const { smoothstep, lerp } = THREE.MathUtils, V = (x, y, z) => new THREE.Vector3(x, y, z), DEEP = 0.46;
const WRAP = '#b98a5a', INK = '#23151a', PINK = '#ff7fb4', LEATHER = '#241a1c', STEEL = '#c9ced2';
const HUG = { curl: [0.55, 0.35, 0.25], spread: 0.05, thumb: [0.1, 0.4, 0.2] }, FIST = { curl: [1.25, 1.35, 0.9], spread: 0, thumb: [0.7, 0.35, 0.7] };

/** What he carries through the village, in his own hands: he is the camera behind Lily, so they are at the foot of the picture. Everything is in the camera's own axes. */
export class Carry {
  constructor(scene) {
    this.hands = new Hands(); this.group = new THREE.Group(); this.group.visible = false; this.hands.group.visible = true; this.group.add(this.hands.group); scene.add(this.group);
    this.box = this.parcel(); this.items = { cuff: this.cuff(), crop: this.crop(), shorts: this.shorts(), helmet: this.old() }; this.paper = this.sheet(); this.snack = this.cone(); this.bags = [this.bag('#c98a3c', '#7a3a4a', 0), this.bag('#7a3a4a', '#e9dfc8', 1), this.bag('#2f6b6d', '#e9c04a', 2)]; this.hold = new THREE.Group(); this.hold.add(this.box, this.paper, this.snack.g, ...this.bags, ...Object.values(this.items)); this.group.add(this.hold);
    this.group.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.frustumCulled = false; } }); this.what = null; this.up = 0; this.clear();
  }
  mat(color, more = {}) { return new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...more }); }
  parcel() {
    const g = new THREE.Group(), add = (geo, m, x, y, z, to = g) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); to.add(o); return o; }, paper = this.mat(WRAP), dark = this.mat('#3a2030');
    for (const s of [-1, 1]) { add(new THREE.BoxGeometry(0.008, 0.12, 0.16), paper, s * 0.106, 0, 0); add(new THREE.BoxGeometry(0.22, 0.12, 0.008), paper, 0, 0, s * 0.076); } add(new THREE.BoxGeometry(0.21, 0.008, 0.15), dark, 0, -0.056, 0);
    this.lid = new THREE.Group(); this.lid.position.set(0, 0.06, -0.08); g.add(this.lid); add(new THREE.BoxGeometry(0.228, 0.01, 0.168), paper, 0, 0.004, 0.08, this.lid);
    const string = this.mat('#a83a33'); add(new THREE.BoxGeometry(0.231, 0.012, 0.012), string, 0, 0.005, 0.08, this.lid); add(new THREE.BoxGeometry(0.012, 0.012, 0.171), string, 0, 0.0052, 0.08, this.lid); add(new THREE.BoxGeometry(0.0125, 0.122, 0.0095), string, 0, 0, 0.0762); add(new THREE.TorusGeometry(0.02, 0.005, 6, 14).rotateX(Math.PI / 2), string, 0.018, 0.016, 0.08, this.lid); add(new THREE.TorusGeometry(0.02, 0.005, 6, 14).rotateX(Math.PI / 2), string, -0.018, 0.016, 0.08, this.lid);
    this.glow = add(new THREE.PlaneGeometry(0.205, 0.145).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(PINK).multiplyScalar(1.7) }), 0, 0.035, 0); this.shine = new THREE.PointLight('#ff3f96', 0, 1.4, 1.6); this.shine.position.set(0, 0.16, 0); g.add(this.shine);
    return g;
  }
  cuff() { // two rings, one of them missing
    const g = new THREE.Group(), fluff = this.mat('#f089b4', { roughness: 1 }), steel = this.mat(STEEL, { metalness: 0.7, roughness: 0.3 }); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.0145, 1), fluff); b.position.set(Math.cos(a) * 0.038, 0.09 + Math.sin(a) * 0.038, 0); b.scale.setScalar(0.9 + 0.25 * ((i * 7) % 3)); g.add(b); }
    for (let i = 0; i < 4; i++) { const l = new THREE.Mesh(new THREE.TorusGeometry(0.009, 0.0024, 6, 12), steel); l.position.y = 0.032 - i * 0.013; l.rotation.y = i % 2 ? Math.PI / 2 : 0; g.add(l); } return g;
  }
  /** A paper cone of something hot, or a cup of it. */
  cone() {
    const g = new THREE.Group(), paper = this.mat('#efe6d2', { side: THREE.DoubleSide }), red = this.mat('#a63d2f', { side: THREE.DoubleSide }), wrap = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.011, 0.15, 24, 1, true).translate(0, 0.03, 0), paper), rim = new THREE.Mesh(new THREE.CylinderGeometry(0.0452, 0.0405, 0.016, 24, 1, true).translate(0, 0.097, 0), red), nuts = [];
    for (let i = 0; i < 10; i++) { const a = i * 2.4, r = i < 1 ? 0 : i < 5 ? 0.02 : 0.029, n = new THREE.Mesh(new THREE.SphereGeometry(0.0135, 14, 10).scale(1, 0.86, 0.94), this.mat('#6b3420', { roughness: 0.35 })); n.position.set(Math.cos(a) * r, 0.099 + (i < 5 ? 0.012 : 0), Math.sin(a) * r); n.rotation.set(a, i, 0); n.userData.home = n.position.clone(); nuts.push(n); }
    const cup = new THREE.Group(), clay = this.mat('#1f6a6d', { roughness: 0.4 }); cup.add(new THREE.Mesh(new THREE.LatheGeometry([[0, -0.03], [0.026, -0.03], [0.03, -0.02], [0.034, 0.075], [0.031, 0.077], [0.027, -0.02], [0, -0.022]].map(([a, b]) => new THREE.Vector2(a, b)), 28), clay)); const wine = new THREE.Mesh(new THREE.CircleGeometry(0.03, 24).rotateX(-Math.PI / 2), this.mat('#7a1630', { roughness: 0.15 })); cup.add(wine);
    const full = new THREE.Group(); full.add(wrap, rim); g.add(full, cup, ...nuts); return { g, full, cup, wine, nuts };
  }
  /** From Woollens: a paper bag on two cords. Its origin is where the cords are held. */
  bag(color, trim, i) {
    const g = new THREE.Group(), add = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); g.add(o); return o; }, p = this.mat(color, { side: THREE.DoubleSide }), t = this.mat(trim), w = 0.17, h = 0.2, d = 0.085, y = -0.085 - h / 2;
    for (const s of [-1, 1]) { add(new THREE.PlaneGeometry(w, h).rotateY(s < 0 ? Math.PI : 0), p, 0, y, s * d / 2); add(new THREE.PlaneGeometry(d, h).rotateY(s * Math.PI / 2), p, s * w / 2, y, 0); add(new THREE.BoxGeometry(w + 0.003, 0.022, 0.003), t, 0, y + h / 2 - 0.022, s * d / 2); add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-0.045, -0.09, s * d / 2], [-0.036, -0.04, s * 0.026], [-0.012, 0, 0.003 * s], [0.012, 0, 0.003 * s], [0.036, -0.04, s * 0.026], [0.045, -0.09, s * d / 2]].map((q) => new THREE.Vector3(...q))), 26, 0.0032, 7), t, 0, 0, 0); }
    const wool = this.mat(['#a63d2f', '#e9c04a', '#c0563a'][i], { roughness: 1 }), soft = this.mat('#e9dfc8', { roughness: 1 }); for (let j = 0; j < 5; j++) add(new THREE.SphereGeometry(0.036, 14, 10), j % 2 ? wool : soft, -0.055 + j * 0.028, y + h / 2 - 0.006, (j % 2 - 0.5) * 0.03).scale.y = 0.75; return g;
  }
  crop() { const g = new THREE.Group(), m = this.mat(LEATHER, { roughness: 0.45 }), rod = new THREE.Mesh(new THREE.CylinderGeometry(0.0035, 0.007, 0.34, 8), m), tip = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.055, 0.004), m), band = new THREE.Mesh(new THREE.CylinderGeometry(0.0082, 0.0082, 0.012, 8), this.mat('#b3312c')); rod.position.y = 0.12; tip.position.y = 0.31; band.position.y = 0.045; g.add(rod, tip, band); return g; }
  /** From under the bench in the garage: held by its rim. */
  old() { const g = new THREE.Group(), h = oldHelmet(); h.position.set(-0.105, 0.03, -0.02); h.rotation.set(0.35, -0.5, 0.12); g.add(h); return g; }
  shorts() {
    const s = new THREE.Shape(); s.moveTo(-0.05, 0.1); s.lineTo(0.05, 0.1); s.lineTo(0.064, 0.02); s.lineTo(0.012, 0.014); s.lineTo(0, 0.042); s.lineTo(-0.012, 0.014); s.lineTo(-0.064, 0.02); s.closePath();
    const g = new THREE.Group(), m = this.mat(LEATHER, { roughness: 0.35 }), body = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.016, bevelSize: 0.003, bevelThickness: 0.003, bevelSegments: 2 }), m), belt = new THREE.Mesh(new THREE.BoxGeometry(0.106, 0.013, 0.026), this.mat('#4a3438')), clasp = new THREE.Mesh(new THREE.BoxGeometry(0.017, 0.016, 0.03), this.mat(STEEL, { metalness: 0.7, roughness: 0.3 })); belt.position.set(0, 0.098, 0.008); clasp.position.set(0, 0.098, 0.008); g.add(body, belt, clasp); return g;
  }
  sheet() {
    const c = document.createElement('canvas'); c.width = 320; c.height = 400; const x = c.getContext('2d'); x.fillStyle = '#f3e7d2'; x.fillRect(0, 0, 320, 400); x.fillStyle = INK; x.font = '700 31px Unbounded, "Arial Black", sans-serif'; SPEECH.forEach((l, i) => x.fillText(l, 22, 74 + 62 * i, 278)); x.strokeStyle = '#c23a3a'; x.lineWidth = 6; x.beginPath(); x.moveTo(24, 276); x.lineTo(282, 268); x.stroke();
    x.fillStyle = '#c23a3a'; const heart = (u, v, r) => { x.beginPath(); x.moveTo(u, v + r); x.bezierCurveTo(u - 2 * r, v - r * 0.4, u - r * 0.8, v - 1.6 * r, u, v - r * 0.4); x.bezierCurveTo(u + r * 0.8, v - 1.6 * r, u + 2 * r, v - r * 0.4, u, v + r); x.fill(); }; heart(256, 340, 20);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const m = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.2, 6, 1), this.mat('#ffffff', { map: t, side: THREE.DoubleSide, roughness: 0.95 })), p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 1.4 * p.getX(i) ** 2); m.geometry.computeVertexNormals(); return m;
  }
  clear() { this.what = null; this.show = 'cuff'; this.act = null; this.t = 9; this.buzz = 0; this.out = 1; this.lid.rotation.x = 0; this.count = 0; this.eaten = null; }
  /** One more bag from Woollens. */
  shop() { this.count = Math.min(3, this.count + 1); if (this.what !== 'cone') this.bring('bags'); }
  /** Something to eat, and she has half of it: `mouth()` is where, `bite()` for each. */
  treat(id, mouth, bite) { this.bring('cone'); this.eaten = { id, mouth, bite, n: 0, t: 0 }; const { full, cup, wine, nuts } = this.snack, drink = id === 'punch'; cup.visible = drink; full.visible = !drink; nuts.forEach((n) => { n.visible = !drink; n.position.copy(n.userData.home); n.scale.setScalar(1); n.material.color.set(id === 'almonds' ? '#a5522a' : '#6b3420'); }); wine.position.y = 0.066; wine.scale.setScalar(1); }
  /** What he bought: nothing to do with a mission. */
  get own() { return this.what === 'bags' || this.what === 'cone'; }
  /** `what`: parcel, things, paper, or nothing. */
  bring(what) { if (what) { this.what = what; this.out = 1; } else this.out = 0; this.act = null; this.t = 9; }
  /** Something of errands.js that is for his hands. */
  do(name) { this.act = name; this.t = 0; if (name in this.items) this.show = name; if (name === 'drop' || name === 'give') this.out = 0; }

  /** After the camera has gone where it is going. `on`: he can see his hands. */
  see(dt, camera, on, still = false) {
    this.t += dt; const want = on && this.what && this.out ? 1 : 0; this.up += (want - this.up) * (1 - Math.exp(-(this.act === 'drop' ? 12 : 7) * dt)); if (this.up < 0.01 && !this.out) this.what = null;
    const g = this.group; g.visible = !!this.what && this.up > 0.01 && on; if (!g.visible) return; camera.updateMatrixWorld(); g.position.setFromMatrixPosition(camera.matrixWorld); g.quaternion.setFromRotationMatrix(camera.matrixWorld); this.time = (this.time ?? 0) + dt;
    const tall = Math.tan(camera.fov * Math.PI / 360) * DEEP, wide = tall * camera.aspect, small = Math.min(1, wide / 0.26) * (this.what === 'parcel' ? 0.74 : this.what === 'things' ? 0.85 : 0.95); g.scale.setScalar(1);
    const near = (this.k ??= 0) + (((this.act === 'open' && this.t < 2.6) || this.act === 'read' || (this.what === 'things' && ['cuff', 'crop', 'shorts', 'helmet', 'all'].includes(this.act)) ? 1 : 0) - this.k) * (1 - Math.exp(-6 * dt)); this.k = near;
    const shake = still ? 0 : this.buzz * this.buzz * 0.0065 + this.buzz * 0.0009, jx = shake * Math.sin(this.time * 173), jy = shake * Math.cos(this.time * 151), low = 0.3 * (1 - smoothstep(this.up, 0, 1)) + (this.act === 'drop' ? 1.4 * Math.min(0.5, this.t) ** 2 : 0), thrust = this.act === 'give' ? 0.12 * smoothstep(this.t, 0, 0.5) : 0;
    const { box, paper, items } = this, { left, right } = this.hands; box.visible = this.what === 'parcel'; paper.visible = this.what === 'paper'; this.snack.g.visible = this.what === 'cone'; for (const b of this.bags) b.visible = false; for (const n in items) items[n].visible = false; const h = this.hold; h.scale.setScalar(small); h.rotation.set(0, 0, 0); left.group.visible = left.arm.visible = right.group.visible = right.arm.visible = true;
    if (this.what !== 'cone') right.palm.visible = right.arm.visible = true;
    if (this.what === 'parcel') {
      h.position.set(lerp(Math.min(0.21, wide * 0.52), 0, near) + jx, -tall + lerp(0.062, 0.12, near) * small - low + jy, -DEEP - thrust); h.rotation.set(0.32 + 0.2 * near, lerp(-0.18, 0, near), jx * 6);
      const open = this.act === 'open' ? smoothstep(this.t, 0.35, 0.9) : this.act === 'shut' ? 1 - smoothstep(this.t, 0, 0.35) : 0; this.lid.rotation.x = -1.5 * open; this.glow.visible = open > 0.02; this.shine.intensity = open * (0.55 + 0.12 * Math.sin(this.time * 40)); // what it shines on is him
      for (const o of [left, right]) { const s = o.side; this.grip(o, V(s * 0.121, -0.02, 0.055), facing(-s * 0.1, 0.15, -s * 1.35), V(s * 0.2, -0.16, 0.34), HUG, small); }
    } else if (this.what === 'things') {
      const all = this.act === 'all', x = Math.min(0.15, wide * 0.5); h.position.set(0, -tall + lerp(0.015, 0.1, near) * small - low, -DEEP - 0.05 * near - thrust);
      const put = (o, n, u, turn) => { const it = items[n]; it.visible = true; it.position.set(u / small, 0, 0); it.rotation.set(0.1, 0, turn + 0.05 * Math.sin(this.time * 2.2 + u * 9)); this.grip(o, V(u / small + o.side * 0.012, -0.045, 0.045), facing(-o.side * 0.25, 0.95, 0), V(u / small + o.side * 0.1, -0.22, 0.3), FIST, small); };
      put(right, this.show, x, -0.12); if (all) put(left, this.show === 'cuff' ? 'crop' : 'cuff', -x, 0.14); else { left.group.visible = false; left.palm.visible = left.arm.visible = false; }
      if (all) { const n = ['cuff', 'crop', 'shorts'].find((k) => !items[k].visible), it = items[n]; it.visible = true; it.position.set(x * 0.72 / small, 0.012, -0.03); it.rotation.set(0.1, 0, 0.3); }
      left.palm.visible = all;
    } else if (this.what === 'cone') {
      right.group.visible = right.palm.visible = right.arm.visible = false; const e = this.eaten, x = -Math.min(0.13, wide * 0.42), sip = e.id === 'punch'; h.position.set(x, -tall + 0.085 * small - low + 0.004 * Math.sin(this.time * 1.7), -DEEP); h.rotation.set(0.24, 0, 0.1); h.updateMatrix(); h.updateWorldMatrix(true, false); e.t += dt;
      const { nuts, wine } = this.snack, bites = 5, go = (i) => (e.t - 0.9 - i * 0.55) / 0.34; for (let i = 0; i < bites; i++) { const u = go(i); if (sip) { if (u > 0) wine.position.y = 0.066 - 0.036 * Math.min(bites, i + Math.min(1, u)) / bites; } else if (u > 0) { const n = nuts[i], m = h.worldToLocal(e.mouth().clone()), k = Math.min(1, u); n.position.lerpVectors(n.userData.home, m, k); n.position.y += 0.3 * k * (1 - k); n.visible = k < 1; } if (u >= 1 && e.n === i) { e.n++; e.bite(i, bites, sip); } }
      this.grip(left, V(-0.012, -0.05, sip ? 0.052 : 0.043), facing(0.25, 0.95, 0), V(-0.1, -0.22, 0.3), sip ? { ...FIST, curl: [0.75, 0.95, 0.7] } : FIST, small); left.palm.visible = left.arm.visible = true; if (e.t > 5.4) this.bring(this.count ? 'bags' : null);
    } else if (this.what === 'bags') {
      const x = Math.min(0.2, wide * 0.56), n = this.count, both = n > 1, sway = still ? 0 : 0.05 * Math.sin(this.time * 2.6); h.position.set(0, -tall + 0.115 * small - low, -DEEP); h.rotation.set(0, 0, 0);
      const put = (o, bags, u) => { bags.forEach((b, i) => { b.visible = true; b.position.set(u / small + (i ? 0.012 : 0), i ? -0.004 : 0, i ? -0.03 : 0); b.rotation.set(0.12 + sway * (i ? 0.7 : 1), 0.5 * Math.sign(u) * -1 + 0.3 * i, sway * 0.6); }); this.grip(o, V(u / small, 0.045, 0.047), facing(-o.side * 0.1, -0.62, 0), V(u / small + o.side * 0.24, -0.15, 0.27), FIST, small); };
      put(right, n > 2 ? [this.bags[0], this.bags[2]] : [this.bags[0]], x); if (both) put(left, [this.bags[1]], -x); left.group.visible = left.palm.visible = left.arm.visible = both; right.palm.visible = right.arm.visible = true;
    } else {
      left.palm.visible = left.arm.visible = false; h.position.set(lerp(Math.min(0.24, wide * 0.6), Math.min(0.2, wide * 0.42), near), -tall + lerp(0.03, 0.2, near) * small - low, -DEEP); h.rotation.set(-0.12, -0.12, -0.05 + 0.02 * Math.sin(this.time * 1.7));
      this.grip(right, V(0.048, -0.118, 0.052), facing(0.25, 1.05, 0), V(0.1, -0.3, 0.3), { curl: [0.5, 0.5, 0.35], spread: 0.03, thumb: [0.5, 0.35, 0.3] }, small);
    }
    if (this.what === 'parcel') left.palm.visible = left.arm.visible = right.palm.visible = right.arm.visible = true;
  }
  /** A hand on what is held: `at`, `turn` and `elbow` in its axes. */
  grip(o, at, turn, elbow, how, small) {
    const h = this.hold; h.updateMatrix(); const q = h.quaternion.clone().multiply(turn); o.put(at.applyMatrix4(h.matrix), q, elbow.applyMatrix4(h.matrix), true); o.palm.scale.set(o.side * small, small, small); o.arm.scale.set(small, small, 1); o.pose(how ?? GRIPS.hold, 1);
  }
}
