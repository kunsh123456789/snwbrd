import * as THREE from 'three';
import { land } from '../land.js';

const turn = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a)), clamp = THREE.MathUtils.clamp, UP = new THREE.Vector3(0, 1, 0);
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _e = new THREE.Euler();
const cloth = (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.95, flatShading: true });
const blob = (g, mat, r, scale, at) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1).scale(...scale).translate(...at), mat); m.castShadow = true; g.add(m); return m; };
const cone = (g, mat, r, h, at, rot = [0, 0, 0], n = 5) => { const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, n).applyMatrix4(_m.makeRotationFromEuler(_e.set(...rot)).setPosition(...at)), mat); m.castShadow = true; g.add(m); return m; };

/** Four legs and a tail. `keg`: with a little barrel under the chin. */
export function hound({ coat, light, size, ear = 'up', keg = false, long = 1 }) {
  const g = new THREE.Group(), body = new THREE.Group(), a = cloth(coat), b = cloth(light), ink = cloth('#17120f'), k = { g, body, legs: [] }; g.add(body);
  blob(body, a, 0.17, [0.95, 1, 1.95 * long], [0, 0.47, -0.02]); blob(body, b, 0.15, [0.9, 1.05, 1], [0, 0.45, 0.2 * long]);
  blob(body, a, 0.1, [0.95, 1.7, 1.15], [0, 0.55, 0.29 * long]);
  k.head = new THREE.Group(); k.head.position.set(0, 0.62, 0.36 * long); body.add(k.head); blob(k.head, a, 0.125, [1, 1, 1.05], [0, 0.05, 0.03]); blob(k.head, b, 0.07, [1, 0.85, 1.5], [0, 0.0, 0.14]); blob(k.head, ink, 0.026, [1.2, 0.9, 0.8], [0, 0.025, 0.245]); for (const s of [-1, 1]) { blob(k.head, ink, 0.017, [1, 1.1, 0.6], [s * 0.056, 0.082, 0.135]); if (ear === 'up') cone(k.head, a, 0.045, 0.12, [s * 0.072, 0.185, 0.0], [0, 0, -s * 0.18], 4); else blob(k.head, cloth(new THREE.Color(coat).multiplyScalar(0.6)), 0.062, [0.45, 1.35, 0.9], [s * 0.125, 0.02, 0.01]); }
  if (keg) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.14, 9).rotateZ(Math.PI / 2).translate(0, 0.42, 0.42), cloth('#8a5a34')); m.castShadow = true; body.add(m); const c = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.018, 5, 12).rotateX(1.15).translate(0, 0.54, 0.31), cloth('#a8343a')); body.add(c); }
  for (const z of [0.2, -0.25]) for (const x of [-0.085, 0.085]) { const p = new THREE.Group(); p.position.set(x, 0.42, z * long); const m = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.036, 0.4, 6).translate(0, -0.2, 0), z > 0 ? b : a); m.castShadow = true; p.add(m); blob(p, b, 0.046, [1, 0.7, 1.3], [0, -0.39, 0.02]); body.add(p); k.legs.push(p); }
  k.tail = new THREE.Group(); k.tail.position.set(0, 0.55, -0.32 * long); body.add(k.tail); blob(k.tail, a, 0.055, ear === 'up' ? [0.9, 1.2, 2.2] : [0.7, 0.7, 2.5], [0, ear === 'up' ? 0.07 : 0, -0.1]); g.scale.setScalar(size); return k;
}
function cat(coat, light) {
  const g = new THREE.Group(), a = cloth(coat), b = cloth(light), k = { g }; k.body = blob(g, a, 0.13, [1.25, 0.72, 1.55], [0, 0.085, 0]); blob(g, b, 0.06, [1.1, 0.7, 1], [0.03, 0.06, 0.16]); k.head = new THREE.Group(); k.head.position.set(0.07, 0.15, 0.17); g.add(k.head); blob(k.head, a, 0.072, [1.1, 0.95, 1], [0, 0, 0]); blob(k.head, b, 0.03, [1.2, 0.8, 1], [0, -0.018, 0.058]); for (const s of [-1, 1]) { cone(k.head, a, 0.03, 0.06, [s * 0.045, 0.075, 0], [0, 0, -s * 0.2], 4); blob(k.head, cloth('#c9b04a'), 0.012, [1.2, 0.5, 0.6], [s * 0.03, 0.012, 0.062]); }
  k.tail = new THREE.Group(); k.tail.position.set(-0.1, 0.05, -0.16); g.add(k.tail); blob(k.tail, a, 0.034, [0.9, 0.9, 4], [0, 0, 0.11]); k.tail.rotation.y = -0.6; return k;
}
const DOGS = [{ with: 'guard2', coat: '#4a4f5a', light: '#e4e2dc', size: 1.05 }, { with: 'dogwalker', coat: '#9a5a34', light: '#f0e8da', size: 1.32, ear: 'down', keg: true }, { with: 'dad', coat: '#7a3f22', light: '#b5703a', size: 0.62, ear: 'down', long: 1.5 }];
const FLOCK = 11, PECK = [[-2.5, 61.5], [10, 90.5], [-2, 41], [2.5, 140], [-30, 57], [3, 230]];

/** The animals, the snowballs and a child's sledge. All in the village's axes, inside `group`. `on(name, x, z)`: something to be heard. */
export class Life {
  constructor(group, stroll, cosy) {
    Object.assign(this, { group, stroll, cosy, on: () => {} }); const find = (id) => stroll.people.find((p) => p.who.id === id);
    this.dogs = DOGS.map((d) => { const k = hound(d), o = find(d.with); group.add(k.g); return { ...d, ...k, o, x: o.x + 1, z: o.z, heading: 0, speed: 0, phase: 0, sit: 0, next: 5 + 9 * Math.random() }; });
    this.cats = cosy.perches.filter((_, i) => i % 3 === 1).slice(0, 4).map((p, i) => { const k = cat(['#d08a4a', '#2c2a2e', '#8f8a88', '#e4dccf'][i % 4], ['#f0e4d2', '#f0ece6', '#e4e0dc', '#8a5a3a'][i % 4]); k.g.position.set(p.x, p.y, p.z); k.g.rotation.y = p.rot; group.add(k.g); return { ...k, ...p, look: 0 }; });
    this.birds = { at: PECK[0], t: 4, all: Array.from({ length: FLOCK }, (_, i) => ({ x: PECK[0][0] + Math.sin(i * 2.4) * Math.sqrt(i + 1) * 0.55, z: PECK[0][1] + Math.cos(i * 2.4) * Math.sqrt(i + 1) * 0.55, y: 0, heading: i * 1.7, fly: 0, own: i * 0.618 % 1 })) };
    const grey = new THREE.MeshStandardMaterial({ vertexColors: false, roughness: 0.9, flatShading: true, color: '#ffffff' }), make = (geo) => { const m = new THREE.InstancedMesh(geo, grey, FLOCK); m.castShadow = true; m.frustumCulled = false; group.add(m); return m; };
    this.body = make(new THREE.IcosahedronGeometry(0.075, 1).scale(0.85, 0.9, 1.6)); this.crown = make(new THREE.IcosahedronGeometry(0.038, 1).scale(1, 1.15, 1.35)); this.wings = [make(new THREE.BoxGeometry(0.17, 0.012, 0.13).translate(0.085, 0, 0)), make(new THREE.BoxGeometry(0.17, 0.012, 0.13).translate(-0.085, 0, 0))];
    const c = new THREE.Color(); for (let i = 0; i < FLOCK; i++) { c.set(['#7d848f', '#6a707c', '#a59a90', '#d6d4d0'][i % 4]); this.body.setColorAt(i, c); for (const w of this.wings) w.setColorAt(i, c); this.crown.setColorAt(i, c.set(i % 4 === 3 ? '#c9c6c2' : '#3f5a5c')); }
    this.ball = new THREE.Mesh(new THREE.IcosahedronGeometry(0.06, 1), new THREE.MeshStandardMaterial({ color: '#f4f8fc', roughness: 0.9 })); this.ball.castShadow = true; this.ball.visible = false; group.add(this.ball); this.pip = find('pip'); this.imp = find('imp'); this.next = 2; this.mine = 0;
    this.sledge = new THREE.Group(); const wood = cloth('#a5673a'), red = cloth('#a63d2f'); for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.05, 0.9).translate(s * 0.17, 0.025, 0), red); const n = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.05, 0.2).rotateX(-0.8).translate(s * 0.17, 0.09, 0.5), red); this.sledge.add(m, n); } for (let i = 0; i < 4; i++) this.sledge.add(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.025, 0.15).translate(0, 0.17, -0.3 + i * 0.2), wood)); this.sledge.children.forEach((m) => { m.castShadow = true; });
    this.rope = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1, 4).translate(0, 0.5, 0), cloth('#d8c8a0')); group.add(this.sledge, this.rope); this.mum = find('mum'); this.tot = find('tot');
  }

  /** `her`: { x, z, vx, vz } or null. */
  update(dt, her) {
    const t = this.stroll.time; this.time = t; for (const d of this.dogs) this.trot(d, dt, her, t); this.fly(dt, her, t); this.snowball(dt, t);
    for (const [i, c] of this.cats.entries()) { const far = her ? Math.hypot(her.x - c.x, her.z - c.z) : 99, to = far < 7 ? clamp(turn(c.rot, Math.atan2(her.x - c.x, her.z - c.z)), -1.2, 1.2) : 0; c.look += (to - c.look) * (1 - Math.exp(-3 * dt)); c.head.rotation.set(far < 7 ? -0.25 : 0.25, c.look, 0); c.body.scale.y = 1 + 0.035 * Math.sin(t * 1.6 + i); c.tail.rotation.y = -0.6 + 0.35 * Math.sin(t * 0.9 + i * 2) ** 3; }
    { const p = this.tot, m = this.mum; this.sledge.position.set(p.x, land(p.x, p.z) + 0.05, p.z); this.sledge.rotation.set(0, p.heading, 0); const a = _p.set(p.x + Math.sin(p.heading) * 0.55, land(p.x, p.z) + 0.14, p.z + Math.cos(p.heading) * 0.55), b = _s.set(m.x, land(m.x, m.z) + 0.78, m.z); this.rope.position.copy(a); b.sub(a); this.rope.scale.set(1, b.length(), 1); this.rope.quaternion.setFromUnitVectors(UP, b.normalize()); }
  }
  trot(d, dt, her, t) {
    const o = d.o, side = Math.cos(o.heading), fore = Math.sin(o.heading), fond = her && Math.hypot(her.x - d.x, her.z - d.z) < 5 && Math.hypot(her.vx, her.vz) < 0.6 && Math.hypot(her.x - o.x, her.z - o.z) < 7, to = fond ? { x: her.x + (d.x - her.x) / Math.max(0.1, Math.hypot(d.x - her.x, d.z - her.z)) * 0.95, z: her.z + (d.z - her.z) / Math.max(0.1, Math.hypot(d.x - her.x, d.z - her.z)) * 0.95 } : { x: o.x + side * 0.85 + fore * 0.3, z: o.z - fore * 0.85 + side * 0.3 };
    const dx = to.x - d.x, dz = to.z - d.z, far = Math.hypot(dx, dz); if (far > (d.leash ?? 14) && !fond) { d.x = to.x; d.z = to.z; }
    const want = far > 0.3 ? Math.min(d.fast ?? 3.6, far * 2.2) : 0; d.speed += (want - d.speed) * (1 - Math.exp(-6 * dt)); if (far > 0.12) { d.heading += clamp(turn(d.heading, Math.atan2(dx, dz)) * 6, -7, 7) * dt; const s = Math.min(d.speed * dt, far); d.x += dx / far * s; d.z += dz / far * s; } else if (fond) d.heading += clamp(turn(d.heading, Math.atan2(her.x - d.x, her.z - d.z)) * 4, -4, 4) * dt; this.stroll.keepOut(Object.assign(d, { who: d.who ?? {} }));
    d.phase += d.speed * dt * 5.5 / d.size; const go = clamp(d.speed / 0.8, 0, 1); d.still = d.speed < 0.15 ? (d.still ?? 0) + dt : 0; d.sit += ((d.still > 1.2 ? 1 : 0) - d.sit) * (1 - Math.exp(-5 * dt));
    d.g.position.set(d.x, land(d.x, d.z) + 0.02 * go * Math.abs(Math.sin(d.phase)), d.z); d.g.rotation.y = d.heading; d.body.rotation.x = -0.5 * d.sit; d.body.position.set(0, -0.09 * d.sit, 0); const drop = d.sit; // sitting: the back end goes down, the front legs stay up
    d.legs.forEach((l, i) => { l.rotation.x = 0.6 * go * Math.sin(d.phase + (i === 0 || i === 3 ? 0 : Math.PI)) + (i < 2 ? 0.5 : -0.95) * drop; }); d.tail.rotation.set(-0.5 + 0.3 * d.sit, 0.55 * Math.sin(t * (fond ? 17 : 7)) * (fond || d.still > 1 ? 1 : 0.4), 0); d.head.rotation.set((fond ? -0.35 : 0) + 0.42 * d.sit + 0.05 * Math.sin(t * 5), fond ? 0 : 0.4 * Math.sin(t * 0.5 + d.size * 9) * d.sit, fond ? 0.22 * Math.sin(t * 1.3) : 0);
    if ((d.next -= dt) < 0) { d.next = 9 + 16 * Math.random(); this.on('bark', d.x, d.z, 1.7 / d.size); }
  }
  /** Pecking about, until somebody comes too near. */
  fly(dt, her, t) {
    const b = this.birds, up = b.all[0].fly > 0; b.t += dt; const scare = !up && b.t > 3 && ((her && Math.hypot(her.x - b.at[0], her.z - b.at[1]) < 3.2 + 0.6 * Math.hypot(her.vx, her.vz)) || this.stroll.people.some((p) => p.speed > 0.6 && Math.hypot(p.x - b.at[0], p.z - b.at[1]) < 1.1));
    if (scare) { this.on('flap', ...b.at); b.t = 0; const others = PECK.filter((q) => q !== b.at && Math.hypot(q[0] - b.at[0], q[1] - b.at[1]) < 100 && !(her && Math.hypot(q[0] - her.x, q[1] - her.z) < 14)); b.at = others[Math.floor(Math.random() * others.length)] ?? b.at; for (const [i, o] of b.all.entries()) { o.from = { x: o.x, z: o.z, y: land(o.x, o.z) }; o.to = { x: b.at[0] + Math.sin(i * 2.4 + t) * Math.sqrt(i + 1) * 0.55, z: b.at[1] + Math.cos(i * 2.4 + t) * Math.sqrt(i + 1) * 0.55 }; o.fly = 1e-3; o.long = 3.2 + Math.hypot(o.to.x - o.x, o.to.z - o.z) / 11 + o.own * 0.8; } }
    for (const [i, o] of b.all.entries()) {
      let y, flap = 0, nod = 0; if (o.fly > 0) { o.fly += dt / o.long; const u = Math.min(1, o.fly), k = u * u * (3 - 2 * u), bend = Math.sin(u * Math.PI) * (5 + 4 * o.own), dx = o.to.x - o.from.x, dz = o.to.z - o.from.z, l = Math.hypot(dx, dz) || 1, x = o.from.x + dx * k + dz / l * bend, z = o.from.z + dz * k - dx / l * bend; if (u > 0.01) o.heading = Math.atan2(x - o.x, z - o.z); o.x = x; o.z = z; y = o.from.y + (land(o.to.x, o.to.z) - o.from.y) * k + Math.sin(u * Math.PI) * (7 + 3 * o.own); flap = 0.9 * Math.sin(t * 26 + i * 2); if (o.fly >= 1) { o.fly = 0; b.t = 0; } }
      else { const w = (t * 0.5 + o.own * 7) % 3; if (w < 0.35) { const s = 0.45 * dt; o.x += Math.sin(o.heading) * s; o.z += Math.cos(o.heading) * s; } else if (w > 2.9) o.heading += 2.4 * dt * (i % 2 ? 1 : -1); if (Math.hypot(o.x - b.at[0], o.z - b.at[1]) > 2.6) o.heading = Math.atan2(b.at[0] - o.x, b.at[1] - o.z); nod = w > 0.8 && w < 2.4 ? Math.max(0, Math.sin(t * 9 + i)) : 0; y = land(o.x, o.z); }
      const s = Math.sin(o.heading), c = Math.cos(o.heading); _q.setFromEuler(_e.set(0.45 * nod, o.heading, 0, 'YXZ')); this.body.setMatrixAt(i, _m.compose(_p.set(o.x, y + 0.1, o.z), _q, _s.setScalar(1))); this.crown.setMatrixAt(i, _m.compose(_p.set(o.x + s * (0.1 + 0.05 * nod), y + 0.2 - 0.13 * nod, o.z + c * (0.1 + 0.05 * nod)), _q, _s));
      this.wings.forEach((m, n) => { const e = n ? -1 : 1, open = o.fly > 0 ? 1 : 0.32; _q.setFromEuler(_e.set(0, o.heading, e * (o.fly > 0 ? flap : -1.1), 'YXZ')); m.setMatrixAt(i, _m.compose(_p.set(o.x + c * e * 0.045, y + 0.14, o.z - s * e * 0.045), _q, _s.set(open, 1, 1))); _s.setScalar(1); });
    }
    for (const m of [this.body, this.crown, ...this.wings]) m.instanceMatrix.needsUpdate = true;
  }
  /** One throws, the other gets it, and it is the other's turn. */
  snowball(dt, t) {
    const pair = [this.pip, this.imp]; if (pair.some((p) => p.away || p.hold)) { this.ball.visible = false; this.air = null; return; }
    if (this.air) { const a = this.air, u = (a.t += dt) / 0.75; if (u < 0) return; if (u >= 1) { this.air = null; this.ball.visible = false; a.b.hit = t; this.on('splat', a.b.x, a.b.z); this.next = 0.9 + 1.8 * Math.random(); } else { this.ball.visible = true; this.ball.position.set(a.a.x + (a.b.x - a.a.x) * u, a.y + (a.end - a.y) * u + 3.4 * u * (1 - u), a.a.z + (a.b.z - a.a.z) * u); } return; }
    if ((this.next -= dt) <= 0) { const a = pair[this.mine], b = pair[1 - this.mine]; this.mine = 1 - this.mine; a.threw = t; this.next = 9; this.air = { a, b, t: -0.28, y: land(a.x, a.z) + 1.25, end: land(b.x, b.z) + 0.85 }; }
  }
}
