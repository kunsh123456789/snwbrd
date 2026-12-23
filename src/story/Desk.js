import * as THREE from 'three';
import { Kit, aside, rnd } from '../lab/Kit.js';
import { GRIPS, facing } from './Hands.js';

const { smoothstep: ease, lerp } = THREE.MathUtils, V = (x, y, z) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), FULL = 64;
const TOP = 0.74, MID = [0.08, 0.6];                  // of the little table: how high, and where its middle is in the room (x, z)
const ELBOW = V(MID[0] + 0.06, TOP + 0.045, MID[1] + 0.13), FORE = 0.27; // his elbow on it, and from there to his wrist
const PEN = { curl: [0.75, 0.85, 0.5], spread: 0.01, thumb: [0.35, 0.3, 0.45] }, FIST = { curl: [0.95, 0.95, 0.6], spread: 0.01, thumb: [0.5, 0.35, 0.5] }, RAG = { curl: [0.3, 0.25, 0.2], spread: 0.05, thumb: [0.1, 0.5, 0.2] };

const FLOOR = ['table', 'back', 'fly', 'cup', 'sheet', 'loose', 'seat', 'cover', 'wand', 'drawers', 'ear', 'walkers', 'coats', 'hat', 'feather'], BARE = ['rest', 'tug', 'fly', 'rub', 'again', 'loo', 'scrub', 'drawers', 'open2', 'open3', 'close3', 'voice', 'grandma', 'works', 'button']; // what does not stand on the table, and what needs none
const MARKS = { two: '2', four: '4', nine: '9' }, SPOT = { low: [0, 0], left: [-0.13, 0], hard: [0, 0] };
/** The little table of the side missions, what stands on it, and his hands at it. `act(name)`: wrestle, paper, sign, jar, coin, pour, boots, polish, spit, lick; rest, tug, fly, rub, again; review, mark1 to mark3; bell, ring, pen1, pen2, hide; mug, two, four, nine; candle, cold, blanket, wrap; loo, scrub; drawers, open2, open3, close3; voice, grandma, works, button; rack, feather, sneeze; or null: all gone. */
export class Desk {
  constructor(sound, hands) {
    Object.assign(this, { sound, hands, name: null, t: 0, x: 0, u: 0, coins: 0, signed: 0, shine: 0, on: false }); this.group = new THREE.Group(); this.group.visible = false; // `u`: the arm wrestling, 1 his way
    this.things = aside(() => ({ table: table(), jar: jar(), paper: paper(), boots: boots(), rag: rag(), pen: pen(), back: back(), form: form(), bell: bell(), pens: pens(), mug: mug(), card: card(), fly: fly(), cup: cup(), sheet: sheet(), loose: loose(), seat: seat(), candle: candle(), blanket: blanket(), cover: cover(), wand: wand(), drawers: drawers(), ear: ear(), walkers: walkers(), coats: coats(), hat: hat(), feather: feather() })); for (const [n, o] of Object.entries(this.things)) { o.position.set(MID[0] - (n === 'jar' ? 0.21 : n === 'bell' ? 0.2 : n === 'card' ? -0.2 : 0), FLOOR.includes(n) ? 0 : TOP, MID[1]); o.visible = false; this.group.add(o); }
    this.falling = []; this.loose = Array.from({ length: 18 }, () => { const m = new THREE.Mesh(COIN, GOLD); m.visible = false; this.group.add(m); return m; });
  }
  enter(scene, x) { this.x = x; this.group.position.x = x; scene.add(this.group); this.scene = scene; }
  leave() { this.act(null); this.group.visible = false; for (const o of Object.values(this.things)) o.visible = false; this.on = false; this.group.removeFromParent(); if (this.guide) this.guide.reach = null; }
  act(name) {
    const T = this.things; this.was = this.name; this.name = name; this.t = 0; if (this.guide) this.guide.reach = null;
    if (name === null) { this.hands.group.visible = false; if (this.on) { this.on = false; this.gone = 0; } return; }
    this.gone = undefined; if (!this.on) { this.on = true; this.up = 0; this.group.visible = true; for (const o of Object.values(T)) o.visible = false; this.part = null; this.got = this.hung = 0; this.pull2 = this.pull3 = 0; this.out2 = this.out3 = false; this.walk = null; this.thrown = false; this.wrong = {}; T.table.visible = !BARE.includes(name); if (T.table.visible) this.sound.rec('wood', 0.6, 0.8, 0.22); this.sound.rec('thud', 0.4, 0.9, 0.24); }
    this.more(name, T); if (name === 'rack' && this.was !== 'feather') this.hatted = false; this.third(name, T);
    this.hands.scene = this.scene; this.scene?.add(this.hands.group);
    if (name === 'wrestle') { this.u = 0; this.other = false; this.sound.rec('cloth', 0.4, 1, 0.5); this.sound.rec('slap', 0.35, 0.8, 0.75); }
    if (name === 'paper') { T.paper.visible = T.pen.visible = true; this.write(0); this.sound.rec('paper', 0.5, 1, 0.35); }
    if (name === 'jar') { T.jar.visible = true; this.coins = 0; this.fill(); this.sound.rec('clip', 0.4, 0.7, 0.3); }
    if (name === 'pour') this.owed = FULL - this.coins; if (name === 'coin') this.owed = 1;
    if (name === 'boots') { T.jar.visible = false; T.boots.visible = true; this.polish(this.shine = this.was === 'pour' ? 1 : 0); this.sound.rec('land', 0.5, 1.3, 0.3); this.sound.rec('cloth', 0.4, 0.9, 0.3); }
    if (name === 'polish') T.rag.visible = true; if (name === 'spit') { this.sound.gulp(); } if (name === 'lick') { T.rag.visible = false; this.stuck = false; }
  }
  /** The second six. */
  more(name, T) {
    const s = this.sound;
    if (name === 'rest') { s.rec('cloth', 0.5, 0.8); s.rec('thud', 0.6, 0.8, 0.15); s.rec('thud', 0.6, 0.9, 0.4); s.rec('paper', 0.4, 1, 0.9); }
    if (name === 'tug') { T.loose.visible = T.seat.visible = true; s.rec('cloth', 0.5, 0.9); } if (name === 'fly') { T.loose.visible = T.seat.visible = true; s.rec('pop', 0.9, 0.8); s.rec('whoosh', 0.7, 0.9, 0.05); s.rec('thud', 1, 0.6, 0.35); s.rec('wood', 0.6, 0.5, 0.4); s.rec('land', 0.6, 1.2, 1.25); }
    if (name === 'rub') { T.back.visible = true; this.part = null; s.rec('cloth', 0.4, 0.9, 0.3); } if (name === 'again') s.rec('cloth', 0.5, 1.1);
    if (name === 'review') { T.form.visible = T.pen.visible = true; this.marks(0); s.rec('paper', 0.5, 1, 0.35); } if (name?.startsWith('mark')) { this.marks(+name[4]); s.rec('paper', 0.35, 1.6); s.rec('paper', 0.35, 1.9, 0.12); }
    if (name === 'bell') { T.bell.visible = true; s.rec('metal', 0.3, 1.5, 0.3); } if (name === 'ring') { s.tone(2350, 2340, 0.9, 0.12, 'sine'); s.tone(4710, 4700, 0.5, 0.05, 'sine'); s.tone(2350, 2340, 0.9, 0.1, 'sine', 0.22); }
    if (name === 'pen1' || name === 'pen2') { this.got = +name[3]; s.rec('clip', 0.5, 1.5, 0.75); } if (name === 'hide') s.rec('metal', 0.3, 1.6, 0.4);
    if (name === 'mug') { T.mug.visible = true; s.rec('crack', 0.9, 1.4); s.rec('crack', 0.6, 1.9, 0.12); } if (MARKS[name]) { T.card.visible = true; this.mark(MARKS[name]); s.rec('paper', 0.6, 1.2); s.rec('wood', 0.5, 1.2, 0.18); }
  }
  /** The third six. */
  third(name, T) {
    const s = this.sound;
    if (name === 'candle') { T.candle.visible = true; s.rec('clip', 0.3, 1.2, 0.3); } if (name === 'cold') { T.candle.userData.lit(true); this.rubbed = 9; } if (name === 'blanket') { T.blanket.visible = true; s.rec('cloth', 0.6, 0.7); } if (name === 'wrap') { T.blanket.visible = false; T.cover.visible = true; s.rec('cloth', 0.7, 0.8); s.rec('cloth', 0.5, 1, 0.4); }
    if (name === 'loo') { T.wand.visible = true; s.rec('clip', 0.4, 0.8, 0.3); } if (name === 'drawers') { T.drawers.visible = true; s.rec('wood', 0.5, 0.8, 0.2); }
    if (name === 'open2') { this.out2 = true; s.rec('wood', 0.6, 1.1); s.rec('metal', 0.4, 1.2, 0.2); } if (name === 'open3') { this.out3 = true; s.rec('wood', 0.7, 0.9); } if (name === 'close3') { this.out2 = this.out3 = false; s.rec('wood', 0.8, 0.8); s.rec('thud', 0.4, 1.2, 0.05); }
    if (name === 'voice') { T.ear.visible = T.walkers.visible = true; this.walk = { t: 0, granny: undefined }; s.rec('metal', 0.5, 0.7, 0.2); } if (name === 'grandma') this.walk.granny = 0; if (name === 'works') { for (let i = 0; i < 5; i++) s.tone(400 + 160 * i, 420 + 160 * i, 0.12, 0.07, 'triangle', 0.1 * i); s.rec('metal', 0.6, 1.1, 0.5); } if (name === 'button') s.rec('clip', 0.7, 1.1, 0.75);
    if (name === 'rack') { T.coats.visible = true; if (this.was !== 'feather') s.rec('cloth', 0.4, 1); } if (name === 'feather') T.feather.visible = true; if (name === 'sneeze') { T.feather.visible = false; this.thrown = true; s.rec('whoosh', 0.9, 1.3); s.rec('snow', 0.8, 1.7); s.rec('slap', 0.5, 0.8); s.rec('cloth', 0.7, 0.8, 0.45); s.rec('thud', 0.5, 0.9, 0.55); }
  }
  /** His own two hands, against each other. */
  rubHands(dt, camera) { this.rubbed += dt; const a = Math.exp(-4 * this.rubbed) * Math.sin(17 * this.rubbed), e = camera.position, k = 1 - ease(this.t, 0, 0.4), c = V(e.x, e.y - 0.27 - 0.3 * k, e.z - 0.6); this.two([c.clone().add(V(-0.024, 0, 0.035 * a)), facing(-0.25, 0.85, -1.35), e.clone().add(V(-0.36, -0.62, 0.02))], [c.clone().add(V(0.024, 0, -0.035 * a)), facing(0.25, 0.85, 1.35), e.clone().add(V(0.36, -0.62, 0.02))], GRIPS.flat); }
  wrapped(camera) { const e = camera.position, k = 1 - ease(this.t, 0.2, 0.9), y = e.y - 0.13 - 0.4 * k + 0.004 * Math.sin(this.t * 1.7), T = this.things.cover; T.position.set(e.x - this.x + 0.1, y, e.z - 0.57); this.two([V(e.x - 0.17, y - 0.005, e.z - 0.48), facing(-0.5, -0.5, 0.2), e.clone().add(V(-0.42, -0.6, 0))], [V(e.x + 0.17, y - 0.005, e.z - 0.48), facing(0.5, -0.5, -0.2), e.clone().add(V(0.42, -0.6, 0))], FIST); }
  scrubbing(dt, camera) {
    this.rubbed = (this.rubbed ?? 9) + dt; const a = Math.exp(-3.4 * this.rubbed), w = 15 * this.rubbed, tip = V(1.86 + 0.07 * a * Math.cos(w) + 0.02, 0.44, -1.74 + 0.07 * a * Math.sin(w)), up = V(-0.1, 0.86, 0.42).normalize(), W = this.things.wand, k = 1 - ease(this.t, 0, 0.5) * (this.name === 'loo' ? 1 : 0) - (this.name === 'scrub' ? 1 : 0); tip.y += 0.35 * Math.max(0, k);
    W.position.copy(tip); W.quaternion.setFromUnitVectors(UP, up); const h = this.only(), at = tip.clone().addScaledVector(up, 0.3).add(V(this.x + 0.045, 0.035, 0.07)); h.put(at, facing(0.35, -0.25, 0.3), camera.position.clone().add(V(0.36, -0.6, 0.05)), true); h.pose(FIST);
  }
  /** Two drawers of hers. What is in the third nobody gets to see. */
  pulled(dt, camera) {
    const D = this.things.drawers.userData, f = 1 - Math.exp(-7 * dt), { t, name } = this; this.pull2 += ((this.out2 && t > (name === 'open2' ? 0.4 : 0) ? 1 : 0) - this.pull2) * f; this.pull3 += ((this.out3 && t > 0.3 ? 0.35 : 0) - this.pull3) * f; D.two.position.z = 0.2 * this.pull2; D.three.position.z = 0.2 * this.pull3;
    if (!['open2', 'open3'].includes(name) || t > 1.3) { this.hands.group.visible = false; return; } const y = name === 'open2' ? D.y2 : D.y3, z = MID[1] + 0.245 + 0.2 * (name === 'open2' ? this.pull2 : this.pull3), k = ease(t, 0, 0.35) * (1 - ease(t, 0.9, 1.3)), h = this.only(), at = V(MID[0] + 0.45, 0.6, z + 0.6).lerp(V(MID[0] + 0.03, y + 0.03, z + 0.08), k); h.put(at.add(V(this.x, 0, 0)), facing(0.3, -0.3, 0.1), camera.position.clone().add(V(0.36, -0.7, 0.05)), true); h.pose(PEN);
  }
  /** Her machine with the big ear, and whoever goes by outside. */
  listening(dt, camera) {
    const E = this.things.ear.userData, w = this.walk, n = this.note, on = this.name === 'works' || this.name === 'button', good = n?.good && n.held; E.needle.rotation.z = lerp(E.needle.rotation.z, 1.1 - 2.2 * (n ? n.y : on ? 0.9 : 0.05), 1 - Math.exp(-9 * dt)); E.lamp.color.set(on || good ? '#9dff8a' : '#ff6b57'); E.lamp.emissive.copy(E.lamp.color).multiplyScalar(on ? 0.9 : 0.55); E.horn.scale.setScalar(1 + (good ? 0.025 * Math.sin(this.t * 40) : 0));
    w.t += dt; if (w.granny !== undefined) w.granny += dt; w.heard = Math.max(0, (w.heard ?? 0) - 0.6 * dt); if (n?.held) w.heard = 1; if ((w.next = (w.next ?? 0) - dt) <= 0) { w.next = 0.05; const p = this.things.walkers.userData; passing(p.c, w); if (p.map) p.map.needsUpdate = true; }
    if (this.name !== 'button' || this.t > 1.5) { this.hands.group.visible = false; return; } const k = ease(this.t, 0.15, 0.7) * (1 - ease(this.t, 1.0, 1.5)), h = this.only(), to = V(-0.14 + 0.115 + 0.005, 1.105, 1.2 + 0.23), at = V(0.45, 0.8, 1.9).lerp(to, k); h.put(at.add(V(this.x, 0, 0)), facing(0.12, -0.1, 0), camera.position.clone().add(V(0.4, -0.65, 0.05)), true); h.pose(PEN); E.button.position.z = this.t > 0.7 && this.t < 1.0 ? -0.008 : 0;
  }
  /** Both arms out, and what hangs on them. */
  racked(dt, camera) {
    const e = camera.position, T = this.things, sway = this.thrown ? 0.12 * Math.exp(-4 * this.t) * Math.sin(20 * this.t) : 0.005 * Math.sin(this.t * 2.1), y = e.y - 0.3 + sway, hand = (s) => V(e.x + s * 0.36, y, e.z - 0.72), elbow = (s) => V(e.x + s * 0.3, y - 0.05, e.z - 0.2); this.two([hand(-1), facing(0.05), elbow(-1)], [hand(1), facing(-0.05), elbow(1)], GRIPS.loose);
    T.coats.position.set(0, 0, 0); T.coats.children.forEach((c, i) => { const s = i % 2 ? 1 : -1, far = i > 1; c.userData.age = i < this.hung ? (c.userData.age ?? 0) + dt : 0; c.visible = i < this.hung; const a = c.userData.age, drop = this.thrown ? Math.max(0, this.t - 0.05) : 0; c.position.set(e.x - this.x + s * (0.33 + 0.02 * far + 0.5 * drop), y + 0.045 + 0.35 * Math.max(0, 1 - a / 0.22) - 4.5 * drop * drop, e.z - (far ? 0.38 : 0.55) - 0.8 * drop); c.rotation.set(0, s * 0.08, s * 0.1 * Math.exp(-3 * a) * Math.sin(9 * a) + 3 * drop); });
    T.hat.visible = !!this.hatted && !(this.thrown && this.t > 0.7); T.hat.position.set(e.x - this.x, e.y + 0.055 + (this.thrown ? 1.2 * this.t : 0), e.z - 0.12); T.feather.position.set(e.x - this.x + 0.02 + 0.03 * Math.sin(this.t * 3), e.y - 0.03 + 0.01 * Math.sin(this.t * 5), e.z - 0.34); T.feather.rotation.z = 0.5 + 0.3 * Math.sin(this.t * 3);
  }
  /** His hands on the back of the chair, or on her shoulders: `u` is how far he is with it. */
  press(part, u) { this.part = part ?? 'pull'; this.pull = u; }
  marks(n) { const p = this.things.form.userData; if (n === p.n) return; p.n = n; review(p.c, n); if (p.map) p.map.needsUpdate = true; }
  mark(s) { const p = this.things.card.userData; score(p.c, s); if (p.map) p.map.needsUpdate = true; }
  /** Both at once: [where, turned how, elbow] of each, in the room. */
  two(l, r, grip) { const { left, right } = this.hands; this.hands.group.visible = true; for (const [h, p] of [[left, l], [right, r]]) { h.group.visible = h.arm.visible = !!p; if (p) { h.put(p[0], p[1], p[2], true); h.pose(grip); } } }
  pulling(dt, camera) {
    this.kick = (this.kick ?? 1) + dt; const t = this.t, jolt = 0.05 * Math.exp(-9 * this.kick) + 0.04 * (this.pull ?? 0), b = this.things.loose, e = camera.position, G = this.guide?.group;
    if (this.name === 'tug') { // on her foot still: its shaft along her shin, its toe up
      const [knee, ankle] = (this.leg ??= ['shinR', 'footR'].map((n) => G?.getObjectByName(n))).map((o, i) => (o ? o.getWorldPosition(V(0, 0, 0)) : V(this.x + 0.42 * i, 0.55, 0.1))), y = knee.sub(ankle).normalize(), z = V(0, 1, 0).addScaledVector(y, -y.y).normalize();
      b.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(0, 0, 0).crossVectors(y, z), y, z)); b.position.copy(ankle).add(V(-this.x, 0, 0)).addScaledVector(y, -0.075 - jolt);
    } else { const k = Math.min(1, t / 1.25), to = V(e.x - this.x, 1.18, e.z - 0.66); b.position.copy(to).add(V(0, 4.4 * k * (1 - k) + 0.35 * (1 - k), -0.5 * (1 - k))); b.rotation.set(1.25 + 7 * (1 - k), 0.3, 0.25); if (t < 1.2) { this.hands.group.visible = false; return; } }
    b.updateWorldMatrix(true, false); const c = b.localToWorld(V(0, 0.085, 0.035)), side = V(1, 0, 0).applyQuaternion(b.quaternion); if (side.x < -0.2 || (Math.abs(side.x) <= 0.2 && side.z < 0)) side.negate();
    const near = c.clone().sub(e).normalize(), at = (s) => c.clone().addScaledVector(side, 0.07 * s).addScaledVector(near, -0.075).add(V(0, -0.02, 0)); this.two([at(-1), facing(-0.3, -0.5, 1.1), e.clone().add(V(-0.34, -0.55, 0.05))], [at(1), facing(0.3, -0.5, -1.1), e.clone().add(V(0.34, -0.55, 0.05))], HOLD);
  }
  rubbing(dt, camera) {
    this.rubbed = (this.rubbed ?? 9) + dt; const mine = this.name === 'again', [dx] = mine ? [0] : SPOT[this.part] ?? [0], hard = this.part === 'hard' ? 0.02 : 0.01, a = Math.exp(-4 * this.rubbed) * Math.sin(16 * this.rubbed), k = 1 - Math.exp(-9 * dt); this.dx = (this.dx ?? 0) + (dx - (this.dx ?? 0)) * k; this.on2 = (this.on2 ?? 0) + ((mine ? 1 : 0) - (this.on2 ?? 0)) * (1 - Math.exp(-6 * dt)); const low = this.part === 'low' ? 0.05 : 0;
    const arms = this.shoulders ??= ['upper_armL', 'upper_armR'].map((n) => this.guide?.group?.getObjectByName(n)), hers = arms.map((o, i) => (o ? o.getWorldPosition(V(0, 0, 0)).add(V(0, 0.055, 0.075)) : V(this.x + MID[0] + (i ? 1 : -1) * 0.15, 1.1, 0.1))).sort((p, q) => p.x - q.x), e = camera.position, m = MID[0] + this.x;
    const tilt = -0.3 + 0.2 * this.on2, spot = (s) => V(m + s * 0.115 + this.dx + s * hard * a, BACK - low + 0.06 + hard * a, 0.375).lerp(hers[s < 0 ? 0 : 1].clone().add(V(-0.05 * s, 0.03 + 0.012 * a, 0.035)), this.on2);
    this.two([spot(-1), facing(-0.12, tilt + 0.3 * a, 0.12), e.clone().add(V(-0.46, -0.85, -0.1))], [spot(1), facing(0.12, tilt + 0.3 * a, -0.12), e.clone().add(V(0.46, -0.85, -0.1))], KNEAD);
  }
  /** A pen for her, put down in front of her; or the bell, out of her sight. */
  bring(camera) {
    const hide = this.name === 'hide', n = +this.name[3] - 1, T = this.things, h = this.only(), k = hide ? ease(this.t, 0, 0.45) * (1 - ease(this.t, 0.6, 1.2)) : ease(this.t, 0.1, 0.75) * (1 - ease(this.t, 1.0, 1.5)), far = V(MID[0] + 0.42, TOP + 0.02, MID[1] + 0.75);
    const down = hide ? V(MID[0] - 0.17, TOP + 0.115, MID[1] + 0.055) : V(MID[0] + 0.085 + 0.055 * n, TOP + 0.05, MID[1] + 0.1), at = far.lerp(down, k); h.put(at.clone().add(V(this.x, 0, 0)), facing(0.4, -0.3, 0.15), camera.position.clone().add(V(0.4, -0.75, 0)), true); h.pose(PEN);
    if (hide) { if (this.t > 0.5) T.bell.position.copy(at).add(V(-0.03, -0.115, -0.055)); if (this.t > 1.15) T.bell.visible = false; } else { const p = T.pens.children[n]; T.pens.visible = true; p.visible = true; if (this.t < 0.85) p.position.copy(at).add(V(-0.035, -0.04, -0.085)).sub(T.pens.position); else p.position.set(0.05 + 0.055 * n, 0.007, 0.015); }
  }
  /** What goes wrong around a footrest. */
  trouble(dt, camera) {
    const T = this.things, w = this.wrong, c = camera.position, x = c.x - this.x, z = c.z; for (const n in w) w[n] += dt;
    if (w.fly !== undefined) { const t = w.fly, k = Math.min(1, t / 1.2), near = z - 0.55, off = ease(t, 2.4, 3.2); T.fly.visible = t < 3.2; T.fly.position.set(lerp(-0.9, x + 0.04 + 0.1 * Math.sin(t * 5.1), k) + 0.7 * off, c.y + 0.02 + 0.05 * Math.sin(t * 7.3) + 0.5 * off, lerp(z - 1.6, near + 0.05 * Math.cos(t * 6.1), k)); T.fly.rotation.y = 0.8 * Math.sin(t * 4); for (const s of T.fly.userData.wings) s.rotation.z = s.userData.s * (0.5 + 0.7 * Math.sin(t * 160)); }
    if (w.mug !== undefined) { const t = w.mug, y = Math.max(0.045, 1.5 - 4.9 * t * t), roll = Math.max(0, t - 0.545); if (roll && !w.hit) { w.hit = 1; this.sound.rec('thud', 0.5, 1.6); this.sound.rec('crack', 0.35, 1.7); } T.cup.visible = true; T.cup.position.set(x - 0.35 + 0.5 * (1 - Math.exp(-1.2 * roll)), y, z - 1.5); T.cup.rotation.set(0, 0.2, y > 0.05 ? -3 * t : -Math.PI / 2 - 9 * (1 - Math.exp(-1.2 * roll))); }
    if (w.sheet !== undefined) { const t = w.sheet, y = Math.max(0.01, c.y + 0.45 - 0.42 * t); T.sheet.visible = true; T.sheet.position.set(x + 0.08 + 0.2 * Math.sin(t * 2.2) * (y > 0.02 ? 1 : 0), y, z - 0.75); T.sheet.rotation.set(y > 0.02 ? 0.5 * Math.cos(t * 2.2) + 0.5 : 0, 0.3, y > 0.02 ? 0.45 * Math.sin(t * 2.2) : 0); }
  }
  /** What the little game says: how the arms stand, or how much is polished. */
  tick(kind, how, y = 0) {
    if (kind === 'hold') { if (how === 'voice') { const f = 170 + 330 * y; this.sound.tone(f, f * 1.03, 0.16, 0.075, 'sawtooth'); this.sound.tone(f * 2.02, f * 2, 0.15, 0.03, 'triangle'); } else this.sound.rec('snow', 0.06 + 0.1 * y, 0.5 + 0.3 * y); return; }
    if (kind === 'still' && how === 'coat') { this.hung++; this.sound.rec('cloth', 0.7, 0.7 + 0.1 * this.hung); this.sound.rec('thud', 0.35, 1.2); return; } if (kind === 'still' && how === 'hat') { this.hatted = true; this.sound.rec('cloth', 0.6, 1.2); return; }
    if (kind === 'tap') { this.rubbed = this.kick = 0; this.sound.rec('cloth', how === 'pull' || how === 'hard' ? 0.5 : 0.3, 0.9 + 0.3 * Math.random()); if (how === 'pull') this.sound.rec('scrape', 0.25, 1.4); }
    if (kind === 'run') { this.sound.rec(how === 'trip' ? 'thud' : 'wood', 0.5, how === 'trip' ? 1 : 0.75 + 0.15 * Math.random()); }
    if (kind === 'still') { this.wrong[how] = 0; if (how === 'fly') for (let i = 0; i < 9; i++) this.sound.tone(190 + 30 * (i % 3), 215, 0.32, 0.03, 'sawtooth', i * 0.3); if (how === 'sheet') this.sound.rec('paper', 0.4, 0.9); if (how === 'heel') { this.sound.rec('thud', 0.6, 1.1); this.sound.rec('cloth', 0.4, 1); } if (how === 'fell') { this.sound.rec('thud', 0.9, 0.7); this.sound.rec('cloth', 0.6, 0.8); } }
    if (kind === 'mash') { if (how === 'other') { this.other = true; this.sound.rec('slap', 0.7, 0.8); } else this.strain = 1; }
    if (kind === 'beat') { this.rubbed = 0; if (how) { this.sound.rec('cloth', 0.5, 1.1 + 0.3 * how); this.sound.tone(660 * (how === 1 ? 1.5 : 1), 700, 0.09, 0.05, 'triangle'); } else this.sound.rec('wood', 0.3, 0.6); }
  }
  polish(k) { const m = this.things.boots.userData; for (const o of m.leather) { o.roughness = lerp(0.95, 0.24, k); o.emissive.setRGB(0.085, 0.04, 0.03).multiplyScalar(1 - k); } }
  fill() { this.things.jar.userData.coins.count = this.coins; }
  write(k) { const p = this.things.paper.userData; if (k === p.k) return; p.k = k; draw(p.c, this.sign, k); if (p.map) p.map.needsUpdate = true; }

  update(dt, camera) {
    if (!this.group.visible) return; this.t += dt; const { t, name, things: T } = this;
    if (this.gone !== undefined) { this.gone += dt; const k = ease(this.gone, 0, 0.45); this.group.position.y = -1.1 * k; if (k >= 1) { this.group.visible = false; this.gone = undefined; this.group.position.y = 0; } return; }
    this.up = Math.min(1, this.up + dt / 0.3); this.group.position.y = -0.9 * (1 - ease(this.up, 0, 1)); this.pour(dt); if (this.upper) this.upper.visible = name === 'wrestle';
    if (name === 'wrestle') this.arms(dt, camera); else if (name === 'sign') this.pen(camera); else if (['polish', 'spit'].includes(name)) this.rub(dt, camera); else if (name === 'coin' && t < 1.1) this.drop(camera); else if (name === 'tug' || name === 'fly') this.pulling(dt, camera); else if (name === 'rub' || name === 'again') this.rubbing(dt, camera); else if (name === 'cold') this.rubHands(dt, camera); else if (name === 'wrap') this.wrapped(camera); else if (name === 'loo' || name === 'scrub') this.scrubbing(dt, camera); else if (T.drawers.visible) this.pulled(dt, camera); else if (T.ear.visible) this.listening(dt, camera); else if (T.coats.visible) this.racked(dt, camera); else if ((name === 'hide' && t < 1.25) || (['pen1', 'pen2'].includes(name) && t < 1.5)) this.bring(camera); else this.hands.group.visible = false;
    if (name === 'rest') this.trouble(dt, camera); if (name === 'ring') { const a = Math.exp(-4 * t); T.bell.rotation.z = 0.35 * a * Math.sin(t * 38); }
    if (name === 'lick' && t > 1.55 && !this.stuck) { this.stuck = true; this.sound.rec('crack', 0.4, 1.9); this.sound.rec('snow', 0.4, 1.6); }
  }
  /** Only his right one. */
  only(right = true) { const { left, right: r } = this.hands; this.hands.group.visible = true; left.group.visible = left.arm.visible = !right; r.group.visible = r.arm.visible = true; return r; }

  arms(dt, camera) {
    const h = this.only(), k = ease(this.t, 0.1, 0.75), shake = 0.012 * (this.strain = Math.max(0, (this.strain ?? 0) - 5 * dt)) * Math.sin(this.t * 60), lean = 1.22 * this.u + shake, dir = V(-0.12, 0.93, -0.35).normalize().applyAxisAngle(V(0, 0, 1), lean); // u = 1: over to his left
    const elbow = ELBOW.clone().add(V(this.x, 0, 0)), wrist = elbow.clone().addScaledVector(dir, FORE), away = elbow.clone().add(V(0.12, -0.1, 0.35)); if (wrist.y < TOP + 0.05) wrist.y = TOP + 0.05;
    const q = new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), lean).multiply(facing(0.25, 1.0, -1.45)); h.put(away.lerp(wrist, k), q, elbow, true); h.pose(FIST); this.clasp = wrist; this.upper ??= upper(h.sleeve.material, this.group); this.upper.visible = true;
    const l = (FORE + 0.03) / 0.62, x = V(this.x, 0, 0), from = elbow.clone().sub(x), to = camera.position.clone().add(V(0.3, -0.55, 0.05)).sub(x); h.sleeve.scale.z = l; if (h.sleeve.ink) h.sleeve.ink.scale.z = l; this.upper.position.copy(from); this.upper.quaternion.setFromUnitVectors(UP, to.sub(from).normalize());
    if (this.guide) this.guide.reach = { at: wrist.clone().addScaledVector(dir, 0.055).add(V(-0.02, 0.055, -0.085)), mix: k };
  }
  drop(camera) { const h = this.only(), k = ease(this.t, 0, 0.35) * (1 - ease(this.t, 0.7, 1.1)), at = V(this.x + MID[0] + 0.3, TOP + 0.1, MID[1] + 0.6).lerp(V(this.x + MID[0] - 0.18, TOP + 0.36, MID[1] + 0.1), k); h.put(at, facing(0.35, -0.35), camera.position.clone().add(V(0.42, -0.85, -0.3)), true); h.pose(PEN); }
  pen(camera) {
    const h = this.only(), { t } = this, u = ease(t, 0.55, 0.65) * Math.min(1, Math.max(0, (t - 0.6) / 1.35)), off = ease(t, 2.1, 2.6), on = ease(t, 0, 0.5), P = this.things.paper, wob = t > 0.6 && t < 1.95; if (wob && Math.floor(t * 9) !== this.scratch) { this.scratch = Math.floor(t * 9); this.sound.rec('paper', 0.13, 1.7); }
    const tip = V(-0.045 + 0.13 * u + (wob ? 0.004 * Math.sin(t * 34) : 0), 0.004 + 0.035 * (1 - on) + 0.1 * off, 0.122 + (wob ? 0.007 * Math.cos(t * 27) : 0)).applyEuler(P.rotation).add(P.position); this.write(u);
    const pen = this.things.pen, q = facing(0.35, 0.95, 0); pen.position.copy(tip); pen.quaternion.setFromUnitVectors(UP, V(0.34, 0.8, 0.42).normalize()); const at = tip.clone().add(V(0.066, 0.052, 0.075)).add(V(this.x + 0.25 * off, 0.05 * off, 0.35 * off));
    h.put(at, facing(0.5, -0.32, 0.25), camera.position.clone().add(V(0.28, -0.5, 0.05)), true); h.pose(PEN); if (off > 0) { pen.position.copy(P.position).add(V(0.17, 0.008, 0.02)); pen.quaternion.setFromEuler(new THREE.Euler(Math.PI / 2 - 0.02, 0.2, 0)); }
  }
  rub(dt, camera) {
    this.rubbed = (this.rubbed ?? 9) + dt; const h = this.only(), k = ease(this.t, 0, 0.35), a = Math.exp(-3 * this.rubbed) * Math.sin(17 * this.rubbed), at = V(MID[0] + 0.115 + 0.055 * a, TOP + 0.132 - 0.012 * Math.abs(a), MID[1] + 0.105); this.polish(this.shine);
    const wrist = at.clone().add(V(this.x + 0.04, 0.05, 0.085)); h.put(V(this.x + 0.45, TOP + 0.1, MID[1] + 0.6).lerp(wrist, k), facing(0.3, -0.5, 0.1), camera.position.clone().add(V(0.28, -0.5, 0.05)), true); h.pose(RAG);
    this.things.rag.position.copy(at).add(V(-0.03, -0.012, -0.035)).lerp(V(0.45, TOP + 0.06, MID[1] + 0.5), 1 - k); this.things.rag.rotation.set(0.5, 0.3 + 0.3 * a, 0);
  }
  /** Coins into the jar, one or all that is left. */
  pour(dt) {
    if (this.owed > 0 && (this.next = (this.next ?? 0) - dt) <= 0 && (this.name !== 'coin' || this.t > 0.55)) { const m = this.loose.find((o) => !o.visible); if (m) { this.owed--; this.next = 0.042; m.visible = true; m.position.set(MID[0] - 0.21 + 0.03 * (Math.random() - 0.5), TOP + (this.name === 'coin' ? 0.33 : 0.5), MID[1] + 0.03 * (Math.random() - 0.5)); m.userData.v = 0; m.rotation.set(Math.random() * 3, 0, Math.random() * 3); } }
    for (const m of this.loose) { if (!m.visible) continue; m.userData.v -= 9.8 * dt; m.position.y += m.userData.v * dt; m.rotation.x += 12 * dt; if (m.position.y < TOP + 0.02 + 0.13 * this.coins / FULL) { m.visible = false; this.coins++; this.fill(); this.sound.tone(2100 + 900 * Math.random(), 1900, 0.12, 0.05, 'triangle'); if (this.coins % 3 === 1) this.sound.rec('clip', 0.18, 1.9 + 0.4 * Math.random()); } }
  }
}
/** From his elbow on the table back to his shoulder. */
function upper(material, into) { const g = new THREE.Group(); for (const o of [new THREE.CylinderGeometry(0.062, 0.049, 0.9, 16).translate(0, 0.45, 0), new THREE.SphereGeometry(0.05, 16, 12)]) { const m = new THREE.Mesh(o, material); m.castShadow = m.receiveShadow = true; g.add(m); } into.add(g); return g; }
const BACK = 0.95, KNEAD = { curl: [0.45, 0.4, 0.25], spread: 0.05, thumb: [0.1, 0.45, 0.2] }, HOLD = { curl: [0.5, 0.55, 0.4], spread: 0.03, thumb: [0.15, 0.5, 0.3] };
const COIN = new THREE.CylinderGeometry(0.0165, 0.0165, 0.004, 14), GOLD = new THREE.MeshStandardMaterial({ color: '#e8b13a', roughness: 0.35, metalness: 0.5, emissive: '#3a2404' });

function table() {
  const k = new Kit(); for (let i = 0; i < 4; i++) k.box([0.84, 0.032, 0.128], ['#5d3d27', '#533522', '#66442c', '#583a25'][i], { at: [0, TOP - 0.016, -0.2 + i * 0.1325], vary: 0.03 });
  k.box([0.72, 0.56, 0.02], '#533522', { at: [0, TOP - 0.31, 0.2], vary: 0.02 }).box([0.78, 0.05, 0.03], '#452c1c', { at: [0, TOP - 0.058, -0.21] }).box([0.78, 0.05, 0.03], '#452c1c', { at: [0, TOP - 0.058, 0.21] }); for (const x of [-1, 1]) for (const z of [-1, 1]) k.box([0.045, TOP - 0.03, 0.045], '#452c1c', { at: [x * 0.36, (TOP - 0.03) / 2, z * 0.2], rot: [0, 0, x * -0.03] }); k.cyl(0.03, 0.03, 0.43, '#454b54', { at: [0, 0.215, -0.66], mat: 'metal' }).cyl(0.17, 0.19, 0.03, '#454b54', { at: [0, 0.015, -0.66], sides: 20, mat: 'metal' }).cyl(0.18, 0.18, 0.06, '#8d3f37', { at: [0, 0.42, -0.66], sides: 22 }); return k.build(); // and a stool for her
}
/** Glass, a lid with a slot, a label, and its coins, that come in one by one. */
function jar() {
  const g = new THREE.Group(), coins = new THREE.InstancedMesh(COIN, GOLD, FULL), o = new THREE.Object3D();
  for (let i = 0; i < FULL; i++) { const a = rnd(0, 6.28), r = 0.05 * Math.sqrt(rnd()); o.position.set(r * Math.cos(a), 0.012 + 0.135 * (i / FULL) + rnd(0, 0.006), r * Math.sin(a)); o.rotation.set(rnd(-0.5, 0.5), rnd(0, 3), rnd(-0.5, 0.5)); o.updateMatrix(); coins.setMatrixAt(i, o.matrix); }
  coins.count = 0; coins.castShadow = true; coins.frustumCulled = false; g.add(coins); g.userData.coins = coins;
  const k = new Kit(); k.cyl(0.076, 0.076, 0.17, '#dff4f6', { mat: 'glass', sides: 28, at: [0, 0.087, 0], open: true }).cyl(0.075, 0.075, 0.006, '#cfe6ea', { sides: 28, at: [0, 0.004, 0] }).torus(0.073, 0.006, '#dff4f6', { mat: 'glass', sides: 28, at: [0, 0.172, 0], rot: [Math.PI / 2, 0, 0] }); g.add(k.build());
  const c = page(256, 150, (x) => { x.fillStyle = '#f6f0e2'; x.fillRect(0, 0, 256, 150); x.strokeStyle = '#b5402e'; x.lineWidth = 6; x.strokeRect(9, 9, 238, 132); x.fillStyle = '#23151a'; x.textAlign = 'center'; x.font = '800 50px "Patrick Hand", "Comic Sans MS", cursive'; x.fillText('BAD PIGGY', 128, 72, 220); x.fillText('JAR', 128, 124); });
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.0775, 0.0775, 0.072, 16, 1, true, -0.62, 1.24), new THREE.MeshStandardMaterial({ map: c.map, roughness: 0.9 })); m.position.y = 0.09; g.add(m); return g;
}
function page(w, h, paint) { const c = document.createElement?.('canvas'); if (!c) return { map: null }; c.width = w; c.height = h; paint?.(c.getContext('2d')); const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4; return { c, map }; }
function draw(c, sign, k) {
  if (!c) return; const x = c.getContext('2d'), hand = '"Patrick Hand", "Comic Sans MS", cursive'; x.fillStyle = '#f6f0e2'; x.fillRect(0, 0, 512, 700); x.fillStyle = '#23151a'; x.textAlign = 'center'; x.font = `800 60px ${hand}`; x.fillText('CONTRACT', 256, 84); x.fillRect(110, 102, 292, 5); x.textAlign = 'left'; x.font = `600 31px ${hand}`;
  let y = 152; const words = { 4: 'Lily is always right.', 9: 'Begging is allowed.', 12: 'Begging is encouraged.' }; x.lineWidth = 4; for (let i = 1; i < 13; i++, y += 36) { x.fillStyle = '#23151a'; x.fillText(`${i}.`, 36, y); if (words[i]) x.fillText(words[i], 86, y); else { x.strokeStyle = '#a89b94'; x.beginPath(); const end = 300 + ((i * 83) % 150); for (let q = 86; q < end; q += 6) x.lineTo(q, y - 9 + 5 * Math.sin(q * 0.5 + i)); x.stroke(); } }
  x.strokeStyle = '#23151a'; x.lineWidth = 3; x.beginPath(); x.moveTo(150, 640); x.lineTo(470, 640); x.stroke(); x.fillStyle = '#b5402e'; x.font = `800 42px ${hand}`; x.fillText('X', 108, 640);
  if (k > 0) { x.save(); x.beginPath(); x.rect(150, 560, 320 * k, 120); x.clip(); x.fillStyle = '#2b3f8f'; x.translate(166, 630); x.rotate(-0.05); x.font = `700 56px ${hand}`; x.fillText(sign || 'Piggy', 0, 0, 280); x.restore(); }
}
function paper() { const p = page(512, 700), m = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.41).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: p.map, roughness: 0.95 })), g = new THREE.Group(); m.position.y = 0.003; m.receiveShadow = true; g.add(m); g.rotation.y = 0.05; g.userData = p; draw(p.c, '', 0); return g; }
function pen() { const k = new Kit(); k.cyl(0.0012, 0.0045, 0.018, '#c4933f', { sides: 10, at: [0, 0.009, 0], mat: 'metal' }).cyl(0.0052, 0.0058, 0.11, '#b5402e', { sides: 12, at: [0, 0.073, 0] }).cyl(0.006, 0.006, 0.012, '#c4933f', { sides: 12, at: [0, 0.133, 0], mat: 'metal' }); const g = k.build(); g.position.set(MID[0] + 0.2, TOP + 0.008, MID[1]); g.rotation.set(Math.PI / 2, 0, 0.2); return g; }
function rag() { const g = new THREE.SphereGeometry(1, 14, 10), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)); p.setXYZ(i, p.getX(i) * (0.062 + 0.01 * Math.sin(5 * a)), p.getY(i) * 0.02 + 0.006 * Math.sin(7 * a), p.getZ(i) * (0.05 + 0.008 * Math.cos(4 * a))); } g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#d9c39a', roughness: 1, flatShading: true })); m.castShadow = true; return m; }
/** Her new boots: black leather to the shin, laces, and one metal buckle each. */
function boots() {
  const g = new THREE.Group(), leather = [], black = new THREE.MeshStandardMaterial({ color: '#2a2226', roughness: 0.95 }), side = new THREE.Shape(); leather.push(black);
  side.moveTo(-0.055, 0.018); side.lineTo(-0.062, 0.2); side.quadraticCurveTo(0, 0.215, 0.05, 0.2); side.lineTo(0.042, 0.115); side.quadraticCurveTo(0.06, 0.09, 0.11, 0.082); side.quadraticCurveTo(0.165, 0.074, 0.168, 0.018); side.closePath();
  const upper = new THREE.ExtrudeGeometry(side, { depth: 0.044, bevelEnabled: true, bevelThickness: 0.018, bevelSize: 0.01, bevelSegments: 5, curveSegments: 10 }).translate(0, 0, -0.022).rotateY(-Math.PI / 2);
  for (const s of [-1, 1]) {
    const b = new THREE.Group(), m = new THREE.Mesh(upper, black), k = new Kit(); m.castShadow = m.receiveShadow = true; b.add(m);
    k.box([0.082, 0.022, 0.24], '#15100f', { at: [0, 0.011, 0.055], vary: 0.02 }).box([0.08, 0.018, 0.07], '#15100f', { at: [0, 0.012, -0.03] }).torus(0.044, 0.011, '#f1e7d6', { at: [0, 0.212, -0.004], rot: [Math.PI / 2, 0, 0], sides: 18, tube: 7 });
    for (let i = 0; i < 4; i++) k.box([0.044, 0.005, 0.006], '#ffb27d', { at: [0, 0.122 + i * 0.021, 0.056 + 0.0022 * i], rot: [0, 0, i % 2 ? 0.2 : -0.2], vary: 0 });
    k.box([0.09, 0.02, 0.012], '#3a2e31', { at: [0, 0.098, 0.082], rot: [-0.9, 0, 0] }).box([0.036, 0.03, 0.006], '#dfe6ec', { at: [0, 0.104, 0.09], rot: [-0.9, 0, 0], mat: 'metal' }).box([0.02, 0.014, 0.008], '#3a2e31', { at: [0, 0.1045, 0.0905], rot: [-0.9, 0, 0] }).box([0.004, 0.024, 0.01], '#dfe6ec', { at: [0, 0.105, 0.091], rot: [-0.9, 0, 0], mat: 'metal' });
    b.add(k.build()); b.position.set(s * 0.075, 0, -0.02); b.rotation.y = s * 0.16; g.add(b);
  }
  g.userData.leather = leather; return g;
}

/** The high back of the chair she is on, with a cushion as soft as a shoulder. */
function back() { const k = new Kit(); k.box([0.46, 0.5, 0.05], '#8d3f37', { at: [0, BACK - 0.25, -0.27] }).cyl(0.045, 0.045, 0.5, '#a24a40', { at: [0, BACK, -0.27], rot: [0, 0, Math.PI / 2], sides: 18 }); for (const s of [-1, 1]) k.box([0.04, 0.72, 0.04], '#452c1c', { at: [s * 0.21, 0.36, -0.3] }).box([0.04, 0.4, 0.04], '#452c1c', { at: [s * 0.21, 0.2, -0.75] }).box([0.03, 0.03, 0.42], '#452c1c', { at: [s * 0.21, 0.36, -0.52] }); k.box([0.46, 0.05, 0.46], '#8d3f37', { at: [0, 0.4, -0.54] }); return k.build(); }
function flat(w, h, paint, pw, ph) { const p = page(pw, ph, paint), m = new THREE.Mesh(new THREE.PlaneGeometry(w, h).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: p.map, roughness: 0.95, side: THREE.DoubleSide })), g = new THREE.Group(); m.position.y = 0.003; m.receiveShadow = true; g.add(m); g.userData = p; return g; }
function review(c, n) {
  if (!c) return; const x = c.getContext('2d'), hand = '"Patrick Hand", "Comic Sans MS", cursive'; x.fillStyle = '#f6f0e2'; x.fillRect(0, 0, 512, 700); x.fillStyle = '#23151a'; x.textAlign = 'center'; x.font = `800 52px ${hand}`; x.fillText('PERFORMANCE', 256, 86); x.fillText('REVIEW', 256, 140); x.fillRect(90, 160, 332, 5); x.textAlign = 'left';
  [['Obedience', '7'], ['Stamina', '?'], ['Begging', '10']].forEach(([w, m], i) => { const y = 270 + i * 130; x.fillStyle = '#23151a'; x.font = `600 50px ${hand}`; x.fillText(w, 50, y); x.strokeStyle = '#23151a'; x.lineWidth = 4; x.strokeRect(350, y - 62, 104, 84); if (n > i) { x.fillStyle = '#b5402e'; x.textAlign = 'center'; x.font = `800 70px ${hand}`; x.fillText(m, 402, y + 4); x.textAlign = 'left'; } });
}
function form() { const g = flat(0.3, 0.41, null, 512, 700); review(g.userData.c, 0); g.userData.n = 0; g.rotation.y = -0.04; return g; }
function bell() { const k = new Kit(); k.cyl(0.05, 0.055, 0.012, '#3a2e31', { at: [0, 0.006, 0], sides: 22 }).cyl(0.02, 0.047, 0.042, '#e8b13a', { at: [0, 0.034, 0], sides: 24, mat: 'metal' }).cyl(0.008, 0.02, 0.012, '#e8b13a', { at: [0, 0.061, 0], sides: 18, mat: 'metal' }).cyl(0.007, 0.007, 0.016, '#dfe6ec', { at: [0, 0.074, 0], sides: 12, mat: 'metal' }).cyl(0.012, 0.012, 0.006, '#dfe6ec', { at: [0, 0.083, 0], sides: 14, mat: 'metal' }); return k.build(); }
function pens() { const g = new THREE.Group(); for (const c of ['#2b6f8f', '#3f7a4a']) { const k = new Kit(); k.cyl(0.0058, 0.0058, 0.12, c, { rot: [Math.PI / 2, 0, 0], sides: 12 }).cyl(0.0056, 0.0012, 0.018, '#c4933f', { at: [0, 0, -0.069], rot: [Math.PI / 2, 0, 0], sides: 10, mat: 'metal' }); const p = k.build(); p.visible = false; p.rotation.y = 0.15; g.add(p); } return g; }
/** Her mug, in more pieces than it should be. */
function mug() { const k = new Kit(); for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.3, r = 0.035 + 0.02 * (i % 3); k.box([0.035, 0.007, 0.05 - 0.004 * i], i % 2 ? '#c76a4a' : '#b85a3d', { at: [r * Math.cos(a), 0.008 + 0.005 * (i % 2), r * Math.sin(a)], rot: [0.25 * Math.sin(i * 2), a, 0.3 * Math.cos(i * 3)] }); } k.cyl(0.036, 0.034, 0.035, '#b85a3d', { at: [0.01, 0.02, 0], sides: 18, open: true }).cyl(0.034, 0.034, 0.006, '#8f4530', { at: [0.01, 0.005, 0], sides: 18 }).torus(0.022, 0.006, '#c76a4a', { at: [-0.1, 0.008, 0.05], rot: [Math.PI / 2, 0, 0.4], sides: 14 }); return k.build(); }
function score(c, s) { if (!c) return; const x = c.getContext('2d'); x.fillStyle = '#f6f0e2'; x.fillRect(0, 0, 256, 256); x.strokeStyle = '#b5402e'; x.lineWidth = 10; x.strokeRect(14, 14, 228, 228); x.fillStyle = '#23151a'; x.textAlign = 'center'; x.font = '800 200px "Patrick Hand", "Comic Sans MS", cursive'; x.fillText(s ?? '', 128, 198); }
function card() { const p = page(256, 256), g = new THREE.Group(), m = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.17, 0.006), new THREE.MeshStandardMaterial({ map: p.map, roughness: 0.95 })); m.position.y = 0.085; m.rotation.x = -0.16; m.castShadow = true; g.add(m); g.rotation.y = -0.12; g.userData = p; score(p.c); return g; }
function fly() { const g = new THREE.Group(), dark = new THREE.MeshStandardMaterial({ color: '#23202a', roughness: 0.6 }), pale = new THREE.MeshStandardMaterial({ color: '#dfeaf0', transparent: true, opacity: 0.55, side: THREE.DoubleSide }), b = new THREE.Mesh(new THREE.SphereGeometry(0.009, 10, 8), dark), h = new THREE.Mesh(new THREE.SphereGeometry(0.006, 8, 6), dark), wings = []; b.scale.z = 1.4; h.position.z = 0.014; g.add(b, h); for (const s of [-1, 1]) { const p = new THREE.Group(), w = new THREE.Mesh(new THREE.CircleGeometry(0.011, 10).scale(1, 0.55, 1).rotateX(-Math.PI / 2).translate(s * 0.011, 0.006, 0), pale); p.add(w); p.userData.s = s; wings.push(p); g.add(p); } g.userData.wings = wings; return g; }
function cup() { const k = new Kit(); k.cyl(0.042, 0.038, 0.09, '#c76a4a', { sides: 20, open: true }).cyl(0.038, 0.038, 0.006, '#8f4530', { at: [0, -0.042, 0], sides: 20 }).torus(0.026, 0.007, '#c76a4a', { at: [0.05, 0, 0], sides: 16 }); return k.build(); }
function sheet() { return flat(0.21, 0.297, (x) => { x.fillStyle = '#f6f0e2'; x.fillRect(0, 0, 210, 297); x.strokeStyle = '#a89b94'; x.lineWidth = 3; for (let y = 40; y < 270; y += 24) { x.beginPath(); x.moveTo(24, y); x.lineTo(110 + ((y * 37) % 76), y); x.stroke(); } }, 210, 297); }
/** The boot off her foot. */
function loose() { const g = boots(), b = g.children[0]; g.children[1].removeFromParent(); b.position.set(0, 0, 0); b.rotation.y = 0; g.userData.leather[0].emissive.set('#2a1c18'); return g; }
function seat() { const k = new Kit(); k.cyl(0.03, 0.03, 0.4, '#454b54', { at: [-0.48, 0.2, -0.5], mat: 'metal' }).cyl(0.17, 0.19, 0.03, '#454b54', { at: [-0.48, 0.015, -0.5], sides: 20, mat: 'metal' }).cyl(0.18, 0.18, 0.06, '#8d3f37', { at: [-0.48, 0.42, -0.5], sides: 22 }); return k.build(); }
/** The last light there is. */
function candle() { const g = new THREE.Group(), k = new Kit(); k.cyl(0.05, 0.055, 0.012, '#c4933f', { at: [0, 0.006, 0], sides: 20, mat: 'metal' }).cyl(0.02, 0.022, 0.11, '#f3e8cf', { at: [0, 0.067, 0], sides: 16 }).cyl(0.0015, 0.0015, 0.014, '#23151a', { at: [0, 0.128, 0], sides: 6 }); const f = new THREE.Mesh(new THREE.SphereGeometry(0.0095, 12, 10).scale(1, 2.1, 1), new THREE.MeshBasicMaterial({ color: '#ffd27a' })); f.position.y = 0.152; f.visible = false; g.add(k.build(), f); g.position.set(MID[0], TOP, MID[1]); g.userData.lit = (on) => { f.visible = on; }; return g; }
const WOOL = ['#8d3f37', '#e9dcc4', '#8d3f37', '#3f6d6a', '#e9dcc4', '#8d3f37'];
function blanket() { const k = new Kit(); for (let i = 0; i < 5; i++) k.box([0.27 - 0.006 * i, 0.017, 0.2], WOOL[i], { at: [0.22, 0.009 + 0.0175 * i, 0.02], vary: 0.03 }); return k.build(); }
/** The same one round the two of them, as he sees it. */
function cover() { const g = new THREE.PlaneGeometry(1.7, 0.75, 34, 14), p = g.attributes.position, c = new Float32Array(p.count * 3), col = new THREE.Color(); for (let i = 0; i < p.count; i++) { const x = p.getX(i), v = 0.375 - p.getY(i); p.setXYZ(i, x, -v * 0.62 - 0.05 * Math.cos(x * 5) * (1 - v), 0.05 + v * 0.35 + 0.02 * Math.sin(x * 17 + v * 4) - 0.18 * x * x); col.set(WOOL[Math.min(5, Math.floor(v * 8))]); c.set([col.r, col.g, col.b], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide, flatShading: true, emissive: '#2a1a12' })); m.frustumCulled = false; return m; }
function wand() { const k = new Kit(); k.cyl(0.008, 0.008, 0.36, '#f1e7d6', { at: [0, 0.22, 0], sides: 10 }).cyl(0.013, 0.011, 0.1, '#3f6d6a', { at: [0, 0.36, 0], sides: 12 }).cyl(0.03, 0.036, 0.07, '#dfe6ec', { at: [0, 0.03, 0], sides: 12 }).ball(0.034, '#cfd8de', { at: [0, 0, 0] }); return k.build(); }
/** Three drawers with their numbers on. */
function drawers() {
  const g = new THREE.Group(), k = new Kit(), H = 0.78, ys = [0.625, 0.385, 0.145]; k.box([0.5, 0.03, 0.44], '#5d3d27', { at: [0, H, 0] }).box([0.03, H, 0.42], '#452c1c', { at: [-0.225, H / 2, 0] }).box([0.03, H, 0.42], '#452c1c', { at: [0.225, H / 2, 0] }).box([0.44, H, 0.02], '#452c1c', { at: [0, H / 2, -0.2] }).box([0.44, 0.03, 0.4], '#452c1c', { at: [0, 0.015, 0] }); for (const y of [0.505, 0.265]) k.box([0.44, 0.012, 0.4], '#452c1c', { at: [0, y, 0] }); g.add(k.build());
  const made = ys.map((y, i) => { const d = new THREE.Group(), q = new Kit(); q.box([0.41, 0.215, 0.022], '#8f6340', { at: [0, y, 0.205], vary: 0.02 }).box([0.39, 0.012, 0.36], '#6d4a2f', { at: [0, y - 0.09, 0.02] }).box([0.012, 0.13, 0.36], '#6d4a2f', { at: [-0.19, y - 0.03, 0.02] }).box([0.012, 0.13, 0.36], '#6d4a2f', { at: [0.19, y - 0.03, 0.02] }).ball(0.017, '#c4933f', { at: [0, y, 0.235], mat: 'metal' }); if (i === 1) q.box([0.024, 0.014, 0.2], '#b9c2cb', { at: [0.02, y - 0.07, 0.07], rot: [0, 0.5, 0], mat: 'metal' }).torus(0.024, 0.009, '#b9c2cb', { at: [0.075, y - 0.07, 0.16], rot: [Math.PI / 2, 0, 0], sides: 14, mat: 'metal' }); d.add(q.build()); const n = page(96, 96, (x) => { x.fillStyle = '#f6f0e2'; x.fillRect(0, 0, 96, 96); x.fillStyle = i === 2 ? '#b5402e' : '#23151a'; x.textAlign = 'center'; x.font = '800 74px "Patrick Hand", "Comic Sans MS", cursive'; x.fillText(String(i + 1), 48, 74); }), m = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.06), new THREE.MeshStandardMaterial({ map: n.map, roughness: 0.95 })); m.position.set(-0.13, y + 0.04, 0.2175); d.add(m); g.add(d); return d; });
  g.userData = { two: made[1], three: made[2], y2: ys[1], y3: ys[2] }; return g;
}
/** The machine that listens: a stand, a box with a needle and a lamp, an ear as big as a plate, and a button. */
function ear() {
  const g = new THREE.Group(), k = new Kit(), X = -0.14 - MID[0], Z = 1.2 - MID[1]; k.cyl(0.16, 0.19, 0.03, '#3a4049', { at: [X, 0.015, Z], sides: 22, mat: 'metal' }).cyl(0.025, 0.03, 0.95, '#454b54', { at: [X, 0.49, Z], mat: 'metal' }).box([0.36, 0.24, 0.18], '#3f6d6a', { at: [X, 1.08, Z], vary: 0.02 }).box([0.38, 0.02, 0.2], '#c4933f', { at: [X, 1.21, Z], mat: 'metal' }).box([0.38, 0.02, 0.2], '#c4933f', { at: [X, 0.96, Z], mat: 'metal' }).pipe([[X, 1.2, Z], [X, 1.3, Z], [X - 0.02, 1.36, Z + 0.02]], 0.018, '#c4933f'); g.add(k.build());
  const dial = page(160, 110, (x) => { x.fillStyle = '#f6f0e2'; x.fillRect(0, 0, 160, 110); x.strokeStyle = '#23151a'; x.lineWidth = 4; x.beginPath(); x.arc(80, 98, 68, Math.PI * 1.12, Math.PI * 1.88); x.stroke(); x.strokeStyle = '#ff9b3d'; x.lineWidth = 11; x.beginPath(); x.arc(80, 98, 60, Math.PI * 1.45, Math.PI * 1.75); x.stroke(); }), face = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.11), new THREE.MeshStandardMaterial({ map: dial.map, roughness: 0.9 })); face.position.set(X - 0.07, 1.09, Z + 0.0915); g.add(face);
  const needle = new THREE.Group(), n = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.066, 0.003).translate(0, 0.033, 0), new THREE.MeshStandardMaterial({ color: '#b5402e' })); needle.add(n); needle.position.set(X - 0.07, 1.047, Z + 0.095); g.add(needle);
  const lamp = new THREE.MeshStandardMaterial({ color: '#ff6b57' }), l = new THREE.Mesh(new THREE.SphereGeometry(0.018, 14, 10), lamp); l.position.set(X + 0.115, 1.15, Z + 0.095); g.add(l);
  const button = new THREE.Group(), b = new Kit(); b.cyl(0.026, 0.026, 0.016, '#c2332c', { at: [X + 0.115, 1.05, Z + 0.1], rot: [Math.PI / 2, 0, 0], sides: 20 }); button.add(b.build()); g.add(button);
  const horn = new THREE.Group(), pts = []; for (let i = 0; i <= 12; i++) { const u = i / 12; pts.push(new THREE.Vector2(0.018 + 0.135 * u ** 2.4, 0.2 * u)); } const h = new THREE.Mesh(new THREE.LatheGeometry(pts, 26), new THREE.MeshStandardMaterial({ color: '#d9a441', roughness: 0.4, metalness: 0.5, side: THREE.DoubleSide, emissive: '#2c1c06' })); h.rotation.x = 1.25; h.castShadow = true; horn.add(h); horn.position.set(X - 0.02, 1.36, Z + 0.02); g.add(horn);
  g.userData = { needle, lamp, button, horn }; return g;
}
/** Outside, at the snowed-in window. */
function walkers() { const p = page(256, 138), m = new THREE.Mesh(new THREE.PlaneGeometry(1.13, 0.61), new THREE.MeshBasicMaterial({ map: p.map, transparent: true, depthWrite: false })), g = new THREE.Group(); m.position.set(-0.85 - MID[0], 2.17, -2.235 - MID[1]); g.add(m); g.userData = p; return g; }
const PASS = [{ h: 92, hat: 'bobble' }, { h: 106, hat: 'flat' }, { h: 84, hat: 'helmet' }, { h: 98, hat: 'bobble' }];
function passing(c, w) {
  if (!c) return; const x = c.getContext('2d'); x.clearRect(0, 0, 256, 138);
  const one = (px, h, hat, look, old) => { const y = 142 - h; x.fillStyle = '#141b2c'; x.beginPath(); x.ellipse(px, y + 14, 12, 14, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(px + (old ? -6 : 0), y + 62, old ? 30 : 25, 38, 0, 0, 7); x.fill(); x.fillRect(px - 25, y + 60, 50, 100); if (hat === 'bobble') { x.beginPath(); x.ellipse(px, y + 4, 13, 9, 0, 0, 7); x.fill(); x.beginPath(); x.arc(px, y - 7, 5, 0, 7); x.fill(); } if (hat === 'flat') x.fillRect(px - 17, y - 3, 34, 6); if (hat === 'helmet') { x.beginPath(); x.arc(px, y + 7, 15, 0, 7); x.fill(); } if (old) { x.beginPath(); x.arc(px - 7, y - 3, 9, 0, 7); x.fill(); x.fillRect(px + 27, y + 34, 4, 90); } if (look) { x.fillStyle = '#f8f1ea'; for (const s of [-5, 5]) { x.beginPath(); x.arc(px + s, y + 13, 3.6, 0, 7); x.fill(); } x.fillStyle = '#141b2c'; for (const s of [-5, 5]) { x.beginPath(); x.arc(px + s, y + 14, 1.7, 0, 7); x.fill(); } } };
  if (w.granny === undefined) { w.pos = (w.pos ?? 0) + (w.heard > 0.3 ? 0.35 : 2.6); PASS.forEach((p, i) => { const px = ((w.pos - i * 115) % 460) - 40; if (px > -40 && px < 296) one(px, p.h + 2 * Math.abs(Math.sin(px * 0.13)), p.hat, w.heard > 0.3); }); } else { const px = Math.min(128, -40 + 130 * w.granny); one(px, 78 + (px < 128 ? 2 * Math.abs(Math.sin(px * 0.16)) : 0), null, px >= 128, true); }
}
/** Four winter coats, thrown over an arm each. */
function coats() { const g = new THREE.Group(); [['#c65a4c', '#f3e8d2'], ['#4d7ea6', '#2f5575'], ['#e8b455', '#a87c33'], ['#7a9a6c', '#f3e8d2']].forEach(([a, b]) => { const k = new Kit(); for (const s of [-1, 1]) { k.box([0.035, 0.5, 0.24], a, { at: [s * 0.062, -0.25, 0], rot: [0, 0, s * 0.05], vary: 0.03 }).box([0.04, 0.03, 0.245], b, { at: [s * 0.075, -0.5, 0], rot: [0, 0, s * 0.05] }); } k.cyl(0.075, 0.075, 0.24, a, { at: [0, -0.012, 0], rot: [Math.PI / 2, 0, 0], sides: 16 }).cyl(0.032, 0.027, 0.4, a, { at: [0.095, -0.24, 0.07], rot: [0, 0, 0.08], sides: 12 }).cyl(0.034, 0.034, 0.04, b, { at: [0.11, -0.45, 0.07], sides: 12 }); g.add(k.build()); }); return g; }
function hat() { const k = new Kit(); k.cyl(0.27, 0.27, 0.014, '#2b2126', { sides: 30 }).cyl(0.14, 0.15, 0.13, '#2b2126', { at: [0, 0.07, 0], sides: 24 }); return k.build(); }
function feather() {
  const g = new THREE.Group(), s = new THREE.Shape(), mat = (color) => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.55, roughness: 0.9, side: THREE.DoubleSide }); s.moveTo(0, -0.045); for (const [x, y] of [[0.011, -0.03], [0.009, -0.024], [0.016, -0.008], [0.013, -0.002], [0.017, 0.016], [0.012, 0.04]]) s.lineTo(x, y); s.quadraticCurveTo(0.006, 0.062, 0, 0.07); s.quadraticCurveTo(-0.009, 0.058, -0.013, 0.036); for (const [x, y] of [[-0.016, 0.012], [-0.011, 0.007], [-0.014, -0.012], [-0.008, -0.03]]) s.lineTo(x, y); s.closePath();
  const vane = new THREE.Mesh(new THREE.ShapeGeometry(s), mat('#ff9b3d')), tip = new THREE.Mesh(new THREE.ShapeGeometry(s), mat('#f8f1ea')), quill = new THREE.Mesh(new THREE.CylinderGeometry(0.0009, 0.0013, 0.14, 6).translate(0, -0.012, 0.0015), mat('#f8f1ea')); tip.scale.setScalar(0.5); tip.position.set(0, 0.035, 0.0008); g.add(vane, tip, quill); return g;
}
