import * as THREE from 'three';
import { Fumes } from '../render/Fumes.js';
import { Kit } from '../resort/Kit.js';
import { calm } from '../resort/calm.js';
import { TERRACE } from '../resort/runs.js';

const STEEL = '#59636d', IRON = '#30363e', TEAL = '#1f6a6d', CREAM = '#e9dfc8', ORANGE = '#d9693a', BRASS = '#c4933f', GLOW = '#7fd6ff';
/** Where its tower stands, beyond the lodge, and how high the machine sits. World metres. */
export const MACHINE = { x: -70, z: TERRACE.z - 1, high: 45 };
const { smoothstep, lerp } = THREE.MathUtils, V = (x, y, z) => new THREE.Vector3(x, y, z), rand = (a, b) => a + Math.random() * (b - a);

/** Fire, smoke and snow in the air. Each cloud swells, cools from one colour to another, and thins away. */
class Puffs {
  constructor(max, fire) { this.max = max; this.fire = fire; this.list = []; this.c = new THREE.Color(); }
  add(p, v, life, size, from, to, { fall = 0, drag = 1.2, delay = 0 } = {}) { if (this.list.length < this.max) this.list.push({ p: p.clone(), v: v.clone(), t: -delay, life, size, from, to, fall, drag, own: Math.random(), fire: this.fire }); }
  update(dt) {
    this.list = this.list.filter((q) => (q.t += dt) < q.life);
    for (const q of this.list) if (q.t >= 0) { q.v.multiplyScalar(Math.exp(-q.drag * dt)); q.v.y -= q.fall * dt; q.p.addScaledVector(q.v, dt); }
  }
  clear() { this.list = []; }
}
const C = (r, g, b) => new THREE.Color(r, g, b), HOT = C(9, 5.2, 1.6), EMBER = C(2.2, 0.35, 0.05), SOOT = C(0.018, 0.016, 0.02), ASH = C(0.11, 0.10, 0.12), WHITE = C(0.95, 0.97, 1), MIST = C(0.75, 0.82, 0.92), SPARK = C(12, 8, 3), BLUE = C(1.5, 5, 9);

/** Lily's snow machine, up on its tower: a great drum with a fan in its mouth. `stress` shakes it; `blow()` is the end of it. */
export class Machine {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group(); this.group.position.set(MACHINE.x, TERRACE.y, MACHINE.z); this.group.rotation.y = 0.95; scene.add(this.group); // its mouth is toward the finish
    this.top = V(MACHINE.x, TERRACE.y + MACHINE.high, MACHINE.z);
    this.tower(); this.head = new THREE.Group(); this.head.position.y = MACHINE.high; this.group.add(this.head); this.build();
    this.stub = new Kit(); // what is left of it afterwards
    this.stub.box([3.2, 0.25, 0.3], IRON, { at: [0.3, 0.3, 0.9], rot: [0, 0.2, 0.35] }).box([2.4, 0.2, 0.25], IRON, { at: [-0.7, 0.6, -0.8], rot: [0.2, 0, -0.6] }).pipe([[0.8, 0, 0.2], [1.1, 1.6, 0.3], [2.1, 2.1, 0.6]], 0.13, STEEL, { mat: 'metal' }).cyl(1.5, 0.9, 1.1, '#23262c', { at: [-0.2, 0.55, 0], open: true, sides: 9 });
    this.stub = this.stub.build(); this.stub.position.y = MACHINE.high; this.group.add(this.stub);
    calm(this.group);
    this.fire = new Puffs(420, 1); this.smoke = new Puffs(620, 0); this.air = new Fumes(1040); this.eye = V(); scene.add(this.air.object);
    this.air.object.onBeforeRender = (_r, _s, camera) => camera.getWorldPosition(this.eye);
    this.ring = new THREE.Mesh(new THREE.RingGeometry(0.55, 1.12, 96, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uA: { value: 0 } }, // the push of air: sharp in front, trailing off behind
      vertexShader: 'varying vec2 vQ; void main() { vQ = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform float uA; varying vec2 vQ; void main() { float r = length(vQ), t = atan(vQ.y, vQ.x), w = 0.02 * sin(t * 7.0) + 0.012 * sin(t * 17.0 + 2.0), a = smoothstep(0.58, 1.0, r + w) * smoothstep(1.06, 1.0, r + w); gl_FragColor = vec4(vec3(1.5, 1.42, 1.35), a * a * uA); }' })); this.ring.visible = false; scene.add(this.ring);
    this.light = new THREE.PointLight(0xff8a3c, 0, 260, 1.2); this.light.position.copy(this.top); scene.add(this.light); // lights the snow and faces below
    this.time = 0; this.reset(false);
  }
  tower() {
    const k = new Kit(), H = MACHINE.high, half = (y) => lerp(3.4, 1.5, y / H);
    for (const x of [-1, 1]) for (const z of [-1, 1]) k.pipe([[x * half(0) * 1.05, -8, z * half(0) * 1.05], [x * half(H), H - 0.4, z * half(H)]], 0.2, STEEL, { mat: 'metal' });
    for (let y = 0; y < H - 5; y += 5) { const a = half(y), b = half(y + 5); for (const s of [-1, 1]) for (const f of [-1, 1]) { k.pipe([[-a * f, y, s * a], [b * f, y + 5, s * b]], 0.085, STEEL, { mat: 'metal' }); k.pipe([[s * a, y, -a * f], [s * b, y + 5, b * f]], 0.085, STEEL, { mat: 'metal' }); k.pipe([[-b, y + 5, s * b], [b, y + 5, s * b]], 0.1, STEEL); k.pipe([[s * b, y + 5, -b], [s * b, y + 5, b]], 0.1, STEEL); } }
    k.box([5.4, 0.3, 5.4], IRON, { at: [0, H - 0.3, 0] }).cyl(0.35, 0.35, H, TEAL, { at: [0, H / 2, 0], sides: 8 }); // the platform, and the water up to it
    for (const s of [-1, 1]) for (const f of [-1, 0, 1]) { k.pipe([[s * 2.6, H - 0.2, f * 2.6], [s * 2.6, H + 0.9, f * 2.6]], 0.05, BRASS); k.pipe([[f * 2.6, H - 0.2, s * 2.6], [f * 2.6, H + 0.9, s * 2.6]], 0.05, BRASS); }
    this.group.add(k.build());
  }
  /** Built as the pieces it will fly apart into. */
  build() {
    this.pieces = [];
    const piece = (at, make, weight = 1) => { const k = new Kit(); make(k); const g = k.build(); g.position.set(...at); this.head.add(g); this.pieces.push({ g, home: g.position.clone(), weight }); return g; };
    const drum = (z, r0, r1, l, color) => (k) => { k.cyl(r0, r1, l, color, { rot: [Math.PI / 2, 0, 0], sides: 14 }).torus(Math.max(r0, r1) + 0.03, 0.1, IRON, { at: [0, 0, l / 2] }); for (let i = 0; i < 14; i += 2) { const a = (i / 14) * 6.283; k.ball(0.07, BRASS, { at: [Math.cos(a) * r1 * 1.02, Math.sin(a) * r1 * 1.02, l / 2 - 0.25], detail: 0 }); } };
    piece([0, 2.4, 2.3], (k) => { k.cyl(1.55, 2.05, 1.7, ORANGE, { rot: [Math.PI / 2, 0, 0], sides: 14, open: true }).cyl(1.45, 1.95, 1.68, '#23262c', { rot: [Math.PI / 2, 0, 0], sides: 14 }).torus(2.05, 0.16, CREAM, { at: [0, 0, 0.85] }); for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; k.cyl(0.05, 0.09, 0.3, BRASS, { at: [Math.cos(a) * 2.05, Math.sin(a) * 2.05, 1], rot: [Math.PI / 2, 0, 0], mat: 'metal' }); } }, 1.3);
    this.fan = piece([0, 2.4, 3.05], (k) => { k.ball(0.42, CREAM, { scale: [1, 1, 1.3] }); for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.283; k.box([0.5, 1.35, 0.07], STEEL, { at: [Math.cos(a + 1.571) * 1.0, Math.sin(a + 1.571) * 1.0, 0], rot: [0.45, 0, a], mat: 'metal' }); } }, 0.7);
    piece([0, 2.4, 0.5], drum(0, 1.6, 1.6, 1.9, TEAL), 1.5); piece([0, 2.4, -1.4], drum(0, 1.25, 1.55, 1.9, CREAM), 1.4);
    piece([0, 2.4, -2.7], (k) => k.ball(1.2, ORANGE, { scale: [1, 1, 0.7], detail: 2 }).cyl(0.3, 0.3, 0.7, IRON, { at: [0, 0, -0.9], rot: [Math.PI / 2, 0, 0] }), 1.1);
    for (const s of [-1, 1]) { piece([s * 2.0, 3.0, -0.6], (k) => k.cyl(0.5, 0.5, 2.1, s > 0 ? ORANGE : CREAM, { rot: [Math.PI / 2, 0, 0] }).ball(0.5, STEEL, { at: [0, 0, 1.05], scale: [1, 1, 0.6] }).ball(0.5, STEEL, { at: [0, 0, -1.05], scale: [1, 1, 0.6] }), 0.9); piece([s * 1.7, 1.0, 0.4], (k) => k.box([0.5, 1.9, 2.4], IRON, { rot: [0, 0, s * 0.3] }), 1.3); }
    piece([0.4, 4.4, 0.2], (k) => k.pipe([[-1.3, -0.4, 0.8], [-1.3, 0.6, 0.6], [0.6, 0.8, -0.2], [1.3, 0, -0.9]], 0.16, BRASS, { mat: 'metal' }), 0.6);
    piece([-0.5, 4.5, -1.2], (k) => k.cyl(0.32, 0.42, 1.7, IRON, { at: [0, 0.4, 0] }).cyl(0.5, 0.5, 0.16, ORANGE, { at: [0, 1.3, 0] }), 0.8);
    piece([1.1, 4.9, 1.1], (k) => k.cyl(0.05, 0.05, 1.9, STEEL, { at: [0, 0, 0] }).add(new THREE.ConeGeometry(0.75, 0.35, 10, 1, true), CREAM, { at: [0, 1.1, 0], rot: [2.4, 0, 0] }).ball(0.12, '#ff5a3c', { at: [0, 1.35, 0], mat: 'glow' }), 0.4);
    this.core = piece([0, 3.75, 0.5], (k) => k.cyl(0.42, 0.42, 0.7, GLOW, { mat: 'glow' }).torus(0.45, 0.08, BRASS, { rot: [Math.PI / 2, 0, 0], at: [0, 0.35, 0] }).torus(0.45, 0.08, BRASS, { rot: [Math.PI / 2, 0, 0], at: [0, -0.35, 0] }), 0.6);
    for (let i = 0; i < 6; i++) piece([rand(-1, 1), rand(1.6, 3.2), rand(-1.5, 1.5)], (k) => k.torus(rand(0.25, 0.5), 0.12, i % 2 ? BRASS : STEEL, { sides: 9, mat: 'metal' }).box([0.7, 0.12, 0.12], IRON), 0.5); // cogs, hidden inside until it bursts
  }

  /** Whole and at work, or long gone. */
  reset(gone) {
    this.gone = gone; this.stress = 0; this.blown = 0; this.shake = 0;
    this.head.visible = !gone; this.stub.visible = gone;
    this.head.position.set(0, MACHINE.high, 0); this.head.rotation.set(0, 0, 0);
    for (const p of this.pieces) { if (p.g.parent !== this.head) this.head.add(p.g); p.g.position.copy(p.home); p.g.rotation.set(0, 0, 0); p.g.visible = true; p.v = null; }
    this.fire.clear(); this.smoke.clear(); this.draw(); this.ring.visible = false; this.light.intensity = 0;
  }

  /** A burst of fire at a point: `big` 0.3 for a bang, 1 for the lot. */
  burst(at, big) {
    const v = V();
    const way = () => v.set(rand(-1, 1), rand(-0.6, 1), rand(-1, 1)).normalize();
    for (let i = 0; i < 90 * big; i++) this.fire.add(at, way().multiplyScalar(rand(4, 30) * (0.4 + big)), rand(0.7, 2.1) * (0.6 + 0.6 * big), rand(1, 3.4) * (0.4 + 0.8 * big), HOT, EMBER, { drag: 2.6, delay: rand(0, 0.12) });
    for (let i = 0; i < 40 * big; i++) this.fire.add(at, way().multiplyScalar(rand(18, 46) * (0.5 + 0.5 * big)), rand(0.8, 2.0), rand(0.08, 0.24), SPARK, EMBER, { fall: 9, drag: 0.5 });
    for (let i = 0; i < 120 * big; i++) this.smoke.add(at, way().multiplyScalar(rand(3, 21) * (0.4 + big)), rand(2.6, 6.5), rand(1.2, 4.2) * (0.5 + 0.7 * big), i % 3 ? SOOT : ASH, ASH, { drag: 1.7, fall: -0.7, delay: rand(0.08, 0.4) });
    for (let i = 0; i < 70 * big; i++) this.smoke.add(at, way().multiplyScalar(rand(10, 34) * (0.4 + 0.6 * big)), rand(1.4, 3.6), rand(0.15, 0.7), WHITE, MIST, { drag: 1.1, fall: 5, delay: rand(0, 0.15) }); // all the snow it had in it
    this.flash = Math.max(this.flash ?? 0, big); this.shake = Math.max(this.shake, big);
  }
  blow() {
    if (this.blown) return;
    this.blown = 1e-3; this.head.updateWorldMatrix(true, true);
    this.burst(this.centre, 1);
    this.pieces.forEach((p, i) => { this.scene.attach(p.g); const a = i * 2.4 + 0.4, out = rand(13, 27) / Math.sqrt(p.weight); p.v = V(Math.cos(a) * out, rand(9, 24), Math.sin(a) * out); p.r = V(rand(-6, 6), rand(-6, 6), rand(-4, 4)); p.puff = 0; });
    this.stub.visible = true;
    this.ring.position.copy(this.centre); this.ring.visible = true; this.ringT = 0;
  }
  get centre() { return V(0, 2.6, 0.4).applyMatrix4(this.head.matrixWorld); }

  /** All of it, the farthest first, as last seen. */
  draw() {
    const all = [...this.smoke.list, ...this.fire.list].filter((q) => q.t >= 0), a = this.air, c = this.fire.c; a.uniforms.uFlash.value = Math.min(1, (this.flash ?? 0) * 1.4);
    for (const q of all) q.far = q.p.distanceToSquared(this.eye); all.sort((p, q) => q.far - p.far); a.begin();
    for (const q of all) { const k = q.t / q.life, small = q.size < 0.3; c.lerpColors(q.from, q.to, smoothstep(k, 0, 0.6)); a.put(q.p.x, q.p.y, q.p.z, q.size * (small ? 1.5 * (1 - 0.6 * k) : 1.75 * smoothstep(k, -0.05, 0.12) * lerp(0.6, 1.25, Math.sqrt(k))), (q.fire ? 1 : 0.9) * smoothstep(k, 0, 0.05) * (1 - smoothstep(k, q.fire ? 0.45 : 0.3, 1)), small ? 0 : k, q.own, c.r, c.g, c.b, q.fire); }
    a.end();
  }
  update(dt, working = true) {
    this.time += dt; const t = this.time, s = this.stress;
    if (this.head.visible && !this.blown) {
      this.fan.rotation.z += dt * (5 + 26 * s);
      const j = 0.16 * s * s; this.head.position.set(rand(-j, j), MACHINE.high + rand(-j, j) * 0.6, rand(-j, j)); this.head.rotation.set(0.03 * s * Math.sin(t * 17), 0.05 * s * Math.sin(t * 11), 0.08 * s * Math.sin(t * 23));
      this.core.children.forEach((m) => { if (m.material.isMeshBasicMaterial) m.material.color.setRGB(1 + 3 * s + s * 3 * Math.sin(t * 30), 1.4 - 0.7 * s, 1.6 - 1.4 * s); });
      if (working && Math.random() < dt * (26 + 60 * s)) { // snow out of its mouth, more and wilder
        const mouth = V(rand(-1, 1), 2.4 + rand(-1, 1), 4).applyMatrix4(this.head.matrixWorld), v = V(rand(-0.25, 0.25) * (1 + 3 * s), 0.18 + rand(-0.1, 0.2) * (1 + 3 * s), 1).transformDirection(this.head.matrixWorld).multiplyScalar(rand(9, 14) * (1 + s));
        this.smoke.add(mouth, v, rand(1.6, 2.8), rand(0.18, 0.55) * (1 + 0.5 * s), WHITE, MIST, { drag: 0.7, fall: 3 });
      }
      if (s > 0.35 && Math.random() < dt * 60 * s) { const at = this.centre.add(V(rand(-1.8, 1.8), rand(-1.5, 2), rand(-1.8, 1.8))); for (let i = 0; i < 5; i++) this.fire.add(at, V(rand(-7, 7), rand(0, 9), rand(-7, 7)), rand(0.3, 0.8), rand(0.05, 0.11) * (1 + s), i % 2 ? BLUE : SPARK, EMBER, { fall: 9 }); if (Math.random() < 0.6) this.smoke.add(at, V(-2, 4, -1), rand(1.2, 2.4), rand(0.6, 1.4), SOOT, ASH, { fall: -1 }); }
    }
    if (this.blown) {
      this.blown += dt;
      for (const p of this.pieces) if (p.v && p.g.visible) {
        p.v.y -= 9.81 * dt * 0.8; p.v.multiplyScalar(Math.exp(-0.06 * dt)); p.g.position.addScaledVector(p.v, dt); p.g.rotation.x += p.r.x * dt; p.g.rotation.y += p.r.y * dt; p.g.rotation.z += p.r.z * dt;
        if ((p.puff -= dt) < 0) { p.puff = 0.055; this.smoke.add(p.g.position, V(rand(-0.6, 0.6), rand(0, 1), rand(-0.6, 0.6)), rand(1.1, 2.3), rand(0.4, 1.0) * p.weight, ASH, ASH, { drag: 1 }); if (this.blown < 1.6) this.fire.add(p.g.position, V(0, 0, 0), 0.4, 0.55 * p.weight, HOT, EMBER); }
        if (p.g.position.y < TERRACE.y - 6) p.g.visible = false;
      }
      this.ringT += dt; const k = this.ringT / 1.1; this.ring.visible = k < 1; this.ring.scale.setScalar(2 + 62 * (1 - (1 - Math.min(1, k)) ** 2.2)); this.ring.material.uniforms.uA.value = 0.6 * Math.max(0, 1 - k) ** 1.4; this.ring.rotation.x = 1.25;
      if (this.blown > 0.9) this.head.visible = false;
      if (Math.random() < dt * 14) this.smoke.add(this.top.clone().add(V(rand(-1, 1), 0.5, rand(-1, 1))), V(-1, rand(3, 5), 0.5), rand(3, 5), rand(1, 2.4), SOOT, ASH, { drag: 0.3, fall: -0.4 });
    } else if (this.gone && working && Math.random() < dt * 2.2) this.smoke.add(this.top.clone().add(V(rand(-1, 1), 0.6, rand(-1, 1))), V(-1, rand(1.5, 2.6), 0.5), rand(4, 6), rand(0.6, 1.4), SOOT, ASH, { drag: 0.15, fall: -0.2 }); // the wreck goes on smouldering
    this.flash = Math.max(0, (this.flash ?? 0) - dt * 1.1); this.light.intensity = 5200 * this.flash ** 2 * (0.8 + 0.2 * Math.random());
    this.shake = Math.max(0, this.shake - dt * 0.9);
    this.fire.update(dt); this.smoke.update(dt); this.draw();
  }
}
