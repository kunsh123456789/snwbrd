import * as THREE from 'three';
import { TERRACE } from '../runs.js';
import { Kit, rnd } from '../Kit.js';
import { flames } from '../../render/flames.js';
import { LosersBet } from '../errands-bet.js';
import { STONE, WOOD, IRON } from '../rooms/furniture.js';
import { numberCard } from './sites.js';
import { FEST, SIREN, CONTEST, RACE } from './words.js';

const any = (l) => l[Math.floor(Math.random() * l.length)], num = (n) => Math.round(n).toLocaleString('en'), { clamp, smoothstep } = THREE.MathUtils, turnTo = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a)), _o = new THREE.Object3D();
/** So many lights that glow by themselves: `what` 'flat' lies on the snow. Each is put with `set(i, x, y, z, size)`; size 0 puts it out. No lamps: they cost the same for one as for a hundred. */
export class Glows {
  constructor(parent, n, color, flat = false) {
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); for (const [q, a] of [[0.2, 0.56], [0.42, 0.22], [0.65, 0.065], [0.85, 0.012]]) r.addColorStop(q, `rgba(255,255,255,${a})`); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64);
    const geo = new THREE.PlaneGeometry(1, 1); if (flat) geo.rotateX(-Math.PI / 2); this.flat = flat; this.n = n; this.mesh = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, polygonOffset: flat, polygonOffsetFactor: -5, polygonOffsetUnits: -40 }), n); this.mesh.frustumCulled = false; this.mesh.renderOrder = 4; parent.add(this.mesh); for (let i = 0; i < n; i++) this.set(i, 0, -99, 0, 0);
  }
  set(i, x, y, z, size, turn = null) { _o.position.set(x, y, z); _o.scale.setScalar(size || 1e-5); if (turn) _o.quaternion.copy(turn); else _o.rotation.set(0, 0, 0); _o.updateMatrix(); this.mesh.setMatrixAt(i, _o.matrix); this.mesh.instanceMatrix.needsUpdate = true; }
  clear() { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); this.mesh.material.map.dispose(); this.mesh.material.dispose(); }
}
const many = (parent, geo, mat, n) => { const m = new THREE.InstancedMesh(geo, mat, n); m.frustumCulled = false; parent.add(m); for (let i = 0; i < n; i++) put(m, i, 0, -99, 0, 1e-5); return m; };
const put = (m, i, x, y, z, s = 1, ry = 0) => { _o.position.set(x, y, z); _o.rotation.set(0, ry, 0); _o.scale.setScalar(s); _o.updateMatrix(); m.setMatrixAt(i, _o.matrix); m.instanceMatrix.needsUpdate = true; };
const gone = (...all) => { for (const o of all) { o?.removeFromParent(); o?.traverse?.((m) => { if (m.isMesh) m.geometry.dispose(); }); } };

/** Powder snow in the air: heaps of soft round puffs, lit from above. */
function powder() {
  const n = 256, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'); let q = 77; const r = () => (q = (q * 16807) % 2147483647) / 2147483647, blob = (x, y, k, col, a) => { const d = g.createRadialGradient(x, y, 0, x, y, k); d.addColorStop(0, `rgba(${col},${a})`); d.addColorStop(0.55, `rgba(${col},${a * 0.55})`); d.addColorStop(1, `rgba(${col},0)`); g.fillStyle = d; g.beginPath(); g.arc(x, y, k, 0, 7); g.fill(); };
  for (let i = 0; i < 46; i++) { const a = r() * 6.283, o = Math.sqrt(r()) * 74, k = 26 + r() * 24; blob(128 + Math.cos(a) * o, 132 + Math.sin(a) * o * 0.9, k, '186,204,230', 0.68); } for (let i = 0; i < 70; i++) { const a = r() * 6.283, o = Math.sqrt(r()) * 78, k = 12 + r() * 22, x = 128 + Math.cos(a) * o, y = 126 + Math.sin(a) * o * 0.9; blob(x, y + k * 0.3, k, '150,176,212', 0.3); blob(x - k * 0.12, y - k * 0.22, k * 0.86, '250,252,255', 0.75); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
/** Something that is going on in the village. `l`: Living.js, which has all the rest. `line`: what stands at the top of the picture, [what, how far]. */
class Event { constructor(l) { this.l = l; this.t = 0; this.line = null; } update() {} stop() {} banked() {} rode() {} }

const BOWLS = [[1.5, 63], [-2.5, 88], [2.5, 112], [-2, 134], [2, 152], [4.5, 179]], TAIL = 30, UP = 46;
/** Lily goes ahead and lights the bowls; whoever is near takes a lantern and falls in behind her. When all of them burn the lanterns go up. */
export class Parade extends Event {
  begin() {
    const { l } = this, { stroll, group } = l.o.resort.people, paths = stroll.paths, home = this.home = new THREE.Group(); group.add(home); this.tail = []; this.trail = []; this.lit = 0; l.evening(1215);
    this.bowls = BOWLS.map(([x, z]) => { const at = paths.at(paths.near(x, z)), y = l.land(at.x, at.z), k = new Kit(); k.cyl(0.3, 0.62, 0.36, STONE, { at: [0, 0.66, 0], sides: 14, vary: 0.08 }).cyl(0.3, 0.16, 0.5, STONE, { at: [0, 0.25, 0], sides: 10 }); for (let i = 0; i < 5; i++) k.cyl(0.06, 0.06, 0.8, WOOD, { at: [Math.sin(i * 1.26) * 0.18, 0.95, Math.cos(i * 1.26) * 0.18], rot: [Math.cos(i * 1.26) * 0.5, 0, -Math.sin(i * 1.26) * 0.5], sides: 7 }); const g = k.build(), f = flames(0.95, 1.0, 1.4); f.group.position.y = 0.72; f.group.visible = false; g.position.set(at.x, y, at.z); g.add(f.group); home.add(g); return { ...at, y, f, on: false }; });
    this.pools = new Glows(home, 6 + TAIL + 1, new THREE.Color(0.85, 0.36, 0.09), true); this.halos = new Glows(home, TAIL + 1 + UP, new THREE.Color(0.75, 0.3, 0.08)); const lantern = new THREE.CylinderGeometry(0.1, 0.13, 0.26, 8), paper = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.1, 0.95, 0.3) }); this.lamps = many(home, lantern, paper, TAIL + 1); this.sky = many(home, new THREE.CylinderGeometry(0.24, 0.17, 0.5, 8), paper, UP);
    l.say(any(FEST.parade)); this.join(5); l.mark(this.bowls[0]);
  }
  /** The next so many of whoever is nearest to her. */
  join(n) {
    const { l } = this, her = l.her(); if (!her) return; const list = l.free().filter((p) => !this.tail.some((q) => q.p === p)).sort((a, b) => Math.hypot(a.x - her.x, a.z - her.z) - Math.hypot(b.x - her.x, b.z - her.z)).slice(0, Math.min(n, TAIL - this.tail.length));
    for (const p of list) { l.up(p); p.led = true; p.doing = 'hold'; this.tail.push({ p, way: Math.hypot(p.x - her.x, p.z - her.z) > 9 ? l.o.resort.people.stroll.paths.find(p, her) : [] }); }
  }
  update(dt, t) {
    const { l } = this, her = l.her(); if (!her) return; const last = this.trail.at(-1); if (!last || Math.hypot(last.x - her.x, last.z - her.z) > 0.4) { this.trail.push({ x: her.x, z: her.z }); if (this.trail.length > 120) this.trail.shift(); }
    this.tail.forEach((q, i) => {
      const { p } = q, back = 4 + Math.floor(i / 2) * 3, at = this.trail[Math.max(0, this.trail.length - 1 - back)], next = this.trail[Math.max(0, this.trail.length - back)] ?? at, dir = Math.atan2(next.x - at.x, next.z - at.z), side = i % 2 ? 0.62 : -0.62; let to = { x: at.x + Math.cos(dir) * side, z: at.z - Math.sin(dir) * side };
      if (q.way.length) { to = q.way[0]; if (Math.hypot(to.x - p.x, to.z - p.z) < 0.6) q.way.shift(); if (Math.hypot(p.x - at.x, p.z - at.z) < 5) q.way = []; }
      const dx = to.x - p.x, dz = to.z - p.z, d = Math.hypot(dx, dz), v = Math.min(4.6, d * 2.2) * (d > 0.12 ? 1 : 0); if (v) { p.x += dx / d * v * dt; p.z += dz / d * v * dt; p.heading += turnTo(p.heading, Math.atan2(dx, dz)) * (1 - Math.exp(-8 * dt)); } p.speed += (v - p.speed) * (1 - Math.exp(-8 * dt)); p.vx = p.vz = 0;
      const y = l.land(p.x, p.z), lx = p.x + Math.sin(p.heading) * 0.5, lz = p.z + Math.cos(p.heading) * 0.5, ly = y + 1.0 * p.who.size + 0.03 * Math.sin(t * 7 + i); put(this.lamps, i, lx, ly, lz); this.pools.set(6 + i, lx, y + 0.05, lz, 3.6); this.halos.set(i, lx, ly, lz, 1.1, l.o.camera.quaternion);
    });
    const next = this.bowls.find((b) => !b.on); this.bowls.forEach((b, i) => { if (!b.on) return; b.f.set(t + i, 1 + 0.12 * Math.sin(t * 7 + i * 2)); this.pools.set(i, b.x, b.y + 0.06, b.z, 8.5 + 0.5 * Math.sin(t * 9 + i)); });
    if (next && Math.hypot(next.x - her.x, next.z - her.z) < 3) { next.on = true; next.f.group.visible = true; this.lit++; l.fx([{ name: 'whoosh', gain: 0.45, rate: 0.8 }, { name: 'crack', gain: 0.3, delay: 0.15 }]); this.join(5); const n = this.bowls.find((b) => !b.on); l.mark(n ?? null); if (n) { if (this.lit % 2) l.say(any(FEST.bowl)); } else { this.over = 0; l.say(any(FEST.paraded)); l.o.cheer(her.x, her.z); this.ups = Array.from({ length: UP }, () => { const q = this.tail.length && Math.random() < 0.7 ? any(this.tail).p : her; return { x: q.x + rnd(-2, 2), z: q.z + rnd(-2, 2), y: l.land(q.x, q.z) + 1.5, wait: Math.random() * 4, s: Math.random() * 6 }; }); for (const { p } of this.tail) p.sign = { what: 'wave', until: l.o.resort.people.stroll.time + 9 }; } }
    if (this.over !== undefined) { this.over += dt; this.ups.forEach((u, i) => { if (this.over < u.wait) return; u.y += dt * (1.1 + 0.25 * Math.sin(u.s)); u.x += dt * (0.35 + 0.3 * Math.sin(t * 0.7 + u.s)); put(this.sky, i, u.x, u.y, u.z, 1, u.s); this.halos.set(TAIL + 1 + i, u.x, u.y, u.z, 2, l.o.camera.quaternion); }); if (this.over > 15) return l.done({ points: 4000, fest: true, text: 'Lantern parade' }); }
    this.line = this.over === undefined ? ['Light the fire bowls', `${this.lit} of ${this.bowls.length}`] : ['Look up', '']; }
  stop() { for (const { p } of this.tail) Object.assign(p, { led: false, doing: null, way: [], wait: 1 + 4 * Math.random(), speed: 0 }); this.pools.clear(); this.halos.clear(); gone(this.home); }
}

const TORCHES = 24;
/** Down the easy run by night: what she passes close by catches fire. */
export class Torches extends Event {
  get hill() { return true; }
    begin() { this.l.evening(1330); this.l.o.run('green', () => this.stand()); }
  stand() {
    if (this.l.now !== this) return; const { l } = this, { terrain, bumps, slope } = l.o.hill(), home = this.home = new THREE.Group(); l.o.scene.add(home); const pole = new Kit(); pole.cyl(0.06, 0.05, 2.2, WOOD, { at: [0, 1.1, 0], sides: 8 }).cyl(0.09, 0.17, 0.3, IRON, { at: [0, 2.3, 0], sides: 10 }).cyl(0.13, 0.13, 0.08, '#c9a274', { at: [0, 2.46, 0], sides: 10 });
    const built = pole.build(); let geo = null, mat = null; built.traverse((o) => { if (o.isMesh && !geo) { geo = o.geometry; mat = o.material; } }); this.poles = many(home, geo, mat, TORCHES); this.poles.castShadow = true; this.fires = many(home, new THREE.ConeGeometry(0.2, 0.9, 7).translate(0, 0.42, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 1.15, 0.22) }), TORCHES); this.halos = new Glows(home, TORCHES, new THREE.Color(1.3, 0.5, 0.12)); this.pools = new Glows(home, TORCHES, new THREE.Color(1.0, 0.4, 0.1), true); this.tilt = slope.rotation.clone();
    const from = 110, to = terrain.length - 90; this.at = Array.from({ length: TORCHES }, (_, i) => { const s = from + (to - from) * i / (TORCHES - 1), x = terrain.centre(s) + (Math.floor(i / 2) % 2 ? -1 : 1) * terrain.half(s) * (0.3 + 0.22 * (i % 2)), p = bumps.point(x, s).clone(); put(this.poles, i, p.x, p.y - 0.15, p.z); return { p, on: 0 }; }); this.lit = 0; this.line = ['Ride close by the torches', `0 of ${TORCHES}`]; l.say(any(FEST.torches)); this.ready = true;
  }
  update(dt, t) {
    if (!this.ready) return; const { l } = this, r = l.o.rider(); if (!r) { if (l.o.resort.active && !l.o.resort.ui.fading) this.end(); return; }
    this.at.forEach((q, i) => { if (!q.on && Math.hypot(q.p.x - r.x, q.p.z - r.z) < 5.5) { q.on = 1e-3; this.lit++; l.fx([{ name: 'whoosh', gain: 0.35, rate: 1.3 }]); this.line = ['Ride close by the torches', `${this.lit} of ${TORCHES}`]; } if (!q.on) return; q.on = Math.min(1, q.on + dt * 4); const w = q.on * (1 + 0.12 * Math.sin(t * 13 + i * 2)); put(this.fires, i, q.p.x, q.p.y + 2.3, q.p.z, w, t * 3 + i); this.halos.set(i, q.p.x, q.p.y + 2.6, q.p.z, 4.6 * w, l.o.camera.quaternion); this.pools.set(i, q.p.x, q.p.y + 0.12, q.p.z, 13 * w, this.tilt); });
  }
  rode() { this.end(); }
  end() { if (this.ended) return; this.ended = true; const n = this.lit ?? 0; this.l.say(n >= 14 ? any(FEST.torched) : any(FEST.few), true); this.l.done({ points: n * 200 + (n === TORCHES ? 2000 : 0), fest: true, text: `${n} of ${TORCHES} torches` }); }
  stop() { this.halos?.clear(); this.pools?.clear(); gone(this.home); }
}

/** The block of ice stands on the page (boxes.js). */
export class Sculpt extends Event {
  begin() { const { l } = this; l.say(any(FEST.sculpt)); l.evening(1200); l.openBox('sculpt', l.state.fest, (r) => { l.note({ sculpt: { id: r.id, rows: r.rows, score: r.score } }); l.look(); l.say(FEST.judged.find(([n]) => r.score >= n)[1]); l.say(FEST.won, true); this.judged = true; l.done({ points: 1000 + r.score * 30, fest: true, text: `${r.name}: ${(r.score / 10).toFixed(1)}. Lily: 10` }); }); }
  update() { if (!this.l.box && !this.judged) this.l.quit(); }
}

const LONG = 75, LOST = 8;
/** The siren: a minute and a bit to get to everybody who has lost their head, before the snow comes down through the village. */
export class Siren extends Event {
  begin() {
    const { l } = this, { stroll, group } = l.o.resort.people, her = l.her() ?? { x: 0, z: 40 }; this.home = new THREE.Group(); group.add(this.home); this.left = LONG; this.saved = 0; this.runs = []; this.turn = 0;
    const grown = l.free().filter((p) => l.grown(p)).map((p) => [Math.random(), p]).sort((a, b) => a[0] - b[0]).map((q) => q[1]), pick = []; for (const apart of [8, 5, 2, 0]) for (const p of grown) { const d = Math.hypot(p.x - her.x, p.z - her.z); if (pick.length < LOST && !pick.includes(p) && d > apart && d < 150 && p.z > -20 && p.z < 230 && !pick.some((q) => Math.hypot(q.x - p.x, q.z - p.z) < apart)) pick.push(p); }
    this.lost = pick; for (const p of pick) { l.up(p); Object.assign(p, { posted: true, doing: 'yikes', way: [], look: null, saying: null }); } this.rest = l.free().filter((p) => !pick.includes(p)); for (const p of this.rest) { l.up(p); p.wait = 0.5; } this.all = pick.length;
    this.marks = many(this.home, new THREE.OctahedronGeometry(0.26), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 0.5, 0.35) }), LOST);
    const n = this.n = l.o.lite() ? 46 : 130, light = l.o.bright(); this.puffs = many(l.o.scene, new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ map: powder(), transparent: true, depthWrite: false, color: new THREE.Color(light, light * 1.01, light * 1.04) }), n); this.puffs.renderOrder = 5; this.cloud = Array.from({ length: n }, (_, i) => { const back = 40 * (1 - i / n); return { x: ((i * 0.618) % 1 - 0.5) * 200, back, up: (0.25 + Math.random()) * (3 + back * 0.32), r: 7 + 7 * Math.random() + back * 0.12, s: Math.random() * 6, y: null }; }); // the ones at the back first, so that those in front are drawn over them
    this.lumps = many(l.o.scene, new THREE.DodecahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ color: '#eef3f9', roughness: 0.95, flatShading: true }), 60); this.blocks = Array.from({ length: 60 }, (_, i) => ({ x: ((i * 0.618) % 1 - 0.5) * 150, back: Math.random() * 12 - 4, r: 0.2 + 0.7 * Math.random() ** 2, s: Math.random() * 6, y: null })); l.say(this.drill ? SIREN.drill : SIREN.start);
  }
  door(p) { const d = this.l.doors.reduce((a, b) => (Math.hypot(a.x - p.x, a.z - p.z) < Math.hypot(b.x - p.x, b.z - p.z) ? a : b)); return { x: d.x + Math.sin(d.rot) * 0.6, z: d.z + Math.cos(d.rot) * 0.6 }; }
  /** Off to the nearest door, and in. */
  flee(p) { const { stroll } = this.l.o.resort.people, to = this.door(p); Object.assign(p, { posted: false, doing: null, sit: null, seat: null, chat: null, wait: 0, goal: to, look: null, haste: stroll.time + 60 }); p.way = stroll.paths.find(p, to); this.runs.push({ p, to, t: 0 }); }
  update(dt, t) {
    const { l } = this, { stroll } = l.o.resort.people, her = l.her(); this.left -= dt; if (this.rest.length) this.flee(this.rest.pop());
    for (const r of this.runs) { r.t += dt; if (r.in) continue; if (!r.p.way.length && r.t > 0.5) { r.p.wait = 1; } if (Math.hypot(r.p.x - r.to.x, r.p.z - r.to.z) < 1.6 || r.t > 22) { r.in = true; l.away(r.p); } }
    if (this.left > 0) { if ((this.turn -= dt) < 0) { this.turn = 2.3; l.fx([{ name: 'siren', gain: 0.05 }, ...(this.left < 25 ? [{ name: 'thud', gain: 0.25 + 0.4 * (1 - this.left / 25), rate: 0.4 }] : [])]); }
      this.lost.forEach((p, i) => { if (p.safe) return; if (!p.saying && Math.random() < dt * 0.14) p.saying = { text: any(SIREN.scared), shown: 0, left: 2.5 }; put(this.marks, i, p.x, l.land(p.x, p.z) + 2.7 + 0.15 * Math.sin(t * 4 + i), p.z, 1, t * 2); if (her && Math.hypot(p.x - her.x, p.z - her.z) < 2.6) { p.safe = true; this.saved++; put(this.marks, i, 0, -99, 0, 1e-5); this.flee(p); p.saying = { text: any(SIREN.saved), shown: 0, left: 1.6 }; l.fx([{ name: 'metal', gain: 0.2, rate: 1.9 + 0.1 * this.saved }]); } }); if (this.saved === this.all && this.left > 6) this.left = 6;
      const next = this.lost.filter((p) => !p.safe).sort((a, b) => (her ? Math.hypot(a.x - her.x, a.z - her.z) - Math.hypot(b.x - her.x, b.z - her.z) : 0))[0]; l.mark(next ? { x: next.x, z: next.z, hide: true } : null); }
    this.line = this.left > 0 ? ['Get everybody inside', `${this.saved} of ${this.all}, ${Math.ceil(this.left)} s left`, this.left < 15] : null;
    // the cloud: slowly down the hill for as long as there is time, then all at once through the village
    const z = this.left > 0 ? -70 - 330 * (this.left / LONG) : -70 + 48 * -this.left; const lie = (c, i, w) => { if (c.y === null || (i + this.step) % 3 === 0) c.y = w < -45 ? l.o.ground(c.x, w + TERRACE.z) : TERRACE.y + l.land(c.x, w); return c.y; }, turn = l.o.camera.quaternion;
    this.cloud.forEach((c, i) => { const w = z - c.back, y = lie(c, i, w), swell = 1 + 0.14 * Math.sin(t * 2.1 + c.s); _o.position.set(c.x + 3 * Math.sin(t * 0.8 + c.s), y + c.up + c.r * 0.35 + 1.4 * Math.sin(t * 1.7 + c.s), w + TERRACE.z); _o.quaternion.copy(turn); _o.rotateZ(c.s + 0.5 * Math.sin(t * 0.6 + c.s)); _o.scale.setScalar(c.r * swell); _o.updateMatrix(); this.puffs.setMatrixAt(i, _o.matrix); }); this.puffs.instanceMatrix.needsUpdate = true;
    this.blocks.forEach((c, i) => { const w = z + 3 - c.back, y = lie(c, i, w), hop = Math.abs(Math.sin(t * 4.2 + c.s)); _o.position.set(c.x, y + c.r * 0.6 + 1.3 * hop, w + TERRACE.z); _o.rotation.set(t * 6 + c.s, c.s, t * 3); _o.scale.setScalar(c.r); _o.updateMatrix(); this.lumps.setMatrixAt(i, _o.matrix); }); this.lumps.instanceMatrix.needsUpdate = true; this.step = (this.step ?? 0) + 1;
    const near = her ? z - her.z : 0; if (this.left <= 0) { l.white(smoothstep(near, -30, 0) * (1 - smoothstep(near, 30, 95))); if (!this.hit && near > 0) { this.hit = true; l.fx([{ name: 'whoosh', gain: 0.8, rate: 0.4 }, { name: 'thud', gain: 0.9, rate: 0.35 }, { name: 'snow', gain: 0.8, rate: 0.5 }]); for (const p of this.lost) if (!p.safe) { p.doing = 'beg'; p.saying = { text: any(SIREN.buried), shown: 0, left: 5 }; } } if (z > 330) { const n = this.saved, all = n === this.all; l.say(all ? any(SIREN.all) : n ? any(SIREN.some) : any(SIREN.none)); l.done({ points: n * 400 + (all ? 3000 : 0), siren: n, text: `${n} of ${this.all} safe` }); } }
  }
  stop() { const { l } = this; l.white(0); for (const { p, in: i, to } of this.runs) { if (i) l.back(p, to.x, to.z); p.haste = 0; } for (const p of this.lost) { delete p.safe; if (p.posted) Object.assign(p, { posted: false, doing: null, wait: 3 }); } this.puffs.material.map.dispose(); gone(this.home, this.puffs, this.lumps); }
}

export const RIVALS = [['Racer', 14000], ['Teenager', 7500], ['Man in teal', 900]], HEAD = { x: -2.5, z: -38 }, RIDES = 3;
/** Three rides down the street, with everybody on both sides of it. Then the judges hold up their numbers. */
export class Contest extends Event {
  begin() { this.ride = 0; this.score = 0; this.cards = []; const { l } = this; l.fade(() => { if (l.now !== this) return; const { stroll } = l.o.resort.people, crowd = this.crowd = l.free().slice(0, 26); crowd.forEach((p, i) => { l.up(p); const z = 8 + Math.floor(i / 4) * 27 + (i % 4 > 1 ? 1.3 : 0) + (i % 2) * 9, q = stroll.paths.at(stroll.paths.near((i % 2 ? 1 : -1) * (6.6 + (i % 4 > 1 ? 0.6 : 0)), z)); Object.assign(p, q, { posted: true, look: { x: 0, z }, way: [], wait: 9, heading: q.x > 0 ? -1.57 : 1.57 }); }); this.go(); }); l.say(CONTEST.start); }
  go() { this.ride++; this.t = 0; this.held = true; this.out = false; this.l.o.ride(HEAD.x, HEAD.z + TERRACE.z); }
  banked(n) { if (this.t <= 0 || this.judging) return; this.score += n; const { l } = this, t = l.o.resort.people.stroll.time, her = l.her(); if (her) for (const p of this.crowd) if (Math.hypot(p.x - her.x, p.z - her.z) < 34) p.sign = { what: n > 900 ? 'wave' : 'yes', until: t + 1.6 + Math.random() }; l.o.clap(1.5 + Math.min(3, n / 1500)); }
  update(dt) {
    const { l } = this; if (!this.crowd || l.o.resort.ui.fading) return; this.t += dt; if (this.held && this.t > 1.4) { this.held = false; l.shout('Go', false); }
    if (this.judging !== undefined) { this.judging += dt; const n = Math.floor(this.judging / 1.3); if (n > this.cards.filter((c) => c.visible).length && this.cards.length > n - 1 && n <= 3) { this.cards[n - 1].visible = true; l.fx([{ name: 'paper', gain: 0.6 }, { name: 'wood', gain: 0.4, rate: 1.2 + 0.2 * n }]); l.o.clap(2); } if (this.judging > 6.8 && !this.told) { this.told = true; const better = RIVALS.filter(([, s]) => s > this.score).length, best = Math.max(this.score, l.state.contest); l.note({ contest: best }); l.say((CONTEST.end.find(([q]) => this.marks >= q) ?? CONTEST.end.at(-1))[1]); if (!better) { l.say(CONTEST.first, true); l.o.cheer(-6, 205); } this.place = better + 1; } if (this.judging > 10) l.done({ points: [6000, 3000, 1500, 500][this.place - 1], text: `${['1st', '2nd', '3rd', '4th'][this.place - 1]} place, ${num(this.score)}`, cup: this.place === 1 }); this.line = ['The judges', this.told ? RIVALS.map(([n2, s]) => `${n2} ${num(s)}`).join('  ') : '']; return; }
    const her = l.her(); this.line = [`Ride ${this.ride} of ${RIDES}`, num(this.score)]; if (this.out) return; if (!her || her.z > 222 || this.t > 45 || (this.t > 3 && l.o.resort.active)) { this.out = true; l.o.bank(); l.fade(() => { if (l.now !== this) return; if (this.ride < RIDES) this.go(); else this.judge(); }); }
  }
  judge() {
    const { l } = this, { stroll, group } = l.o.resort.people; this.marks = clamp(Math.round(this.score / 1900), 1, 10); const judges = this.crowd.filter((p) => l.grown(p)).slice(0, 3), x = -9.2, z = 203; this.judging = 0; judges.forEach((p, i) => { Object.assign(p, { x, z: z + i * 1.35, look: { x: 0, z: z + i * 1.35 }, heading: 1.57, doing: 'hold' }); const c = numberCard(clamp(this.marks + [0, 1, -1][i], 1, 10)); c.position.set(x + 0.25, l.land(x, p.z) + 2.05 * p.who.size + 0.32, p.z); c.rotation.y = 1.57; c.visible = false; group.add(c); this.cards.push(c); }); this.judges = judges; for (const p of this.crowd) if (!judges.includes(p) && Math.hypot(p.x - x, p.z - z - 1.3) < 3) p.z -= 6; l.o.foot(-4.6, z + 1.35, -1.57);
  }
  stop() { for (const p of this.crowd ?? []) Object.assign(p, { posted: false, doing: null, wait: 1 + 5 * Math.random(), look: null }); gone(...this.cards); }
}

/** Mayor Puffington, on skis, with a cape. The course and the way he skis are the racer's (errands-bet.js). */
export class RivalRace extends Event {
  begin() {
    const { l } = this, { stroll } = l.o.resort.people, p = this.p = stroll.people.find((q) => q.who.id === 'puffington'), host = { one: () => p, resort: l.o.resort, people: stroll, fx: { play: (s) => l.fx([s]) }, yell: l.o.yell, her: null, shout: (w, g) => l.shout(w, g), ride: (x, z) => l.o.ride(x, z), tell() {}, finish() {} }; this.host = host; p.spot = null; host.plan = this.bet = new LosersBet(host); this.bet.begin(); this.bet.line(); this.t = 0;
  }
  get held() { return this.bet.held; }
  update(dt) {
    const { l, bet, p } = this; if (l.o.resort.ui.fading && !bet.racer) return; const her = l.her(); if (!her && !bet.how) { if ((this.t += dt) > 2) l.quit(); return; } this.t = 0; if (her) this.host.her = { x: her.x, z: her.z + TERRACE.z }; bet.update(dt); this.line = bet.how ? null : ['First through the red gate', ''];
    if (bet.held && !this.spoke) { this.spoke = true; p.saying = { text: RACE.ready, shown: 0, left: 2.5, loud: true }; }
    if (bet.how && !this.how) { this.how = bet.how; const won = this.how === 'won', { rival } = l.state; l.note({ rival: won ? rival + 1 : rival, lost: l.state.lost + (won ? 0 : 1) }); l.say(won ? RACE.won : RACE.lost); this.end = 0; if (won) l.o.cheer(0, 205); }
    if (this.how && (this.end += dt) > 2.4 && !this.said) { this.said = true; p.saying = { text: this.how === 'won' ? RACE.beaten : RACE.gloat, shown: 0, left: 4, loud: true }; } if (this.how && this.end > 9) l.done({ points: this.how === 'won' ? (l.state.rival === 1 ? 10000 : 3000) : 500, text: this.how === 'won' ? 'The trophy stands in the square' : 'He won this one' });
  }
  stop() { this.bet.stop(); this.p.posted = false; this.l.away(this.p); this.l.look(); }
}
