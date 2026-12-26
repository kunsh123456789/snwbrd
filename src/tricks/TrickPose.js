import * as THREE from 'three';
import { ramp } from './moves.js';

const V = THREE.Vector3, Q = THREE.Quaternion, RAD = Math.PI / 180;
const X = new V(1, 0, 0), Y = new V(0, 1, 0), Z = new V(0, 0, 1), ONE = new Q();
const _v2 = new V(), _q = new Q(), _q2 = new Q(), _m = new THREE.Matrix4();
/** From the language of the poses (she faces -Y, the nose is +X, +Z up) to the rider's own frame (she faces -X, the nose is +Z, +Y up). */
const to = (v, out = new V()) => out.set(v[1], v[2], v[0]);
const rot = ([p, y, r]) => new Q().setFromAxisAngle(Y, y * RAD).multiply(_q.setFromAxisAngle(X, r * RAD)).multiply(_q2.setFromAxisAngle(Z, p * RAD));
const basis = (d, n) => { const a = d.clone().normalize(), c = n.clone().addScaledVector(a, -n.dot(a)).normalize(); return new Q().setFromRotationMatrix(_m.makeBasis(a, new V().crossVectors(c, a).negate(), c)); };
const SPINE = ['hips', 'spine', 'chest'], WAIST = new V(0.05, 0.20, 0.17);
const COM = new V(0, 0.82, 0); // what she turns about, above the board

const turnMirror = ([p, y, r]) => [p, -y, -r], xMirror = ([x, y, z]) => [-x, y, z];
/** The same pose led by her other end. */
export function mirrored(p) {
  const o = {}, hand = (h) => (Array.isArray(h) ? xMirror(h) : { ...h, on: xMirror(h.on), along: xMirror(h.along), back: xMirror(h.back) });
  for (const k in p) {
    const v = p[k], swap = k.replace(/[LR]$/, (s) => (s === 'L' ? 'R' : 'L'));
    if (['hip', 'hipAt'].includes(k)) o[k] = xMirror(v);
    else if (['hips', 'spine', 'chest', 'look'].includes(k)) o[k] = turnMirror(v);
    else if (/^[LR]$/.test(k)) o[swap] = hand(v);
    else if (/^[efk][LR]$/.test(k)) o[swap] = xMirror(v);
    else if (/^t[LR]$/.test(k)) o[swap] = turnMirror(v);
    else if (/^curl[LR]$/.test(k)) o[swap] = v;
    else if (k === 'board') o.board = { ...v, at: xMirror(v.at), rot: v.rot && turnMirror(v.rot), out: v.out && xMirror(v.out), turns: v.turns && turnMirror(v.turns) };
    else if (k === 'body') o.body = { ...v, yaw: -(v.yaw ?? 0) };
    else o[k] = v;
  }
  return o;
}

/** Puts her, and her board, into the pose a trick asks for, on top of whatever the animation was doing. Hands and feet are placed, the rest follows. */
export class TrickPose {
  static supports(model) { return !!(model.getObjectByName('BOARD_snowboard') && model.getObjectByName('fingersL')); }

  /** Made while she stands in the riding stance. `frame` is the rider's frame, which `turn` moves about. */
  constructor(model, frame) {
    this.frame = frame; this.model = model;
    const b = (n) => model.getObjectByName(n);
    this.b = Object.fromEntries(['hips', 'spine', 'chest', 'neck', 'head'].map((n) => [n, b(n)]));
    this.board = b('BOARD_snowboard');
    frame.updateMatrixWorld(true);
    this.toFrame = new THREE.Matrix4(); this.inv();
    this.rest = {}; for (const n in this.b) this.rest[n] = { p: this.at(this.b[n]), q: this.turnOf(this.b[n]) };
    const skin = model.getObjectByProperty('isSkinnedMesh', true).skeleton, bind = (bone) => new Q().setFromRotationMatrix(_m.copy(skin.boneInverses[skin.bones.indexOf(bone)]).invert());
    const model2frame = this.turnOf(model);
    this.side = {};
    for (const s of ['L', 'R']) {
      const g = s === 'L' ? 1 : -1, l = { arm: b(`upper_arm${s}`), fore: b(`forearm${s}`), hand: b(`hand${s}`), fingers: b(`fingers${s}`), tips: b(`tips${s}`), thumb: b(`thumb${s}`), thigh: b(`thigh${s}`), shin: b(`shin${s}`), foot: b(`foot${s}`) };
      l.ankle = this.at(l.foot); l.knee = this.at(l.shin); l.footQ = this.turnOf(l.foot); l.g = g;
      l.arms = [this.at(l.arm).distanceTo(this.at(l.fore)), this.at(l.fore).distanceTo(this.at(l.hand))]; l.legs = [this.at(l.thigh).distanceTo(this.at(l.shin)), this.at(l.shin).distanceTo(this.at(l.foot))];
      const h = bind(l.hand); // in the bind pose the fingers point out and down, and the back of the hand faces up and out
      l.handQ = basis(to([g * 0.93, 0, -0.42]), to([g * 0.42, 0, 0.93])).invert().multiply(model2frame.clone().multiply(h));
      l.curlAxis = to([0, 1, 0]).applyQuaternion(model2frame.clone().multiply(h).invert());
      l.handRest = l.hand.quaternion.clone();
      this.side[s] = l;
    }
    const box = new THREE.Box3().setFromObject(this.board); this.mid = box.getCenter(new V()).applyMatrix4(this.toFrame); this.mid.y = 0;
    this.board0 = { p: this.board.position.clone(), q: this.board.quaternion.clone() }; this.boardM = this.toFrame.clone().multiply(this.board.matrixWorld);
    this.touched = [...Object.values(this.b), ...Object.values(this.side).flatMap((l) => [l.arm, l.fore, l.hand, l.fingers, l.tips, l.thumb, l.thigh, l.shin, l.foot])];
    this.saved = null; this.boardQ = new Q(); this.boardAt = new V();
  }

  inv() { this.toFrame.copy(this.frame.matrixWorld).invert(); }
  at(o) { return new V().setFromMatrixPosition(o.matrixWorld).applyMatrix4(this.toFrame); }
  turnOf(o) { return new Q().setFromRotationMatrix(_m.multiplyMatrices(this.toFrame, o.matrixWorld)); }
  /** Give a bone a turn in the rider's frame. */
  set(bone, q) { bone.quaternion.copy(this.turnOf(bone.parent).invert().multiply(q)); bone.updateMatrixWorld(true); }
  aim(bone, child, target) { const a = this.at(bone); this.set(bone, new Q().setFromUnitVectors(this.at(child).sub(a).normalize(), target.clone().sub(a).normalize()).multiply(this.turnOf(bone))); }
  reach(a, b, c, [l1, l2], target, pole) {
    const h = this.at(a), u = target.clone().sub(h), d = Math.min(Math.max(u.length(), Math.abs(l1 - l2) + 0.01), (l1 + l2) * 0.997); u.normalize();
    const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), k = pole.clone().addScaledVector(u, -pole.dot(u)); if (k.lengthSq() < 1e-8) k.set(0, 0, 1).addScaledVector(u, -u.z); k.normalize();
    this.aim(a, b, h.clone().addScaledVector(u, x).addScaledVector(k, Math.sqrt(Math.max(0, l1 * l1 - x * x)))); this.aim(b, c, h.addScaledVector(u, d));
  }

  /** Before the animation moves her again. */
  restore() {
    if (!this.saved) return;
    this.touched.forEach((o, i) => { o.quaternion.copy(this.saved[i].q); o.position.copy(this.saved[i].p); });
    this.board.position.copy(this.board0.p); this.board.quaternion.copy(this.board0.q); this.saved = null;
  }

  /** Turn all of her for a trick: `whirl` about its own axis in the world, `press` up on one end, `body` as the pose says. Call before the reactions. */
  turn(tricks, group) {
    const f = this.frame; f.position.set(0, 0, 0); f.quaternion.identity();
    this.now = null;
    const { act, whirl } = tricks, press = tricks.press ?? tricks.rail, about = COM.clone();
    if (whirl) {
      
      const g = group.getWorldQuaternion(new Q()); f.quaternion.copy(g).invert().multiply(_q.setFromAxisAngle(whirl.axis, 2 * Math.PI * (whirl.turn ?? 0))).multiply(g);
    }
    let pose = null, w = 0, turns = null, out = null, free = 0;
    if (act) {
      const m = act.move; pose = typeof m.pose === 'function' ? m.pose(act.u ?? 0, act.t) : m.pose; w = act.w ?? 0;
      if (act.kind === 'flip') { const u = ramp(0.06, 0.94, act.u ?? 0); turns = m.turns.map((n) => n * u); out = (m.out ?? [0, 0, 0]).map((v) => v * Math.sin(Math.PI * Math.min(1, u * 1.0)) ** 0.6); free = 1; }
    } else if (whirl) { pose = whirl.move.pose; w = whirl.w ?? 0; }
    else if (press || this.lastPress) { const p = press ?? this.lastPress; pose = p.move.pose; w = press === tricks.rail && press ? Math.min(1, press.t / 0.1) : tricks.pressMix; this.lastPress = w > 0.02 ? p : null; }
    if (this.seat) { this.now = { pose: { ...this.seat, board: { at: [0, 0, 0], ...this.seat.board } }, w: 1 }; if (this.way < 0) this.now.pose = mirrored(this.now.pose); return; } // on the sledge there are none
    if (!pose) return;
    pose = { ...pose, board: { at: [0, 0, 0], ...pose.board } };
    if (turns) Object.assign(pose.board, { free, at: out, turns });
    const lead = (act ?? whirl ?? press ?? this.lastPress)?.flip ?? 1;
    if (lead < 0) pose = mirrored(pose);
    this.now = { pose, w };
    const held = act || whirl ? null : this.lastPress ?? press;
    if (held) { // the end of the board she is up on stays on the snow
      const a = held.move.tip * RAD * w * lead, z = Math.sign(held.move.tip) * lead * 0.52; f.quaternion.setFromAxisAngle(X, a); about.set(0, 0, z);
    }
    if (pose.body) f.quaternion.multiply(_q.setFromAxisAngle(Y, (pose.body.yaw ?? 0) * RAD));
    if (act?.kind === 'grab') f.position.y = 0.16 * w; // the board comes up to her as much as she goes down to it
    if (pose.body?.lift) f.position.y += pose.body.lift;
    f.position.add(about).sub(about.applyQuaternion(f.quaternion));
  }

  /** Laid right over in a turn, she lets a glove run along the snow: the front one on her toes, the back one on her heels. `touch` is where, in the world. */
  skim(dt, rider) {
    const s = rider.state, { bumps, slope } = rider.physics, deep = s.grounded && s.speed > 4 && !this.now && s.skid < 0.6 ? Math.max(this.drags ? 1 : 0, THREE.MathUtils.smoothstep(Math.abs(s.lean), 0.52, 0.8)) : 0;
    this.skimMix = (this.skimMix ?? 0) + (deep - (this.skimMix ?? 0)) * (1 - Math.exp(-(deep ? 7 : 12) * dt)); this.touch = null;
    if (deep) this.skimSide = (s.lean * s.stance > 0) === (s.stance > 0) ? 'L' : 'R';
    if (this.skimMix < 0.01 || this.now) return;
    this.frame.updateWorldMatrix(true, true); this.inv();
    this.saved ??= this.touched.map((o) => ({ p: o.position.clone(), q: o.quaternion.clone() }));
    const l = this.side[this.skimSide], n = s.groundNormal, above = (p) => (bumps?.active ? bumps.above(p, s.snow) : slope.heightOf(p)), down = n.clone().transformDirection(this.toFrame);
    const tip = (out = new V()) => { l.hand.getWorldPosition(_v2); return l.tips.getWorldPosition(out).addScaledVector(_v2.subVectors(out, _v2).normalize(), 0.05); };
    const short = above(tip()) - 0.12;
    if (short > 0) { // too high to reach: she sinks deeper into the turn and drops that shoulder
      const k = Math.min(1, short / 0.4) * this.skimMix, side = Math.sign(s.lean) * s.stance, legs = Object.values(this.side).map((g) => [g, this.at(g.foot), this.turnOf(g.foot), this.at(g.shin).sub(this.at(g.thigh)).normalize()]);
      const h = this.at(this.b.hips).addScaledVector(down, -0.17 * k).applyMatrix4(_m.multiplyMatrices(this.toFrame, this.b.hips.parent.matrixWorld).invert()); this.b.hips.position.copy(h); this.b.hips.updateMatrixWorld(true);
      for (const [g, foot, q, knee] of legs) { this.reach(g.thigh, g.shin, g.foot, g.legs, foot, knee); this.set(g.foot, q); }
      const head = this.turnOf(this.b.head), front = (this.skimSide === 'L' ? 1 : -1), bend = new Q().setFromAxisAngle(X, 0.36 * k * front).multiply(new Q().setFromAxisAngle(Z, (side > 0 ? 0.42 : -0.12) * k));
      this.set(this.b.spine, new Q().slerp(bend, 0.5).multiply(this.turnOf(this.b.spine))); this.set(this.b.chest, new Q().slerp(bend, 0.5).multiply(this.turnOf(this.b.chest)));
      this.set(this.b.head, this.turnOf(this.b.head).slerp(head, 0.8));
    }
    const wrist = this.at(l.hand), out = this.at(l.arm).sub(this.at(this.b.chest)).setX(0).setY(0).normalize(), pole = this.at(l.fore).sub(this.at(l.arm)).normalize();
    this.reach(l.arm, l.fore, l.hand, l.arms, wrist.clone().addScaledVector(down, -(above(tip()) + 0.02) * this.skimMix).addScaledVector(out, 0.1 * this.skimMix), pole);
    const p = tip(new V()); this.skimGap = above(p);
    if (this.skimMix > 0.5 && this.skimGap < 0.11) this.touch = p;
  }

  /** After the reactions: everything where the trick wants it. */
  apply() {
    if (!this.now) return;
    const { pose: p, w } = this.now; if (w < 0.001 && !p.board.turns) return;
    this.frame.updateMatrixWorld(true); this.inv();
    this.saved = this.touched.map((o) => ({ p: o.position.clone(), q: o.quaternion.clone() }));
    const was = {}; for (const n in this.b) was[n] = { p: this.at(this.b[n]), q: this.turnOf(this.b[n]) };
    for (const l of Object.values(this.side)) { l.wrist = this.at(l.hand); l.elbow = this.at(l.fore).sub(this.at(l.arm)); l.foot0 = { p: this.at(l.foot), q: this.turnOf(l.foot), knee: this.at(l.shin).sub(this.at(l.thigh)) }; }

    // --- the board
    const own = p.board, bw = own.free ? 1 : w, q = this.boardQ.copy(ONE).slerp(own.rot ? rot(own.rot) : ONE, bw), c = this.boardAt.copy(to(own.at)).multiplyScalar(bw);
    if (own.out) c.add(to(own.out));
    if (own.turns) q.multiply(rot(own.turns.map((n) => n * 360)));
    const move = (v) => v.sub(this.mid).applyQuaternion(q).add(this.mid).add(c); // a point fixed to the board
    _m.makeRotationFromQuaternion(q).setPosition(this.mid.clone().add(c)).multiply(new THREE.Matrix4().makeTranslation(-this.mid.x, -this.mid.y, -this.mid.z)).multiply(this.boardM);
    const parent = new THREE.Matrix4().multiplyMatrices(this.toFrame, this.board.parent.matrixWorld).invert().multiply(_m), s = new V(); parent.decompose(this.board.position, this.board.quaternion, s);

    // --- the body, from the hips up
    const hips = this.rest.hips, goal = p.hipAt ? to(p.hipAt) : hips.p.clone().add(to(p.hip ?? [0, 0, 0])), h = this.b.hips;
    h.position.copy(was.hips.p.clone().lerp(goal, w).applyMatrix4(_m.multiplyMatrices(this.toFrame, h.parent.matrixWorld).invert()));
    const sum = new Q();
    for (const n of SPINE) { sum.premultiply(rot(p[n] ?? [0, 0, 0])); this.set(this.b[n], was[n].q.clone().slerp(sum.clone().multiply(this.rest[n].q), w)); }
    const look = rot(p.look ?? [0, 0, 0]), face = look.clone().multiply(this.rest.head.q), neck = look.clone().multiply(this.rest.neck.q);
    this.set(this.b.neck, was.neck.q.clone().slerp(this.turnOf(this.b.neck).slerp(neck, 0.5), w)); this.set(this.b.head, was.head.q.clone().slerp(face, w));

    for (const n of ['L', 'R']) {
      const l = this.side[n], spec = p[n];
      // --- a foot: in its binding, or where the pose has it
      const free = p[`f${n}`], inBinding = move(l.ankle.clone()), bound = q.clone().multiply(l.footQ);
      const place = free ? to(free).add(new V(0, 0.09, 0)) : inBinding, turn = free ? rot(p[`t${n}`] ?? [0, 0, 0]).multiply(l.footQ) : bound;
      const knee = p[`k${n}`] ? to(p[`k${n}`]) : l.knee.clone().sub(this.rest.hips.p).applyQuaternion(q);
      const k = free ? w : 1;
      this.reach(l.thigh, l.shin, l.foot, l.legs, l.foot0.p.clone().lerp(place, k), l.foot0.knee.normalize().lerp(knee.normalize(), w)); this.set(l.foot, l.foot0.q.clone().slerp(turn, k));
      // --- a hand: from its shoulder, or on the board
      if (!spec) continue;
      const shoulder = this.at(l.arm), grip = !Array.isArray(spec); let at, handQ = null;
      if (p.waist && n === (this.now.pose.waistSide ?? 'L')) at = this.at(this.b.hips).add(new V(-0.02, 0.15, 0.17 * l.g).applyQuaternion(this.turnOf(this.b.hips).multiply(this.rest.hips.q.clone().invert())));
      else if (grip) { at = move(to(spec.on)); handQ = q.clone().multiply(basis(to(spec.along), to(spec.back))).multiply(l.handQ); }
      else at = shoulder.clone().add(to(spec));
      l.want = at.clone();
      this.reach(l.arm, l.fore, l.hand, l.arms, l.wrist.clone().lerp(at, w), l.elbow.normalize().lerp(to(p[`e${n}`] ?? [0, 1, -0.5]).normalize(), w));
      if (handQ) this.set(l.hand, this.turnOf(l.hand).slerp(handQ, w)); else { l.hand.quaternion.slerp(l.handRest, w); l.hand.updateMatrixWorld(true); }
      l.miss = this.at(l.hand).distanceTo(l.want);
      const curl = spec.curl ?? p[`curl${n}`] ?? [14, 18, 4];
      ['fingers', 'tips', 'thumb'].forEach((f, i) => { l[f].quaternion.slerp(_q2.setFromAxisAngle(l.curlAxis, curl[i] * RAD * l.g).multiply(i < 2 ? ONE : l[f].quaternion), w); });
    }
  }
}
