import * as THREE from 'three';
import { CONTROL } from '../config.js';

const _target = new THREE.Vector3();
const _err = new THREE.Vector3();
const _wPerp = new THREE.Vector3();
const _vp = new THREE.Vector3();
const _acc = new THREE.Vector3();
const _t = new THREE.Vector3();
const _alpha = new THREE.Vector3();
const MAX_LEAN = THREE.MathUtils.degToRad(CONTROL.maxEdgeDeg);

/**
 * The rider's muscles. A real rider balances and twists the board; here that
 * is two PD controllers producing torques on the rigid body, plus the ollie.
 * Because they are torques (not pose overrides), anything else pushing on the
 * body - an attachment, a crash - still has its full physical effect.
 */
export class RiderControl {
  constructor(rider) {
    this.rider = rider;
    this.lastGroundNormal = new THREE.Vector3(0, 1, 0);
    this.ollieTimer = 0;
    this.yawErrorSum = 0;
    this.edge = 0;
    this.lastTargetYaw = 0;
  }

  reset() {
    this.yawErrorSum = 0;
    this.edge = 0;
    this.lastGroundNormal.set(0, 1, 0).applyQuaternion(this.rider.body.rotation());
    this.ollieTimer = 0;
  }

  apply(dt) {
    const r = this.rider;
    const s = r.state;
    const inp = r.input;
    const g = -r.physics.gravity.y;
    this.ollieTimer = Math.max(0, this.ollieTimer - dt);

    // --- balance: align body up with the ground normal, leaning into turns
    if (s.grounded) {
      this.lastGroundNormal.copy(s.groundNormal);
      const n = s.groundNormal;
      _vp.copy(s.velocity).addScaledVector(n, -s.velocity.dot(n));
      const yawRate = s.angularVelocity.dot(n);
      // Centripetal acceleration of the turn; leaning along it keeps the
      // resultant of gravity and turning force through the board.
      _acc.crossVectors(n, _vp).multiplyScalar(yawRate);
      _target.copy(n).multiplyScalar(g * n.y).add(_acc);
      const lean = _target.angleTo(n);
      if (lean > MAX_LEAN) _target.copy(n).lerp(_target.normalize(), MAX_LEAN / lean);
      _target.normalize();
    } else {
      _target.copy(this.lastGroundNormal);
    }

    // On the snow the board pivots about the ground normal; in the air about its own up.
    const yawAxis = s.grounded ? s.groundNormal : s.up;

    const scale = s.grounded ? 1 : CONTROL.airBalanceScale;
    _err.crossVectors(s.up, _target); // axis * sin(angle)
    // Damp tipping only; spin about the yaw axis is the turn itself.
    _wPerp.copy(s.angularVelocity).addScaledVector(yawAxis, -s.angularVelocity.dot(yawAxis));
    // Desired angular acceleration (rad/s^2); converted to torque at the end.
    _alpha.copy(_err).multiplyScalar(CONTROL.balanceStiffness * scale)
      .addScaledVector(_wPerp, -CONTROL.balanceDamping * Math.sqrt(scale));

    // --- steering: the input sets the edge, the edge sets the turn
    // Edge ramps toward the (possibly analog) steer input, so a keyboard tap gives a partial edge.
    // Rolling off an edge (release or reverse) is 3x quicker than rolling on, so direction changes are snappy.
    const releasing = Math.abs(inp.steer) < Math.abs(this.edge) || inp.steer * this.edge < 0;
    const de = inp.steer - this.edge, step = CONTROL.edgeRate * (releasing ? 3 : 1) * dt;
    this.edge += Math.abs(de) <= step ? de : Math.sign(de) * step;
    s.edge = this.edge;
    let targetYaw;
    if (s.grounded) {
      // Carve: yaw rate = v / R at full edge, at least a pivot rate when slow. The ask is capped,
      // but above the edge's grip (SnowContact) the board out-turns its path and the tail skids.
      const e = Math.abs(this.edge), side = this.edge >= 0 ? 1 : CONTROL.heelSide;
      const v = Math.max(s.speed, 0.1);
      let yaw = e * Math.max(v / CONTROL.carveRadius, CONTROL.pivotRate) * side;
      yaw = Math.min(yaw, Math.max(CONTROL.maxTurnAccel * side / v, CONTROL.pivotRate * e));
      targetYaw = -Math.sign(this.edge) * yaw; // steer > 0 turns right
    } else {
      targetYaw = -inp.steer * CONTROL.maxYawRate;
    }
    // Reversing the turn: drop the old turn's integral so the board doesn't keep going the old way.
    if (targetYaw * this.lastTargetYaw < 0) this.yawErrorSum = 0;
    this.lastTargetYaw = targetYaw;
    const yawRate = s.angularVelocity.dot(yawAxis);
    const yawAuthority = s.grounded ? 1 : 0.3;
    const yawErr = targetYaw - yawRate;
    if (s.grounded) {
      const m = CONTROL.yawIntegralMax;
      this.yawErrorSum = THREE.MathUtils.clamp(this.yawErrorSum + yawErr * dt, -m, m);
    } else {
      this.yawErrorSum *= Math.exp(-5 * dt);
    }
    const yawAccel = CONTROL.yawResponse * yawErr + CONTROL.yawIntegral * this.yawErrorSum;
    _alpha.addScaledVector(yawAxis, yawAccel * yawAuthority);

    r.applyTorque(r.torqueFor(_alpha, _t));

    // --- ollie
    if (inp.jump && s.grounded && this.ollieTimer === 0) {
      const j = CONTROL.ollieImpulse;
      r.applyImpulse({ x: s.groundNormal.x * j, y: s.groundNormal.y * j, z: s.groundNormal.z * j });
      this.ollieTimer = CONTROL.ollieCooldown;
    }
  }
}
