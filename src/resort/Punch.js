import * as THREE from 'three';
import { land } from './land.js';
import { CHILDREN } from './people/lines.js';
import { FLOORED } from './people/beachwear.js';
import { ruder } from '../core/ruder.js';

const G = 13, REACH = 1.6, WIDE = 1.15, HITS = 0.12, LONG = 0.42, AGAIN = 0.24, CHAIN = 0.85, FLOOR = 0.16, WAIST = 0.9; // m and s; WAIST: what they turn about in the air
const turn = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a)), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
/** They go over like anybody else, and are the least put out about it. */
export const OLD = ['grandpa', 'grandma'];
/** What they say once they are up again; from behind a counter; the children, who only ever get a high five; and the old ones. */
export const OOF = ['What was *that* for?!', 'I only came for the soup!', 'My tooth! ...No, that\'s a sweet.', 'I saw my chalet from up there.', 'Do you hit *everybody* you like?', 'That\'s going in my review.', 'I had that coming. Not from *you*, though.', 'Right. Which one of you three did that?', 'My chiropractor thanks you.'];
export const COUNTER = ['Prices just went up.', 'We have a *bell* for that.', 'I\'m still open, by the way.', 'Not in front of the stock!'];
export const FIVE = ['High five!', 'Up high! Now down low!', 'Again! *Harder*!', 'You\'re the coolest!'];
export const TOUGH = ['I boxed for the *valley*, girl.', 'Is that all you have, dear?', 'My hip! ...Oh. It\'s *better*.', 'Again! Nobody throws me like that.'];
/** And Lily. */
export const PUNCH = {
  first: [['Hi! ...Sorry. That\'s how I *wave*.', 'joy'], ['That scarf was *asking* for it.', 'smug']],
  big: [['And *stay* in orbit!', 'fierce'], ['Did you see the *air* on that one?', 'joy'], ['Uppercut. Works on yetis, too. Probably.', 'smug']],
  skittles: [['*Strike!* Set them up again.', 'joy'], ['One punch. Do the maths, piggy.', 'smug']],
  five: [['I don\'t hit children. I *recruit* them.', 'wink'], ['High five! See? I\'m lovely.', 'happy']],
  old: [['Respect your elders? I sent them *up*.', 'smug'], ['They bounce! Did you know they *bounce*?', 'whoa']],
};
const WORDS = ['POW!', 'BONK!', 'WHAM!'];

/**
 * Lily's fists in the village. Left, right, and the third in a row is an uppercut; that one, or one at a run or out of a jump, sends them a long way.
 * They fly, bounce, see stars and get up again. All in the village's axes, inside `group`.
 * `on(what, x, y, z, more)`: swing, hit, big, bop (somebody behind a counter), five, bowl (n knocked over), land, up (p).
 */
export class Punch {
  constructor({ group, stroll, on = () => {}, beach = () => false, random = Math.random }) {
    Object.assign(this, { stroll, on, beach, random }); this.swing = null; this.last = { t: 9, n: 2 }; this.pops = []; this.next = false; this.n = Math.floor(random() * 20); this.time = 0;
    if (!group || typeof document === 'undefined') return;
    this.signs = WORDS.concat('HIGH FIVE!').map(burst); this.sprites = Array.from({ length: 5 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.signs[0], transparent: true, depthTest: false })); s.visible = false; s.renderOrder = 9; group.add(s); return s; });
    const star = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.03 : 0.07, a = i * Math.PI / 5; star[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r); }
    this.stars = new THREE.InstancedMesh(new THREE.ExtrudeGeometry(star, { depth: 0.018, bevelEnabled: false }), new THREE.MeshStandardMaterial({ color: '#ffc93a', emissive: '#c98a10', emissiveIntensity: 0.6, roughness: 0.6 }), 32); this.stars.count = 0; this.stars.frustumCulled = false; group.add(this.stars);
  }
  /** Those within the story's or anybody else's business are left alone. */
  busy(p) { return p.away || p.posted || p.racing || p.spot || p.led || p.follow || p.who.hidden; }
  get crowd() { return this.stroll.people.filter((p) => !p.out && !this.busy(p)); }
  /** Bolted down: at a counter, on the ice, on a sledge. They only wobble. */
  rooted(p) { return !!(p.who.spot || p.who.rink || p.who.towed); }
  /** Whom she would get: `her` = { x, z, vx, vz, y?, air? }, `yaw` the way she means. */
  aim(her, yaw) {
    let best = null, least = Infinity; const far = REACH + 0.13 * Math.hypot(her.vx ?? 0, her.vz ?? 0);
    for (const p of this.crowd) { const dx = p.x - her.x, dz = p.z - her.z, d = Math.hypot(dx, dz), off = d < 0.5 ? 0 : Math.abs(turn(yaw, Math.atan2(dx, dz))); if (d > far || off > WIDE) continue; const worth = d + 0.8 * off; if (worth < least) { least = worth; best = p; } }
    return best;
  }
  /** She swings, at somebody or at nothing. Pressed too soon, it comes right after. */
  throw(her, yaw) {
    if (this.swing && this.swing.t < AGAIN) { this.next = true; return null; }
    this.next = false; const n = this.last.t < CHAIN ? (this.last.n + 1) % 3 : 0, p = this.aim(her, yaw), big = n === 2 || !!her.air || Math.hypot(her.vx ?? 0, her.vz ?? 0) > 4.5, to = p ? Math.atan2(p.x - her.x, p.z - her.z) : yaw;
    this.swing = { t: 0, n, p, big, to, done: false }; this.last = { t: 0, n }; this.on('swing', her.x, 1.3, her.z, { big }); return this.swing;
  }
  /** `her` null: she is not there; whoever is in the air still has to come down. */
  update(dt, her, yaw = 0) {
    this.time += dt; this.last.t += dt; if (!her) { this.swing = null; this.next = false; }
    const s = this.swing; if (s) { s.t += dt; if (!s.done && s.t >= HITS) { s.done = true; const p = s.p && !s.p.out && !this.busy(s.p) ? s.p : this.aim(her, s.to); if (p && Math.hypot(p.x - her.x, p.z - her.z) < REACH + 0.5) this.strike(p, her, s.big); } if (this.next && s.t >= AGAIN) { this.swing = null; this.throw(her, yaw); } else if (s.t > LONG) this.swing = null; }
    for (const p of this.stroll.people) { if (p.out) this.fly(p, p.out, dt); if (p.bop && (p.bop.t += dt) > 1.8) p.bop = null; }
    this.draw(dt);
  }
  say(p, all) { all = ruder(all); p.saying = { text: all[this.n++ % all.length].replace(/\*/g, ''), shown: 0, left: 1.8, loud: false }; }
  strike(p, her, big) {
    const dx = p.x - her.x, dz = p.z - her.z, d = Math.hypot(dx, dz) || 1, x = dx / d, z = dz / d, t = this.stroll.time, y = land(p.x, p.z), at = [p.x - x * 0.25, y + 1.35 * (p.who.size ?? 1), p.z - z * 0.25];
    if (CHILDREN.includes(p.who.id)) { p.sign = { what: 'wave', until: t + 1.1 }; p.wait = Math.max(p.wait ?? 0, 2); this.say(p, FIVE); this.pop(at, 3, 0.8); return this.on('five', ...at, { p }); }
    this.pop(at, big ? 2 : this.n % 2, big ? 1.35 : 1);
    if (this.rooted(p)) { p.bop = { t: 0, k: big ? 1.3 : 0.95, a: Math.atan2(x, z) - p.heading }; p.hit = t; this.say(p, COUNTER); this.on('bop', ...at, { p, big }); }
    else { this.launch(p, x, z, big ? 1 : 0.35); p.out.first = true; this.on(big ? 'big' : 'hit', ...at, { p, big }); }
    let laughed = 0; for (const o of this.crowd) { if (o === p || o.hold || this.rooted(o) || Math.hypot(o.x - p.x, o.z - p.z) > 9) continue; o.wait = Math.max(o.wait ?? 0, 2.5); if (laughed < 3 && this.random() < 0.6) { laughed++; o.sign = { what: 'laugh', until: t + 1.8 }; } }
  }
  /** Off their feet, along x, z. `k`: 0 to 1, how hard. */
  launch(p, x, z, k) {
    if (p.sit) { p.x = p.sit.front.x; p.z = p.sit.front.z; } p.seat = p.sit = p.chat = p.come = p.bop = null; p.low = p.up = 0; p.way = []; p.sign = null; p.saying = null; p.cross = 0; p.heading = Math.atan2(-x, -z);
    const v = 2.6 + 6 * k, vy = 2.6 + 3.8 * k, c = WAIST * (p.who.size ?? 1), secs = (vy + Math.sqrt(vy * vy + 2 * G * (c - FLOOR))) / G, end = Math.PI * (k > 0.8 ? 2.5 : 0.5);
    p.out = { phase: 'fly', t: 0, vx: x * v, vz: z * v, vy, y: c, a: 0, end, spin: end / secs, hits: 0 }; p.vx = p.vz = p.speed = 0;
  }
  fly(p, o, dt) {
    if (this.busy(p)) { p.out = null; return; } const c = WAIST * (p.who.size ?? 1); o.t += dt;
    if (o.phase !== 'up') { const x = p.x + o.vx * dt, z = p.z + o.vz * dt; p.x = x; p.z = z; this.stroll.keepOut(p); const off = Math.hypot(p.x - x, p.z - z); if (off > 1e-4 && off > 0.4 * Math.hypot(o.vx, o.vz) * dt) { o.vx *= -0.3; o.vz *= -0.3; if (!o.wall && o.phase === 'fly') { o.wall = true; this.on('land', p.x, land(p.x, p.z) + o.y, p.z, { hard: 0.6, wall: true }); } } }
    if (o.phase === 'fly') {
      o.vy -= G * dt; o.y += o.vy * dt; o.a = Math.min(o.end, o.a + o.spin * dt); this.bowl(p, o);
      if (o.y <= FLOOR && o.vy < 0) { o.y = FLOOR; this.on('land', p.x, land(p.x, p.z) + 0.1, p.z, { hard: Math.min(1, -o.vy / 8) }); if (!o.bounced && o.vy < -4) { o.bounced = true; o.vy *= -0.32; o.vx *= 0.55; o.vz *= 0.55; o.a = o.end; } else { o.phase = 'down'; o.t = 0; o.a = Math.PI / 2; } }
    } else if (o.phase === 'down') { const k = Math.exp(-4.5 * dt); o.vx *= k; o.vz *= k; if (o.t > 1.5) { o.phase = 'up'; o.t = 0; } }
    else { const u = ease(o.t / 0.75); o.a = (1 - u) * Math.PI / 2; o.y = FLOOR + (c - FLOOR) * u; if (o.t >= 0.75) { p.out = null; p.wait = Math.max(p.wait ?? 0, 5); p.cross = this.stroll.time + 3.5; this.say(p, OLD.includes(p.who.id) ? TOUGH : this.beach() && this.random() < 0.5 ? FLOORED : OOF); this.on('up', p.x, land(p.x, p.z), p.z, { p }); } }
  }
  /** Whoever is in the way goes over as well. */
  bowl(p, o) {
    const v = Math.hypot(o.vx, o.vz); if (v < 3 || o.y > 1.7) return; const by = o.by ?? o;
    for (const q of this.crowd) { if (q === p || q.hold || this.rooted(q) || CHILDREN.includes(q.who.id) || Math.hypot(q.x - p.x, q.z - p.z) > 0.8) continue; this.launch(q, o.vx / v, o.vz / v, clamp((v - 2.6) / 7, 0.1, 0.7)); q.out.by = by; o.vx *= 0.8; o.vz *= 0.8; by.hits++; this.pop([q.x, land(q.x, q.z) + 1.3, q.z], 1, 0.9); this.on('bowl', q.x, land(q.x, q.z) + 1, q.z, { n: by.hits + 1 }); }
  }
  pop([x, y, z], word, size) { this.pops.push({ x, y: y + 0.85, z, word, size, t: 0, tilt: (this.random() - 0.5) * 0.5 }); if (this.pops.length > 5) this.pops.shift(); }
  draw(dt) {
    this.pops = this.pops.filter((p) => (p.t += dt) < 0.75); if (!this.sprites) return;
    this.sprites.forEach((s, i) => { const p = this.pops[i]; s.visible = !!p; if (!p) return; const u = p.t < 0.1 ? 0.4 + 7.5 * p.t : 1.15 - 0.15 * ease((p.t - 0.1) / 0.12), k = p.size * u * 0.72; if (s.material.map !== this.signs[p.word]) s.material.map = this.signs[p.word]; s.position.set(p.x, p.y + 0.35 * p.t, p.z); s.scale.set(1.5 * k, k, 1); s.material.rotation = p.tilt; s.material.opacity = 1 - ease((p.t - 0.55) / 0.2); });
    let n = 0; for (const p of this.stroll.people) { const o = p.out; if (o?.phase !== 'down' || n > 28) continue; const s = p.who.size ?? 1, hx = p.x - Math.sin(p.heading) * 0.68 * s, hz = p.z - Math.cos(p.heading) * 0.68 * s, y = land(p.x, p.z) + 0.52; for (let i = 0; i < 4; i++) { const a = this.time * 4.5 + i * Math.PI / 2; this.stars.setMatrixAt(n++, _m.compose(_p.set(hx + 0.3 * Math.sin(a), y + 0.04 * Math.sin(a * 2), hz + 0.3 * Math.cos(a)), _q.setFromAxisAngle(UP, -a * 1.4), _s.setScalar(Math.min(1, o.t * 5) * 1.15))); } }
    this.stars.count = n; this.stars.instanceMatrix.needsUpdate = true;
  }
}
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
/** A word out of a comic, on a jagged burst. */
function burst(word, w) {
  const c = document.createElement('canvas'), q = c.getContext('2d'); c.width = 384; c.height = 256; const spike = (k, color) => { q.beginPath(); for (let i = 0; i < 26; i++) { const a = i * Math.PI / 13, r = (i % 2 ? 0.7 : 0.93 + 0.07 * Math.sin(i * 2.7)) * k; q.lineTo(192 + Math.sin(a) * 186 * r, 128 + Math.cos(a) * 124 * r); } q.closePath(); q.fillStyle = color; q.fill(); };
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const paint = () => { q.clearRect(0, 0, 384, 256); spike(1, '#23151a'); spike(0.93, ['#ffd23f', '#ff9a3c', '#ff5a3c', '#7fd3f0'][w]); spike(0.72, '#fff6df'); q.font = `800 ${word.length > 6 ? 38 : 60}px Unbounded, "Arial Black", sans-serif`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.lineJoin = 'round'; q.lineWidth = 14; q.strokeStyle = '#23151a'; q.save(); q.translate(192, 130); q.rotate(-0.07); q.strokeText(word, 0, 0); q.fillStyle = '#fff'; q.fillText(word, 0, 0); q.restore(); t.needsUpdate = true; };
  paint(); document.fonts?.load('800 40px Unbounded').then(paint, () => {}); return t;
}

const BONES = ['spine', 'chest', 'upper_armL', 'forearmL', 'upper_armR', 'forearmR', 'head'], _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Quaternion();
/** How she does it: on top of whatever clip she is in (Walker.fist). Directions are her own: +z ahead, +x her left. */
export class Fist {
  constructor(walker, punch) { Object.assign(this, { walker, punch }); walker.fist = this; }
  undo() { this.was?.forEach((q, i) => this.bones[i].quaternion.copy(q)); this.was = null; }
  pose() {
    const s = this.punch.swing, g = this.walker.group; if (!s) return; this.bones ??= BONES.map((n) => g.getObjectByName(n)); const at = Object.fromEntries(BONES.map((n, i) => [n, this.bones[i]])); this.was = this.bones.map((b) => b.quaternion.clone());
    const out = ease((s.t - 0.055) / 0.065) * (1 - ease((s.t - 0.25) / 0.17)), k = ease(s.t / 0.05) * (1 - ease((s.t - 0.27) / 0.15)), R = s.n !== 1, side = R ? 'R' : 'L', other = R ? 'L' : 'R', m = R ? -1 : 1, up = s.n === 2, mix = (a, b) => a.map((v, i) => v + (b[i] - v) * out);
    this.spin(at.spine, [0, 1, 0], -m * k * (0.35 - 0.6 * out)); this.spin(at.chest, [0, 1, 0], -m * k * (0.35 - 0.75 * out)); this.spin(at.head, [0, 1, 0], m * k * (0.4 - 0.8 * out)); if (up) this.spin(at.spine, [1, 0, 0], k * (0.35 - 0.6 * out)); else this.spin(at.spine, [1, 0, 0], 0.16 * k * out);
    const [a, b] = up ? [mix([m * 0.35, -1, -0.35], [m * 0.02, 0.55, 0.9]), mix([m * 0.1, -0.5, 0.8], [m * -0.05, 1, 0.25])] : [mix([m * 0.45, -0.55, -0.65], [m * -0.12, 0.08, 1]), mix([m * -0.1, 0.35, 0.9], [m * -0.1, 0.04, 1])];
    this.point(at[`upper_arm${side}`], `forearm${side}`, a, k); this.point(at[`forearm${side}`], `hand${side}`, b, k); this.point(at[`upper_arm${other}`], `forearm${other}`, [-m * 0.35, -0.75, 0.5], k); this.point(at[`forearm${other}`], `hand${other}`, [m * 0.3, 0.85, 0.5], k); // the other one keeps her chin
  }
  spin(b, axis, a) { this.walker.group.getWorldQuaternion(_c); _b.set(...axis).applyQuaternion(_c); b.parent.getWorldQuaternion(_c); b.quaternion.premultiply(_q.copy(_c).invert().multiply(new THREE.Quaternion().setFromAxisAngle(_b, a)).multiply(_c)); b.updateWorldMatrix(false, true); }
  point(b, next, dir, k) {
    this.ends ??= {}; const e = this.ends[next] ??= this.walker.group.getObjectByName(next); b.getWorldPosition(_a); e.getWorldPosition(_b).sub(_a).normalize(); this.walker.group.getWorldQuaternion(_c); _a.set(...dir).normalize().applyQuaternion(_c);
    const turnBy = new THREE.Quaternion().slerp(_q.setFromUnitVectors(_b, _a), k); b.parent.getWorldQuaternion(_c); b.quaternion.premultiply(_q.copy(_c).invert().multiply(turnBy).multiply(_c)); b.updateWorldMatrix(false, true);
  }
}
