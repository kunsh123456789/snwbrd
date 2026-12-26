import * as THREE from 'three';

const { clamp, smoothstep } = THREE.MathUtils, _f = new THREE.Vector3();
const ENDS = [42, 54];                                                // m/s between which everything that pushes gives up

/**
 * What the second lot of parts (lab/partsMore.js) does on the hill. One entry for each, and in it only what it needs:
 *   fit(g, n)            its share in how she rides at all: g.mercy, g.smooth, g.spin. `n`: how many of them are on the board
 *   feel(k, n, c)        the snow under it: the multipliers of SnowContact. c: { powder, ice, fast (0..1) }
 *   reset()              what it keeps count of, as it is when she is set down somewhere
 *   step(g, me, c)       every step; `me` is that count. c: { dt, r, s, air, held, hit, brake, tuck, v }
 *   leap(g, me, c)       she has just left the ground
 *   land(g, me, c)       she has just come down, after c.flew seconds
 *   dial(me, c)          for those E sets off: [how full, whether it is going, whether it is ready]
 */
const push = (g, c, a) => g.push(c.s.lead, a * (1 - smoothstep(c.v, ...ENDS)));
const kick = (c, up, on) => { c.r.applyImpulse(_f.set(0, up * c.s.mass, 0)); if (on) c.r.applyImpulse(_f.copy(c.s.lead).multiplyScalar(on * (1 - smoothstep(c.v, ...ENDS)) * c.s.mass)); };
const fill = (x, dt, secs) => Math.min(1, x + dt / secs);

export const DOES = {
  keel: { fit(g) { g.mercy *= 1.3; g.smooth *= 0.7; }, feel(k) { k.pop *= 0.93; k.grip *= 1.05; k.wash *= 0.88; } },
  sandbag: {
    reset: () => ({ sand: 1, light: 0 }),
    step(g, me, { dt, r, s, air, hit, v }) { if (hit && me.sand === 1) { me.sand = 0; me.light = 4; kick({ r, s, v }, 3.6, 0); g.on('sand'); } if (me.light > 0) { me.light -= dt; if (air) g.lift += 0.3; } else if (!air) me.sand = fill(me.sand, dt, 7); },
    dial: (me) => [me.light > 0 ? me.light / 4 : me.sand, me.light > 0, me.sand === 1],
  },
  spikes: { feel(k, n, { ice }) { k.bite += 0.3 * n * ice; k.grip += 0.38 * n * ice; k.wash -= 0.4 * n * ice; k.drag += 0.28 * n * (1 - ice); k.turn *= 1 - 0.02 * n; } },
  rudder: { feel(k) { k.turn *= 1.5; k.lean *= 1.18; k.bite += 0.22; k.grip += 0.12; k.wash *= 0.9; } },
  chains: { feel(k) { k.grip += 0.4; k.bite += 0.2; k.wash *= 0.55; k.drag += 0.55; } },
  anchor: {
    reset: () => ({ down: false }),
    step(g, me, { r, s, air, held, v }) { const down = held && !air && v > 1.5; if (down) { if (!me.down) g.on('anchor'); r.applyForce(_f.copy(s.velocity).multiplyScalar(-15 * s.mass / Math.max(v, 1)), null, 0xff6644); } me.down = down; },
    dial: (me) => [1, me.down, true],
  },
  exhaust: { step(g, me, c) { me.on = c.tuck && !c.air && !c.brake && c.v > 1; if (me.on) push(g, c, 1.5); } },
  glide: { feel(k) { k.wash *= 1.22; k.grip *= 0.92; }, step(g, me, c) { if (!c.air && !c.brake && c.v > 2) push(g, c, 0.95 * (1 - 0.7 * c.s.snow.powder)); } },
  nitro: {
    reset: () => ({ full: 1, burn: 0 }),
    step(g, me, c) { if (c.hit && me.full === 1) { me.full = 0; me.burn = 0.6; g.on('nitro'); } if (me.burn > 0) { me.burn -= c.dt; push(g, c, 14); } },
    land(g, me, { flew }) { if (flew > 0.6 && me.full < 1) { me.full = 1; g.on('filled'); } },
    dial: (me) => [me.burn > 0 ? me.burn / 0.6 : me.full, me.burn > 0, me.full === 1],
  },
  cone: { step(g, me, c) { if (c.v > 9 && !c.brake) push(g, c, 0.0016 * c.v * c.v); } },
  blower: { step(g, me, c) { const on = c.held && !c.brake; if (on) { if (!me.on) g.on('blow'); push(g, c, 3.4 * Math.max(0, 1 - c.v / 26)); } me.on = on; }, dial: (me) => [1, !!me.on, true] },
  kite: { step(g, me, { r, s, air, v }) { if (air) g.lift += Math.min(0.32, 0.0011 * v * v); if (v > 1) r.applyForce(_f.copy(s.velocity).multiplyScalar(-0.018 * v), null, 0x66aaff); } },
  plane: { step(g, me, { s, air, v }) { if (air && s.velocity.y < 0) { g.lift += 0.08; g.push(s.lead, Math.min(5, -s.velocity.y * 0.7) * (1 - smoothstep(v, ...ENDS))); } } },
  rotor: {
    reset: () => ({ tank: 1, on: false }),
    step(g, me, { dt, r, s, air, held }) { me.on = air && held && me.tank > 0; if (me.on) { if (!me.told) { me.told = true; g.on('rotor'); } me.tank = Math.max(0, me.tank - dt / 2.2); g.lift += 0.95; if (s.velocity.y < -1) r.applyImpulse(_f.set(0, (-1 - s.velocity.y) * Math.min(1, 5 * dt) * s.mass, 0)); } else { me.told = false; if (!air) me.tank = fill(me.tank, dt, 4); } },
    dial: (me) => [me.tank, me.on, me.tank > 0.1],
  },
  feather: { fit(g) { g.spin *= 1.24; }, feel(k) { k.wash *= 1.05; } },
  cloud: {
    reset: () => ({ full: 1, at: 9 }),
    step(g, me, c) { me.at += c.dt; if (!c.air) me.full = 1; else if (c.hit && me.full && g.airborne > 0.15) { me.full = 0; me.at = 0; kick(c, Math.max(0, -c.s.velocity.y) + 5.2, 0.8); g.on('cloud'); } },
    dial: (me, { air }) => [me.full, me.at < 0.3, !!me.full && air],
  },
  pogo: { feel(k) { k.grip *= 0.97; }, land(g, me, c) { if (c.flew > 0.45 && !c.rail && !c.brake) { kick(c, Math.min(4.6, 2.6 * c.flew + 0.6), 0); g.on('boing', clamp(c.flew / 2, 0.3, 1)); } } },
  mattress: { fit(g) { g.mercy *= 1.6; g.smooth *= 0.4; }, feel(k) { k.pop *= 0.86; k.drag += 0.18; } },
  shocks: { fit(g, n) { g.mercy *= 1.12 ** n; g.smooth *= 0.5 ** n; }, feel(k, n) { k.pop *= 1 - 0.02 * n; k.wash *= 0.95 ** n; } },
  jelly: { feel(k) { k.pop *= 1.32; k.grip *= 0.96; } },
  frog: { feel(k) { k.grip *= 0.97; }, leap(g, me, c) { if (c.s.velocity.y - c.s.lead.y * c.v > 1.6) { kick(c, 0, 3.6); g.on('hop'); } } },
  horn: { reset: () => ({ at: 9 }), step(g, me, c) { me.at += c.dt; if (c.hit && me.at > 0.6) { me.at = 0; g.on('honk'); } }, dial: (me) => [1, me.at < 0.5, me.at > 0.6] },
  disco: {}, flag: {}, lights: {}, bubbles: {}, anvil: {}, confetti: {},
  duck: { land(g, me, { flew }) { g.on('quack', clamp(flew / 1.5, 0.3, 1)); } },
  snail: { fit(g) { g.mercy *= 1.9; g.spin *= 0.86; g.smooth *= 0.6; }, feel(k) { k.wash *= 0.65; k.drag += 0.3; k.grip *= 1.05; } },
  toaster: { reset: () => ({ wait: 5, up: 9 }), step(g, me, c) { me.up += c.dt; if (!c.air && c.v > 3) me.wait -= c.dt; if (me.wait <= 0 && !c.air) { me.wait = 5 + 3 * g.luck(); me.up = 0; kick(c, 5.4, 0.6); g.on('toast'); } } },
  cannon: {
    reset: () => ({ shots: 2, rest: 0, at: 9 }),
    step(g, me, c) { me.at += c.dt; me.rest -= c.dt; if (c.hit && me.shots >= 1 && me.rest <= 0) { me.shots--; me.rest = 0.4; me.at = 0; kick(c, c.air ? 2.4 : 0, 6); g.on('cannon'); } else if (!c.air) me.shots = Math.min(2, me.shots + c.dt / 4); },
    dial: (me) => [me.shots / 2, me.at < 0.3, me.shots >= 1 && me.rest <= 0],
  },
  ufo: { feel(k) { k.grip *= 0.9; k.wash *= 1.08; }, step(g, me, { air }) { if (air) g.lift += 0.36; } },
  bees: { step(g, me, c) { const on = !c.air && !c.brake && c.v > 0.5 && c.v < 14; if (on) { if (!me.on && c.v < 9) g.on('bees'); push(g, c, 5.5 * (1 - c.v / 14)); } me.on = on; } },
};
/** The parts of that lot which are on a board: { id: { n, does, me } }. */
export const mount = (parts) => { const out = {}; for (const p of parts) if (DOES[p.id]) (out[p.id] ??= { n: 0, does: DOES[p.id], me: {} }).n++; return out; };
/** What share more her tricks are worth, for the parts that are only there to be looked at. */
export const showing = (parts) => 1 + parts.reduce((a, p) => a + (p.def.show ?? 0), 0);
