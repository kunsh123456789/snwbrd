import * as THREE from 'three';
import { initPhysics, PhysicsWorld } from './physics/PhysicsWorld.js';
import { Slope } from './sim/Slope.js';
import { SnowMap, SNOW_MODES } from './sim/SnowMap.js';
import { Rider } from './sim/Rider.js';
import { Terrain } from './sim/Terrain.js';
import { Obstacles } from './sim/Obstacles.js';
import { Input } from './core/Input.js';
import { Loop } from './core/Loop.js';
import { Look } from './core/Look.js';
import { Chatter, ChatterBox } from './core/Chatter.js';
import { Naming } from './core/naming.js';
import { SceneRenderer, VILLAGE_SUN } from './render/Scene.js';
import { RiderView } from './render/RiderView.js';
import { Things } from './render/Things.js';
import { CameraRig } from './render/CameraRig.js';
import { ForceDebug } from './render/ForceDebug.js';
import { SnowFX } from './render/SnowFX.js';
import { Lab } from './lab/Lab.js';
import { Bumps } from './sim/Bumps.js';
import { Rails } from './render/Rails.js';
import { Resort } from './resort/Resort.js';
import { RUNS, FIRST, TERRACE } from './resort/runs.js';
import { SEAM } from './resort/Yard.js';
import { inside } from './resort/walls.js';
import { BOOSTS } from './resort/land.js';
import { stripAt } from './resort/park.js';
import { START, BUMPS } from './config.js';
import { account } from './core/account.js';
import { Save } from './core/Save.js';
import { TitleMenu } from './title/TitleMenu.js';
import { Intro } from './intro/Intro.js';
import { Bubbles } from './resort/people/Bubbles.js';
import { wardrobe } from './wardrobe/Wardrobe.js';
import { painted } from './wardrobe/painted.js';
import { Locker } from './wardrobe/Locker.js';
import { tidyLook } from './wardrobe/styles.js';
import { SnowSound } from './sound/SnowSound.js';
import { Effects, buttons } from './sound/Effects.js';
import { RideMoments, FootMoments, CountMoments, Mumble, OtherFeet, banked, chime, pitch, shove, smash, boost, stomp } from './sound/moments.js';
import { RunScore } from './run/RunScore.js';
import { RunSheet } from './run/RunSheet.js';
import { Music } from './sound/Music.js';
import { VillageSound } from './sound/VillageSound.js';
import { Tricks } from './tricks/Tricks.js';
import * as MOVES from './tricks/moves.js';
import { TrickHUD } from './tricks/TrickHUD.js';
import { GOOD, WILD_LANDED, SKETCHY } from './tricks/lines.js';
import { Finale } from './movie/Finale.js';
import './shards.css'; // last: it goes over what the parts bring themselves
// Example attachment, not mounted by default:
// import { Thruster } from './attachments/examples/Thruster.js';

const save = new Save(), naming = new Naming();
await initPhysics();

const physics = new PhysicsWorld();
const slope = new Slope(physics);
const snowMap = new SnowMap(slope.cfg);
physics.slope = slope; // what the board looks up the snow under it with
physics.snow = snowMap;
const terrain = new Terrain(slope.cfg);
snowMap.patches = terrain.patches;
snowMap.setMode(snowMap.mode);
const bumps = physics.bumps = new Bumps(slope, BUMPS.on && save.settings.bumps, terrain);
const obstacles = new Obstacles(physics, slope, terrain, bumps);
const rider = new Rider(physics);
// rider.mount(new Thruster()); // hold E to fire

const gfx = new SceneRenderer(document.getElementById('game'), slope);
const things = new Things(gfx.scene, slope, terrain, bumps);
const rails = new Rails(gfx.scene, slope, terrain, bumps);
const riderView = new RiderView(rider);
gfx.scene.add(riderView.group);
const tricks = riderView.tricks = new Tricks(rider, { on: (what, v) => trickNews(what, v) }), trickHud = new TrickHUD(save.progress.best);
const snowSound = new SnowSound(), villageSound = new VillageSound(snowSound), fx = new Effects(snowSound), music = new Music(snowSound);
buttons(fx, (b) => b.closest('.dyes, .styles')); // the locker's own have the sound of what they put on
const score = new RunScore(); // of the ride down she is on
let crossed = false;          // over the finish line, not yet down
let boast = 0;                // s before she has something to say about her riding again
function trickNews(what, v) {
  if (what === 'sketchy') { sketchy = true; riderView.anim?.play('Wobble'); }
  if (what === 'landed') fx.all(stomp(v));
  if (what === 'burst') { fx.all(shove(v)); if (!calmly.matches) cam.kick = Math.min(1, 0.3 + v / 6); place.fx.spray.burst(riderView.group, rider.state, 1.5 + v); }
  if (what === 'empty') fx.all(chime.empty());
  if (what !== 'banked') return;
  score.banked(v);
  const top = trickHud.banked(v); if (top) save.note({ best: v.score });
  fx.all(banked(v, top));
  const wild = v.items.some((i) => Object.values(MOVES.WILD).some((m) => m.name === i.name)), lines = v.sketchy ? SKETCHY : wild ? WILD_LANDED : v.score > 1800 ? GOOD : null;
  if (!v.sketchy && v.score > 1800 && riderView.anim) riderView.anim.party = 1.8;
  if (lines && boast <= 0 && !intro.on && !chatter.line) { chatter.say(...chatter.pick(lines)); boast = 14; }
}
// The ground she can ride: the hill, and the village at its foot (`yard`, made with the resort below). `place` is the one under her.
const hill = { slope, terrain, map: snowMap, bumps, fx: null };
let place = hill, yard = null;
const cam = new CameraRig(gfx.camera, riderView, (p) => place.bumps.above(p, rider.state.snow));
const snow = new SnowFX(gfx.scene, riderView, slope, gfx.renderer, gfx.sunOffset, snowMap, bumps);
hill.fx = snow;
const forces = new ForceDebug(gfx.scene, rider);
const input = new Input();
const look = new Look(gfx.renderer.domElement, () => !lab?.active && !resort.title && !(resort.active && (resort.ui.choosing || resort.dressing || results.on)) && !finale.on);
const hud = document.getElementById('hud');
// The title screen. Inside an embedded frame keys only arrive after a click; its buttons give that click.
const off = (b, go) => { b?.blur(); window.focus(); look.lock(); chatter.hush(); go(); };
const first = (b) => off(b, () => (resort.title ? resort.begin(() => dropIn(true)) : firstSlope())); // in one go from the title
/** The first time, to the first slope; once that is behind her, to the village. */
const play = async (b) => {
  if (!save.progress.introDone) await Promise.race([save.ready, new Promise((done) => setTimeout(done, 2500))]); // it may have been done on another computer
  if (!resort.title) return;
  if (save.progress.introDone) off(b, () => resort.begin()); else first(b);
};
const setting = {
  mouse: (v) => { look.speed = v; }, picture: (v) => gfx.setPicture(v), sound: (v) => { lab?.setSound(v); finale.sound.on = v; snowSound.set(v); },
  music: (v) => music.set(v), name: (v) => naming.set(v), painted: (v) => painted.set(v),
  bumps: (v) => { yard.bumps.on = bumps.on = v; },
};
const menu = new TitleMenu({
  save, onPlay: play, onFirst: () => first(), onSetting: (key, v) => { setting[key](v); still = 3; },
  onRestart: () => { save.restart(); resort.seenLab = false; lab?.startOver(); first(); },
  onLocker: () => locker.open({ onClose: () => menu.lockerButton.focus({ preventScroll: true }) }),
  onResume: (click) => { input.down.clear(); input.pressed.clear(); look.take(); finale.sound.ctx?.resume(); window.focus(); if (click && hadMouse) look.lock(); },
  onAgain: () => reset(), onLeave: () => resort.ui.fade(() => toVillage('finish')), onSkip: () => skipSlope(), onTitle: () => toTitle(),
  onRandomHill: () => { window.focus(); look.lock(); chatter.hush(); freeRide(); },
});
/** Back to the title from wherever you are. What you have done is kept; where she stood is not. */
function toTitle() {
  look.free();
  resort.ui.fade(() => { if (lab?.active) lab.leave(); offWanted = false; menu.refresh(); toVillage('title'); });
}
const locker = new Locker({ look: tidyLook(save.settings.look), say: (text, face) => chatter.say(text, face), onLook: (l) => { dressed(l); wardrobe.wear(l); save.set('look', l); } });
wardrobe.wear(save.settings.look);
let press = null;
gfx.renderer.domElement.addEventListener('pointerdown', (e) => { press = resort.title && !menu.sheetOpen ? [e.clientX, e.clientY] : null; });
window.addEventListener('pointerup', (e) => { if (press && resort.title && Math.hypot(e.clientX - press[0], e.clientY - press[1]) < 10 && resort.shot.hit(e.clientX, e.clientY)) resort.shot.poke(); press = null; });
window.addEventListener('pointermove', (e) => { if (resort.title) gfx.renderer.domElement.style.cursor = e.target === gfx.renderer.domElement && !menu.sheetOpen && resort.shot.hit(e.clientX, e.clientY) ? 'pointer' : ''; });
// Esc stops the game, wherever you are. With the mouse caught the browser keeps that key to itself and only lets the mouse go, which comes to the same.
let halt = false, hadMouse = false, still = 0; // `still`: pictures yet to be drawn of the frozen game
look.onLost = () => { hadMouse = halt = true; };
document.addEventListener('visibilitychange', () => { if (document.hidden) halt = true; });
window.addEventListener('resize', () => { still = 3; });
function pause() {
  halt = false;
  if (menu.paused || resort.title || locker.on || results.on || (resort.active && resort.ui.choosing)) return;
  const riding = !resort.active && !lab?.active && !finale.on && !intro.on;
  look.free(); input.down.clear(); finale.sound.ctx?.suspend(); still = 1;
  menu.pause({ run: riding && place === hill, away: riding, intro: intro.on });
}
window.addEventListener('pointerdown', () => window.focus());

let offWanted = false; // she has been told to take the board off, and is stopping to do it
function standOn(on) {
  if (place === on) return;
  place = on;
  physics.slope = on.slope; physics.snow = on.map; physics.bumps = on.bumps; // what the board looks up the snow under it with
  on.fx.airTime = 0; on.fx.field.prev = null;
}

function reset() {
  offWanted = crossed = false;
  tricks.reset();
  standOn(hill);
  rider.resetOnSlope(slope, START.position.x, START.position.z, START.heightAboveSurface);
  rider.updateState();
  riderView.update(1);
  cam.snap();
  snow.clear();
  score.start(run ? { id: run.id, name: run.name } : { name: 'Random hill' });
}
const intro = new Intro({ rider, tricks, camera: gfx.camera, say: (text, face) => chatter.say(text, face), onOver: () => save.note({ introDone: true }), onHome: () => { riding(false); finale.start(); }, onLeave: () => skipSlope() });
/** Past the first slope and the film at its foot, straight to the village. */
function skipSlope() {
  if (!intro.on || resort.ui.fading) return;
  save.note({ introDone: true });
  resort.ui.fade(() => { intro.stop(); chatter.hush(); toVillage('finish'); finale.settle(); });
}
/** How the game begins: straight to the top of an easy slope, and over the edge. */
function firstSlope() { resort.ui.fade(() => dropIn(false)); }
/** `flying`: she is in mid-leap already, so there is no stopping to look round. */
function dropIn(flying) { results.hide(); resort.leave(); riding(true); newHill(FIRST.seed, FIRST); finale.settle(false); intro.start(flying); look.take(); input.pressed.clear(); }
let run = null; // the marked run she is on, or null on a random hill

/** Make another hill and start at the top of it. The same number always gives the same hill. */
function newHill(seed = 1 + Math.floor(Math.random() * 9999), marked = null) {
  intro.stop(); finale.stop(); finale.settle();
  run = marked;
  terrain.generate(seed, run?.style);
  snowMap.patches = terrain.patches;
  snowMap.setMode(snowMap.mode);
  obstacles.rebuild();
  things.rebuild();
  rails.rebuild(run?.color);
  resort.newHill();
  reset();
}

// The workshop is its own scene; the slope waits, frozen, while it is open.
let lab = null;
function openLab() {
  lab ??= new Lab(gfx.renderer, { fx, call: (text) => naming.say(text), onRide: closeLab, saved: save.progress.board, sound: save.settings.sound, onChange: (board) => save.note({ board }), onSound: (on) => { save.set('sound', on); setting.sound(on); } });
  look.free();
  lab.enter();
  document.body.classList.remove('in-resort');
}
function closeLab() {
  lab.leave();
  input.pressed.clear();
  if (resort.active) resort.enter('lab'); // otherwise she rides on from where she was
}

// The village at the foot of the hill, in the same world as the hill.
const resort = new Resort({
  gfx,
  scene: gfx.scene, camera: gfx.camera, physics, look, hill, input, say: (text) => chatter.say(text),
  onRun: (r) => newHill(r.seed, r), onRide: () => { riding(true); reset(); }, onLab: () => { save.note({ seenLab: true }); openLab(); },
  onBoard: (position, heading, normal, speed, yaw, rush) => {
    score.cancel(); crossed = false;
    standOn(position.z > SEAM ? yard : hill);
    tricks.reset();
    rider.setOff(position.addScaledVector(normal, 0.03), heading, normal, speed, rush);
    riderView.update(1);
    if (rush) riderView.anim?.touchDown();
    cam.take(new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw)));
    riding(true);
    input.pressed.clear();
  },
});
yard = resort.yard;
yard.fx = new SnowFX(gfx.scene, riderView, yard.slope, gfx.renderer, VILLAGE_SUN, yard.map, yard.bumps, resort.trod);
yard.fx.snowfall.object.visible = false; // the hill's follows the camera everywhere
yard.fx.field.base.removeFromParent();
/** What happens at the bottom of the first slope. */
const finale = new Finale({
  scene: gfx.scene, camera: gfx.camera, resort, fx: yard.fx, say: (text, face) => chatter.say(text, face), hush: () => chatter.hush(), gone: () => save.progress.introDone,
  onEnd: () => resort.ui.fade(() => { finale.stop(); chatter.hush(); resort.enter('scene'); }),
});
finale.sound.fx = fx; finale.sound.applause = (loud) => { if (finale.sound.on) villageSound.clap(loud); };
cam.blocked = (x, y, z) => place === yard && inside(x, y - TERRACE.y, z, resort.walker.walls);
reset();

resort.riderAt = () => (place === yard ? { x: rider.state.position.x, z: rider.state.position.z - TERRACE.z } : null); // on her board in the village

/** On her board in the village: what she rides into breaks, and the strips throw her on. Before each step of the physics. */
let strip = -1, stripRest = 0;
function villageRide(dt) {
  const s = rider.state, at = { x: s.position.x, y: s.position.y - TERRACE.y - 0.1, z: s.position.z - TERRACE.z }, keep = resort.village.props.through(at, s.velocity, dt, true);
  if (keep < 1) rider.applyImpulse(new THREE.Vector3(s.velocity.x, 0, s.velocity.z).multiplyScalar((keep - 1) * s.mass));
  stripRest -= dt;
  const i = s.grounded ? stripAt(at.x, at.z) : -1; if (i === strip || (i >= 0 && stripRest > 0)) return;
  strip = i; if (i < 0 || rider.input.brake) return;
  const { rot } = BOOSTS[i], way = Math.sin(rot) * s.velocity.x + Math.cos(rot) * s.velocity.z, v = Math.hypot(s.velocity.x, s.velocity.z);
  if (v > 1 && way < 0.35 * v) return;                  // the wrong way over it, or across
  stripRest = 0.8; tricks.boost(); rider.rush = Math.max(rider.rush ?? 0, 3.2);
  resort.village.strips.hit(i); fx.all(boost()); if (!calmly.matches) cam.kick = 1; yard.fx.spray.burst(riderView.group, s, 7);
}
/** Somebody will have to pay for that. */
resort.village.props.on = (o, v, spec) => {
  const her = resort.active ? resort.walker.position : rider.state.position, speed = Math.hypot(v.x, v.z);
  fx.all(smash(spec.sound, speed)); heard.ride.quiet = 0.4;
  if (!resort.active && !calmly.matches) cam.kick = Math.max(cam.kick ?? 0, 0.25);
  if (resort.people.group.visible) resort.people.talk.broke(o.x, o.z);
  const { spray, field } = yard.fx, p = new THREE.Vector3(), q = new THREE.Vector3();
  for (let i = 0; i < 14 + (spec.snow ?? 0) * 2; i++) { const a = Math.random() * 6.283, out = Math.random() * 1.6; spray.spawn(p.set(o.x + Math.sin(a) * 0.4, her.y + Math.random() * spec.h * 0.8, o.z + TERRACE.z + Math.cos(a) * 0.4), q.set(Math.sin(a) * out + v.x * 0.55, 1 + Math.random() * 2.4, Math.cos(a) * out + v.z * 0.55), 0.04 + Math.random() * (spec.sound === 'snow' ? 0.3 : 0.14), 0.4 + Math.random() * 0.6); }
};

function riding(on) { riderView.group.visible = on; }
function hopOff() {
  offWanted = false; crossed = false;
  const done = score.done; score.cancel();
  tricks.reset();
  const s = rider.state, yaw = Math.atan2(cam.heading.x, cam.heading.z) + cam.yaw;
  riding(false);
  resort.hopOff(riderView.group.position, Math.atan2(s.lead.x, s.lead.z), yaw);
  if (done) { look.free(); input.pressed.clear(); document.body.classList.add('at-results'); results.show(done); }
}
/** Over the line at the bottom: the clock stops there, and once her last trick is down she pulls up by herself. */
function overTheLine() {
  crossed = true;
  if (!rider.state.grounded) return;
  tricks.bank(); crossed = false;
  const done = score.finish(score.id && save.progress.runs[score.id]);
  if (done.id) save.note({ runs: { ...save.progress.runs, [done.id]: done.keep } });
  offWanted = true;
}
const results = new RunSheet({
  onAgain: () => resort.ui.fade(() => { resort.leave(); riding(true); reset(); look.take(); }),
  onOther: () => { look.free(); resort.ui.choose(true); },
  onClose: () => { document.body.classList.remove('at-results'); input.pressed.clear(); window.focus(); },
});
function freeRide() { if (!resort.active) return; resort.leave(); riding(true); newHill(); }
function toVillage(where) {
  results.hide(); score.cancel();
  finale.stop();
  if (!run || (where === 'title' && run !== RUNS[0])) newHill(RUNS[0].seed, RUNS[0]); // the resort's own hill, not the random one
  riding(false);
  resort.enter(where);
}

/** Whatever happens once: she lands a trick, clips in, hits a tree; somebody speaks; a sheet of paper comes out. */
const heard = { ride: new RideMoments(), foot: new FootMoments(), count: new CountMoments(), lily: new Mumble(), others: new Mumble(), feet: new OtherFeet(), open: false, pips: 1, lesson: '' };
const FLAGS = { x: 22, z: 30 }, GUNS = [{ x: -17, z: -62 }, { x: 17, z: -62 }, { x: -26, z: -57 }]; // resort/Village.js
const calmly = matchMedia('(prefers-reduced-motion: reduce)');
let sketchy = false;          // she has just come down badly
/** The tree or rock beside her, if one is near. */
function beside() {
  const p = rider.state.position, along = slope.distanceAlong(p); let best = null, d = 4;
  for (const t of terrain.things) { const x = t.x - p.x, z = t.s - along; if (Math.abs(z) > 4 || Math.abs(x) > 4) continue; const q = Math.hypot(x, z) - 0.3 * t.size; if (q < d) { d = q; best = t; } }
  return best && { id: best, kind: best.kind, d, side: gfx.camera.matrixWorld.elements[0] * (best.x - p.x) > 0 ? 1 : -1 };
}
function hearMoments(dt) {
  music.update(menu.paused ? 'paused' : lab?.active ? 'lab' : finale.on ? (finale.i < 4 ? 'village' : 'none') : resort.active ? (resort.mode === 'lift' ? 'lift' : resort.room ? 'inside' : 'village') : 'ride');
  const open = !!(menu.sheetOpen || menu.paused || locker.on || resort.ui.choosing || results.on);
  if (open !== heard.open) { heard.open = open; if (locker.on) fx.play({ name: 'locker', gain: 0.5 }); else if (!results.on) fx.play({ name: 'paper', gain: 0.35, rate: open ? 1 : 1.2 }); }
  fx.all(heard.count.update(results));
  if (menu.paused || lab?.active) return;
  const riding = !resort.active && !finale.on && !intro.waiting;
  fx.all(heard.ride.update(dt, riding ? { state: rider.state, ollie: rider.control.ollieTimer } : null, tricks, riding && place === hill ? beside() : null, sketchy)); sketchy = false;
  fx.all(heard.foot.update(resort.active && !resort.title ? resort.walker : null));
  if (tricks.pips > heard.pips && riding) fx.all(chime.pip()); heard.pips = tricks.pips;
  const l = intro.lessons, done = `${l.i}:${l.done.filter((d) => d >= 1).length}:${l.learnt}`;
  if (intro.on && riding && done !== heard.lesson && l.done.some((d) => d >= 1)) fx.all(l.learnt ? chime.learnt() : chime.step()); heard.lesson = done;
  if (heard.lily.update(chatter.line)) fx.play({ name: 'voice', gain: 0.045, hz: 330 + 110 * Math.random() });
  const here = resort.active ? resort.walker.position : riderView.group.position, at = { x: here.x, z: here.z - TERRACE.z }, folk = resort.people.stroll.people, out = resort.people.group.visible && !resort.room;
  let who = null, near = 14; if (out) for (const p of folk) if (p.saying) { const d = Math.hypot(p.x - at.x, p.z - at.z); if (d < near) { near = d; who = p; } }
  if (heard.others.update(who?.saying ?? null)) fx.play({ name: 'voice', gain: 0.07 * (1 - near / 14), hz: pitch(who.who.id) * (0.9 + 0.25 * Math.random()) });
  if (out && !resort.title) { _ear.setFromMatrixColumn(gfx.camera.matrixWorld, 0); fx.all(heard.feet.update(dt, folk, at, _ear)); }
}
/** Something put on, or taken off. */
function dressed(l) {
  const was = save.settings.look ?? {}, key = Object.keys(l).find((k) => l[k] !== was[k]) ?? '';
  fx.all(key.startsWith('board') ? [{ name: 'catch', gain: 0.45, rate: 0.8 }] : key.startsWith('hair') ? [{ name: 'cloth', gain: 0.2, rate: 1.5 }] : [{ name: 'cloth', gain: 0.5 }, ...(/jacket|coat|top/.test(key) ? [{ name: 'zip', gain: 0.3, delay: 0.22 }] : [])]);
}

/** The village as she hears it, on foot or gliding through it, and her steps. */
const _ear = new THREE.Vector3(), CELLAR = { at: { x: 0, z: 300 }, right: { x: 1, z: 0 }, spots: {}, room: { name: 'the lab' } }; // only the wind, through the wall
function hearVillage() {
  if (lab?.active && !menu.paused) return villageSound.update(CELLAR, null);
  if (menu.paused || finale.on) return villageSound.update(null, null);
  const foot = resort.active, w = resort.walker, p = foot ? w.position : riderView.group.position, v = resort.village, room = foot && resort.room;
  const { gondolaSpot: gs } = v, hearth = room && room.fires[0] && room.lights[room.fires[0].light];
  _ear.setFromMatrixColumn(gfx.camera.matrixWorld, 0);
  const walking = foot && !resort.title && resort.mode === 'foot' && !w.busy && !w.seated;
  villageSound.update({
    at: { x: p.x, z: p.z - TERRACE.z }, right: _ear, spots: { fire: { x: v.fireAt[0], z: v.fireAt[1] }, lift: { x: v.liftSpot[0], z: v.liftSpot[1] }, gondola: { x: gs[0], z: gs[1] }, flags: FLAGS, guns: GUNS }, still: foot ? 1 : 1 - Math.min(1, rider.state.speed / 16), riding: foot && resort.mode === 'lift',
    room: room ? { name: room.name, busy: /lodge|hotel|café/i.test(room.name), fire: hearth ? Math.hypot(p.x - hearth[0], p.z - TERRACE.z - hearth[2]) : undefined } : null,
  }, walking ? { phase: w.phase, speed: Math.hypot(w.velocity.x, w.velocity.z), up: !!w.air } : null);
}

/** Both grounds lie in one world. Show the better snow where she is near enough to see it, and light the scene for where she is. */
function scenery(dt, z) {
  const onHill = z < 785, inYard = z > 640, { smoothstep } = THREE.MathUtils, on = resort.active ? null : place;
  hill.fx.show(onHill); resort.far.mesh.visible = !onHill;
  yard.fx.show(inYard); resort.village.hole.value = inYard ? 1 : 0;
  const lamp = resort.active ? resort.lamp : 0, village = smoothstep(z, 690, SEAM - 2); // the title has the village's sun, and shade fine enough to see close by
  gfx.light(Math.max(village, lamp), village * (1 - lamp), Math.max(lamp, intro.close, finale.on ? 0.7 : 0));
  const at = resort.active ? resort.walker.position : riderView.group.position;
  resort.people.group.visible = z > 560 && !finale.on;                  // the film has a crowd of its own
  resort.people.update(dt, gfx.camera, resort.title || resort.room ? null : { position: at, velocity: resort.active ? resort.walker.velocity : rider.state.velocity }, resort.active && resort.mode === 'foot' && !resort.opening && !resort.ui.fading && !resort.ui.choosing && !results.on && !resort.walker.busy);
  bubbles.update(gfx.camera, resort.people.group.visible && !resort.title && !resort.room);
  if (onHill && on !== hill) hill.fx.settle(dt, at);
  if (inYard && on !== yard) yard.fx.settle(dt, at);
}
// Lily has things to say while you play, more so when you don't. In the lab she has her own lines (lab/lines.js).
const chatter = new Chatter((text) => naming.say(text)), chatterBox = new ChatterBox(), bubbles = new Bubbles(resort.people.stroll.people);
resort.onLocker = (how) => locker.open(how);
resort.say = (text, face) => chatter.say(text, face);
for (const n of ['keydown', 'pointerdown', 'mousemove', 'wheel']) window.addEventListener(n, () => chatter.poke());
let flap = 0, swung = 0;      // swung: pixels the player has turned the camera since she stopped
const _face = new THREE.Vector3(), _eye = new THREE.Vector3(), _turn = new THREE.Quaternion();
/** Is the camera in front of her face, within about 40 degrees? 60 once it is, so her own glances about don't break it. */
function faceToFace(head) {
  if (!head) return false;
  _face.set(0, 0, 1).applyQuaternion(head.getWorldQuaternion(_turn)).setY(0).normalize();
  head.getWorldPosition(_eye).sub(gfx.camera.position).negate();
  return _eye.length() < 9 && _eye.setY(0).normalize().dot(_face) > (chatter.gaze ? 0.5 : 0.76);
}
function chat(dt) {
  if (lab?.active) { chatter.poke(); chatter.hush(); }
  else if (locker.on) { chatter.poke(); chatter.next = Math.max(chatter.next, 14); if (chatter.line) chatter.update(dt); }
  else if (resort.title || resort.opening || finale.on) { chatter.poke(); chatter.next = Math.max(chatter.next, 40); if (chatter.line) chatter.update(dt); }
  else {
    if (input.down.size || (!resort.active && rider.state.speed > 2)) chatter.poke(); // holding a key, or coasting along
    if (!resort.ui.fading && !resort.ui.choosing && !results.on) {
      const still = resort.active ? resort.walker.still > 0 : rider.state.grounded && rider.state.speed < 0.5;
      swung = still ? swung + Math.abs(look.x) + Math.abs(look.y) : 0;
      if (resort.people.talk.busy) { chatter.poke(); chatter.next = Math.max(chatter.next, 14); } // somebody is talking to her
      else chatter.watch(dt, still && swung > 60 && faceToFace(resort.active ? resort.walker.head : riderView.group.getObjectByName('head')), still);
      if (intro.on) chatter.next = Math.max(chatter.next, 25); // she has enough to say about the lessons
      chatter.update(dt);
    }
  }
  chatterBox.show(chatter.line);
  flap += dt;
  const mouth = chatter.talking && Math.sin(flap * 21) + 0.6 * Math.sin(flap * 33.7) > 0.1 ? 'drawl' : null;
  for (const f of [resort.walker.face, riderView.face]) if (f) { f.mouth = mouth; f.pull = chatter.face; }
}
window.addEventListener('resize', () => { if (lab?.active) lab.resize(); });

resort.seenLab = save.progress.seenLab;
for (const key in setting) setting[key](save.settings[key]);
/** What the account remembered has come in, with something this browser did not know. */
save.join(account(), () => {
  for (const key in setting) setting[key](save.settings[key]);
  resort.seenLab = save.progress.seenLab; trickHud.best = Math.max(trickHud.best, save.progress.best);
  if (!locker.on) { locker.look = tidyLook(save.settings.look); wardrobe.wear(save.settings.look); }
  if (!intro.on && !finale.on) finale.settle();
  menu.refresh(); still = 3;
});
window.addEventListener('pagehide', () => save.send());
toVillage('title');

let fps = 60;
const loop = new Loop({
  step() {
    if (menu.paused || lab?.active || resort.active || intro.waiting) return;
    input.applyTo(rider.input);
    if (offWanted || crossed) { rider.input.brake = true; rider.input.tuck = false; }
    else if (!finale.on) tricks.update(physics.dt, input.tricks());
    if (place === yard && !finale.on) villageRide(physics.dt);
    physics.step();
    const p = rider.state.position;
    if (place === hill && p.z > SEAM) standOn(yard); else if (place === yard && p.z < SEAM - 1) standOn(hill);
    if (!crossed) score.step(physics.dt, rider.state.speed);
    if (score.on && place === yard && !finale.on) { if (intro.on) score.cancel(); else overTheLine(); }
    if (offWanted && rider.state.grounded && rider.state.speed < 2.5) hopOff();
    else if (place.slope.isOff(p) && !resort.ui.fading) { if (place === yard) resort.ui.fade(() => toVillage('gate')); else reset(); }
  },
  render(alpha, frameTime) {
    snowSound.update(menu.paused || lab?.active || resort.active || finale.on || intro.waiting ? null : rider.state, !!riderView.trickPose?.touch);
    hearVillage(); hearMoments(Math.min(frameTime, 0.1));
    if (menu.paused) { if (still-- > 0) { if (lab?.active) lab.render(); else gfx.render(0); } return; }
    if (!(resort.active && (resort.ui.choosing || results.on)) && input.consume('Escape')) { hadMouse = false; halt = true; } // the run chooser closes with it instead
    if (halt && !resort.ui.fading) { pause(); if (menu.paused) return; }
    resort.ui.update(frameTime); results.update(frameTime);
    if (results.on && ['Escape', 'KeyE', 'Enter'].some((k) => input.consume(k))) results.hide();
    chat(Math.min(frameTime, 0.1));
    trickHud.update(frameTime, tricks, !resort.active && !lab?.active && !finale.on); boast -= frameTime;
    if (!resort.active && !lab?.active && (tricks.busy || !rider.state.grounded)) for (const k of ['KeyL', 'KeyQ', 'KeyE']) input.consume(k); // a finger beside the trick keys must not end the run
    if (input.consume('KeyL') && !results.on && !resort.opening && !resort.ui.fading && !finale.on) { if (resort.title) { menu.close(); resort.enter('lab'); } if (lab?.active) closeLab(); else openLab(); }
    if (lab?.active) { bubbles.update(gfx.camera, false); lab.update(frameTime); lab.render(); return; }
    if (finale.on) { if (input.consume('Enter')) finale.skip(); look.take(); finale.update(frameTime); } else resort.update(frameTime);
    if (intro.on && input.consume('Enter')) intro.skip();
    if (intro.on && input.consume('KeyX')) skipSlope();
    if (intro.on) finale.await(frameTime, riderView.group.position.z);
    if (!finale.on) finale.machine.update(Math.min(frameTime, 0.05), resort.active || riderView.group.position.z > 500);
    intro.update(frameTime, resort.active ? resort.walker.position.z > SEAM : place === yard, !resort.active);
    if (resort.active && resort.room) { resort.people.talk.stop(); bubbles.update(gfx.camera, false); gfx.render(frameTime); input.pressed.clear(); return; }
    if (resort.active) {
      gfx.followSun(resort.walker.position);
      if (resort.title) menu.slide(resort.shot.at.x, resort.shot.at.y);
      scenery(frameTime, resort.walker.position.z);
      snow.snowfall.setPx(gfx.camera, gfx.renderer.domElement.height);
      snow.snowfall.update(frameTime, gfx.camera);
      rails.update(frameTime);
      gfx.render(frameTime);
      input.pressed.clear();
      return;
    }
    if (input.consume('KeyV') && !resort.ui.fading) { resort.ui.fade(() => toVillage('finish')); }
    if (input.consume('KeyQ') || (place === yard && input.consume('KeyE'))) { if (!offWanted || !score.done) offWanted = !offWanted; }
    if (input.consume('KeyR')) reset();
    if (input.consume('KeyN')) newHill();
    if (input.consume('KeyF')) forces.toggle();
    if (input.consume('KeyT')) { const mode = SNOW_MODES[(SNOW_MODES.indexOf(snowMap.mode) + 1) % SNOW_MODES.length]; snowMap.setMode(mode); yard.map.setMode(mode); place.fx.clear(); }
    if (input.consume('KeyB')) { setting.bumps(!bumps.on); save.set('bumps', bumps.on); }
    if (input.consume('KeyM')) riderView.nextModel();

    riderView.update(alpha);
    cam.front = input.has('KeyC');
    const turn = look.take();
    if (!intro.filming) cam.look(turn);
    cam.show = tricks.act?.kind === 'wild' && tricks.act.u < 0.8 && cam.idle > 1 ? 0.85 * tricks.act.flip : 0;
    cam.update(frameTime);
    intro.film(riderView.group.position);
    scenery(frameTime, riderView.group.position.z);
    place.fx.update(frameTime, gfx.camera, gfx.renderer.domElement.height);
    if (place !== hill) { snow.snowfall.setPx(gfx.camera, gfx.renderer.domElement.height); snow.snowfall.update(frameTime, gfx.camera); }
    rails.update(frameTime);
    gfx.followSun(riderView.group.position);
    forces.update();
    gfx.render(frameTime);

    fps += (1 / Math.max(frameTime, 1e-3) - fps) * 0.05;
    const s = rider.state;
    hud.textContent =
      `speed    ${(s.speed * 3.6).toFixed(0).padStart(4)} km/h\n` +
      (place === yard ? 'village\n' : run ? `run      ${run.name}\n` : `hill     #${terrain.seed} (N)\n`) +
      `distance ${slope.distanceAlong(s.position).toFixed(0).padStart(4)} m\n` +
      `ground   ${s.grounded ? 'yes' : 'air'}\n` +
      `snow     ${s.snow.name}${snowMap.mode === 'mixed' ? '' : ' (all)'}\n` +
      `bumps    ${bumps.on ? 'on' : 'off'} (B)\n` +
      `mass     ${s.mass.toFixed(1)} kg` +
      (rider.attachments.length ? `\nattach   ${rider.attachments.map((a) => a.name).join(', ')}` : '') +
      `\nfps      ${fps.toFixed(0)}`;
  },
});
loop.start();

// Handy for poking at the sim from the browser console.
window.snwbrd = { music, fx, heard, score, results, snowSound, villageSound, save, locker, wardrobe, finale, intro, firstSlope, menu, toTitle, gfx, cam, physics, slope, snowMap, bumps, terrain, newHill, resort, toVillage, RUNS, input, look, chatter, get place() { return place === yard ? 'yard' : 'hill'; }, yard, hill, hopOff, rider, riderView, reset, tricks, trickHud, MOVES, camera: gfx.camera, get lab() { return lab; } };
