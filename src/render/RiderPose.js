import * as THREE from 'three';
import { BOARD } from '../config.js';
import { Give } from './Give.js';

/**
 * Procedural reactions layered on top of the rider's animation each frame:
 * lean into turns, crouch when tucking, sit back when braking, tuck the knees in the air.
 * Feet stay planted on the board: the legs are re-solved with two-bone IK after the body moves.
 *
 * A model with its own clips for all that (see RiderAnimator) passes `animated`: then only what
 * depends on exact angles is added here - lean, looking into turns and the counter-twist of a skid.
 *
 * Board frame (the RiderView group): +Z is the nose, +Y is up, the rider faces -X (toe side).
 */

const MAX_LEAN = 0.3;       // rad, carve lean
const CARVE_SQUAT = 0.3;    // knee bend at full carve lean
const HEEL_LEAN = 0.5;      // heel-side lean is half of toe-side
const STEER_TWIST = 0.2;    // rad, shoulders lead into the turn
const HEAD_TWIST = 0.3;     // rad, extra head turn to look into the turn
const SKID_COUNTER = 0.45;  // share of a skid the shoulders undo to stay facing the travel direction
const SKID_LOOK = 0.4;      // and the head on top of that
const SWITCH_CHEST = 0.5;   // rad, shoulders open toward the tail when riding switch
const SWITCH_HEAD = 1.6;    // and the head turns to look over the other shoulder
const BRAKE_LEAN = 0.3;     // rad, sitting back onto the heels
const BRAKE_SQUAT = 0.6;    // knee bend while braking
const BRAKE_STEP = 0.12;    // m the back foot slides toward the tail when braking
const TUCK_DROP = 0.13;     // m the hips sink at full crouch
const AIR_CROUCH = 0.75;    // crouch amount while airborne

const _v = new THREE.Vector3();
const _w = new THREE.Vector3();
const _q = new THREE.Quaternion();
const _qp = new THREE.Quaternion();
const _qg = new THREE.Quaternion();
const _qgi = new THREE.Quaternion();

function findBone(root, name) {
  // GLTFLoader strips '.' from node names ("thigh.L" -> "thighL").
  return root.getObjectByName(name) ?? root.getObjectByName(name.replace(/\./g, ''));
}

/** Rotate a bone by a world-space rotation about its own origin. */
function rotateWorld(bone, qWorld) {
  bone.parent.getWorldQuaternion(_qp);
  _q.copy(_qp).invert().multiply(qWorld).multiply(_qp);
  bone.quaternion.premultiply(_q);
  bone.updateMatrixWorld(true);
}

export class RiderPose {
  constructor(model, group, animated = false) {
    this.group = group;
    this.model = model;
    this.animated = animated;
    const b = (n) => findBone(model, n);
    this.hips = b('hips');
    this.spine = b('spine');
    this.chest = b('chest');
    this.head = b('head');
    this.arms = { L: b('upper_arm.L'), R: b('upper_arm.R') };
    this.legs = ['L', 'R'].map((s) => ({
      thigh: b(`thigh.${s}`), shin: b(`shin.${s}`), foot: b(`foot.${s}`),
      ankle: new THREE.Vector3(), knee: new THREE.Vector3(), footQ: new THREE.Quaternion(),
      l1: 0, l2: 0,
    }));
    this.ok = !!(this.hips && this.spine && this.chest && this.head && this.arms.L && this.arms.R &&
      this.legs.every((l) => l.thigh && l.shin && l.foot));
    if (!this.ok) { console.warn('RiderPose: rig bones not found; reactions disabled.'); return; }

    model.updateMatrixWorld(true);
    for (const l of this.legs) {
      const t = l.thigh.getWorldPosition(new THREE.Vector3());
      const k = l.shin.getWorldPosition(new THREE.Vector3());
      const a = l.foot.getWorldPosition(new THREE.Vector3());
      l.l1 = t.distanceTo(k); l.l2 = k.distanceTo(a);
    }
    // Clips move the hips about, so where the feet belong is taken once, from the riding stance.
    if (animated) for (const l of this.legs) {
      l.ankle0 = model.worldToLocal(l.foot.getWorldPosition(new THREE.Vector3()));
      l.knee0 = model.worldToLocal(l.shin.getWorldPosition(new THREE.Vector3()));
      l.footQ0 = model.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(l.foot.getWorldQuaternion(new THREE.Quaternion()));
    }
    this.s = { lean: 0, steer: 0, slide: 0, switched: 0, crouch: 0, brake: 0, air: 0 }; // smoothed reaction amounts

    // AnimationMixer only writes a bone when its animated value changes, so bones that hold
    // still in the clip would keep last frame's reaction and it would pile up. We save the
    // clean animated pose before adding reactions and put it back before the next mixer update.
    this.give = new Give(); // what it does by itself when it is pushed
    this.touched = [this.hips, this.spine, this.chest, this.head, this.arms.L, this.arms.R,
      ...this.legs.flatMap((l) => [l.thigh, l.shin, l.foot])];
    this.clean = this.touched.map((bone) => ({ p: bone.position.clone(), q: bone.quaternion.clone() }));
  }

  /** Put back the un-reacted animated pose. Call before the animation mixer updates. */
  restore() {
    if (!this.ok) return;
    this.touched.forEach((bone, i) => {
      bone.position.copy(this.clean[i].p);
      bone.quaternion.copy(this.clean[i].q);
    });
  }

  /** Board-frame rotation -> world-space rotation. */
  toWorld(axis, angle, out) {
    this.group.getWorldQuaternion(_qg);
    _qgi.copy(_qg).invert();
    return out.setFromAxisAngle(axis, angle).premultiply(_qg).multiply(_qgi);
  }

  update(dt, rider) {
    if (!this.ok) return;
    const st = rider.state, inp = rider.input;
    const grounded = !!st.grounded;

    // The physics tips the board onto its edge; the body leans further on top of that.
    // Positive tips her toward her heels (board +X), and state.lean is + for toe side.
    let leanTarget = grounded ? -MAX_LEAN * (1 + 0.5 * (rider.carve?.dig ?? 0)) * st.lean * st.stance : 0; // in switch, right is her heel side
    // Heel side: riders drop the hips and keep the torso fairly upright rather than hanging back.
    if (leanTarget > 0) leanTarget *= HEEL_LEAN;
    // How far the board has swung out past the direction of travel (+ = to the right).
    const slideTarget = grounded && st.speed > 1 ? THREE.MathUtils.clamp(-st.slipAngle, -1.4, 1.4) : 0;
    const targets = {
      lean: leanTarget,
      steer: grounded ? st.edge : inp.steer,
      slide: slideTarget,
      switched: st.stance < 0 ? 1 : 0,
      crouch: inp.tuck ? 1 : 0,
      brake: grounded ? st.skid : 0,
      air: grounded ? 0 : 1,
    };
    const rate = { lean: 14, steer: 9, slide: 12, switched: 10, crouch: 9, brake: 14, air: 6 };
    for (const k in targets) this.s[k] += (targets[k] - this.s[k]) * (1 - Math.exp(-rate[k] * dt));
    const { lean, steer, slide, switched, crouch, brake, air } = this.s;
    const own = this.animated ? 0 : 1; // how much of the body acting is done here
    const squat = own * Math.min(1, Math.max(crouch, air * AIR_CROUCH, brake * BRAKE_SQUAT) + CARVE_SQUAT * Math.abs(lean) / MAX_LEAN);

    this.touched.forEach((bone, i) => {
      this.clean[i].p.copy(bone.position);
      this.clean[i].q.copy(bone.quaternion);
    });

    this.group.updateMatrixWorld(true);

    // Remember where the animation put the feet and knees; feet stay there.
    if (this.animated) this.model.getWorldQuaternion(_qp);
    for (const l of this.legs) {
      if (this.animated) {
        this.model.localToWorld(l.ankle.copy(l.ankle0));
        this.model.localToWorld(l.knee.copy(l.knee0));
        l.footQ.copy(_qp).multiply(l.footQ0);
        continue;
      }
      l.foot.getWorldPosition(l.ankle);
      l.foot.getWorldQuaternion(l.footQ);
      l.shin.getWorldPosition(l.knee);
    }

    // Braking: the back foot (nearer the tail, -Z) steps back toward the tail to stomp on it.
    if (brake > 0.001) {
      const z = (l) => this.group.worldToLocal(_v.copy(l.ankle)).z;
      const back = (z(this.legs[0]) - z(this.legs[1])) * st.stance < 0 ? this.legs[0] : this.legs[1];
      const front = back === this.legs[0] ? this.legs[1] : this.legs[0];
      // Slide along the board itself (it may be tilted nose-up), from the front foot toward the back one.
      const step = _v.subVectors(back.ankle, front.ankle).normalize().multiplyScalar(BRAKE_STEP * brake);
      back.ankle.add(step);
      back.knee.add(step);
    }

    // Pushing along: the back foot comes off, reaches forward beside the board, sweeps back through the snow and swings round.
    if (st.push > 0.01) {
      const z = (l) => this.group.worldToLocal(_v.copy(l.ankle)).z, back = (z(this.legs[0]) - z(this.legs[1])) * st.stance < 0 ? this.legs[0] : this.legs[1];
      const u = st.pushPhase, down = u < 0.5, t = down ? u * 2 : (u - 0.5) * 2, ease = t * t * (3 - 2 * t);
      const along = down ? 0.34 - 0.86 * t : -0.52 + 0.86 * ease, up = down ? -0.085 : -0.085 + 0.24 * Math.sin(Math.PI * t) ** 0.8, toe = down ? 0.75 * t * t : 0.75 * (1 - ease);
      const w = st.push * st.push * (3 - 2 * st.push);
      this.group.getWorldQuaternion(_qg);
      back.ankle.add(_v.set(-0.25, up, along * st.stance).multiplyScalar(w).applyQuaternion(_qg));
      back.knee.add(_v.set(-0.12, 0.05, 0.5 * along * st.stance).multiplyScalar(w).applyQuaternion(_qg));
      back.footQ.premultiply(this.toWorld(new THREE.Vector3(0, 1, 0), 0.9 * st.stance * w, new THREE.Quaternion())); // toes turn the way she goes
      back.footQ.premultiply(this.toWorld(new THREE.Vector3(1, 0, 0), toe * st.stance * w, new THREE.Quaternion()));
    }

    const give = this.give, up = _v.set(0, 1, 0).applyQuaternion(this.group.getWorldQuaternion(_qg)).clone();
    give.update(dt, st.velocity, up, { air: grounded ? 0 : air, rough: grounded ? THREE.MathUtils.smoothstep(st.speed, 9, 26) * (0.35 + 0.65 * (st.snow?.ice ?? 0)) * (1 - (st.snow?.powder ?? 0)) : 0 });
    const knees = give.out?.knees ?? 0, arms = give.out?.arms ?? 0;

    // Whole body tips over the board's long axis: toward the turn's inside, and back onto the heels when braking.
    // A positive angle about +Z tips the head toward -X (her toes).
    const heel = THREE.MathUtils.clamp(-st.lean * st.stance * 2, 0, 1); // only sit back when the heel edge is the one digging in
    const tip = -lean - brake * heel * BRAKE_LEAN;
    const zAxis = _w.set(0, 0, 1);
    const qTip = this.toWorld(zAxis, tip, new THREE.Quaternion());
    const pivot = this.group.localToWorld(new THREE.Vector3(0, -BOARD.halfExtents.y, 0));
    const hipPos = this.hips.getWorldPosition(new THREE.Vector3());
    hipPos.sub(pivot).applyQuaternion(qTip).add(pivot);
    hipPos.add(_v.set(0, -TUCK_DROP * squat + knees, 0).applyQuaternion(this.group.getWorldQuaternion(_qg)));
    this.hips.position.copy(this.hips.parent.worldToLocal(hipPos));
    this.hips.updateMatrixWorld(true);
    rotateWorld(this.hips, qTip);

    // Upper body: fold forward when crouching, straighten a little when braking.
    const fold = own * (0.32 * crouch + 0.18 * air + 0.1 * brake);
    rotateWorld(this.spine, this.toWorld(zAxis, fold * 0.6, _q.clone()));
    rotateWorld(this.chest, this.toWorld(zAxis, fold * 0.4, _q.clone()));

    // Shoulders and head lead into the turn: the board yaws negative about up when steering right.
    const yUp = new THREE.Vector3(0, 1, 0);
    // In a skid the hips and board swing round underneath her while she keeps facing where she is going.
    const lead = 1 - brake;
    rotateWorld(this.chest, this.toWorld(yUp, -STEER_TWIST * steer * lead + SKID_COUNTER * slide - own * SWITCH_CHEST * switched, _q.clone()));
    rotateWorld(this.head, this.toWorld(yUp, -HEAD_TWIST * steer * lead + SKID_LOOK * slide - own * SWITCH_HEAD * switched, _q.clone()));

    rotateWorld(this.spine, give.turn(0.45, _q.clone(), up)); rotateWorld(this.chest, give.turn(0.75, _q.clone(), up)); rotateWorld(this.head, give.turn(-0.7, _q.clone(), up)); // her head stays where it was
    if (Math.abs(arms) > 1e-4) { const x = new THREE.Vector3(1, 0, 0); rotateWorld(this.arms.L, this.toWorld(x, -arms, _q.clone())); rotateWorld(this.arms.R, this.toWorld(x, arms, _q.clone())); }
    if (own) this.swingArms(crouch, brake, air);

    // Legs: two-bone IK back to the planted feet, knees bending the way the animation had them.
    for (const l of this.legs) this.solveLeg(l);
  }

  swingArms(crouch, brake, air) {
    // Arms: pulled in when tucking, raised for balance in the air.
    const xAxis = new THREE.Vector3(1, 0, 0);
    const lower = 0.45 * crouch - 0.35 * air;
    rotateWorld(this.arms.L, this.toWorld(xAxis, lower, _q.clone()));
    rotateWorld(this.arms.R, this.toWorld(xAxis, -lower, _q.clone()));
    // Braking: arms reach forward (toward her front, -X) to counter sitting back.
    const yAxis = new THREE.Vector3(0, 1, 0);
    const reach = 0.55 * brake;
    rotateWorld(this.arms.L, this.toWorld(yAxis, -reach, _q.clone()));
    rotateWorld(this.arms.R, this.toWorld(yAxis, reach, _q.clone()));
  }

  solveLeg(l) {
    const H = l.thigh.getWorldPosition(new THREE.Vector3());
    const A = l.ankle;
    const toA = A.clone().sub(H);
    let d = toA.length();
    const u = toA.divideScalar(d);
    d = Math.min(d, l.l1 + l.l2 - 1e-4);
    const a = (l.l1 * l.l1 - l.l2 * l.l2 + d * d) / (2 * d);
    const h = Math.sqrt(Math.max(l.l1 * l.l1 - a * a, 0));
    const pole = l.knee.clone().sub(H);
    pole.addScaledVector(u, -pole.dot(u));
    if (pole.lengthSq() < 1e-8) pole.set(0, 0, 1);
    pole.normalize();
    const K = H.clone().addScaledVector(u, a).addScaledVector(pole, h);

    const aim = (bone, child, target) => {
      const from = bone.getWorldPosition(new THREE.Vector3());
      const d0 = child.getWorldPosition(new THREE.Vector3()).sub(from).normalize();
      const d1 = target.clone().sub(from).normalize();
      rotateWorld(bone, new THREE.Quaternion().setFromUnitVectors(d0, d1));
    };
    aim(l.thigh, l.shin, K);
    aim(l.shin, l.foot, A);

    // Foot keeps its planted orientation.
    l.foot.parent.getWorldQuaternion(_qp);
    l.foot.quaternion.copy(_qp.invert().multiply(l.footQ));
    l.foot.updateMatrixWorld(true);
  }
}
