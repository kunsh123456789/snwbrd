import * as THREE from 'three';
import { BOARD } from '../config.js';

const { clamp } = THREE.MathUtils, V = THREE.Vector3, UP = new V(0, 1, 0);
const _v = new V(), _n = new V(), _t = new V(), _p = new V(), _x = new V(), _u = new V(), _f = new V(), _q = new THREE.Quaternion(), _m = new THREE.Matrix4();

export const WALL = { near: 1.3, least: 6.5, long: 1.3, up: 2.9, kick: 8, out: 5, rest: 0.55 };     // m from it, m/s along it, s on it at most, m/s up it at first, m/s up and away with a jump, s until the next
export const BOUNCE = { up: 7.6, more: 0.5, most: 10.5, rest: 0.3, soon: 0.16 };                      // m/s up, more for each in a row, and s a tap is remembered
export const HOOK = { least: 6, far: 27, reel: 6.5, pull: 15, top: 9, long: 2.4, round: 0.77, on: 4.5, up: 4 };            // m it reaches, m/s it winds in, m/s2, m/s faster at most, s at most, how far round (the cosine), and what letting go of it gives
export const SLAM = { high: 1.9, down: 15, most: 27, pull: 55, soon: 0.24, up: 8.5 };                 // m over the snow it takes, m/s down, s round the landing in which a jump throws her up again
export const PLANT = { soon: 0.38, least: 0.55, long: 1.3, up: 2.6, clear: 0.62 };                    // s after a lip, s she stays, m/s up out of it, m her hand's end is off the snow
export const TURN = 0.34, TAP = 0.2;                                                                  // s a revert is drawn over; s that are a tap, and longer than that is holding

/**
 * What she can do to the hill, over and above tricks: swing the board round, ride up walls, kick off treetops, swing from a hook, come down like a bomb and
 * stand on one hand on a lip. Each is learnt (`known`, Lessons.js). `world` says what there is round her:
 *   things()  what stands about: { kind, x, y, z, r, tall, size, down }     springs()  more to bounce off: { x, y, z, r, kind }, y its top
 *   faces()   walls: { a, b, n, tall } a flat one from a to b, or { x, y, z, r, tall } a round one     high(p)  m over the snow
 * `on(what, v)` tells of: revert, wall, kick, bounce, hook, unhook, slam, crash, again, plant, unplant. Knows nothing about the page.
 */
export class Moves {
  constructor(rider, tricks, world, on = () => {}) { Object.assign(this, { rider, tricks, world }); this.on = (what, v) => { this.score(what, v); on(what, v); }; this.known = new Set(); this.trial = null; rider.moves = this; this.reset(); }
  knows(id) { return this.known.has(id) || this.trial === id; }
  reset() { this.wall = this.hook = this.plant = this.aim = null; this.slamming = null; this.swing = null; this.rest = 0; this.bounced = 0; this.bounceRest = 0; this.lip = 9; this.tapped = 9; this.crashed = 9; this.turnRest = 0; this.press = null; this.look = 0; }
  /** What it is worth to her. */
  score(what, v) {
    const t = this.tricks; if (!t?.moved) return;
    if (what === 'revert') t.moved('revert'); else if (what === 'kick') { t.moved('wall', 1, 260 * v.t); t.moved('kick'); } else if (what === 'unwall') { if (v.t > 0.35) t.moved('wall', 1, 260 * v.t); } else if (what === 'bounce') t.moved('bounce', v.n);
    else if (what === 'unhook') { if (v.t > 0.35) t.moved('hook', 1, 200 * v.t); } else if (what === 'crash') t.moved('crash', 1, 60 * v.high); else if (what === 'again') t.moved('again'); else if (what === 'unplant') t.moved('plant', 1, 400 * Math.max(0, v.t - 0.8));
  }
  /** Something has hold of her: neither the snow nor her own muscles do. */
  get held() { return !!(this.wall || this.plant); }

  /** Shift went down (`now`), or is still down. On the snow a tap swings her round, and holding it is the flow's (true); in the air she comes down, or puts a hand on the lip she has just left. */
  shift(dt, now, down) {
    const s = this.rider.state, up = !s.grounded && !this.rider.grind.on; if (now) { this.press = { t: 0, up }; if (up) { if (this.lip < PLANT.soon && this.knows('plant')) this.startPlant(); else this.startSlam(); } }
    const p = this.press; if (!p) return false; p.t += dt; if (down) return !p.up && !up && p.t > TAP; this.press = null; if (!p.up && p.t <= TAP + 0.03) { if (up && this.lip < PLANT.soon && this.knows('plant')) this.startPlant(); else this.revert(); } return false;
  }

  /** Before each step of the physics, instead of the snow and her muscles where it returns true. */
  step(dt) {
    const r = this.rider, s = r.state, { slope } = r.physics;
    for (const k of ['rest', 'bounceRest', 'turnRest']) this[k] = Math.max(0, this[k] - dt); this.tapped += dt; this.crashed += dt; if (r.input.jump) this.tapped = 0;
    if (r.calm || r.grind.on || r.tube?.at) { this.let(); this.wall = this.plant = this.slamming = null; return false; }
    if (s.grounded) { this.bounced = 0; const rise = s.velocity.dot(slope.normal); this.lip = rise > 0.75 && s.speed > 5 ? 0 : this.lip + dt; if (this.slamming) this.crash(); if (this.crashed < SLAM.soon && this.tapped < SLAM.soon) this.again(); } else this.lip += dt;
    if (this.plant) return this.stepPlant(dt); if (this.wall) return this.stepWall(dt);
    if (!s.grounded && this.tapped < BOUNCE.soon && !this.bounceRest && this.knows('bounce')) { const t = this.under(); if (t) this.bounce(t); }
    if (this.slamming) { s.velocity.y > -SLAM.most && r.applyImpulse(_v.set(0, -SLAM.pull * dt * s.mass, 0)); }
    if (this.hook) this.stepHook(dt);
    return !!(this.knows('wall') && !this.rest && !this.slamming && !this.hook && s.speed > WALL.least && this.catchWall(dt)) && this.stepWall(dt);
  }
  go(v) { const { body, state: s } = this.rider; body.setLinvel(v, true); s.velocity.copy(v); s.speed = v.length(); }

  // ---------------------------------------------------------------- round the other way
  /** The board is the same at both ends: she is turned at once, and it is drawn as a quick swing. */
  revert() {
    const r = this.rider, s = r.state; if (!this.knows('switch') || !s.grounded || this.turnRest || s.speed < 2 || r.grind.on) return false; this.turnRest = 0.45;
    _q.setFromAxisAngle(s.up, Math.PI); for (const q of [r.currRotation, r.prevRotation]) q.premultiply(_q); r.body.setRotation(_q.multiply(s.rotation), true); s.rotation.copy(r.body.rotation());
    s.stance *= -1; s.forward.negate(); s.right.negate(); this.swing = { t: 0, side: this.turned = -(this.turned ?? 1) }; this.on('revert', s.stance); return true;
  }
  /** rad she is still short of having come round, for whoever draws her. */
  twist(dt) { const w = this.swing; if (!w) return 0; w.t += dt; if (w.t >= TURN) { this.swing = null; return 0; } const u = w.t / TURN; return w.side * Math.PI * (1 - u * u * (3 - 2 * u)); }

  // ---------------------------------------------------------------- along a wall
  /** The wall face at her side, if there is one she would stick to. */
  catchWall(dt) {
    const { state: s, input } = this.rider, p = s.position, v = s.velocity, flat = Math.hypot(v.x, v.z) || 1, right = _x.set(-v.z / flat, 0, v.x / flat); let best = null, near = WALL.near;
    for (const f of this.world.faces()) {
      const at = this.onFace(f, p); if (!at || at.d > near + 0.05 * flat || at.d < -0.5 || at.h < -0.7 || at.h > f.tall - 0.25) continue;
      const into = -(v.x * at.n.x + v.z * at.n.z), along = Math.sqrt(Math.max(0, flat * flat - into * into)), wants = -input.steer * right.dot(at.n); // + when she steers at it
      if (along < WALL.least || into < -1.2 || (into < 0.5 && wants < 0.3) || (s.grounded && wants < 0.3) || into > along * 1.3) continue; if (f.a && (at.u < 0.4 || at.u > at.long - 1)) continue;
      const room = at.d - Math.max(0, into) * dt * 5; if (room > near) continue; near = room; best = { f, n: at.n.clone(), h: clamp(at.h, 0.35, f.tall - 0.4) };
    }
    if (!best) return false; const { n } = best; _t.set(v.x, 0, v.z).addScaledVector(n, -(v.x * n.x + v.z * n.z)).normalize();
    this.wall = { ...best, t: 0, dir: _t.clone(), v: Math.max(WALL.least, 0.97 * flat), vy: clamp(0.35 * Math.max(0, v.y) + WALL.up, WALL.up, 5), from: p.clone(), stance: Math.sign(_t.dot(s.forward)) || 1 }; this.tapped = 9; this.on('wall', this.wall); return true;
  }
  /** Where `p` is seen from a wall: `n` out of it, `d` m from it, `h` m up it, `u` m along it of `long`. */
  onFace(f, p) {
    if (f.r !== undefined) { const x = p.x - f.x, z = p.z - f.z, d = Math.hypot(x, z); if (d < 0.05 || d > f.r + 4) return null; return { n: _n.set(x / d, 0, z / d), d: d - f.r, h: p.y - f.y, u: 1, long: 9, foot: f.y }; }
    const dx = f.b.x - f.a.x, dz = f.b.z - f.a.z, long = Math.hypot(dx, dz), u = ((p.x - f.a.x) * dx + (p.z - f.a.z) * dz) / long; if (u < 0 || u > long) return null;
    const foot = f.a.y + (f.b.y - f.a.y) * (u / long); return { n: _n.copy(f.n), d: (p.x - f.a.x) * f.n.x + (p.z - f.a.z) * f.n.z, h: p.y - foot, u, long, foot };
  }
  stepWall(dt) {
    const r = this.rider, s = r.state, w = this.wall, { f } = w; w.t += dt; w.vy -= 6.2 * dt; w.h += w.vy * dt;
    _p.copy(s.position).addScaledVector(w.dir, w.v * dt); const at = this.onFace(f, _p);
    if (r.input.jump || this.tapped < 0.02) return this.offWall(true); if (!at || w.t > WALL.long || w.h < 0.12 || w.h > f.tall + 0.1 || (f.a && at.u > at.long - 0.2)) return this.offWall(false);
    const { n } = at; if (f.r !== undefined) { w.dir.addScaledVector(n, -w.dir.dot(n)).setY(0).normalize(); w.n.copy(n); }
    const goal = _p.addScaledVector(n, 0.2 + BOARD.halfExtents.y - at.d); goal.y = at.foot + w.h; const climb = clamp((goal.y - s.position.y) / dt, -30, 14); goal.lerpVectors(s.position, goal, 1 - Math.exp(-(w.t < 0.15 ? 20 : 60) * dt)); goal.addScaledVector(w.dir, _v.copy(s.position).addScaledVector(w.dir, w.v * dt).sub(goal).dot(w.dir));
    _u.copy(n).addScaledVector(UP, 0.5).normalize(); _f.copy(w.dir).multiplyScalar(w.v).setY(climb).normalize().multiplyScalar(w.stance); _f.addScaledVector(_u, -_f.dot(_u)).normalize(); _x.crossVectors(_u, _f); _q.setFromRotationMatrix(_m.makeBasis(_x, _u, _f));
    r.body.setTranslation(goal, true); r.body.setRotation(s.rotation.clone().slerp(_q, 1 - Math.exp(-18 * dt)), true); r.body.setAngvel({ x: 0, y: 0, z: 0 }, true); this.go(_v.copy(w.dir).multiplyScalar(w.v).setY(climb)); this.still(w.stance, w.dir); w.climb = climb; return true;
  }
  offWall(kick) {
    const w = this.wall; this.wall = null; this.rest = WALL.rest; this.rider.input.jump = false; this.tapped = 9; const n = w.n, y = Math.max(w.climb ?? 0, -3);
    this.go(_v.copy(w.dir).multiplyScalar(w.v + (kick ? 1 : 0)).addScaledVector(n, kick ? WALL.out : 1.6).setY(kick ? Math.max(y, 0) * 0.3 + WALL.kick : y + 1.4)); this.on(kick ? 'kick' : 'unwall', w); return false;
  }
  /** While something else has hold of her. */
  still(stance, lead) { const r = this.rider, s = r.state; s.grounded = false; s.stance = stance; s.lead.copy(lead); s.lean *= 0.9; s.slip = s.slipAngle = s.scrub = s.skid = s.push = 0; r.control.edge = r.control.edgeVel = 0; r.control.rise = 0; }

  // ---------------------------------------------------------------- off a treetop
  /** What is just under her board, or beside it, to kick off. */
  under() {
    const { position: p, velocity: v } = this.rider.state; let best = null, near = 1.5;
    for (const t of this.world.things()) {
      if (t.down || Math.abs(t.x - p.x) > 4 || Math.abs(t.z - p.z) > 4) continue; const tree = t.kind === 'tree', top = tree ? 4.7 * t.size : t.tall, h = p.y - t.y; if (h < (tree ? 0.24 * top : top - 0.7) || h > top + 1.3) continue;
      const wide = tree ? 1.35 * t.size * clamp(1.15 - h / top, 0.15, 1) : t.r, d = Math.hypot(t.x - p.x - 0.05 * v.x, t.z - p.z - 0.05 * v.z) - wide; if (d < near) { near = d; best = { kind: t.kind, x: t.x, z: t.z, y: p.y, thing: t }; }
    }
    for (const t of this.world.springs?.() ?? []) { const h = p.y - t.y, d = Math.hypot(t.x - p.x, t.z - p.z) - t.r; if (h > -0.9 && h < 1.5 && d < Math.min(near, 0.7)) { near = d; best = { kind: t.kind, x: t.x, z: t.z, y: p.y, thing: t }; } }
    return best;
  }
  bounce(t) {
    this.tapped = 9; this.rider.input.jump = false; this.bounceRest = BOUNCE.rest; const n = ++this.bounced, { velocity: v } = this.rider.state; this.slamming = null;
    this.go(_v.copy(v).setY(Math.max(v.y, 0) * 0.3 + Math.min(BOUNCE.most, BOUNCE.up + BOUNCE.more * (n - 1)))); this.on('bounce', { n, ...t });
  }

  // ---------------------------------------------------------------- the hook
  /** What the hook would take hold of: ahead of her, above her, and rather on the side she is steering to. */
  seek() {
    const { state: s, input } = this.rider, p = s.position, v = s.velocity, flat = Math.hypot(v.x, v.z); this.aim = null; if (!this.knows('hook') || flat < 3 || this.held || this.slamming) return null; let best = 1e9; const ax = v.x / flat, az = v.z / flat, n = this.rider.physics.slope.normal; // over the hill, not over her: ahead is mostly down
    for (const t of this.world.anchors()) {
      if (t.down) continue; const x = t.x - p.x, z = t.z - p.z, d = Math.hypot(x, z), up = (t.top - p.y) * n.y + x * n.x + z * n.z; if (d < HOOK.least || d > HOOK.far || up < 1.4 || up > 14) continue; const on = (x * ax + z * az) / d; if (on < 0.55) continue;
      const side = (-x * az + z * ax) / d, worth = d * 0.05 + 2.2 * (1 - on) - 0.7 * side * input.steer; if (worth < best) { best = worth; this.aim = t; }
    }
    return this.aim;
  }
  throw() {
    if (this.hook || this.held) return false; const t = this.seek(); if (!t) return false; const s = this.rider.state, a = new V(t.x, t.top, t.z), long = a.distanceTo(_p.copy(s.position).setY(s.position.y + 1.1));
    this.hook = { a, thing: t, t: 0, long, v0: Math.max(12, s.speed), way: this.world.down?.() ?? this.headed() }; this.hook.was = this.towards(this.hook.way); if (s.grounded) this.rider.applyImpulse(_v.copy(s.groundNormal).multiplyScalar(4 * s.mass)); this.on('hook', this.hook); return true;
  }
  headed() { const v = this.rider.state.velocity, l = Math.hypot(v.x, v.z) || 1; return { x: v.x / l, z: v.z / l }; }
  towards(w) { const h = this.headed(); return h.x * w.x + h.z * w.z; }
  stepHook(dt) {
    const h = this.hook, r = this.rider, s = r.state, v = s.velocity; h.t += dt; _p.copy(s.position).y += 1.1; const d = _n.subVectors(h.a, _p), far = d.length(), side = Math.hypot(d.x, d.z); d.divideScalar(far || 1);
    const past = v.x * d.x + v.z * d.z < -0.25 * Math.hypot(v.x, v.z) * Math.hypot(d.x, d.z); if (h.thing.down || h.t > HOOK.long || side < 1.9 || (past && h.t > 0.15)) return this.let(true); { const on = this.towards(h.way); if (on < HOOK.round && on < h.was - 0.03) return this.let(true); } // never swung right off the side of the hill
    h.long = Math.max(3, Math.min(h.long, far) - HOOK.reel * dt); const out = -v.dot(d), tight = far - h.long;
    _v.copy(d).multiplyScalar(HOOK.pull * dt * clamp(1 - (s.speed - h.v0) / HOOK.top, 0, 1) + (tight > 0 && out > 0 ? out * 0.55 : 0)); _v.y += 5.5 * dt;                                  // it winds in, it does not stretch, and it takes some of her weight
    const flat = Math.hypot(v.x, v.z) || 1, ax = v.x / flat, az = v.z / flat, miss = (h.a.x - _p.x) * az - (h.a.z - _p.z) * ax; if (Math.abs(miss) < 1.7 && side < 13) { const k = (miss >= 0 ? -1 : 1) * 13 * dt; _v.x += az * k; _v.z -= ax * k; } // past the trunk, not into it
    r.applyImpulse(_v.multiplyScalar(s.mass));
  }
  /** Let go: off she flies, rather the way she was going before. */
  let(thrown = false) {
    const h = this.hook; if (!h) return; this.hook = null; const { velocity: v } = this.rider.state, flat = Math.hypot(v.x, v.z) || 1, k = clamp(h.t / 0.6, 0, 1); if (h.t > 0.2) { const to = flat + HOOK.on * k, x = v.x / flat + 0.7 * h.way.x, z = v.z / flat + 0.7 * h.way.z, l = Math.hypot(x, z) || 1; this.go(_v.set(x / l * to, Math.max(v.y, 0) * 0.7 + HOOK.up * k, z / l * to)); } this.on('unhook', { ...h, thrown });
  }

  // ---------------------------------------------------------------- down like a bomb
  startSlam() {
    const { state: s } = this.rider, high = this.world.high(s.position); if (this.slamming || !this.knows('slam') || this.held || high < SLAM.high) return false; this.let(); this.slamming = { from: s.position.y, high }; const t = this.tricks; if (t) { t.act = t.whirl = t.early = null; t.act = { kind: 'slam', safe: true, move: SLAMMING, t: 0, u: 0, w: 0, flip: s.stance }; }
    this.tapped = 9; this.go(_v.copy(s.velocity).setY(Math.min(s.velocity.y, -SLAM.down))); this.on('slam', this.slamming); return true;
  }
  crash() { const w = this.slamming, s = this.rider.state; this.slamming = null; this.crashed = 0; w.deep = Math.max(w.high, w.from - s.position.y); const vn = s.velocity.dot(s.groundNormal); if (vn < -3) this.go(_v.copy(s.velocity).addScaledVector(s.groundNormal, -3 - vn)); this.on('crash', w); this.last = w; }
  /** A jump right on it throws her up again, the higher she came from the higher. */
  again() { const s = this.rider.state; this.crashed = this.tapped = 9; this.rider.input.jump = false; this.rider.control.ollieTimer = 0.25; const up = SLAM.up + Math.min(4, 0.35 * (this.last?.high ?? 0)); this.go(_v.copy(s.velocity).addScaledVector(s.groundNormal, up - s.velocity.dot(s.groundNormal))); s.grounded = false; this.on('again', this.last); }

  // ---------------------------------------------------------------- on one hand, on the lip
  startPlant() {
    const { state: s } = this.rider, t = this.tricks; if (this.held || this.slamming) return false; const v = s.velocity.clone(), d = _t.set(v.x, 0, v.z).normalize().clone(); this.let(); this.lip = 9;
    const act = { kind: 'plant', safe: true, move: PLANTED, t: 0, u: 0, w: 0, turn: 0, flip: s.stance, axis: new V().crossVectors(UP, d).normalize() }; if (t) { t.act = t.early = null; t.whirl = act; }
    const at = s.position.clone(); at.y += PLANT.clear - Math.min(0.6, this.world.high(s.position)); this.plant = { t: 0, v, dir: d, at, act, stance: s.stance, q: s.rotation.clone() }; this.on('plant', this.plant); return true;
  }
  stepPlant(dt) {
    const r = this.rider, w = this.plant, a = w.act, end = Math.max(PLANT.least, Math.min(PLANT.long, w.over ?? (this.press ? PLANT.long : w.t))); w.t += dt; if (!this.press) w.over ??= w.t; const s = r.state;
    if (r.input.jump) w.over = 0; const out = w.t - Math.max(0, end), away = 0.26, k = out > 0 ? 1 - Math.min(1, out / away) : Math.min(1, w.t / 0.24), e = k * k * (3 - 2 * k); a.t = w.t; a.w = e; a.turn = 0.5 * e;
    if (out >= away) { this.plant = null; if (this.tricks?.whirl === a) this.tricks.whirl = null; this.go(_v.copy(w.v).setY(Math.max(w.v.y, 0) + PLANT.up)); this.on('unplant', w); return false; }
    _p.copy(w.at).addScaledVector(w.dir, 0.25 * w.t); r.body.setTranslation(_p.lerpVectors(s.position, _p, 1 - Math.exp(-16 * dt)), true); r.body.setRotation(w.q, true); r.body.setAngvel({ x: 0, y: 0, z: 0 }, true); this.go(_v.set(0, 9.81 * dt, 0)); this.still(w.stance, w.dir); r.input.jump = false; return true;
  }
  /** Is there a lip under her now, or has she only just left it? */
  get atLip() { return this.lip < PLANT.soon; }
}
/** The poses, in the language of tricks/moves.js. */
const SLAMMING = { name: 'Body slam', face: 'angry', pose: { hip: [0, 0.10, -0.34], hips: [34, 0, 0], spine: [12, 0, 0], chest: [6, 6, 0], look: [-6, 26, 0], L: [0.36, 0.22, 0.34], eL: [0.5, 0.8, 0.2], R: [-0.36, 0.22, 0.34], eR: [-0.5, 0.8, 0.2], curlL: [70, 80, 30], curlR: [70, 80, 30], board: { at: [0, 0, 0.10] } } };
const PLANTED = { name: 'Handplant', face: 'smug', pose: { hip: [0, 0.02, -0.12], hips: [6, 0, 6], spine: [-6, 0, 6], chest: [-6, 0, 4], look: [-16, 30, 0], L: [0.10, -0.06, 0.53], eL: [0.8, 0.3, 0.2], curlL: [-6, 0, 10], R: [-0.40, -0.10, -0.36], eR: [-0.7, 0.6, 0.2], curlR: [30, 34, 10], board: { at: [0, 0, 0] } } };
