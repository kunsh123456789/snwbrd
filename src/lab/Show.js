import * as THREE from 'three';
import { STANCES } from './stances.js';
import { UP, PACE } from './Slap.js';

const HURRY = 1.5, FADE = 0.35, RUBS = 5;             // how briskly she goes, and s she rubs for
const BEHIND = -0.66;                                 // z behind the bench
const TIDY = { yaw: -Math.PI / 2 + 0.16, tilt: 0.16 };
const _a = new THREE.Vector3(), _b = new THREE.Vector3();
const smooth = THREE.MathUtils.smoothstep;
/** Where on the board she shows it: [from, to] along it, and the place for a part that would be in her way. The first that is free. */
const PLACES = [[0.38, 0.7, 'nose'], [-0.7, -0.38, 'tail'], [0.06, 0.2, 'middle']];

/** Asked for help: Lily gets off her stool, goes round behind the bench, waxes the first stretch of the board, and goes back while you do the rest. */
export class Show {
  constructor(lab) { this.lab = lab; this.on = false; }
  /** She is still showing it: the board is hers. */
  get teaching() { return this.on && this.phase !== 'back' && this.phase !== 'sit'; }

  start() {
    if (this.on) return;
    const { lab } = this, g = lab.guide, taken = (id) => lab.board.sockets.find((s) => s.id === id)?.part;
    const [from, to] = PLACES.find((p) => !taken(p[2])) ?? PLACES[0]; this.from = from; this.to = to; this.z = undefined;
    this.on = true; lab.press = lab.spin = null; lab.yawTo = lab.yaw + turn(TIDY.yaw - lab.yaw); lab.tiltTo = TIDY.tilt;
    g.getUp(); g.errand = true; this.enter('up', 'Up');
    const y = this.y0 = g.group.rotation.y, home = this.stool = g.group.position.clone(), front = home.clone().add(_a.set(Math.sin(y), 0, Math.cos(y)).multiplyScalar(UP.on));
    const x = lab.board.group.position.x - (from + to) / 2 + 0.2; // her right arm is over it
    this.path = new THREE.CatmullRomCurve3([front, new THREE.Vector3(home.x + 0.56, 0, 0.1), new THREE.Vector3(home.x + 0.42, 0, -0.62), new THREE.Vector3(home.x - 0.5, 0, BEHIND - 0.12), new THREE.Vector3(x, 0, BEHIND)], false, 'centripetal'); this.length = this.path.getLength(); this.gone = 0;
  }
  enter(phase, clip) { this.phase = phase; this.t = 0; if (clip) this.lab.guide.play(clip, true); }

  update(dt) {
    if (!this.on) return;
    const { lab } = this, g = lab.guide, was = this.t, t = this.t += dt;
    if (this.phase === 'up') {
      g.hang(smooth(t, 0.25, 0.65)); g.watch = lab.camera.position;
      if (t >= UP.time) this.enter('walk', 'Stomp');
    } else if (this.phase === 'walk' || this.phase === 'back') {
      const back = this.phase === 'back', way = back ? -1 : 1; g.watch = null; g.actions.Stomp.setEffectiveTimeScale(HURRY);
      this.gone = THREE.MathUtils.clamp(this.gone + way * dt * PACE * HURRY * smooth(t, 0, 0.25), 0, this.length); const u = this.gone / this.length;
      this.path.getPointAt(u, g.group.position); this.path.getTangentAt(u, _a).multiplyScalar(way);
      if (!back) g.group.position.addScaledVector(_b.set(Math.sin(this.y0), 0, Math.cos(this.y0)), -UP.on * (1 - Math.min(1, t / FADE))); // the clip hands over to the walk
      const end = back ? this.y0 : 0, k = back ? smooth(u, 0.14, 0) : smooth(u, 0.86, 1); this.face(Math.atan2(_a.x, _a.z), end, k, dt);
      if (Math.floor(t * HURRY / 0.5) !== Math.floor(was * HURRY / 0.5)) lab.sound.clunk(0.35);
      if (!back && u >= 1) { this.enter('rub'); g.stance = STANCES.waxing; lab.showing(); }
      if (back && u <= 0) { this.enter('sit', 'Up'); const up = g.actions.Up; up.time = UP.time; up.setEffectiveTimeScale(-1.1); g.group.rotation.y = this.y0; this.sat = g.group.position.clone(); }
    } else if (this.phase === 'rub') {
      g.group.rotation.y += turn(0 - g.group.rotation.y) * (1 - Math.exp(-9 * dt)); g.watch = t < 1 ? lab.block.position : t > RUBS - 0.9 ? lab.camera.position : lab.block.position;
      const u = smooth(t, 0.5, 1), z = (this.from + this.to) / 2 + (this.to - this.from) / 2 * Math.sin(6.6 * Math.max(0, t - 0.5)) * u, x = 0.045 * Math.sin(1.9 * t);
      if (t > 0.6) lab.waxed(this.z ?? z, z, 0); this.z = z; lab.blockAt(x, z);
      g.reach = { at: _b.copy(lab.block.position).add(STANCES.waxing.over).clone(), mix: smooth(t, 0, 0.4) };
      if (t > RUBS) this.done(true);
    } else { // sitting down again: the way she got up, backwards
      const k = Math.min(1, t / FADE); g.group.position.copy(this.sat).addScaledVector(_b.set(Math.sin(this.y0), 0, Math.cos(this.y0)), -UP.on * k); g.hang(1 - smooth(t, 0.1, 0.5));
      if (t > UP.time / 1.1) this.stop();
    }
  }
  /** Which way she faces: along her way, and at the end `to`. */
  face(along, to, k, dt) { const g = this.lab.guide.group, want = along + turn(to - along) * k; g.rotation.y += turn(want - g.rotation.y) * (1 - Math.exp(-10 * dt)); }

  /** That was it (`taught`), or you would rather get on with it. */
  done(taught = false) {
    if (!this.teaching) return; const g = this.lab.guide, early = this.phase === 'up'; g.stance = null; g.reach = null; if (early) return this.stop();
    this.enter('back', 'Stomp'); this.lab.shown(taught);
  }
  /** Everything back where it was, at once. */
  stop() {
    if (!this.on) return; const g = this.lab.guide, teaching = this.teaching; this.on = false; g.errand = false; g.stance = null; g.reach = null; g.actions.Up.setEffectiveTimeScale(1); g.actions.Stomp.setEffectiveTimeScale(1); g.sitDown(); if (teaching) this.lab.shown();
  }
}
const turn = (d) => Math.atan2(Math.sin(d), Math.cos(d));
