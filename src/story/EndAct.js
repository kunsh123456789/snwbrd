import * as THREE from 'three';
import { Kit } from '../lab/Kit.js';
import { GRIPS, facing } from './Hands.js';

const { smoothstep: ease, lerp } = THREE.MathUtils, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0);
const mix = (a, b, k) => a + (b - a) * k;

/**
 * What is done in the scenes of endact.js, one thing at a time (`act`):
 *   stood, grab, sleeve                         at the bench: she is stood there, they both have hold of the part, and then she has him
 *   cuffed, rattle, slip, creep, heard, taser, zap   next to the skier
 *   steel, strain, cushion, sit, rise, freed, away, walk   and what she tells him
 *   excited, mmf, wall, back, rattled           the skier
 *   blink, faces, huge, nearer, out, end        the ninth part, and what hears it
 *   black, null                                 nothing to see; everything back where it belongs
 */
export class EndAct {
  constructor(lab) { this.lab = lab; this.name = null; this.t = 0; this.kind = null; this.shake = 0; this.made = null; }
  get cellar() { return this.lab.cellar; }
  make() {
    if (this.made) return this.made; const m = this.made = {};
    m.cuffs = [-1, 1].map(() => { const k = new Kit(), g = new THREE.Group(); k.torus(0.041, 0.0065, '#b9c2c9', { mat: 'metal', sides: 30 }).torus(0.041, 0.0065, '#8d979f', { mat: 'metal', sides: 30, at: [0, 0, -0.012] }).box([0.03, 0.022, 0.03], '#8d979f', { mat: 'metal', at: [0, -0.05, 0.008] }); g.add(k.build()); return g; });
    m.links = Array.from({ length: 9 }, (_, i) => { const k = new Kit(); k.torus(0.012, 0.0034, '#aab4ba', { mat: 'metal', sides: 16 }); const o = k.build(); o.userData.turn = i % 2 ? Math.PI / 2 : 0; return o; });
    m.steel = [-1, 1].map((s) => { const k = new Kit(), g = new THREE.Group(); k.cyl(0.0455, 0.0455, 0.07, '#6f7980', { mat: 'metal', sides: 34, open: true, rot: [Math.PI / 2, 0, 0] }).torus(0.0455, 0.0065, '#525b62', { mat: 'metal', sides: 34, at: [0, 0, -0.034] }).torus(0.0455, 0.0065, '#525b62', { mat: 'metal', sides: 34, at: [0, 0, 0.034] }).box([0.036, 0.045, 0.055], '#525b62', { mat: 'metal', at: [-s * 0.054, 0, 0] }); for (const z of [-0.018, 0.018]) k.ball(0.006, '#c3ccd2', { mat: 'metal', at: [0, 0.047, z] }); g.add(k.build()); return g; });
    { const k = new Kit(); k.box([1, 0.03, 0.04], '#525b62', { mat: 'metal' }); m.bar = k.build(); }
    { const k = new Kit(), g = new THREE.Group(); k.box([0.036, 0.05, 0.15], '#23262c', { at: [0, 0, 0], soft: 0.008 }).box([0.038, 0.02, 0.09], '#e8c53a', { at: [0, 0.012, -0.02] }).box([0.034, 0.1, 0.04], '#23262c', { at: [0, -0.055, 0.04], rot: [0.25, 0, 0] }); for (const s of [-1, 1]) k.cyl(0.0035, 0.0035, 0.03, '#d8dfe4', { mat: 'metal', at: [s * 0.011, 0.006, -0.088], rot: [Math.PI / 2, 0, 0] }); g.add(k.build());
      m.arc = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(3 * 2 * 12), 3)), new THREE.LineBasicMaterial({ color: 0x9fe4ff, toneMapped: false })); m.arc.frustumCulled = false; m.spark = new THREE.PointLight(0x8fd8ff, 0, 2.2, 1.6); m.spark.position.z = -0.12; g.add(m.arc, m.spark); m.taser = g; }
    m.dust = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(Float32Array.from({ length: 3 * 260 }, (_, i) => (i % 3 === 0 ? Math.random() * 6 - 1.5 : i % 3 === 1 ? 9 : -6.6 + Math.random() * 4.5)), 3)), new THREE.PointsMaterial({ color: 0xbfb0a0, size: 0.018, transparent: true, opacity: 0.75, depthWrite: false })); m.dust.frustumCulled = false; m.fall = new Float32Array(260);
    for (const o of [...m.cuffs, ...m.links, ...m.steel, m.bar, m.taser, m.dust]) o.visible = false;
    return m;
  }
  /** Into the room it plays in. */
  enter(scene, x, below) {
    this.x = x; this.below = below; const m = this.make(), { hands } = this.lab.body; this.cuffs = 0; this.steel = 0; this.low = this.lap = 0; this.on = true;
    for (const o of [...m.links, m.bar, m.taser]) scene.add(o); hands.both.forEach((h, i) => { h.arm.add(m.cuffs[i], m.steel[i]); m.cuffs[i].position.set(0, 0, 0.012); m.steel[i].position.set(0, 0, 0.014); });
    if (below) { this.cellar.group.add(m.dust); this.cellar.behind.visible = true; const l = this.cellar.fill; l.position.set(x + 2.5, l.position.y - 0.75, -6.2); l.color.set(0xffc98f); this.cellar.ninth.visible = true; this.cellar.eyelet.visible = false; }
  }
  /** As if nothing had been. */
  leave() {
    if (!this.on) return; this.on = false; const { lab, made: m } = this, c = this.cellar, { hands } = lab.body; this.kind = null; this.name = null; this.shake = 0; lab.guide.reach = null;
    for (const o of [...m.cuffs, ...m.links, ...m.steel, m.bar, m.taser, m.dust]) { o.visible = false; o.removeFromParent(); } hands.group.visible = false; hands.left.group.visible = hands.left.arm.visible = hands.right.group.visible = hands.right.arm.visible = true; hands.group.removeFromParent();
    if (this.below) { c.behind.visible = false; c.fill.position.copy(c.fill.userData.home); c.fill.color.set(0xffd9a8); } c.skier.look = 0; c.cushion.position.copy(c.cushion.userData.home); c.cushion.visible = true; c.eyelet.visible = false; this.lights(1); lab.silent = false; document.getElementById('act-over')?.remove();
  }
  /** The lamps of the cellar, and all that glows in it. */
  lights(k) {
    const c = this.cellar; this.lamps ??= (() => { const l = []; c.scene.traverse((o) => { if (o.isLight && o !== this.made?.spark) l.push([o, o.intensity]); }); return l; })(); for (const [o, was] of this.lamps) o.intensity = was * k;
    if (k > 0.99 || k <= 0) c.group.traverse((o) => { if (o.isMesh && o.material.isMeshBasicMaterial && o !== c.eyelet && !o.name.startsWith('INK')) { if (k <= 0) { o.userData.lit ??= o.visible; o.visible = false; } else if (o.userData.lit !== undefined) { o.visible = o.userData.lit; delete o.userData.lit; } } });
  }
  act(name) {
    const { lab } = this, { sound, guide, glass } = lab, m = this.made, c = this.cellar, stay = (o) => { Object.assign(guide.staying, o); guide.landed = 9; }; this.name = name; if (!['heard'].includes(name)) this.t = 0;
    if (name === null) return this.leave();
    if (name === 'black') { glass.stay('black'); sound.rec('thud', 0.5, 0.6); this.kind = null; lab.body.hands.group.visible = false; m.taser.visible = false; guide.reach = null; }
    if (name === 'stood') { if (!guide.loose) guide.getUp(); lab.coming = { t: 99 }; guide.group.rotation.y = Math.atan2(lab.camera.position.x - guide.group.position.x, lab.camera.position.z - guide.group.position.z); }
    if (name === 'grab') { lab.coming.free = true; this.kind = 'part'; this.took = 0; sound.rec('cloth', 0.5, 1.3); sound.rec('metal', 0.4, 0.8, 0.45); lab.body.kept = lab.body.kept.filter((id) => id !== 'ninth'); }
    if (name === 'sleeve') { this.kind = 'sleeve'; this.start = lab.body.hands.right.palm.position.clone(); glass.stay('fading'); sound.rec('cloth', 0.8, 0.9); sound.rec('metal', 0.5, 0.7, 0.35); }
    if (name === 'cuffed' || name === 'steel') { this.kind = 'bound'; this[name === 'steel' ? 'steel' : 'cuffs'] = 1; glass.wake(); sound.rec('metal', 0.35, name === 'steel' ? 0.6 : 1.2, 0.5); if (name === 'cuffed') { c.skier.look = 0.9; } else c.skier.look = 1.0; }
    if (name === 'rattle' || name === 'strain') for (const d of [0.1, 0.35, 0.6]) sound.rec('metal', 0.4, name === 'strain' ? 0.65 : 1.5, d);
    if (name === 'slip') { sound.rec('clip', 0.5, 1.4, 0.55); sound.rec('metal', 0.35, 1.6, 0.95); }
    if (name === 'heard') this.glance('look');
    if (name === 'creep') { this.kind = null; lab.body.hands.group.visible = false; this.cuffs = 0; }
    if (name === 'taser') { this.kind = 'taser'; guide.staying.stance = 'shoulder'; sound.rec('cloth', 0.4, 1.4); }
    if (name === 'zap') { this.kind = 'zap'; this.shake = 1; glass.stay('zap'); [90, 97, 184].forEach((f) => sound.tone(f, f * 1.02, 0.8, 0.09, 'sawtooth')); sound.tone(3200, 2100, 0.7, 0.02, 'square'); sound.yell(2); }
    if (name === 'excited' || name === 'mmf') { c.skier.mmf(); if (name === 'excited') for (const d of [0.05, 0.25, 0.45, 0.65]) sound.rec('metal', 0.35, 0.9, d); }
    if (name === 'rattled') { c.skier.look = 0.9; c.skier.mmf(); for (const d of [0.05, 0.22, 0.4, 0.58, 0.75]) sound.rec('metal', 0.45, 0.85, d); }
    if (name === 'wall') c.skier.look = -2.2; if (name === 'back') c.skier.look = 0.9;
    if (name === 'cushion') { this.lift = 0; sound.rec('cloth', 0.6, 0.9, 0.7); }
    if (name === 'freed' || name === 'strain') this.lap = 0;
    if (name === 'sit') { this.lap = 1; stay({ at: [1.6, -4.75, 0.11], turn: Math.PI + 0.75, stance: 'huddle' }); lab.silent = true; this.lift = null; c.cushion.visible = true; c.cushion.position.set(1.6, 0.05, -4.75); c.skier.look = 1.1; }
    if (name === 'rise') { stay({ at: [1.6, -4.8], turn: Math.PI, stance: 'home' }); sound.rec('cloth', 0.35, 1); }
    if (name === 'freed') { sound.rec('clip', 0.7, 0.7, 0.5); sound.rec('metal', 0.7, 0.6, 0.85); sound.rec('thud', 0.4, 1.2, 1.1); }
    if (name === 'away') { stay({ turn: 0.5 }); }
    if (name === 'walk') { this.kind = null; lab.body.hands.group.visible = false; for (let i = 0; i < 5; i++) sound.rec('wood', 0.22, 0.75 + 0.06 * (i % 2), 0.25 + i * 0.5); }
    if (name === 'blink') { this.kind = null; lab.body.hands.group.visible = false; this.beep = 0; c.eyelet.visible = true; stay({ at: [1.05, -4.6], turn: 1.05, stance: 'home' }); }
    if (name === 'faces') { stay({ turn: Math.PI - 0.15 }); }
    if (name === 'huge' || name === 'nearer' || name === 'out') { const far = name === 'huge' ? 0.7 : 1; this.shake = far; sound.tone(46, 27, 1.5, 0.5 * far, 'sine'); sound.tone(70, 32, 0.9, 0.22 * far, 'triangle', 0.05); sound.rec('boom', 0.7 * far, 0.5); sound.rec('land', 0.5 * far, 0.45, 0.1); this.pour(); }
    if (name === 'out') { this.lights(0); glass.stay('late'); sound.tone(420, 40, 0.7, 0.14, 'sawtooth'); sound.rec('clip', 0.5, 0.7); }
    if (name === 'end') { glass.stay('black'); c.eyelet.visible = false; sound.rec('thud', 0.6, 0.5); const o = document.createElement('div'); o.id = 'act-over'; o.textContent = 'End of Act 1'; document.body.append(o); }
  }
  /** What she does while he creeps up on her. */
  glance(how) { const s = this.lab.guide.staying; if (!s || how === 'seen') return; Object.assign(s, { away: { stance: 'typing' }, turn: { stance: 'heard' }, look: { stance: 'glance' } }[how]); }
  /** Dust out of the beams. */
  pour() { const m = this.made, p = m.dust.geometry.attributes.position; m.dust.visible = true; for (let i = 0; i < p.count; i++) { p.setXYZ(i, Math.random() * 6 - 1.5, 3.45 + 0.6 * Math.random(), -6.6 + 4.5 * Math.random()); m.fall[i] = 0.2 * Math.random(); } }
  /** `u`: how the little game stands, if one is on. */
  update(dt, camera, u) {
    if (!this.on) return; this.t += dt; const { lab, made: m, t } = this, { guide } = lab, c = this.cellar; this.shake = Math.max(0, this.shake - (this.kind === 'zap' ? 0.2 : 0.75) * dt); if (this.shake > 0) lab.body.pain = Math.max(lab.body.pain, 1.6 * this.shake);
    if (m.dust.visible) { const p = m.dust.geometry.attributes.position; for (let i = 0; i < p.count; i++) { m.fall[i] += 2.2 * dt; p.setY(i, Math.max(-1, p.getY(i) - m.fall[i] * dt)); } p.needsUpdate = true; }
    if (c.eyelet.visible) { const lit = Math.floor((this.beep += dt) / 0.42) % 2 === 0; if (lit !== this.was) { this.was = lit; c.eyelet.scale.setScalar(lit ? 1.7 : 0.7); c.eyelet.halo.visible = lit; c.eyelet.halo.scale.setScalar(this.name === 'out' ? 0.42 : 0.18); c.eyelet.material.color.set(lit ? '#ff3b2a' : '#4a0f0a'); if (lit) lab.sound.tone(1560, 1560, 0.07, 0.035, 'square'); } }
    if (this.lift !== null && this.lift !== undefined) { this.lift += dt; const v = ease(this.lift, 0.7, 1.5), h = c.cushion.userData.home; c.cushion.position.set(h.x + 0.5 * v, h.y + 1.5 * v * v, h.z + 0.4 * v); c.cushion.rotation.z = -0.5 * v; if (v >= 1) c.cushion.visible = false; } else c.cushion.rotation.z = 0;
    const dir = camera.getWorldDirection(V()), yaw = Math.atan2(-dir.x, -dir.z), eye = camera.position, near = (x, y, z) => V(x, y, -z).applyAxisAngle(UP, yaw).add(eye); this.eye = eye; this.yaw = yaw;
    if (this.kind === 'part' || this.kind === 'sleeve') this.tug(dt, near, yaw, u); else if (this.kind === 'bound') this.bound(near, yaw);
  }
  /** One end each. */
  tug(dt, near, yaw, u = this.u ?? 0) {
    const { lab, t } = this, h = lab.body.hands.right, part = lab.body.parts.ninth, { guide } = lab; this.u = mix(this.u ?? 0, u, 1 - Math.exp(-10 * dt)); lab.body.hands.group.visible = true; lab.body.hands.left.group.visible = lab.body.hands.left.arm.visible = false;
    const k = this.kind === 'part' ? ease(t, 0, 0.45) : 1, gone = this.kind === 'sleeve' ? ease(t, 0.1, 0.7) : 0, pull = this.kind === 'part' ? this.u : 0.5, wob = 0.006 * Math.sin(t * 37) * (this.kind === 'part' ? 1 : 0);
    const at = near(0.09 + wob, lerp(-0.62, -0.075, k) - 0.5 * gone + 0.012 * Math.sin(t * 23), 0.44 - 0.07 * pull + 0.1 * gone), q = facing(yaw + 0.2, 0.2, 0.1), way = V(0, 0, -1).applyQuaternion(q);
    h.group.visible = h.arm.visible = true; h.pose(gone > 0.2 ? GRIPS.loose : GRIPS.hold); h.put(at, q, near(0.32, -0.55, -0.05), true); const place = at.clone().sub(V(0, 0.034, 0.085).applyQuaternion(q));
    if (gone <= 0) { part.visible = true; part.position.copy(place); part.quaternion.copy(q); } else part.visible = false; // she has it, behind her back
    // her hand on the other end of it, and then on his collar
    const own = guide.group, there = place.clone().addScaledVector(way, 0.19).add(V(0, 0.035, 0)), collar = near(0.02, -0.235, 0.17), step = this.kind === 'sleeve' ? ease(t, 0, 0.6) : 0;
    guide.reach = { at: there.lerp(collar, step), mix: this.kind === 'part' ? ease(t, 0.15, 0.6) : 1 };
    if (guide.loose) { const away = V(own.position.x - this.eye.x, 0, own.position.z - this.eye.z), d = away.length(), want = this.kind === 'sleeve' ? 0.8 : 0.98; if (d > want) own.position.addScaledVector(away.normalize(), -Math.min(d - want, 1.7 * dt)); }
  }
  /** His wrists, one way or the other. */
  bound(near, yaw) {
    const { lab, made: m, t, name } = this, { hands } = lab.body, steel = this.steel, off = name === 'slip' ? ease(t, 0.75, 1.4) : name === 'freed' ? ease(t, 1.0, 1.6) : 0, drop = name === 'slip' ? 0.5 * 9.8 * Math.max(0, t - 0.7) ** 2 : name === 'freed' ? 0.5 * 9.8 * Math.max(0, t - 0.8) ** 2 : 0, pull = name === 'rattle' || name === 'strain' ? Math.max(0, Math.sin(t * 12)) * ease(t, 0, 0.15) * (1 - ease(t, 0.75, 1)) : 0;
    hands.group.visible = true; this.low = (this.low ?? 0) + ((this.lap ? 1 : 0) - (this.low ?? 0)) * 0.08; const wrists = [];
    hands.both.forEach((h, i) => { const s = h.side, wide = steel ? 0.115 : 0.1 + 0.018 * pull + 0.09 * off, at = near(s * wide, -0.17 - 0.13 * this.low + 0.008 * Math.sin(t * 1.7) + 0.014 * pull, 0.52 + 0.02 * pull), q = facing(yaw - s * 0.42, 0.42, -s * 0.85); h.group.visible = h.arm.visible = true; h.put(at, q, near(s * 0.34, -0.56, 0.12), true); h.pose(GRIPS.loose); wrists.push(at);
      for (const [o, on] of [[m.cuffs[i], !steel], [m.steel[i], !!steel]]) { o.visible = on && drop < 0.7; o.position.set(0, 0, steel ? -0.004 : -0.002); if (drop > 0) { const d = V(0, -drop, 0).applyQuaternion(h.arm.quaternion.clone().invert()); o.position.add(d); } } });
    const [a, b] = wrists; m.links.forEach((o, i) => { const v = (i + 0.5) / m.links.length; o.visible = !steel && drop < 0.7; o.position.lerpVectors(a, b, 0.2 + 0.6 * v); o.position.y -= 0.042 + 0.045 * 4 * v * (1 - v) * (1 - pull) + drop; o.rotation.set(o.userData.turn, yaw, 0, 'YXZ'); });
    m.bar.visible = !!steel && drop < 0.7; if (steel) { m.bar.position.lerpVectors(a, b, 0.5); m.bar.position.y -= 0.002 + drop; m.bar.rotation.set(0, yaw, 0); m.bar.scale.x = a.distanceTo(b) * 0.62; }
  }
  /** Over her shoulder, without looking: in her fist, once her arm is there (after LabGuide.update). */
  held() {
    if (!this.on || (this.kind !== 'taser' && this.kind !== 'zap')) return; const { lab, made: m, t } = this, hand = lab.guide.hand; if (!hand) return; m.taser.visible = this.kind === 'zap' || t > 0.12;
    hand.updateWorldMatrix(true, false); const thumb = V().setFromMatrixColumn(hand.matrixWorld, 0).normalize().negate(), way = V().setFromMatrixColumn(hand.matrixWorld, 1).normalize(), palm = V().crossVectors(thumb, way);
    m.taser.position.copy(hand.getWorldPosition(V())).addScaledVector(way, 0.08).addScaledVector(palm, 0.032).addScaledVector(thumb, 0.055).addScaledVector(way, 0.04); m.taser.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V().crossVectors(thumb, way.clone().negate()), thumb, way.clone().negate()));
    const live = this.kind === 'zap' || t > 0.6, p = m.arc.geometry.attributes.position; m.arc.visible = live; m.spark.intensity = live ? 0.3 + 0.25 * Math.random() : 0; if (!live) return;
    if (Math.floor(t / 0.24) !== this.crack) { this.crack = Math.floor(t / 0.24); if (this.kind === 'taser') lab.sound.tone(2600, 1400, 0.05, 0.03, 'square'); }
    for (let i = 0; i < p.count; i += 2) { const n = i / p.count, j = () => (Math.random() - 0.5) * 0.016; p.setXYZ(i, lerp(-0.011, 0.011, n), 0.006 + j(), -0.104 + j()); p.setXYZ(i + 1, lerp(-0.011, 0.011, n + 2 / p.count), 0.006 + j(), -0.104 + j()); } p.needsUpdate = true;
  }
}
