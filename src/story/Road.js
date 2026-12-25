import * as THREE from 'three';
import { Hands, GRIPS, facing } from './Hands.js';
import { ChoiceBox } from './ChoiceBox.js';
import { Ride, TOP, DARK, DARK_FOR, CAMP } from './Ride.js';
import { ROAD } from './backroad.js';
import { oldBoard, binding, ninth, frozenGlove, camp } from './old.js';
import { HEAD } from '../render/air.js';
import { outline } from '../wardrobe/painted.js';
import './road.css';

const { smoothstep: ease, lerp, clamp } = THREE.MathUtils, V = (x, y, z) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0);
const _a = V(), _b = V(), _c = V(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler();
const HIGH = 1.44, FOOT = 0.27, SHIN = 0.42, THIGH = 0.43;  // m: his eyes over the board, how far each foot is from its middle, and his legs
const GONE = 640;                                       // where the other track leaves the road
const PAW = [[-0.075, 0, 0.26], [0, -0.03, 0.31], [0.075, 0, 0.26], [-0.12, 0.25, 0.1], [-0.042, 0.31, 0.11], [0.042, 0.31, 0.11], [0.12, 0.25, 0.1]]; // one foot of whatever made the other track: the prints in the snow are all of one shape, so it is made of several: across, along, how big
const turnTo = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));

/** Down the old road without her: everything is seen with his own eyes. Ride.js says how he rides; this is what he sees and hears, from the straps to the light in the trees. */
export class Road {
  /** `hill`: { slope, bumps, map, terrain, fx }. `view`: the rider view, which the snow looks up its board in. `box`: where Lily's words go. `onDone()`: he has the part, and the light has found him. */
  constructor({ scene, camera, hill, view, headlamp, fx, box, input, calm, onDone }) { Object.assign(this, { scene, camera, hill, view, headlamp, fx, box, input, calm, onDone }); this.on = false; this.sky = 'night'; }

  build() {
    if (this.group) return; const g = this.group = new THREE.Group(), mat = (color, roughness = 0.9) => new THREE.MeshStandardMaterial({ color, roughness });
    this.body = new THREE.Group(); g.add(this.body); this.board = oldBoard(); this.board.position.y = 0.026; this.body.add(this.board); this.feet = [1, -1].map((s) => { const f = new THREE.Group(), b = binding(); b.position.y = 0.026; f.add(b); f.position.z = s * FOOT; f.rotation.y = s > 0 ? -0.26 : 0.1; f.straps = b; this.body.add(f); const parts = boot(mat); f.add(...parts); parts.forEach(outline); return f; });
    const cloth = mat('#5d6072'), bar = (r0, r1, l) => { const geo = new THREE.CylinderGeometry(r1, r0, l, 18, 5).translate(0, l / 2, 0), m = new THREE.Mesh(geo, cloth), o = new THREE.Group(); m.castShadow = true; o.add(m); outline(m); this.body.add(o); return o; }, ball = (r) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12), cloth); m.castShadow = true; this.body.add(m); return m; };
    this.legs = [1, -1].map(() => ({ shin: bar(0.075, 0.074, SHIN), knee: ball(0.088), thigh: bar(0.078, 0.098, THIGH) })); this.coat = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 14), mat('#4a5a68')); this.coat.scale.set(0.14, 0.1, 0.17); this.coat.castShadow = true; this.body.add(this.coat);
    this.hands = new Hands(); this.hands.group.visible = true; this.rig = new THREE.Group(); this.rig.add(this.hands.group); g.add(this.rig);
    this.head = new THREE.Object3D(); g.add(this.head);
    this.camp = camp(); this.part = ninth(); this.glove = frozenGlove(); g.add(this.camp, this.part, this.glove);
    const dot = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), r = x.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.12, 'rgba(255,246,225,.9)'); r.addColorStop(0.35, 'rgba(255,226,170,.22)'); r.addColorStop(1, 'rgba(255,220,160,0)'); x.fillStyle = r; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
    this.beacon = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, color: new THREE.Color(4, 3.6, 2.8), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); this.beacon.visible = false; g.add(this.beacon);
    this.choices = new ChoiceBox(() => this.pick()); this.tip = document.createElement('p'); this.tip.id = 'road-tip'; this.tip.textContent = ROAD.bend; document.body.append(this.tip);
    this.glows = new Set(); this.body.traverse((o) => { const m = o.material; if (m?.isMeshStandardMaterial && !m.vertexColors) { m.emissive.copy(m.color); m.emissiveMap = m.map; this.glows.add(m); } }); // his own lamp is too close to him to light what he looks at
    g.traverse((o) => { if (o.isMesh) o.frustumCulled = false; });
  }

  start() {
    this.build(); this.on = true; this.scene.add(this.group); this.ride = new Ride(this.hill.terrain); Object.assign(this, { phase: 'straps', t: 0, tries: 0, look: { yaw: 0, pitch: 0, idle: 9 }, eyeYaw: null, pitch: -1.02, roll: 0, sky: 'night', cut: 0, lit: 1, steps: null, path: [], line: null, breath: 1, cough: 0.6, took: 0, ended: false, called: false, clicked: 0, slipped: false, started: false, dark: false, putt: 0, next: null, high: 0.86, shown: 0, burst: 0 }); // all of it, or a second time he waits for her voice for ever
    this.feet[0].straps.open(1); this.feet[1].straps.open(0);
    const { terrain, slope, bumps } = this.hill, at = (x, s, o) => { bumps.point(x, s, o.position); bumps.normal(x, s, this.hill.map.sample(x, s, {}), _a); o.quaternion.setFromRotationMatrix(this.basis(0, _a)); return o; }, c = terrain.centre(CAMP);
    at(c, CAMP + 1.2, this.camp); at(c - 0.34, CAMP + 0.42, this.part); this.part.position.y += 0.1; this.part.quaternion.multiply(facing(0.5, 0.1, 0.12)); this.partAt = this.part.position.clone(); this.partTurn = this.part.quaternion.clone(); at(c - 0.02, CAMP + 0.62, this.glove); this.glove.position.y += 0.075; this.glove.quaternion.multiply(facing(-0.9, 0.05, 0.1)); this.part.visible = this.glove.visible = this.camp.visible = true;
    document.body.classList.add('on-road'); this.ask(ROAD.straps[0], 1.2);
  }
  stop() { if (!this.on) return; this.on = false; this.group.removeFromParent(); this.choices.show(null); this.tip.classList.remove('on'); this.box.show(null); this.box.root.classList.remove('recalled'); document.body.classList.remove('on-road'); HEAD.value[3] = 0; this.camera.near = 0.3; this.camera.updateProjectionMatrix(); }

  /** What he can do about it, in `wait` s. */
  ask(text, wait = 0) { this.next = { text, wait }; }
  pick() {
    if (!this.choices.on || !this.on) return; this.choices.show(null); this.fx.play({ name: 'click', gain: 0.3 }); const { fx } = this;
    if (this.phase === 'straps') { this.t = 0; this.tries++; this.phase = 'strapping'; fx.all([{ name: 'cloth', gain: 0.4 }, { name: 'ratchet', gain: 0.35, delay: 0.9 }]); }
    else if (this.phase === 'gate') { this.phase = 'ride'; this.t = 0; this.ride.v = 1.6; fx.all([{ name: 'snow', gain: 0.6 }, { name: 'cloth', gain: 0.4 }]); }
    else if (this.phase === 'camp') { this.phase = 'take'; this.t = 0; fx.play({ name: 'cloth', gain: 0.5 }); }
  }
  say(text, left = 2.6, recalled = false) { this.line = { text, shown: 0, left, recalled }; this.box.root.classList.toggle('recalled', recalled); }

  /** The board's axes when it points at `way` on snow that faces `n`. */
  basis(way, n) { const { slope } = this.hill; _b.set(Math.sin(way), 0, 0).addScaledVector(slope.downhill, Math.cos(way)); _b.addScaledVector(n, -_b.dot(n)).normalize(); _c.crossVectors(n, _b); return _m.makeBasis(_c, n, _b); }

  /** `keys`: { steer, knees, brake }. `turn`: pixels the mouse has moved. */
  update(dt, keys, turn) {
    if (!this.on) return; this.t += dt; const { ride, fx, phase } = this; dt = Math.min(dt, 0.05);
    if (this.next && (this.next.wait -= dt) <= 0) { this.choices.show([{ text: this.next.text, act: true }]); this.next = null; } if (this.input.consume('Mouse0')) this.pick();
    if (this.line) { const l = this.line; l.shown = Math.min(l.text.length, l.shown + 30 * dt); if (l.shown >= l.text.length && (l.left -= dt) <= 0) this.line = null; } this.box.show(this.line && { who: 'Lily', ...this.line });
    if (phase === 'strapping') this.strap(); if (phase === 'heard' && this.t > 1.1 && !this.called) { this.called = true; this.say(ROAD.behind[0], 2.2); this.ask(ROAD.go, 3.4); this.phase = 'gate'; }
    if (phase === 'ride') { ride.update(dt, keys); for (const e of ride.take()) this.happen(e); this.lamp(dt); this.other(); }
    if (phase === 'take') this.taking(dt); if (phase === 'found') this.found(dt);
    this.tip.classList.toggle('on', phase === 'ride' && ride.tip > 0);
    this.stand(dt); this.see(dt, turn, keys); this.hear(dt);
  }

  // ---------------------------------------------------------------- what happens
  strap() { // the first time it slips off
    const { fx, tries, t } = this, [a, b] = this.feet[0].straps.straps, done = tries > 1, u = ease(t, 0.5, 1.5); this.feet[0].straps.open(done ? 1 - ease(t, 1.5, 2.3) : 1, done ? 1 - u : 1 - 0.8 * u * (1 - ease(t, 1.62, 1.8)));
    if (!done && t > 1.65 && !this.slipped) { this.slipped = true; fx.all([{ name: 'ratchet', gain: 0.5, rate: 1.4 }, { name: 'slap', gain: 0.2, rate: 1.8, delay: 0.05 }]); } if (!done && t > 2.5) { this.phase = 'straps'; this.ask(ROAD.straps[1], 0.3); }
    if (done && !this.clicked && t > 1.45) { this.clicked = 1; fx.all([0, 0.09, 0.19].map((delay) => ({ name: 'click', gain: 0.6, rate: 1.2, delay }))); } if (done && this.clicked === 1 && t > 2.25) { this.clicked = 2; fx.all([0, 0.1, 0.18].map((delay) => ({ name: 'click', gain: 0.6, rate: 1.35, delay }))); } if (done && t > 3) { this.phase = 'heard'; this.t = 0; }
  }
  happen(e) {
    const { fx, ride } = this;
    if (e === 'slip') { this.say(ROAD.recall, 1.7, true); fx.all([{ name: 'scrape', gain: 0.6, rate: 0.8 }, { name: 'whoosh', gain: 0.25, rate: 1.5 }]); this.breath = 0; }
    if (e === 'saved') fx.play({ name: 'snow', gain: 0.6, rate: 0.9 }); if (e === 'hit') fx.all([{ name: 'wood', gain: 0.8, rate: 0.7 }, { name: 'crack', gain: 0.35 }]);
    if (e === 'fall') { this.line = null; this.burst = 4; fx.all([{ name: 'thud', gain: 0.8, rate: 0.8 }, { name: 'land', gain: 0.7 }, { name: 'cloth', gain: 0.6, delay: 0.1 }, { name: 'snow', gain: 0.6, delay: 0.3 }]); } if (e === 'up') fx.play({ name: 'cloth', gain: 0.5 });
    if (e === 'there') { this.phase = 'camp'; this.t = 0; this.line = null; this.ask(ROAD.take, 2.8); }
  }
  /** It goes out by itself, and comes back by itself. */
  lamp(dt) {
    const { ride, fx } = this; if (!this.cut && ride.s > DARK) { this.cut = 0.001; fx.play({ name: 'click', gain: 0.35, rate: 0.7 }); } if (!this.cut || this.cut > 90) { this.lit = 1; return; }
    this.cut += dt; const c = this.cut; this.lit = c < 0.5 ? (Math.sin(c * 70) > -0.1 ? 1 : 0.15) : c < 0.5 + DARK_FOR ? 0 : c < 0.8 + DARK_FOR ? (Math.sin(c * 60) > 0.2 ? 1 : 0) : 1; if (!this.lit) this.sky = 'mist'; // and the fog has come up when he can see again
    if (c > 1 && !this.steps) { this.walked(); } if (c > 0.8 + DARK_FOR) { this.cut = 99; fx.play({ name: 'click', gain: 0.35, rate: 0.9 }); }
  }
  /** Big, round, a long way apart: from behind him, right beside his own track, and on ahead of him until they leave the road. */
  walked() {
    const { terrain } = this.hill, { ride } = this, s0 = ride.s, off = 1.15, side = ride.x > terrain.centre(s0) ? -1 : 1, x = (q) => { if (q <= s0) { const p = this.path.findLast((o) => o.s <= q) ?? this.path[0]; return p.x + side * off; } const k = ease(q, s0, s0 + 25), c = lerp(ride.x + side * off, terrain.centre(q) + side * 1.5, k); return c + side * 0.42 * Math.max(0, q - GONE); };
    this.steps = []; for (let q = s0 - 19, i = 0; q < GONE + 22; q += 0.92, i++) this.steps.push({ s: q, x: x(q) + (i % 2 ? 0.17 : -0.17), way: Math.atan2(x(q + 1) - x(q), 1) });
  }
  other() {
    const { ride } = this; if (!this.path.length || ride.s - this.path.at(-1).s > 0.5) this.path.push({ s: ride.s, x: ride.x }); if (!this.steps) return; const { field } = this.hill.fx; let n = 0;
    for (const o of this.steps) if (!o.on && Math.abs(o.s - ride.s) < 18 && n++ < 7) { o.on = true; for (const [u, v, r] of PAW) field.queue(o.x + u * Math.cos(o.way) + v * Math.sin(o.way), o.s - u * Math.sin(o.way) + v * Math.cos(o.way), Math.sin(o.way), Math.cos(o.way), [0, 0, 0, 1], r); }
  }
  /** Down to it, into his hand, up before his eyes. */
  taking() { const { t, fx } = this; if (t > 0.95 && !this.took) { this.took = 1; fx.all([{ name: 'snow', gain: 0.5 }, { name: 'metal', gain: 0.25, rate: 0.6 }]); } if (t > 4.6) { this.phase = 'found'; this.t = 0; } }
  /** High above it starts at last, and comes down looking for him. */
  found(dt) {
    const { t, fx, hill } = this, { terrain, bumps } = hill; if (!this.started) { this.started = true; fx.all([0, 0.4, 0.75].map((delay, i) => ({ name: 'buzz', gain: 0.1 + 0.05 * i, rate: 0.5 + 0.1 * i, delay }))); }
    if (t > 1.1 && (this.putt = (this.putt ?? 0) - dt) <= 0) { const near = ease(t, 1, 8.5); this.putt = 0.13; fx.play({ name: 'buzz', gain: 0.05 + 0.16 * near, rate: 0.62 + 0.12 * Math.sin(t * 2.1) }); }
    if (t > 2 && !this.dark) { this.dark = true; fx.play({ name: 'click', gain: 0.4, rate: 0.8 }); } // his own he switches off
    const u = ease(t, 1.6, 8.8), s = CAMP - lerp(135, 34, u), p = bumps.point(terrain.centre(s), s, _a); p.y += 1.1; const on = ease(t, 1.5, 2.1), sweep = 0.62 * Math.sin(t * 1.15 + 0.5) * (1 - 0.8 * ease(t, 6.4, 8.6)); this.beacon.visible = on > 0; this.beacon.position.copy(p);
    const to = _b.copy(this.camera.position).sub(p); to.y -= 1.2; const far = to.length(); to.normalize().applyAxisAngle(UP, sweep); const straight = ease(Math.abs(sweep), 0.5, 0.0); this.beacon.scale.setScalar(on * (2.2 + 8 * straight)); this.beacon.material.opacity = 0.35 + 0.65 * straight;
    HEAD.value.set([p.x, p.y, p.z, on * 8, to.x, to.y, to.z, 0]); this.glare = on * straight * ease(far, 90, 30); if (t > 9 && !this.ended) { this.ended = true; this.onDone(); }
  }

  // ---------------------------------------------------------------- where he is
  stand(dt) {
    const { hill, ride, view } = this, { slope, bumps, map } = hill, st = view.rider.state, g = view.group, n = _a; map.sample(ride.x, ride.s, st.snow); bumps.normal(ride.x, ride.s, st.snow, n); st.groundNormal.copy(n);
    slope.surfacePoint(ride.x, ride.s, g.position).addScaledVector(slope.normal, bumps.height(ride.x, ride.s, st.snow) + 0.02); g.quaternion.setFromRotationMatrix(this.basis(ride.way, n)); st.velocity.copy(_b).multiplyScalar(ride.v); st.forward.copy(_b); st.lead.copy(_b); st.right.copy(_c).negate(); st.up.copy(n);
    g.quaternion.multiply(_q.setFromAxisAngle(V(0, 0, 1), -0.75 * ride.lean)); st.position.copy(g.position); st.rotation.copy(g.quaternion); Object.assign(st, { speed: ride.v, grounded: !(ride.down > 1.4), groundDistance: 0, stance: 1, lean: -ride.lean, edge: -ride.lean, skid: 0, scrub: 2.2 * Math.abs(ride.edge) * (1 - ride.skill) + (this.phase === 'ride' ? 2 * ride.tip : 0) });
    if (this.burst) { hill.fx.spray.burst(g, st, this.burst); this.burst = 0; }
    this.body.position.copy(g.position); this.body.quaternion.copy(g.quaternion);
  }
  see(dt, turn, keys) {
    const { ride, look, camera: cam, phase, t } = this, calm = this.calm(), k = (r) => 1 - Math.exp(-r * dt), skill = ride.skill, time = this.time = (this.time ?? 0) + dt, riding = phase === 'ride';
    // where he looks: at his own feet at first. The mouse turns his head, and it comes back to the road by itself
    if (turn.x || turn.y) { look.yaw = clamp(look.yaw - turn.x * 0.0036, -2.95, 2.95); look.pitch = clamp(look.pitch - turn.y * 0.003, -0.8, 0.7); look.idle = 0; } else if ((look.idle += dt) > 0.7) { const b = 1 - k(2.4); look.yaw *= b; look.pitch *= b; }
    const pit = phase === 'straps' || phase === 'strapping' ? -1.08 : phase === 'heard' || phase === 'gate' ? -0.22 : riding ? lerp(-0.7, -0.2, ease(ride.s, 40, 330)) - 0.25 * ease(ride.tip, 0, 0.7) : phase === 'camp' ? lerp(-0.1, -0.62, ease(t, 0.7, 2.2)) : phase === 'take' ? lerp(-0.95, -0.34, ease(t, 1.0, 2.0)) : lerp(-0.3, 0.06, ease(t, 0.9, 1.9));
    this.pitch += (pit - this.pitch) * k(phase === 'gate' ? 2.4 : 3.6); const back = phase === 'found' ? ease(t, 0.7, 2.2) : 0; this.eyeYaw = this.eyeYaw === null ? ride.way : this.eyeYaw + turnTo(this.eyeYaw, ride.way) * k(lerp(4, 9, skill));
    const low = phase === 'straps' || phase === 'strapping' ? 0.5 : phase === 'camp' ? 0.2 * ease(t, 1, 2) : phase === 'take' ? 0.62 * ease(t, 0, 0.8) * (1 - ease(t, 1.3, 2.2)) : 0.3 * (1 - skill) * +riding + 0.36 * ride.low; this.high += (HIGH - low - this.high) * k(7);
    const roll = riding ? (calm ? 0.3 : 1) * (0.5 * ride.lean + 0.075 * ride.wobble + ride.side * 0.5 * ease(ride.tip, 0, 1) * (1 + 0.25 * Math.sin(time * 9))) : 0; this.roll += (roll - this.roll) * k(9);
    const p = _a.set(-0.03, 0, 0.0).applyQuaternion(this.body.quaternion).add(this.body.position), up = _b.set(0, 1, 0).applyQuaternion(this.body.quaternion).lerp(UP, 0.5).normalize(); let high = this.high, spin = 0, dip = 0;
    if (ride.down > 0) { const u = 2.5 - ride.down, d = ease(u, 0, 0.45) * (1 - ease(u, 1.5, 2.4)); high = lerp(high, 0.34, d); spin = calm ? 0 : ride.side * Math.PI * 2 * ease(u, 0, 0.85); dip = -0.5 * d; }
    const breath = calm ? 0 : 0.006 * Math.sin(time * lerp(5.2, 2.6, skill)); p.addScaledVector(up, high + breath + (riding && !calm ? 0.01 * ride.wobble : 0)); if (phase === 'take') p.addScaledVector(_c.set(0, 0, 1).applyQuaternion(this.body.quaternion), 0.16 * ease(t, 0, 0.8) * (1 - ease(t, 1.3, 2.2)));
    const yaw = this.eyeYaw + look.yaw + back * 2.95 * (1 - 0.0) + (riding ? 0.05 * ride.wobble * (calm ? 0 : 1) : 0), fall = this.hill.slope.angle, pitch = clamp(this.pitch + dip + look.pitch - fall * 0.72 * Math.cos(yaw), -1.45, 1.1), c = Math.cos(pitch);
    cam.position.copy(p); cam.up.copy(UP); _m.lookAt(p, _c.set(Math.sin(yaw) * c, Math.sin(pitch), Math.cos(yaw) * c).add(p), UP); cam.quaternion.setFromRotationMatrix(_m).multiply(_q.setFromEuler(_e.set(0, 0, -(this.roll) + spin))); const fov = 72 + (calm ? 0 : 10 * ease(ride.v, 6, 18)); if (Math.abs(cam.fov - fov) > 0.05) { cam.fov += (fov - cam.fov) * k(4); cam.updateProjectionMatrix(); } cam.updateMatrixWorld();
    const own = this.lit * (this.dark ? 0 : 1); for (const m of this.glows) m.emissiveIntensity = 0.05 + 0.4 * own;
    const near = ['straps', 'strapping', 'take', 'found'].includes(phase) ? 0.06 : 0.3; if (cam.near !== near) { cam.near = near; cam.updateProjectionMatrix(); } // so close to his own knees
    this.limbs(dt, yaw, up); const way = cam.getWorldDirection(_c); this.head.position.copy(cam.position).addScaledVector(UP, -0.08); this.head.quaternion.identity(); this.head.updateMatrixWorld();
    if (phase !== 'found' || !this.dark) { this.headlamp.update(dt, this.lit > 0.05, this.head, way, 1, 0); HEAD.value[3] *= this.lit * lerp(1.05, 0.42, ease(-pitch, 0.5, 1.2)); } else this.headlamp.update(dt, false, null, way, 0, 0), this.found(0); this.headlamp.beam.visible = this.headlamp.bulb.visible = false;
  }
  /** Knees, and arms that he cannot keep still. */
  limbs(dt, yaw, up) {
    const { ride, body, phase, t, time, hands, rig, camera: cam } = this, inv = _q.copy(body.quaternion).invert(), eye = _a.copy(cam.position).sub(body.position).applyQuaternion(inv).clone(), bent = clamp((HIGH - this.high) / 0.5, 0, 1), hip = V(eye.x + 0.13 + 0.42 * bent, eye.y - 0.62 + 0.14 * bent, eye.z - 0.04 - 0.16 * bent), fall = ride.down > 0.4; hip.y = Math.max(0.3, hip.y);
    this.legs.forEach((l, i) => {
      const s = i ? -1 : 1, foot = V(0.045, 0.2, s * FOOT), top = V(hip.x, hip.y, hip.z + s * 0.09), d = top.clone().sub(foot), far = Math.min(d.length(), SHIN + THIGH - 0.004), a = (SHIN * SHIN - THIGH * THIGH + far * far) / (2 * far), h = Math.sqrt(Math.max(0, SHIN * SHIN - a * a)), dir = d.normalize(), pole = V(lerp(-1, s > 0 ? -1 : -0.3, bent), 0.1, s * lerp(0.45, 0.9, bent)); pole.addScaledVector(dir, -pole.dot(dir)).normalize();
      const knee = foot.clone().addScaledVector(dir, a).addScaledVector(pole, h), lay = (m, from, to) => { m.position.copy(from); m.quaternion.setFromUnitVectors(UP, to.clone().sub(from).normalize()); }; lay(l.shin, foot, knee); lay(l.thigh, knee, top); l.knee.position.copy(knee);
    }); this.coat.position.set(hip.x + 0.05, hip.y + 0.06, hip.z);
    rig.position.copy(cam.position); rig.quaternion.copy(facing(this.eyeYaw + Math.PI)); const { left, right } = hands, shake = 1 - ride.skill, w = (f, p) => Math.sin(time * f + p), riding = phase === 'ride'; hands.group.visible = !fall;
    if (phase === 'straps' || phase === 'strapping') { // one on either side of his front boot
      const [ankle, lever] = this.feet[0].straps.straps, u = phase === 'strapping' ? t : 0, done = this.tries > 1, on = phase === 'strapping' ? ease(u, 0, 0.45) : 0, jump = !done && phase === 'strapping' ? ease(u, 1.62, 1.75) * (1 - ease(u, 1.9, 2.5)) : 0, j = 0.0045 * (this.calm() ? 0.4 : 1);
      for (const h of hands.both) { const s = h.side, over = phase === 'strapping' ? ease(u, 0.5, 1.5) : 0, target = V(lerp(0.03, -0.055, done ? ease(u, 1.55, 1.75) : 0), lerp(0.2, 0.17, over), FOOT + (s < 0 ? 0.13 - 0.0 * over : -0.13)); target.x += s * 0; target.y += 0.14 * (1 - on) + 0.07 * jump; target.x += 0.16 * (1 - on); target.x += j * w(31, s) + j * w(47, 2 * s); target.y += j * w(37, s + 1); this.reach(h, target); h.pose(GRIPS.hold, 0.3); }
      return;
    }
    if (phase === 'take' || phase === 'found') { this.holding(dt); return; }
    this.arms = (this.arms ?? 0) + (+riding - (this.arms ?? 0)) * 0.06; const rest = 0.2 * (1 - this.arms), flail = riding ? 0.25 + shake : 0.15, tip = riding ? ride.tip : 0, amp = (this.calm() ? 0.35 : 1) * (0.075 * flail + 0.12 * tip);
    const L = V(-0.4 + 0.5 * amp * w(4.1, 0), -0.4 - rest + amp * w(5.3, 1) + 0.1 * tip * -ride.side - 0.05 * ride.lean, -0.5 + 0.5 * amp * w(3.1, 2)), R = V(0.42 + 0.5 * amp * w(4.7, 3), -0.43 - rest + amp * w(4.9, 0.3) + 0.1 * tip * ride.side + 0.05 * ride.lean, -0.44 + 0.5 * amp * w(3.6, 1)); for (const v of [L, R]) v.x *= Math.min(1, 0.55 + 0.45 * cam.aspect);
    left.put(L, facing(0.5 + 0.3 * amp * w(3, 1), 0.25 + 1.5 * amp * w(4.4, 0), 0.3), V(-0.3, -0.7, 0.3), true); right.put(R, facing(-0.7 + 0.3 * amp * w(3.4, 0), 0.2 + 1.5 * amp * w(5.1, 2), -0.3), V(0.33, -0.72, 0.34), true); for (const h of hands.both) h.pose(tip > 0.1 ? GRIPS.flat : GRIPS.loose, 0.2);
  }
  /** A hand to a point in the board's own axes, coming from above and from his side of it. */
  reach(h, at) { const { body, rig } = this, world = at.applyQuaternion(body.quaternion).add(body.position), q = rig.quaternion.clone().invert(), p = world.sub(rig.position).applyQuaternion(q), elbow = V(h.side * 0.64, -0.16, 0.2).applyQuaternion(facing(0, this.pitch)), dir = p.clone().sub(elbow).normalize(), m = new THREE.Matrix4().lookAt(V(0, 0, 0), dir, V(-h.side * 0.75, 0.65, 0)); h.put(p, new THREE.Quaternion().setFromRotationMatrix(m), elbow, true); }
  holding() {
    const { t, phase, hands, rig, part, camera: cam } = this, { left, right } = hands, up = phase === 'found' ? 1 : ease(t, 1.05, 2.1), down = phase === 'found' ? 1 : ease(t, 0.1, 0.9), grip = V(0, 0.032, 0.1), camQ = rig.quaternion.clone().invert().multiply(cam.quaternion), small = Math.min(1, 0.6 + 0.4 * cam.aspect);
    const rest = this.partTurn, own = rig.quaternion.clone().invert(), lying = grip.clone().applyQuaternion(rest).add(this.partAt).sub(rig.position).applyQuaternion(own), lq = own.clone().multiply(rest), at = V(0.06 * small, -0.17, -0.42).applyQuaternion(camQ), aq = camQ.clone().multiply(facing(0.35, 0.5, 0.12)), p = V(0.36, -0.5, -0.2).lerp(lying, down).lerp(at, up), q = lq.slerp(aq, up);
    right.put(p, q, V(0.62, -0.2, 0.2).applyQuaternion(facing(0, this.pitch)).lerp(V(0.3, -0.55, 0.05).applyQuaternion(camQ), up), true); right.pose(GRIPS.hold, 0.4); left.put(V(-0.5, -0.75, -0.2), facing(0.3), V(-0.3, -0.9, 0.1), true); left.pose(GRIPS.loose, 0.3);
    if (this.took) { const o = grip.clone().applyQuaternion(q); part.position.copy(p).sub(o).applyQuaternion(rig.quaternion).add(rig.position); part.quaternion.copy(rig.quaternion).multiply(q); }
  }

  hear(dt) {
    const { ride, fx, phase } = this; this.breath -= dt; if (this.breath <= 0) { const k = ride.skill, hard = phase === 'ride' ? 1 : 0.6; this.breath = (phase === 'ride' ? lerp(1.15, 2.1, k) : 1.7) * (ride.tip > 0 ? 0.6 : 1); fx.all([{ name: 'whoosh', gain: 0.11 * hard, rate: 2.3 }, { name: 'whoosh', gain: 0.15 * hard, rate: 1.7, delay: this.breath * 0.42 }]); }
    if (['straps', 'strapping', 'heard', 'gate'].includes(phase) && (this.cough -= dt) <= 0) { this.cough = 3.4; fx.all([0, 0.17, 0.33, 0.52].map((delay, i) => ({ name: 'buzz', gain: 0.045 - 0.007 * i, rate: 0.55 - 0.06 * i, delay }))); }
    if (['ride', 'camp', 'take'].includes(phase) && ride.s > CAMP - 60 && (this.hum = (this.hum ?? 0) - dt) <= 0) { this.hum = 0.5; const k = ease(ride.s, CAMP - 55, CAMP); fx.all([{ name: 'note', gain: 0.045 * k, rate: 0.25 }, { name: 'sub', gain: 0.1 * k, rate: 1.4 }]); }
  }
}
/** His boot, in the binding: its toes at -x. */
function boot(mat) {
  const m = mat('#8a603c'), dark = mat('#4a4038'), out = []; const add = (geo, k) => { const o = new THREE.Mesh(geo, k); o.castShadow = true; out.push(o); };
  add(new THREE.CapsuleGeometry(0.049, 0.17, 8, 18).rotateZ(Math.PI / 2).scale(1, 0.86, 1).translate(-0.045, 0.092, 0), m); add(new THREE.CylinderGeometry(0.07, 0.056, 0.17, 18).translate(0.045, 0.165, 0), m); add(new THREE.CylinderGeometry(0.076, 0.074, 0.03, 18).translate(0.045, 0.245, 0), dark); return out;
}
