import { poseOf } from '../render/Flight.js';
import * as THREE from 'three';
import { roofAt } from './roofs.js';
import { Village, SIZE, MID } from './Village.js';
import { land } from './land.js';
import { LEAP } from '../config.js';
import { Walker, turnTo, SPRINT } from './Walker.js';
import { inside } from './walls.js';
import { LiftBodies } from './LiftBodies.js';
import { Summit } from './Summit.js';
import { GATES, gateOf, nearest, onTop, through } from './trails.js';
import { Lift, LIFT_LENGTH } from './Lift.js';
import { APART } from './LiftTalk.js';
import { pace } from './pace.js';
import { HisEyes } from './HisEyes.js';
import { Gondola } from './Gondola.js';
import { FarHill } from './snow.js';
import { ResortUI } from './ResortUI.js';
import { RUNS, TERRACE } from './runs.js';
import { Yard, SEAM } from './Yard.js';
import { People } from './people/People.js';
import { Fireside, placesOn } from './Fireside.js';
import { TALK } from './people/lines.js';
import { Rooms } from './rooms/Rooms.js';
import { PLANS } from './rooms/plans.js';
import { SHOPS, COUNTERS } from '../shop/goods.js';
import { TitleShot } from '../title/TitleShot.js';
import './resort.css';

const { clamp } = THREE.MathUtils;
const REACH = 2.6;                                      // m from something to use it
const STAGES = [[1, 46, 8], [LIFT_LENGTH - 38, LIFT_LENGTH - 3, 7]]; // the lift ride: from and to, metres along the rope, and seconds
const INDOORS = 3.6;                                    // m/s: she can hurry, but not run through a shop
const SEAT = 2.5;                                       // m from the rope down to the seat
const _v = new THREE.Vector3(), _q = new THREE.Vector3(), _turn = new THREE.Quaternion();

/** One of the village's walls, whose `y` is how high its foot is there, in world metres. `top` is for whoever gets over it. */
const inWorld = (w) => ({ ...w, z: w.z + TERRACE.z, top: TERRACE.y + w.y + (w.h ?? 3) });

/**
 * On foot, in the village or up on the hill, and the chairlift. She can put her board down and ride off anywhere (Q);
 * main.js then runs the physics, on the hill's ground or the village's (`yard`), until she takes it off again.
 */
export class Resort {
  constructor({ gfx, scene, camera, physics, look, hill, input, say, onUp, onGate, onTop, onAim, onLab, onBoard }) {
    Object.assign(this, { gfx, scene, camera, input, look, hill, onUp, onGate, onTop, onAim, onLab, onBoard });
    this.lamp = 0;                                      // 1 while the title's light still lies on the snow
    const { slope, terrain, fx: { field } } = hill;
    this.village = new Village(scene);
    this.lift = new Lift(scene); this.gondola = new Gondola(scene); this.ropes = new LiftBodies(physics, [this.lift, this.gondola], (...a) => this.onRope?.(...a)); this.summit = new Summit(scene, physics); this.aim = null; // `aim`: the run she means to take up there
    const { uTerrain, uBounds, uGroomed } = field.uniforms;
    this.far = new FarHill(scene, slope, terrain, { uTerrain, uBounds, uGroomed });
    this.yard = new Yard(physics, this.walls(), this.village.roofs);
    this.trod = { map: this.village.paths, size: SIZE, offset: [0, TERRACE.z + MID - this.yard.slope.origin.z] };
    this.open = this.walls(); this.open.boxes.push(...this.ropes.boxes); // the chairs and cabins that come by
    this.beside = 0;                                    // 0..1, how far the camera has moved over for whoever is talking to her
    this.people = new People(scene, this.village, (text, face) => this.say?.(text, face)); // `say`: see main.js
    this.walker = new Walker(scene, this.open, (gltf) => this.people.dress(gltf));
    { const v = this.village, z = TERRACE.z, [fx, fz] = v.fireAt; this.fireside = new Fireside(this.walker, placesOn(v.logs.map((l) => ({ ...l, z: l.z + z, y: TERRACE.y + l.y })), { x: fx, z: fz + z }), (x, zz) => this.groundAt(x, zz).y); }
    this.rooms = new Rooms();
    this.room = null;                                   // the one she is in
    this.walker.group.visible = false;
    this.shot = new TitleShot({ camera, walker: this.walker, ground: (x, z) => this.groundAt(x, z), say, snow: () => this.hill.fx });
    this.summit.walls.boxes.push(...this.ropes.boxes, ...this.lifts(this.lift), ...this.lifts(this.gondola)); this.summit.walls.circles.push(...this.lifts(this.lift, true));
    this.ui = new ResortUI({ onUse: () => this.use(), onRun: (r) => this.mean(r) });
    this.active = false;
    this.mode = 'foot';
    this.seenLab = false;
    this.yaw = Math.PI; this.pitch = 0.16; this.distance = 3.6; this.dragged = 0;
    this.snow = { powder: 0, ice: 0 };
    this.eye = new THREE.Vector3(); this.skyward = false; this.gaze = 0;
    const v = this.village, at = (x, z) => new THREE.Vector3(x, TERRACE.y + land(x, z), z + TERRACE.z);
    const own = this; this.spots = [
      { id: 'lab', at: at(...v.labDoor), text: 'Go down to the lab' },
      { id: 'lift', at: at(...v.liftSpot), text: 'Take the chairlift' },
      { id: 'map', at: at(...v.mapAt), text: 'Look at the piste map' },
      { id: 'gate', at: at(...v.gate), text: null, note: 'The boundary gate is locked.' },
      { id: 'garage', at: at(...v.garageAt), get text() { return own.garage?.() ?? null; }, note: 'Lily\'s garage.' },
      { id: 'gondola', at: at(...v.gondolaSpot), text: null, note: 'The gondola isn\'t open yet. Take the chairlift, on the other side of the slope.' },
      { id: 'map', at: this.up(...this.summit.mapAt), text: 'Read the trail map' },
      { id: 'down', at: this.up(50.5, -2.6), text: 'Take the chairlift down' },
      { id: 'closed', at: this.up(-48, -7), text: null, note: 'The gondola isn\'t open yet. The way down is any of eight gates. Or the chairlift, if you\'re boring.' },
      ...v.doors.map((d) => ({ id: 'door', door: d, at: at(d.x, d.z), text: d.id && PLANS[d.id].enter, note: d.id ? undefined : 'Somebody lives here. It\'s locked.' })),
      ...Object.entries(v.cosy.counters).map(([id, p]) => ({ id: 'shop', shop: id, at: at(p.x, p.z), text: SHOPS[id].offer })),
    ];
    const wall = (x, z) => inside(x, 0, z, this.walker.walls); this.his = new HisEyes({ camera, walker: this.walker, ground: (x, z) => this.groundAt(x, z).y, blocked: wall });
    this.shutThings = [new THREE.Vector3(38.8 - 1.9, TERRACE.y + 2.9, -38.6 + TERRACE.z), new THREE.Vector3(v.gate[0] - 1.5, TERRACE.y + land(...v.gate) + 2.15, v.gate[1] + TERRACE.z)]; // the closed lift on the piste map, and the gate
    this.marker = new THREE.Mesh(new THREE.OctahedronGeometry(0.24), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 1.6, 0.4) }));
    this.marker.scale.y = 1.5; this.marker.visible = false;
    scene.add(this.marker);
    this.lastPhase = 0;
    window.addEventListener('wheel', (e) => { if (this.active) this.distance = clamp(this.distance * (1 + e.deltaY * 0.001), 2, 9); }, { passive: true });
  }

  /** The village's solid things, in world metres. */
  walls() {
    const { boxes, circles, limits } = this.village.walls, z = TERRACE.z;
    return { boxes: boxes.map(inWorld), circles: circles.map(inWorld), limits: { x: limits.x, z: limits.z.map((v) => v + z), hill: { x: 52, z: 769 } } };
  }

  /** Another hill: its trees are in her way too, and it is what you see from below. */
  newHill() {
    const { bumps, terrain, fx } = this.hill, w = this.open;
    w.limits.z[0] = 3;                                  // on foot she can climb almost all the way: past where a run begins, for she may get off there
    w.circles = this.village.walls.circles.map(inWorld);
    for (const t of terrain.things) { const p = bumps.point(t.x, t.s); w.circles.push({ x: p.x, z: p.z, r: (t.kind === 'tree' ? 0.25 : 0.5) * t.size }); }
    fx.field.refresh(); this.far.rebuild();
  }

  /** The ground at x, z: how high it is, which way it faces, and what lies there. */
  groundAt(x, z, out = this._ground ??= { y: 0, normal: new THREE.Vector3() }) {
    if (this.room) { out.y = TERRACE.y; out.normal.set(0, 1, 0); return out; }
    const on = this.isUp(x, z) ? this.wild : z > SEAM ? this.yard : this.hill, { slope, bumps, map } = on, up = slope.normal;
    if (on === this.yard && this.active) { const p = this.walker.position; on.terrain.on = roofAt(this.village.roofs, p.x, p.y - TERRACE.y + 0.3, p.z - TERRACE.z, on.terrain.on); }
    let s = 0, h = 0;
    for (let i = 0; i < 4; i++) { // straight down onto a tilted grid: a few goes settle it
      s = (z - slope.origin.z - h * up.z) / slope.downhill.z;
      map.sample(x, s, this.snow);
      h = bumps.height(x, s, this.snow);
    }
    out.y = slope.origin.y + s * slope.downhill.y + h * up.y;
    bumps.normal(x, s, this.snow, out.normal);
    return out;
  }
  /** A place for the board on the snow, half a metre ahead. */
  boardAt = (p, heading, ahead = 0.5) => {
    const x = p.x + Math.sin(heading) * ahead, z = p.z + Math.cos(heading) * ahead, g = this.groundAt(x, z, { normal: new THREE.Vector3() });
    return { position: new THREE.Vector3(x, g.y + 0.02, z), normal: g.normal, at: this.boardAt };
  };

  print() {
    const w = this.walker, half = Math.floor(w.phase * 2);
    if (half === this.lastPhase || Math.hypot(w.velocity.x, w.velocity.z) < 0.5) { this.lastPhase = half; return; }
    this.lastPhase = half;
    const side = half ? -1 : 1, ahead = 0.3; // the left foot lands as the loop begins
    _v.set(w.position.x + Math.sin(w.heading) * ahead + Math.cos(w.heading) * 0.08 * side, w.position.y, w.position.z + Math.cos(w.heading) * ahead - Math.sin(w.heading) * 0.08 * side);
    (this.isUp(_v.x, _v.z) ? this.wild : _v.z > SEAM ? this.yard : this.hill).fx.field.step(_v, w.heading + 0.1 * side);
  }

  /** Both feet down again after a jump, `hard` m/s: their marks, and the snow they throw up. */
  touch(hard) {
    if (!hard || this.room) return;
    const w = this.walker; this.task?.knock((hard - 3) * 0.05); this.people.talk.landed(w.position.x, w.position.z - TERRACE.z, w.last);
    const { fx } = w.position.z > SEAM ? this.yard : this.hill, sin = Math.sin(w.heading), cos = Math.cos(w.heading), two = Math.hypot(w.velocity.x, w.velocity.z) < 3;
    for (const s of two ? [-1, 1] : [1]) fx.field.step(_v.set(w.position.x + cos * 0.11 * s + sin * 0.05, w.position.y, w.position.z - sin * 0.11 * s + cos * 0.05), w.heading + 0.1 * s);
    for (let i = 0; i < 26; i++) { const a = Math.random() * 6.283, out = 0.5 + Math.random() * 1.1; fx.spray.spawn(_v.set(w.position.x + Math.sin(a) * 0.16, w.position.y + 0.04, w.position.z + Math.cos(a) * 0.16), _q.set(Math.sin(a) * out + w.velocity.x * 0.3, 0.5 + Math.random() * 1.1, Math.cos(a) * out + w.velocity.z * 0.3), 0.05 + Math.random() * 0.08, 0.35 + Math.random() * 0.3); }
    this.lastPhase = Math.floor(w.phase * 2);
  }

  /** `where`: 'gate' to begin at the entrance, 'finish' after a run, 'lab' out of her door, 'scene' where the film leaves her. */
  enter(where = 'gate') {
    this.climbOff(false); this.fireside.stop(); this.talk?.stop();
    this.goOut(); this.opening = null; document.body.classList.remove('opening');
    this.title = where === 'title';
    document.body.classList.toggle('at-title', this.title);
    this.active = true;
    this.mode = 'foot'; this.walker.walls = this.open;
    this.walker.sit(false);
    this.walker.group.visible = true;
    this.walker.titling = false; this.walker.mood = null; this.walker.hideBoard(this.title);
    this.glide = null; this.lamp = +this.title;
    this.show(true);
    if (this.title) { this.input.pressed.clear(); this.shot.place(); for (const n in this.walker.w) this.walker.w[n] = +(n === 'Title'); return; }
    if (where === 'top') {
      const h = Math.atan2(-34, -31), y = this.groundAt(43, -10).y; this.walker.walls = this.summit.walls; this.walker.place(43, y, -10, h); this.walker.velocity.set(Math.sin(h) * 2.4, 0, Math.cos(h) * 2.4); this.yaw = h; this.pitch = 0.12; this.distance = 4.2; this.dragged = 0;
      this.input.pressed.clear(); this.follow(1, true); return;
    }
    const L = this.village.labRot, [x, z, h] = where === 'finish' ? [0, -61, 0] : where === 'lab' ? [this.spots[0].at.x + Math.sin(L) * 2.4, this.spots[0].at.z - TERRACE.z + Math.cos(L) * 2.4, L] : where === 'lift' ? [this.village.liftSpot[0] - 2, this.village.liftSpot[1] - 0.9, -1.9] : where === 'scene' ? [0, -45, 0] : [0, 254, Math.PI];
    this.walker.place(x, TERRACE.y + land(x, z), z + TERRACE.z, h);
    if (where !== 'finish' && where !== 'scene') this.yaw = where === 'lab' ? h : Math.PI; else this.yaw = 0;
    this.pitch = 0.14; this.distance = 3.6;
    this.input.pressed.clear();
    this.follow(1, true);
  }

  /**
   * She turns to the village, kicks her board up out of the snow and onto her back, and the camera falls in behind her.
   * With `out` it does not end there: she walks off, breaks into a run, leaps onto the board, and `out` takes over in a burst of snow.
   */
  begin(out = null) {
    if (!this.title) return;
    const w = this.walker, cam = this.camera, way = this.shot.onward, board = this.boardAt(w.position, way, 0);
    this.title = false; document.body.classList.remove('at-title');
    w.position.y = this.shot.y; w.titling = false; w.mood = null; w.hideBoard(false);
    board.position.y -= 0.16;                           // it was lying under the snow
    w.begin('Stow', way, board);
    this.glide = { t: 0, position: cam.position.clone(), quaternion: cam.quaternion.clone(), fov: cam.fov };
    this.yaw = way + 0.12; this.pitch = 0.14; this.distance = 3.6; this.dragged = 1.5;
    this.input.pressed.clear(); this.look.take();
    if (out) { this.opening = { t: 0, out }; this.dragged = 9; document.body.classList.add('opening'); }
    this.follow(0, true);
  }

  /** Up onto something that goes by itself, to be carried along: `at()` is her seat, { position, heading }, `off()` where she gets down, `text` what it is called. */
  climb(way) { if (this.aboard || this.room || this.walker.busy) return; this.fireside.stop(); this.his.stop(); this.his.mix = 0; this.aboard = way; const w = this.walker; w.sit(true); w.velocity.set(0, 0, 0); this.was = null; this.pitch = 0.16; this.yaw = w.heading + 1.4; this.distance = Math.max(this.distance, 4.6); this.near = null; this.marker.visible = false; }
  /** And down again. */
  climbOff(stay = true) { const a = this.aboard; if (!a) return; this.aboard = null; const w = this.walker; w.sit(false); if (stay) { const [x, z] = a.off(); w.place(x, this.groundAt(x, z + TERRACE.z).y, z + TERRACE.z, w.heading); } }
  along(dt) {
    const w = this.walker, { input, ui, aboard } = this, turn = this.look.take(); this.lift.update(dt); if (turn.x || turn.y) { this.yaw -= turn.x * 0.0055; this.pitch = clamp(this.pitch + turn.y * 0.004, -0.3, 1.1); this.dragged = 2.5; }
    const at = aboard.at(), h = at.heading; w.position.copy(at.position); w.heading = h; w.velocity.set(0, 0, 0); w.mood = 'happy'; if (this.was !== null) this.yaw += turnTo(this.was, h); this.was = h; this.dragged -= dt; if (this.dragged < 0) this.yaw += turnTo(this.yaw, h + 1.4) * (1 - Math.exp(-0.8 * dt));
    if (['KeyE', 'KeyQ', 'Space'].map((k) => input.consume(k)).some(Boolean) && !ui.fading) { w.mood = null; this.climbOff(); }
    this.near = this.aboard ? { id: 'task', text: 'Hop off', go: () => { w.mood = null; this.climbOff(); } } : null; ui.offer(this.near?.text); ui.say(this.aboard ? aboard.text : ''); w.update(dt); this.follow(dt);
  }

  leave() { this.climbOff(false); this.fireside.stop(); this.onSoon = 0; this.his.stop(); this.his.mix = 0; this.cut = this.held = null; this.kneeling = false; this.talk?.stop(); this.goOut(); this.opening = null; document.body.classList.remove('opening'); this.active = this.title = false; this.glide = null; this.lamp = 0; this.walker.titling = false; this.walker.mood = null; this.walker.hideBoard(false); document.body.classList.remove('at-title'); this.walker.group.visible = false; this.show(false); }

  /** Off the board, wherever she has stopped. `heading` is where its leading end points. */
  hopOff(position, heading, yaw) {
    const w = this.walker; this.fireside.stop();
    this.active = true; this.mode = 'foot'; w.walls = this.isUp(position.x, position.z) ? this.summit.walls : this.open;
    w.sit(false); w.group.visible = true;
    this.show(true);
    w.position.copy(position); w.place(position.x, this.groundAt(position.x, position.z).y, position.z, heading - Math.PI / 2);
    w.stow(this.boardAt(position, heading, 0), heading);
    this.yaw = yaw; this.pitch = 0.2; this.dragged = 0;
    this.eye.set(position.x, w.position.y + 1.35, position.z);
    this.reach = this.camera.position.distanceTo(this.eye); // the camera walks in from where it was
    this.input.pressed.clear();
  }
  /** On foot out by a gate: that is the way she goes. */
  gates(p) { if (!this.atTop || this.ui.fading || this.walker.shot?.name === 'Stow') return; const g = through(p.x, p.z) ?? (p.z > -2.2 && Math.abs(p.x) < 47 ? gateOf('green') : null); if (g) this.onGate(g); }
  hopOn() {
    const w = this.walker;
    if (this.fireside.on) return this.fireside.rise(); // first up, then on
    if (w.busy || (w.air && Math.hypot(w.velocity.x, w.velocity.z) < 4) || this.room || this.task?.talking || this.mode !== 'foot' || this.ui.choosing || this.ui.fading) return;
    w.mount(this.boardAt(w.position, w.heading));
  }

  show(on) {
    this.ui.show(on);
    this.marker.visible = false;
  }

  /** Through a door into a building. The windows get the view she has just turned her back on. */
  /** `o`: another way in than from the village: { start, heading, out, go }, where she comes in and where the door leads. */
  goIn(door, o = {}) {
    const w = this.walker;
    w.group.visible = this.marker.visible = false;
    const wasIn = this.room, r = this.room = this.rooms.enter(door), at = (x, z) => new THREE.Vector3(x, TERRACE.y, z + TERRACE.z);
    this.rooms.look(this.gfx.renderer, this.scene); this.gfx.roomLook(r, this.rooms.scene, [w.group]);
    w.group.visible = true; this.rooms.scene.add(w.group); this.gfx.room = this.rooms.scene;
    if (!wasIn) { this.door = door; this.away = this.distance; } this.beside = 0; this.people.talk.stop();
    w.walls = { boxes: r.walls.boxes.map((b) => ({ ...b, z: b.z + TERRACE.z })), circles: r.walls.circles.map((c) => ({ ...c, z: c.z + TERRACE.z })), ceiling: r.walls.ceiling }; w.top = INDOORS;
    this.out = { id: 'out', at: at(...(o.exit ?? r.exit)), text: o.out ?? 'Go outside', go: o.go };
    this.dismiss(); const c = COUNTERS[door.id]; if (c) { this.clerk = { ...c, spot: { id: 'shop', shop: c.shop, at: at(...c.at), text: SHOPS[c.shop].offer }, p: null }; const p = this.people.stroll.people.find((q) => q.who.id === c.who); if (p && !p.posted && !this.task?.on) { this.clerk.p = p; p.saying = null; this.people.bring(p, this.rooms.root, { ...c.clerk }); } }
    const game = this.parlour?.offer(door.id); this.play = game ? { ...game, at: at(...game.spot) } : null;
    const p = at(...(o.start ?? r.start)), h = o.heading ?? Math.PI; w.place(p.x, p.y, p.z, h);
    this.yaw = h; this.pitch = 0.24; this.distance = 3.3; this.dragged = 0; this.near = null;
    this.input.pressed.clear(); this.nooks = this.inside?.(door) ?? null; this.follow(1, true);
  }
  /** Whoever stood behind the counter goes back to the village, or to wherever they are when nobody is looking. */
  dismiss() { const c = this.clerk?.p; this.clerk = this.fitting = null; if (!c) return; this.people.bring(c, null, null); c.saying = null; if (c.who.hidden) { Object.assign(c, { x: 0, z: -9999, spot: { x: 0, z: 0 } }); const v = this.people.views?.find((o) => o.p === c); if (v) v.g.visible = false; } else Object.assign(c, { x: this.door.x + 2.2 * Math.sin(this.door.rot), z: this.door.z + 2.2 * Math.cos(this.door.rot), wait: 4 }); }
  /** Back into the village, wherever she is going next. */
  goOut() {
    if (!this.room) return; this.dismiss(); this.nooks = null;
    this.beside = 0; this.room = null; this.outside?.(); this.rooms.leave(); this.gfx.room = null; this.scene.add(this.walker.group);
    this.walker.walls = this.open; this.walker.top = SPRINT; this.distance = this.away; this.near = null;
  }
  /** Lily tries something on at the counter: `view` is what there is to see of it, all, head or back; null: she has done. */
  fit(view) { const w = this.walker; if (view === 'wings' && !w.bare) { w.hideBoard(true); this.laid = true; } else if (view !== 'wings' && this.laid) { w.hideBoard(false); this.laid = false; } if (!view) { if (this.fitting) { this.fitting = null; this.distance = 3.3; } return; } if (this.clerk) this.fitting = { face: this.clerk.face, view }; }
  /** And out of the door again. */
  stepOut() {
    const d = this.door; this.goOut();
    this.walker.place(d.x, TERRACE.y + d.y, d.z + TERRACE.z, d.rot);
    this.yaw = d.rot; this.pitch = 0.14; this.dragged = 0;
    this.input.pressed.clear(); this.follow(1, true);
  }

  /** `errand`, from main.js: where in the village the story goes on, or null. */
  get goal() { const to = this.errand?.(); return to === 'lab' || to === 'garage' ? to : 'lift'; }

  use() {
    if (this.ui.fading) return; if (this.driven) return void this.input.pressed.add('KeyE'); // a cart, a sofa: resort/live
    if (this.mode === 'lift') return this.next();
    const s = this.near;
    if (!s?.text) return this.people.talk.hurry();
    if (s.id === 'shop') return this.onShop(s.shop);
    if (s.id === 'log') { this.fireside.sit(s.place); if (s.place.from) this.yaw = s.place.heading + s.place.from; /* seen from the front */ return this.onSit?.(s.place); }
    if (s.id === 'up') return this.fireside.rise();
    if (s.id === 'garage') return this.onGarage();
    if (s.id === 'find') return this.onFind(s);
    if (s.id === 'play') return this.onPlay(s.door, this.room);
    if (s.id === 'task') return s.go();
    if (s.id === 'person') return this.people.talk.start(s.person);
    if (s.id === 'door') this.ui.fade(() => this.goIn(s.door));
    else if (s.id === 'out') this.ui.fade(() => (s.go ? s.go() : this.stepOut()));
    else if (s.id === 'lab') this.ui.travel(() => { this.seenLab = true; this.onLab(); }, { into: this.atLab() });
    else if (s.id === 'lift') this.ride();
    else if (s.id === 'trail') this.onGate(s.gate);
    else if (s.id === 'down') this.ui.travel(() => { this.enter('lift'); });
    else { this.look.free(); this.ui.choose(true, this.aim); }
  }
  /** Where the camera goes into the lab, and comes out of it: close before its door. */
  atLab() { const [x, z] = this.village.labDoor, L = this.village.labRot, y = this.groundAt(x, z + TERRACE.z).y + 1.9, at = new THREE.Vector3(x + Math.sin(L) * 0.9, y, z + TERRACE.z + Math.cos(L) * 0.9); return poseOf(at, new THREE.Vector3(x - Math.sin(L) * 4, y - 0.1, z + TERRACE.z - Math.cos(L) * 4)); }
  /** Up on the summit, with the hill under it that belongs there. */
  isUp(x, z) { return !!this.wild && this.summit.home.visible && !this.room && onTop(x, z); }
  get atTop() { const p = this.walker.position; return this.active && this.mode === 'foot' && !this.title && this.isUp(p.x, p.z); }
  up(x, z) { return new THREE.Vector3(x, this.summit.height(x, z), z); }
  /** What of a lift's station up there is in her way, for the walker. */
  lifts(lift, round = false) { return lift.solid.fixed.filter((f) => f.z < 40 && !!f.r === round).map((f) => (round ? { x: f.x, z: f.z, r: f.r, y: f.y - f.half, h: f.half * 2 } : { x: f.x, z: f.z, hw: f.half[0], hd: f.half[2], rot: 0, y: f.y - f.half[1], h: f.half[1] * 2 })); }
  /** Picked on a trail map: which gate to look for. Null: she has only had a look. */
  mean(run) { this.ui.choose(false); if (run) { this.aim = run.id; this.onAim?.(run); } }
  /** The run belongs to another side of the mountain, or is the one under the lift (`id` 'green'); null for a hill that is not on the map. */
  frame(id) {
    this.summit.frame(id); const home = id === 'green', off = home ? 0 : 130; if (this.lift.off === off) return;
    this.lift.lean(off); this.gondola.lean(-off); this.ropes.stand();
  }

  /** Up by the chairlift. `tale`: what is said on the way, if it is not the next thing waiting there. */
  ride(tale = null) {
    this.ui.choose(false);
    if (this.ui.fading) return;
    this.ui.travel(() => {
      this.onUp();
      this.mode = 'lift'; this.stage = -1;
      this.walker.sit(true);
      const said = tale ?? this.waiting?.(); this.told = said?.run ?? null; this.nextStage(); if (said) { this.talk.start(said, (picked) => { this.onTold?.(said, picked); this.next(); }); this.follow(0, true); }
    });
  }

  /** On the lift: the first part up out of the village, then the last part to the top. */
  nextStage() {
    this.stage++;
    this.t = 0;
    this.chair = this.lift.line(STAGES[this.stage][0]);
    this.yaw = this.stage ? 2.45 : Math.PI + 0.75; this.pitch = 0.12; this.distance = 4.6;
    this.seat();
    this.walker.hair && (this.walker.hair.fresh = true);
    this.follow(1, true);
  }
  next() {
    if (this.ui.fading) return;
    this.ui.travel(() => { this.talk?.stop(); if (this.stage + 1 < STAGES.length) this.nextStage(); else this.arrive(); });
  }
  /** Off the chair at the top: past the station, with the summit before her. */
  arrive() {
    this.enter('top'); this.onTop?.();
  }
  seat() {
    const c = this.lift.at(this.lift.along(this.chair), this.lift.dummy), w = this.walker;
    w.heading = c.rotation.y;
    w.position.copy(c.position); w.position.y -= SEAT + w.seatHeight;
    if (this.talk?.on) w.position.x -= APART;             // she moves up for him
    w.position.x += Math.sin(w.heading) * w.seatForward; w.position.z += Math.cos(w.heading) * w.seatForward;
  }

  update(dt) {
    dt = Math.min(dt, 0.1); this.ropes.caught(); this.summit.update(dt, this.camera.position);
    this.village.update(dt, this.active, this.active ? { x: this.walker.position.x, z: this.walker.position.z - TERRACE.z } : this.riderAt?.()); this.gondola.update(dt);
    const w = this.walker, riding = this.mode === 'lift';
    if (!this.active) { this.lift.update(dt); return; }
    if (this.aboard) return this.along(dt); if (this.driven) { this.lift.update(dt); return this.driven(dt); }
    if (this.title) {
      this.lift.update(dt);
      this.shot.update(dt); w.update(dt); this.shot.react(dt);
      return;
    }
    const { input, ui, opening } = this, turn = this.look.take();
    if (opening) { // nobody steers her now
      opening.t += dt; input.pressed.clear(); turn.x = turn.y = 0;
      if (opening.t > 2.3 && !w.busy) w.mount(this.boardAt(w.position, w.heading));
      if (w.shot?.name === 'Leap' && w.shot.t * 24 > 5) ui.fade(opening.out, true);
    }
    if (this.talk?.on) { if (input.consume('Space') || input.consume('Mouse0')) this.talk.hurry(); } else if (this.his.on) this.his.turn(turn); else if (turn.x || turn.y) { this.yaw -= turn.x * 0.0055; this.pitch = clamp(this.pitch + turn.y * 0.004, -0.3, 1.1); this.dragged = 2.5; }

    if (ui.choosing) {
      RUNS.forEach((r, i) => { if (input.consume(`Digit${i + 1}`)) this.mean(r); });
      if (input.consume('KeyX')) ui.onGhost();
      if (input.consume('Escape')) ui.choose(false);
    }
    if (input.consume('KeyQ') && !document.body.classList.contains('at-results')) { if (w.busy && w.shot.name !== 'Stow') this.offSoon = !this.offSoon; else this.onSoon = 1.5; } // pressed while she is still at it: next, then
    if (this.onSoon > 0) { this.onSoon -= dt; this.hopOn(); if (w.busy && w.shot.name !== 'Stow') this.onSoon = 0; }
    if (this.task?.talking) { if (['Space', 'KeyE', 'Mouse0'].map((k) => input.consume(k)).some(Boolean)) this.task.hurry(); }
    if (w.busy) input.consume('KeyE');
    if (input.consume('KeyE') || (riding && input.consume('Space'))) { if (ui.choosing) ui.choose(false); else this.use(); }

    if (riding) {
      const [a, b, secs] = STAGES[this.stage];
      this.t += dt; const talking = this.talk?.on, v = talking ? pace(LIFT_LENGTH - this.lift.along(this.chair)) * this.talk.go : (b - a) / secs;
      this.lift.update((dt * v) / 5);
      this.seat(); this.turn = turn;
      w.velocity.set(0, 0, -v);
      w.mood = this.stage ? 'happy' : 'content';
      if (!talking && this.t > secs - 0.35) this.next();
      ui.offer('Skip the ride'); ui.say("Up to the summit");
    } else {
      this.lift.update(dt); if (!this.room && !opening && !w.busy) this.ropes.walk(dt, w);
      const can = !ui.choosing && !ui.fading && !document.body.classList.contains('at-results') && !this.held && !this.task?.talking, his = this.his;
      if (this.task?.staged) this.peeked = true; else if (can && !opening && !this.room && !w.busy && (this.kneeling || input.has('KeyZ', 'Mouse2'))) { if (!his.on && his.start(this.kneeling ? w.heading + Math.PI : this.yaw)) this.peeked = true; } else if (his.on) { his.stop(); this.yaw = his.yaw; this.pitch = 0.16; this.dragged = 1.5; }
      if (!this.task?.staged) his.update(dt, this.kneeling ? 1 : 0);
      let x = 0, z = 0;
      if (can) {
        x = input.has('KeyD', 'ArrowRight') - input.has('KeyA', 'ArrowLeft'); z = input.has('KeyW', 'ArrowUp') - input.has('KeyS', 'ArrowDown');
        const pad = navigator.getGamepads?.().find((g) => g && g.connected);
        if (pad && Math.hypot(pad.axes[0], pad.axes[1]) > 0.2) { x = pad.axes[0]; z = -pad.axes[1]; }
        if (input.touch?.walk) { const s = input.touch.stick; x = s.x; z = -s.y; }
      }
      const fire = this.fireside; if (fire.on) { if (x || z || input.consume('Space') || this.held || this.task?.talking) fire.rise(); x = z = 0; fire.update(dt); if (fire.on && this.dragged < 0.5) { const to = fire.at.heading, off = turnTo(to, this.yaw); this.yaw += turnTo(this.yaw, to + (off < 0 ? -1 : 1) * (fire.at.from ?? 1.15)) * (1 - Math.exp(-1.6 * dt)); } }
      if (this.kneeling) { x = z = 0; const to = Math.atan2(his.x - w.position.x, his.z - w.position.z); w.heading += turnTo(w.heading, to) * (1 - Math.exp(-6 * dt)); }
      if (opening) { x = 0; z = +(opening.t > 0.6); }
      if (w.busy) {
        const { name, heading, speed } = w.shot, over = w.act(dt);
        if (name === 'Mount' && !w.shot.down && w.shot.t * 24 > 10.5) { // the board drops into the snow and leaves its shape there
          const p = (w.shot.down = w.shot.board.position), { field } = (p.z > SEAM ? this.yard : this.hill).fx, q = field.local(p, new THREE.Vector3());
          field.queue(q.x, q.z, Math.sin(heading), Math.cos(heading), [0, 0, 0, 0.2]);
        }
        if (over && opening && name !== 'Stow') w.velocity.multiplyScalar(0.9); // the snow is about to cover her
        else if (over && name !== 'Stow') {
          const { position, normal } = w.shot.board, fall = (normal.x * Math.sin(heading) + normal.z * Math.cos(heading)) / normal.y;
          const v = name === 'Leap' ? w.shot.speed * LEAP.boost * Math.hypot(1, fall) : 2 + 0.6 * speed; // on a slope the same pace over the map is a bit more along the snow
          w.finish(); w.update(0); this.leave(); this.onBoard(position, heading, normal, v, this.yaw, name === 'Leap' ? LEAP.glide : 0);
          return;
        }
        if (over && name === 'Stow') w.finish();
      }
      const n = Math.max(1, Math.hypot(x, z)), yaw = (his.on ? his.yaw : this.yaw) + (this.stray?.() ?? 0), s = Math.sin(yaw), c = Math.cos(yaw); // yaw is the way the camera looks
      const pad0 = !!navigator.getGamepads?.().find((g) => g && g.connected)?.buttons[0]?.pressed;
      if ((input.consume('Space') || (pad0 && !this.padJump)) && can && !w.busy) w.jump();
      this.padJump = pad0;
      const cut = this.cut; if (cut && !w.busy) { // between him and whoever he is looking at
        const dx = cut.x - w.position.x, dz = cut.z - w.position.z, d = Math.hypot(dx, dz); cut.t += dt; if (cut.t > (cut.for ?? 2) + 1.5 || !his.on || (cut.for && d <= 0.25)) this.cut = null; if (d > 0.25 && cut.t < (cut.for ?? 2)) w.move(dt, { x: dx / d, z: dz / d }, false); else { w.move(dt, { x: 0, z: 0 }, false); w.heading += turnTo(w.heading, Math.atan2(his.x - w.position.x, his.z - w.position.z)) * (1 - Math.exp(-7 * dt)); }
      } else if (!w.busy && !fire.on) w.move(dt, { x: (s * z - c * x) / n, z: (c * z + s * x) / n }, opening ? opening.t > 1.25 : input.has('ShiftLeft', 'ShiftRight') || (!!input.touch?.walk && Math.hypot(x, z) > 0.97)); // the thumb all the way out: she runs
      if (!this.room && !fire.on && w.position.z > SEAM) { const p = _q.set(w.position.x, 0, w.position.z - TERRACE.z); const hit = this.people.stroll.bump(p); if (hit && !w.air && !hit.posted) this.task?.knock(0.03 * Math.hypot(w.velocity.x, w.velocity.z) - 0.05); if (hit && !w.air) this.people.talk.bumped(hit, Math.hypot(w.velocity.x, w.velocity.z)); w.position.x = p.x; w.position.z = p.z + TERRACE.z; }
      if (!fire.on && !(w.busy && (w.shot.name === 'Leap' || (w.shot.name === 'Mount' && w.shot.t > 0.45)))) this.touch(w.stand(dt, this.groundAt(w.position.x, w.position.z).y));
      if (w.shot?.name !== 'Leap' && !this.room && !w.air) this.print();
      if (!this.room && !w.busy && w.position.z > SEAM) { const keep = this.village.props.through({ x: w.position.x, y: w.position.y - TERRACE.y, z: w.position.z - TERRACE.z }, w.velocity, dt, false); if (keep < 1) w.velocity.multiplyScalar(keep); }
      // the camera drifts round behind her, unless you have just turned it yourself
      this.dragged -= dt;
      if (this.dragged < 0 && z >= 0 && Math.hypot(w.velocity.x, w.velocity.z) > 0.5) this.yaw += turnTo(this.yaw, w.heading) * (1 - Math.exp(-(x ? 0.9 : 1.6) * dt));
      // somebody talks to her: she turns to them, and the camera comes round until it sees them both
      const other = this.people.talk.now?.stay && !w.busy && !fire.on && !x && !z ? this.people.talk.now.p.spot ?? this.people.talk.now.p : null;
      if (other) {
        const to = Math.atan2(other.x - w.position.x, other.z + TERRACE.z - w.position.z), off = turnTo(to, this.yaw), k = 1 - Math.exp(-3 * dt);
        w.heading += turnTo(w.heading, to) * (1 - Math.exp(-7 * dt));
        if (this.dragged < 0.5) this.yaw += turnTo(this.yaw, to + (off < 0 ? -1 : 1) * 0.95) * k;
      }
      if (this.fitting) { // trying something on: she turns to be looked at, and the camera stays where it is
        const { face, view } = this.fitting, to = face + (view === 'back' ? Math.PI - 0.35 : view === 'wings' ? Math.PI - 0.3 : 0.2); w.heading += turnTo(w.heading, to) * (1 - Math.exp(-6 * dt)); this.yaw += turnTo(this.yaw, face + Math.PI) * (1 - Math.exp(-5 * dt)); this.pitch += (0.06 - this.pitch) * (1 - Math.exp(-5 * dt)); this.distance += ((view === 'head' ? 1.35 : view === 'back' ? 2.7 : 3.1) * (this.camera.aspect > 1 ? 1 : 1.25) - this.distance) * (1 - Math.exp(-5 * dt)); this.dragged = 1;
      }
      this.beside += ((other ? 1 : 0) - this.beside) * (1 - Math.exp(-4 * dt)); this.other = other ?? this.other;
      this.rooms.update(dt); this.gates(w.position); const top = this.atTop;
      this.near = this.room ? (this.out.at.distanceTo(w.position) < 1.7 ? this.out : this.clerk?.spot.at.distanceTo(w.position) < 1.5 ? this.clerk.spot : this.play?.at.distanceTo(w.position) < 1.45 ? this.play : this.nooks?.filter((n) => n.text && n.at.distanceTo(w.position) < 1.5).sort((p, q) => p.at.distanceTo(w.position) - q.at.distanceTo(w.position))[0]) : this.spots.filter((p) => p.at.distanceTo(w.position) < REACH).sort((p, q) => p.at.distanceTo(w.position) - q.at.distanceTo(w.position))[0];
      const onRoof = !this.room && !top && !!this.yard.terrain.on; if (onRoof) this.near = w.air ? undefined : this.yard.terrain.on.offer; // nobody opens a door from its roof
      const { talk } = this.people, gate = top && !this.near && nearest(w.position.x, w.position.z), person = !this.room && !top && !onRoof && !this.near?.text && !opening && talk.near(w.position.x, w.position.z - TERRACE.z);
      const task = !opening && !w.air && !(this.room && this.near) && this.task?.offer(w.position.x, w.position.z - TERRACE.z, this.room);
      if (task) this.near = { ...(this.room ? null : this.near), ...task }; else if (person) this.near = { ...this.near, id: 'person', text: person.who.id in TALK || person === talk.suitor ? 'Talk' : 'Say hello', person };
      if (gate && !task) this.near = { id: 'trail', gate, at: this.up(gate.x, gate.z), text: `Ride ${gate.run.name}` };
      const seat = (!this.near?.text || (person && !task)) && !opening && !this.room && !top && !w.air && fire.offer(w.position); if (seat && !(this.near?.text && Math.hypot(person.x - w.position.x, person.z + TERRACE.z - w.position.z) < Math.hypot(seat.x - w.position.x, seat.z - w.position.z))) this.near = { id: 'log', place: seat, text: seat.text ?? 'Sit by the fire' };
      if (fire.on) this.near = { id: 'up', text: fire.up ? null : 'Get up' };
      ui.offer(can && !w.busy && this.near?.text);
      ui.say(this.task?.staged ? '' : this.held ? this.held : this.room ? this.room.name : this.near?.note ?? (this.fun?.() || null) ?? (top ? 'The summit: leave by any gate' : w.position.z < SEAM - 30 ? input.touch ? 'Put the board on and ride down' : 'Q: put the board on and ride down' : this.peeked || this.seenLab === false ? '' : input.touch ? 'Rest a finger on the right: look with his own eyes' : 'Hold Z or the right mouse button: look with his own eyes'));
      const mark = top && this.wish?.(), g = top ? mark ? this.up(gateOf(mark).x, gateOf(mark).z) : this.up(0, -50) : this.spots.find((p) => p.id === this.goal).at;
      this.marker.visible = !this.room && !opening && !(top && !mark) && !(this.task?.on && !top);
      this.marker.position.set(g.x, g.y + (top ? 7 : 3.1) + 0.12 * Math.sin(this.village.time * 2.5), g.z); this.marker.rotation.y = this.village.time * 1.5;
    }
    this.marker.visible &&= !riding;
    w.update(dt);
    this.follow(dt);
  }

  follow(dt, snap = false) {
    if (this.talk?.on && this.mode === 'lift') { this.talk.update(dt, this.lift.at(this.lift.along(this.chair), this.lift.dummy).position, this.turn ?? { x: 0, y: 0 }); return; }
    const p = this.walker.position, cam = this.camera, riding = this.mode === 'lift';
    _v.set(p.x, p.y + 1.35 - 0.4 * this.fireside.k, p.z); if (this.beside > 0.01 && this.other && !riding) { _v.x += (this.other.x - p.x) * 0.45 * this.beside; _v.z += (this.other.z + TERRACE.z - p.z) * 0.45 * this.beside; }
    if (this.fitting) { const s = this.camera.aspect > 1 ? (window.innerHeight < 480 ? 0.4 : 0.2) * this.distance : 0; _v.x -= Math.cos(this.yaw) * s; _v.z += Math.sin(this.yaw) * s; _v.y += this.fitting.view === 'head' ? 0.3 : -0.35; } // beside the counter's list, or above it
    this.eye.lerp(_v, snap || riding ? 1 : 1 - Math.exp(-14 * dt));
    const cp = Math.cos(this.pitch), dir = _v.set(-Math.sin(this.yaw) * cp, Math.sin(this.pitch), -Math.cos(this.yaw) * cp);
    let d = this.distance;
    if (!riding && !this.aboard) for (let k = 0.6; k < this.distance; k += 0.2) { _q.copy(this.eye).addScaledVector(dir, k); if (inside(_q.x, this.walker.walls === this.summit.walls ? _q.y : _q.y - TERRACE.y, _q.z, this.walker.walls)) { d = Math.max(0.6, k - 0.3); break; } }
    this.reach = snap || (d < this.reach && d < this.distance) ? d : this.reach + (d - this.reach) * (1 - Math.exp(-4 * dt)); // in at once, out slowly
    cam.position.copy(this.eye).addScaledVector(dir, this.reach);
    if (!riding) cam.position.y = Math.max(cam.position.y, this.groundAt(cam.position.x, cam.position.z).y + 0.45);
    cam.up.set(0, 1, 0);
    cam.lookAt(this.eye); this.tip = (this.tip ?? 0) + ((this.fitting && cam.aspect <= 1 ? 0.25 : 0) - (this.tip ?? 0)) * (1 - Math.exp(-5 * dt)); if (this.tip > 0.002) cam.rotateX(-this.tip); this.gaze += ((this.skyward && !riding && !this.room ? 1 : 0) - this.gaze) * (1 - Math.exp(-1.6 * dt)); if (this.gaze > 0.002) cam.rotateX(0.27 * this.gaze); // up, to where there is something to see
    const fov = 55 + (riding ? 0 : 9 * THREE.MathUtils.smoothstep(Math.hypot(this.walker.velocity.x, this.walker.velocity.z), 4, 9)); // the world rushes a little in a sprint
    if (Math.abs(cam.fov - fov) > 0.01) { cam.fov = snap ? fov : cam.fov + (fov - cam.fov) * (1 - Math.exp(-5 * dt)); cam.updateProjectionMatrix(); }
    if (!riding) this.his.view();
    const g = this.glide;
    if (!g) return;
    g.t += dt / 1.7;
    const k = THREE.MathUtils.smootherstep(g.t, 0, 1);
    this.lamp = 1 - k;
    if (k >= 1) { this.glide = null; return; }
    cam.position.lerpVectors(g.position, cam.position, k);
    cam.quaternion.slerpQuaternions(g.quaternion, _turn.copy(cam.quaternion), k);
    cam.fov = g.fov + (fov - g.fov) * k; cam.updateProjectionMatrix();
  }
}
