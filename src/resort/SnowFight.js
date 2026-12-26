import * as THREE from 'three';
import { land } from './land.js';
import { CHILDREN } from './people/lines.js';

const G = 11, MOST = 20, MARKS = 14, SEES = 17, ANGLE = 0.5, EVERY = 0.34, QUIET = 7, FAR = 24, CROWD = 4;
const turn = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a)), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
/** What they say when one gets them, and when they throw back. Children only ever play. */
export const OUCH = ['Oh, it\'s *on*.', 'In the *neck*?!', 'You\'ll regret that!', 'Right in the coffee.', 'Was that ice? That was ice.', 'I have a meeting!', 'My good scarf!', 'Come here, you.'];
export const OUCH_KID = ['Got snow in my mouth!', 'Again! Again!', 'Now you\'re *it*!', 'Mum! She started it!'];
/** And what Lily says: `hit` when she gets one herself, `won` when they have had enough. */
export const FIGHT = {
  first: ['Ha! Right in the scarf. Do another one.', 'joy'],
  hit: [['Cold! That went *down my front*. Not a word, piggy.', 'whoa'], ['Oh, you want it wet? Fine.', 'smug'], ['In the face. Usually people ask first.', 'whoa'], ['It\'s melting. It\'s going *places*.', 'grimace']],
  won: [['They\'re all wet and I haven\'t even warmed up.', 'smug'], ['And stay down! ...I love this village.', 'joy']], lost: [['Truce! I\'ve got snow where snow shouldn\'t be.', 'grimace'], ['We were outnumbered. And you throw like a croissant.', 'eyeroll']],
};

/**
 * Snowballs in the village: he throws, whoever is hit throws back, and their friends join in. All in the village's axes, inside `group`.
 * `on(what, x, y, z, v)`: throw, splat, hit (one of them), ouch (her), over ({ us, them }).
 */
export class SnowFight {
  constructor({ group, stroll, walls, on = () => {}, random = Math.random }) {
    Object.assign(this, { stroll, walls, on, random }); this.balls = []; this.marks = []; this.time = 0; this.last = -9; this.fighters = new Map(); this.us = this.them = 0; this.calm = 0;
    if (!group) return; const snow = new THREE.MeshStandardMaterial({ color: '#f4f8fc', roughness: 0.92, flatShading: true }), many = (geo, n) => { const m = new THREE.InstancedMesh(geo, snow, n); m.count = 0; m.castShadow = true; m.frustumCulled = false; group.add(m); return m; };
    this.mesh = many(new THREE.IcosahedronGeometry(0.075, 1), MOST); this.blots = many(new THREE.IcosahedronGeometry(0.11, 1).scale(1, 0.9, 0.4), MARKS);
  }
  get on_() { return this.fighters.size > 0; }
  /** Those who can be hit. */
  get crowd() { return this.stroll.people.filter((p) => !p.away && !p.posted && !p.racing && !p.spot && !p.towed && !p.out); }
  /** From her hand at `h` = { x, y, z }, the way he looks. True if there was one ready. */
  throw(h, yaw, pitch = 0) {
    if (this.time - this.last < EVERY) return false; this.last = this.time; let best = null, least = Infinity;
    for (const p of this.crowd) { const dx = p.x - h.x, dz = p.z - h.z, d = Math.hypot(dx, dz), off = Math.abs(turn(yaw, Math.atan2(dx, dz))); if (d > SEES || d < 0.8 || off > ANGLE + 0.5 / d) continue; const worth = d + 14 * off; if (worth < least) { least = worth; best = p; } }
    if (best) this.lob(h, best, 'her'); else { const v = 13; this.add({ ...h, vx: v * Math.sin(yaw) * Math.cos(pitch), vy: 2.6 + v * Math.sin(pitch), vz: v * Math.cos(yaw) * Math.cos(pitch), from: 'her' }); } this.on('throw', h.x, h.y, h.z); return best ?? true;
  }
  /** So that it comes down on `to` = { x, z, vx, vz, y? }, where that will be by then, `miss` metres off. */
  lob(h, to, from, miss = 0) { const d = Math.hypot(to.x - h.x, to.z - h.z), t = Math.max(0.3, d / 14), a = this.random() * 6.28, x = to.x + (to.vx ?? 0) * t + miss * Math.sin(a), z = to.z + (to.vz ?? 0) * t + miss * Math.cos(a), y = (to.y ?? land(to.x, to.z)) + 1.2 * (to.who?.size ?? 1); this.add({ ...h, vx: (x - h.x) / t, vy: (y - h.y) / t + G * t / 2, vz: (z - h.z) / t, from }); }
  add(b) { if (this.balls.length >= MOST) this.balls.shift(); this.balls.push({ ...b, t: 0 }); }
  /** `her`: { x, y, z, vx, vz }, on her feet in the village; null: she is not there, and it is over. */
  update(dt, her) {
    this.time += dt; for (const b of this.balls) { const n = Math.ceil(dt * 60); for (let i = 0; i < n && !b.gone; i++) this.fly(b, dt / n, her); } this.balls = this.balls.filter((b) => !b.gone);
    for (const [p, f] of this.fighters) this.fight(p, f, dt, her); if (this.fighters.size) { this.calm += dt; if (!her || this.calm > QUIET) this.end(); }
    this.draw();
  }
  fly(b, dt, her) {
    b.t += dt; b.vy -= G * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; const splat = () => { b.gone = true; this.on('splat', b.x, b.y, b.z, { x: b.vx * 0.1, y: 0, z: b.vz * 0.1 }); };
    if (b.from !== 'her') { if (her && Math.hypot(b.x - her.x, b.z - her.z) < 0.42 && b.y > her.y && b.y < her.y + 1.75) { b.gone = true; this.them++; this.calm = 0; this.on('ouch', b.x, b.y, b.z, { x: b.vx, z: b.vz }); return; } }
    if (b.t > 0.05) for (const p of this.crowd) { if (p === b.from) continue; const y = land(p.x, p.z), s = p.who.size ?? 1; if (Math.hypot(b.x - p.x, b.z - p.z) < 0.44 * Math.max(0.85, s) && b.y > y && b.y < y + 1.85 * s) { b.gone = true; this.on('splat', b.x, b.y, b.z, { x: b.vx * 0.1, y: 0, z: b.vz * 0.1 }); if (b.from === 'her') this.got(p, b); return; } }
    if (b.y < land(b.x, b.z)) return splat(); if (b.t > 5) { b.gone = true; return; }
    for (const w of this.walls?.boxes ?? []) { const dx = b.x - w.x, dz = b.z - w.z; if (Math.abs(dx) > 30 || Math.abs(dz) > 30) continue; const c = Math.cos(w.rot), s = Math.sin(w.rot), foot = (w.y ?? 0); if (!w.prop?.down && b.y < foot + (w.h ?? 3) + (w.y === undefined ? land(w.x, w.z) : 0) && Math.abs(dx * c - dz * s) < w.hw && Math.abs(dx * s + dz * c) < w.hd) return splat(); }
  }
  /** One of them has it on the coat. */
  got(p, b) {
    const t = this.stroll.time, kid = CHILDREN.includes(p.who.id); this.us++; this.calm = 0; p.hit = t; const a = Math.atan2(b.x - p.x, b.z - p.z) - p.heading, s = p.who.size ?? 1; this.marks.push({ p, a, y: Math.min(1.5 * s, Math.max(0.6 * s, b.y - land(p.x, p.z))), r: 0.19 * s, t: 0, size: 0.8 + 0.5 * this.random() }); if (this.marks.length > MARKS) this.marks.shift();
    const f = this.fighters.get(p); if (f) f.left = Math.min(4, f.left + 1); else this.join(p, 0.8); if (!p.saying && !p.hold || f && !p.saying && this.random() < 0.4) { const all = kid ? OUCH_KID : OUCH; p.saying = { text: all[(this.n = (this.n ?? Math.floor(this.random() * 20)) + 1) % all.length].replace(/\*/g, ''), shown: 0, left: 1.8, loud: false }; }
    if (this.fighters.size < CROWD && this.random() < 0.45) { const o = this.crowd.filter((q) => !this.fighters.has(q) && !q.hold && Math.hypot(q.x - p.x, q.z - p.z) < 8).sort((q, r) => Math.hypot(q.x - p.x, q.z - p.z) - Math.hypot(r.x - p.x, r.z - p.z))[0]; if (o) this.join(o, 1.5); }
    this.on('hit', b.x, b.y, b.z, { x: b.vx, z: b.vz }, p);
  }
  join(p, wait) { this.fighters.set(p, { left: 2 + Math.floor(this.random() * 2), next: wait + 0.7 * this.random(), up: 0, mine: !p.hold }); }
  fight(p, f, dt, her) {
    if (!her || p.away || p.posted || p.out) return this.leave(p); const dx = her.x - p.x, dz = her.z - p.z, d = Math.hypot(dx, dz); if (d > FAR || (f.left <= 0 && (f.rest = (f.rest ?? 1.2) - dt) < 0)) return this.leave(p);
    p.wait = Math.max(p.wait ?? 0, 1); p.way = []; p.heading += Math.max(-6, Math.min(6, turn(p.heading, Math.atan2(dx, dz)) * 7)) * dt; p.doing = 'throw'; if (f.left <= 0) return;
    if ((f.next -= dt) <= 0 && !f.thrown) { f.thrown = true; p.threw = this.stroll.time; } if (f.thrown && f.next < -0.26) { f.thrown = false; f.left--; f.next = 1.1 + 1.1 * this.random(); const s = p.who.size ?? 1, h = p.heading; this.lob({ x: p.x + 0.4 * Math.sin(h) - 0.2 * Math.cos(h), y: land(p.x, p.z) + 1.55 * s, z: p.z + 0.4 * Math.cos(h) + 0.2 * Math.sin(h) }, { ...her, vx: her.vx * 0.55, vz: her.vz * 0.55 }, p, 0.7 * this.random() * Math.min(1.5, d / 8)); this.on('throw', p.x, 1.4, p.z); this.calm = Math.min(this.calm, QUIET - 3); }
  }
  leave(p) { this.fighters.delete(p); p.doing = null; if (!this.fighters.size) this.end(); }
  end() { for (const p of this.fighters.keys()) p.doing = null; this.fighters.clear(); const { us, them } = this; this.us = this.them = this.calm = 0; if (us || them) this.on('over', 0, 0, 0, { us, them }); }
  /** For the line at the top of the screen, while there is a fight. */
  get note() { return this.us + this.them ? `Snowball fight: you ${this.us}, them ${this.them}` : ''; }
  draw() {
    if (!this.mesh) return; this.balls.forEach((b, i) => this.mesh.setMatrixAt(i, _m.compose(_p.set(b.x, b.y, b.z), _q.identity(), _s.setScalar(1)))); this.mesh.count = this.balls.length; this.mesh.instanceMatrix.needsUpdate = true;
    this.marks = this.marks.filter((k) => (k.t += 1 / 60) < 7 && !k.p.spot && !k.p.away); this.marks.forEach((k, i) => { const { p } = k, a = p.heading + k.a, s = k.size * Math.min(1, 3 * (1 - k.t / 7)); this.blots.setMatrixAt(i, _m.compose(_p.set(p.x + Math.sin(a) * k.r, land(p.x, p.z) + k.y, p.z + Math.cos(a) * k.r), _q.setFromAxisAngle(_s.set(0, 1, 0), a), _s.setScalar(s))); }); this.blots.count = this.marks.length; this.blots.instanceMatrix.needsUpdate = true;
  }
}
