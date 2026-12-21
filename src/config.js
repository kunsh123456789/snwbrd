// Central tuning values. Units are SI: metres, kilograms, seconds, radians.

export const PHYSICS = {
  timestep: 1 / 120,          // fixed simulation step
  maxSubSteps: 8,             // cap catch-up steps after a frame hitch
  gravity: { x: 0, y: -9.81, z: 0 },
};

export const SLOPE = {
  angleDeg: 18,               // pitch of the slope; downhill is world +Z
  width: 80,
  length: 800,
  thickness: 1,
  friction: 0.04,             // base (isotropic) snow friction on the slope collider
};

export const BOARD = {
  halfExtents: { x: 0.13, y: 0.015, z: 0.78 }, // local +Z is the board's nose
  mass: 4,
  friction: 0.04,
  restitution: 0,
};

export const RIDER = {
  radius: 0.24,
  halfHeight: 0.5,            // half of the cylindrical part of the pill
  mass: 70,
  friction: 0.6,              // the pill grips when it falls over
};

// Snow / board interaction, applied as forces each step in SnowContact.
export const SNOW = {
  contactRay: 0.3,            // how far below the base still counts as on the snow (covers edging)
  edgeGrip: 40,               // 1/s: how fast sideways slip is killed while carving
  edgeGripMu: 1.6,            // max sideways grip force as a fraction of the normal force
  skidMu: 0.25,              // speed-scrubbing friction (fraction of normal force) at a fully sideways skid
  brakeMu: 0.35,              // extra friction (fraction of normal force) when braking
  airDensity: 1.2,
  dragArea: 0.45,             // Cd*A when standing (m^2)
  tuckDragArea: 0.22,         // Cd*A when tucked
};

// Rider "muscles": torques that keep the pill balanced and steer the board.
export const CONTROL = {
  balanceStiffness: 160,      // 1/s^2, how hard the rider stays aligned with the ground
  balanceDamping: 22,         // 1/s
  airBalanceScale: 0.35,      // weaker self-righting in the air
  maxYawRate: 2.2,            // rad/s spin rate at full steer in the air
  // Carving (arcade): steer sets the edge, the edge sets the turn, grip decides carve vs skid.
  edgeRate: 4,                // 1/s, edge input ramps 0 -> full in 0.25 s on a keyboard
  carveRadius: 9,             // m, turn radius at full edge once above the pivot speed (~30 km/h)
  maxEdgeDeg: 30,             // deg, most the board tips onto its edge (arcade: reads well, never lies flat)
  pivotRate: 0.9,             // rad/s, turn rate at full edge when slow (below ~30 km/h), so slow riding still turns
  maxTurnAccel: 22,           // m/s^2, the most turn you can ask for; beyond the edge's grip the tail skids
  heelSide: 0.88,             // heel-side turns are a bit wider and hold a bit less
  yawResponse: 40,            // 1/s, how quickly the yaw rate follows input
  yawIntegral: 200,           // 1/s^2, removes steady lag from snow friction
  yawIntegralMax: 0.3,        // rad, anti-windup clamp
  ollieImpulse: 300,          // N*s along the ground normal
  ollieCooldown: 0.4,         // s
};

export const START = {
  position: { x: 0, y: 0, z: 6 }, // distance along the slope surface (x across, z down)
  heightAboveSurface: 0.05,
};
