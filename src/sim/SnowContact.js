import * as THREE from 'three';
import { RAPIER } from '../physics/PhysicsWorld.js';
import { blend } from './SnowMap.js';
import { Bridge } from './Bridge.js';
import { BOARD, BUMPS, SNOW, DOWNHILL } from '../config.js';

const _n = new THREE.Vector3();
const _side = new THREE.Vector3();
const _vp = new THREE.Vector3();
const _f = new THREE.Vector3();
const STICKY = 0.27;            // 1/s, how the old snow on the long flats holds a board without wax
const STIFF = 0.22;             // m/s^2 a stiff board is faster by
const RATTLE = 0.38;            // 1/s, what the ridges of a washboard take off her
const NOSE = 1.1;               // m/s^2 straight down, that a weight on the nose pulls her on with
const WAX = 0.6;               // m/s^2, waxed: more than what the base's own friction takes
const RUSH = 0.14;            // 1/s, about what snow and air take off her speed, given back during a flying start
const _origin = new THREE.Vector3();
const WORLD_UP = new THREE.Vector3(0, 1, 0);
/** How much better an edge holds at this speed. */
export const holdAt = (v) => 1 + SNOW.hold[2] * THREE.MathUtils.smoothstep(v, SNOW.hold[0], SNOW.hold[1]);

/**
 * How the board interacts with snow. The key quantity is the slip angle between
 * where she is travelling and where the board points:
 *
 *   - a small angle bends her path toward the nose and costs almost no speed (a carve);
 *   - a big angle saturates the grip, ploughs snow and scrubs speed (a skid);
 *   - fully sideways barely turns her at all, it just stops her (a hockey stop).
 *
 * RiderControl chooses the angle; this turns it into forces. The kind of snow under her (state.snow)
 * scales them: powder is slow and soft, ice barely holds an edge.
 */
export class SnowContact {
  constructor(rider) {
    this.rider = rider;
    this.ray = new RAPIER.Ray({ x: 0, y: 0, z: 0 }, { x: 0, y: -1, z: 0 });
  }

  /** The kind of snow under her, and what her board makes of it: teeth hold on ice, and so does a stiff board, a little; a bendy one pops, and folds. */
  feel(x, d) {
    const r = this.rider, s = r.state, { snow, bumps } = r.physics, k = s.snow; snow.sample(x, d, k);
    if ((bumps?.terrain?.bridge?.deck(x, d) ?? null) !== null) blend(0, Bridge.ice, k);
    const teeth = r.teeth && k.grip < 0.98 ? k.ice : 0, flex = (r.flex ?? 1) - 1;
    if (teeth) { k.bite += 0.38 * teeth; k.grip += 0.46 * teeth; k.wash -= 0.6 * teeth; k.skid += 0.35 * teeth; }
    const wide = (r.stance ?? 1) - 1, heavy = (r.weight ?? 1) - 1; // feet close together tip her over sooner, far apart later; a weight on the nose sinks it in powder, on the tail it keeps it up
    if (wide) k.lean *= 1 - 0.1 * wide;
    if (heavy) { const p = k.powder; if (p) { const f = heavy < 0 ? 1 + 0.6 * p : 1 - 0.65 * p; k.drag *= k.drag > 0 ? f : 1; k.suck *= f; } k.pop *= 1 + 0.07 * heavy; k.grip *= 1 - 0.04 * heavy; }
    if (r.shape === 1) { const p = 1 - 0.5 * k.powder; k.drag *= k.drag > 0 ? p : 1; k.suck *= p; k.pop *= 1.08; k.grip *= 1 - 0.1 * k.ice; k.lean *= 1.06; } // its ends turned up: over the snow, not through it, and less edge on ice
    if (flex) { k.grip *= 1 + flex * (0.05 + 0.1 * k.ice); k.pop *= 1 - 0.13 * flex; }
    const h = r.hired; if (h) { for (const n in h.feel) k[n] *= h.feel[n]; if (h.ice) k.grip *= 1 + (h.ice - 1) * k.ice; if (h.powder && k.powder) { const f = 1 + (h.powder - 1) * k.powder; k.suck *= f; if (k.drag > 0) k.drag *= f; } } // from the hire shop: shop/goods.js
    r.gear?.feel(k);
  }

  /** Ray-cast from the middle of the board along its own -up to find the snow. */
  probe() {
    const r = this.rider;
    const s = r.state;
    _origin.copy(s.position);
    this.ray.origin = { x: _origin.x, y: _origin.y, z: _origin.z };
    this.ray.dir = { x: -s.up.x, y: -s.up.y, z: -s.up.z };

    const { slope, snow, bumps } = r.physics;
    const hit = r.physics.world.castRayAndGetNormal(
      this.ray, BOARD.halfExtents.y + SNOW.contactRay, true, undefined, undefined, undefined, r.body,
    );

    s.grounded = false;
    s.groundDistance = Infinity;
    s.normalForce = 0;
    this.onLumps = false;
    let solid = hit && hit.normal.y > 0.2;
    if (solid) {
      s.groundDistance = hit.timeOfImpact - BOARD.halfExtents.y;
      s.groundNormal.copy(hit.normal);
    }
    if (bumps?.active) {
      // The snow stands higher than the flat slope under it. Close to it counts as on it; well clear is a jump.
      const x = s.position.x, d = slope.distanceAlong(s.position);
      if (snow) this.feel(x, d);
      const above = bumps.above(s.position, s.snow) - BOARD.halfExtents.y;
      if (solid && hit.collider.handle === slope.collider.handle) { solid = false; s.groundDistance = Infinity; }
      if (above < SNOW.contactRay && above < s.groundDistance) {
        solid = this.onLumps = true;
        s.groundDistance = above;
        bumps.normal(x, d, s.snow, s.groundNormal);
      }
    } else if (solid && snow) this.feel(s.position.x, slope.distanceAlong(s.position));
    if (solid) {
      s.grounded = true;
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
    if (s.speed > SNOW.top) _f.addScaledVector(s.velocity, -3 * (1 - SNOW.top / s.speed) * s.mass);
    if (s.speed > 0.01) r.applyForce(_f, null, 0x66aaff);
    if (r.rush > 0) { // fresh off a flying start: a push that about cancels the drag, fading over the last second
      r.rush -= dt;
      if (s.grounded && !r.input.brake && s.speed > 3) r.applyForce(_f.copy(s.velocity).multiplyScalar(s.mass * RUSH * Math.max(0, Math.min(1, r.rush))), null, 0xffaa33);
    }

    // In the air, whichever end is pointing down the line becomes the leading end, so a 180 lands switch.
    if ((!s.grounded || r.input.press) && s.speed > 1) {
      const along = s.forward.dot(s.velocity) / s.speed;
      if (Math.abs(along) > 0.1) s.stance = Math.sign(along);
      s.lead.copy(s.forward).multiplyScalar(s.stance);
    }

    s.slip = s.slipAngle = s.scrub = s.pathRate = 0;
    if (!s.grounded) return;
    _n.copy(s.groundNormal);
    if (this.onLumps) this.carry(s);

    // Velocity in the snow plane, and the direction to her left of it.
    _vp.copy(s.velocity).addScaledVector(_n, -s.velocity.dot(_n));
    const v = _vp.length();
    if (v < 0.02) return;
    _vp.divideScalar(v);
    _side.crossVectors(_n, _vp);

    const angle = Math.atan2(s.lead.dot(_side), s.lead.dot(_vp));
    const sin = Math.sin(angle), cos = Math.cos(angle);
    s.slipAngle = angle;
    s.slip = v > 0.5 ? Math.abs(sin) : 0;

    // Turning: the edge pushes across the board; the part across her path bends it toward the nose.
    const load = s.normalForce / s.mass; // m/s^2
    const edgePush = Math.min(SNOW.bite * s.snow.bite * v * Math.abs(sin), SNOW.gripMu * holdAt(v) * s.snow.grip * load) * (r.input.press ? 0.1 : 1); // only one end of it touches
    const turn = edgePush * Math.sign(sin) * cos;

    // Skidding: the part along her path is snow being ploughed. It never reverses the motion.
    const plough = SNOW.skidMu * s.snow.skid * load * Math.abs(sin) ** SNOW.skidCurve * (r.input.press ? 0.12 : 1);
    const scrub = Math.min(plough, (0.3 * v) / dt);
    s.scrub = scrub;

    // Applied at the centre of mass: the rider's balance already accounts for them (see RiderControl).
    r.applyForce(_f.copy(_side).multiplyScalar(turn * s.mass), null, 0x44dd66);
    if (scrub > 0.01) r.applyForce(_f.copy(_vp).multiplyScalar(-scrub * s.mass), null, 0xffaa22);

    // Wading through powder, or gliding on ice (which gives back some of the base friction).
    const wade = s.snow.drag * Math.min(1, v / 2) + s.snow.suck * v * (r.input.tuck ? 0.8 : 1);
    if (Math.abs(wade) > 0.005) r.applyForce(_f.copy(_vp).multiplyScalar(-wade * s.mass), null, 0xbb88ff);

    // Waxed: the snow hardly holds her. Nothing to notice at once, but it adds up.
    if (r.wax && !r.calm && !r.input.brake && v > 1) r.applyForce(_f.copy(_vp).multiplyScalar(WAX * Math.abs(cos) * (1 - THREE.MathUtils.smoothstep(v, 42, 54)) * s.mass), null, 0x88ffee);

    // Old, wet snow on the flats, and nothing on the board against it.
    const sticky = r.calm ? 0 : r.physics.bumps?.terrain?.sticky?.(r.physics.slope.distanceAlong(s.position)) ?? 0; r.stuck = r.wax || r.gear?.hot ? 0 : sticky;
    if (r.stuck > 0 && v > 1) r.applyForce(_f.copy(_vp).multiplyScalar(-STICKY * v * r.stuck * s.mass), null, 0xbb88ff);
    // Ridges across the run. A wide stance soaks them up, a narrow one makes them worse.
    r.shaken = r.calm ? 0 : (r.physics.bumps?.terrain?.rough?.(r.physics.slope.distanceAlong(s.position)) ?? 0) * [1.35, 1, 0][r.stance ?? 1] * (r.gear?.smooth ?? 1);
    if (r.shaken > 0 && v > 5) r.applyForce(_f.copy(_vp).multiplyScalar(-RATTLE * (v - 5) * r.shaken * s.mass), null, 0xbb88ff);
    if (r.weight === 0 && !r.calm && !r.input.brake && v > 4) r.applyForce(_f.copy(_vp).multiplyScalar(NOSE * Math.max(0, -_vp.y) * (1 - s.snow.powder) * (1 - THREE.MathUtils.smoothstep(v, 42, 54)) * s.mass), null, 0x88ffee); // it wants to go down
    if (r.hired?.push && !r.calm && !r.input.brake && v > 1) r.applyForce(_f.copy(_vp).multiplyScalar(r.hired.push * Math.abs(cos) * (1 - THREE.MathUtils.smoothstep(v, 42, 54)) * s.mass), null, 0x88ffee);
    if (r.flex === 2 && !r.calm && !r.input.brake && v > 4) r.applyForce(_f.copy(_vp).multiplyScalar(STIFF * Math.abs(cos) * (1 - THREE.MathUtils.smoothstep(v, 42, 54)) * s.mass), null, 0x88ffee);

    // The hill's helping hand. Not for beginners on the first slope, nor while she is trying to stop.
    if (!r.calm && !r.input.brake) {
      const help = -r.physics.gravity.y * (r.input.tuck ? DOWNHILL.tuck : DOWNHILL.extra) * Math.max(0, -_vp.y - DOWNHILL.level) * Math.abs(cos) * (1 - THREE.MathUtils.smoothstep(v, ...(r.input.tuck ? DOWNHILL.tuckFade : DOWNHILL.fade))) * (1 - 0.85 * r.stuck);
      if (help > 0.01) r.applyForce(_f.copy(_vp).multiplyScalar(help * s.mass), null, 0xffdd55);
    }

    const pull = r.physics.gravity.y * _side.y; // gravity drags her path back toward the fall line
    s.pathRate = (turn + pull) / Math.max(v, 1);
  }

  /** Her legs: a spring that holds her up on the lumps. It only ever pushes, so a crest can throw her clear. */
  carry(s) {
    const g = -this.rider.physics.gravity.y * s.groundNormal.y, w = BUMPS.spring;
    const rest = g / (w * w); // squash that carries her weight, so standing still she sits right on the snow
    const squash = rest - s.groundDistance;
    if (squash <= 0) return;
    const { bumps, slope } = this.rider.physics;
    const brace = bumps.brace(s.position.x, slope.distanceAlong(s.position), s.velocity);
    const down = s.velocity.dot(s.groundNormal);
    // The deeper a landing folds her legs the harder they brake it, without springing back.
    const damping = BUMPS.damping + (down < 0 ? 45 * Math.max(0, squash - rest - 0.03) : 0);
    const push = Math.min(Math.max(0, w * w * squash + brace - 2 * damping * w * down), 25 * g);
    if (push === 0) return;
    this.rider.applyForce(_f.copy(s.groundNormal).multiplyScalar(push * s.mass), null, 0xffffff);
    // Whatever weight the legs carry gets the glide friction the slope's collider would have given.
    if (s.speed > 0.05) this.rider.applyForce(_f.copy(s.velocity).multiplyScalar(-BOARD.friction * push * s.mass / s.speed), null, 0x888888);
  }
}
