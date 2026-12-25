import { holdAt } from './SnowContact.js';
import * as THREE from 'three';
import { CONTROL as C, SNOW } from '../config.js';

const { clamp, degToRad, lerp, smoothstep } = THREE.MathUtils;
const _n = new THREE.Vector3();
const _target = new THREE.Vector3();
const _err = new THREE.Vector3();
const _wPerp = new THREE.Vector3();
const _ref = new THREE.Vector3();
const _side = new THREE.Vector3();
const _fall = new THREE.Vector3();
const _t = new THREE.Vector3();
const _alpha = new THREE.Vector3();

const STEEP = 0.8; // (m/s^2)^2: on flatter ground than this there is no fall line to turn toward, only lumps
const MAX_EDGE = degToRad(C.maxEdgeDeg);

/**
 * The rider's muscles. Steering works the way it does on a snowboard:
 *
 *   1. steer rolls her onto an edge. The lean is a spring, so it has weight and
 *      always passes through flat on the way to the other edge;
 *   2. the lean decides how far the board is pointed into the turn, ahead of where
 *      she is travelling (the slip angle). SnowContact turns that into the turn itself;
 *   3. leaning quickly, turning hard at speed, or braking pushes the tail further out,
 *      which is a skid. Easing off lets the board fall back in line on its own.
 *
 * It all comes out as torques (not pose overrides), so anything else pushing on
 * the body - an attachment, a crash - still has its full physical effect.
 */
export class RiderControl {
  constructor(rider) {
    this.rider = rider;
    this.lastGroundNormal = new THREE.Vector3(0, 1, 0);
    this.reset();
  }

  reset() {
    this.edge = 0;
    this.edgeVel = 0;
    this.skid = 0;
    this.skidSide = -1;
    this.braking = false;
    this.ollieTimer = this.rise = 0;
    this.lastGroundNormal.set(0, 1, 0).applyQuaternion(this.rider.body.rotation());
    const s = this.rider.state;
    if (s) s.edge = s.lean = s.skid = 0;
  }

  apply(dt) {
    const r = this.rider;
    const s = r.state;
    const inp = r.input;
    this.ollieTimer = Math.max(0, this.ollieTimer - dt);

    this.updateLean(dt, inp, s);
    _alpha.set(0, 0, 0);
    if (s.grounded) this.ride(s, inp);
    else this.fly(s, inp);
    r.applyTorque(r.torqueFor(_alpha, _t));

    // --- ollie
    if (inp.jump && s.grounded && this.ollieTimer === 0) {
      const j = C.ollieImpulse * s.snow.pop * (r.kick ?? 1);
      r.applyImpulse({ x: s.groundNormal.x * j, y: s.groundNormal.y * j, z: s.groundNormal.z * j });
      this.ollieTimer = C.ollieCooldown;
      this.rise = C.ollieHold;
    } else if ((this.rise = inp.hold ? Math.max(0, this.rise - dt) : 0) > 0) {
      const j = C.ollieLift * s.mass * dt * s.snow.pop * (r.kick ?? 1);
      r.applyImpulse(_t.copy(this.lastGroundNormal).multiplyScalar(j));
    }
  }

  /** Critically damped spring from edge to edge, plus the brake skid fading in and out. */
  updateLean(dt, inp, s) {
    const k = C.leanSpeed * s.snow.lean;
    const steer = this.rider.gear?.steer(inp.steer) ?? inp.steer;
    this.edgeVel += (k * k * (steer - this.edge) - 2 * k * this.edgeVel) * dt;
    this.edge += this.edgeVel * dt;

    const braking = inp.brake && s.grounded;
    if (Math.abs(inp.steer) > 0.2) this.skidSide = Math.sign(inp.steer);
    // Braking with no steer: throw the board out on the edge she is already on, else heel side.
    else if (braking && !this.braking) this.skidSide = Math.abs(this.edge) > 0.15 ? Math.sign(this.edge) : -s.stance;
    this.braking = braking;
    this.skid += ((braking ? 1 : 0) - this.skid) * (1 - Math.exp(-C.skidSpeed * dt));
    s.edge = this.edge;
    s.skid = this.skid;
  }

  /** On the snow: lean, and point the board at the slip angle that makes the turn. */
  ride(s, inp) {
    const n = _n.copy(s.groundNormal);
    this.lastGroundNormal.copy(n);
    const g = -this.rider.physics.gravity.y;

    // Direction of travel. Nearly stopped, that means nothing, so fall back to the fall line.
    _fall.set(0, -g, 0).addScaledVector(n, g * n.y);
    _ref.copy(s.velocity).addScaledVector(n, -s.velocity.dot(n));
    const v = _ref.length();
    const slow = 1 - smoothstep(v, 0.5, 3);
    if (slow > 0) _ref.addScaledVector(_fall.lengthSq() > STEEP ? _fall : s.lead, slow);
    _ref.normalize();
    _side.crossVectors(n, _ref); // her left

    // --- how much turn does this lean ask for?
    const lean = inp.press ? 0 : Math.abs(this.edge); // up on one end of the board there is no edge to turn on
    const dir = -Math.sign(this.edge); // + = left
    let rate = Math.max(v / C.turnRadius, C.slowTurnRate);
    rate = Math.min(rate, C.maxTurnAccel * holdAt(v) / Math.max(v, 1));
    if (this.edge * s.stance < 0) rate *= C.heelSide;
    rate *= s.snow.turn;
    const loose = inp.tuck ? C.tuckTurn : 1; // in a tuck there is a little less of it, and half the slide
    rate *= loose * (1 + 0.16 * this.rider.carve.dig); // the deeper the edge, the tighter
    // A held turn settles into a traverse instead of climbing back up the hill.
    let room = 1;
    if (_fall.lengthSq() > STEEP) {
      const across = Math.atan2(_fall.dot(_side), _fall.dot(_ref)) * -dir; // rad already turned this way
      room = 1 - smoothstep(across, degToRad(C.traverseDeg - 30), degToRad(C.traverseDeg));
    }
    const resist = Math.max(0, -_fall.dot(_side) * dir) / Math.max(v, 1); // gravity pulling the other way
    const ask = lean * (rate * room + resist);

    // --- slip angle that gives that turn (inverse of SnowContact), plus the skids
    let slip = 0.5 * Math.asin(Math.min(0.9, (2 * ask) / (SNOW.bite * s.snow.bite)));
    slip += (inp.tuck ? 0.5 : 1) * (1 - 0.4 * this.rider.carve.dig) * degToRad(C.washDeg) * s.snow.wash * lean * lean * room * smoothstep(v, ...C.washSpeed);
    let slipTarget = dir * slip;
    if (!inp.press) slipTarget -= loose * degToRad(C.kickDeg) * this.edgeVel * smoothstep(v, 1, 5);
    const steering = Math.min(1, Math.abs(inp.steer)) * room;
    const skidAngle = degToRad(lerp(C.stopDeg, C.slideDeg, steering));
    slipTarget = lerp(slipTarget, -this.skidSide * skidAngle, this.skid);

    // --- swing the board there, on top of the turn it is already following
    const slipNow = Math.atan2(s.lead.dot(_side), s.lead.dot(_ref));
    const swing = clamp((slipTarget - slipNow) * C.swingGain, -C.maxSwing, C.maxSwing);
    const yawRate = s.angularVelocity.dot(n);
    const targetYaw = inp.press && Math.abs(inp.steer) > 0.1 ? -inp.steer * C.butterRate : swing + s.pathRate * (1 - slow);
    _alpha.addScaledVector(n, C.yawResponse * (targetYaw - yawRate));

    // --- body: tip onto the edge, more the harder she is turning
    const load = clamp((ask * v) / 8, 0, 1);
    const carveLean = inp.press ? 0 : this.edge * (0.3 + 0.7 * load);
    const skidLean = this.skidSide * (0.45 + 0.4 * smoothstep(v, 1, 9));
    s.lean = lerp(carveLean, skidLean, this.skid);
    // Leaning right tips her up-vector toward the board's right-hand side (-X).
    _side.crossVectors(n, s.lead).normalize();
    const tilt = s.lean * MAX_EDGE;
    _target.copy(n).multiplyScalar(Math.cos(tilt)).addScaledVector(_side, -Math.sin(tilt));
    this.balance(s, _target, n, 1);
  }

  /** In the air: level out gently, steer spins. Let go and she lines up with the nearest end to land on. */
  fly(s, inp) {
    s.lean *= 0.97;
    const spin = s.angularVelocity.dot(s.up);
    const rate = C.spinRate * [1.18, 1, 0.92][this.rider.stance ?? 1] * (this.rider.gear?.spin ?? 1); let target = -inp.steer * rate;
    if (Math.abs(inp.steer) < 0.1) {
      _ref.copy(s.velocity).addScaledVector(s.up, -s.velocity.dot(s.up));
      if (_ref.lengthSq() > 1) {
        _side.crossVectors(s.up, _ref);
        // Where the spin will carry her, folded to the nearest of nose-first and tail-first.
        const off = Math.atan2(s.forward.dot(_side), s.forward.dot(_ref));
        const goal = Math.round((off + spin * 0.12) / Math.PI) * Math.PI;
        target = clamp((goal - off) * C.spinSettle, -rate, rate);
      }
    }
    _alpha.addScaledVector(s.up, C.spinResponse * (target - spin));
    const { bumps } = this.rider.physics;
    if (bumps?.terrain) this.lastGroundNormal.lerp(bumps.landing(s.position, s.velocity, _n), 0.02).normalize(); // turn to meet the landing
    this.balance(s, this.lastGroundNormal, s.up, C.airBalanceScale);
  }

  /** PD toward an up direction; spin about `yawAxis` is left to the steering. */
  balance(s, up, yawAxis, scale) {
    _err.crossVectors(s.up, up); // axis * sin(angle)
    _wPerp.copy(s.angularVelocity).addScaledVector(yawAxis, -s.angularVelocity.dot(yawAxis));
    _alpha.addScaledVector(_err, C.balanceStiffness * scale)
      .addScaledVector(_wPerp, -C.balanceDamping * Math.sqrt(scale));
  }
}
