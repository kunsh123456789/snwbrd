import * as THREE from 'three';
import { TERRACE } from '../runs.js';
import { Kit, rnd } from '../Kit.js';
import { WOOD, DARK, STEEL } from '../rooms/furniture.js';
import { cart } from './homes.js';

const LONG = 560, OFF = 34, _p = new THREE.Vector3(), _q = new THREE.Vector3(), _o = new THREE.Object3D(), { clamp, smoothstep } = THREE.MathUtils;
/** Where the rails go: metres along them to a place, down and round and never the same way for long. */
export const railAt = (u, out = new THREE.Vector3()) => out.set(15 * Math.sin(u * 0.019) + 5 * Math.sin(u * 0.053 + 1) - 5 * Math.sin(1), -0.11 * u + 2.6 * (Math.cos(u * 0.045) - 1), -u);
/** What hangs beside the rails: `side` -1 left, 1 right, 0 over the middle. A beam has to be leaned away from. */
export const THINGS = (() => { let n = 4711; const r = () => (n = (n * 16807) % 2147483647) / 2147483647, out = []; let side = 1; for (let u = 46, i = 0; u < LONG - 40; i++) { if (i % 4 === 3) { out.push({ u: u + 4, side, beam: true }); u += 15; side = -side; } else { side = r() < 0.72 ? -side : 0; const len = 2 + Math.floor(r() * 3); for (let k = 0; k < len; k++) out.push({ u: u + k * 3.2, side }); u += len * 3.2 + 8; if (!side) side = r() < 0.5 ? -1 : 1; } } return out; })();
export const CRYSTALS = THINGS.filter((t) => !t.beam).length;
/** Whether leaning so far gets it. */
export const reaches = (lean, side) => (side ? lean * side > 0.42 : Math.abs(lean) < 0.55);

/** Through the old mine in a cart without brakes. She leans, and with her his hands: whatever she leans to, she gets. */
export class CartRide {
  /** `o`: resort, input, fx(list), over({ got, all }), line(what, much). */
  constructor(o) { Object.assign(this, o); }
  start() {
    const { rooms, walker: w } = this.resort, home = this.home = new THREE.Group(); home.position.y = -60; rooms.root.add(home); this.room = rooms.now.group; this.room.visible = false; this.back = rooms.scene.background; this.shades = rooms.root.children.filter((o) => o.isHemisphereLight || o.isDirectionalLight).map((l) => [l, l.intensity, l.castShadow]); for (const [l, i] of this.shades) l.intensity = i * (l.isHemisphereLight ? 0.3 : 0.12); rooms.scene.background = new THREE.Color(0x0b090c); this.lamps = rooms.lamps.map((l) => ({ p: l.position.clone(), i: l.intensity, c: l.color.clone(), d: l.distance }));
    // the way through the rock: rings of stones, none of them quite round
    const N = 150, K = 12, pos = [], col = [], idx = [], a = new THREE.Vector3(), c = new THREE.Color(); for (let i = 0; i <= N; i++) { const u = -14 + (LONG + 40) * i / N; railAt(u, a); for (let j = 0; j < K; j++) { const t = (j / K) * 6.283, r = 3.1 + rnd(-0.45, 0.6), y = Math.max(-0.12 + rnd(-0.05, 0.05), 1.6 + Math.cos(t) * r); pos.push(a.x + Math.sin(t) * (r + 0.3), a.y + y, a.z + rnd(-0.6, 0.6)); c.set(j % 5 ? '#6a5f63' : '#7d6d68').multiplyScalar(rnd(0.75, 1.15)); col.push(c.r, c.g, c.b); if (i < N) { const q = i * K + j, s = i * K + (j + 1) % K; idx.push(q, s, q + K, s, s + K, q + K); } } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); const flat = g.toNonIndexed(); flat.computeVertexNormals(); home.add(new THREE.Mesh(flat, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide })));
    const curve = (s) => new THREE.CatmullRomCurve3(Array.from({ length: 140 }, (_, i) => { const u = -10 + i * (LONG + 20) / 139, d = this.dir(u); return railAt(u).add(_q.set(-d.z * 0.5 * s, 0.09, d.x * 0.5 * s)); })), steel = new THREE.MeshStandardMaterial({ color: STEEL, metalness: 0.7, roughness: 0.35 }); for (const s of [-1, 1]) home.add(new THREE.Mesh(new THREE.TubeGeometry(curve(s), 420, 0.045, 5), steel));
    const wood = (n, step, size, color, at) => { const m = new THREE.InstancedMesh(new THREE.BoxGeometry(...size), new THREE.MeshStandardMaterial({ color, roughness: 0.9 }), n); for (let i = 0; i < n; i++) { const u = i * step, d = this.dir(u); railAt(u, _p); _o.position.set(_p.x + at[0] * -d.z, _p.y + at[1], _p.z + at[0] * d.x); _o.rotation.set(0, Math.atan2(-d.x, -d.z), 0); _o.updateMatrix(); m.setMatrixAt(i, _o.matrix); } m.frustumCulled = false; home.add(m); };
    wood(Math.floor(LONG / 0.9), 0.9, [1.5, 0.08, 0.2], DARK, [0, 0.02]); const F = Math.floor(LONG / 8); wood(F, 8, [0.24, 3.4, 0.24], WOOD, [-2.1, 1.6]); wood(F, 8, [0.24, 3.4, 0.24], WOOD, [2.1, 1.6]); wood(F, 8, [4.7, 0.28, 0.28], WOOD, [0, 3.35]); wood(F, 8, [0.16, 0.2, 0.16], '#ffcf80', [0, 3.08]);
    this.things = THINGS.map((t) => ({ ...t, gone: false })); const list = this.things.filter((t) => !t.beam), glow = this.glow = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.2).scale(0.8, 1.7, 0.8), new THREE.MeshBasicMaterial({ color: '#ffffff' }), list.length), hue = [new THREE.Color(0.5, 2.2, 2.6), new THREE.Color(1.5, 0.8, 2.8), new THREE.Color(2.6, 0.8, 1.5)]; glow.frustumCulled = false; list.forEach((t, i) => { t.i = i; this.put(t, 0); glow.setColorAt(i, hue[t.side + 1]); }); home.add(glow);
    for (const t of this.things) if (t.beam) { const k = new Kit(), d = this.dir(t.u); k.box([1.5, 0.3, 0.3], WOOD, { at: [t.side * 1.35, 1.55, 0], rot: [0, 0, t.side * 0.12] }); for (let i = 0; i < 4; i++) k.box([0.18, 0.31, 0.31], i % 2 ? '#f4efe4' : '#d3202f', { at: [t.side * (0.8 + i * 0.3), 1.52 + i * 0.036, 0], rot: [0, 0, t.side * 0.12], mat: 'glow' }); const b = k.build(); railAt(t.u, b.position); b.rotation.y = Math.atan2(-d.x, -d.z); home.add(b); }
    const k = new Kit(); cart(k); this.cart = k.build(); home.add(this.cart); this.u = 0; this.v = 3; this.lean = 0; this.got = 0; this.t = 0; this.bump = 0; this.done = false; w.sit(true); w.part = null; w.mood = 'happy'; this.resort.driven = (dt) => this.drive(dt); this.resort.near = null; this.place(0);
  }
  dir(u) { railAt(u - 0.5, _p); return railAt(u + 0.5, new THREE.Vector3()).sub(_p).normalize(); }
  put(t, spin) { const d = this.dir(t.u); railAt(t.u, _o.position); _o.position.x += -d.z * t.side * 1.25; _o.position.z += d.x * t.side * 1.25; _o.position.y += t.side ? 1.35 : 2.05; _o.rotation.set(0, spin, 0.2); _o.scale.setScalar(t.gone ? 1e-5 : 1); _o.updateMatrix(); this.glow.setMatrixAt(t.i, _o.matrix); this.glow.instanceMatrix.needsUpdate = true; }
  drive(dt) {
    dt = Math.min(dt, 0.05); const { input, resort } = this, pad = navigator.getGamepads?.().find((g) => g && g.connected); this.t += dt; resort.look.take(); let to = input.has('KeyD', 'ArrowRight') - input.has('KeyA', 'ArrowLeft'); if (pad && Math.abs(pad.axes[0]) > 0.2) to = pad.axes[0]; if (input.touch?.walk) to = input.touch.stick.x || to; this.lean += (clamp(to, -1, 1) - this.lean) * (1 - Math.exp(-9 * dt));
    this.v += (13 + 6 * smoothstep(this.u, 0, LONG * 0.8) - this.v) * (1 - Math.exp(-0.9 * dt)); this.u += this.v * dt; this.bump *= Math.exp(-5 * dt);
    for (const t of this.things) { if (t.past || t.u > this.u + 0.4) continue; t.past = true; if (t.beam) { if (this.lean * t.side > 0.3) { this.bump = 1; this.v *= 0.55; this.got = Math.max(0, this.got - 3); this.fx([{ name: 'thud', gain: 0.8, rate: 0.8 }, { name: 'wood', gain: 0.8 }]); resort.walker.mood = 'grimace'; } } else if (reaches(this.lean, t.side)) { t.gone = true; this.got++; this.fx([{ name: 'bell', gain: 0.1, rate: 1.2 + 0.05 * (this.got % 12) }]); } this.line('Crystals', `${this.got} of ${CRYSTALS}`); }
    for (const t of this.things) if (!t.beam && Math.abs(t.u - this.u - 25) < 45) this.put(t, this.t * 2 + t.u); if ((this.clack = (this.clack ?? 0) - this.v * dt) < 0) { this.clack = 4.5; this.fx([{ name: 'metal', gain: 0.1, rate: 0.5 }, { name: 'metal', gain: 0.08, rate: 0.55, delay: 0.09 }]); }
    if (this.t > 1 && input.consume('KeyE')) this.finish(); input.consume('Space'); input.consume('KeyQ'); this.place(dt); if (this.u > LONG - 12) this.finish();
  }
  place(dt) {
    const { resort } = this, w = resort.walker, cam = resort.camera, d = this.dir(this.u), y = -60 + TERRACE.y, p = railAt(this.u, new THREE.Vector3()), head = Math.atan2(d.x, d.z), roll = this.lean * 0.3 + this.bump * 0.2 * Math.sin(this.t * 40), side = this.lean * 0.38; this.cart.position.copy(p); this.cart.rotation.set(Math.atan2(d.y, Math.hypot(d.x, d.z)), head + Math.PI, -roll, 'YXZ');
    w.heading = head; w.velocity.set(0, 0, 0); w.position.set(p.x - d.z * side + d.x * (w.seatForward + 0.15), p.y + y + 0.72 - w.seatHeight, p.z + TERRACE.z + d.x * side + d.z * (w.seatForward + 0.15)); w.group.rotation.z = 0; w.update(dt);
    railAt(this.u - 4.2, _p); railAt(this.u + 7, _q); cam.position.set(_p.x - d.z * side * 0.6, _p.y + y + 2.55 + 0.05 * Math.sin(this.t * 23), _p.z + TERRACE.z); cam.up.set(0, 1, 0); cam.lookAt(_q.x, _q.y + y + 1.0, _q.z + TERRACE.z); cam.rotateZ(-this.lean * 0.07); const fov = 60 + this.v * 0.55; if (Math.abs(cam.fov - fov) > 0.05) { cam.fov = fov; cam.updateProjectionMatrix(); }
    resort.rooms.lamps.forEach((l, i) => { railAt(this.u + [2, 13, 24, 36, -3][i], l.position); l.position.y += -60 + [2.6, 2.4, 2.3, 2.2, 2.6][i]; l.color.set(i % 2 ? 0xffa050 : 0xffd0a0); l.intensity = [16, 26, 30, 30, 10][i]; l.distance = 24; }); resort.ui.offer('Get out early'); resort.ui.say('');
  }
  finish() { if (this.done) return; this.done = true; this.over({ got: this.got, all: CRYSTALS }); }
  /** Everything as it was: called behind a fade. */
  stop() { const { resort } = this, { rooms, walker: w } = resort; resort.driven = null; w.sit(false); w.mood = null; this.room.visible = true; rooms.scene.background = this.back; for (const [l, i] of this.shades) l.intensity = i; this.home.removeFromParent(); this.home.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); } }); rooms.lamps.forEach((l, i) => { const s = this.lamps[i]; l.position.copy(s.p); l.intensity = s.i; l.color.copy(s.c); l.distance = s.d; }); this.line(null); }
}
