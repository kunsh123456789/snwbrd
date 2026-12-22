import * as THREE from 'three';
import { Village, SIZE, MID } from './Village.js';
import { land } from './land.js';
import { LEAP } from '../config.js';
import { Walker, turnTo, SPRINT } from './Walker.js';
import { inside } from './walls.js';
import { Lift, LIFT_LENGTH } from './Lift.js';
import { Gondola } from './Gondola.js';
import { FarHill } from './snow.js';
import { ResortUI } from './ResortUI.js';
import { RUNS, TERRACE } from './runs.js';
import { Yard, SEAM } from './Yard.js';
import { People } from './people/People.js';
import { Rooms } from './rooms/Rooms.js';
import { PLANS } from './rooms/plans.js';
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
  constructor({ gfx, scene, camera, physics, look, hill, input, say, onRun, onRide, onLab, onBoard }) {
    Object.assign(this, { gfx, scene, camera, input, look, hill, onRun, onRide, onLab, onBoard });
    this.lamp = 0;                                      // 1 while the title's light still lies on the snow
    const { slope, terrain, fx: { field } } = hill;
    this.village = new Village(scene);
    this.lift = new Lift(scene); this.gondola = new Gondola(scene);
    const { uTerrain, uBounds, uGroomed } = field.uniforms;
    this.far = new FarHill(scene, slope, terrain, { uTerrain, uBounds, uGroomed });
    this.yard = new Yard(physics, this.walls());
    this.trod = { map: this.village.paths, size: SIZE, offset: [0, TERRACE.z + MID - this.yard.slope.origin.z] };
    this.open = this.walls();
    this.beside = 0;                                    // 0..1, how far the camera has moved over for whoever is talking to her
    this.people = new People(scene, this.village, (text, face) => this.say?.(text, face)); // `say`: see main.js
    this.walker = new Walker(scene, this.open, (gltf) => this.people.dress(gltf));
    this.rooms = new Rooms();
    this.room = null;                                   // the one she is in
    this.walker.group.visible = false;
    this.shot = new TitleShot({ camera, walker: this.walker, ground: (x, z) => this.groundAt(x, z), say, snow: () => this.hill.fx });
    this.ui = new ResortUI({ onUse: () => this.use(), onRun: (r) => this.pick(r) });
    this.active = false;
    this.mode = 'foot';
    this.seenLab = false;
    this.yaw = Math.PI; this.pitch = 0.16; this.distance = 3.6; this.dragged = 0;
    this.snow = { powder: 0, ice: 0 };
    this.eye = new THREE.Vector3();
    const v = this.village, at = (x, z) => new THREE.Vector3(x, TERRACE.y + land(x, z), z + TERRACE.z);
    this.spots = [
      { id: 'lab', at: at(...v.labDoor), text: 'Go down to the lab' },
      { id: 'lift', at: at(...v.liftSpot), text: 'Take the chairlift' },
      { id: 'map', at: at(...v.mapAt), text: 'Look at the piste map' },
      { id: 'gate', at: at(...v.gate), text: null, note: 'The boundary gate is locked.' },
      { id: 'gondola', at: at(...v.gondolaSpot), text: null, note: 'The gondola isn\'t open yet. Take the chairlift, on the other side of the slope.' },
      ...v.doors.map((d) => ({ id: 'door', door: d, at: at(d.x, d.z), text: d.id && PLANS[d.id].enter, note: d.id ? undefined : 'Somebody lives here. It\'s locked.' })),
    ];
    this.marker = new THREE.Mesh(new THREE.OctahedronGeometry(0.24), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 1.6, 0.4) }));
    this.marker.scale.y = 1.5; this.marker.visible = false;
    scene.add(this.marker);
    this.lastPhase = 0; this.dressing = null;
    let from = null; gfx.renderer.domElement.addEventListener('pointerdown', (e) => { from = this.dressing ? e.clientX : null; }); // turn her round to see the back
    window.addEventListener('pointermove', (e) => { if (from === null || !this.dressing) return; this.dressing.turn += (e.clientX - from) * 0.012; from = e.clientX; }); window.addEventListener('pointerup', () => { from = null; });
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
    w.limits.z[0] = 22;                                 // on foot she can climb all the way
    w.circles = this.village.walls.circles.map(inWorld);
    for (const t of terrain.things) { const p = bumps.point(t.x, t.s); w.circles.push({ x: p.x, z: p.z, r: (t.kind === 'tree' ? 0.25 : 0.5) * t.size }); }
    fx.field.refresh(); this.far.rebuild();
  }

  /** The ground at x, z: how high it is, which way it faces, and what lies there. */
  groundAt(x, z, out = this._ground ??= { y: 0, normal: new THREE.Vector3() }) {
    if (this.room) { out.y = TERRACE.y; out.normal.set(0, 1, 0); return out; }
    const on = z > SEAM ? this.yard : this.hill, { slope, bumps, map } = on, up = slope.normal;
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
    (_v.z > SEAM ? this.yard : this.hill).fx.field.step(_v, w.heading + 0.1 * side);
  }

  /** Both feet down again after a jump, `hard` m/s: their marks, and the snow they throw up. */
  touch(hard) {
    if (!hard || this.room) return;
    const w = this.walker; this.people.talk.landed(w.position.x, w.position.z - TERRACE.z, w.last);
    const { fx } = w.position.z > SEAM ? this.yard : this.hill, sin = Math.sin(w.heading), cos = Math.cos(w.heading), two = Math.hypot(w.velocity.x, w.velocity.z) < 3;
    for (const s of two ? [-1, 1] : [1]) fx.field.step(_v.set(w.position.x + cos * 0.11 * s + sin * 0.05, w.position.y, w.position.z - sin * 0.11 * s + cos * 0.05), w.heading + 0.1 * s);
    for (let i = 0; i < 26; i++) { const a = Math.random() * 6.283, out = 0.5 + Math.random() * 1.1; fx.spray.spawn(_v.set(w.position.x + Math.sin(a) * 0.16, w.position.y + 0.04, w.position.z + Math.cos(a) * 0.16), _q.set(Math.sin(a) * out + w.velocity.x * 0.3, 0.5 + Math.random() * 1.1, Math.cos(a) * out + w.velocity.z * 0.3), 0.05 + Math.random() * 0.08, 0.35 + Math.random() * 0.3); }
    this.lastPhase = Math.floor(w.phase * 2);
  }

  /** `where`: 'gate' to begin at the entrance, 'finish' after a run, 'lab' out of the basement door, 'scene' where the film leaves her. */
  enter(where = 'gate') {
    this.goOut(); this.opening = null; document.body.classList.remove('opening');
    this.title = where === 'title';
    document.body.classList.toggle('at-title', this.title);
    this.active = true;
    this.mode = 'foot';
    this.walker.sit(false);
    this.walker.group.visible = true;
    this.walker.titling = false; this.walker.mood = null; this.walker.hideBoard(this.title);
    this.glide = null; this.lamp = +this.title;
    this.show(true);
    if (this.title) { this.input.pressed.clear(); this.shot.place(); for (const n in this.walker.w) this.walker.w[n] = +(n === 'Title'); return; }
    const L = this.village.lodgeAt.rot, [x, z, h] = where === 'finish' ? [0, -61, 0] : where === 'lab' ? [this.spots[0].at.x + Math.sin(L) * 2.4, this.spots[0].at.z - TERRACE.z + Math.cos(L) * 2.4, L] : where === 'scene' ? [0, -45, 0] : [0, 254, Math.PI];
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

  leave() { this.goOut(); this.opening = null; document.body.classList.remove('opening'); this.active = this.title = false; this.glide = null; this.lamp = 0; this.walker.titling = false; this.walker.mood = null; this.walker.hideBoard(false); document.body.classList.remove('at-title'); this.walker.group.visible = false; this.show(false); }

  /** Off the board, wherever she has stopped. `heading` is where its leading end points. */
  hopOff(position, heading, yaw) {
    const w = this.walker;
    this.active = true; this.mode = 'foot';
    w.sit(false); w.group.visible = true;
    this.show(true);
    w.place(position.x, this.groundAt(position.x, position.z).y, position.z, heading - Math.PI / 2);
    w.stow(this.boardAt(position, heading, 0), heading);
    this.yaw = yaw; this.pitch = 0.2; this.dragged = 0;
    this.eye.set(position.x, w.position.y + 1.35, position.z);
    this.reach = this.camera.position.distanceTo(this.eye); // the camera walks in from where it was
    this.input.pressed.clear();
  }
  hopOn() {
    const w = this.walker;
    if (w.busy || (w.air && Math.hypot(w.velocity.x, w.velocity.z) < 4) || this.room || this.mode !== 'foot' || this.ui.choosing || this.ui.fading) return;
    w.mount(this.boardAt(w.position, w.heading));
  }

  show(on) {
    this.ui.show(on);
    this.marker.visible = false;
  }

  /** Through a door into a building. The windows get the view she has just turned her back on. */
  goIn(door) {
    const w = this.walker;
    w.group.visible = this.marker.visible = false;
    const r = this.room = this.rooms.enter(door), at = (x, z) => new THREE.Vector3(x, TERRACE.y, z + TERRACE.z);
    this.rooms.look(this.gfx.renderer, this.scene);
    w.group.visible = true; this.rooms.scene.add(w.group); this.gfx.room = this.rooms.scene;
    this.door = door; this.away = this.distance; this.beside = 0; this.people.talk.stop();
    w.walls = { boxes: r.walls.boxes.map((b) => ({ ...b, z: b.z + TERRACE.z })), circles: r.walls.circles.map((c) => ({ ...c, z: c.z + TERRACE.z })), ceiling: r.walls.ceiling }; w.top = INDOORS;
    this.out = { id: 'out', at: at(...r.exit), text: 'Go outside' }; this.locker = r.locker && { id: 'locker', at: at(...r.locker), text: 'Open Lily\'s locker' };
    const p = at(...r.start); w.place(p.x, p.y, p.z, Math.PI);
    this.yaw = Math.PI; this.pitch = 0.24; this.distance = 3.3; this.dragged = 0; this.near = null;
    this.input.pressed.clear(); this.follow(1, true);
  }
  /** Back into the village, wherever she is going next. */
  goOut() {
    if (!this.room) return;
    this.beside = 0; this.room = null; this.rooms.leave(); this.gfx.room = null; this.scene.add(this.walker.group);
    this.walker.walls = this.open; this.walker.top = SPRINT; this.distance = this.away; this.near = null;
  }
  /** And out of the door again. */
  stepOut() {
    const d = this.door; this.goOut();
    this.walker.place(d.x, TERRACE.y + d.y, d.z + TERRACE.z, d.rot);
    this.yaw = d.rot; this.pitch = 0.14; this.dragged = 0;
    this.input.pressed.clear(); this.follow(1, true);
  }

  get goal() { return this.seenLab ? 'lift' : 'lab'; }

  use() {
    if (this.ui.fading) return;
    if (this.mode === 'lift') return this.next();
    const s = this.near;
    if (!s?.text) return this.people.talk.hurry();
    if (s.id === 'person') return this.people.talk.start(s.person);
    if (s.id === 'door') this.ui.fade(() => this.goIn(s.door));
    else if (s.id === 'locker') this.dressUp(s);
    else if (s.id === 'out') this.ui.fade(() => this.stepOut());
    else if (s.id === 'lab') this.ui.fade(() => { this.seenLab = true; this.onLab(); });
    else { this.look.free(); this.ui.choose(true); }
  }

  /** She stands in front of her locker, and the camera looks at whatever is being changed. */
  dressUp(s) {
    const w = this.walker; this.look.free(); w.velocity.set(0, 0, 0); w.place(s.at.x, s.at.y, s.at.z, w.heading);
    this.dressing = { view: 'all', turn: 0, at: null };
    this.onLocker({ onView: (view) => { this.dressing.view = view; this.dressing.turn = 0; }, onClose: () => { this.dressing = null; this.yaw = Math.PI; this.pitch = 0.2; this.dragged = 0; this.input.pressed.clear(); } });
  }
  /** Where the camera goes for that: the panel is on the left of the picture, or along the bottom of a tall one. */
  mirror(dt) {
    const d = this.dressing, w = this.walker, cam = this.camera, tall = cam.aspect < 1, [y, far, turn] = { all: [1.13, 3.5, 0.25], legs: [0.6, 2.1, 0.45], head: [1.6, 1.45, 0.3], board: [1.12, 2.5, Math.PI - 0.35] }[d.view], k = 1 - Math.exp(-5 * dt), t = Math.tan(THREE.MathUtils.degToRad(20));
    w.heading += turnTo(w.heading, turn + d.turn) * k; w.mood = 'smug';
    const reach = far * (tall ? 1.6 : 1), x = w.position.x - (tall ? 0 : Math.min(0.4, 424 / innerWidth) * t * cam.aspect * reach), to = _v.set(x, w.position.y + y + (tall ? 0.25 : 0), w.position.z + reach);
    d.at ??= cam.position.clone(); d.at.lerp(to, k); cam.position.copy(d.at); cam.up.set(0, 1, 0);
    _q.copy(d.at).setZ(w.position.z); if (tall) _q.y = w.position.y + y - 0.38 * t * reach; _q.x += (to.x - d.at.x) * 0.5; cam.lookAt(_q);
    if (Math.abs(cam.fov - 40) > 0.01) { cam.fov += (40 - cam.fov) * k; cam.updateProjectionMatrix(); }
  }

  pick(run) {
    this.ui.choose(false);
    if (!run || this.ui.fading) return;
    this.run = run;
    this.ui.fade(() => {
      this.onRun(run);
      this.mode = 'lift'; this.stage = -1;
      this.walker.sit(true);
      this.nextStage();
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
    this.ui.fade(() => { if (this.stage + 1 < STAGES.length) this.nextStage(); else { this.leave(); this.onRide(this.run); } });
  }
  seat() {
    const c = this.lift.at(this.lift.along(this.chair), this.lift.dummy), w = this.walker;
    w.heading = c.rotation.y;
    w.position.copy(c.position); w.position.y -= SEAT + w.seatHeight;
    w.position.x += Math.sin(w.heading) * w.seatForward; w.position.z += Math.cos(w.heading) * w.seatForward;
  }

  update(dt) {
    dt = Math.min(dt, 0.1);
    this.village.update(dt, this.active, this.active ? { x: this.walker.position.x, z: this.walker.position.z - TERRACE.z } : this.riderAt?.()); this.gondola.update(dt);
    const w = this.walker, riding = this.mode === 'lift';
    if (!this.active) { this.lift.update(dt); return; }
    if (this.title) {
      this.lift.update(dt);
      this.shot.update(dt); w.update(dt); this.shot.react(dt);
      return;
    }
    if (this.dressing) { this.look.take(); this.input.pressed.clear(); this.lift.update(dt); this.rooms.update(dt); w.velocity.set(0, 0, 0); w.update(dt); this.mirror(dt); this.eye.set(w.position.x, w.position.y + 1.35, w.position.z); return; }
    const { input, ui, opening } = this, turn = this.look.take();
    if (opening) { // nobody steers her now
      opening.t += dt; input.pressed.clear(); turn.x = turn.y = 0;
      if (opening.t > 2.3 && !w.busy) w.mount(this.boardAt(w.position, w.heading));
      if (w.shot?.name === 'Leap' && w.shot.t * 24 > 5) ui.fade(opening.out, true);
    }
    if (turn.x || turn.y) { this.yaw -= turn.x * 0.0055; this.pitch = clamp(this.pitch + turn.y * 0.004, -0.3, 1.1); this.dragged = 2.5; }

    if (ui.choosing) {
      RUNS.forEach((r, i) => { if (input.consume(`Digit${i + 1}`)) this.pick(r); });
      if (input.consume('Escape')) ui.choose(false);
    }
    if (input.consume('KeyQ') && !document.body.classList.contains('at-results')) this.hopOn();
    if (w.busy) input.consume('KeyE');
    if (input.consume('KeyE') || (riding && input.consume('Space'))) { if (ui.choosing) ui.choose(false); else this.use(); }

    if (riding) {
      const [a, b, secs] = STAGES[this.stage];
      this.t += dt;
      this.lift.update((dt * (b - a)) / secs / 5);
      this.seat();
      w.velocity.set(0, 0, -(b - a) / secs);
      w.mood = this.stage ? 'happy' : 'content';
      if (this.t > secs - 0.35) this.next();
      ui.offer('Skip the ride'); ui.say(`${this.run.sign} ${this.run.name}`);
    } else {
      this.lift.update(dt);
      const can = !ui.choosing && !ui.fading && !document.body.classList.contains('at-results');
      let x = 0, z = 0;
      if (can) {
        x = input.has('KeyD', 'ArrowRight') - input.has('KeyA', 'ArrowLeft'); z = input.has('KeyW', 'ArrowUp') - input.has('KeyS', 'ArrowDown');
        const pad = navigator.getGamepads?.().find((g) => g && g.connected);
        if (pad && Math.hypot(pad.axes[0], pad.axes[1]) > 0.2) { x = pad.axes[0]; z = -pad.axes[1]; }
      }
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
      const n = Math.max(1, Math.hypot(x, z)), s = Math.sin(this.yaw), c = Math.cos(this.yaw); // yaw is the way the camera looks
      const pad0 = !!navigator.getGamepads?.().find((g) => g && g.connected)?.buttons[0]?.pressed;
      if ((input.consume('Space') || (pad0 && !this.padJump)) && can && !w.busy) w.jump();
      this.padJump = pad0;
      if (!w.busy) w.move(dt, { x: (s * z - c * x) / n, z: (c * z + s * x) / n }, opening ? opening.t > 1.25 : input.has('ShiftLeft', 'ShiftRight'));
      if (!this.room && w.position.z > SEAM) { const p = _q.set(w.position.x, 0, w.position.z - TERRACE.z); const hit = this.people.stroll.bump(p); if (hit && !w.air) this.people.talk.bumped(hit, Math.hypot(w.velocity.x, w.velocity.z)); w.position.x = p.x; w.position.z = p.z + TERRACE.z; }
      if (!(w.busy && (w.shot.name === 'Leap' || (w.shot.name === 'Mount' && w.shot.t > 0.45)))) this.touch(w.stand(dt, this.groundAt(w.position.x, w.position.z).y));
      if (w.shot?.name !== 'Leap' && !this.room && !w.air) this.print();
      if (!this.room && !w.busy && w.position.z > SEAM) { const keep = this.village.props.through({ x: w.position.x, y: w.position.y - TERRACE.y, z: w.position.z - TERRACE.z }, w.velocity, dt, false); if (keep < 1) w.velocity.multiplyScalar(keep); }
      // the camera drifts round behind her, unless you have just turned it yourself
      this.dragged -= dt;
      if (this.dragged < 0 && z >= 0 && Math.hypot(w.velocity.x, w.velocity.z) > 0.5) this.yaw += turnTo(this.yaw, w.heading) * (1 - Math.exp(-(x ? 0.9 : 1.6) * dt));
      // somebody talks to her: she turns to them, and the camera comes round until it sees them both
      const other = this.people.talk.now?.stay && !w.busy && !x && !z ? this.people.talk.now.p : null;
      if (other) {
        const to = Math.atan2(other.x - w.position.x, other.z + TERRACE.z - w.position.z), off = turnTo(to, this.yaw), k = 1 - Math.exp(-3 * dt);
        w.heading += turnTo(w.heading, to) * (1 - Math.exp(-7 * dt));
        if (this.dragged < 0.5) this.yaw += turnTo(this.yaw, to + (off < 0 ? -1 : 1) * 0.95) * k;
      }
      this.beside += ((other ? 1 : 0) - this.beside) * (1 - Math.exp(-4 * dt)); this.other = other ?? this.other;
      this.rooms.update(dt);
      this.near = this.room ? [this.out, this.locker].find((s) => s?.at.distanceTo(w.position) < 1.7) : this.spots.filter((p) => p.at.distanceTo(w.position) < REACH).sort((p, q) => p.at.distanceTo(w.position) - q.at.distanceTo(w.position))[0];
      const { talk } = this.people, person = !this.room && !this.near?.text && !opening && talk.near(w.position.x, w.position.z - TERRACE.z);
      if (person) this.near = { ...this.near, id: 'person', text: 'Talk', person };
      ui.offer(can && !w.busy && this.near?.text);
      ui.say(this.room ? this.room.name : this.near?.note ?? (w.position.z < SEAM - 30 ? 'Q: put the board on and ride down' : this.goal === 'lab' ? 'Go to the lab: the basement door beside the lodge' : 'Take the chairlift, up at the foot of the slope'));
      const g = this.spots.find((p) => p.id === this.goal).at;
      this.marker.visible = !this.room && !opening;
      this.marker.position.set(g.x, g.y + 3.1 + 0.12 * Math.sin(this.village.time * 2.5), g.z); this.marker.rotation.y = this.village.time * 1.5;
    }
    this.marker.visible &&= !riding;
    w.update(dt);
    this.follow(dt);
  }

  follow(dt, snap = false) {
    const p = this.walker.position, cam = this.camera, riding = this.mode === 'lift';
    _v.set(p.x, p.y + 1.35, p.z); if (this.beside > 0.01 && this.other && !riding) { _v.x += (this.other.x - p.x) * 0.45 * this.beside; _v.z += (this.other.z + TERRACE.z - p.z) * 0.45 * this.beside; }
    this.eye.lerp(_v, snap || riding ? 1 : 1 - Math.exp(-14 * dt));
    const cp = Math.cos(this.pitch), dir = _v.set(-Math.sin(this.yaw) * cp, Math.sin(this.pitch), -Math.cos(this.yaw) * cp);
    let d = this.distance;
    if (!riding) for (let k = 0.6; k < this.distance; k += 0.2) { _q.copy(this.eye).addScaledVector(dir, k); if (inside(_q.x, _q.y - TERRACE.y, _q.z, this.walker.walls)) { d = Math.max(0.6, k - 0.3); break; } }
    this.reach = snap || (d < this.reach && d < this.distance) ? d : this.reach + (d - this.reach) * (1 - Math.exp(-4 * dt)); // in at once, out slowly
    cam.position.copy(this.eye).addScaledVector(dir, this.reach);
    if (!riding) cam.position.y = Math.max(cam.position.y, this.groundAt(cam.position.x, cam.position.z).y + 0.45);
    cam.up.set(0, 1, 0);
    cam.lookAt(this.eye);
    const fov = 55 + (riding ? 0 : 9 * THREE.MathUtils.smoothstep(Math.hypot(this.walker.velocity.x, this.walker.velocity.z), 4, 9)); // the world rushes a little in a sprint
    if (Math.abs(cam.fov - fov) > 0.01) { cam.fov = snap ? fov : cam.fov + (fov - cam.fov) * (1 - Math.exp(-5 * dt)); cam.updateProjectionMatrix(); }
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
