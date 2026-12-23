import { isTouch } from '../touch/device.js';
import * as THREE from 'three';
import { Crowd } from './Crowd.js';
import { Machine, MACHINE } from './Machine.js';
import { MovieSound } from './MovieSound.js';
import { TERRACE } from '../resort/runs.js';
import './movie.css';

const { smoothstep, smootherstep, lerp, clamp } = THREE.MathUtils;
const FPS = 24, V = (x, y, z) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), DOWNHILL = 0;
const at = (x, z) => [x, z + TERRACE.z];                // from the village's axes to the world's
const STOP = -52;                                       // village z where she pulls up
const GUY = { x: -0.98, z: STOP + 3.6 };                // the one who gets the board
const _a = V(), _b = V(), _c = V(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = V();
const wide = (t, of) => clamp(t / of, 0, 1);

/** Two rows along the way in from the finish, and the guy. Village axes. */
function places(guy) {
  const list = [];
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) for (const back of [0, 1]) {
    if (back && i % 3 === 1) continue;
    const x = s * (3.5 + 1.15 * back + 0.28 * Math.sin(i * 2.3 + s)), z = -65 + i * 2.05 + back * 0.95 + 0.25 * Math.sin(i * 1.7);
    list.push({ x, z, turn: Math.atan2(-x, STOP + 1 - z) * 0.55 + (-s * Math.PI / 2) * 0.45 });
  }
  list.push({ x: GUY.x, z: GUY.z, turn: 1.2, size: 1.02, own: guy, color: { jacket: '#e9b43a', pants: '#38465a', hat: '#b8405a', skin: '#f0c6a4', hair: '#5a3420', glove: '#3a2f2a', boot: '#2a2624', lens: '#3fa7c4' } });
  return list;
}

/**
 * The film at the bottom of the first slope. She rides in and cheers, gives somebody her board, and then something goes wrong
 * with the machine on the hill. A list of shots, each with its length, what happens, and where the camera is.
 */
export class Finale {
  constructor({ scene, camera, resort, fx, say, hush, gone, onEnd }) {
    Object.assign(this, { scene, camera, resort, fx, say, hush, gone, onEnd });
    this.on = false; this.quake = 0; this.time = 0;
    this.machine = new Machine(scene); this.machine.reset(gone());
    this.sound = new MovieSound();
    this.guy = { hold: 0, back: 0 };
    this.shots = this.script();
    this.length = this.shots.reduce((n, s) => n + s.secs, 0);
    const bars = document.createElement('div'); bars.id = 'bars';
    bars.innerHTML = '<i></i><i></i><small>Enter skips the scene</small>'; const skip = bars.querySelector('small'); if (isTouch) { skip.textContent = 'Tap here to skip the scene'; skip.style.pointerEvents = 'auto'; skip.addEventListener('click', () => { if (this.on) this.skip(); }); }
    document.body.append(bars);
  }

  /** The crowd is made when it is first needed, and stands on the snow as it lies. */
  gather() {
    if (this.crowd) return;
    this.crowd = new Crowd(this.scene, places((t, p, crowd) => this.guyPose(t, p, crowd)).map((p) => { const [x, z] = at(p.x, p.z); return { ...p, x, z, y: this.resort.groundAt(x, z).y }; }));
    this.guyAt = this.crowd.people.at(-1).at.clone();
  }
  /** People are already clapping as she comes down to them. */
  await(dt, z) {
    const near = z > TERRACE.z - 190;
    if (near) { this.gather(); this.crowd.feel('cheer'); this.crowd.update(dt); }
    this.crowd?.show(near);
  }

  /** The machine as it ought to be: up there and working, or in bits since. */
  settle(gone = this.gone()) { this.machine.reset(gone); if (!this.on) this.crowd?.show(false); }

  start() {
    if (this.on) return;
    const { resort } = this, w = resort.walker;
    this.on = true; this.time = 0; this.t = 0; this.i = -1; this.quake = 0; this.closing = false;
    this.gather(); this.machine.reset(false); this.crowd.feel('cheer'); this.crowd.show(true);
    this.guy.hold = this.guy.back = 0; this.crowd.people.at(-1).now = null; this.crowd.people.at(-1).at.copy(this.guyAt);
    resort.active = true; resort.title = false; resort.mode = 'foot'; resort.show(false); resort.glide = null;
    w.sit(false); w.group.visible = true; w.titling = false; w.hideBoard(false); w.still = 0;
    this.scene.add(w.pack);
    document.body.classList.add('in-movie');
    this.hush(); this.sound.wake();
    this.next();
  }
  stop() {
    if (!this.on) return;
    this.on = false;
    const w = this.resort.walker; w.part = null; w.mood = null; w.carry();
    this.camera.up.copy(UP);
    document.body.classList.remove('in-movie');
    this.sound.end(); this.settle();
  }
  skip() { if (this.on && !this.closing) { this.closing = true; this.onEnd(); } }

  next() {
    this.i++; this.t = 0;
    const s = this.shots[this.i];
    if (!s) { this.i--; this.t = this.shots[this.i].secs; return this.skip(); }
    s.start?.();
  }

  /** She does a clip from tools/walk_clips.py; `cut` when the camera has just cut and there is nothing to blend from. */
  act(name, cut = false) {
    const w = this.resort.walker;
    w.part = name ? { name, t: 0 } : null;
    if (cut) for (const n in w.w) w.w[n] = +(n === (name ?? 'Rest'));
  }
  put(x, z, heading) { const w = this.resort.walker, [X, Z] = at(x, z); w.place(X, this.resort.groundAt(X, Z).y, Z, heading); }
  walk(dt, speed) {
    const w = this.resort.walker, p = w.position;
    w.velocity.set(Math.sin(w.heading) * speed, 0, Math.cos(w.heading) * speed);
    p.addScaledVector(w.velocity, dt); p.y = this.resort.groundAt(p.x, p.z).y;
    this.resort.print();
  }
  /** Camera at one place looking at another, both in world metres. */
  look(from, to, fov) {
    const c = this.camera, floor = this.resort.groundAt(from.x, from.z).y + 0.22;
    c.position.copy(from); if (from.y < floor) c.position.y = floor;
    c.up.copy(UP); c.lookAt(to);
    if (Math.abs(c.fov - fov) > 1e-3) { c.fov = fov; c.updateProjectionMatrix(); }
  }
  shake(k) { const t = this.time, c = this.camera; if (k <= 0) return; c.rotateX(k * (0.6 * Math.sin(t * 47) + 0.4 * Math.sin(t * 71 + 1))); c.rotateY(k * (0.6 * Math.sin(t * 53 + 2) + 0.4 * Math.sin(t * 83))); c.rotateZ(k * 0.5 * Math.sin(t * 39)); }

  script() {
    const w = () => this.resort.walker, m = this.machine, S = this.sound, from = V(0, 0, 0);
    const [mx, mz] = [MACHINE.x, MACHINE.z], toMachine = Math.atan2(mx, mz - at(0, STOP + 7)[1]);
    const T = m.top, side = (deg, far, high, out = V(0, 0, 0)) => { const a = THREE.MathUtils.degToRad(deg); return out.set(T.x + Math.sin(a) * far, T.y + high, T.z + Math.cos(a) * far); }; // 0 is down the valley of it, 90 the way of the village
    return [
      { // in under the finish, and a stop that throws snow
        secs: 3.5,
        start: () => { this.put(0, STOP - 18.2, -Math.PI / 2); this.act('Arrive', true); w().mood = 'happy'; S.cheer(); },
        go: (t, dt) => {
          const brake = 1.75, v = t < brake ? 8 : 8 * (1 - smoothstep(t, brake, 2.85)), p = w().position;
          p.z += v * dt; p.y = this.resort.groundAt(p.x, p.z).y;
          w().velocity.set(0, 0, v); w().heading = -Math.PI / 2 * (1 - smoothstep(t, 1.6, 2.15));
          if (t > 1.7 && !this.dug) { this.dug = true; S.carve(); }
          if (t > 1.7 && t < 2.7) this.spray(p, v, dt);
          w().mood = t > 1.7 && t < 2.6 ? 'focus' : 'happy';
          const k = smootherstep(t, 0, 3.5), [x, z] = at(lerp(1.7, 0.95, k), STOP + lerp(4.6, 3.7, k));
          this.look(from.set(x, TERRACE.y + lerp(0.75, 1.05, k), z), _b.copy(p).setY(p.y + lerp(1.0, 1.12, k)), 40);
        },
      },
      { // a cheer
        secs: 3.6,
        start: () => { this.dug = false; this.act('Cheer'); w().velocity.set(0, 0, 0); S.cheer(); },
        go: (t) => {
          w().mood = t < 2.5 ? 'joy' : 'smug';
          if (t > 0.35 && !this.said) { this.said = true; this.say('Yes! Look at that! Thank you, thank you, I know!', 'joy'); }
          const p = w().position, k = t / 3.6, a = lerp(0.24, -0.34, k), d = lerp(3.8, 3.1, smoothstep(k, 0, 1));
          this.look(from.set(p.x + Math.sin(a) * d, p.y + 0.85, p.z + Math.cos(a) * d), _b.copy(p).setY(p.y + 1.25), 44);
        },
      },
      { // the people along the side
        secs: 1.5,
        start: () => { this.said = false; },
        go: (t) => { const [x, z] = at(0.5 - t * 0.3, STOP - 1.5 - t * 0.6); this.look(from.set(x, TERRACE.y + 1.5, z), _b.set(x - 3.4, TERRACE.y + 1.4, z - 2.9), 38); },
      },
      { // walking off with the board, and into the guy's chest with it
        secs: 4.4,
        start: () => { this.put(0, GUY.z - 3.35, DOWNHILL); this.act('Carry', true); this.given = false; },
        go: (t, dt) => {
          const reach = 2.1, hit = reach + 14 / FPS, p = w().position;
          if (t < reach) this.walk(dt, 1.52);
          else { if (w().part?.name === 'Carry') this.act('Shove'); w().velocity.set(0, 0, 0); if (t > hit + 1.15) { if (w().part) this.act(null); w().heading = DOWNHILL; this.walk(dt, 1.7 * smoothstep(t, hit + 1.15, hit + 1.6)); } }
          w().mood = 'smug';
          if (t > hit && !this.given) { this.given = true; S.thud(); this.say('Hold this.', 'smug'); }
          if (t > hit) this.guy.back = Math.min(1, this.guy.back + dt * 4.5);
          const k = smootherstep(t, 0, 3.0), [x, z] = at(lerp(1.5, 0.55, k), GUY.z + lerp(1.9, 2.75, k));
          this.look(from.set(x, TERRACE.y + 1.5, z), _b.set(lerp(p.x, -0.42, smoothstep(t, 1.0, 2.2)), p.y + 1.32, lerp(p.z, at(0, GUY.z)[1], smoothstep(t, 1.2, 2.2))), 42);
          if (t > hit) this.shake(0.012 * Math.max(0, 1 - (t - hit) * 4));
        },
      },
      { // a noise. She looks up.
        secs: 3.3,
        start: () => { this.put(0, STOP + 7, DOWNHILL); this.act(null, true); this.crowd.lookAt.copy(T).y += 2; },
        go: (t, dt) => {
          const p = w().position;
          if (t < 0.7) this.walk(dt, 1.5 * (1 - smoothstep(t, 0.45, 0.7)));
          else { if (!w().part) { this.act('LookUp'); S.groan(); this.crowd.feel('stare'); this.quake = 1; } w().velocity.set(0, 0, 0); }
          w().heading = toMachine * smoothstep(t, 1.5, 2.3); w().mood = t < 0.7 ? 'smug' : 'whoa';
          m.stress = 0.35 * smoothstep(t, 0.7, 3); this.quake = Math.max(0, this.quake - dt * 0.35);
          const a = toMachine * smootherstep(t, 0.9, 2.6) + lerp(0.25, 0.42, wide(t, 3.3)), d = lerp(2.7, 1.9, smootherstep(t, 0.5, 3.3));
          this.look(from.set(p.x + Math.sin(a) * d, p.y + lerp(1.35, 1.75, wide(t, 3)), p.z + Math.cos(a) * d), _b.copy(p).setY(p.y + 1.47), 40);
          this.shake(0.010 * this.quake);
        },
      },
      { // over her shoulder: small, and far above her, and not right at all
        secs: 2.3,
        start: () => { w().heading = toMachine; },
        go: (t) => {
          const p = w().position, a = toMachine + Math.PI + 0.30, d = lerp(2.5, 2.9, t / 2.3);
          m.stress = lerp(0.35, 0.7, t / 2.3);
          this.look(from.set(p.x + Math.sin(a) * d, p.y + 0.6, p.z + Math.cos(a) * d), _b.copy(T).setY(lerp(p.y + 14, p.y + 22, smootherstep(t, 0, 2))), 46);
          this.shake(0.004 + 0.004 * t);
        },
      },
      { // close to it as it comes apart
        secs: 2.2,
        start: () => S.whine(2.3),
        go: (t) => { m.stress = lerp(0.7, 1.25, t / 2.2); const k = t / 2.2; this.look(side(lerp(116, 96, k), lerp(16, 10.5, k), lerp(0.5, 1.4, k), from), _b.copy(T).setY(T.y + 2.4), 42); this.shake(0.012 * k); },
      },
      { // and goes
        secs: 4.6,
        start: () => { m.blow(); S.bang(1); setTimeout(() => this.on && S.bang(0.5), 420); setTimeout(() => this.on && S.bang(0.35), 900); this.crowd.feel('cover'); },
        rate: (t) => lerp(0.32, 1, smoothstep(t, 0.55, 1.5)),       // slow at first, to see the pieces go
        go: (t) => { const k = smootherstep(t, 0, 4.6); this.look(side(lerp(74, 66, k), lerp(46, 84, k), lerp(-19, -24, k), from), _b.copy(T).setY(T.y + lerp(3, 6, k)), 50); this.shake(0.03 * m.shake); },
      },
      { // the bang gets to the village
        secs: 3.6,
        start: () => { this.act('Despair', true); this.crowd.since = 0; S.bang(0.45); this.quake = 1; },
        go: (t, dt) => {
          const p = w().position; this.quake = Math.max(0, this.quake - dt * 0.8);
          w().mood = t < 1.0 ? 'grimace' : 'whoa';
          if (t > 1.15 && !this.said) { this.said = true; this.say('My... my snow machine!', 'whoa'); }
          const a = toMachine + lerp(-0.5, -0.3, t / 3.6), d = lerp(2.5, 2.1, t / 3.6);
          this.look(from.set(p.x + Math.sin(a) * d, p.y + 1.15, p.z + Math.cos(a) * d), _b.copy(p).setY(p.y + 1.35), 46);
          this.snowfall(dt, p); this.shake(0.022 * this.quake);
        },
      },
      { // everyone, looking at what is left of it
        secs: 3.8,
        start: () => { this.said = false; m.light.intensity = 0; },
        go: (t, dt) => {
          const p = w().position, a = toMachine + Math.PI - 0.22, d = lerp(5.6, 7.4, smootherstep(t, 0, 3.8)); w().mood = 'whoa';
          if (t > 0.5 && !this.said) { this.said = true; this.say('...Okay. Nobody saw that. Lab, piggy. Now!', 'grimace'); }
          this.look(from.set(p.x + Math.sin(a) * d, p.y + lerp(1.1, 1.9, wide(t, 3.8)), p.z + Math.cos(a) * d), _b.copy(T).setY(p.y + 19), 58);
        },
      },
    ];
  }

  /** Snow off the board's edge as she stops. */
  spray(p, v, dt) {
    const { spray, lumps } = this.fx; spray.up.copy(UP); spray.depth = p.y - 0.02;
    for (let n = dt * 900 * v / 8; n > Math.random(); n--) {
      _a.set(p.x + (Math.random() - 0.5) * 1.3, p.y + 0.03, p.z + 0.12); _c.set((Math.random() - 0.5) * 3, 1 + 2.6 * Math.random(), v * (0.5 + 0.6 * Math.random()));
      if (Math.random() < 0.15) lumps.spawn(_a, _c, 0.008 + 0.018 * Math.random()); else if (Math.random() < 0.3) spray.spawn(_a, _c.multiplyScalar(0.55), 0.18 + 0.2 * Math.random(), 0.7 + 0.5 * Math.random()); else spray.spawn(_a, _c, 0.02 + 0.04 * Math.random(), 0.7 + 0.5 * Math.random());
    }
  }
  /** What was in the machine, coming down on them. */
  snowfall(dt, p) {
    const { spray } = this.fx; spray.up.copy(UP); spray.depth = p.y - 0.02;
    for (let n = dt * 130; n > Math.random(); n--) spray.spawn(_a.set(p.x + (Math.random() - 0.5) * 6, p.y + 3 + Math.random() * 1.5, p.z + (Math.random() - 0.5) * 6), _c.set(1 - Math.random(), -1 - Math.random(), Math.random()), 0.02 + 0.03 * Math.random(), 1.6);
  }

  /** The guy: clapping like the rest until there is a board in his chest. */
  guyPose(t, p, crowd) {
    const b = this.guy.back, scared = crowd.mood !== 'cheer', still = { y: -0.02, lean: -0.05, roll: 0, turn: 0, look: 0.35, tip: 0.1, face: 'calm', up: scared ? 1 : 0 };
    if (!b) return crowd.pose(p, t);
    const knock = Math.sin(Math.PI * Math.min(1, b)) * 0.32, step = smoothstep(b, 0, 1);
    p.at.copy(this.guyAt).addScaledVector(_s.set(-Math.sin(p.turn), 0, -Math.cos(p.turn)), 0.24 * step);
    return { ...still, lean: still.lean - knock, y: -0.05 - 0.1 * knock, face: scared || b < 1 ? 'gasp' : 'calm', L: V(0.20, 0.10, 0.27), R: V(-0.16, 0.42, 0.29), feet: [V(0.12, 0, 0.16), V(-0.13, 0, -0.24)], quick: 22 };
  }

  /** The board: under her feet, upright in her hand, or against the guy's chest. */
  board(dt) {
    const { pack, position: p, heading, model } = this.resort.walker, shot = this.i;
    if (shot < 3) { pack.position.set(p.x, p.y + 0.035, p.z); pack.quaternion.setFromAxisAngle(UP, heading); return; }
    (this.hand ??= model.getObjectByName('handR') ?? model.getObjectByName('hand.R')).getWorldPosition(_a);
    const out = _b.set(-Math.cos(heading), 0, Math.sin(heading));   // her right
    _c.copy(_a).addScaledVector(out, 0.07); _c.y += 0.02 + 0.10 * smoothstep(this.t, 1.9, 2.5);
    _s.crossVectors(UP, out); _m.makeBasis(UP, out, _s); _q.setFromRotationMatrix(_m); // nose up, base away from her
    this.guy.hold = this.given ? Math.min(1, this.guy.hold + dt * 7) : 0;
    const guy = this.crowd.people.at(-1), k = this.i > 3 ? 1 : this.guy.hold;
    if (k > 0) { _s.copy(guy.at).addScaledVector(_a.set(Math.sin(guy.turn), 0, Math.cos(guy.turn)), 0.27); _s.y += 1.06; _c.lerp(_s, k); _a.negate(); _m.makeBasis(UP, _a, _s.crossVectors(UP, _a)); _q.slerp(new THREE.Quaternion().setFromRotationMatrix(_m), k); _q.premultiply(new THREE.Quaternion().setFromAxisAngle(_a, 0.16 * k)); }
    pack.position.copy(_c); pack.quaternion.copy(_q);
  }

  update(dt) {
    dt = Math.min(dt, 0.05);
    const s = this.shots[this.i]; dt *= s.rate?.(this.t) ?? 1;
    this.time += dt; this.t += dt;
    s.go(Math.min(this.t, s.secs), dt);
    const { walker: w, village, lift, gondola } = this.resort;
    w.update(dt); this.board(dt);
    this.crowd.update(dt); this.machine.update(dt);
    village.update(dt, true); lift.update(dt); gondola.update(dt);
    if (this.i < 5) this.sound.clap(dt, this.crowd.mood === 'cheer' ? 1 : Math.max(0, 0.7 - this.crowd.since));
    if (this.t >= s.secs && !this.closing) this.next();
  }
}
