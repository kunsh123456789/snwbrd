import * as THREE from 'three';
import './lab.css';
import { LabRoom, BENCH_TOP } from './LabRoom.js';
import { LabBoard } from './LabBoard.js';
import { LabGuide } from './LabGuide.js';
import { LabUI } from './LabUI.js';
import { LabSound } from './LabSound.js';
import { PARTS, CHOICES, buildPart } from './parts.js';
import { Slap } from './Slap.js';
import * as SAY from './lines.js';

const STAND = new THREE.Vector3(-0.2, BENCH_TOP + 0.32, -0.1);
const SNAP_PX = 78;           // how close to a ring, on screen, a held part jumps to it
const GRAB_PX = 34;           // how far off a part a press may land and still pick it up
const LEVEL = { along: 0.035, across: 0.012 }; // m the balance point may sit off centre and still count as level

const _v = new THREE.Vector3(), _w = new THREE.Vector3(), _q = new THREE.Quaternion(), _m = new THREE.Matrix4(), _s = new THREE.Vector3();
const ease = (t) => 1 - (1 - t) ** 3;

/** The workshop: pick parts off the bench, snap them to the board, and hear what Lily makes of it. */
export class Lab {
  constructor(renderer, { fx = null, onRide, onChange = () => {}, onSound = () => {}, saved = null, sound = true, call = (text) => text }) {
    this.call = call;                    // puts the player's name into what she says
    this.onChange = onChange;
    this.renderer = renderer;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(40, 1, 0.1, 30);
    this.room = new LabRoom(this.scene);
    this.board = new LabBoard();
    this.board.group.position.copy(STAND);
    this.scene.add(this.board.group);
    this.yaw = this.yawTo = -Math.PI / 2 + 0.16; // nose to the left, a little toward us
    this.tilt = this.tiltTo = 0.12;
    this.guide = new LabGuide((deck) => { this.board.setDeck(deck); this.ready = true; this.greet(); });
    this.guide.group.position.set(1.4, 0, -0.02);
    this.guide.group.rotation.y = -0.2;
    this.scene.add(this.guide.group);
    this.sound = new LabSound(); this.sound.fx = fx;
    this.slap = new Slap(this);
    this.ui = new LabUI({
      choices: CHOICES,
      choice: this.board.choice,
      onChoose: (key, i) => { this.board.choose(key, i); this.sound.clunk(0.6); this.ui.setStats(this.board.stats); this.onChange(this.saved); this.tell(CHOICES[key].options[i].say, i % 2 ? 'happy' : 'smug', 'Talk'); },
      onStrip: () => this.strip(),
      onRide,
      onSound: () => { this.setSound(!this.sound.on); onSound(this.sound.on); return this.sound.on; },
      onBubble: () => this.next(),
    });
    this.makeParts();
    this.makeRings();
    this.queue = [];
    this.line = null;
    this.turnOf = {};                    // which of a list of lines comes next
    this.quiet = 0;
    this.restore(saved);
    this.setSound(sound);
    this.pointer = new THREE.Vector2(-1e4, -1e4);
    this.ray = new THREE.Raycaster();
    this.active = false;
    const el = renderer.domElement;
    el.addEventListener('pointerdown', (e) => this.active && this.down(e));
    window.addEventListener('pointermove', (e) => this.active && this.move(e));
    window.addEventListener('pointerup', (e) => this.active && this.up(e));
    window.addEventListener('pointercancel', (e) => this.active && this.up(e));
    window.addEventListener('keydown', (e) => { if (this.active && (e.code === 'Space' || e.code === 'Enter') && !(e.target instanceof HTMLButtonElement)) { e.preventDefault(); this.next(); } });
  }

  // ---------------------------------------------------------------- set-up
  makeParts() {
    this.parts = [];
    const ids = Object.keys(PARTS).flatMap((id) => Array(PARTS[id].count).fill(id));
    const width = { weight: 0.18, tank: 0.22, fin: 0.17, outrigger: 0.29, spoiler: 0.39, claw: 0.17 };
    let x = -0.42 - ids.reduce((a, id) => a + width[id], 0) / 2;
    for (const id of ids) {
      const def = PARTS[id], built = buildPart(id), part = { id, def, ...built, socket: null, top: null, t: 1 };
      const quat = new THREE.Quaternion().setFromEuler(new THREE.Euler(...(def.lie ?? [0, 0, 0])));
      built.model.quaternion.copy(quat);
      built.model.quaternion.copy(quat);
      const box = new THREE.Box3().setFromObject(built.model), c = box.getCenter(new THREE.Vector3());
      part.home = { pos: new THREE.Vector3(x + width[id] / 2 - c.x, BENCH_TOP + 0.01 - box.min.y, 0.31 - c.z), quat };
      x += width[id];
      built.model.position.copy(part.home.pos);
      part.from = { pos: new THREE.Vector3(), quat: new THREE.Quaternion() };
      part.centre = new THREE.Vector3(0, def.size[1] / 2, 0);
      if (def.stack) {
        const at = new THREE.Object3D();
        at.position.y = def.stack;
        built.model.add(at);
        part.top = { id: 'stack', type: 'top', at, part: null, owner: part };
      }
      this.scene.add(built.model);
      this.parts.push(part);
    }
  }

  makeRings() {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const x = c.getContext('2d');
    x.lineWidth = 9; x.strokeStyle = '#fff'; x.shadowColor = '#fff'; x.shadowBlur = 16; x.beginPath(); x.arc(64, 64, 38, 0, 7); x.stroke(); x.stroke();
    const map = new THREE.CanvasTexture(c);
    const sprite = (color) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, color, transparent: true, depthTest: false, depthWrite: false, toneMapped: false })); s.visible = false; s.renderOrder = 10; this.scene.add(s); return s; };
    this.rings = Array.from({ length: 16 }, () => sprite(0x7df0e6));
    // the balance point: a dot on the board, always visible through it
    const d = document.createElement('canvas'); d.width = d.height = 64;
    const y = d.getContext('2d'); y.fillStyle = '#fff'; y.beginPath(); y.arc(32, 32, 26, 0, 7); y.fill(); y.fillStyle = '#ff7a3c'; y.beginPath(); y.arc(32, 32, 19, 0, 7); y.fill();
    this.dot = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(d), transparent: true, depthTest: false, toneMapped: false }));
    this.dot.scale.setScalar(0.034); this.dot.renderOrder = 11;
    this.com = this.board.stats.com.clone();
    this.board.tip.add(this.dot);
    this.sparks = Array.from({ length: 14 }, () => { const s = new THREE.Mesh(new THREE.OctahedronGeometry(0.008), new THREE.MeshBasicMaterial({ color: 0xffd27a, toneMapped: false })); s.visible = false; s.userData = { v: new THREE.Vector3(), t: 0 }; this.scene.add(s); return s; });
  }

  enter() {
    this.active = true;
    document.body.classList.add('in-lab');
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.resize();
  }

  leave() {
    this.active = false;
    this.slap.stop();
    this.drop();
    this.guide.talking = false;
    document.body.classList.remove('in-lab');
    this.renderer.toneMapping = THREE.NoToneMapping;
    this.renderer.domElement.style.cursor = '';
  }

  resize() {
    const w = window.innerWidth, h = window.innerHeight, cam = this.camera, narrow = w / h < 0.85;
    cam.aspect = w / h;
    // frame the bench and Lily whatever the window's shape: 3.8 m across, at least 2 m tall
    const half = Math.max(2.02 / 2, 3.8 / 2 / cam.aspect), fov = Math.min(2 * Math.atan(half / 3.15), 1);
    cam.fov = THREE.MathUtils.radToDeg(fov);
    cam.position.set(0.1, 1.72, half / Math.tan(fov / 2) - 0.1); // tall windows: step back instead of going fish-eyed
    cam.lookAt(0.1, narrow ? 0.72 : 1.1, 0);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    this.view = { position: cam.position.clone(), quaternion: cam.quaternion.clone(), fov: cam.fov };
    this.size = { w, h };
    this.ui.setNarrow(narrow, w < 1150 || h < 660);
  }

  setSound(on) { this.sound.on = on; this.ui.setSound(on); }

  /** The board as plain numbers and names: which choices, and which part (by its place on the bench) sits on what. */
  get saved() {
    const at = (p) => this.parts.indexOf(p);
    return { choice: { ...this.board.choice }, parts: this.board.mounted.map((p) => [at(p), p.socket.owner ? at(p.socket.owner) : p.socket.id]) };
  }
  /** Put the board back as it was saved, or bare if nothing was. */
  restore(saved) {
    for (const s of this.board.sockets) this.sendHome(s.part);
    for (const [key, c] of Object.entries(CHOICES)) { const i = saved?.choice?.[key]; this.board.choice[key] = c.options[i] ? i : c.start; this.ui.marks[key](this.board.choice[key]); }
    this.board.shape();
    for (const [i, on] of saved?.parts ?? []) {
      const part = this.parts[i], socket = typeof on === 'number' ? this.parts[on]?.top : this.board.sockets.find((s) => s.id === on);
      if (!part || part.socket || !socket || !this.board.open(part).includes(socket)) continue;
      socket.part = part; part.socket = socket; part.landed = true; part.t = 1;
    }
    this.snapped = this.board.mounted.length > 0;
    this.verdict = null;
    this.board.weigh(); this.ui.setStats(this.board.stats);
  }
  /** From the very beginning, as if she had never met you. */
  startOver() { this.restore(null); this.turnOf = {}; if (this.ready) this.greet(); }

  // ---------------------------------------------------------------- talking
  greet() { if (!this.snapped) this.say(SAY.HELLO); } // someone with a board half built has heard it

  /** Queue lines, replacing whatever was waiting. */
  say(lines) { this.queue = [...lines]; this.line = null; this.next(true); }
  tell(...line) { this.say([line]); }
  /** The next line of a list that gets used over and over. */
  turn(key, list) { const i = this.turnOf[key] ?? 0; this.turnOf[key] = (i + 1) % list.length; return list[i]; }

  next(fresh = false) {
    this.quiet = 0;
    if (!fresh && this.line && this.line.shown < this.line.text.length) { this.line.shown = this.line.text.length; return; } // first press finishes the sentence
    const l = this.queue.shift();
    if (!l) { if (!fresh) this.hush(); return; }
    const [text, mood = 'content', body = 'Talk'] = l;
    this.now = l;
    this.line = { text: this.call(text.replace(/\*/g, '')), shown: 0, wait: 0 };
    this.guide.mood = mood;
    this.guide.play(body);
    this.ui.setMore(this.queue.length > 0);
  }

  hush() { this.line = null; this.ui.bubble(null); this.guide.mood = 'content'; this.guide.talking = false; if (this.guide.name !== 'Flip' && !this.slap.on) this.guide.play('Idle'); }

  speak(dt) {
    const l = this.line, g = this.guide;
    if (!l) {
      g.talking = false;
      this.quiet += dt;
      if (this.quiet > 22 && !this.held) this.say([this.turn('quiet', SAY.QUIET)]);
      return;
    }
    const before = Math.floor(l.shown);
    l.shown = Math.min(l.text.length, l.shown + dt * 42);
    g.talking = l.shown < l.text.length;
    if (g.talking && Math.floor(l.shown / 3) !== Math.floor(before / 3)) this.sound.voice();
    if (!g.talking) {
      l.wait += dt;
      if (l.wait > 2.2 + l.text.length * 0.035) { if (this.queue.length) this.next(); else this.hush(); }
    }
    if (this.line) this.ui.bubble(this.line.text, Math.floor(this.line.shown));
  }

  /** Is Lily herself under this screen point? */
  onLily(x, y) {
    this.ray.setFromCamera(_v.set((x / this.size.w) * 2 - 1, 1 - (y / this.size.h) * 2, 0), this.camera);
    const skin = []; this.guide.group.traverse((o) => { if (o.isSkinnedMesh) { o.computeBoundingSphere(); skin.push(o); } });
    return this.ray.intersectObjects(skin, false).length > 0;
  }

  /** Clicked on: she wants to know what you want. If she was in the middle of explaining something, she goes back to it. */
  poke() {
    if (this.slap.on) return;
    const p = (this.poked ??= { n: 0, at: -99 });
    if (this.time - p.at > 7) p.n = 0;
    p.at = this.time;
    const n = ++p.n, line = SAY.POKED_COUNT[n] ?? (n > 9 ? this.turn('short', SAY.POKED_SHORT) : n > 3 ? SAY.POKED_LOTS[n - 4] : this.turn('poked', SAY.POKED));
    const back = this.queue.length ? [...(this.now && !this.now.poke ? [this.now] : []), ...this.queue] : [];
    if (n >= SAY.ENOUGH) { p.n = 0; this.slap.start(back); this.say([line]); return; }
    this.say([Object.assign([...line], { poke: true }), ...back]);
    this.glare = 2.5;
    if (this.staring) this.staring.rest = Math.max(this.staring.rest, 3);
  }

  /** The pointer resting on her face: she notices, looks back, and has something to say about it. */
  stare(dt) {
    const g = this.guide, st = (this.staring ??= { t: 0, rest: 0, said: 0 });
    if (!g.head) return;
    if (this.glare > 0) { this.glare -= dt; if (!this.held) g.watch = this.glare > 0 ? this.camera.position : null; }
    const c = this.screen(g.headPoint(_w)), r = this.size.h / this.camera.getFilmHeight() * this.camera.getFocalLength() / this.camera.position.distanceTo(_w) * 0.19; // px
    const on = !this.held && !this.spin && Math.hypot(this.pointer.x - c.x, this.pointer.y - c.y - r * 0.35) < r * (st.t ? 1.25 : 1);
    if (!this.line) st.rest -= dt;
    if (on) {
      st.t += dt; this.quiet = 0;
      if (st.t > 0.4) g.watch = this.camera.position;
      if (st.t > 1 && !this.line && st.rest <= 0 && st.said < SAY.STARED.length) { this.say([this.turn('stared', SAY.STARED)]); st.rest = 3 + Math.random() * 3; st.said++; }
    } else if (st.t) {
      if (!this.held) { g.watch = null; if (st.said > 1 && !this.queue.length) { this.say([this.turn('away', SAY.LOOKED_AWAY)]); st.rest = 4; } }
      st.t = st.said = 0;
    }
  }

  // ---------------------------------------------------------------- handling parts
  screen(world, out = _s) { out.copy(world).project(this.camera); return out.set((out.x * 0.5 + 0.5) * this.size.w, (-out.y * 0.5 + 0.5) * this.size.h, out.z); }

  centreOf(part, out) { return part.model.localToWorld(out.copy(part.centre)); }

  /** The part under a screen point, forgiving small misses. */
  pick(x, y) {
    this.ray.setFromCamera(_v.set((x / this.size.w) * 2 - 1, 1 - (y / this.size.h) * 2, 0), this.camera);
    const hit = this.ray.intersectObjects(this.parts.map((p) => p.model), true)[0];
    if (hit) for (const p of this.parts) { let o = hit.object; while (o) { if (o === p.model) return p; o = o.parent; } }
    let best = null, near = GRAB_PX;
    for (const p of this.parts) { const s = this.screen(this.centreOf(p, _w)), d = Math.hypot(s.x - x, s.y - y); if (d < near) { near = d; best = p; } }
    return best;
  }

  down(e) {
    if (e.button || this.slap.on) return;
    this.sound.wake();
    this.pointer.set(e.clientX, e.clientY);
    const part = this.pick(e.clientX, e.clientY);
    if (!part) { this.spin = { x: e.clientX, y: e.clientY }; this.press = this.onLily(e.clientX, e.clientY) ? [e.clientX, e.clientY] : null; return; }
    this.quiet = 0;
    this.held = part;
    part.was = part.socket;
    this.detach(part);
    this.heldPos = part.model.position.clone();
    this.sound.lift();
    this.ui.tag(part.def);
  }

  move(e) {
    this.pointer.set(e.clientX, e.clientY);
    if (!this.spin) return;
    this.yawTo += (e.clientX - this.spin.x) * 0.008;
    this.tiltTo = THREE.MathUtils.clamp(this.tiltTo + (e.clientY - this.spin.y) * 0.006, -0.75, 0.75);
    this.spin = { x: e.clientX, y: e.clientY };
    this.quiet = 0;
  }

  up(e) {
    if (this.press && e.type === 'pointerup' && Math.hypot(e.clientX - this.press[0], e.clientY - this.press[1]) < 8) this.poke(); // a click, not a drag
    this.press = this.spin = null;
    this.drop();
  }

  detach(part) {
    if (!part.socket) return;
    part.socket.part = null;
    part.socket = null;
    this.changed();
  }

  drop() {
    const part = this.held;
    if (!part) return;
    this.held = null;
    this.guide.watch = null;
    this.ui.tag(null);
    this.glide(part);
    if (this.near) this.attach(part, this.near);
    else {
      const moved = this.heldPos.distanceTo(part.model.position) > 0.12 && part.model.position.distanceTo(part.home.pos) > 0.3;
      if (moved && !part.was) this.say([SAY.MISSED[part.def.fits[0]]]);
      this.sendHome(part.top?.part);
      this.sound.lift();
    }
    this.near = null;
  }

  /** Start a short glide from wherever the part is to wherever it now belongs. */
  glide(part) { part.from.pos.copy(part.model.position); part.from.quat.copy(part.model.quaternion); part.t = 0; }

  sendHome(part) { if (!part) return; this.sendHome(part.top?.part); this.glide(part); part.socket.part = null; part.socket = null; }

  attach(part, socket) {
    socket.part = part;
    part.socket = socket;
    part.landed = false;
    const before = this.verdict;
    this.changed();
    const list = SAY.ON_SNAP[part.id];
    const line = Array.isArray(list) ? list : list[socket.id];
    const twin = part.id === 'outrigger' && this.parts.filter((p) => p.id === 'outrigger' && p.socket).length === 2;
    const lines = [];
    if (!this.snapped) { this.snapped = true; lines.push(...SAY.FIRST_SNAP); }
    else if (twin) lines.push(SAY.PAIR);
    else if (socket.owner) lines.push(SAY.STACKED);
    else if (this.verdict === 'level' && before && before !== 'level') lines.push(this.turn('level', SAY.BALANCE.level));
    else {
      if (line) lines.push(line);
      if (this.verdict !== 'level' && this.verdict !== before) lines.push(this.turn(this.verdict, SAY.BALANCE[this.verdict]));
    }
    this.say(lines);
  }

  strip() {
    if (!this.board.mounted.length) return;
    for (const s of this.board.sockets) this.sendHome(s.part);
    this.changed();
    this.sound.clunk(0.8);
    this.say([SAY.STRIPPED]);
  }

  /** Something on the board changed: weigh it again. */
  changed() {
    const s = this.board.weigh();
    this.verdict = Math.abs(s.toRight) > LEVEL.across ? 'side' : s.toNose > LEVEL.along ? 'nose' : s.toNose < -LEVEL.along ? 'tail' : 'level';
    this.ui.setStats(s);
    this.onChange(this.saved);
  }

  /** Where a socketed part sits in the room. */
  socketPose(socket, pos, quat) { socket.at.updateWorldMatrix(true, false); socket.at.matrixWorld.decompose(pos, quat, _s); }

  carry(dt) {
    const part = this.held;
    let near = null, best = SNAP_PX;
    const open = this.board.open(part);
    for (const s of open) {
      s.at.getWorldPosition(_v);
      const p = this.screen(_v), d = Math.hypot(p.x - this.pointer.x, p.y - this.pointer.y) * (s === this.near ? 0.75 : 1);
      if (d < best) { best = d; near = s; }
    }
    if (near && near !== this.near) this.sound.tick();
    this.near = near;
    // follow the pointer on a sheet standing just in front of the board
    this.ray.setFromCamera(_v.set((this.pointer.x / this.size.w) * 2 - 1, 1 - (this.pointer.y / this.size.h) * 2, 0), this.camera);
    const r = this.ray.ray, t = (0.16 - r.origin.z) / r.direction.z;
    _w.copy(r.origin).addScaledVector(r.direction, t);
    _w.y = Math.max(_w.y, BENCH_TOP + 0.03);
    let quat;
    if (near) {
      this.socketPose(near, _w, _q);
      quat = _q;
      _w.addScaledVector(_v.set(0, 1, 0).applyQuaternion(_q), 0.035); // hovering just off the plate
    } else {
      quat = part.def.fits[0] === 'top' ? _q.identity() : _q.copy(part.home.quat);
      _w.sub(_v.copy(part.centre).applyQuaternion(quat));
    }
    const k = 1 - Math.exp(-(near ? 22 : 26) * dt);
    part.model.position.lerp(_w, k);
    part.model.quaternion.slerp(quat, k);
    this.guide.watch = this.centreOf(part, this.watchPoint ??= new THREE.Vector3());
    return open;
  }

  place(part, dt) {
    if (part.t >= 1 && !part.socket) return;
    part.t = Math.min(1, part.t + dt / (part.socket ? 0.13 : 0.32));
    const k = ease(part.t);
    if (part.socket) this.socketPose(part.socket, _v, _q); else { _v.copy(part.home.pos); _q.copy(part.home.quat); }
    part.model.position.lerpVectors(part.from.pos, _v, k);
    if (!part.socket) part.model.position.y += 0.12 * Math.sin(Math.PI * part.t);
    part.model.quaternion.slerpQuaternions(part.from.quat, _q, k);
    if (part.t >= 1 && part.socket && !part.landed) this.land(part);
    if (part.t >= 1 && !part.socket) part.model.position.copy(part.home.pos);
  }

  land(part) {
    part.landed = true;
    part.pop = 1;
    this.sound.snap(part.def.mass);
    const z = this.board.tip.worldToLocal(_w.copy(part.model.position)).z;
    this.board.kick(0.35 + part.def.mass * 0.14, z);
    for (const s of this.sparks) {
      s.visible = true; s.position.copy(part.model.position); s.userData.t = 0.25 + Math.random() * 0.25;
      s.userData.v.randomDirection().multiplyScalar(0.5 + Math.random() * 0.7); s.userData.v.y = Math.abs(s.userData.v.y);
    }
  }

  // ---------------------------------------------------------------- every frame
  update(dt) {
    this.time = (this.time ?? 0) + dt;
    this.room.update(dt);
    this.yaw += (this.yawTo - this.yaw) * (1 - Math.exp(-10 * dt));
    this.tilt += (this.tiltTo - this.tilt) * (1 - Math.exp(-10 * dt));
    this.board.group.quaternion.setFromAxisAngle(_v.set(1, 0, 0), this.tilt).multiply(_q.setFromAxisAngle(_v.set(0, 1, 0), this.yaw));
    this.board.update(dt);

    const open = this.held ? this.carry(dt) : [];
    const chain = (p) => { this.place(p, dt); p.model.updateWorldMatrix(true, true); if (p.top?.part) chain(p.top.part); };
    if (this.held) { this.held.model.updateWorldMatrix(true, true); if (this.held.top?.part) chain(this.held.top.part); }
    for (const s of this.board.sockets) if (s.part) chain(s.part); // parents before what is stacked on them
    for (const p of this.parts) if (!p.socket && p !== this.held) this.place(p, dt);

    const over = !this.held && !this.spin ? this.pick(this.pointer.x, this.pointer.y) : null;
    this.renderer.domElement.style.cursor = this.held || this.spin ? 'grabbing' : over ? 'grab' : '';
    if (!this.held) this.ui.tag(over?.def ?? null);
    const tagged = this.held ?? over;
    if (tagged) this.ui.moveTag(this.screen(this.centreOf(tagged, _w)), this.size);
    for (const p of this.parts) {
      p.pop = Math.max(0, (p.pop ?? 0) - dt * 5);
      p.big = (p.big ?? 0) + (((p === over ? 1 : 0)) - (p.big ?? 0)) * (1 - Math.exp(-14 * dt));
      p.model.scale.setScalar(1 + 0.07 * p.big + 0.14 * Math.sin(Math.PI * p.pop));
      if (p.slosh) this.water(p, dt);
    }

    this.rings.forEach((r, i) => {
      const s = open[i];
      r.visible = !!s;
      if (!s) return;
      s.at.getWorldPosition(r.position);
      const on = s === this.near;
      r.scale.setScalar(on ? 0.17 : 0.115 + 0.014 * Math.sin(this.time * 5 + i));
      r.material.color.set(on ? 0xffb45e : 0x7df0e6);
    });
    this.com.lerp(this.board.stats.com, 1 - Math.exp(-7 * dt));
    this.dot.position.copy(this.com);
    for (const s of this.sparks) {
      if (!s.visible) continue;
      const u = s.userData; u.t -= dt; u.v.y -= 3 * dt; s.position.addScaledVector(u.v, dt); s.scale.setScalar(Math.max(0.01, u.t * 3)); if (u.t < 0) s.visible = false;
    }

    if (this.slap.on) this.slap.update(dt); else this.stare(dt);
    this.guide.update(dt);
    this.speak(dt);
    this.ui.moveBubble(this.screen(this.guide.headPoint(_w)), this.size);
  }

  /** The surface tries to stay level, overshoots, and settles. */
  water(p, dt) {
    const w = (p.wave ??= { x: 0, v: 0, last: 0 });
    _m.copy(p.model.matrixWorld); _v.setFromMatrixColumn(_m, 0);
    const level = -Math.asin(THREE.MathUtils.clamp(_v.y / _v.length(), -1, 1));
    const vel = p.model.position.x + p.model.position.y - w.last; w.last += vel;
    w.v += ((level - w.x) * 90 - w.v * 2.2 + THREE.MathUtils.clamp(vel * 140, -9, 9)) * Math.min(dt, 0.03);
    w.x += w.v * Math.min(dt, 0.03);
    p.slosh.rotation.z = THREE.MathUtils.clamp(w.x, -1.1, 1.1);
  }

  render() { this.renderer.render(this.scene, this.camera); }
}
