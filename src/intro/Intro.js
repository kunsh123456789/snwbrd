import * as THREE from 'three';
import { Lessons } from './Lessons.js';
import './intro.css';

const { smoothstep, smootherstep, lerp } = THREE.MathUtils;
const UP = new THREE.Vector3(0, 1, 0);
const SHOT = 2.7, OFF = 1.7;  // s: the opening swing round her, and when in it she drops in
const START_SPEED = 5;        // m/s
export const CALM = 8.5;      // m/s, above which the first slope starts to hold her back
const FROM = { round: 6.0, far: 2.7, high: 0.95 }; // where the swing begins: straight ahead of her, in the sun, close and low; it goes round by the side her chest faces
const el = (tag, cls, parent, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; parent?.append(e); return e; };
const _o = new THREE.Vector3(), _t = new THREE.Vector3(), _q = new THREE.Quaternion(), _m = new THREE.Matrix4();

/** The start of the game: Lily at the top of an easy slope, over the edge, and the controls one by one on the way down. */
export class Intro {
  constructor({ rider, tricks, camera, say, onOver, onHome, onLeave }) {
    Object.assign(this, { rider, tricks, camera, say, onOver, onHome, onLeave });
    this.on = false;
    this.t = 0;
    this.lessons = new Lessons(say);
    const card = this.card = el('div', null, document.body); card.id = 'lesson'; card.setAttribute('role', 'status');
    this.caps = el('span', 'caps', card); this.text = el('span', 'what', card); this.skipping = el('small', null, card, 'Enter skips the lessons'); card.addEventListener('click', () => { if (this.lessons.touch) this.skip(); });
    const b = el('button', null, document.body, 'Skip tutorial slope'); b.id = 'skip-slope'; b.type = 'button'; el('kbd', null, b, 'X'); // the key is for when the mouse is caught
    b.addEventListener('click', () => { b.blur(); onLeave(); });
  }

  /** She is standing at the top; the world waits for her until `OFF`. Unless she comes `flying`: then she is off at once, and there is no shot. */
  start(flying = false) {
    this.on = true; this.t = flying ? SHOT : 0; this.told = false;
    this.lessons.start();
    this.rider.calm = CALM;
    document.body.classList.add('in-intro');
    if (flying) this.dropIn(true);
  }
  /** Somewhere else now: another hill, the title, off the board in the village. */
  stop() {
    if (!this.on) return;
    this.on = false; this.rider.calm = 0;
    this.show(null);
    document.body.classList.remove('in-intro');
  }

  /** Nothing moves until she drops in. */
  get waiting() { return this.on && this.t < OFF; }
  get filming() { return this.on && this.t < SHOT; }

  /** 1 at the start of the shot, when the camera is close: her face gets the title's softer light. */
  get close() { return this.filming ? 1 - smoothstep(this.t, 0.8, SHOT) : 0; }

  skip() { if (this.filming || this.lessons.over) return; this.lessons.i = Infinity; this.over(); }
  over() { if (!this.told) { this.told = true; this.onOver(); } }

  /** `home`: she has reached the village. `riding`: she is on her board. */
  update(dt, home, riding) {
    if (!this.on) return;
    const before = this.t;
    this.t += Math.min(dt, 0.05); // building the hill takes a moment, and must not eat the shot
    if (before < OFF && this.t >= OFF) this.dropIn();
    if (this.filming) return this.show(null);
    if (home) { this.over(); this.stop(); return this.onHome(); }
    if (!riding) return this.show(null);
    if (this.meet) return this.show(null); // first who is who, then the keys
    this.lessons.update(dt, this.rider, this.tricks);
    if (this.lessons.over) { this.over(); return this.show(null); }
    this.show({ ...this.lessons.lesson, done: this.lessons.done, learnt: this.lessons.learnt, skip: true });
  }

  dropIn(flying = false) {
    const r = this.rider, s = r.state;
    r.body.setLinvel(_t.copy(s.forward).multiplyScalar(flying ? 7.5 : START_SPEED).addScaledVector(UP, flying ? 2.6 : 0), true);
    r.input.jump = !flying;
    this.say('That\'s me in front, piggy. You\'re right behind me. Keep up, here we go!', 'joy');
  }

  /** The chase camera has been set for this frame; until the shot is over, come round to it from in front of her. */
  film(pos) {
    if (!this.filming) return;
    const cam = this.camera, k = smootherstep(this.t, 0.35, SHOT);
    _o.copy(cam.position).sub(pos);
    const round = Math.atan2(_o.x, _o.z), far = Math.hypot(_o.x, _o.z), to = round < 0 ? round + 2 * Math.PI : round; // behind her is half a turn
    const a = lerp(FROM.round, to, k), d = lerp(FROM.far, far, k);
    cam.position.set(pos.x + Math.sin(a) * d, pos.y + lerp(FROM.high, _o.y, k), pos.z + Math.cos(a) * d);
    _m.lookAt(cam.position, _t.copy(pos).addScaledVector(UP, lerp(1.02, 0.8, k)), UP);
    cam.quaternion.slerpQuaternions(_q.setFromRotationMatrix(_m), cam.quaternion.clone(), smoothstep(k, 0.35, 1));
    cam.fov = lerp(42, cam.fov, k); cam.updateProjectionMatrix();
  }

  show(c) {
    this.card.classList.toggle('on', !!c);
    if (!c) return;                          // the words stay while it fades out
    const name = c.caps.join() + c.text;
    if (this.shown !== name) { this.shown = name; this.text.textContent = c.text; this.caps.replaceChildren(...c.caps.map((t) => { const k = el('kbd', null, null, t); el('i', null, k); return k; })); }
    c.caps.forEach((_, i) => { const k = this.caps.children[i]; k.style.setProperty('--done', c.done[i].toFixed(2)); k.classList.toggle('done', c.done[i] >= 1); });
    this.card.classList.toggle('learnt', !!c.learnt);
    this.skipping.hidden = !c.skip; if (this.lessons.touch) this.skipping.textContent = 'Tap here to skip the lessons';
  }
}
