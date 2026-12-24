import * as THREE from 'three';
import { Kit, picture } from '../resort/Kit.js';
import { TERRACE } from '../resort/runs.js';
import { Race, TRACK, KINDS, PAY, SWEET } from './race.js';
import { toy, keyKit, COLOURS } from './toys.js';

const el = (tag, cls, parent, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; parent?.append(e); return e; };
export const NTH = ['First', 'Second', 'Third', 'Fourth'], num = (n) => n.toLocaleString('en');
const HIGH = 1.3, BACK = 3.1, _v = new THREE.Vector3(), _w = new THREE.Vector3();

/** The toys on the street: draws the race, listens to his keys, and is the camera while it lasts. */
export class ToyRace {
  /** `ground(x, z)`: how high it is there, all in world metres. `onOver(place)`, `onQuit()`. */
  constructor({ scene, camera, input, ground, people, fx, calm, onOver, onQuit }) {
    Object.assign(this, { scene, camera, input, ground, people, fx, calm, onOver, onQuit, on: false }); this.group = new THREE.Group(); this.group.visible = false; scene.add(this.group);
    const r = this.root = el('section', null, document.body); r.id = 'toyrace'; r.setAttribute('aria-label', 'Toy race'); this.head = el('h2', null, r); const m = this.meter = el('div', 'spring', r); this.sweet = el('u', null, m); this.bar = el('i', null, m); this.sweet.style.left = `${SWEET[0] * 100}%`; this.sweet.style.width = `${(SWEET[1] - SWEET[0]) * 100}%`; this.word = el('p', null, r); this.word.setAttribute('role', 'status');
    const hold = (on) => (e) => { if (e.button) return; this.thumb = on; if (on) { e.preventDefault(); m.setPointerCapture(e.pointerId); } }; m.addEventListener('pointerdown', hold(true)); for (const n of ['pointerup', 'pointercancel']) m.addEventListener(n, hold(false));
  }
  get at() { return this.toys ? _w.set(this.race.me.x, this.toys[0].group.position.y, this.race.me.z + TERRACE.z) : this.group.position; }
  street() { // the line, the arch at the end, and what lies about: made the first time
    if (this.arch) return; const y = (z) => this.ground(0, z + TERRACE.z), w = TRACK.half + 0.55;
    const flag = (z, k) => { for (let i = 0; i < 12; i++) for (let j = 0; j < 2; j++) k.box([w * 2 / 12, 0.02, 0.22], (i + j) % 2 ? '#23151a' : '#f6efe4', { at: [-w + (i + 0.5) * w / 6, y(z) + 0.05, z + j * 0.22], vary: 0 }); };
    const k = new Kit(), z = TRACK.to; flag(TRACK.from + 0.45, k); flag(z, k); for (const s of [-1, 1]) for (let i = 0; i < 7; i++) k.cyl(0.075, 0.075, 0.4, i % 2 ? '#f6efe4' : '#c2332c', { at: [s * w, y(z) + 0.2 + i * 0.4, z], sides: 14 }); k.box([w * 2 + 0.3, 0.6, 0.08], '#c2332c', { at: [0, y(z) + 2.85, z] }); for (const s of [-1, 1]) k.ball(0.13, '#e9c04a', { at: [s * w, y(z) + 3.2, z], mat: 'metal', detail: 3 });
    this.arch = k.build(); const sign = picture(700, 90, 5.2, 0.55, (c, W, H) => { c.fillStyle = '#c2332c'; c.fillRect(0, 0, W, H); c.fillStyle = '#fff6e6'; c.font = '800 62px Unbounded, "Arial Black", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('FINISH', W / 2, H / 2 + 4); }); sign.position.set(0, y(z) + 2.85, z - 0.05); sign.rotation.y = Math.PI; this.arch.add(sign); this.group.add(this.arch);
    this.group.position.z = TERRACE.z;
  }
  start(kind) {
    this.street(); this.stop(); this.race = new Race(kind, { people: () => this.near }); this.race.on = (w, v) => this.news(w, v); this.near = []; this.t = 0; this.over = null; this.shake = 0; this.kind = kind;
    this.live = new THREE.Group(); this.group.add(this.live); this.toys = this.race.toys.map((o) => { const t = toy(o.kind, COLOURS[o.hue]); this.live.add(t.group); return t; });
    this.keys = this.race.keys.map(() => { const g = keyKit(new Kit(), 3.4).build({ receive: false }); this.live.add(g); return g; });
    const k = new Kit(); for (const p of this.race.lumps) k.ball(p.r * 1.08, '#eef2f6', { at: [p.x, this.ground(p.x, p.z + TERRACE.z) + p.r * 0.45, p.z], scale: [1, 0.85, 1], detail: 4, vary: 0.01 }); this.live.add(k.build());
    this.lamp = new THREE.PointLight('#ffd9a0', 0, 5, 1.8); this.live.add(this.lamp);
    this.on = true; this.thumb = false; this.group.visible = true; this.root.classList.add('on'); document.body.classList.add('racing-toys'); this.input.pressed.clear(); this.snap = true; this.tick = 0; this.last = 0; this.show();
  }
  stop() { if (this.live) { this.live.removeFromParent(); this.live.traverse((o) => { if (o.isMesh) o.geometry.dispose(); }); this.live = null; } this.on = false; this.group.visible = false; this.root.classList.remove('on'); document.body.classList.remove('racing-toys'); }
  news(what, v) {
    const { fx } = this;
    if (what === 'slip') { fx.all([{ name: 'metal', gain: 0.4, rate: 1.9 }, { name: 'zip', gain: 0.35, rate: 1.4 }]); this.say('The spring slipped. Wind it again.'); }
    else if (what === 'go') { fx.all([{ name: 'bell', gain: 0.16, rate: 1.6 }, { name: 'zip', gain: 0.25, rate: 1.1 }]); this.say(v ? 'Perfect start!' : '', 1.6); }
    else if (what === 'key') fx.all([{ name: 'bell', gain: 0.1, rate: 2 }, { name: 'tick', gain: 0.3, rate: 1.5 }, { name: 'tick', gain: 0.3, rate: 1.7, delay: 0.06 }]);
    else if (what === 'lump') { fx.play({ name: 'snow', gain: 0.55, rate: 1.1 }); this.shake = 0.6; } else if (what === 'person') { fx.all([{ name: 'metal', gain: 0.35, rate: 1.4 }, { name: 'cloth', gain: 0.4 }]); this.shake = 1; }
    else if (what === 'tin') fx.play({ name: 'metal', gain: 0.24, rate: 1.9 }); else if (what === 'ankle') this.onAnkle?.(v);
    else if (what === 'over') { this.over = 0; const p = PAY[v - 1]; this.say(`${NTH[v - 1]}${p ? `: ${num(p)} points` : ''}`, 9); fx.all(v < 4 ? [0, 4, 7, 12].slice(0, 5 - v).map((n, i) => ({ name: 'bell', gain: 0.15, rate: 1.3 * 2 ** (n / 12), delay: i * 0.11 })) : [{ name: 'wood', gain: 0.4, rate: 0.7 }]); }
  }
  say(text, long = 2.2) { this.word.textContent = text; this.told = long; }
  /** Before the village moves on: his keys are for the toy now. */
  keysOf() { if (!this.on) return; const { input } = this; if (input.consume('KeyE')) this.quit(); for (const k of ['KeyQ', 'KeyP', 'KeyY', 'KeyM', 'KeyU', 'Space']) input.consume(k); }
  quit() { if (this.over === null) { this.over = 99; this.onQuit(); } }
  update(dt) {
    if (!this.on) return; const { race, input, camera } = this, me = race.me; this.t += dt;
    this.near = this.people().filter((p) => Math.abs(p.x) < TRACK.half + 1 && p.z > TRACK.from - 2 && p.z < TRACK.to + 2);
    const pad = navigator.getGamepads?.().find((g) => g && g.connected), stick = pad && Math.abs(pad.axes[0]) > 0.2 ? pad.axes[0] : 0, hold = input.has('Space') || this.thumb || !!pad?.buttons[0]?.pressed;
    // down the valley with +x on her left hand: his right is -x
    for (let left = Math.min(dt, 0.1); left > 1e-4; left -= 1 / 60) race.update(Math.min(left, 1 / 60), { steer: -(stick || input.side()), hold });
    const winding = race.phase === 'wind' ? hold && race.gauge > 0 : me.wind; if (winding && (this.tick -= dt) <= 0) { this.tick = 0.075 - 0.03 * (race.phase === 'wind' ? race.gauge : me.spring); this.fx.play({ name: 'tick', gain: 0.22, rate: 1 + (race.phase === 'wind' ? race.gauge : me.spring) }); }
    else if (!winding && me.v > 0.5 && race.phase === 'go' && (this.tick -= dt) <= 0) { this.tick = 0.42 / Math.max(1, me.v); this.fx.play({ name: 'tick', gain: 0.07, rate: 0.7 + 0.08 * me.v }); }
    race.toys.forEach((o, i) => {
      const { group, key } = this.toys[i], y = this.ground(o.x, o.z + TERRACE.z), ahead = this.ground(o.x, o.z + 0.4 + TERRACE.z), a = o.spin * 9, go = Math.min(1, o.v / 3), calm = this.calm() ? 0.3 : 1; o.spun = Math.max(0, o.spun - dt * 1.7);
      const kick = o.spun ? Math.sin((1 - o.spun) * Math.PI * 2) * o.spun : 0; group.position.set(o.x, y + 0.012 + 0.018 * go * Math.abs(Math.sin(a)) * calm + 0.12 * o.spun * (1 - o.spun) * 4, o.z); group.rotation.set(-Math.atan2(ahead - y, 0.4), Math.atan2(o.side, Math.max(2.5, o.v)) + kick * 1.1, 0.07 * go * Math.sin(a) * calm + 0.4 * kick, 'YXZ');
      key.rotation.y = o.wind || (race.phase === 'wind' && i === 0) ? -(i ? this.t * 9 : race.phase === 'wind' ? race.gauge * 14 : o.spring * 14) : (key.rotation.y + dt * (o.spring > 0 ? 7 : 0));
    });
    race.keys.forEach((k, i) => { const g = this.keys[i], out = race.t < k.got; g.visible = !out; g.position.set(k.x, this.ground(k.x, k.z + TERRACE.z) + 0.16 + 0.05 * Math.sin(this.t * 3 + i), k.z); g.rotation.y = this.t * 2.4 + i; });
    this.lamp.position.set(me.x, this.toys[0].group.position.y + 1.3, me.z - 0.6); this.lamp.intensity = 5;
    // the camera: low behind it, on the snow, and never under it
    this.shake = Math.max(0, this.shake - dt * 3); const z = me.z - BACK - 0.1 * me.v, x = me.x * 0.82; _v.set(x, Math.max(this.ground(x, z + TERRACE.z), this.toys[0].group.position.y) + HIGH, z + TERRACE.z); const eye = this.eye ??= new THREE.Vector3(); if (this.snap) eye.copy(_v); else eye.lerp(_v, 1 - Math.exp(-9 * dt)); this.snap = false; camera.position.copy(eye);
    if (this.shake && !this.calm()) camera.position.y += 0.035 * this.shake * Math.sin(this.t * 60); camera.up.set(0, 1, 0); _w.set(me.x * 0.92, this.toys[0].group.position.y + 0.18, me.z + 3.6 + TERRACE.z); camera.lookAt(_w); if (camera.fov !== 62) { camera.fov = 62; camera.updateProjectionMatrix(); }
    if (this.over !== null && this.over < 90) { this.over += dt; if (this.over > 2.8) { this.over = 99; this.onOver(me.place); } }
    if (this.told > 0) this.told -= dt; this.show();
  }
  show() {
    const { race } = this, me = race.me, wind = race.phase === 'wind', full = wind ? race.gauge : me.spring; this.root.dataset.phase = race.phase; this.bar.style.width = `${full * 100}%`; this.root.classList.toggle('low', !wind && full < 0.22); this.sweet.hidden = !wind;
    const head = race.phase === 'over' ? KINDS[this.kind].name : wind ? 'Wind it up' : `${NTH[race.place - 1]} of four`; if (this.head.textContent !== head) this.head.textContent = head;
    const wound = this.input.touch ? 'Wind' : 'Space', text = this.told > 0 ? null : wind ? (race.wound ? 'Let go in the bright part' : `Hold ${wound}`) : me.spring <= 0.02 || me.wind ? `Hold ${wound} to wind it again` : this.input.touch ? 'Slide your left thumb to steer. Golden keys wind it up' : 'A and D steer. Golden keys wind it up. E leaves'; if (text !== null && this.word.textContent !== text) this.word.textContent = text;
  }
}
