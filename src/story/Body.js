import * as THREE from 'three';
import { Kit, rnd } from '../lab/Kit.js';
import { Hands, GRIPS, facing } from './Hands.js';
import { ninth } from './old.js';
import { crank, gauge, blade, spring, nozzle, pump, pipe, core, wrench } from './machine.js';

const { smoothstep: ease, lerp } = THREE.MathUtils, V = (x, y, z) => new THREE.Vector3(x, y, z), _e = new THREE.Vector3(), _d = new THREE.Vector3(), _q = new THREE.Quaternion();
export const TOP = 0.838; const SLAM = 0.24; // s until his hands are down, and how high his wrists are then
/** All there is of the machine to be brought, by its name. */
export const BRINGS = ['crank', 'gauge', 'blade', 'spring', 'nozzle', 'pump', 'pipe', 'core', 'ninth'];
/** What he brings her: where it is held (from its own middle, `hold`: how it is turned in his hand), and where it ends up on the bench, lying on its back or not. */
const BROUGHT = {
  crank: { make: crank, grip: V(0, 0.034, 0.088), laid: { x: 0.8, y: TOP + 0.022, z: 0.3, yaw: 0.45, pitch: 0 } },
  gauge: { make: gauge, grip: V(0, -0.09, 0.12), pitch: -0.35, laid: { x: 0.6, y: TOP + 0.022, z: 0.36, yaw: -0.25, pitch: -Math.PI / 2 } },
  blade: { make: blade, grip: V(0, 0.036, 0.1), laid: { x: 0.4, y: TOP + 0.03, z: 0.532, yaw: 1.54, pitch: 0 } },
  spring: { make: spring, grip: V(0, 0.053, 0.088), laid: { x: 0.98, y: TOP + 0.05, z: 0.53, yaw: 1.3, pitch: 0 } },
  nozzle: { make: nozzle, grip: V(0, 0.045, 0.1), laid: { x: 0.7, y: TOP + 0.055, z: 0.6, yaw: 1.2, pitch: 0 } },
  pump: { make: pump, grip: V(0, 0.045, 0.09), laid: { x: 0.98, y: TOP + 0.062, z: 0.22, yaw: 0.5, pitch: 0 } },
  pipe: { make: pipe, grip: V(0, 0.045, 0.05), laid: { x: 0.36, y: TOP + 0.036, z: 0.4, yaw: 1.1, pitch: 0 } },
  core: { make: core, grip: V(0, 0.045, 0.09), laid: { x: 0.24, y: TOP + 0.08, z: 0.58, yaw: 0.9, pitch: 0 } },
  ninth: { make: ninth, grip: V(0, 0.034, 0.085), laid: { x: 0.56, y: TOP + 0.04, z: 0.56, yaw: 0.5, pitch: 0 } },
};
const FLOOR = ['kneel', 'step', 'stomp', 'again', 'grind', 'harder', 'off'], HOME = [-0.19, 0.12, 0.05, 0], NONE = [0, 0, 0, 0, 0, 0], POPS = [4, 3, 2, 1, 5, 0]; // her right ankle at rest; the little finger comes back first, the palm last
/** Where the bucket is, seen from his eyes: right, up, ahead of him (m), and how far it is tipped towards him. */
export const GRASP = { x: 0.124, y: -0.085, z: 0.094, yaw: 0.36, roll: 1.74 }; // his right wrist on it: from the middle of the rim, and turned round its side
const BUCKET = { gone: [0, -0.95, 0.5, 0], held: [0, -0.4, 0.5, 0], chin: [0, -0.2, 0.36, 0.3], jolt: [0, -0.27, 0.46, 0.05], sip: [0, -0.13, 0.235, 0.82] };

/**
 * What he does with his hands in a scene, and the things he does it with. One thing at a time (`act`), named in scenes.js:
 *   slap   both hands flat on the bench, and a lamp that did not deserve it
 *   lift, closer, stop, sip, lower   a bucket
 *   kneel, step, stomp, again, grind, harder, off   both hands on the floor, and her boot on one of them
 *   offer, give   what he has brought her (`bringing`: which part), held out, and laid on the bench
 *   wrench   not him: she lets go of hers
 *   null   hands back in his pockets
 */
export class Body {
  constructor(sound) { this.sound = sound; this.hands = new Hands(); this.name = null; this.t = 0; this.at = [...BUCKET.gone]; this.bucket = bucket(); this.bucket.visible = false; this.slosh = { x: 0, v: 0 }; this.pain = 0; this.flat = [0, 0, 0, 0, 0, 0]; this.jar = jar(); this.jar.visible = false; this.bringing = 'crank'; this.parts = Object.fromEntries(Object.entries(BROUGHT).map(([id, b]) => { const o = b.make(new Kit()); o.visible = false; return [id, o]; })); this.wrench = wrench(new Kit()); this.wrench.visible = false; this.kept = []; } // `pain`: how loud it was just now. `guide`: Lily, whose boot it is
  /** What he has brought has its place on the bench from then on: `ids`. */
  keep(ids, scene) { this.kept = ids; for (const [id, o] of Object.entries(this.parts)) { o.visible = ids.includes(id); if (o.visible) { scene.add(o); this.lay(id); } } }
  lay(id) { const { laid } = BROUGHT[id], o = this.parts[id]; o.position.set(laid.x, laid.y, laid.z); o.quaternion.copy(facing(laid.yaw, laid.pitch)); }
  /** Into the room the scene plays in, whose middle is at `x`. */
  enter(scene, x) { this.x = x; scene.add(this.hands.group, this.bucket, this.jar, this.wrench, this.parts[this.bringing]); }
  leave() { this.act(null); for (const [id, o] of Object.entries(this.parts)) if (this.kept.includes(id)) o.visible = true; else { o.visible = false; o.removeFromParent(); } this.wrench.visible = false; this.wrench.removeFromParent(); this.drop = null; this.hands.group.visible = this.bucket.visible = this.jar.visible = false; this.fall = null; this.set(0); this.at = [...BUCKET.gone]; this.hands.group.removeFromParent(); this.bucket.removeFromParent(); this.jar.removeFromParent(); this.kind = null; }
  act(name) {
    if (name === 'wrench') { this.drop = { v: -0.2, n: 0 }; this.wrench.visible = true; this.wrench.position.set(this.x + 0.72, 1.12, 0.33); this.wrench.rotation.set(0.5, 0.9, 0.3); return; }
    if (name === 'slap') { this.kind = 'bench'; this.hit = false; } else if (FLOOR.includes(name)) { this.kind = 'floor'; this.hit = false; this.was = this.boot ?? HOME; if (name === 'kneel') { this.set(0); this.boot = null; } this.popped = 0; } else if (name === 'offer' || name === 'give') this.kind = 'part'; else if (name) this.kind = 'bucket';
    this.name = name; this.t = 0; this.from = [...this.at];
    if (name === 'lift') this.sound.rec('metal', 0.18, 0.7); if (name === 'stop') { this.slosh.v += 7; this.sound.rec('snow', 0.4, 0.6); } if (name === 'lower') this.clanked = false; if (name === 'sip') this.gulps = 0;
  }
  /** `camera`: his eyes. */
  update(dt, camera) {
    this.t += dt; this.dropped(dt); if (!this.kind) return; const { hands } = this, dir = camera.getWorldDirection(_d), yaw = Math.atan2(-dir.x, -dir.z);
    this.pain = Math.max(0, this.pain - 0.75 * dt); this.tumble(dt);
    if (this.kind === 'bench') this.bench(camera); else if (this.kind === 'floor') this.floor(dt, camera); else if (this.kind === 'part') this.bring(camera, yaw); else this.pail(dt, camera, yaw);
  }
  elbow(camera, side, yaw, out = 0.24, low = 0.34, back = 0.06) { return _e.set(side * out, -low, back).applyAxisAngle(V(0, 1, 0), yaw).add(camera.position); }

  bench(camera) {
    const { hands, t } = this, off = this.name === null, k = off ? 1 - ease(t, 0, 0.3) : Math.min(1, t / SLAM) ** 2.2; hands.group.visible = k > 0.001; if (off && k <= 0.001) { this.kind = null; return; }
    if (!off && t >= SLAM && !this.hit) { this.hit = true; this.onSlam?.(); }
    const shake = this.hit && !off ? 0.0035 * Math.exp(-5 * (t - SLAM)) * Math.sin(70 * t) : 0;
    for (const h of hands.both) {
      const s = h.side, down = V(this.x + 0.5 + s * 0.135 + (s > 0 ? 0.005 : 0), TOP + shake, 0.525), up = V(this.x + 0.5 + s * 0.24, 1.12, 0.98), at = up.lerp(down, k); at.y += (off ? 0.05 : 0.2) * Math.sin(Math.PI * k);
      h.put(at, facing(s * 0.12, 0.7 * (1 - k)), V(this.x + 0.5 + s * 0.23, lerp(1.0, 0.95, k), 0.9)); h.pose(off ? GRIPS.loose : GRIPS.flat, off ? 1 - k : 1);
    }
  }

  /** Her wrench, down on the bench. */
  dropped(dt) {
    const f = this.drop, o = this.wrench; if (!f || f.n > 3) return; f.v -= 9.8 * dt; o.position.y += f.v * dt; o.rotation.x += (f.n ? 3 : 7) * f.v * dt * 0.4; o.rotation.y += 2 * dt / (1 + f.n);
    if (o.position.y < TOP + 0.008) { o.position.y = TOP + 0.008; o.rotation.x = o.rotation.z = 0; this.sound.rec('metal', 0.9 / (1 + f.n), 1.25 + 0.1 * f.n); this.sound.rec('wood', 0.5 / (1 + f.n), 1.1); f.v *= -0.32; f.n++; }
  }

  /** Something of the machine in his right hand: up in front of her, then down on the bench, and his hand goes. */
  bring(camera, yaw) {
    const { hands, t, name } = this, h = hands.right, held = (y) => V(0.07, y, -0.42).applyAxisAngle(V(0, 1, 0), yaw).add(camera.position); hands.left.group.visible = hands.left.arm.visible = false;
    let at, q, k = 1, go = 0; const { laid, grip, pitch = 0 } = BROUGHT[this.bringing], rest = facing(laid.yaw), lies = facing(laid.yaw, laid.pitch), inHand = facing(0, pitch), arm = grip.clone();
    const down = arm.clone().applyQuaternion(rest).add(_e.set(laid.x, laid.y, laid.z)), c = this.parts[this.bringing];
    if (name === 'offer') { k = ease(t, 0.1, 0.8); at = held(lerp(-0.75, -0.17, k)); q = facing(yaw + 0.25, 0.35, 0.1); this.put = null; }
    else { if (!this.put) this.put = { at: h.palm.position.clone(), q: h.palm.quaternion.clone() }; const u = ease(t, 0.35, 1.0); go = name === null ? 1 : ease(t, 1.15, 1.6); at = this.put.at.clone().lerp(down, u); q = this.put.q.clone().slerp(rest, u); if (u >= 1 && !this.laid) { this.laid = true; this.sound.rec('metal', 0.45, 0.8); this.sound.rec('wood', 0.4, 1); } at.y += 0.16 * go; at.z += 0.5 * go; }
    if (name === 'offer') this.laid = false;
    hands.group.visible = go < 1; h.put(at, q, _e.set(0.28, -0.5, 0.05).applyAxisAngle(V(0, 1, 0), yaw).add(camera.position), true); h.pose(go > 0 ? GRIPS.loose : GRIPS.hold);
    c.visible = true; if (go > 0 || this.laid) this.lay(this.bringing); else { const u = name === 'offer' ? 0 : ease(t, 0.35, 1.0); c.position.copy(at).sub(arm.applyQuaternion(q)); c.quaternion.copy(q).multiply(inHand); if (u) c.quaternion.slerp(lies, u); }
    if (name === null) { this.kind = null; this.put = null; hands.left.group.visible = hands.left.arm.visible = true; hands.group.visible = false; }
  }

  set(k) { this.flat.fill(k); }
  /** Down on the stone, one of them under her boot. Her ankle goes from place to place: [x, y, z, pitch] in her own space. */
  floor(dt, camera) {
    const { hands, t, name, flat } = this, off = name === null, k = off ? 1 - ease(t, 0, 0.35) : name === 'kneel' ? ease(t, 0.1, 0.45) : 1; hands.group.visible = k > 0.001; if (off && k <= 0.001) { this.kind = null; this.boot = null; return; }
    const under = () => [HOME[0] + 0.05, 0.12 + lerp(0.046, 0.021, flat[0]), 0.32, 0], mix = (a, b, u) => a.map((v, i) => lerp(v, b[i], u)), HIGH = name === 'step' ? [-0.15, 0.3, 0.27, -0.25] : [-0.13, 0.62, 0.25, -0.35]; let yaw = 0;
    if (name === 'step') { this.boot = t < 0.35 ? mix(this.was, HIGH, ease(t, 0, 0.35)) : mix(HIGH, under(), ease(t, 0.35, 0.8)); if (t > 0.78) this.land(false); if (this.hit) this.set(0.45 * ease(t, 0.78, 1.0)); }
    else if (name === 'stomp' || name === 'again') { this.boot = t < 0.62 ? mix(this.was, HIGH, ease(t, 0, 0.45)) : mix(HIGH, under(), Math.min(1, (t - 0.62) / 0.1) ** 2); if (t >= 0.72) { this.land(true); this.set(1); } else if (t > 0.1) this.set(Math.max(0.3, flat[0] - 3 * dt)); }
    else if (name === 'grind' || name === 'harder') { const f = name === 'grind' ? 3.4 : 7.5; this.set(1); this.boot = under(); yaw = (name === 'grind' ? 0.38 : 0.5) * Math.sin(f * t) * ease(t, 0, 0.4); const turn = Math.floor(f * t / Math.PI); if (turn !== this.turned) { this.turned = turn; this.sound.rec('snow', name === 'grind' ? 0.3 : 0.5, 0.55); } }
    else if (name === 'off') {
      this.boot = t > 0.95 ? null : t < 0.4 ? mix(this.was, [-0.15, 0.32, 0.22, -0.2], ease(t, 0, 0.4)) : mix([-0.15, 0.32, 0.22, -0.2], HOME, ease(t, 0.4, 0.9)); this.printed = true;
      POPS.forEach((i, n) => { const u = t - 1.25 - 0.26 * n; if (u > 0) { flat[i] = Math.exp(-9 * u) * Math.cos(26 * u); if (this.popped === n) { this.popped++; this.sound.rec('pop', 0.55, 1.1 + 0.12 * n); } } else flat[i] = 1; });
    }
    if (this.guide) this.guide.tread = this.boot && { at: this.boot.slice(0, 3), pitch: this.boot[3], yaw };
    for (const h of hands.both) {
      const s = h.side, trod = s < 0, p = trod ? 0 : this.pain, slapping = 0.11 * Math.min(1, p) * Math.abs(Math.sin(13 * t)), x = trod ? this.x - 0.045 : this.x + 0.31, tug = trod ? 0.004 * this.pain * Math.sin(47 * t) : 0;
      const at = V(this.x + 0.12 + s * 0.24, 0.42, 0.95).lerp(V(x + tug, 0.031 - (trod ? 0.012 * flat[0] : 0) + slapping, trod ? 0.5 : 0.53), k); at.y += 0.12 * Math.sin(Math.PI * k);
      h.flat(trod ? flat : NONE); h.print.visible = trod && !!this.printed && flat[0] < 0.5; h.pose(GRIPS.flat); h.put(at, facing((trod ? 0.02 : 0.16) + (trod ? 0.3 * yaw : 0), 0.7 * (1 - k) + 1.2 * slapping), _e.set(this.x + 0.12 + s * 0.27, Math.max(0.36, camera.position.y - 0.42), Math.max(1.0, camera.position.z - 0.08)), true);
    }
  }
  land(hard) { if (this.hit) return; this.hit = true; this.onTread?.(hard); if (hard && this.name === 'stomp') this.fall = { v: 0, wait: 0.18, n: 0 }; }
  /** The jar that was on the shelf. */
  tumble(dt) {
    const f = this.fall, j = this.jar; if (!f) return; if ((f.wait -= dt) > 0) return;
    if (!j.visible) { j.visible = true; j.position.set(this.x + 0.72, 1.7, 0.2); j.rotation.set(0.4, 0, 0.6); }
    if (f.n > 3) { if (f.roll > 0.02) { j.position.x += f.roll * dt; j.rotation.y -= f.roll * dt / 0.045; f.roll *= Math.exp(-1.6 * dt); } return; }
    f.v -= 9.8 * dt; j.position.y += f.v * dt; j.position.x += 0.12 * dt; j.rotation.z += 5 * dt; if (j.position.y < 0.05) { j.position.y = 0.05; this.sound.rec('clip', 0.5 / (1 + f.n), 1.7); this.sound.rec('thud', 0.35 / (1 + f.n), 1.5); f.v *= -0.34; if (++f.n > 3) { j.rotation.set(Math.PI / 2, 0, 0); f.roll = 0.25; } }
  }

  pail(dt, camera, yaw) {
    const { hands, bucket: b, name, t, slosh: w } = this, to = { lift: 'held', closer: 'chin', stop: 'jolt', sip: 'sip', hold: 'held', lower: 'gone' }[name] ?? 'gone', long = { lift: 0.6, closer: 2.5, stop: 0.16, sip: 0.7, hold: 0.45, lower: 0.5 }[name] ?? 0.35, k = ease(t / long, 0, 1), was = this.at[2] + this.at[1];
    this.at = this.at.map((_, i) => lerp(this.from[i], BUCKET[to][i], k));
    if (name === 'sip' && t > 0.7 && this.gulps < 3 && t > 0.7 + this.gulps * 0.42) { this.gulps++; this.sound.gulp(); w.v += 1.5; }
    if (name === 'lower' && k > 0.9 && !this.clanked) { this.clanked = true; this.sound.rec('metal', 0.5, 0.6); this.sound.rec('thud', 0.4, 0.9); }
    const on = this.at[1] > -0.9; hands.group.visible = b.visible = on; if (!on && (name === null || name === 'lower') && t > long) { this.kind = null; return; }
    // the water is always a little behind
    const push = (this.at[2] + this.at[1] - was) / Math.max(dt, 1e-3), step = Math.min(dt, 0.03); w.v += (-70 * w.x - 3.4 * w.v + 5 * push) * step; w.x = THREE.MathUtils.clamp(w.x + w.v * step, -0.35, 0.35);
    const [x, y, z, tip] = this.at, place = V(x, y, -z).applyAxisAngle(V(0, 1, 0), yaw).add(camera.position); b.position.copy(place); b.quaternion.copy(facing(yaw, tip));
    const { water } = b.userData; water.rotation.x = -tip * 0.86 + w.x * 0.5; water.rotation.z = w.x * 0.35; water.position.y = -0.045 + 0.02 * tip;
    for (const h of hands.both) {
      const s = h.side, at = V(s * GRASP.x, GRASP.y, GRASP.z).applyQuaternion(b.quaternion).add(place), q = _q.copy(b.quaternion).multiply(facing(-s * GRASP.yaw, 0, -s * GRASP.roll)); h.put(at, q, this.elbow(camera, s, yaw, 0.3, 0.52, 0)); h.pose(GRIPS.hold);
    }
  }
}

/** A jar of something from the shelf, lid and all. */
function jar() {
  const k = new Kit(); k.cyl(0.042, 0.042, 0.075, '#a9dcf2', { sides: 20, at: [0, -0.012, 0] }).cyl(0.045, 0.045, 0.024, '#b5402e', { sides: 20, mat: 'metal', at: [0, 0.056, 0] }).cyl(0.047, 0.047, 0.1, '#dff4f6', { mat: 'glass', sides: 20, at: [0, -0.004, 0] }).box([0.05, 0.034, 0.002], '#f6f0e2', { at: [0, -0.01, 0.048] });
  return k.build();
}

/** A tin bucket of what was on the floor. Its middle is the middle of the rim. */
function bucket() {
  const k = new Kit(), g = new THREE.Group(), tin = { mat: 'metal', sides: 48, vary: 0.02 };
  k.cyl(0.1, 0.142, 0.25, '#7f8a91', { ...tin, open: true, at: [0, -0.125, 0] }).cyl(0.1, 0.1, 0.008, '#6f7980', { ...tin, at: [0, -0.248, 0] }).torus(0.143, 0.0065, '#aab4ba', { mat: 'metal', sides: 30, rot: [Math.PI / 2, 0, 0] }).torus(0.122, 0.004, '#7b868d', { mat: 'metal', sides: 30, at: [0, -0.13, 0], rot: [Math.PI / 2, 0, 0] });
  for (const s of [-1, 1]) k.box([0.012, 0.036, 0.034], '#7b868d', { mat: 'metal', at: [0, -0.02, s * 0.143] });
  k.torus(0.146, 0.0035, '#6f7980', { mat: 'metal', sides: 24, arc: Math.PI, at: [0, -0.016, 0], rot: [0.5, 0, Math.PI] });
  const shell = k.build(); shell.traverse((o) => { if (o.isMesh) o.material.side = THREE.DoubleSide; }); g.add(shell);
  const water = new THREE.Group(), top = new THREE.Mesh(new THREE.CircleGeometry(0.133, 30).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#5d686c', roughness: 0.16, metalness: 0.1 })), bits = new Kit();
  for (let i = 0; i < 26; i++) { const a = rnd(0, 6.3), r = 0.118 * Math.sqrt(rnd(0.1, 1)), d = rnd(0.004, 0.011); bits.ball(d, '#a9b4b4', { at: [r * Math.cos(a), 0.001, r * Math.sin(a)], scale: [1, 0.22, 1], detail: 2, vary: 0.03 }); } // old suds
  for (let i = 0; i < 7; i++) { const a = rnd(0, 6.3), r = rnd(0.02, 0.1); bits.box([0.034, 0.0015, 0.002], '#4a6b3a', { at: [r * Math.cos(a), 0.002, r * Math.sin(a)], rot: [0, rnd(0, 3), 0] }); } // pine
  water.add(top, bits.build({ cast: false })); water.position.y = -0.045; g.add(water); g.userData.water = water; top.receiveShadow = true; g.traverse((o) => { o.frustumCulled = false; }); return g;
}

/** The little oil lamp at the back of the bench. After a certain evening it has no glass. */
export class Lamp {
  constructor(x, y, z) {
    this.group = new THREE.Group(); this.group.position.set(x, y, z); this.group.rotation.order = 'YXZ'; const k = new Kit(), g = new Kit();
    k.cyl(0.05, 0.044, 0.014, '#c4933f', { mat: 'metal', sides: 18, at: [0, 0.007, 0] }).ball(0.043, '#2b6f74', { detail: 2, scale: [1, 0.75, 1], at: [0, 0.045, 0] }).cyl(0.022, 0.026, 0.02, '#c4933f', { mat: 'metal', at: [0, 0.084, 0] }).torus(0.012, 0.003, '#c4933f', { mat: 'metal', at: [0.036, 0.084, 0] });
    g.cyl(0.024, 0.036, 0.045, '#fff3d8', { mat: 'glass', open: true, sides: 16, at: [0, 0.115, 0] }).cyl(0.036, 0.02, 0.085, '#fff3d8', { mat: 'glass', open: true, sides: 16, at: [0, 0.18, 0] });
    this.glass = g.build({ cast: false }); this.flame = new THREE.Mesh(new THREE.SphereGeometry(0.011, 8, 8).scale(1, 2, 1), new THREE.MeshBasicMaterial({ color: 0xffc56a, toneMapped: false })); this.flame.position.y = 0.118;
    this.light = new THREE.PointLight(0xffb45e, 0.5, 1.4, 1.6); this.light.position.y = 0.15; this.group.add(k.build(), this.glass, this.flame, this.light);
    this.bits = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(0.011).scale(1, 0.3, 1.3), new THREE.MeshStandardMaterial({ color: 0xe8f2f0, roughness: 0.1, transparent: true, opacity: 0.6 }), 22); this.bits.visible = false; this.bits.frustumCulled = false; this.shards = []; this.top = y; this.whole(true);
  }
  whole(yes) { this.t = null; this.glass.visible = this.flame.visible = yes; this.light.intensity = yes ? 0.5 : 0; this.bits.visible = false; this.group.rotation.set(0, 0, yes ? 0 : 0.07); }
  smash() {
    this.whole(true); this.t = 0; this.broke = false;
  }
  update(dt, time) {
    if (this.flame.visible) { const f = 1 + 0.12 * Math.sin(time * 11) + 0.08 * Math.sin(time * 17.3); this.flame.scale.y = f; this.light.intensity = 0.5 * f; }
    if (this.t === null) return false; this.t += dt; const u = Math.min(1, this.t / 0.42), a = u * u * 1.48, bounce = u === 1 ? 0.1 * Math.exp(-7 * (this.t - 0.42)) * Math.abs(Math.sin(16 * (this.t - 0.42))) : 0; this.group.rotation.set(a - bounce, -0.25, 0);
    let now = false; if (u === 1 && !this.broke) { now = this.broke = true; this.glass.visible = this.flame.visible = false; this.light.intensity = 0; this.bits.visible = true; const p = this.group.position; this.shards = Array.from({ length: this.bits.count }, () => ({ p: V(p.x - 0.04 + rnd(-0.03, 0.03), this.top + 0.05, p.z + 0.17 + rnd(-0.03, 0.03)), v: V(rnd(-0.55, 0.55), rnd(0.4, 1.3), rnd(-0.3, 0.75)), r: V(rnd(0, 6), rnd(0, 6), rnd(0, 6)), w: rnd(-14, 14) })); }
    if (this.broke) { const m = new THREE.Matrix4(), q = new THREE.Quaternion(), one = V(1, 1, 1); this.shards.forEach((s, i) => { if (s.v) { s.v.y -= 7 * dt; s.p.addScaledVector(s.v, dt); s.r.x += s.w * dt; if (s.p.y < this.top + 0.006 && s.v.y < 0 && s.p.z < 0.5) { s.p.y = this.top + 0.004; if (s.v.y > -0.6) { s.v = null; s.r.x = s.r.z = 0; } else { s.v.multiplyScalar(0.35); s.v.y *= -1; } } } this.bits.setMatrixAt(i, m.compose(s.p, q.setFromEuler(new THREE.Euler(s.r.x, s.r.y, s.r.z)), one)); }); this.bits.instanceMatrix.needsUpdate = true; }
    return now;
  }
}

/** Her mop, leaning where it always leans. */
export function mop() {
  const k = new Kit(); k.cyl(0.012, 0.011, 1.2, '#b28a58', { at: [0, 0.6, 0] }).box([0.13, 0.05, 0.05], '#7b868d', { mat: 'metal', at: [0, 1.21, 0] }); // stood on its handle to dry
  for (let i = 0; i < 30; i++) { const u = i / 29 - 0.5, f = i % 2 ? 1 : -1, w = 0.012 * Math.sin(i * 2.7), x = u * 0.13; k.pipe([[x, 1.23, 0], [x * 1.25, 1.262, f * 0.03], [x * 1.5, 1.2, f * 0.062], [x * 1.6 + w, 1.03 + 2 * w, f * 0.058]], 0.0088, i % 3 ? '#e3dccb' : '#c3bba8', { sides: 6 }); }
  return k.build();
}
