import * as THREE from 'three';
import { RAPIER } from '../physics/PhysicsWorld.js';
import { BOARD, SNOW, CONTROL } from '../config.js';

const _n = new THREE.Vector3();
const _lat = new THREE.Vector3();
const _vp = new THREE.Vector3();
const _f = new THREE.Vector3();
const _origin = new THREE.Vector3();
const WORLD_UP = new THREE.Vector3(0, 1, 0);

/**
 * How the board interacts with snow. Rapier's collider friction is isotropic,
 * but a snowboard slides easily along its length and grips across it, so the
 * sideways grip is added here as a force. Turning therefore happens the
 * physical way: the board yaws and its edge redirects the momentum.
 */
export class SnowContact {
  constructor(rider) {
    this.rider = rider;
    this.ray = new RAPIER.Ray({ x: 0, y: 0, z: 0 }, { x: 0, y: -1, z: 0 });
  }

  /** Ray-cast from the middle of the board along its own -up to find the snow. */
  probe() {
    const r = this.rider;
    const s = r.state;
    _origin.copy(s.position);
    this.ray.origin = { x: _origin.x, y: _origin.y, z: _origin.z };
    this.ray.dir = { x: -s.up.x, y: -s.up.y, z: -s.up.z };

    const maxToi = BOARD.halfExtents.y + SNOW.contactRay;
    const hit = r.physics.world.castRayAndGetNormal(
      this.ray, maxToi, true, undefined, undefined, undefined, r.body,
    );

    s.grounded = false;
    s.groundDistance = Infinity;
    s.normalForce = 0;
    if (hit && hit.normal.y > 0.2) {
      s.grounded = true;
      s.groundDistance = hit.timeOfImpact - BOARD.halfExtents.y;
      s.groundNormal.copy(hit.normal);
      // Quasi-static estimate of the normal load; good enough for friction caps.
      const g = -r.physics.gravity.y;
      s.normalForce = s.mass * g * Math.max(0, s.groundNormal.dot(WORLD_UP));
    }
  }

  apply(dt) {
    const r = this.rider;
    const s = r.state;

    // Aerodynamic drag, always on.
    const cda = r.input.tuck ? SNOW.tuckDragArea : SNOW.dragArea;
    _f.copy(s.velocity).multiplyScalar(-0.5 * SNOW.airDensity * cda * s.speed);
    if (s.speed > 0.01) r.applyForce(_f, null, 0x66aaff);

    s.slip = 0;
    if (!s.grounded) return;
    _n.copy(s.groundNormal);

    // Velocity in the snow plane.
    _vp.copy(s.velocity).addScaledVector(_n, -s.velocity.dot(_n));

    // Edge grip: remove sideways slip, capped by what the edge can hold.
    _lat.copy(s.right).addScaledVector(_n, -s.right.dot(_n));
    if (_lat.lengthSq() > 1e-6) {
      _lat.normalize();
      const vLat = _vp.dot(_lat);
      let impulse = -vLat * s.mass * (1 - Math.exp(-SNOW.edgeGrip * dt));
      const side = (s.edge ?? 0) < 0 ? CONTROL.heelSide : 1;
      const maxImpulse = SNOW.edgeGripMu * side * s.normalForce * dt;
      s.slip = s.speed > 0.5 ? Math.abs(vLat) / s.speed : 0; // 0 = clean carve, 1 = fully sideways
      impulse = THREE.MathUtils.clamp(impulse, -maxImpulse, maxImpulse);
      _f.copy(_lat).multiplyScalar(impulse / dt);
      r.applyForce(_f, s.position, 0x44dd66);
    }

    // Skidding: a board sliding sideways scrapes snow and scrubs speed (a clean carve doesn't).
    const vpLen0 = _vp.length();
    if (s.slip > 0.15 && vpLen0 > 0.05) {
      const mag = Math.min(SNOW.skidMu * s.slip * s.normalForce, (vpLen0 * s.mass) / dt);
      _f.copy(_vp).multiplyScalar(-mag / vpLen0);
      r.applyForce(_f, s.position, 0xffaa22);
    }

    // Braking: extra snow friction against the direction of travel.
    const vpLen = _vp.length();
    if (r.input.brake && vpLen > 0.05) {
      const maxF = (vpLen * s.mass) / dt; // never reverse the motion
      const mag = Math.min(SNOW.brakeMu * s.normalForce, maxF);
      _f.copy(_vp).multiplyScalar(-mag / vpLen);
      r.applyForce(_f, s.position, 0xff4444);
    }
  }
}
