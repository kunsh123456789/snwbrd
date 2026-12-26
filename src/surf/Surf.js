import * as THREE from 'three';
import { RiderView } from '../render/RiderView.js';
import { Weather } from '../render/Weather.js';
import { GRABS } from '../tricks/moves.js';
import { SurfRide } from './SurfRide.js';
import { FLOW, SUNWARD, Sea } from './Sea.js';
import { Shore } from './Shore.js';
import { Spray } from './Spray.js';
import { surfboard } from './board.js';
import { N, lengths, place, profile, ss } from './wave.js';
import './surf.css';

const V = THREE.Vector3, { lerp, clamp } = THREE.MathUtils, OUT = 0.05, el = (tag, cls, to) => { const e = document.createElement(tag); if (cls) e.className = cls; to?.append(e); return e; };
/** What she can wear on it. Anything warmer stays on the beach. */
export const SUMMER = ['swim', 'beachday', 'polka', 'nightswim', 'denim', 'gwensummer', 'catsummer', 'magiksummer', 'tidecaller'];
const KEYS = 'A D: turn her. W: faster. S: slower, and the wave closes over her.<br>At the top, let go to fly or keep turning to come down. J: grab in the air.';
const THUMBS = 'Tilt or slide left and right to turn. Up: faster. Down: slower, and the wave closes over her.<br>At the top, level out to fly or keep turning to come down.';

/** SURFING, a first try-out: one wave that never ends, in a world of its own. `gfx`: for its camera and its glass. `sway`: her hair, before she is drawn. */
export class Surf {
  constructor({ gfx, input, wardrobe, fx, calm = () => false, touch = null, sway = () => {} }) { Object.assign(this, { gfx, input, wardrobe, fx, calm, touch, sway }); this.on = false; }

  build() {
    if (this.scene) return; const s = this.scene = new THREE.Scene(); this.ride = new SurfRide();
    s.add(new THREE.HemisphereLight(new THREE.Color(0.75, 0.92, 1.0), new THREE.Color(0.35, 0.72, 0.68), 2.6)); const sun = this.sun = new THREE.DirectionalLight(new THREE.Color(1, 0.86, 0.66), 4.2), c = sun.shadow.camera; sun.castShadow = true; sun.shadow.mapSize.setScalar(1024); c.left = c.bottom = -3; c.right = c.top = 3; c.near = 1; c.far = 40; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.015;
    const front = this.front = new THREE.DirectionalLight(new THREE.Color(1, 0.93, 0.82), 2.4); s.add(sun, sun.target, front, front.target);
    this.shore = new Shore(s); this.sea = new Sea(s); this.spray = new Spray(s, this.gfx.lite ? 380 : 1100);
    // she herself: the same as on the snow, on another board
    const st = this.st = { position: new V(), velocity: new V(), angularVelocity: new V(), up: new V(0, 1, 0), groundNormal: new V(0, 1, 0), grounded: true, speed: 0, stance: 1, lean: 0, edge: 0, skid: 0, slip: 0, slipAngle: 0, push: 0, pushPhase: 0, snow: { powder: 0, ice: 0, name: 'water' } };
    this.turn = new THREE.Quaternion(); const rider = { state: st, input: { steer: 0, tuck: false, brake: false }, attachments: [], gear: null, pillCenterY: 0.8, physics: { bumps: null, slope: { heightOf: (p) => this.above(p) } }, getRenderPose: (a, p, q) => { p.copy(st.position); q.copy(this.turn); } };
    this.view = new RiderView(rider); this.rider = rider; this.view.placeholder.visible = false; this.view.tricks = this.tricks = { act: null, whirl: null, press: null, rail: null, pressMix: 0, drag: false, face: null }; s.add(this.view.group);
    const r = this.root = el('div', null, document.body); r.id = 'surf'; const sp = el('p', 'speed', r); this.fast = el('b', null, sp); sp.append('km/h'); const t = el('p', 'tally', r); this.total = el('b', null, t); const u = el('span', null, t); u.textContent = ' points'; this.move = el('p', 'move', r); this.move.setAttribute('role', 'status'); this.tip = el('p', 'tip', r);
    this.p = new Float32Array(N * 2); this.l = new Float32Array(N); this.eye = new V(); this.look = new V();
  }
  /** The snowboard is taken off and hers for the water put under her feet, once she is there. */
  swap() {
    const v = this.view; if (this.boarded || !v.trickPose) return !!this.boarded; const old = v.trickPose.board; old.traverse((o) => { if (o.isMesh) o.layers.set(31); });
    const b = surfboard(), m = new THREE.Matrix4(); v.group.updateMatrixWorld(true); m.copy(old.matrixWorld).invert().multiply(v.frame.matrixWorld).multiply(new THREE.Matrix4().makeTranslation(0, -0.018, 0)); b.matrixAutoUpdate = false; b.matrix.copy(m); old.add(b); v.gear = null; return this.boarded = true;
  }

  start() {
    this.build(); this.on = true; this.ride = new SurfRide(); this.wore = this.wardrobe.look; if (!SUMMER.includes(this.wore.costume)) this.wardrobe.wear({ ...this.wore, costume: 'beachday' });
    const { post, camera } = this.gfx; this.sunWas = post.sunDir; post.sunDir = SUNWARD; this.fov = camera.fov; document.body.classList.add('on-surf'); this.sea.wake.length = 0; this.spray.clear(); this.snap = true; Object.assign(this, { side: 0, tilt: 0, told: 0, t: 0, shown: 0, drop: 0, front_: 0, sunk: 0 });
    this.tip.innerHTML = this.touch?.on ? THUMBS : KEYS; this.tip.classList.add('on'); this.hush(false);
  }
  stop() {
    if (!this.on) return; this.on = false; this.wardrobe.wear(this.wore); const { post, camera } = this.gfx; if (this.sunWas) post.sunDir = this.sunWas; camera.fov = this.fov; camera.up.set(0, 1, 0); camera.updateProjectionMatrix(); post.rush.value = 0;
    document.body.classList.remove('on-surf'); this.tip.classList.remove('on'); this.hush(true);
  }

  /** The sea: a hiss that never ends, deeper inside the tube. */
  hush(off) {
    const { ctx, out } = this.fx; if (!ctx || !out) return; const now = ctx.currentTime;
    if (!this.roar) { const n = ctx.sampleRate * 3, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); let x = 0, y = 0; for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; x = 0.985 * x + 0.08 * w; y = 0.6 * y + 0.12 * w; d[i] = x + 0.35 * y; } for (let i = 0; i < 4000; i++) { const k = i / 4000; d[i] = d[i] * k + d[n - 4000 + i] * (1 - k); } const s = ctx.createBufferSource(); s.buffer = b; s.loop = true; s.loopEnd = (n - 4000) / ctx.sampleRate; const f = ctx.createBiquadFilter(), g = ctx.createGain(); f.type = 'lowpass'; f.frequency.value = 900; g.gain.value = 0; s.connect(f).connect(g).connect(out); s.start(); this.roar = { f, g }; }
    this.roar.g.gain.setTargetAtTime(off ? 0 : 0.2, now, off ? 0.1 : 0.5);
  }
  hear() { if (!this.roar) { this.hush(false); return; } const { ctx } = this.fx, r = this.ride, in_ = r.tube > 0, now = ctx.currentTime, near = 1 - ss(r.q, 2, 40); this.roar.g.gain.setTargetAtTime(r.down ? 0.5 : 0.12 + 0.2 * near + 0.012 * r.v + (in_ ? 0.16 : 0), now, 0.15); this.roar.f.frequency.setTargetAtTime(r.down ? 260 : in_ ? 520 : 700 + 90 * r.v + (r.up ? 900 : 0), now, 0.12); }

  /** How far a place in the world is out of the water, near her. */
  above(p) { let best = 1e9, d = 0; const { p: q, l } = this; for (let i = 1; i < N; i++) { if (l[i] < -4 || l[i] > this.at.top + 1) continue; const ax = q[i * 2 - 2], ay = q[i * 2 - 1], bx = q[i * 2] - ax, by = q[i * 2 + 1] - ay, m = bx * bx + by * by, k = clamp(((p.x - ax) * bx + (p.y - ay) * by) / m, 0, 1), dx = p.x - ax - bx * k, dy = p.y - ay - by * k, h = dx * dx + dy * dy; if (h < best) { best = h; d = Math.sqrt(h) * Math.sign(dx * by - dy * bx || 1); } } return d; }

  update(dt, turn, back = false) {
    const { ride: r, input, st, sea, spray, fx } = this; if (!this.on) return; this.t += dt;
    const keys = { steer: 0, tuck: false, brake: false, jump: false }; input.applyTo(keys); const k = input.tricks(); const how = { steer: keys.steer, pump: keys.tuck, stall: keys.brake, jump: keys.jump, grab: k.holding || (this.touch?.on && r.up && r.air?.t > 0.2 && k.dir.length > 0 && !keys.steer) };
    for (let left = dt; left > 1e-5; left -= 1 / 120) { r.step(Math.min(left, 1 / 120), how); how.jump = false; }
    this.tell(r.take(), k); if (this.t > 11) this.tip.classList.remove('on');
    const at = this.at = place(r.q, r.u, r.w, this.at ?? {}); profile(r.q, r.u, this.p); lengths(this.p, this.l);
    this.pose(dt, at, how); this.splash(dt, at, how);
    sea.update(dt, r.broke, { u: r.u, w: r.w, shade: r.down ? 0 : r.air ? 0.5 : 1 }, this.gfx.post.fine); this.film(dt, turn, back); this.shore.update(dt, this.gfx.camera.position, r.u); spray.update(dt, this.gfx.renderer.domElement.height * 0.8); this.hear(); this.write(dt);
  }

  pose(dt, at, how) {
    const { ride: r, st, view, tricks } = this, d = new V(), n = new V(), way = r.way; const f = r.air;
    const face = new V(at.ta, at.ty, 0), wet = new V(at.na, at.ny, 0); d.set(0, 0, Math.cos(way)).addScaledVector(face, Math.sin(way)); n.copy(wet);
    if (f) { const k = Math.min(1, f.t * 1.6), sky = new V(0.35 * (1 - k), 1, 0).normalize(); n.lerp(sky, k).normalize(); d.set(0, clamp(f.vy * 0.05, -0.3, 0.4) * k + Math.sin(way) * (1 - k), 1); }
    d.addScaledVector(n, -d.dot(n)).normalize(); const x = new V().crossVectors(n, d), m = new THREE.Matrix4().makeBasis(x, n, d), q = new THREE.Quaternion().setFromRotationMatrix(m); if (f) q.multiply(new THREE.Quaternion().setFromAxisAngle(new V(0, 1, 0), r.spin));
    const tilt = r.air ? 0 : r.lean * 0.34; this.tilt += (tilt - this.tilt) * (1 - Math.exp(-10 * dt)); q.multiply(new THREE.Quaternion().setFromAxisAngle(new V(0, 0, 1), this.tilt));
    if (this.snap) this.turn.copy(q); else this.turn.slerp(q, 1 - Math.exp(-(f ? 22 : 16) * dt));
    const was = st.position.clone(); if (f) st.position.set(f.a, f.y + OUT, r.u); else st.position.set(at.a + at.na * OUT, at.y + at.ny * OUT, r.u); if (this.snap) was.copy(st.position);
    this.drop = f ? 0 : this.drop + (0 - this.drop) * (1 - Math.exp(-8 * dt)); if (dt > 0) st.velocity.subVectors(st.position, was).divideScalar(dt).clampLength(0, 40); st.up.copy(n); st.groundNormal.copy(wet); st.grounded = !f; st.speed = r.v; st.lean = f ? 0 : clamp(r.lean * 0.85, -1, 1); st.edge = st.lean;
    const inside = !!r.tube && !f; st.angularVelocity.copy(n).multiplyScalar(f && Math.abs(r.lean) > 0.3 ? -r.lean * 8 : 0); if (inside && Math.abs(st.lean) < 0.2) st.lean = 0.15; this.rider.input.steer = how.steer; this.rider.input.tuck = !f && (how.pump || inside); tricks.drag = inside;
    // a grab: into it while it is held, out of it when it is let go or the water comes
    const g = this.grab ??= { w: 0, t: 0 }; if (r.grab && !g.on) { g.on = true; g.t = 0; g.move = GRABS[this.dir ?? ''] ?? GRABS['']; this.fx.play({ name: 'catch', gain: 0.35 }); } if (!r.grab) g.on = false; g.t += dt; g.w += ((g.on ? 1 : 0) - g.w) * (1 - Math.exp(-(g.on ? 13 : 10) * dt)); tricks.act = g.w > 0.02 && g.move ? { kind: 'grab', move: g.move, w: g.w, t: g.t, flip: 1 } : null;
    tricks.face = r.down ? 'whoa' : g.on ? 'joy' : r.up ? 'happy' : inside ? (r.tube > 1.2 ? 'joy' : 'whoa') : null;
    this.sunk = r.down ? this.sunk + dt : 0; view.group.visible = this.boarded && this.sunk < 0.5; view.update(1); this.swap(); if (this.sunk) { view.group.position.y -= this.sunk * this.sunk * 9; view.group.rotateZ(this.sunk * 6); view.group.rotateX(this.sunk * 4); }
    this.sun.position.copy(st.position).addScaledVector(SUNWARD, 16); this.sun.target.position.copy(st.position); this.front.position.copy(st.position).add(new V(6, 5, -7)); this.front.target.position.copy(st.position);
  }

  splash(dt, at, how) {
    const { ride: r, spray, sea, st } = this, few = this.gfx.lite ? 0.4 : 1, some = (n) => { const x = n * few * dt; return Math.floor(x) + (Math.random() < x % 1 ? 1 : 0); };
    if (!r.air && !r.down) {
      const hard = Math.abs(r.lean) * ss(r.v, 6, 15), up = new V(at.na, at.ny, 0), face = new V(at.ta, at.ty, 0), out = Math.sign(r.lean); // thrown to the outside of the turn, off the tail
      const across = new V(0, 0, -Math.sin(r.way)).addScaledVector(face, Math.cos(r.way)), ahead = new V(0, 0, Math.cos(r.way)).addScaledVector(face, Math.sin(r.way)), tail = st.position.clone().addScaledVector(ahead, -0.75), v = across.clone().multiplyScalar(-out * (2 + 6.5 * hard)).addScaledVector(up, 1.6 + 3.2 * hard).addScaledVector(ahead, r.v * 0.35); if (v.y < 0) v.y *= 0.4;
      spray.burst(tail, v, some(20 + 700 * hard * hard), 1.4 + 2.2 * hard, 0.05 + 0.05 * hard, 0.5, 1, 0.6); sea.mark(r.u - 0.7 * Math.cos(r.way), r.w - 0.7 * Math.sin(r.way), 0.5 + 0.45 * hard, 0.16 + 0.2 * hard); this.wet = true;
    } else if (this.wet) { sea.lift(); this.wet = false; }
    // the lip comes down, and the white water behind it boils
    const p = {}; for (let i = some(150); i > 0; i--) { const q = -6 + 12 * Math.random(), u = r.broke + q; place(q, u, 0, p); if (p.tipY < 1.2) spray.add(p.tipA + (Math.random() - 0.3) * 0.8, 0.1, u, 1.5 + 2.5 * Math.random(), 2 + 3.6 * Math.random(), 2 * (Math.random() - 0.5), 0.2 + 0.25 * Math.random(), 0.8, 0.8, 0.5); else spray.add(p.tipA, p.tipY, u, 1 + Math.random(), 0.6 + Math.random(), -1.5 * Math.random(), 0.09, 0.6, 0.7, 0.7); }
    for (let i = some(70); i > 0; i--) { const u = r.broke - 8 - 40 * Math.random() ** 1.5; spray.add(5 * Math.random(), 1.6 + 0.7 * Math.random(), u, 1 + Math.random(), 1.5 + 2 * Math.random(), (Math.random() - 0.5) * 2, 0.5 + 0.6 * Math.random(), 1.1, 0.3, 0.28); }
    if (r.tube > 0.1) for (let i = some(50); i > 0; i--) { const a = Math.random() * Math.PI; spray.add(1.4 + 1.6 * Math.cos(a), 2 + 1.6 * Math.sin(a), r.u + 1 + 6 * Math.random(), (Math.random() - 0.5), 0.2, 4 + 3 * Math.random(), 0.05, 0.7, 0.4, 0.5); }
  }

  /** Behind her and a little toward the beach; right behind her inside the tube; and off to the side when she flies. */
  film(dt, turn, back) {
    const { ride: r, st } = this, cam = this.gfx.camera, p = st.position, calm = this.calm(), tube = r.down ? 0 : place(r.q - 4, r.u, 0, {}).tube * (r.air ? 0 : 1); this.in_ = (this.in_ ?? 0) + (tube - (this.in_ ?? 0)) * (1 - Math.exp(-3.5 * dt)); const in_ = this.in_;
    this.yaw = clamp((this.yaw ?? 0) - turn.x * 0.0022, -2.6, 2.6); this.nod = clamp((this.nod ?? 0) + turn.y * 0.0016, -0.5, 0.7); this.idle = Math.abs(turn.x) + Math.abs(turn.y) > 0 ? 0 : (this.idle ?? 9) + dt; if (this.idle > 1.4) { const k = Math.exp(-2.2 * dt); this.yaw *= k; this.nod *= k; } this.front_ += ((back ? Math.PI * 0.86 : 0) - this.front_) * (1 - Math.exp(-7 * dt));
    const yaw = this.yaw + this.front_, off = new V(lerp(2.7, 0.75, in_), lerp(1.75, 0.95, in_) + this.nod * 3, -lerp(5.4, 3.3, in_)); off.applyAxisAngle(new V(0, 1, 0), yaw); const want = new V(lerp(p.x, 1.3 + 0.25 * p.x, in_ * 0.8), lerp(lerp(p.y, 1.6, 0.35), 0.9, in_ * 0.6), p.z).add(off);
    { const least = r.broke - 7.4; if (want.z < least && Math.abs(yaw) < 1.3) want.z = Math.min(least, p.z - 1.7); const q = place(want.z - r.broke, want.z, 0, {}), floor = 0.55 + 1.9 * q.foam * (want.x < 6.5 ? 1 : 0); want.y = Math.max(want.y, floor); } // never under the water
    const aim = new V(lerp(p.x + 0.1, 1.2, in_ * 0.35), (r.air ? lerp(p.y, 3.4, 0.4) : p.y) + lerp(0.95, 0.85, in_), p.z + 2.6 * Math.cos(yaw)); const k = this.snap ? 1 : 1 - Math.exp(-7 * dt), ku = this.snap ? 1 : 1 - Math.exp(-16 * dt);
    if (this.snap) this.eye.copy(want); this.eye.x += (want.x - this.eye.x) * k; this.eye.y += (want.y - this.eye.y) * k; this.eye.z += (want.z - this.eye.z) * ku; if (this.snap) this.look.copy(aim); this.look.x += (aim.x - this.look.x) * ku; this.look.y += (aim.y - this.look.y) * ku; this.look.z += (aim.z - this.look.z) * (this.snap ? 1 : 1 - Math.exp(-30 * dt)); this.snap = false;
    cam.position.copy(this.eye); cam.up.set(calm ? 0 : -0.05 * r.lean * (r.air ? 0 : 1), 1, 0); cam.lookAt(this.look); const fov = 62 + (calm ? 0 : 16 * ss(r.v, 11, 22)) + 10 * in_; cam.fov += (fov - cam.fov) * (1 - Math.exp(-4 * dt)); cam.updateProjectionMatrix(); this.gfx.post.rush.value = calm ? 0 : 0.35 * ss(r.v, 16, 23);
  }

  /** What happened: said, heard and seen. */
  tell(news, k) {
    const { fx, spray, st } = this; this.dir = k.dir; for (const e of news) {
      if (e.what === 'move') { this.move.innerHTML = ''; this.move.append(e.name); const s = el('small', null, this.move); s.textContent = `+${e.points}${e.links > 1 ? `  ×${(1 + 0.25 * (e.links - 1)).toString()}` : ''}`; this.move.classList.add('on'); this.shown = 1.9; fx.play({ name: 'bell', gain: 0.22, rate: 1 + 0.12 * e.links }); }
      else if (e.what === 'leap') { fx.play({ name: 'whoosh', gain: 0.45 }); spray.burst(st.position, new V(1, 4, 5), e.hop ? 12 : 46, 3, 0.12, 0.8); }
      else if (e.what === 'spray') { fx.play({ name: 'snow', gain: 0.7, rate: 0.8 }); fx.play({ name: 'whoosh', gain: 0.35, rate: 1.2 }); spray.burst(st.position, new V(-1.5, 5.5, 4), this.gfx.lite ? 60 : 240, 5, 0.10, 1.0, 1, 0.8); }
      else if (e.what === 'land') { fx.play({ name: 'land', gain: 0.4 + 0.4 * e.hard, rate: 0.8 }); spray.burst(st.position, new V(1.5, 3 + 2 * e.hard, 4), 20 + 60 * e.hard, 4, 0.15, 0.8); }
      else if (e.what === 'tube') fx.play({ name: 'sub', gain: 0.4, rate: 0.7 });
      else if (e.what === 'out') { fx.play({ name: 'rise', gain: 0.25 }); spray.burst(st.position, new V(0.5, 1.5, 9), 60, 4, 0.3, 0.9, 0.3, 0.4); }
      else if (e.what === 'fall') { fx.play({ name: 'boom', gain: 0.4, rate: 1.3 }); fx.play({ name: 'land', gain: 0.8, rate: 0.6 }); spray.burst(st.position, new V(1, 5, 4), this.gfx.lite ? 90 : 320, 7, 0.10, 1.0, 1, 0.75); spray.burst(st.position, new V(1, 2.5, 4), 34, 4, 0.9, 1.2, 0.3, 0.34); this.move.textContent = 'Wipeout'; this.move.classList.add('on'); this.shown = 1.5; }
      else if (e.what === 'again') { this.snap = true; this.sea.lift(); this.sunk = 0; }
    }
  }
  write(dt) { const r = this.ride, v = `${Math.round(r.v * 3.6)}`, n = Math.round(r.score / 10) * 10; if (this.fast.textContent !== v && (this.tock = (this.tock ?? 0) + dt) > 0.08) { this.tock = 0; this.fast.textContent = v; } const t = n.toLocaleString('en-US'); if (this.total.textContent !== t) this.total.textContent = t; if (this.shown > 0 && (this.shown -= dt) <= 0) this.move.classList.remove('on'); }

  render(dt) { this.sway(dt); Weather.indoors(); this.gfx.post.render(this.scene, this.gfx.camera, this.sun, 0, { reach: 0.4, dark: 0.7 }); }
}
