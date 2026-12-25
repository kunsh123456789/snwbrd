import * as THREE from 'three';
import { solve, strike } from '../wardrobe/poses.js';
import { STANCES } from '../lab/stances.js';

const HIGH = 0.57, HALF = 0.46, REACH = 1.5;             // m: how high a log is with its snow sat flat, how far from its middle she sits, and how near she has to be
const DOWN = 1.5, UP = 2.1, AWAY = 0.85;                 // how fast she sits down and gets up, 1/s, and how far in front of the log she then stands, m
const HOLD = { ...STANCES.warming, hips: [0, HIGH + 0.11, 0], solved: null, aim: { ...STANCES.warming.aim, 'thigh.L': [0.13, -0.42, 0.9], 'thigh.R': [-0.13, -0.42, 0.9], 'shin.L': [-0.04, -0.98, 0.14], 'shin.R': [0.05, -1, -0.02], 'foot.L': [0.12, -0.35, 1], 'foot.R': [-0.12, -0.35, 1] } };
const { smoothstep, lerp } = THREE.MathUtils, near = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
const _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _r = new THREE.Quaternion(), _e = new THREE.Euler();

/** The places on the logs round a fire: two on each. `logs`: { x, z, y, along: [x, z] }, `fire`: { x, z }. */
export const placesOn = (logs, fire) => logs.flatMap((l) => [-1, 1].map((s) => { const x = l.x + l.along[0] * HALF * s, z = l.z + l.along[1] * HALF * s; return { x, z, y: l.y, heading: Math.atan2(fire.x - x, fire.z - z), side: s, along: l.along }; }));

/** Sitting on a log by the village fire, both hands out to it, her board stuck in the snow beside her. She stays for as long as he leaves her there. */
export class Fireside {
  /** `ground(x, z)`: how high the snow is. */
  constructor(walker, places, ground) { Object.assign(this, { walker, places, ground, at: null, k: 0, up: false, t: 0 }); walker.perch = this; }
  get on() { return !!this.at; }
  /** The place she would take from where she stands, if there is one near. */
  offer(p) { let best = null, least = REACH; for (const s of this.places) { const d = Math.hypot((s.by ?? s).x - p.x, (s.by ?? s).z - p.z); if (d < least) { least = d; best = s; } } return best; }

  sit(place) {
    const w = this.walker; if (this.at || w.busy || w.air || w.seated) return; const p = w.position;
    this.at = place; this.k = 0; this.t = 0; this.up = false; this.from = { x: p.x, z: p.z, heading: w.heading }; w.velocity.set(0, 0, 0); w.still = 0;
    if (w.pack) { w.group.parent.add(w.pack); const s = -place.side, x = place.x - place.along[0] * 0.95 * s, z = place.z - place.along[1] * 0.95 * s; this.stuck = { p: new THREE.Vector3(x - Math.sin(place.heading) * 0.12, 0, z - Math.cos(place.heading) * 0.12), q: new THREE.Quaternion().setFromEuler(_e.set(0, place.heading + 0.15, 0)).multiply(_q.setFromEuler(_e.set(-0.08, 0, Math.PI / 2 - 0.05))) }; this.stuck.p.y = this.ground(this.stuck.p.x, this.stuck.p.z) + 0.6; }
  }
  /** Up again, on the side of the fire. */
  rise() { if (!this.at || this.up) return; this.up = true; const { x, z, heading, by } = this.at; this.from = by ? { ...by, heading } : { x: x + Math.sin(heading) * AWAY, z: z + Math.cos(heading) * AWAY, heading }; }
  /** Wherever she is off to, she is not sitting here any more. */
  stop() { if (!this.at) return; this.at = this.stuck = null; this.k = 0; this.up = false; if (this.walker.pack) this.walker.carry(); }

  update(dt) {
    if (!this.at) return; const w = this.walker, { at, from } = this; this.t += dt; this.k = Math.max(0, Math.min(1, this.k + (this.up ? -UP : DOWN) * dt));
    if (this.up && this.k === 0) { w.position.set(from.x, this.ground(from.x, from.z), from.z); w.heading = from.heading; this.stop(); return; }
    const k = smoothstep(this.k, 0, 0.75); // over there and turned about, and then down
    w.position.set(lerp(from.x, at.x, k), 0, lerp(from.z, at.z, k)); w.position.y = lerp(this.ground(from.x, from.z), at.y, k); w.heading = from.heading + near(from.heading, at.heading) * k; w.velocity.set(0, 0, 0);
  }

  // on top of her clips, each frame, and off again before the next (Walker.update)
  undo() { if (!this.was) return; for (const [b, k] of this.was) { b.quaternion.copy(k.q); if (k.p) b.position.copy(k.p); } this.was = null; }
  pose() {
    if (!this.at) return; const w = this.walker, want = HOLD.solved ??= solve(w.group, HOLD), grip = smoothstep(this.k, 0.2, 1);
    this.was = new Map([...want.keys()].map((b) => [b, { q: b.quaternion.clone() }])); this.was.get(want.hips.bone).p = want.hips.bone.position.clone(); strike(want, grip);
    for (const b of want.keys()) { if (b.name === 'chest') b.rotateX(0.012 * Math.sin(this.t * 1.7)); if (b.name.startsWith('forearm')) b.rotateX(0.05 * grip * Math.sin(this.t * 1.3 + (b.name.endsWith('L') ? 0 : 1.4))); }
    w.group.updateWorldMatrix(true, true); if (!w.pack || !this.stuck) return;
    const { p, q } = w.onBack, down = smoothstep(this.k, 0.05, 0.7); w.chest.getWorldQuaternion(_r).multiply(q); _p.copy(p).applyMatrix4(w.chest.matrixWorld);
    w.pack.position.lerpVectors(_p, this.stuck.p, down); w.pack.position.y += 0.35 * Math.sin(Math.PI * down); w.pack.quaternion.slerpQuaternions(_r, this.stuck.q, down);
  }
}
