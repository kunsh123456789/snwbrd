import { LITE } from '../../render/Lite.js';
import * as THREE from 'three';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { TERRACE } from '../runs.js';
import { land } from '../land.js';
import { Tailor, paintFace, LOOKS } from './bodies.js';
import { brush, drawn, folk, outline, painted } from '../../wardrobe/painted.js';
import { closeUp } from '../../wardrobe/fine.js';
import { CAST } from './cast.js';
import { Stroll } from './Stroll.js';
import { Talk } from './Talk.js';
import { Life } from './Life.js';
import { gear, hang } from './gear.js';

const PARTS = ['JACKET', 'HOOD', 'SLEEVES', 'PANTS_hips', 'PANTS_legs', 'BOOTS', 'GLOVES', 'SKIN', 'EARS'];
const _e = new THREE.Vector3(), behind = (camera, p) => { camera.getWorldDirection(_e); return (p.x - camera.position.x) * _e.x + (p.z + TERRACE.z - camera.position.z) * _e.z < 0; };
const STEP = 1.62, SEEN = 170, NEAR = 45;              // m: one loop of their walk; from how far off they are drawn; and moved on every frame
const CALMER = { hips: 0.45, spine: 0.4, chest: 0.4, neck: 0.5, head: 0.5, 'hips.position': 0.55 }; // Lily walks as if on a catwalk. Nobody else does
const { smoothstep, lerp } = THREE.MathUtils, clamp01 = (x) => Math.min(1, Math.max(0, x));
const _q = new THREE.Quaternion(), _p = new THREE.Quaternion(), _v = new THREE.Vector3(), _w = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);

/** The places they go to, in the village's axes; `look` ones are stood round, facing the middle. */
export function placesIn(v) {
  const out = { fire: { x: 4, z: 50, r: 2.7, look: true, clear: v.logs }, tree: { x: 12.5, z: 35, r: 4.6, look: true }, snowman: { x: 14, z: 63, r: 1.9, look: true }, square: { x: 4, z: 46, r: 17 }, racks: { x: 18, z: 61, r: 1.8 }, patio: { x: -38, z: 34, r: 5 }, pool: { x: -70, z: 154, r: 4 }, street: { x: 0, z: 158, r: 9 }, hamlet: { x: -56, z: 232, r: 8 }, entrance: { x: 0, z: 243, r: 5 }, finish: { x: 0, z: -44, r: 8 }, base: { x: 40, z: -38, r: 6 }, map: { x: v.mapAt[0], z: v.mapAt[1], r: 1.8 }, pipe: { x: 40, z: 98, r: 4 } };
  for (const d of v.doors) { const p = { x: d.x + Math.sin(d.rot) * 1.6, z: d.z + Math.cos(d.rot) * 1.6, r: 2.4 }; if (d.id) out[d.id] = p; else out.house ??= p; }
  for (const [n, [x, z]] of Object.entries({ gate: v.gate, lift: v.liftSpot, gondola: v.gondolaSpot })) out[n] = { x, z, r: 3 };
  { const [x, z] = [v.lodgeAt.x, v.lodgeAt.z], r = v.lodgeAt.rot; out.stall = { x: x + 13.5 * Math.cos(r) + 28 * Math.sin(r), z: z - 13.5 * Math.sin(r) + 28 * Math.cos(r), r: 2.2 }; }
  Object.assign(out, v.cosy.places); return out;
}

/** Two dozen people about the village, on Lily's skeleton. */
export class People {
  /** `say(text, face)`: Lily answers. */
  constructor(scene, village, say) {
    this.village = village;
    this.stroll = new Stroll(CAST, village.walls, placesIn(village), [0, 245]);
    Object.assign(this.stroll, { spots: village.cosy.spots, seats: village.cosy.seats, rink: village.cosy.rink }); this.stroll.settleAll();
    this.talk = new Talk(this.stroll, say);
    this.group = new THREE.Group(); this.group.position.set(0, TERRACE.y, TERRACE.z); this.group.visible = false; scene.add(this.group);
    this.views = null; this.frame = 0; this.life = new Life(this.group, this.stroll, village.cosy);
  }

  /** Her model has loaded, and nobody has touched it yet. */
  dress(gltf) {
    const rig = clone(gltf.scene), parts = {}, spare = []; let head = null, joints = null;
    rig.traverse((o) => {
      if (!o.isMesh) return;
      if (o.name === 'HEAD') head = o; else if (PARTS.includes(o.name)) parts[o.name] = o.geometry;
      if (o.isSkinnedMesh) joints = o.skeleton;
      spare.push(o);
    });
    const root = head.parent, bones = joints.bones.map((b) => b.name.replace(/(?<=[a-z\d])([LR])$/, '.$1')), tailor = new Tailor(parts, bones), inverses = joints.boneInverses;
    for (const o of spare) o.removeFromParent();
    rig.traverse((o) => { if (o.isLight) spare.push(o); }); for (const o of spare) o.removeFromParent();
    rig.getObjectByName('BOARD_snowboard')?.removeFromParent();
    const evening = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n reflectedLight.directDiffuse *= vec3(0.42, 0.46, 0.56); reflectedLight.indirectDiffuse *= vec3(1.35, 1.2, 1.05);'); };
    const cloth = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.88, side: THREE.DoubleSide }); cloth.onBeforeCompile = evening; brush(cloth, 'folk');
    const clips = Object.fromEntries(['Walk', 'Rest'].map((n) => { const c = THREE.AnimationClip.findByName(gltf.animations, n).clone(); c.tracks = c.tracks.filter((t) => !/^(hair|bun|root|BOARD)/.test(t.name) && (t.name.endsWith('.quaternion') || t.name === 'hips.position')).map((t) => calmer(t.clone())); return [n, c]; }));
    const face = head.geometry.clone(); for (const a of Object.keys(face.attributes)) if (/^color/.test(a)) face.deleteAttribute(a);
    const round = new THREE.Sphere(new THREE.Vector3(0, 0.95, 0), 1.35);
    const make = (p, n, home) => {
      const who = p.who, model = clone(rig), at = {}; model.traverse((o) => { if (o.isBone) at[o.name] = o; });
      const skeleton = new THREE.Skeleton(joints.bones.map((b) => at[b.name]), inverses), g = new THREE.Group(), skin = new THREE.MeshStandardMaterial({ map: paintFace(who), roughness: 0.9 }); skin.onBeforeCompile = evening; drawn(skin);
      const looks = []; let place = null; root === rig ? place = model : place = model.getObjectByName(root.name);
      for (const [geo, mat] of [[tailor.make(who), cloth], [face, skin]]) { const m = new THREE.SkinnedMesh(geo, mat); m.position.copy(head.position); m.quaternion.copy(head.quaternion); m.scale.copy(head.scale); m.castShadow = m.receiveShadow = true; m.boundingSphere = round; place.add(m); looks.push(m); m.bind(skeleton, head.bindMatrix); }
      g.add(model); g.scale.setScalar(who.size); if (who.big) at.head.scale.setScalar(who.big);
      folk(looks[0].geometry, tailor.list, n + 1); for (const m of looks) outline(m).boundingSphere = round;
      const stick = tailor.stick; tailor.stick = null;
      if (stick) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.011, 0.9, 6).translate(0, -0.42, 0), new THREE.MeshStandardMaterial({ color: stick, roughness: 0.8 })); c.castShadow = true; g.add(c); at.cane = c; }
      const meshes = looks, mixer = new THREE.AnimationMixer(model), walk = mixer.clipAction(clips.Walk), rest = mixer.clipAction(clips.Rest); walk.play(); rest.play(); walk.setEffectiveTimeScale(0); rest.time = Math.random() * 3;
      home?.add(g); if (who.hidden) g.visible = false;
      const moved = ['spine', 'neck', 'head', 'upper_armL', 'forearmL', 'upper_armR', 'forearmR', 'thighL', 'shinL', 'thighR', 'shinR'].map((n) => { at[n].userData.clean = at[n].quaternion.clone(); return at[n]; });
      return { p, g, at, moved, meshes, mixer, walk, rest, map: skin.map, phase: Math.random(), go: 0, blink: Math.random() * 4, talk: 0, fury: 0, late: 0, seed: Math.random() * 9 };
    };
    this.views = this.stroll.people.map((p, n) => make(p, n, this.group));
    /** Somebody on their own, for elsewhere (moves/RivalView.js): out of the cast, without what they carry about. */
    this.figure = (id) => { const who = CAST.find((c) => c.id === id); return make({ who: { ...who, has: (who.has ?? []).filter(([k]) => !['board', 'skis'].includes(k)) } }, 90, null); };
  }

  /** `her`: Lily's place and speed in the world, { position, velocity }, or null. */
  update(dt, camera, her, free) {
    if (!this.views || !this.group.visible) { this.talk.update(dt, null); return; }
    const l = her && { x: her.position.x, z: her.position.z - TERRACE.z, vx: her.velocity.x, vz: her.velocity.z };
    this.talk.update(Math.min(dt, 0.1), her && Math.abs(her.position.y - TERRACE.y - land(l.x, l.z)) < 1.8 ? l : null, free);
    this.stroll.update(Math.min(dt, 0.1), l); this.life.update(Math.min(dt, 0.1), l); this.frame++;
    let done = false; // one of them made finer, or put back, in a picture
    this.views.forEach((v, i) => {
      const far = Math.hypot(camera.position.x - v.p.x, camera.position.z - TERRACE.z - v.p.z); if (v.p.spot) return; v.g.visible = far < SEEN; v.late += dt;
      for (const m of v.meshes) { m.castShadow = far < (LITE.value ? 16 : 42); m.ink.visible = far < (LITE.value ? 14 : 30) && painted.on.value > 0.5; }
      { const want = this.fine && far < (v.fine ? 15 : 12) ? 1 : 0; if (!done && !!want !== !!v.fine && v.g.visible) { v.fine = want; closeUp(v.meshes[0], want); done = true; } }
      const every = LITE.value ? (far > 40 ? 5 : far > 9 && behind(camera, v.p) ? 6 : far > 14 ? 2 : 1) : far > NEAR ? 3 : 1; if (!v.g.visible || (this.frame + i) % every) return;
      this.pose(v, Math.min(v.late, 0.2)); v.late = 0;
    });
  }

  /** Somebody comes into one of the rooms, to `spot`, { x, z, heading }; `spot` null: back out into the village. */
  bring(p, root, spot) {
    const v = this.views?.find((o) => o.p === p); if (!v) return; (spot ? root : this.group).add(v.g); v.g.visible = true; p.spot = spot; if (spot) { Object.assign(p, { x: 0, z: -9999, vx: 0, vz: 0, speed: 0, way: [], chat: null, come: null, turnBy: 0, heading: spot.heading ?? 0 }); for (const m of v.meshes) { m.castShadow = true; m.ink.visible = painted.on.value > 0.5; } }
  }
  /** And whoever is in there. */
  inside(dt) { for (const v of this.views ?? []) if (v.p.spot && v.g.visible) this.pose(v, Math.min(dt, 0.1)); }

  /** Somebody behind a counter in there: only time, their words and their face go on. */
  serve(p, dt) { this.stroll.time += dt; this.talk.update(dt, null); if (p) { p.talking = !!p.saying && p.saying.shown < p.saying.text.length; p.mood = p.talking ? 'talk' : 'smile'; } this.inside(dt); }

  pose(v, dt) {
    const { p, g, at, walk, rest } = v, { who } = p, t = this.stroll.time;
    const s = p.spot ?? p, flat = p.flat ?? 0; g.position.set(s.x, (p.spot ? 0 : land(p.x, p.z)) + (p.up ?? 0) + 0.14 * flat - (p.low ?? 0) * (0.9 * who.size - (p.high ?? 0.45) - 0.1 * who.size) + (who.rink ? 0.17 : 0), s.z); g.rotation.order = 'YXZ'; g.rotation.y = p.heading; g.rotation.x = -1.5 * flat; g.rotation.z = -(p.lean ?? 0); if (p.doing === 'ski') { g.position.y -= 0.13 * (v.act ?? 0); if (!p.up) g.rotation.x = Math.atan(land(p.x, p.z) - land(p.x + Math.sin(p.heading), p.z + Math.cos(p.heading))); } // flat on his back
    if (p.out) { const o = p.out, c = 0.9 * who.size, back = c * Math.sin(o.a); g.position.x += back * Math.sin(p.heading); g.position.z += back * Math.cos(p.heading); g.position.y += o.y - c * Math.cos(o.a); g.rotation.x = -o.a; } // head over heels, about the middle
    if (p.bop) { const b = p.bop, a = b.k * Math.exp(-2.4 * b.t) * Math.sin(Math.min(b.t * 9, Math.PI / 2 + (b.t - 0.1745) * 8)); g.rotation.x += a * Math.cos(b.a); g.rotation.z -= a * Math.sin(b.a); } // like something with a weight in its foot
    v.go += (smoothstep(p.speed, 0.08, 0.6) - v.go) * (1 - Math.exp(-9 * dt)); v.phase = (v.phase + (p.speed * dt) / (STEP * who.size)) % 1;
    walk.setEffectiveWeight(v.go); rest.setEffectiveWeight(1 - v.go); walk.time = v.phase * walk.getClip().duration;
    for (const b of v.moved) b.quaternion.copy(b.userData.clean); // the mixer only writes what has changed: take our own additions off first
    v.mixer.update(dt);
    for (const b of v.moved) b.userData.clean.copy(b.quaternion);
    if (who.stoop) { at.spine.quaternion.multiply(_q.setFromAxisAngle(_v.set(1, 0, 0), who.stoop)); at.neck.quaternion.multiply(_q.setFromAxisAngle(_v, -who.stoop * 0.6)); }
    at.neck.quaternion.multiply(_q.setFromAxisAngle(UP, p.turnBy * 0.35)); at.head.quaternion.multiply(_q.setFromAxisAngle(UP, p.turnBy * 0.65));
    v.talk += ((p.talking ? 1 : 0) - v.talk) * (1 - Math.exp(-5 * dt));
    if (v.talk > 0.02 || at.cane) g.updateWorldMatrix(true, true);
    if (v.talk > 0.02) { // hands go along with what they say
      const a = Math.sin(t * 2.9 + v.seed), b = Math.sin(t * 2.1 + v.seed * 2);
      if (!at.cane) { this.aim(at, 'R', [-0.34, -0.95, 0.24], [-0.05 + 0.16 * a, 0.1 + 0.3 * b, 1], v.talk, g); }
      if (v.seed > 4.5) this.aim(at, 'L', [0.34, -0.95, 0.22], [0.08 + 0.14 * b, 0.05 + 0.25 * a, 1], v.talk, g);
      at.head.quaternion.multiply(_q.setFromAxisAngle(_v.set(1, 0, 0), 0.07 * a * v.talk));
    }
    const sign = p.sign?.until > t ? p.sign.what : null; v.sign = (v.sign ?? 0) + ((sign ? 1 : 0) - (v.sign ?? 0)) * (1 - Math.exp(-9 * dt)); if (sign) v.signed = sign; // no, yes, or a good laugh, without a word
    if (v.sign > 0.02) { if (v.signed === 'wave') { g.updateWorldMatrix(true, true); this.aim(at, 'R', [-0.72, 0.4, 0.3], [-0.2 + 0.45 * Math.sin(t * 9), 1, 0.2], v.sign, g); } else if (v.signed === 'no') at.head.quaternion.multiply(_q.setFromAxisAngle(UP, 0.5 * v.sign * Math.sin(t * 11))); else { const n = v.signed === 'yes' ? 0.2 + 0.24 * Math.sin(t * 9) : -0.3 + 0.07 * Math.sin(t * 24); at.head.quaternion.multiply(_q.setFromAxisAngle(_v.set(1, 0, 0), n * v.sign)); if (v.signed === 'laugh') at.spine.quaternion.multiply(_q.setFromAxisAngle(_v, (-0.1 + 0.03 * Math.sin(t * 24)) * v.sign)); } }
    if ((p.low ?? 0) > 0.02 || p.habit === 'skate') this.legs(v, t);
    this.antics(v, dt, t); if (p.out) this.sprawl(v, t);
    v.fury += ((p.cross > t ? 1 : 0) - v.fury) * (1 - Math.exp(-7 * dt));
    if (v.fury > 0.02) { // a fist shaken at her, or both arms thrown up at the state of it
      g.updateWorldMatrix(true, true); const a = Math.sin(t * 15 + v.seed), b = Math.sin(t * 3.1 + v.seed);
      if (!at.cane) this.aim(at, 'R', [-0.42, 0.12 + 0.1 * a, 0.72], [-0.02, 1, 0.3 + 0.38 * a], v.fury, g);
      if (v.seed > 4.5) this.aim(at, 'L', [0.75, -0.35 + 0.14 * b, 0.45], [0.5, 0.5 + 0.3 * b, 0.7], v.fury, g); else this.aim(at, 'L', [0.62, -0.78, -0.12], [-0.72, -0.3, 0.5], v.fury, g);
      at.head.quaternion.multiply(_q.setFromAxisAngle(_v.set(1, 0, 0), (0.1 + 0.05 * a) * v.fury));
    }
    if (at.cane) {
      const step = Math.sin(v.phase * 6.283) * v.go; this.aim(at, 'R', [-0.3, -1, 0.12 + 0.22 * step], [-0.12, -0.75, 0.75 + 0.2 * step], 1, g);
      at.handR.getWorldPosition(_v); g.worldToLocal(_v); at.fingersR.getWorldPosition(_w); g.worldToLocal(_w); _v.lerp(_w, 0.8); at.cane.position.copy(_v); at.cane.scale.y = _v.y / 0.86; at.cane.rotation.x = -0.12 - 0.12 * step;
    }
    v.blink -= dt; if (v.blink < 0) v.blink = 2 + Math.random() * 4;
    const look = v.blink < 0.13 ? 'blink' : p.mood === 'talk' ? (Math.sin(t * 17 + v.seed) + 0.6 * Math.sin(t * 29) > 0 ? 'talk' : 'calm') : p.mood === 'cross' && p.talking ? (Math.sin(t * 17 + v.seed) + 0.6 * Math.sin(t * 29) > 0 ? 'shout' : 'cross') : p.mood;
    v.map.offset.x = LOOKS.indexOf(look) / LOOKS.length;
  }
  /** In the air, arms and legs everywhere; then flat out; then up again. */
  sprawl(v, t) {
    const { p, g, at } = v, o = p.out, fly = o.phase === 'fly', k = fly ? Math.min(1, o.t * 9) : o.phase === 'up' ? Math.max(0, 1 - o.t / 0.6) : 1, w = fly ? 1 : 0, a = Math.sin(t * 19 + v.seed) * w, b = Math.cos(t * 17 + v.seed) * w; g.updateWorldMatrix(true, true);
    this.aim(at, 'R', [-0.9, 0.3 + 0.5 * a, 0.25 * w + 0.3 * b], [-0.6, 0.7 + 0.5 * b, 0.35 * w], k, g); this.aim(at, 'L', [0.9, 0.3 - 0.5 * b, 0.25 * w + 0.3 * a], [0.6, 0.7 - 0.5 * a, 0.35 * w], k, g);
    this.point(at, [['thighL', 'shinL', [0.35, -1, 0.5 * w + 0.5 * a]], ['shinL', 'footL', [0.2, -1, -0.3 * w + 0.3 * a]]], k, g); this.point(at, [['thighR', 'shinR', [-0.35, -1, 0.5 * w - 0.5 * a]], ['shinR', 'footR', [-0.2, -1, -0.3 * w - 0.3 * a]]], k, g);
  }
  /** Legs folded, on a seat or a sledge, or gliding over the ice. */
  legs(v, t) {
    const { p, g, at } = v, k = p.low ?? 0; g.updateWorldMatrix(true, true); const leg = (s, a, b, q) => { this.point(at, [[`thigh${s}`, `shin${s}`, a], [`shin${s}`, `foot${s}`, b]], q, g); };
    if (p.habit === 'skate') { const w = p.who.rink, u = Math.sin(t * (w.wobble ? 3.3 : 1.7) + v.seed), go = Math.min(1, (p.go ?? 0) / w.pace); at.spine.quaternion.multiply(_q.setFromAxisAngle(_v.set(1, 0, 0), 0.22 * go + (w.wobble ? 0.16 * Math.sin(t * 2.9) : 0))); g.rotation.z = -0.09 * go * u; g.updateWorldMatrix(true, true); const a = Math.max(0, u) * go, b = Math.max(0, -u) * go; leg('L', [0.08 + 0.42 * a, -1, 0.16 - 0.5 * a], [0.03 + 0.3 * a, -1, -0.12 - 0.5 * a], 1); leg('R', [-0.08 - 0.42 * b, -1, 0.16 - 0.5 * b], [-0.03 - 0.3 * b, -1, -0.12 - 0.5 * b], 1); return; }
    const sled = !!p.who.towed, idle = 0.06 * Math.sin(t * 0.8 + v.seed); leg('L', [0.17, sled ? 0.05 : -0.08, 1], [0.03, sled ? -0.3 : -1, sled ? 1 : 0.12 + idle], k); leg('R', [-0.17, sled ? 0.05 : -0.08, 1], [-0.03, sled ? -0.3 : -1, sled ? 1 : 0.2 - idle], k);
  }
  /** What they are busy with: `p.doing` is what story/errands.js asks for (beg, bark, hammer, yikes or hold), `p.habit` what they do of their own accord (Stroll.js). */
  antics(v, dt, t) {
    const { p, g, at } = v, free = p.talking || p.cross > t || p.sign?.until > t, doing = p.load ? 'hold' : p.doing ?? (free && !['vend', 'knit', 'sing', 'play', 'skate', 'sip'].includes(p.habit) ? null : p.habit) ?? null, own = p.who.gear ?? (p.habit === 'sip' ? 'cup' : null);
    if (own || v.gear) gear(v, own, doing); v.act = (v.act ?? 0) + ((doing ? 1 : 0) - (v.act ?? 0)) * (1 - Math.exp(-10 * dt)); if (doing) v.acted = doing; const k = v.act; if (v.ski && p.doing !== 'ski') { for (const [, o] of [...v.ski.feet, ...v.ski.sticks]) o.visible = false; this.carry(v, true); } if (p.bid || v.paddle) this.paddle(v, t); if (v.tool) v.tool.visible = p.doing === 'hammer' || !!p.tool; if (v.load) v.load.visible = !!p.load; if (k < 0.02) { if (v.gear) hang(v, null, t); return; }
    g.updateWorldMatrix(true, true); const what = v.acted, arms = (R, r, L, l) => { this.aim(at, 'R', R, r, k, g); this.aim(at, 'L', L, l, k, g); }, nod = (a) => at.head.quaternion.multiply(_q.setFromAxisAngle(_v.set(1, 0, 0), a * k));
    if (what === 'beg') { const b = 0.12 * Math.sin(t * 9); arms([-0.25, -0.75, 0.6 + b], [0.42, 0.75, 0.5], [0.25, -0.75, 0.6 + b], [-0.42, 0.75, 0.5]); nod(-0.18 + 0.05 * Math.sin(t * 9)); }
    if (what === 'bark') { const b = Math.exp(-7 * Math.max(0, t - (p.barked ?? -9))); arms([-0.22, -0.85, 0.42], [-0.02, 0.35 + 0.4 * b, 0.9], [0.22, -0.85, 0.42], [0.02, 0.35 + 0.4 * b, 0.9]); nod(0.12 - 0.6 * b); }
    if (what === 'yikes') { arms([-0.75, 0.1, 0.3], [-0.1, 1, 0.1 + 0.1 * Math.sin(t * 30)], [0.75, 0.1, 0.3], [0.1, 1, 0.1 - 0.1 * Math.sin(t * 30)]); nod(-0.15); }
    if (what === 'hammer') { const u = p.strike ? Math.min(1, (t - p.strike) / 0.3) : 0, b = p.strike ? 1 - Math.sin(Math.min(1, u) * Math.PI) * 1.0 : 1; this.aim(at, 'R', [-0.3, -0.35 + 0.5 * (1 - b), 0.75], [0.15, 1.2 * (1 - b) - 0.1, 0.9], k, g); this.aim(at, 'L', [0.35, -0.5, 0.7], [-0.15, 0.35, 0.95], k, g); }
    const c = Math.sin(t * 2.2 + v.seed), slow = Math.sin(t * 0.7 + v.seed);
    if (what === 'shovel') { const u = (t * 0.55 + v.seed) % 1, dig = u < 0.5 ? Math.sin(u * 2 * Math.PI) : 0, toss = u >= 0.5 ? Math.sin((u - 0.5) * 2 * Math.PI) : 0; at.spine.quaternion.multiply(_q.setFromAxisAngle(_v.set(1, 0, 0), (0.42 + 0.2 * dig - 0.25 * toss) * k)).multiply(_q.setFromAxisAngle(UP, 0.5 * toss * k)); g.updateWorldMatrix(true, true); arms([-0.1, -0.8, 0.45 + 0.3 * dig], [0.05, -0.6 + 0.9 * toss, 0.8], [0.25, -0.85, 0.3], [-0.45, -0.1 + 0.3 * toss, 0.6]); nod(0.15); }
    if (what === 'warm') { const b = 0.08 * Math.sin(t * 5 + v.seed) * (slow > 0.3 ? 1 : 0); arms([-0.22, -0.75, 0.55], [0.12 + b, 0.05, 1], [0.22, -0.75, 0.55], [-0.12 + b, 0.05, 1]); nod(0.12); }
    if (what === 'phone') { this.aim(at, 'R', [-0.55, -0.72, 0.32], [0.5, 0.95, -0.02], k, g); this.aim(at, 'L', [0.4, -0.8, 0.3 + 0.15 * c], [-0.1 + 0.3 * slow, 0.35 + 0.4 * c, 0.9], k, g); nod(0.05 * c); }
    if (what === 'selfie') { this.aim(at, 'R', [-0.4, 0.05, 0.95], [-0.05, 0.45, 1], k, g); this.aim(at, 'L', [0.45, -0.7, 0.35], [-0.35, 1, 0.1], k * (slow > 0 ? 1 : 0.15), g); at.head.quaternion.multiply(_q.setFromAxisAngle(_v.set(0, 0, 1), 0.22 * slow * k)); nod(-0.12); }
    if (what === 'vend') { arms([-0.24, -0.8, 0.5], [0.12 + 0.2 * slow, -0.1 + 0.1 * c, 1], [0.24, -0.8, 0.5], [-0.05 + 0.25 * c * Math.max(0, slow), 0.1, 1]); nod(0.06); }
    if (what === 'knit') { const b = 0.07 * Math.sin(t * 7); arms([-0.24, -0.92, 0.28], [0.42 + b, 0.35, 0.85], [0.24, -0.92, 0.28], [-0.42 + b, 0.35, 0.85]); nod(0.2); }
    if (what === 'play') { arms([-0.42 - 0.2 * c, -0.85, 0.32], [0.12, 0.22, 1], [0.42 + 0.2 * c, -0.85, 0.32], [-0.12, 0.22, 1]); at.spine.quaternion.multiply(_q.setFromAxisAngle(_v.set(0, 0, 1), 0.07 * Math.sin(t * 1.1) * k)); nod(0.08 * Math.sin(t * 4.4)); }
    if (what === 'sing') { arms([-0.2, -0.86, 0.42], [0.18, 0.42, 0.9], [0.2, -0.86, 0.42], [-0.18, 0.42, 0.9]); at.spine.quaternion.multiply(_q.setFromAxisAngle(_v.set(0, 0, 1), 0.05 * Math.sin(t * 1.1) * k)); nod(0.05 + 0.05 * c); }
    if (what === 'ponder') { const move = Math.max(0, Math.sin(t * 0.45 + v.seed)) ** 8; arms([-0.22, -0.7, 0.62], [0.26 + 0.2 * move, 1 - 1.2 * move, 0.12 + 0.9 * move], [0.24, -0.9, 0.35], [-0.35, -0.12, 0.9]); nod(0.22); }
    if (what === 'sip') { const u = Math.sin(t * 0.42 + v.seed * 3), s = smoothstep(u, 0.72, 0.93); arms([-0.24, -0.88 + 0.12 * s, 0.4 + 0.12 * s], [0.12 + 0.24 * s, 0.05 + 1.05 * s, 1 - 0.55 * s], [0.24, -0.92, 0.3], [-0.2, -0.15, 1]); nod(-0.1 * s + 0.04); }
    if (what === 'throw') { const u = clamp01((t - (p.threw ?? -9)) / 0.5), w = t - (p.threw ?? -9) < 0.5 ? 1 : 0, h = Math.max(0, 1 - (t - (p.hit ?? -9)) / 0.7); this.aim(at, 'R', [-0.5, w ? 0.5 - 0.9 * u : -0.8, w ? -0.5 + 1.6 * u : 0.35], [-0.1, w ? 1 - 1.2 * u : 0.3, w ? -0.3 + 1.5 * u : 0.9], k, g); this.aim(at, 'L', [0.45, -0.75 + 1.1 * h, 0.4], [-0.1, 0.4 + 0.7 * h, 0.8], k, g); at.spine.quaternion.multiply(_q.setFromAxisAngle(_v.set(1, 0, 0), -0.3 * h * k)); }
    if (what === 'dance') { const b = this.village?.beat ?? this.beat, a = (b ? b.count : t * 1.6) * Math.PI + v.seed * 3, u = Math.sin(a); arms([-0.45, -0.35 + 0.5 * u, 0.4], [0.2, 0.9 + 0.3 * u, 0.45], [0.45, -0.35 - 0.5 * u, 0.4], [-0.2, 0.9 - 0.3 * u, 0.45]); at.spine.quaternion.multiply(_q.setFromAxisAngle(_v.set(0, 0, 1), 0.14 * u * k)); g.position.y += 0.05 * Math.abs(u) * k; nod(0.1 * Math.cos(a * 2)); }
    if (what === 'wave') { const on = p.who.does === 'wave' ? smoothstep(slow, -0.1, 0.3) : 1; this.aim(at, 'R', [-0.75, 0.45, 0.25], [-0.25 + 0.45 * Math.sin(t * 7), 1, 0.15], k * on, g); }
    if (what === 'skate') { const w = p.who.rink; if (w.behind) arms([-0.25, -0.85, -0.45], [0.75, -0.35, -0.35], [0.25, -0.85, -0.45], [-0.75, -0.35, -0.35]); else { const b = w.wobble ? 0.5 * Math.sin(t * 5.1) : 0.12 * c; arms([-0.85, -0.35 + b, 0.15 + 0.2 * c], [-0.8, 0.0 + b, 0.3], [0.85, -0.35 - b, 0.15 - 0.2 * c], [0.8, 0.0 - b, 0.3]); } }
    if (v.gear) hang(v, what, t);
    if (what === 'ski') this.ski(v, k, t);
    if (what === 'hold') { arms([-0.16, -0.92, 0.32], [-0.08, 0.06, 1], [0.16, -0.92, 0.32], [0.08, 0.06, 1]); nod(-0.12); }
    if (p.load) {
      v.load ??= (() => { const l = new THREE.Group(); g.add(l); return l; })(); while (v.load.children.length < p.load) v.load.add(skis(p.skis?.[v.load.children.length], v.load.children.length)); v.load.children.forEach((o, i) => { o.visible = i < p.load; }); v.load.visible = true;
      _w.set(0, 0, 0); for (const s of 'LR') { at[`hand${s}`].getWorldPosition(_v); _w.addScaledVector(_v, 0.5); } g.worldToLocal(_w); v.load.position.set(0, _w.y + 0.07 + 0.012 * Math.sin(v.phase * 12.6) * v.go, _w.z - 0.05);
    }
    if (p.doing === 'hammer' || p.tool) {
      v.tool ??= (() => { const h = new THREE.Group(), add = (geo, c, y) => { const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: c, roughness: 0.6 })); m.position.y = y; m.castShadow = true; h.add(m); }; add(new THREE.CylinderGeometry(0.013, 0.015, 0.3, 8), '#8a5a34', 0.1); add(new THREE.BoxGeometry(0.05, 0.05, 0.13), '#4a5058', 0.25); g.add(h); return h; })();
      v.tool.visible = true; at.handR.getWorldPosition(_v); at.fingersR.getWorldPosition(_w); _w.sub(_v).normalize(); g.getWorldQuaternion(_p).invert(); _w.applyQuaternion(_p); const up = new THREE.Vector3(0, 1, 0).addScaledVector(_w, -_w.y).normalize(); at.fingersR.getWorldPosition(_v); g.worldToLocal(_v); v.tool.position.copy(_v); v.tool.quaternion.setFromUnitVectors(UP, up);
    }
  }
  /** The skis on their back, unless they are standing on them. */
  carry(v, yes) { const m = v.meshes[0], n = m.geometry.userData.bare; if (n) for (const g of [m.geometry, m.ink?.geometry]) g?.setDrawRange(0, yes ? Infinity : n); }
  /** What they bid, held up: `p.bid`, in coins. */
  paddle(v, t) {
    const { p, g, at } = v; if (p.bid && !v.paddle) { const o = v.paddle = new THREE.Group(), wood = new THREE.MeshStandardMaterial({ color: '#8a5a34', roughness: 0.7 }), c = document.createElement('canvas'); c.width = c.height = 128; v.sum = { c, map: new THREE.CanvasTexture(c), n: 0 }; v.sum.map.colorSpace = THREE.SRGBColorSpace; const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.3, 8), wood), disc = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.165, 0.018, 30).rotateX(Math.PI / 2), wood), face = new THREE.Mesh(new THREE.CircleGeometry(0.15, 30), new THREE.MeshStandardMaterial({ map: v.sum.map, roughness: 0.9 })); stick.position.y = 0.05; disc.position.y = 0.32; face.position.set(0, 0.32, 0.0105); for (const m of [stick, disc]) m.castShadow = true; o.add(stick, disc, face); g.add(o); }
    v.raise = (v.raise ?? 0) + ((p.bid ? 1 : 0) - (v.raise ?? 0)) * 0.16; const o = v.paddle; o.visible = v.raise > 0.12; if (!o.visible) return;
    if (p.bid && v.sum.n !== p.bid) { v.sum.n = p.bid; const x = v.sum.c.getContext('2d'); x.fillStyle = '#f7f1e6'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#23151a'; x.font = '800 74px Unbounded, "Arial Black", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(`${p.bid}`, 64, 69); v.sum.map.needsUpdate = true; }
    g.updateWorldMatrix(true, true); this.aim(at, 'R', [-0.42, 0.25, 0.55], [-0.02, 1, 0.12 + 0.03 * Math.sin(t * 2)], v.raise, g); at.fingersR.getWorldPosition(_v); g.worldToLocal(_v); o.position.copy(_v); o.rotation.set(0, 0, 0.04 * Math.sin(t * 2.3));
  }
  /** Down the hill, knees bent and hands in front, a stick in each. */
  ski(v, k, t) {
    const { p, g, at } = v, sway = 0.05 * Math.sin(t * 3 + v.seed), leg = (s, a, b) => this.point(at, [[`thigh${s}`, `shin${s}`, a], [`shin${s}`, `foot${s}`, b]], k, g);
    at.spine.quaternion.multiply(_q.setFromAxisAngle(_v.set(1, 0, 0), 0.5 * k)); at.head.quaternion.multiply(_q.setFromAxisAngle(_v, -0.42 * k)); g.updateWorldMatrix(true, true);
    leg('L', [0.13, -1, 0.85], [0.02, -1, -0.5]); leg('R', [-0.13, -1, 0.85], [-0.02, -1, -0.5]); this.aim(at, 'L', [0.42, -0.72, 0.5 + sway], [-0.05, 0.05, 1], k, g); this.aim(at, 'R', [-0.42, -0.72, 0.5 - sway], [0.05, 0.05, 1], k, g);
    v.ski ??= (() => { const red = new THREE.MeshStandardMaterial({ color: '#c23a3a', roughness: 0.45 }), dark = new THREE.MeshStandardMaterial({ color: '#23262c', roughness: 0.6 }), put = (geo, m) => { const o = new THREE.Mesh(geo, m); o.castShadow = true; g.add(o); return o; };
      return { feet: ['L', 'R'].map((s) => { const o = put(new THREE.BoxGeometry(0.085, 0.016, 1.55).translate(0, 0, 0.12), red), tip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.014, 0.17).rotateX(-0.45).translate(0, 0.034, 0.97), red); tip.castShadow = true; o.add(tip); return [s, o]; }), sticks: ['L', 'R'].map((s) => [s, put(new THREE.CylinderGeometry(0.009, 0.006, 1.05, 8).translate(0, -0.42, 0), dark)]) }; })();
    this.carry(v, false);
    for (const [s, o] of v.ski.feet) { o.visible = true; at[`foot${s}`].getWorldPosition(_v); g.worldToLocal(_v); o.position.set(_v.x, 0.012, _v.z + 0.05); }
    for (const [s, o] of v.ski.sticks) { o.visible = true; at[`fingers${s}`].getWorldPosition(_v); g.worldToLocal(_v); o.position.copy(_v); o.rotation.set(0.95, 0, s === 'L' ? 0.12 : -0.12); }
  }
  /** Point an upper arm and a forearm somewhere, in the person's own axes: +z ahead, +x their left. `k` is how much. */
  aim(at, side, upper, fore, k, g) { this.point(at, [[`upper_arm${side}`, `forearm${side}`, upper], [`forearm${side}`, `hand${side}`, fore]], k, g); at[`hand${side}`].updateWorldMatrix(true, true); }
  /** Turn bones, each towards the next, to point a way of the person's own. */
  point(at, bones, k, g) {
    for (const [name, next, dir] of bones) {
      const b = at[name]; b.updateWorldMatrix(true, true); b.getWorldPosition(_v); at[next].getWorldPosition(_w).sub(_v).normalize();
      _v.set(...dir).normalize().transformDirection(g.matrixWorld); _q.setFromUnitVectors(_w, _v); _p.identity().slerp(_q, k);
      b.getWorldQuaternion(_q); _p.multiply(_q); b.parent.getWorldQuaternion(_q).invert(); b.quaternion.copy(_q.multiply(_p));
    }
  }
}
/** A pair of skis lying across somebody's arms, or stuck in the snow (story/errands.js). */
export function skis(color = '#c23a3a', i = 0) {
  const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color, roughness: 0.5 }), dark = new THREE.MeshStandardMaterial({ color: '#23262c', roughness: 0.6 });
  for (const s of [-1, 1]) { const add = (geo, mat, x, y, rz = 0) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, s * 0.055); o.rotation.z = rz; o.castShadow = true; g.add(o); }; add(new THREE.BoxGeometry(1.5, 0.018, 0.09), m, 0, 0); add(new THREE.BoxGeometry(0.16, 0.016, 0.085), m, 0.81, 0.035, 0.45); add(new THREE.BoxGeometry(0.26, 0.05, 0.06), dark, -0.06, 0.03); }
  g.position.y = i * 0.1; g.rotation.y = [0.05, -0.16, 0.13][i % 3]; g.rotation.z = [0.02, -0.05, 0.05][i % 3]; return g;
}
/** Less sway: every key of the track drawn toward its middle. */
function calmer(track) {
  const bone = track.name.split('.')[0], k = CALMER[track.name] ?? (track.name.endsWith('.quaternion') ? CALMER[bone] : undefined); if (k === undefined) return track;
  const v = track.values, size = track.getValueSize(), mid = new Array(size).fill(0); for (let i = 0; i < v.length; i++) mid[i % size] += v[i];
  const n = v.length / size; if (size === 4) { const l = Math.hypot(...mid); for (let i = 0; i < 4; i++) mid[i] /= l; } else for (let i = 0; i < 3; i++) mid[i] /= n;
  for (let i = 0; i < v.length; i += size) { for (let j = 0; j < size; j++) v[i + j] = lerp(mid[j], v[i + j], 1 - k); if (size === 4) { const l = Math.hypot(v[i], v[i + 1], v[i + 2], v[i + 3]); for (let j = 0; j < 4; j++) v[i + j] /= l; } }
  return track;
}
