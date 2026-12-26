import { faceFor } from '../render/feelings.js';
import { POSES } from '../wardrobe/poses.js';
import * as THREE from 'three';
import { Weather } from '../render/Weather.js';
import './lab.css';
import { LabRoom, BENCH_TOP } from './LabRoom.js';
import { LabBoard } from './LabBoard.js';
import { LabGuide } from './LabGuide.js';
import { LabUI } from './LabUI.js';
import { LabSound } from './LabSound.js';
import { PARTS, CHOICES, DRAWERS, buildPart, hand } from './parts.js';
import { ALL } from './fit.js';
import { Around } from '../render/Around.js';
import { reflect } from '../resort/skins.js';
import { Slap } from './Slap.js';
import { Pan, AREAS, BENCH } from './Pan.js';
import { SortBelt } from './SortBelt.js';
import { bath } from './bays/bath.js';
import { closet } from './bays/closet.js';
import { wardrobe } from '../wardrobe/Wardrobe.js';
import { ITEMS } from '../wardrobe/alone.js';
import { Stare, Toes, onFeet, partAt } from '../wardrobe/stare.js';
import { basement, DEEP, HALF } from './bays/basement.js';
import { hunt } from './bays/fandom.js';
import { den } from './bays/den.js';
import { kitchen } from './bays/kitchen.js';
import { study } from './bays/study.js';
import { living } from './bays/living.js';
import { JukeboxUI } from './JukeboxUI.js';
import { turnTo } from '../resort/Walker.js';
import { Telling } from '../story/Telling.js';
import { SCENES } from '../story/scenes.js';
import { about } from '../sound/songs.js';
import { Body, BRINGS, Lamp } from '../story/Body.js';
import { EndAct } from '../story/EndAct.js';
import { Desk } from '../story/Desk.js';
import { PlayBox } from '../story/PlayBox.js';
import { Glass } from '../story/Glass.js';
import { ERRANDS } from '../story/errands.js';
import { MISSIONS } from '../story/missions.js';
import { YellBox } from '../story/YellBox.js';
import { ChoiceBox } from '../story/ChoiceBox.js';
import { Show } from './Show.js';
import { STANCES } from './stances.js';
import { Wax } from './Wax.js';
import * as SAY from './lines.js';

const STAND = new THREE.Vector3(-0.2, BENCH_TOP + 0.32, -0.1);
const SNAP_PX = 78;           // how close to a ring, on screen, a held part jumps to it
const TURN_PX = 30;           // how far off the board a press may land and still turn it
const REACH = 1.7;            // how much further the lab moves than the hand that drags it
const AIR = new THREE.Color(0x15161c), DIM = new THREE.Color(0.16, 0.12, 0.10); // DIM: the side of the room we look in from, for what mirrors it
const GRAB_PX = 34;           // how far off a part a press may land and still pick it up
/** How to look at what she is changing: how high, how far off, and which way she turns. */
const VIEWS = { all: [1.13, 3.5, 0.25], arms: [1.22, 1.75, 0.35], legs: [0.6, 2.1, 0.45], head: [1.6, 1.45, 0.3], board: [1.12, 2.5, Math.PI - 0.35], wings: [1.25, 3.3, Math.PI - 0.4], tail: [0.98, 2.1, Math.PI - 0.62], toes: [0.6, 2.1, 0.45], tee: [1.20, 1.85, 0.12], teeback: [1.20, 1.85, Math.PI - 0.12] };
const NEAR = 0.3; // m, the closest to her feet in the closet
const FACING = -Math.PI / 2 + 0.16; // the board's nose to the left, a little toward us
const LEVEL = { along: 0.035, across: 0.012 }; // m the balance point may sit off centre and still count as level

const _v = new THREE.Vector3(), _w = new THREE.Vector3(), _q = new THREE.Quaternion(), _m = new THREE.Matrix4(), _s = new THREE.Vector3(), _p = new THREE.Vector3();
const ease = (t) => 1 - (1 - t) ** 3;

/** The workshop: pick parts off the bench, snap them to the board, and hear what Lily makes of it. */
export class Lab {
  constructor(renderer, { post, fx = null, jukebox = null, onRide, onErrand = null, onDress = () => {}, secret = () => false, eggs = null, onSecret = () => {}, onChange = () => {}, onSound = () => {}, saved = null, sound = true, call = (text) => text, story = null, folded = false, onFold, quests = () => null, deeds = null }) {
    this.deeds = deeds;                  // which parts he has earned (deeds.js); without it, all of them
    this.story = story; this.tale = null; this.eye = null; // the scene that is playing (src/story), and where his eyes are in it
    this.call = call;                    // puts the player's name into what she says
    this.onChange = onChange;
    this.eggs = eggs;                    // the outfits hidden about the place: (id) => a line of hers once one is found (wardrobe/eggs.js)
    this.secret = secret; this.onSecret = onSecret; // the costume hidden in the closet: whether it has been found
    this.onDress = onDress;              // opens the closet's list of clothes: ({ onView, onClose })
    this.below = false; this.depth = 0; this.side = this.sideTo = 0; // down in the basement or not, how far the camera has sunk, and how far along it has moved there
    this.jukebox = jukebox; this.tuned = null; // the jukebox, and whether its list is up: { rest } once there is only the room to look at
    this.dressing = null; this.zoom = 0; // what is being looked at in there, and how far the camera has gone to it
    this.renderer = renderer; this.post = post; this.over = 0;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(40, 1, 0.1, 30);
    this.room = new LabRoom(this.scene);
    this.makeBays();
    this.pan = new Pan();
    this.board = new LabBoard(); this.wax = new Wax();
    this.board.group.position.copy(STAND);
    this.scene.add(this.board.group);
    this.yaw = this.yawTo = FACING;
    this.tilt = this.tiltTo = 0.12;
    this.guide = new LabGuide((deck) => { this.board.setDeck(deck); this.shine(this.board.choice.wax); this.ready = true; this.greet(); });
    this.guide.group.position.set(1.4, 0, -0.02);
    this.guide.group.rotation.y = -0.2;
    this.scene.add(this.guide.group);
    this.sound = new LabSound(); this.sound.fx = fx;
    this.slap = new Slap(this); this.show = new Show(this);
    this.body = new Body(this.sound); this.body.onSlam = () => this.slam(); this.body.guide = this.guide; this.body.onTread = (hard) => { this.sound.rec('crack', hard ? 0.7 : 0.45, hard ? 0.7 : 1.2); this.sound.rec('snow', 0.5, 0.6); if (hard) { this.sound.rec('thud', 1, 0.6); this.sound.rec('wood', 0.5, 0.6); this.bang = 0; } }; this.scream = new YellBox(); this.desk = new Desk(this.sound, this.body.hands); this.desk.guide = this.guide; this.glass = new Glass(); this.turned = { x: 0, y: 0, tx: 0, ty: 0 };
    this.endact = new EndAct(this);
    this.playing = new PlayBox({ word: (word) => this.story?.put({ word }), wet: () => this.squirt(), glance: (x, y) => { this.turned.tx = x; this.turned.ty = y; }, tick: (kind, how, y) => { if (kind === 'says') { if (how === 'new') this.sound.voice(); else if (how === 'yes') this.sound.tone(700, 1050, 0.12, 0.06, 'triangle'); } else if (kind === 'sneak' && this.endact.on) this.endact.glance(how); else if (kind === 'sneak') { if (this.guide.staying && how !== 'seen') Object.assign(this.guide.staying, { away: { turn: 1.25, stance: 'notes' }, turn: { turn: 0.6, stance: 'notes' }, look: { turn: 0, stance: 'over' } }[how]); this.desk.tick(kind, how); } else this.desk.tick(kind, how, y); } });
    this.oil = new Lamp(0.55, BENCH_TOP, 0); this.scene.add(this.oil.group, this.oil.bits);
    this.quests = quests; this.onRide = onRide; this.onErrand = onErrand;
    this.choices = new ChoiceBox((i) => { this.sound.clunk(0.5); this.tale?.pick(i); });
    this.ui = new LabUI({
      choices: CHOICES,
      choice: this.board.choice,
      folded, onFold, onQuest: () => this.progress(),
      onChoose: (key, i) => { const o = CHOICES[key].options[i]; if (o.rub && this.board.choice[key] !== i) { this.rubIn(); return false; } const wet = key === 'wax'; if (wet) this.stopWaxing(); this.board.choose(key, i); if (wet) { this.shine(i); this.showHint(); } this.sound.clunk(0.6); this.ui.setStats(this.board.stats); if (key === 'edges' && i && this.story?.told('gauge') !== undefined) this.story.find('teeth'); if (key === 'flex' && this.story?.told('blade') !== undefined) this.story.find('bend'); if (key === 'stance') this.story?.find('feet'); if (key === 'weight' && i !== 1) this.story?.find('brass'); if (key === 'shape' && i) this.story?.find('bow'); if (key === 'lamp' && i) this.story?.find('beam'); if (this.story) this.earned(); this.onChange(this.saved); if (o.say) this.tell(o.say, i % 2 ? 'happy' : 'smug', 'Talk'); return true; },
      onStrip: () => this.strip(), menu: { list: () => this.stock(), onDrawer: (i) => { this.pull(i); this.sound.rec('wood', 0.35, 1.3); this.sound.clunk(0.5); }, onFit: (id, on) => this.fit(id, on), onOff: (id) => this.unfit(id), onSeen: (id) => { this.deeds?.seen(id); this.locks(); }, onSort: () => { this.dive(true); this.sorter.open(); }, model: (id) => buildPart(id).model },
      onRide,
      onSound: () => { this.setSound(!this.sound.on); onSound(this.sound.on); return this.sound.on; },
      onBubble: () => this.next(),
      areas: AREAS, onJob: (id) => { if (ERRANDS.some((o) => o.id === id)) { if (!this.tale) this.onErrand?.(id); return; } const m = MISSIONS.find((o) => o.id === id); if (m && !this.tale) this.wanted = m; }, onHelp: () => this.help(), onStopWax: () => this.stopWaxing(),
      onDress: () => { this.dress(); this.aside(this.turn('thing curtain', SAY.THINGS.curtain)); },
      onArea: (i) => this.go(i),
      onTune: () => this.tune(),
    });
    if (jukebox) {
      this.tuner = new JukeboxUI(jukebox, { onRest: (yes) => { if (this.tuned) this.tuned.rest = yes; }, onClose: () => { this.tuned = null; }, onPress: () => this.sound.clunk(0.5) });
      jukebox.onSong = (song) => { if (this.active) { this.sound.rec('needle', 0.5); this.sound.rec('jukebox', 0.35); } if (this.active && !this.slap.on && !this.tale && !this.tuned?.rest && ((this.heardOf ??= {})[song.id] ?? 0) < (about(song)?.length ?? 1)) { const n = this.heardOf[song.id] ?? 0; this.heardOf[song.id] = n + 1; this.aside(about(song)?.[n] ?? this.turn('own', SAY.OWN_SONG)); } };
    }
    this.ui.setArea(BENCH, true);
    this.seen = new Set();               // areas she has said something about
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
    this.calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const el = renderer.domElement;
    el.addEventListener('pointerdown', (e) => this.active && this.down(e));
    window.addEventListener('pointermove', (e) => this.active && this.move(e));
    window.addEventListener('pointerup', (e) => this.active && this.up(e));
    window.addEventListener('pointercancel', (e) => this.active && this.up(e));
    window.addEventListener('keydown', (e) => { if (this.active && (e.code === 'Space' || e.code === 'Enter') && !(e.target instanceof HTMLButtonElement)) { e.preventDefault(); this.next(); } });
    window.addEventListener('keydown', (e) => { const way = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1 }[e.code], fall = { ArrowDown: 1, KeyS: 1, PageDown: 1, ArrowUp: -1, KeyW: -1, PageUp: -1 }[e.code]; if (this.active && (way || fall) && !e.repeat && !document.body.classList.contains('paused') && !e.ctrlKey && !e.metaKey && !e.altKey) { if (fall) this.dive(fall > 0); else this.along(way); } });
    el.addEventListener('wheel', (e) => { if (!this.active) return; if (!this.dressing) return this.wheel(e); e.preventDefault(); const d = e.deltaY * (e.deltaMode ? 30 : 1); this.lean(Math.exp(THREE.MathUtils.clamp(d, -120, 120) * (e.ctrlKey ? 0.008 : 0.0016)), e.clientY); }, { passive: false }); // a pinch on a trackpad comes with ctrlKey
    window.addEventListener('keydown', (e) => { if (!this.active || !this.dressing || e.ctrlKey || e.metaKey || e.altKey || document.body.classList.contains('paused')) return; const near = { '+': 0.85, '=': 0.85, '-': 1.18, _: 1.18 }[e.key], up = { ArrowUp: 0.07, ArrowDown: -0.07 }[e.key]; if (near) this.lean(near); else if (up) this.rise(up); else if (this.dressing.item && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { this.dressing.turn += e.key === 'ArrowLeft' ? -0.3 : 0.3; this.dressing.idle = -2.5; } else return; e.preventDefault(); e.stopImmediatePropagation(); }, true);
  }

  // ---------------------------------------------------------------- set-up
  /** The other areas. Each is lit by itself and only drawn while it can be seen, so the bench costs what it always did. */
  makeBays() {
    const x = (id) => AREAS.find((a) => a.id === id).x;
    this.closet = closet(x('closet')); this.closet.onDress = () => this.dress();
    hunt.onSecret = (again) => { if (!again) this.onSecret(); return again ? this.turn('secret', SAY.SECRET.slice(1)) : SAY.SECRET[0]; };
    this.bays = [bath(x('bath')), this.closet, den(x('den')), kitchen(x('kitchen')), study(x('study')), living(x('living')), basement(x('bench'))]; this.lounge = this.bays[5]; this.lounge.onJukebox = () => this.tune(); this.cellar = this.bays[6]; this.sorter = new SortBelt(this, this.cellar);
    ['bath', 'closet', 'den', 'kitchen', 'study', 'living', 'basement'].forEach((id, i) => { this.bays[i].id = id; this.bays[i].sound = this.sound; }); hunt.reveal(this.secret());
    this.home = new THREE.Box3(new THREE.Vector3(-3.85, -0.1, -2.5), new THREE.Vector3(3.85, 3.3, 3.4));
    this.sight = new THREE.Frustum();
    const item = (id, name, at, size) => ({ id, name, box: new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(...at), new THREE.Vector3(...size)) });
    this.items = [...this.bays.flatMap((b) => b.items), item('boiler', 'Boiler', [-2.85, 0.95, -1.58], [1.1, 1.7, 1.1]), item('window', 'Window', [-0.75, 2.17, -2.2], [1.3, 0.75, 0.25]), item('board', 'Blackboard', [0.72, 1.93, -2.18], [1.55, 0.87, 0.1])];
  }

  makeParts() {
    this.parts = [];
    const rows = {};                     // the parts of each drawer, side by side
    for (const id of ALL) {
      const def = PARTS[id], built = buildPart(id), part = { id, def, ...built, socket: null, top: null, t: 1 };
      const quat = new THREE.Quaternion().setFromEuler(new THREE.Euler(...(def.lie ?? [0, 0, 0])));
      built.model.quaternion.copy(quat);
      const box = new THREE.Box3().setFromObject(built.model), c = box.getCenter(new THREE.Vector3());
      part.home = { pos: new THREE.Vector3(-c.x, BENCH_TOP + 0.01 - box.min.y, 0.31 - c.z), quat }; (rows[def.drawer] ??= []).push({ part, wide: box.max.x - box.min.x + 0.045 });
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
    for (const row of Object.values(rows)) { let x = -0.6 - row.reduce((a, o) => a + o.wide, 0) / 2; for (const { part, wide } of row) { part.home.pos.x += x + wide / 2; x += wide; part.model.position.copy(part.home.pos); } }
    this.dim = new THREE.MeshStandardMaterial({ color: '#0e0a10', roughness: 0.8 }); this.pull(0); this.locks();
  }

  /** The drawer whose parts lie on the bench. Those in the others are out of sight, unless they are on the board. */
  pull(i) { this.drawer = i; this.ui?.setDrawer(i); this.peek = null; for (const p of this.parts) if (p !== this.held && !p.socket && DRAWERS[i].id === p.def.drawer) p.t = 1, p.model.position.copy(p.home.pos), p.model.quaternion.copy(p.home.quat); this.stow(); }
  /** On the board, in his hand, on its way back, or lying there. */
  stow() { const id = DRAWERS[this.drawer].id; for (const p of this.parts) { let o = p; while (o.socket?.owner) o = o.socket.owner; p.model.visible = !!o.socket || o === this.held || p.t < 1 || p.def.drawer === id; } }
  /** What he has not earned yet lies there as a shadow of itself. */
  locks() {
    let news = 0; const fresh = {};
    for (const p of this.parts) {
      const shut = !!this.deeds && !this.deeds.has(p.id) && !p.socket; p.fresh = !!this.deeds?.fresh(p.id); if (p.fresh) fresh[p.def.drawer] = true; if (p.shut === shut) continue; p.shut = shut; news++;
      p.model.traverse((o) => { if (!o.isMesh) return; o.userData.own ??= o.material; o.material = shut ? this.dim : o.userData.own; });
    }
    this.ui?.freshen(fresh); return news;
  }
  /** Every kind of part for the list that drops down (PartsMenu.js): whether he has it, where it is, and where one of them could go. */
  stock() {
    const kinds = new Map(); for (const p of this.parts) (kinds.get(p.id) ?? kinds.set(p.id, []).get(p.id)).push(p); const where = (s) => (s.owner ? `on the ${s.owner.def.name.toLowerCase()}` : s.id);
    return [...kinds].map(([id, all]) => { const free = this.spare(id), shut = all[0].shut && !all.some((p) => p.socket); return { id, def: all[0].def, shut, how: shut ? this.deeds.how(id) : '', fresh: all[0].fresh, on: all.filter((p) => p.socket).map((p) => where(p.socket)), open: shut ? [] : this.placesFor(free).map((s) => ({ on: s, name: where(s) })) }; });
  }
  /** One of that kind: from the bench, or else the last one that is on the board. */
  spare(id) { const all = this.parts.filter((p) => p.id === id); return all.find((p) => !p.socket) ?? all.at(-1); }
  /** Where that one could go. Not on top of itself. */
  placesFor(part) { return this.board.open(part).filter((s) => { for (let o = s; o.owner; o = o.owner.socket) if (o.owner === part) return false; return true; }); }
  /** Put there by a button, not by hand: it flies over by itself. */
  fit(id, on) {
    const part = this.spare(id); if (this.held || this.tale || this.slap.on || part.shut || !this.placesFor(part).includes(on)) return; if (part.fresh) this.deeds.seen(id);
    this.stopWaxing(); if (part.socket) { part.socket.part = null; part.socket = null; } this.glide(part); this.sound.lift(); this.attach(part, on); this.locks(); this.ui.menu.fill();
  }
  unfit(id) { const part = this.parts.filter((p) => p.id === id && p.socket).at(-1); if (!part || this.held || this.tale || this.slap.on) return; this.sendHome(part); this.changed(); this.sound.lift(); this.locks(); this.ui.menu.fill(); }
  /** What the tag beside a part says. */
  about(p) { return p.shut ? { name: p.def.name, about: this.deeds.how(p.id), locked: true, key: p.id } : p.def; }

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
    this.active = true; this.story?.settle(); this.story?.visit(); this.body.printed = false; this.oil.whole(this.story?.told('punished') === undefined); this.earned(); this.locks();
    document.body.classList.add('in-lab');
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.pan.jump(BENCH); this.arrive();
    this.resize();
    if (!this.warm) { this.warm = true; for (const b of this.bays) this.post.warm(b.scene, this.camera); } // so the first look round does not stutter
  }

  leave() {
    this.active = false; this.sorter.close(); this.ui.menu.toggle(false); if (this.fine) { this.fine = false; wardrobe.close(null); } this.stopWaxing(); this.ask(false); this.breakOff(); this.tuner?.close(); this.dressing = null; this.zoom = 0; this.below = false; this.depth = 0; this.closet.dress(false);
    this.slap.stop();
    this.letGo();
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
    cam.fov = this.fov = THREE.MathUtils.radToDeg(fov);
    this.away = half / Math.tan(fov / 2) - 0.1; // tall windows: step back instead of going fish-eyed
    this.lookY = narrow ? 0.72 : 1.1;
    cam.updateProjectionMatrix();
    this.size = { w, h };
    this.perPx = 2 * half / h;           // m at the bench for each pixel
    this.aim();
    this.ui.setNarrow(narrow, w < 1150 || h < 660, h < 960);
  }

  // ---------------------------------------------------------------- looking around
  /** Put the camera where the pan has got to. */
  aim() {
    const cam = this.camera, x = this.pan.x, off = Math.abs(x - AREAS[BENCH].x), up = this.lookY === 1.1 ? 0.17 * Math.min(1, off / 3) : 0; // at the bench it looks down a little more
    cam.position.set(x, 1.72, this.away);
    if (this.depth > 0) { // on the way down, or there
      const d = this.depth, u = d * d * (3 - 2 * d), room = AREAS[BENCH].x + this.side; _v.set(room, DEEP + 1.95, Math.min(this.away + 0.5, 5)); _w.set(room, DEEP + 1.2, -3);
      cam.position.set(THREE.MathUtils.lerp(x, _v.x, u), THREE.MathUtils.lerp(1.72, _v.y, u), THREE.MathUtils.lerp(this.away, _v.z, u)); cam.lookAt(THREE.MathUtils.lerp(x, _w.x, u), THREE.MathUtils.lerp(this.lookY + up, _w.y, u), -3 * u);
    } else cam.lookAt(x, this.lookY + up, 0);
    cam.updateMatrixWorld();
    if (this.zoom > 0) this.mirror();
    this.view = { position: cam.position.clone(), quaternion: cam.quaternion.clone(), fov: cam.fov };
  }
  /** She goes behind the curtain and comes out in whatever you pick. */
  dress() {
    if (this.dressing || this.slap.on || this.tale) return;
    this.pan.go(AREAS.findIndex((a) => a.id === 'closet')); this.arrive();
    const d = this.dressing = { view: 'all', turn: 0, y: null, far: null, fingers: new Map(), stare: new Stare(), toes: new Toes() }; this.close = null; this.closet.dress(true); this.sound.rec('whoosh', 0.2, 0.7);
    this.onDress({ onItem: (item) => this.inspect(item), onFeet: () => this.kneel(), onView: (view) => { d.view = view; d.turn = 0; d.y = d.far = null; d.foot = null; if (view === 'toes') this.kneel(); }, onPose: (pose) => { const eye = this.camera.aspect < 1 && POSES.find((p) => p.id === pose)?.eye; this.closet.pose = pose; d.turn = POSES.find((p) => p.id === pose)?.face ?? 0; if (eye) { d.y = eye; d.far = VIEWS.all[1]; d.led = true; } else if (d.led) { d.y = d.far = null; d.led = false; } }, onFace: (face) => { this.closet.face = face; d.view = 'head'; d.y = d.far = null; }, onWorn: () => { this.closet.glad = 1.8; }, onClose: () => { this.dressing = null; this.closet.dress(false); } });
  }
  /** Something on the stand in front of the curtain, to be turned round before she wears it; null: put away again. */
  inspect(item) {
    const d = this.dressing; if (!d) return; const was = d.item; d.item = item; this.closet.show(item); if (item && was?.key === item.key) return; d.y = d.far = null; d.foot = null; if (!item || !was) { d.turn = 0; this.sound.rec('whoosh', 0.12, 1.1); } if (item) { d.turn = ITEMS[item.key].turn ?? 0.3; d.idle = 0; }
  }
  /** Where the camera begins: [how high, how far off, which way she turns], or the same for what is on the stand, so that all of it is in the picture. */
  get aimed() {
    const d = this.dressing; if (!d.item) return VIEWS[d.view]; const { y, tall, wide } = this.closet.stand.size, { w, h } = this.size, up = this.camera.aspect < 1, see = Math.max((tall * 1.28 + 0.06) / (up ? 0.40 : 0.94), (wide * 1.12 + 0.05) * h / Math.max(200, up ? w : w - 460));
    return [y, THREE.MathUtils.clamp(see / this.tallAt(1), 0.42, 3.5), 0];
  }
  /** How tall what the closet's camera sees is, that far from her. */
  tallAt(far) { return 2 * Math.tan(THREE.MathUtils.degToRad(20)) * far * (this.camera.aspect < 1 ? 1.6 : 1); }
  /** Closer to her in the closet (`by` under 1) or further off. What is at that height of the screen stays there. */
  lean(by, at = null) {
    const d = this.dressing, mid = this.camera.aspect < 1 ? 0.31 : 0.5, was = d.far ?? this.aimed[1], from = d.y ?? this.aimed[0], far = THREE.MathUtils.clamp(was * by, this.nearest(from), 3.5);
    d.far = far; d.y = from; this.rise(at === null ? 0 : (mid - at / this.size.h) * (this.tallAt(was) - this.tallAt(far)));
  }
  /** Up or down her, metres. */
  rise(dy) { const d = this.dressing; d.far ??= this.aimed[1]; d.y = THREE.MathUtils.clamp((d.y ?? this.aimed[0]) + dy, 0.06, 1.75); d.far = Math.max(d.far, this.nearest(d.y)); document.body.classList.add('closet-moved'); }
  /** How near the camera may come at that height: a good deal nearer at her feet. */
  nearest(y) { if (this.dressing?.item) return NEAR; return THREE.MathUtils.lerp(NEAR, 0.6, THREE.MathUtils.smoothstep(y, 0.2, 0.42)); }
  /** Straight down to her feet, or back up from them. */
  kneel() { const d = this.dressing; if (!d) return; if (this.atFeet() > 0.3) { d.y = d.far = null; d.turn = 0; } else { d.y = 0.09; d.far = 0.42; d.turn = 0.35; document.body.classList.add('closet-moved'); } }
  /** 0: not looking closely at her feet. 1: as near as it goes. */
  atFeet() { const d = this.dressing; return d?.far && !d.item ? THREE.MathUtils.clamp((0.75 - d.far) / (0.75 - NEAR), 0, 1) * (1 - THREE.MathUtils.smoothstep(d.y, 0.26, 0.42)) : 0; }
  /** The middle of the foot that is nearer to him. It changes over only when the other is clearly nearer. */
  foot(out) {
    const d = this.dressing, her = this.closet.her; let best = null;
    for (const n of ['footL', 'footR']) { const b = her.group.getObjectByName(n); if (!b) continue; b.getWorldPosition(_p); _p.x += 0.07 * Math.sin(her.heading); _p.z += 0.07 * Math.cos(her.heading); const z = _p.z + (d.foot === n ? 0.05 : 0); if (!best || z > best.z) { best = { z, n }; out.copy(_p); } }
    if (best) d.foot = best.n; return !!best;
  }
  /** What of her is being looked at: under the mouse, or in the middle once the camera has been brought close. */
  gaze(y, far) {
    const d = this.dressing, her = this.closet.her; if (d.item || this.spin || !her.model || this.zoom < 0.9) return null;
    const b = (d.bones ??= Object.fromEntries(['head', 'neck', 'hips', 'footL', 'footR'].map((n) => [n, her.group.getObjectByName(n)]))); if (!b.hips) return null;
    const high = (o) => o.getWorldPosition(_p).y, at = { foot: Math.min(high(b.footL), high(b.footR)), hips: high(b.hips), neck: high(b.neck) }, mid = this.screen(b.hips.getWorldPosition(_p)).x, tall = this.tallAt(far), px = this.size.h / tall, on = d.hover && Math.abs(this.pointer.x - mid) < 0.24 * px;
    if (!on && !(d.far && d.far < 1.9)) return null;
    return partAt(on ? y + ((this.camera.aspect < 1 ? 0.31 : 0.5) - this.pointer.y / this.size.h) * tall : y, Math.cos(her.heading), at);
  }
  /** At the jukebox: its list on one side, and the camera close to it. Then, only listening, slowly round the fire. */
  tune() {
    if (this.tuned || this.dressing || this.slap.on || this.tale || !this.tuner) return;
    this.pan.go(AREAS.findIndex((a) => a.id === 'living')); this.arrive(); this.tuned = { rest: false, t: 0 }; this.close = null; this.sound.rec('whoosh', 0.2, 0.7); this.tuner.open();
  }
  get inLiving() { return !this.below && this.pan.area.id === 'living'; }
  listen(dt) {
    const d = this.tuned, tall = this.camera.aspect < 1, X = this.lounge.x, k = 1 - Math.exp(-(this.calm ? 30 : d.rest ? 1.1 : 4) * dt); this.zoom += (1 - this.zoom) * (1 - Math.exp(-(this.calm ? 30 : 5) * dt)); this.quiet = 0; d.t += dt;
    if (d.rest) { const a = this.calm ? 0 : 0.42 * Math.sin(d.t * 0.07); _v.set(X + 0.2 + 2.6 * Math.sin(a), 1.25 + (this.calm ? 0 : 0.12 * Math.sin(d.t * 0.11)), (tall ? 6.1 : 2.8) * Math.cos(a)); _w.set(X + (tall ? -0.38 : 0.1), tall ? 1.1 : 1.02, -0.8); }
    else if (tall) { const on = this.jukebox.playing; _v.set(X + (on ? -0.5 : 1.2), 1.6, 3.6); _w.set(X + (on ? -0.55 : 1.5), on ? 0.15 : 0.4, -1.5); } // the machine, then her
    else { const z = 3.3, off = 240 * (z + 1.5) * this.camera.getFilmHeight() / this.camera.getFocalLength() / this.size.h; _v.set(X + 0.75 - off, 1.5, z); _w.set(X + 0.75 - off, 1.05, -1.5); } // both of them, beside the list
    if (!this.close) this.close = { from: _v.clone(), at: _w.clone() }; else { this.close.from.lerp(_v, k); this.close.at.lerp(_w, k); }
  }
  /** Turn her to what is being changed, and work out where to see it from: the list is on the left, or along the bottom of a tall window. */
  attend(dt) {
    if (this.sorter.on) return this.sorter.see(dt);
    if (this.tuned) return this.listen(dt);
    if (this.eye) return this.see(dt);
    const d = this.dressing, k = 1 - Math.exp(-(this.calm ? 30 : 5) * dt); this.zoom += ((d ? 1 : 0) - this.zoom) * k; if (!d && this.zoom < 0.002) { this.zoom = 0; this.close = null; }
    if (this.closet.her.pack) this.closet.her.pack.visible = !(d && POSES.find((p) => p.id === this.closet.pose)?.lab && POSES.find((p) => p.id === this.closet.pose).floor || d?.view === 'wings' || d?.view === 'tee' || d?.view === 'teeback' || d?.view === 'tail' || (d?.far && d.far < 1.9 && d.view !== 'board')); // she puts her board down when he comes close
    if (!d) { if (this.fine) this.fine = wardrobe.close(null); return; }
    { const h = this.tallAt(d.far ?? this.aimed[1]), on = !d.item && this.zoom > 0.6 && h < (this.fine ? 1.5 : 1.3), her = this.closet.her; if (on) wardrobe.close(her.model, her.face?.material.map); else if (this.fine) wardrobe.close(null); this.fine = on; } // she is made finer for whoever comes close
    this.quiet = 0;
    const [y0, far0, turn] = this.aimed, stand = this.closet.stand; if (d.item) { if (!this.spin && !this.calm) { d.idle += dt; if (d.idle > 0) d.turn += 0.35 * Math.min(1, d.idle) * dt; } d.shown = (d.shown ?? d.turn) + (d.turn - (d.shown ?? d.turn)) * (1 - Math.exp(-14 * dt)); stand.update(dt, d.shown, this.tallAt(d.far ?? far0) < 0.9, this.calm); } else d.shown = null;
    const y = d.y ?? y0, far = d.far ?? far0, her = this.closet.her, tall = this.camera.aspect < 1, t = Math.tan(THREE.MathUtils.degToRad(20)), reach = far * (tall ? d.view.startsWith('tee') ? 2.1 : 1.6 : 1), x = this.closet.x + her.position.x, z = d.item ? stand.group.position.z : her.position.z;
    if (!d.item) her.heading += turnTo(her.heading, turn + d.turn) * k; const low = this.atFeet(), quiet = !this.line && !this.queue.length && wardrobe.look.costume !== 'campus' && this.zoom > 0.9, caught = d.toes.look(low, onFeet(wardrobe.look), dt, quiet) ?? d.stare.look(low > 0.25 ? null : this.gaze(y, far), dt, quiet); if (caught) { this.aside([...caught, 'Talk']); d.face = [caught[1], 4]; } if (d.face && (d.face[1] -= dt) < 0) d.face = null; her.mood = d.face?.[0] ?? 'smug';
    const cx = x - (tall ? 0 : Math.min(0.4, 424 / this.size.w) * t * this.camera.aspect * reach), to = _v.set(cx, y + (tall ? 0.25 : 0), z + reach), at = _w.set(cx, tall ? y - (d.view.startsWith('tee') ? 0.62 : 0.38) * t * reach : y, z);
    if (low > 0 && this.foot(_s)) { const u = THREE.MathUtils.smoothstep(low, 0, 0.5), dx = (_s.x - x) * u, dz = (_s.z - z) * u; to.x += dx; at.x += dx; to.z += dz; at.z += dz; to.y += 0.5 * reach * u; } // over to the nearer one, and a little down onto it
    if (!this.close) this.close = { from: to.clone(), at: at.clone() }; else { this.close.from.lerp(to, k); this.close.at.lerp(at, k); }
  }
  /** Part of the way (`zoom`) from where the camera is to that. */
  mirror() {
    const cam = this.camera, c = this.close, u = this.zoom * this.zoom * (3 - 2 * this.zoom); if (!c) return;
    const was = _q.copy(cam.quaternion); cam.position.lerp(c.from, u); _m.lookAt(c.from, c.at, cam.up); cam.quaternion.setFromRotationMatrix(_m); cam.quaternion.slerpQuaternions(was, cam.quaternion.clone(), u); if (this.roll && this.eye && !this.calm) cam.rotateZ(this.roll * u); if (this.desk.rattle > 0 && this.eye && !this.calm) { const a = this.desk.rattle * u, t = this.desk.shaken; cam.position.x += a * Math.sin(t * 61); cam.position.y += a * Math.sin(t * 73 + 1); cam.rotateZ(0.9 * a * Math.sin(t * 47)); }
    cam.fov = THREE.MathUtils.lerp(this.fov, c.fov ?? 40, u); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  }
  get atBench() { return this.pan.at === BENCH && !this.below; }
  /** Down to the basement, or back up. Nothing on the screen says that it is there. */
  dive(yes) {
    if (this.sorter.on || this.slap.on || this.tale || this.held || this.dressing || this.tuned || yes === this.below) return;
    this.below = yes; this.sound.rec('whoosh', 0.22, yes ? 0.55 : 0.75); this.queue = []; this.hush(); if (yes) this.side = this.sideTo = 0; this.arrive();
  }
  /** One step sideways: to the next area, or along the basement. */
  along(way) { if (this.tale || this.sorter.on) return; if (this.below) this.slide(way * 2.4); else this.go(this.pan.at + way); }
  slide(dx) { const far = Math.max(0, HALF - 2.6 - 0.9 * Math.min(2.6, this.camera.aspect)); this.sideTo = THREE.MathUtils.clamp(this.sideTo + dx, -far, far); }
  go(i) {
    if (this.sorter.on || this.slap.on || this.tale || this.held || this.dressing || this.tuned) return;
    if (this.below) this.dive(false);
    const was = this.pan.at; if (this.pan.go(i) !== was) this.sound.rec('whoosh', 0.12, 0.8);
    this.arrive();
  }
  arrive() {
    const id = this.below ? 'basement' : this.pan.area.id; if (this.shownArea === id) return; this.shownArea = id;
    this.ui.setArea(this.below ? -1 : this.pan.at, this.atBench, id === 'closet' ? 'dress' : id === 'living' && this.tuner ? 'tune' : null, this.below ? (matchMedia('(hover: hover)').matches ? 'You never saw this. Scroll up to leave.' : 'You never saw this. Swipe down to leave.') : null);
    if (!this.below) this.showHint();
    const scene = { closet: this.closet, basement: this.cellar }[id]?.scene; if (scene) this.post.warm(scene, this.camera);
  }
  /** Sideways on a trackpad: one swipe, one area. Down: the basement. */
  wheel(e) {
    if (!e.shiftKey && Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      const now = e.timeStamp, dy = e.deltaY * (e.deltaMode ? 30 : 1); this.fall = now - (this.lastFall ?? 0) < 250 ? (this.fall ?? 0) + dy : dy; this.lastFall = now;
      if (Math.abs(this.fall) > 60) { const yes = this.fall > 0; this.fall = 0; if (Math.abs(this.depth - (this.below ? 1 : 0)) < 0.2) this.dive(yes); }
      return;
    }
    const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.shiftKey ? e.deltaY : 0, now = e.timeStamp;
    if (now - (this.swiped ?? -1e9) < 140) { this.swiped = now; return; } // the same swipe, still running out
    this.swipe = now - (this.lastWheel ?? 0) < 200 ? (this.swipe ?? 0) + d : d; this.lastWheel = now;
    if (Math.abs(this.swipe) > 40) { this.along(Math.sign(this.swipe)); this.swipe = 0; this.swiped = now; }
  }
  /** Would a press here take hold of the board? */
  onBoard(x, y) {
    if (!this.atBench) return false;
    this.toRay(x, y);
    if (this.ray.intersectObject(this.board.group, true).some((h) => h.object.isMesh)) return true;
    const a = this.screen(this.board.group.localToWorld(_w.set(0, 0, -0.7))).clone(), b = this.screen(this.board.group.localToWorld(_w.set(0, 0, 0.7)));
    const dx = b.x - a.x, dy = b.y - a.y, u = THREE.MathUtils.clamp(((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(a.x + u * dx - x, a.y + u * dy - y) < TURN_PX;
  }
  toRay(x, y) { this.ray.setFromCamera(_v.set((x / this.size.w) * 2 - 1, 1 - (y / this.size.h) * 2, 0), this.camera); }
  /** The nearest thing under a screen point that she has something to say about. */
  thing(x, y) {
    this.toRay(x, y);
    let best = null, near = Infinity;
    for (const it of this.items) if ((!it.there || it.there()) && this.ray.ray.intersectBox(it.box, _w)) { const d = _w.distanceToSquared(this.camera.position); if (d < near) { near = d; best = it; } }
    return best;
  }
  /** The thing under the resting pointer, looked up again only when it has moved. */
  hover() {
    const { x, y } = this.pointer, o = (this.under ??= {});
    if (o.x !== x || o.y !== y || o.at !== this.shownArea) { const it = this.thing(x, y); Object.assign(o, { x, y, at: this.shownArea, it: it && !this.onBoard(x, y) && !(this.atBench && this.onLily(x, y)) ? it : null }); }
    return o.it;
  }
  touch(it) {
    const line = it.press?.(), egg = this.eggs?.(it.id); this.sound.tick(); if (line === false && !egg?.line) return; // it has opened something
    if (egg?.n && !egg.line) [0, 0.09].forEach((d, i) => this.sound.tone?.(520 + 90 * egg.n, 520 + 90 * egg.n + 130 * i, 0.09, 0.035, 'triangle', 0.05 + d)); // warmer
    if (egg?.line) { [523, 659, 784, 1047, 1319].forEach((f, i) => this.sound.tone?.(f, f, 0.16, 0.05, 'square', i * 0.08)); this.say([...(line ? [Object.assign([...line], { poke: true })] : []), Object.assign([...egg.line], { poke: true }), ...this.waiting]); return; }
    this.aside(line ?? this.turn(`thing ${it.id}`, SAY.THINGS[it.id])); }
  /** Say something in between. If she was in the middle of explaining, she goes back to it. */
  aside(line) { this.say([Object.assign([...line], { poke: true }), ...this.waiting]); }
  get waiting() { return this.queue.length ? [...(this.now && !this.now.poke ? [this.now] : []), ...this.queue] : []; }
  letGo(still = false) { if (this.roam) { this.roam = null; this.pan.release(still); this.arrive(); } }

  look(dt) {
    this.waxing(dt);
    this.pan.update(dt, this.calm ? 30 : 6.5);
    this.attend(dt);
    if (!this.zoom && this.camera.fov !== this.fov) { this.camera.fov = this.fov; this.camera.updateProjectionMatrix(); }
    const gap = (this.below ? 1 : 0) - this.depth, step = dt / (this.calm ? 0.01 : 1.15); this.depth = Math.abs(gap) <= step ? (this.below ? 1 : 0) : this.depth + Math.sign(gap) * step;
    this.side += (this.sideTo - this.side) * (1 - Math.exp(-(this.calm ? 30 : 8) * dt));
    this.aim(); this.beside(dt); this.follow();
    const id = this.below ? 'basement' : this.pan.area.id;
    if (!this.pan.moving && this.depth === (this.below ? 1 : 0) && SAY.VISIT[id] && !this.seen.has(id) && !this.line && !this.queue.length && !this.tale) { this.seen.add(id); this.say([SAY.VISIT[id]]); }
    this.cue(id); this.ui.quest(this.quests());
    const { music } = this.lounge, box = this.jukebox; music.on = !!box?.playing; music.loud = box?.loud ?? 0; music.beat = box?.beat.count ?? 0; this.tuner?.update(dt);
    this.sight.setFromProjectionMatrix(_m.multiplyMatrices(this.camera.projectionMatrix, this.camera.matrixWorldInverse));
    for (const b of this.bays) { b.seen = this.sight.intersectsBox(b.box) && (b !== this.cellar || this.depth > 0); if (b.seen) b.update(dt); }
    if (!this.slap.on && !this.held) { if (!this.atBench || this.tale) { this.guide.watch = this.camera.position; this.followed = true; } else if (this.followed) { this.followed = false; this.guide.watch = null; } }
  }

  /** While the list of parts is down, the picture moves over so that the board lies where there is nothing in front of it. */
  beside(dt) {
    const on = this.ui.menu.on && this.atBench && !this.tale ? 1 : 0; this.over += (on - this.over) * (1 - Math.exp(-(this.calm ? 30 : 9) * dt)); if (!on && this.over < 0.004) { if (this.over) { this.over = 0; this.camera.clearViewOffset(); } return; }
    const { w, h } = this.size, r = this.ui.menu.root.getBoundingClientRect(); this.camera.clearViewOffset(); this.camera.updateMatrixWorld(); const s = this.screen(this.board.group.getWorldPosition(_w)), tall = w / h < 0.85; if (on) this.shift = tall ? [0, s.y - Math.max(h * 0.27, r.top - h * 0.13)] : [Math.min(0, s.x - (r.right + (w - r.right) * 0.36)), 0];
    this.camera.setViewOffset(w, h, this.shift[0] * this.over, this.shift[1] * this.over, w, h);
  }

  /** Lily goes where you go: she is in whichever part of the lab is nearest. */
  follow() {
    const near = this.depth > 0.5 ? { id: 'basement' } : AREAS.reduce((b, a) => (Math.abs(a.x - this.pan.x) < Math.abs(b.x - this.pan.x) ? a : b)), g = this.guide; g.group.visible = !this.absent && !this.dressing && (this.zoom < 0.05 || near.id !== 'closet');
    if (this.show.on && near.id !== 'bench') this.stopWaxing(); if (!g.mixer || this.slap.on || this.show.on || this.held || near.id === (this.with ?? 'bench')) return;
    this.with = near.id; const bay = this.bays.find((b) => b.id === near.id); g.settle(bay?.group, bay?.spot);
    for (const b of this.bays) b.company(b === bay);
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
    this.board.shape(); this.shine(this.board.choice.wax);
    for (const [i, on] of saved?.parts ?? []) {
      const part = this.parts[i], socket = typeof on === 'number' ? this.parts[on]?.top : this.board.sockets.find((s) => s.id === on);
      if (!part || part.socket || !socket || !this.board.open(part).includes(socket)) continue;
      socket.part = part; part.socket = socket; part.landed = true; part.t = 1;
    }
    this.snapped = this.board.mounted.length > 0;
    this.verdict = null;
    this.board.weigh(); this.ui.setStats(this.board.stats); this.locks?.();
  }
  // ---------------------------------------------------------------- wax
  /** What the parts of the machine have earned him so far. */
  earned() {
    const { story } = this, tools = story?.tools ?? { wax: false, edges: true, flex: true }, has = (id) => story?.told(id) !== undefined, c = this.board.choice; this.body.keep(BRINGS.filter((b) => has(b) && (b !== 'ninth' || !has('fight'))), this.scene); this.cellar.ninth.visible = has('fight');
    if (has('gauge') && c.edges && !story.has('teeth')) story.find('teeth'); if (has('blade') && c.flex !== 1 && !story.has('bend')) story.find('bend'); // had them already
    this.sign(!!story?.fresh.has('mword')); this.bays.find((b) => b.id === 'study').receipt.visible = has('auction'); this.ui.setJobs(story?.jobs ?? []); this.ui.earn(tools, has('pipe') && !story.has('beam') ? 'lamp' : has('pump') && !story.has('bow') ? 'shape' : has('nozzle') && !story.has('brass') ? 'weight' : has('spring') && !story.has('feet') ? 'stance' : has('mword') && !story.has('bend') ? 'flex' : has('gauge') && !story.has('teeth') ? 'edges' : null);
  }
  /** What she writes down that day, she signs with one letter. */
  sign(yes) {
    if (yes) this.memo ??= (() => {
      const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#f4dc7a'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#3b3550'; g.lineWidth = 5; g.lineCap = g.lineJoin = 'round';
      for (let r = 0; r < 4; r++) { g.beginPath(); for (let x = 24; x < (r === 3 ? 130 : 226); x += 5) g.lineTo(x, 46 + r * 33 + 8 * Math.sin(x * 0.55 + r) * Math.sin(x * 0.17 + 2 * r)); g.stroke(); }
      g.fillStyle = '#3b3550'; g.font = 'italic 700 78px Georgia, serif'; g.fillText('M.', 146, 226); const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.17), new THREE.MeshStandardMaterial({ map, roughness: 0.9 })); m.position.set(0.18, BENCH_TOP - 0.13, 0.549); m.rotation.z = -0.06; m.receiveShadow = true; this.scene.add(m); return m;
    })(); if (this.memo) this.memo.visible = yes;
  }
  /** Wax could go on it, and it is still bare. */
  get dry() { return !!this.story?.tools.wax && this.board.choice.wax !== 1; }
  showHint() {
    const r = this.rub, hold = matchMedia('(hover: hover)').matches ? 'Hold the mouse button on the board' : 'Put a finger on the board', teach = this.show.teaching;
    if (!this.below) this.ui.hint.textContent = !this.atBench ? 'Drag to look around. Press things.' : this.dry && !r ? 'The board is bare. Press Wax it, or tap Lily and she shows you how.' : 'Drag parts onto the board. Drag the room to look around.';
    this.ui.waxing(r && { cells: this.wax.cells, n: this.wax.n, showing: teach, head: teach ? 'Watch Lily' : this.wax.n ? 'Keep rubbing' : 'Wax the board', text: teach ? 'Press the wax down, then rub back and forth. The chalky board turns shiny.' : `${hold} and rub back and forth, from nose to tail, until every bar is full.${this.show.on ? '' : ' Stuck? Tap Lily.'}` });
    this.wax.dull.value = r ? 1 : 0; if (this.block) this.block.visible = !!r;
  }
  /** Wax in his hand: every stretch of the board has to be rubbed until it shines. Then it is faster on the snow, for as long as it stays on. */
  rubIn(quiet = false) {
    this.go(BENCH); this.ask(false); this.rub ??= { idle: 0, z: this.wax.driest(), x: 0 };
    this.yawTo = this.yaw + Math.atan2(Math.sin(FACING - this.yaw), Math.cos(FACING - this.yaw)); this.tiltTo = 0.62; // its top to him
    this.block ??= (() => { const b = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.034, 0.095), new THREE.MeshStandardMaterial({ color: '#ffd76b', roughness: 0.35, emissive: '#6b4a10', emissiveIntensity: 0.35 })); b.castShadow = true; this.scene.add(b); return b; })();
    this.blockAt(0, this.rub.z); this.showHint(); if (!quiet) this.tell('Get it nice and wet, then rub until it shines.', 'smug', 'Talk');
  }
  stopWaxing() { this.show.stop(); this.rub = null; this.spin = null; this.showHint(); }
  /** The block on the board, `x` across and `z` along it; over what is screwed on there it is lifted a little. */
  blockAt(x, z) { const { tip } = this.board, up = 0.035 * Math.max(0, 1 - Math.abs(Math.abs(z) - 0.28) / 0.09); tip.updateWorldMatrix(true, false); tip.localToWorld(this.block.position.set(x, 0.034 + up, z)); tip.getWorldQuaternion(this.block.quaternion); }
  /** Where the pointer is on the board, as { x, z } in its own metres: forgiving, because it is a thin thing to hit. Null if it is not near it. */
  onDeck(x, y) {
    const { tip } = this.board; tip.updateWorldMatrix(true, false); const a = this.screen(tip.localToWorld(_w.set(0, 0.02, -0.7))).clone(), b = this.screen(tip.localToWorld(_w.set(0, 0.02, 0.7))), dx = b.x - a.x, dy = b.y - a.y, long = Math.hypot(dx, dy) || 1;
    const u = ((x - a.x) * dx + (y - a.y) * dy) / (long * long), off = ((x - a.x) * dy - (y - a.y) * dx) / long; if (Math.abs(off) > 70 || u < -0.14 || u > 1.14) return null;
    return { x: THREE.MathUtils.clamp(off / long * 1.4, -0.07, 0.07), z: THREE.MathUtils.clamp(-0.7 + 1.4 * u, -0.74, 0.74) };
  }
  rubbed(fresh) {
    const r = this.rub, at = this.onDeck(this.pointer.x, this.pointer.y); r.idle = 0; this.quiet = 0; if (!at) { r.off = true; return; }
    const from = fresh || r.off ? at : r; r.off = false; r.mine = true; this.blockAt(at.x, at.z); this.waxed(from.z, at.z, Math.abs(at.x - from.x)); if (this.rub) Object.assign(r, at);
  }
  /** A rub of the block along the board, his or hers. */
  waxed(from, to, side) {
    const { wax } = this, was = Math.floor(wax.n * 60); wax.rub(from, to, side); this.scraped = (this.scraped ?? 0) + Math.abs(to - from) + side;
    if (this.scraped > 0.22) { this.scraped = 0; this.sound.rec('scrape', 0.12, 1.5 + 0.5 * wax.n); this.sound.rec('cloth', 0.2, 1.2); } if (Math.floor(wax.n * 60) !== was) this.showHint();
    if (!wax.done || !this.rub) return;
    this.show.done(); this.rub = null; this.spin = null; this.board.choose('wax', 1); this.story?.find('wax'); this.ui.marks.wax(1); this.sound.snap(0.5); this.showHint(); this.onChange(this.saved); this.tell('Look at that. I can see my face in it. Lucky board.', 'joy', 'Talk');
  }
  /** The block waits where it is driest, and rocks to and fro there until he takes it. If he has stopped before it was done, she notices. */
  waxing(dt) {
    const r = this.rub; if (!r || this.show.teaching) return; if (this.spin) { this.blockAt(r.x, r.z); return; }
    r.idle += dt; r.t = (r.t ?? 0) + dt; if (!r.mine || r.idle > 1.2) { r.z += (this.wax.driest(r.z) - r.z) * (1 - Math.exp(-5 * dt)); r.x *= Math.exp(-5 * dt); this.blockAt(r.x, THREE.MathUtils.clamp(r.z + (this.calm ? 0 : 0.075 * Math.sin(r.t * 5)), -0.74, 0.74)); } else this.blockAt(r.x, r.z);
    if (r.mine && !this.line && r.idle > 1.6 && !r.asked) { r.asked = true; this.tell('Did I say stop?', 'smug', 'Talk'); }
  }
  /** Asked for help: she comes over and does the first bit herself. */
  help() {
    if (this.show.on || this.slap.on || this.tale || this.held || !this.dry || !this.guide.mixer) return; this.ask(false);
    if (!this.atBench) { this.below = false; this.depth = 0; this.pan.jump(BENCH); this.arrive(); this.aim(); this.follow(); }
    this.rubIn(true); this.queue = []; this.hush(); this.show.start(); this.showHint(); this.say([SAY.SHOWN[this.helped ? 'again' : 'asked']]); this.helped = true;
  }
  showing() { this.say([SAY.SHOWN.rubbing]); this.showHint(); }
  shown(taught) { this.tiltTo = 0.62; if (taught && this.rub) this.say([SAY.SHOWN.over]); if (this.rub) this.rub.z = this.wax.driest(0.4); this.showHint(); }
  /** The button by her that asks for it: there for a while after she is tapped. */
  ask(yes) { this.asking = yes ? 9 : 0; this.ui.ask.hidden = !yes; }
  /** 0 bare to 1 waxed, all over. */
  shine(u) { if (this.board.deck) this.wax.coat(this.board.deck, this.board.tip); this.wax.fill(u); }
  /** From the very beginning, as if she had never met you. */
  startOver() { this.helped = false; this.stopWaxing(); this.restore(null); this.turnOf = {}; this.seen.clear(); if (this.ready) this.greet(); }

  // ---------------------------------------------------------------- the story
  /** Something is waiting to happen here: it does once she has said her piece and nobody is busy. */
  cue(id) {
    const want = this.wanted; if (want) { if (!this.ready || this.slap.on || !this.guide.mixer) return; this.wanted = null; this.perform(want); return; }
    if (this.tale || !this.story || !this.ready || this.line || this.queue.length || this.quiet < 3 || this.held || this.rub || this.show.on || this.roam || this.pan.moving || this.slap.on || this.dressing || this.tuned || (SAY.VISIT[id] && !this.seen.has(id)) || (this.guide.spot?.idle && !this.guide.spot.idle(this.guide.landed))) return;
    const scene = this.story.waiting(id); if (scene) this.perform(scene);
  }
  /** What there is to do next in the story, pressed, on its block or (with something for her) on Lily herself: he does it, or goes where it is. */
  progress() {
    const q = this.quests()?.next; if (!q || !this.ready || !this.guide.mixer || this.slap.on || this.tale || this.wanted || this.held || this.dressing || this.tuned || this.show.on) return false;
    if (q.scene) { this.wanted = SCENES.find((s) => s.id === q.scene); return true; }
    if (q.wax) { if (!this.rub) this.rubIn(); return true; }
    if (q.set || q.pick) { this.go(BENCH); if (q.set) this.ui.choose(...q.set); else this.ui.point(q.pick); return true; }
    this.onRide(); return true;
  }
  /** Play a scene, now. What she was in the middle of explaining comes after it. */
  perform(scene) {
    this.stopWaxing(); this.ask(false); this.breakOff(); this.letGo(); this.drop(); this.press = this.spin = null; if (this.dressing || this.tuned) return;
    const down = scene.where === 'basement', i = down ? BENCH : AREAS.findIndex((a) => a.id === scene.where), after = this.waiting; this.below = down; this.depth = down ? 1 : 0;
    if (this.pan.at !== i || this.pan.moving) { this.pan.jump(i); this.arrive(); this.follow(); } if (down) { this.arrive(); this.follow(); }
    this.seen.add(scene.where); this.queue = []; this.hush(); this.guide.stay(scene.her ? { ...scene.her } : true); this.stage = this.bays.find((b) => b.id === scene.where); this.stage?.pause?.(true); this.ui.root.classList.add('telling'); const lab = this;
    if (BRINGS.includes(scene.id)) this.body.bringing = scene.id; this.body.enter(this.bays.find((b) => b.id === scene.where)?.scene ?? this.scene, AREAS[i].x); if (scene.id === 'punished') this.oil.whole(true); this.desk.enter(this.stage?.scene ?? this.scene, AREAS[i].x); this.desk.sign = this.call('[@]'); if (scene.acts) this.endact.enter(this.stage?.scene ?? this.scene, AREAS[i].x, down);
    const words = (l) => (scene.fill && this.story ? [scene.fill(l[0], this.story.save.progress), ...l.slice(1)] : l);
    this.tale = new Telling(scene, {
      get line() { return lab.line; }, say: (line) => this.say([words(line)]), face: (mood) => { this.guide.mood = mood; }, fork: (what) => (what === 'sussy' ? (this.story?.sussy === false ? 'off' : 'on') : this.story?.bag ?? 'none'), act: (name) => { if (scene.acts) this.endact.act(name); else if (MISSIONS.includes(scene)) { this.desk.act(name); this.stage?.lid?.(name === 'loo' || name === 'scrub'); } else if (['late', 'door', 'home', 'black'].includes(name)) this.late(name); else this.body.act(name); }, game: (spec, done) => { if (spec) this.playing.start(spec, (how) => { this.hush(); done(how); }); else this.playing.stop(); }, wet: () => this.squirt(), ice: () => this.glass.ice(), whistle: () => { this.sound.tone(1500, 2500, 0.28, 0.12, 'sine'); this.sound.tone(2500, 1700, 0.34, 0.12, 'sine', 0.36); }, dark: () => { this.glass.stay('dark'); this.sound.tone(420, 40, 0.7, 0.14, 'sawtooth'); this.sound.rec('thud', 0.6, 0.6); }, pink: () => { this.glass.stay('pink'); this.buzz(6); }, light: () => { const was = this.glass.root.className; this.glass.clear(); if (was === 'dark') { this.sound.rec('clip', 0.6, 0.8); this.sound.tone(60, 380, 0.4, 0.08, 'sawtooth'); } this.buzzing = 0; }, move: (m) => { Object.assign(this.guide.staying, m); this.guide.landed = 9; }, tap: () => { this.patted = 1.08; this.sound.rec('clip', 0.7, 1.5); this.sound.rec('metal', 0.25, 2.1); }, tongue: () => { this.story?.put({ tongue: true }); this.sound.rec('pop', 0.8, 0.8); }, laugh: () => { this.guide.mood = 'joy'; [420, 455, 400, 365].forEach((hz, n) => this.sound.tone(hz, hz * 0.9, 0.1, 0.07, 'triangle', 0.09 + 0.13 * n)); }, pose: (s) => { this.guide.staying.stance = s; }, music: (on) => { this.silent = !on; if (!on) this.sound.rec('needle', 0.8, 1.6); }, below: (text) => { this.scream.show(text, 0); this.sound.mmf(); }, hum: () => this.sound.hum(), pat: () => { this.patted = 0; for (const d of [0.15, 0.55, 0.95]) this.sound.rec('cloth', 0.45, 1.3, d); },
      yell: (text, loud) => { if (loud) this.hush(); this.scream.show(text, loud); this.sound.yell(loud); if (loud) this.body.pain = 0.55 + 0.25 * loud; }, ask: (o) => { if (o) this.scream.hide(); else this.hush(); this.choices.show(o?.length === 1 && this.story?.state.tongue ? [{ ...o[0], text: 'Thowwy, Lily.' }] : o); },
      eye: (name, fall, fast) => { const lift = (o) => (o && down ? { ...o, at: [o.at[0], o.at[1] + DEEP, o.at[2]], to: [o.to[0], o.to[1] + DEEP, o.to[2]], ...(o.tall && { tall: lift(o.tall) }) } : o), s = name && lift(scene.shots[name]); this.eye = s ? { ...s, dash: s.dash && lift(scene.shots[s.dash]), x: AREAS[i].x, fall, fast, t: 0 } : null; if (fall) { this.sound.rec('cloth', 0.3, 1.2); this.sound.rec('thud', 0.8, 0.8); } },
    }, (picked) => { this.story?.tell(scene.id, picked); this.curtain(); this.earned(); if (scene.id === 'ninth') this.story?.reach(11); if (scene.next) { if (scene.id === 'ninth') this.onChange(this.saved); this.perform(SCENES.find((s) => s.id === scene.next)); return; } if (scene.id === 'crank') { this.onChange(this.saved); this.rubIn(); } else if (BRINGS.includes(scene.id)) this.onChange(this.saved); else if (after.length && !scene.acts) this.say(after); });
  }
  curtain() { this.endact.leave(); this.silent = false; this.playing.stop(); this.desk.act(null); this.turned.tx = this.turned.ty = 0; this.roll = 0; this.buzzing = 0; this.absent = false; if (this.guide.loose && this.coming !== undefined) { this.coming = undefined; this.guide.stance = null; this.guide.sitDown(); } if (/dark|pink|late|black|fading|zap/.test(this.glass.root.className)) this.glass.clear(); this.body.act(null); this.scream.hide(); this.stage?.pause?.(false); this.stage = null; this.patted = undefined; for (const p of this.parts) if (p.nudge) { p.nudge = null; if (!p.socket) this.glide(p); } if (this.story?.told('punished') === undefined) this.oil.whole(true); this.tale = null; this.eye = null; this.guide.stay(false); this.ui.root.classList.remove('telling'); }
  /** His hands come down on the bench: what lies there jumps, and the lamp has had it. */
  slam() {
    this.sound.slap(); this.sound.rec('wood', 0.8, 0.7); this.sound.rec('thud', 0.8, 0.75); this.oil.smash(); this.bang = 0;
    for (const p of this.parts) if (!p.socket && p !== this.held) { p.nudge = Math.abs(p.model.position.x - AREAS[BENCH].x - 0.5) < 0.42 ? (p.model.position.x < AREAS[BENCH].x + 0.4 ? [-0.07, -0.08] : [0.05, -0.09]) : null; this.glide(p); }
  }
  /** She is left in the middle of it: it will be there again next time. */
  breakOff() { this.wanted = null; if (!this.tale) return; this.tale.stop(); this.curtain(); this.body.leave(); this.desk.leave(); this.glass.clear(); this.queue = []; this.hush(); this.zoom = 0; this.close = null; }
  /** Whatever is in the third drawer. Only the sound of it. */
  buzz(s) { this.buzzing = s; this.buzzed = 0; }
  /** The night he is back first: nobody there, no light on, and then her. */
  late(what) {
    this.absent = what === 'late' || what === 'door'; if (what === 'late' || what === 'black') this.glass.stay(what); if (what === 'late') { this.guide.getUp(); this.coming = null; } if (what === 'home') { this.coming = { t: 0 }; this.guide.play('Stomp', true); this.glass.clear(); this.sound.rec('click', 0.6, 0.8); }
    if (what === 'door') { this.sound.rec('wood', 0.7, 0.6); this.sound.rec('metal', 0.25, 0.7); [0.6, 1.0, 1.4].forEach((t, i) => this.sound.rec('wood', 0.3, 0.7 + 0.08 * (i % 2), t)); }
  }
  /** In by the door, as far as her stool, and there she stops. */
  walkIn(dt) {
    const c = this.coming, g = this.guide; if (!c || !g.loose || c.free) return; const { x, z } = g.home.position, a = [x + 2.1, z + 0.55], b = [x + 0.12, z + 0.5], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = Math.min(1, (c.t += dt) * 1.76 / l), p = g.group.position;
    p.x = a[0] + (b[0] - a[0]) * u; p.z = a[1] + (b[1] - a[1]) * u; const along = Math.atan2(b[0] - a[0], b[1] - a[1]), him = Math.atan2(this.camera.position.x - p.x, this.camera.position.z - p.z), to = u < 1 ? along : him; g.group.rotation.y = c.t <= dt ? along : g.group.rotation.y + Math.atan2(Math.sin(to - g.group.rotation.y), Math.cos(to - g.group.rotation.y)) * (1 - Math.exp(-8 * dt));
    if (Math.floor(c.t / 0.5) !== c.n && u < 1) { c.n = Math.floor(c.t / 0.5); this.sound.clunk(0.35); } if (u >= 1) g.stance = STANCES.home; g.watch = u < 1 ? null : this.camera.position;
  }
  /** The water bottle. */
  squirt() { this.glass.wet(); this.sound.rec('snow', 0.6, 1.8); this.sound.tone(1900, 500, 0.16, 0.05, 'sawtooth'); this.sound.rec('slap', 0.25, 1.6, 0.05); }
  /** Through his eyes. */
  see(dt) {
    const e = this.eye, tall = this.camera.aspect < 1, rate = this.calm ? 30 : e.slow ?? (e.fall || e.fast ? 13 : 5), k = 1 - Math.exp(-rate * dt); e.t += dt; this.zoom += (1 - this.zoom) * k;
    const dip = e.fall && !this.calm ? 0.07 * Math.exp(-7 * e.t) * Math.sin(24 * e.t) : this.bang !== undefined && !this.calm ? 0.02 * Math.exp(-8 * (this.bang += dt)) * Math.sin(55 * this.bang) : 0; // his knees hit the tiles, or his hands the bench
    if (this.patted < 1.3) { this.patted += dt; this.nod = this.calm ? 0 : -0.045 * Math.max(0, Math.sin(this.patted * 15.7)); } else this.nod = 0; const ow = this.calm ? 0 : 0.011 * this.body.pain, jx = ow * Math.sin(e.t * 71), jy = ow * Math.sin(e.t * 59 + 1) + this.nod;
    const own = tall && e.tall, at = (own || e).at; let to = (own || e).to; _v.set(e.x + at[0] + jx, at[1] + dip + jy, at[2] + (tall && !own ? 0.7 : 0)); const l = this.turned, lk = 1 - Math.exp(-14 * dt); l.x += (l.tx - l.x) * lk; l.y += (l.ty - l.y) * lk; if (e.dash) { const n = e.dash.at, u = this.dash ?? 0, w = u * u * (3 - 2 * u); _v.lerp(new THREE.Vector3(e.x + n[0], n[1] + (this.calm ? 0 : 0.035 * Math.abs(Math.sin(u * 22))), n[2]), u); to = to.map((v, q) => v + (e.dash.to[q] - v) * w); } _w.set(e.x + to[0] - jx + 0.95 * l.x, to[1] + dip + 0.6 * jy + 0.7 * l.y, to[2]);
    if (!this.close) this.close = { from: _v.clone(), at: _w.clone() }; else { this.close.from.lerp(_v, k); this.close.at.lerp(_w, k); }
    this.close.fov = own?.fov ?? (tall ? 62 : 50);
  }

  // ---------------------------------------------------------------- talking
  greet() { if (!this.snapped) this.say(SAY.HELLO); } // someone with a board half built has heard it

  /** Queue lines, replacing whatever was waiting. */
  say(lines) { this.queue = [...lines]; this.line = null; this.next(true); }
  tell(...line) { this.say([line]); }
  /** The next line of a list that gets used over and over. */
  turn(key, list) { const i = this.turnOf[key] ?? 0; this.turnOf[key] = (i + 1) % list.length; return list[i]; }

  next(fresh = false) {
    if (this.tale?.asking) return;       // it is his turn
    this.quiet = 0;
    if (!fresh && this.line && this.line.shown < this.line.text.length) { this.line.shown = this.line.text.length; return; } // first press finishes the sentence
    const l = this.queue.shift();
    if (!l) { if (!fresh) this.hush(); return; }
    const [text, mood = 'content', body = 'Talk'] = l;
    this.now = l;
    this.line = { text: this.call(text.replace(/\*/g, '')), shown: 0, wait: 0 };
    this.ui.setWho(l[3]); if (!l[3]) { this.guide.mood = faceFor(mood, text); this.guide.play(body); } // somebody else, out of sight
    this.ui.setMore(this.queue.length > 0);
  }

  hush() { this.line = null; this.ui.bubble(null); this.guide.mood = 'content'; this.guide.talking = false; if (this.guide.name !== 'Flip' && !this.slap.on) this.guide.play('Idle'); }

  speak(dt) {
    const l = this.line, g = this.guide;
    if (!l) {
      g.talking = false;
      this.quiet += dt;
      if (this.quiet > (this.jukebox?.playing ? 70 : 22) && !this.held) this.say([this.turn('quiet', SAY.QUIET)]);
      return;
    }
    const before = Math.floor(l.shown);
    l.shown = Math.min(l.text.length, l.shown + dt * 42);
    g.talking = l.shown < l.text.length;
    if (g.talking && Math.floor(l.shown / 3) !== Math.floor(before / 3)) this.sound.voice();
    if (!g.talking && !this.tale?.asking) {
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
    if (this.slap.on || this.tale || this.show.on) return; if (this.rub) return this.help(); if (this.quests()?.next?.scene && this.progress()) return; // he has something for her
    if (this.dry) this.ask(true);
    const p = (this.poked ??= { n: 0, at: -99 });
    if (this.time - p.at > 7) p.n = 0;
    p.at = this.time;
    const n = ++p.n, line = SAY.POKED_COUNT[n] ?? (n > 9 ? this.turn('short', SAY.POKED_SHORT) : n > 3 ? SAY.POKED_LOTS[n - 4] : this.turn('poked', SAY.POKED));
    const back = this.waiting;
    if (n >= SAY.ENOUGH) { p.n = 0; this.slap.start(back); this.say([line]); return; }
    this.aside(line);
    this.glare = 2.5;
    if (this.staring) this.staring.rest = Math.max(this.staring.rest, 3);
  }

  /** The pointer resting on her face: she notices, looks back, and has something to say about it. */
  stare(dt) {
    const g = this.guide, st = (this.staring ??= { t: 0, rest: 0, said: 0 });
    if (!g.head) return;
    if (this.glare > 0) { this.glare -= dt; if (!this.held) g.watch = this.glare > 0 ? this.camera.position : null; }
    const c = this.screen(g.headPoint(_w)), r = this.size.h / this.camera.getFilmHeight() * this.camera.getFocalLength() / this.camera.position.distanceTo(_w) * 0.19; // px
    const on = !this.held && !this.spin && !this.tuned && Math.hypot(this.pointer.x - c.x, this.pointer.y - c.y - r * 0.35) < r * (st.t ? 1.25 : 1);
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
    const there = this.parts.filter((p) => p.model.visible), hit = this.ray.intersectObjects(there.map((p) => p.model), true)[0];
    if (hit) for (const p of there) { let o = hit.object; while (o) { if (o === p.model) return p; o = o.parent; } }
    let best = null, near = GRAB_PX;
    for (const p of there) { const s = this.screen(this.centreOf(p, _w)), d = Math.hypot(s.x - x, s.y - y); if (d < near) { near = d; best = p; } }
    return best;
  }

  down(e) {
    if (e.button || this.slap.on) return;
    this.sound.wake();
    if (this.tale) return this.next();
    this.pointer.set(e.clientX, e.clientY); if (this.sorter.on) return this.sorter.down(e);
    if (this.dressing) { this.dressing.fingers.set(e.pointerId, [e.clientX, e.clientY]); this.spin = { x: e.clientX, y: e.clientY }; return; } if (this.tuned) return;
    if (this.rub && !(this.onLily(e.clientX, e.clientY) && !this.show.on) && this.onDeck(e.clientX, e.clientY)) { this.show.done(); this.finger = e.pointerId; this.spin = { x: e.clientX, y: e.clientY }; this.rubbed(true); return; } if (this.show.teaching) return;
    const part = this.pick(e.clientX, e.clientY);
    if (!part) {
      const at = [e.clientX, e.clientY], lily = this.onLily(...at);
      this.finger = e.pointerId;
      if (!lily && this.onBoard(...at)) { this.spin = { x: at[0], y: at[1] }; return; }
      this.press = { at, lily, thing: lily ? null : this.thing(...at) };
      this.roam = { x: at[0], t: e.timeStamp }; if (!this.below) this.pan.grab();
      return;
    }
    this.quiet = 0; this.peek = null;
    if (part.shut) { this.peek = { part, t: 3.5 }; part.pop = 0.6; this.sound.tick(); return; } // not his yet: only what it takes
    this.held = part; if (part.fresh) { this.deeds.seen(part.id); this.locks(); } document.body.classList.add('lab-holding');
    part.was = part.socket;
    this.detach(part);
    this.heldPos = part.model.position.clone();
    this.sound.lift();
    this.ui.tag(part.def);
  }

  move(e) {
    if (this.sorter.on) return this.sorter.move(e);
    if (this.roam && e.pointerId !== this.finger) return; // a second finger does not pull it about
    this.pointer.set(e.clientX, e.clientY); if (this.dressing) this.dressing.hover = e.pointerType === 'mouse' && e.target === this.renderer.domElement;
    if (this.roam) {
      const dt = (e.timeStamp - this.roam.t) / 1000;
      const dx = (this.roam.x - e.clientX) * this.perPx * REACH; if (this.below) this.slide(dx * 1.8); else this.pan.drag(dx, dt);
      this.roam.x = e.clientX; this.roam.t = e.timeStamp; this.quiet = 0;
      return;
    }
    if (!this.spin) return;
    if (this.dressing) { // one finger turns her and goes up and down her, two bring her closer
      const d = this.dressing, f = d.fingers, gap = () => { const [a, b] = [...f.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); }; if (!f.has(e.pointerId)) return;
      if (f.size === 2) { const was = gap(); f.set(e.pointerId, [e.clientX, e.clientY]); const [a, b] = [...f.values()]; this.lean(was / Math.max(20, gap()), (a[1] + b[1]) / 2); return; }
      const [x, y] = f.get(e.pointerId); f.set(e.pointerId, [e.clientX, e.clientY]); d.turn += (e.clientX - x) * 0.012; d.idle = -2.5; const dy = e.clientY - y; if (dy && (d.y !== null || Math.abs(e.clientY - this.spin.y) > 12)) this.rise(dy / this.size.h * this.tallAt(d.far ?? this.aimed[1])); return;
    }
    if (this.rub) { this.rubbed(); return; }
    this.yawTo += (e.clientX - this.spin.x) * 0.008;
    this.tiltTo = THREE.MathUtils.clamp(this.tiltTo + (e.clientY - this.spin.y) * 0.006, -0.75, 0.75);
    this.spin = { x: e.clientX, y: e.clientY };
    this.quiet = 0;
  }

  up(e) {
    if (this.sorter.on) return this.sorter.up(e);
    if (this.dressing) { this.dressing.fingers.delete(e.pointerId); if (!this.dressing.fingers.size) this.spin = null; return; }
    if (this.roam && e.pointerId !== this.finger) return;
    const p = this.press;
    this.letGo(this.roam && e.timeStamp - this.roam.t > 90);
    if (p && e.type === 'pointerup' && Math.hypot(e.clientX - p.at[0], e.clientY - p.at[1]) < 8) { if (p.lily) this.poke(); else if (p.thing) this.touch(p.thing); } // a click, not a drag
    const dy = p && e.type === 'pointerup' ? e.clientY - p.at[1] : 0; if (Math.abs(dy) > 80 && Math.abs(dy) > 1.5 * Math.abs(e.clientX - p.at[0])) this.dive(dy < 0); // pulled up like a page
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
    this.held = null; document.body.classList.remove('lab-holding');
    this.guide.watch = null;
    this.ui.tag(null);
    this.glide(part);
    if (this.near) this.attach(part, this.near);
    else {
      const moved = this.heldPos.distanceTo(part.model.position) > 0.12 && part.model.position.distanceTo(part.home.pos) > 0.3;
      if (moved && !part.was) this.say([SAY.MISSED[part.def.fits[0]]]);
      this.sendHome(part.top?.part); this.ui.menu.fill();
      const n = DRAWERS.findIndex((d) => d.id === part.def.drawer); if (n !== this.drawer) { this.drawer = n; this.ui.setDrawer(n); } // it goes back where it lives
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
    const second = part.id === 'wing' && this.parts.filter((p) => p.id === 'wing' && p.socket).length === 2;
    const line = second ? null : Array.isArray(list) ? list : list?.[socket.id];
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
    this.ui.setStats(s); this.ui.menu.fill();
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
    if (part.socket) { hand(part, part.def, this.board.root(part.socket)); this.socketPose(part.socket, _v, _q); } else { hand(part, part.def, null); _v.copy(part.home.pos); if (part.nudge) { _v.x += part.nudge[0]; _v.z += part.nudge[1]; } _q.copy(part.home.quat); }
    part.model.position.lerpVectors(part.from.pos, _v, k);
    if (!part.socket) part.model.position.y += 0.12 * Math.sin(Math.PI * part.t);
    part.model.quaternion.slerpQuaternions(part.from.quat, _q, k);
    if (part.t >= 1 && part.socket && !part.landed) this.land(part);
    if (part.t >= 1 && !part.socket) part.model.position.copy(_v);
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
    if (!this.slap.on) this.look(dt);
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
    this.stow(); if (this.peek && (this.peek.t -= dt) < 0) this.peek = null;

    this.sorter.update(dt); this.ui.menu.update(this.renderer);
    const free = !this.sorter.on && !this.held && !this.spin && !this.roam && !this.slap.on && !this.dressing && !this.tuned && !this.tale, over = free ? this.pick(this.pointer.x, this.pointer.y) : null;
    const thing = free && !over && !this.pan.moving ? this.hover() : null;
    this.renderer.domElement.style.cursor = this.tale ? 'default' : this.held || this.spin || this.roam ? 'grabbing' : thing ? 'pointer' : 'grab';
    const shown = over ?? this.peek?.part; if (!this.held) this.ui.tag(shown ? this.about(shown) : thing); if (over?.fresh && over !== this.newest) { this.newest = over; this.deeds.seen(over.id); this.locks(); }
    if (thing) this.ui.moveTag(_s.set(this.pointer.x, this.pointer.y, 0), this.size);
    const tagged = this.held ?? shown;
    if (tagged) this.ui.moveTag(this.screen(this.centreOf(tagged, _w)), this.size);
    for (const p of this.parts) {
      p.pop = Math.max(0, (p.pop ?? 0) - dt * 5);
      p.big = (p.big ?? 0) + (((p === over ? 1 : 0)) - (p.big ?? 0)) * (1 - Math.exp(-14 * dt));
      p.model.scale.setScalar(1 + 0.07 * p.big + 0.14 * Math.sin(Math.PI * p.pop));
      if (p.slosh) this.water(p, dt); if (p.model.visible && !p.shut && !this.calm) { if (p.spin) p.spin.rotation.z += dt * (p === over || p === this.held ? 14 : 0.8); if (p.id === 'gyro') p.wheel.rotation.y += dt * (p === over || p === this.held ? 16 : 3); if (p.id === 'flywheel') p.wheel.rotation.x += dt * (p === over || p === this.held ? 10 : 0); }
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

    if (this.slap.on) this.slap.update(dt); else if (this.tale) { this.quiet = 0; this.tale.update(dt); this.walkIn(dt); } else if (!this.show.on) this.stare(dt); this.show.update(dt); if (this.asking > 0 && (this.asking -= dt) <= 0) this.ask(false);
    this.scream.update(dt); this.body.update(dt, this.camera); this.endact.update(dt, this.camera, this.playing.game && this.playing.kind === 'mash' ? this.playing.game.u : undefined); this.desk.update(dt, this.camera); if (this.tale) { const m = this.playing.game; if (m && this.playing.kind === 'mash') this.desk.u = m.u; if (m && this.playing.kind === 'beat') this.desk.shine = m.shine; this.desk.note = m && (this.playing.kind === 'hold' || this.playing.kind === 'sneak') ? m : null; if (m && this.playing.kind === 'tap') this.desk.press(this.playing.part, m.u); this.dash = m && (this.playing.kind === 'run' || (this.playing.kind === 'sneak' && this.endact.on)) ? m.u : 0; if (m && this.playing.kind === 'still') { this.turned.x = this.turned.tx = 0.22 * m.x; this.roll = 0.16 * m.x; } else this.roll = 0; this.playing.update(dt); } if (this.buzzing > 0 && (this.buzzing -= dt) > 0 && (this.buzzed -= dt) <= 0) { this.buzzed = 0.42; this.sound.tone(92, 96, 0.34, 0.09, 'sawtooth'); this.sound.tone(184, 190, 0.34, 0.03, 'square'); } this.glass.update(dt); if (this.oil.update(dt, this.time)) this.sound.glass();
    this.guide.update(dt); this.endact.held();
    this.speak(dt);
    const face = this.screen(this.guide.headPoint(_w));
    this.ui.moveBubble(face, this.size, this.dressing || this.tuned ? 2 : this.line && this.now?.[3] ? -1 : face.x < 0 ? -1 : face.x > this.size.w ? 1 : 0);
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

  /** One area after another onto the same picture: they share its depth, but not each other's light. */
  render() {
    Weather.indoors();
    const r = this.renderer, was = r.autoClear;
    this.sight.setFromProjectionMatrix(_m.multiplyMatrices(this.camera.projectionMatrix, this.camera.matrixWorldInverse));
    const scenes = [...(this.sight.intersectsBox(this.home) ? [this.scene] : []), ...this.bays.filter((b) => this.sight.intersectsBox(b.box) && (b !== this.cellar || this.depth > 0)).map((b) => b.scene)];
    if (!scenes.length) scenes.push(this.scene);
    this.lookRound(scenes);
    this.post.render(null, this.camera, null, 0, { reach: 0.32, dark: 0.95, lamplit: true, paint: () => scenes.forEach((s, i) => { s.background = i ? null : AIR; r.autoClear = !i; r.render(s, this.camera); }) });
    r.autoClear = was;
  }

  /** What the brass, the enamel and the varnish mirror: each room taken once, from its middle, when it is first seen. She is not in it. */
  lookRound(scenes) {
    if (!this.ready) return;
    for (const s of scenes) {
      const a = s.userData.around ??= new Around(96); if (a.on) continue;
      const b = this.bays.find((b) => b.scene === s), q = b?.room ?? { x: 0, y: 0, half: 3.7, back: -2.3, top: 3.05 }, at = _v.set(q.x, q.y + 1.35, b === this.cellar ? -2 : 0.7);
      if (a.step(this.renderer, s, at, { hide: [this.guide.group], behind: DIM })) reflect(s, a, at, { min: _w.set(q.x - q.half, q.y, q.back), max: new THREE.Vector3(q.x + q.half, q.top, 3.6) });
      return; // one side of one room a frame
    }
  }
}
