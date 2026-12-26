import * as THREE from 'three';
import { RAPIER } from '../physics/PhysicsWorld.js';
import { BOARD, RIDER, PUSH } from '../config.js';
import { blend } from './SnowMap.js';
import { SnowContact } from './SnowContact.js';
import { RiderControl } from './RiderControl.js';
import { Carve } from './Carve.js';
import { Grind } from './Grind.js';

const _v = new THREE.Vector3();
const _p = new THREE.Vector3();
const _q = new THREE.Quaternion();

/**
 * The snowboard and the pill-shaped rider, simulated as ONE dynamic rigid body
 * with two colliders. Everything that moves it does so through forces and
 * torques, in this order each physics step:
 *
 *   0. Grind         - while she slides along a rail, that has the say instead of 1 and 2
 *   1. SnowContact   - turning and skidding forces, air drag
 *   2. RiderControl  - lean, tail swing and balance torques, ollie impulse
 *   3. attachments   - whatever each mounted Attachment applies
 *
 * Attachments add their own colliders to the same body, so their mass shifts
 * the centre of mass and inertia automatically (Rapier recomputes both).
 *
 * Body-local frame: +Z is the board's nose, +Y is up out of the base, +X is
 * the board's right edge. The body origin sits at the middle of the board.
 */
export class Rider {
  constructor(physics) {
    this.physics = physics;
    const world = physics.world;

    this.body = world.createRigidBody(
      RAPIER.RigidBodyDesc.dynamic().setCcdEnabled(true).setCanSleep(false),
    );

    const b = BOARD.halfExtents;
    this.boardCollider = world.createCollider(
      RAPIER.ColliderDesc.cuboid(b.x, b.y, b.z)
        .setMass(BOARD.mass)
        .setFriction(BOARD.friction)
        .setRestitution(BOARD.restitution),
      this.body,
    );

    this.pillCenterY = b.y + RIDER.radius + RIDER.halfHeight;
    this.pillCollider = world.createCollider(
      RAPIER.ColliderDesc.capsule(RIDER.halfHeight, RIDER.radius)
        .setTranslation(0, this.pillCenterY, 0)
        .setMass(RIDER.mass)
        .setFriction(RIDER.friction),
      this.body,
    );

    this.snow = new SnowContact(this);
    this.control = new RiderControl(this);
    this.grind = new Grind(this); this.tube = null; this.moves = null; // the giant pipe, where there is one (Tube.js)
    this.carve = new Carve(this);
    this.attachments = [];
    this.calm = 0;

    /** Filled by the game from the keyboard (or by an AI / replay). */
    this.input = { steer: 0, tuck: false, brake: false, jump: false, hold: false, press: 0, keys: new Set() }; // hold: jump is still down. press: 1 = up on one end of the board
    this.float = 0;            // share of gravity taken off her in the air, for tricks nobody could do otherwise

    /** Derived each step, read by every force provider. World space. */
    this.state = {
      position: new THREE.Vector3(),
      rotation: new THREE.Quaternion(),
      velocity: new THREE.Vector3(),
      angularVelocity: new THREE.Vector3(),
      forward: new THREE.Vector3(),
      right: new THREE.Vector3(),
      up: new THREE.Vector3(),
      centerOfMass: new THREE.Vector3(),
      mass: 0,
      speed: 0,
      grounded: false,
      groundNormal: new THREE.Vector3(0, 1, 0),
      groundDistance: Infinity,
      snow: blend(0, 0),       // the snow under her: weights (powder, ice), its name and multipliers. Packed until the map says otherwise
      normalForce: 0,
      stance: 1,               // 1 = nose first (facing right), -1 = switch, tail first (facing left)
      lead: new THREE.Vector3(), // the end of the board that goes first: forward * stance
      edge: 0,                 // steering lean, -1 left .. +1 right (right is the toe edge, or the heel edge in switch)
      lean: 0,                 // how far she is tipped over, same signs, including brake skids
      skid: 0,                 // 0..1, how much of a brake skid is in
      slipAngle: 0,            // rad from travel direction to the leading end, + = to the left
      slip: 0,                 // |sin(slipAngle)|: 0 tracking cleanly, 1 fully sideways
      scrub: 0,                // m/s^2 of speed the skid is taking off
      push: 0,                 // 1 while she pushes along with a foot, fading in and out
      pushPhase: 0,            // 0..1 through one push; the foot is on the snow for the first half
      pathRate: 0,             // rad/s her direction of travel is turning, + = left
    };

    /** Forces applied during the last step, for the debug overlay. */
    this.debugForces = [];

    // Interpolation buffers for smooth rendering between fixed steps.
    this.prevPosition = new THREE.Vector3();
    this.prevRotation = new THREE.Quaternion();
    this.currPosition = new THREE.Vector3();
    this.currRotation = new THREE.Quaternion();

    physics.preStep.add(this);
    physics.postStep.add(this);
  }

  // ---------------------------------------------------------------- lifecycle

  /** Place the rider on a slope, nose pointing downhill, at rest. */
  resetOnSlope(slope, x, s, height) {
    height += this.physics.bumps?.terrain ? this.physics.bumps.height(x, s, this.state.snow) : 0;
    const pos = slope.surfacePoint(x, s).addScaledVector(slope.normal, BOARD.halfExtents.y + height);
    this.teleport(pos, slope.rotation);
  }

  /** Set down at a world position, nose along `heading` (radians, 0 is +z) on ground that faces `normal`, already moving. */
  /** `rush`: seconds she then glides for, hardly slowed by snow or air. */
  setOff(position, heading, normal, speed, rush = 0) {
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), heading));
    this.teleport(position, q);
    this.body.setLinvel(new THREE.Vector3(0, 0, speed).applyQuaternion(q), true);
    this.updateState();
    this.rush = rush;
  }

  teleport(position, rotation) {
    this.rush = 0;
    this.body.setTranslation(position, true);
    this.body.setRotation(rotation, true);
    this.body.setLinvel({ x: 0, y: 0, z: 0 }, true);
    this.body.setAngvel({ x: 0, y: 0, z: 0 }, true);
    this.body.resetForces(true);
    this.body.resetTorques(true);
    this.currPosition.copy(position);
    this.currRotation.copy(rotation);
    this.prevPosition.copy(position);
    this.prevRotation.copy(rotation);
    this.state.stance = 1;
    this.control.reset();
    this.grind.reset(); this.tube?.reset(); this.gear?.reset(); this.moves?.reset();
    this.carve.reset();
  }

  // ---------------------------------------------------------------- attachments

  mount(attachment) {
    attachment.mount(this);
    this.attachments.push(attachment);
    return attachment;
  }

  unmount(attachment) {
    const i = this.attachments.indexOf(attachment);
    if (i < 0) return;
    this.attachments.splice(i, 1);
    attachment.unmount();
  }

  // ---------------------------------------------------------------- force API
  // All provider code goes through these so the debug overlay sees everything.

  /** Apply a world-space force (N) at a world-space point (defaults to centre of mass). */
  applyForce(force, point = null, color = 0xff8800) {
    const dt = this.physics.dt;
    const imp = { x: force.x * dt, y: force.y * dt, z: force.z * dt };
    if (point) this.body.applyImpulseAtPoint(imp, point, true);
    else this.body.applyImpulse(imp, true);
    this.debugForces.push({
      origin: (point ? _p.copy(point) : _p.copy(this.state.centerOfMass)).clone(),
      force: _v.copy(force).clone(),
      color,
    });
  }

  /** Apply a force given in the body-local frame at a body-local point. */
  applyLocalForce(localForce, localPoint = null, color) {
    const f = _v.copy(localForce).applyQuaternion(this.state.rotation).clone();
    const p = localPoint ? this.localToWorld(localPoint, new THREE.Vector3()) : null;
    this.applyForce(f, p, color);
  }

  /** Apply a world-space torque (N*m). */
  applyTorque(torque) {
    const dt = this.physics.dt;
    this.body.applyTorqueImpulse({ x: torque.x * dt, y: torque.y * dt, z: torque.z * dt }, true);
  }

  /** Apply an instantaneous world-space impulse (N*s). */
  applyImpulse(impulse, point = null) {
    if (point) this.body.applyImpulseAtPoint(impulse, point, true);
    else this.body.applyImpulse(impulse, true);
  }

  localToWorld(local, out = new THREE.Vector3()) {
    return out.copy(local).applyQuaternion(this.state.rotation).add(this.state.position);
  }

  /** Velocity of a world-space point that is rigidly attached to the body. */
  pointVelocity(worldPoint, out = new THREE.Vector3()) {
    const s = this.state;
    _p.copy(worldPoint).sub(s.centerOfMass);
    return out.crossVectors(s.angularVelocity, _p).add(s.velocity);
  }

  /**
   * Torque (N*m) needed for a world-space angular acceleration (rad/s^2):
   * tau = I_world * alpha, using the full inertia tensor of the body including
   * attachments. Lets controllers ask for an acceleration instead of guessing
   * torques, so they keep working when attachments change the mass layout.
   */
  torqueFor(alpha, out = new THREE.Vector3()) {
    const I = this.body.principalInertia();
    _q.copy(this.body.principalInertiaLocalFrame()).premultiply(this.state.rotation); // principal -> world
    out.copy(alpha).applyQuaternion(_q.invert()); // world -> principal
    out.set(out.x * I.x, out.y * I.y, out.z * I.z);
    return out.applyQuaternion(_q.invert()); // back to world
  }

  // ---------------------------------------------------------------- stepping

  preStep(dt) {
    this.debugForces.length = 0;
    this.updateState();
    if (this.tube?.step(dt)) { this.grind.reset(); this.input.jump = false; return; } // round the inside of a pipe
    if (this.grind.step(dt)) { for (const a of this.attachments) a.update(dt, this); this.input.jump = false; return; } // on a rail
    if (this.moves?.step(dt)) { this.grind.touched = false; for (const a of this.attachments) a.update(dt, this); this.input.jump = false; return; } // on a wall, or on one hand (moves/Moves.js)
    this.pushAlong(dt);
    this.holdBack();
    if (this.float && !this.state.grounded) this.applyImpulse(_v.set(0, -this.physics.gravity.y * this.float * this.state.mass * dt, 0));
    this.snow.apply(dt);
    this.carve.update(dt);
    this.control.apply(dt);
    for (const a of this.attachments) a.update(dt, this);
    this.input.jump = false; // edge-triggered
  }

  /** For beginners: above `calm` m/s something holds her back, less of it in a tuck. 0 = off. */
  holdBack() {
    const s = this.state, over = s.speed - this.calm - (this.input.tuck ? 4 : 0);
    if (this.calm && s.grounded && over > 0) this.applyForce(_v.copy(s.velocity).multiplyScalar((-Math.min(5, 0.7 * over) * s.mass) / s.speed).clone());
  }

  /** On the flat W pushes with the back foot; on a slope, or once she is quick, it is a tuck. */
  pushAlong(dt) {
    const s = this.state, on = this.input.tuck && s.grounded && s.groundNormal.y > PUSH.flat && !this.input.brake && s.speed < PUSH.top;
    if (on) this.input.tuck = false;
    if (s.push < 0.02 && on) s.pushPhase = 0;
    s.push += ((on ? 1 : 0) - s.push) * (1 - Math.exp(-9 * dt));
    if (s.push < 0.02) return;
    s.pushPhase = (s.pushPhase + dt / PUSH.period) % 1;
    const kick = s.pushPhase < 0.5 ? Math.sin(s.pushPhase * 2 * Math.PI) : 0;
    if (on && kick > 0) this.applyForce(_v.copy(s.lead).multiplyScalar(PUSH.accel * kick * s.mass * Math.min(1, (PUSH.top - s.speed) / 1.5)).clone(), null, 0x44ffcc);
  }

  postStep() {
    this.prevPosition.copy(this.currPosition);
    this.prevRotation.copy(this.currRotation);
    this.currPosition.copy(this.body.translation());
    this.currRotation.copy(this.body.rotation());
  }

  updateState() {
    const s = this.state;
    const b = this.body;
    s.position.copy(b.translation());
    s.rotation.copy(b.rotation());
    s.velocity.copy(b.linvel());
    s.angularVelocity.copy(b.angvel());
    s.centerOfMass.copy(b.worldCom());
    s.mass = b.mass();
    s.speed = s.velocity.length();
    s.forward.set(0, 0, 1).applyQuaternion(s.rotation);
    s.lead.copy(s.forward).multiplyScalar(s.stance);
    s.right.set(1, 0, 0).applyQuaternion(s.rotation);
    s.up.set(0, 1, 0).applyQuaternion(s.rotation);
    this.snow.probe();
  }

  /** Interpolated pose for rendering; alpha in [0,1] between the last two steps. */
  getRenderPose(alpha, outPos, outRot) {
    outPos.lerpVectors(this.prevPosition, this.currPosition, alpha);
    outRot.slerpQuaternions(this.prevRotation, this.currRotation, alpha);
  }
}

