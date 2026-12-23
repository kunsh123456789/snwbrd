// Central tuning values. Units are SI: metres, kilograms, seconds, radians.

export const PHYSICS = {
  timestep: 1 / 120,          // fixed simulation step
  maxSubSteps: 8,             // cap catch-up steps after a frame hitch
  gravity: { x: 0, y: -9.81, z: 0 },
};

export const SLOPE = {
  angleDeg: 18,               // pitch of the slope; downhill is world +Z
  width: 110,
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
// Everything hangs off the slip angle: how far the board points away from where she is travelling.
export const SNOW = {
  contactRay: 0.3,            // how far below the base still counts as on the snow (covers edging)
  bite: 5,                    // 1/s, how strongly a slipping board bends her path (lower = driftier)
  gripMu: 1.35,               // most turning force the edge can hold, as a fraction of the normal force
  skidMu: 1.0,                // speed scrubbed by a fully sideways board (fraction of normal force)
  skidCurve: 1.9,             // >1 keeps small slip angles nearly free, so carves hold speed
  airDensity: 1.2,
  dragArea: 0.45,             // Cd*A when standing (m^2)
  tuckDragArea: 0.12,         // Cd*A when tucked
  top: 55,                    // m/s (198 km/h): as fast as anything goes. What is over it is taken off again
  hold: [28, 50, 0.6],        // m/s between which an edge comes to hold better, and how much: or there would be no steering at that speed
};

// Arcade help down the hill: the slope pulls her a little harder than it would, until she is quick.
export const DOWNHILL = {
  extra: 0.35,                // share of the hill's own pull that is added on top
  fade: [12, 24],             // m/s, where it starts to go and is gone: quick to get going, but no faster into the bends
  tuck: 1.5,                  // the same in a tuck, which is how to be really fast
  tuckFade: [44, 62],
  level: 0.05,                // how much her path has to fall before it counts: nothing on the flat
};

// How each kind of snow changes the numbers above and below. Everything is a multiplier except `drag` and `suck`.
export const SNOW_TYPES = {
  //         bite: how sharply she turns   grip: most turning force   skid: how hard a sideways board scrubs
  //         drag: m/s^2 always on   suck: 1/s, drag that grows with speed   lean: edge-to-edge quickness
  //         wash: how readily the tail slides out   pop: ollie strength   turn: how fast a lean asks her to turn
  packed: { bite: 1, grip: 1, skid: 1, drag: 0, suck: 0, lean: 1, wash: 1, pop: 1, turn: 1 },
  powder: { bite: 0.72, grip: 0.85, skid: 1.25, drag: 0.2, suck: 0.05, lean: 0.78, wash: 0.5, pop: 0.88, turn: 0.82 },
  ice: { bite: 0.5, grip: 0.42, skid: 0.5, drag: -0.25, suck: 0, lean: 1.05, wash: 1.7, pop: 1, turn: 1 },
};

// Riding over the lumps (B switches it off in game). Her legs are a spring between the snow and her weight.
export const BUMPS = {
  on: true,
  lift: 0.1,                  // m above the base that the snow carries her on average
  spring: 15,                 // 1/s, stiffness of the legs: higher follows the snow more tightly and throws her more
  damping: 0.75,              // 1 stops a bounce at once, 0 never
};

// On the flat, holding W pushes along with the back foot.
export const PUSH = {
  top: 12,                    // m/s she can push herself up to
  period: 0.7,                // s from one push to the next
  accel: 15,                  // m/s^2 at the strongest moment of a push
  flat: 0.985,                // how level it must be: cosine of the steepest ground she pushes on
};

// Rider "muscles": lean onto an edge, push the tail around, stay balanced.
export const CONTROL = {
  balanceStiffness: 420,      // 1/s^2, how hard the body is held at its lean
  balanceDamping: 38,         // 1/s
  airBalanceScale: 0.25,      // weaker self-righting in the air
  spinRate: 5.6,              // rad/s spin rate at full steer in the air; holding it through an ollie is about a 180
  spinResponse: 16,           // 1/s, how quickly a spin starts and stops
  spinSettle: 9,              // 1/s, with steer released, how hard she lines up nose- or tail-first to land

  // Leaning
  leanSpeed: 11,              // 1/s, spring that rolls her from edge to edge (~0.35 s to full lean)
  maxEdgeDeg: 30,             // deg the board tips onto its edge at full lean (the body leans further)
  heelSide: 0.92,             // heel-side turns are a bit wider

  // Turning
  turnRadius: 9,              // m, turn radius at full lean at medium speed
  slowTurnRate: 0.9,          // rad/s, turn rate at full lean when slow
  maxTurnAccel: 10.5,         // m/s^2, so turns open up as she goes faster
  tuckTurn: 0.75,             // tucked turns are this much of a free one
  traverseDeg: 78,            // deg from the fall line where a held turn settles into a traverse

  // Skidding
  kickDeg: 1.8,               // deg of extra tail slide per 1/s of lean speed: the kick that starts a turn
  washDeg: 14,                // deg of extra tail slide in a full-lean turn at high speed
  washSpeed: [9, 19],         // m/s, where that slide starts and is fully in
  slideDeg: 42,               // deg the board swings out with brake + steer (powerslide)
  stopDeg: 80,                // deg the board swings out with brake alone (hockey stop)
  skidSpeed: 12,              // 1/s, how quickly the brake skid comes in and out
  swingGain: 11,              // 1/s, how hard the board is pulled to its slip angle
  maxSwing: 6,                // rad/s, fastest the board can be swung around
  yawResponse: 40,            // 1/s, how quickly the yaw rate follows the swing

  ollieImpulse: 300,          // N*s along the ground normal
  ollieCooldown: 0.4,         // s
  ollieHold: 0.26,            // s that keeping the jump held down goes on lifting her, so a long press is a high jump
  ollieLift: 11,              // m/s^2 it lifts her with
  butterRate: 5.2,            // rad/s she spins on one end of the board
};

// Which rider to show: 'sheet' (built from the character sheet) or 'puffer' (the earlier one). M swaps in game.
export const RIDER_MODEL = 'sheet';

// Lily's face: 'pixel' (big-eyed pixel art) or 'painted' (the earlier smooth one).
export const FACE_STYLE = 'pixel';

export const START = {
  position: { x: 0, y: 0, z: 6 }, // distance along the slope surface (x across, z down)
  heightAboveSurface: 0.05,
};

// Leaping onto the board at a run. Pure arcade: she lands at `boost` times her running speed (9 m/s in a sprint)
// and keeps it for `glide` seconds before snow and air start to slow her.
export const LEAP = { boost: 2, glide: 3.5 };
