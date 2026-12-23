import * as THREE from 'three';
import { Kit } from '../resort/Kit.js';
import { calm } from '../resort/calm.js';
import { TERRACE } from '../resort/runs.js';
import { Billows, Sparks, Shards, shell } from './Blast.js';

const STEEL = '#59636d', IRON = '#30363e', TEAL = '#1f6a6d', CREAM = '#e9dfc8', ORANGE = '#d9693a', BRASS = '#c4933f', GLOW = '#7fd6ff';
/** Where its tower stands, beyond the lodge, and how high the machine sits. World metres. */
export const MACHINE = { x: -70, z: TERRACE.z - 1, high: 45 };
const { smoothstep, lerp } = THREE.MathUtils, V = (x, y, z) => new THREE.Vector3(x, y, z), rand = (a, b) => a + Math.random() * (b - a);

const C = (r, g, b) => new THREE.Color(r, g, b), SOOT = C(0.036, 0.038, 0.045), ASH = C(0.10, 0.105, 0.12), WHITE = C(0.86, 0.90, 0.96), SCRAP = [STEEL, IRON, TEAL, ORANGE, '#17191d', '#17191d'].map((c) => new THREE.Color(c));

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
    this.smoke = new Billows(scene, 2800); this.sparks = new Sparks(scene, 700); this.shards = new Shards(scene, 170, TERRACE.y - 6);
    this.shell = shell(scene);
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
    this.smoke.clear(); this.sparks.clear(); this.shards.clear(); this.shell.visible = false; this.flash = 0; this.light.intensity = 0;
  }

  /** A ball of burning gas at a point, `big` times the size of the main one, bulging more some ways than others. */
  burst(at, big, delay = 0) {
    const way = () => V(rand(-1, 1), rand(-0.75, 1), rand(-1, 1)).normalize(), bulges = Array.from({ length: 6 }, () => ({ to: way(), far: rand(0.25, 0.75) }));
    for (let i = 0; i < 210 * big; i++) {
      const to = way(), far = 0.6 + bulges.reduce((n, b) => n + b.far * Math.max(0, to.dot(b.to)) ** 6, 0), out = Math.cbrt(Math.random()); // thrown hard and stopped by the air almost at once
      this.smoke.add(at, to.multiplyScalar(74 * big ** 0.6 * far * out), rand(6, 13), lerp(7.4, 3.2, out * Math.random() ** 0.6) * big ** 0.6, SOOT.clone().lerp(ASH, Math.random() ** 2 * 0.4), { heat: rand(0.85, 1.6) * (1.15 - 0.25 * out), cool: rand(0.6, 1.9), from: 0.28, swell: 4, drag: 6.5, delay: delay + rand(0, 0.03), rolls: rand(0.6, 1) });
    }
    for (let i = 0; i < 260 * big; i++) this.sparks.add(at, way().multiplyScalar(rand(12, 75)), rand(0.5, 2.6), rand(0.05, 0.13), rand(0.75, 1.15), { drag: rand(0.7, 2), delay });
    for (let i = 0; i < 3; i++) this.sparks.add(at, V(0, 0, 0), 0.10 + 0.05 * i, (26 - 7 * i) * big, 0.55 + 0.25 * i, { fall: 0, delay }); // the flash
  }
  blow() {
    if (this.blown) return;
    this.blown = 1e-3; this.head.updateWorldMatrix(true, true);
    const c = this.centre, spin = this.head.matrixWorld;
    this.smoke.blast(c, 60);
    this.burst(c, 1); this.burst(V(1.6, 4.2, -2.2).applyMatrix4(spin), 0.4, 0.14); this.burst(V(-2.2, 1.4, 2.4).applyMatrix4(spin), 0.32, 0.36); // the tanks go after it, with the second and third bangs
    this.smoke.vortex = { at: c.clone().add(V(0, 1.5, 0)), r: 6.5, rise: 7.5, spread: 3.2, turn: 26, t: 0 };
    for (let i = 0; i < 60; i++) { const a = rand(0, 6.283), out = rand(35, 95); this.smoke.add(V(Math.cos(a) * 8, rand(-3, 5), Math.sin(a) * 8).add(c), V(Math.cos(a) * out, rand(-14, 30), Math.sin(a) * out), rand(1.2, 3.4), rand(2.5, 6), WHITE, { alpha: rand(0.06, 0.24), from: 0.15, swell: 1.6, drag: 3.6, fall: 1.6 }); } // all the snow it had in it, as powder
    for (let i = 0; i < 150; i++) this.shards.add(c, V(rand(-1, 1), rand(-0.5, 1), rand(-1, 1)).normalize().multiplyScalar(rand(9, 46)), rand(0.05, 0.26), SCRAP[i % SCRAP.length]);
    this.flash = 1; this.shake = 1;
    const trail = { puff: 0, last: null };
    this.pieces.forEach((p, i) => { this.scene.attach(p.g); const a = i * 2.4 + 0.4, out = rand(13, 27) / Math.sqrt(p.weight); p.v = V(Math.cos(a) * out, rand(9, 24), Math.sin(a) * out); p.r = V(rand(-6, 6), rand(-6, 6), rand(-4, 4)); Object.assign(p, trail, { last: p.g.position.clone() }); });
    this.embers = Array.from({ length: 10 }, () => { const at = c.clone(); return { g: { position: at }, weight: rand(0.35, 0.6), puff: 0, last: at.clone(), v: V(rand(-1, 1), rand(-0.1, 1), rand(-1, 1)).normalize().multiplyScalar(rand(24, 44)) }; }); // burning scraps, seen only by the smoke they draw
    this.stub.visible = true; this.shell.position.copy(c); this.shell.visible = true;
  }
  /** Smoke all along the way it has come, not a dot at a time: thick and burning at first, then thin, then none. */
  trail(p, lasts) {
    const left = 1 - this.blown / lasts, gap = 0.34 + 0.2 * p.weight, way = V(0, 0, 0).subVectors(p.g.position, p.last), far = way.length(); if (left <= 0) return;
    if (p.g.position.distanceTo(this.top) < 9) { p.last.copy(p.g.position); return; }       // still inside the fire
    for (p.puff += far; p.puff > gap; p.puff -= gap) this.smoke.add(V(0, 0, 0).copy(p.g.position).addScaledVector(way, -Math.min(1, (p.puff - gap) / (far || 1))), V(rand(-0.7, 0.7), rand(-0.2, 1), rand(-0.7, 0.7)).addScaledVector(p.v, 0.12), rand(1.1, 3.2) * (0.5 + 0.5 * left), (1.1 + 1.1 * p.weight) * (0.45 + 0.55 * left) * rand(0.75, 1.3), ASH, { heat: 1.15 * left * left, cool: 5, alpha: 0.12 + 0.5 * left, from: 0.6, swell: 1.5, drag: 2 });
    p.last.copy(p.g.position);
  }
  get centre() { return V(0, 2.6, 0.4).applyMatrix4(this.head.matrixWorld); }

  update(dt, working = true) {
    this.time += dt; const t = this.time, s = this.stress;
    if (this.head.visible && !this.blown) {
      this.fan.rotation.z += dt * (5 + 26 * s);
      const j = 0.16 * s * s; this.head.position.set(rand(-j, j), MACHINE.high + rand(-j, j) * 0.6, rand(-j, j)); this.head.rotation.set(0.03 * s * Math.sin(t * 17), 0.05 * s * Math.sin(t * 11), 0.08 * s * Math.sin(t * 23));
      this.core.children.forEach((m) => { if (m.material.isMeshBasicMaterial) m.material.color.setRGB(1 + 3 * s + s * 3 * Math.sin(t * 30), 1.4 - 0.7 * s, 1.6 - 1.4 * s); });
      if (working && Math.random() < dt * (26 + 60 * s)) { // snow out of its mouth, more and wilder
        const mouth = V(rand(-1, 1), 2.4 + rand(-1, 1), 4).applyMatrix4(this.head.matrixWorld), v = V(rand(-0.25, 0.25) * (1 + 3 * s), 0.18 + rand(-0.1, 0.2) * (1 + 3 * s), 1).transformDirection(this.head.matrixWorld).multiplyScalar(rand(9, 14) * (1 + s));
        this.smoke.add(mouth, v, rand(1.6, 2.8), rand(1.2, 2.6) * (1 + 0.3 * s), WHITE, { alpha: rand(0.07, 0.24), from: 0.3, swell: 1.2, drag: 0.7, fall: 3 });
      }
      if (s > 0.35 && Math.random() < dt * 60 * s) { const at = this.centre.add(V(rand(-1.8, 1.8), rand(-1.5, 2), rand(-1.8, 1.8))); for (let i = 0; i < 6; i++) this.sparks.add(at, V(rand(-8, 8), rand(0, 10), rand(-8, 8)), rand(0.25, 0.8), rand(0.010, 0.022) * (1 + s)); if (Math.random() < 0.6) this.smoke.add(at, V(-2, 4, -1), rand(1.2, 2.4), rand(1, 2), SOOT, { heat: Math.max(0, s - 0.8), cool: 3, alpha: 0.75, fall: -1 }); }
    }
    if (this.blown) {
      this.blown += dt;
      for (const p of this.pieces) if (p.v && p.g.visible) {
        p.v.y -= 9.81 * dt * 0.8; p.v.multiplyScalar(Math.exp(-0.06 * dt)); p.g.position.addScaledVector(p.v, dt); p.g.rotation.x += p.r.x * dt; p.g.rotation.y += p.r.y * dt; p.g.rotation.z += p.r.z * dt;
        this.trail(p, 2.2);
        if (p.g.position.y < TERRACE.y - 6) p.g.visible = false;
      }
      for (const p of this.embers) { p.v.multiplyScalar(Math.exp(-0.7 * dt)); p.v.y -= 9.81 * dt; p.g.position.addScaledVector(p.v, dt); this.trail(p, 1.5); }
      const k = this.blown / 0.55; this.shell.visible = k < 1; this.shell.scale.setScalar(2 + 95 * Math.min(1, k)); this.shell.material.uniforms.uFade.value = 0.34 * Math.max(0, 1 - k) ** 1.5;
      if (this.blown > 0.9) this.head.visible = false;
      if (Math.random() < dt * 16) this.smoke.add(this.top.clone().add(V(rand(-1, 1), 0.5, rand(-1, 1))), V(-1, rand(4, 6), 0.5), rand(4, 7), rand(2.2, 3.8), SOOT, { from: 0.3, swell: 0.6, drag: 0.35, fall: -0.6, alpha: 0.85 });
      if (Math.random() < dt * 22) this.smoke.add(this.top.clone().add(V(rand(-1.4, 1.4), 0.4, rand(-1.4, 1.4))), V(-0.5, rand(3, 6), 0.2), rand(0.7, 1.2), rand(0.8, 1.7), SOOT, { heat: 1.05, cool: 1.3, alpha: 0.7, drag: 0.5 }); // what is left goes on burning
    } else if (this.gone && working && Math.random() < dt * 2.2) this.smoke.add(this.top.clone().add(V(rand(-1, 1), 0.6, rand(-1, 1))), V(-1, rand(1.5, 2.6), 0.5), rand(5, 8), rand(1.6, 2.8), SOOT, { alpha: 0.6, from: 0.25, swell: 0.5, drag: 0.15, fall: -0.2 }); // the wreck goes on smouldering
    this.flash = Math.max(0, this.flash - dt * 0.7); this.light.intensity = 5200 * this.flash ** 3 * (0.8 + 0.2 * Math.random());
    this.shake = Math.max(0, this.shake - dt * 0.9);
    this.smoke.flash = 0.9 * this.flash ** 2; this.smoke.centre.copy(this.smoke.vortex?.at ?? this.top);
    this.smoke.update(dt); this.sparks.update(dt); this.shards.update(dt);
  }
}
