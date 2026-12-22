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
import { RUNS, TERRACE } from './resort/runs.js';
import { SEAM } from './resort/Yard.js';
import { inside } from './resort/walls.js';
import { START, BUMPS } from './config.js';
// Example attachment, not mounted by default:
// import { Thruster } from './attachments/examples/Thruster.js';

await initPhysics();

const physics = new PhysicsWorld();
const slope = new Slope(physics);
const snowMap = new SnowMap(slope.cfg);
physics.slope = slope; // what the board looks up the snow under it with
physics.snow = snowMap;
const terrain = new Terrain(slope.cfg);
snowMap.patches = terrain.patches;
snowMap.setMode(snowMap.mode);
const bumps = physics.bumps = new Bumps(slope, BUMPS.on, terrain);
const obstacles = new Obstacles(physics, slope, terrain, bumps);
const rider = new Rider(physics);
// rider.mount(new Thruster()); // hold E to fire

const gfx = new SceneRenderer(document.getElementById('game'), slope);
const things = new Things(gfx.scene, slope, terrain, bumps);
const rails = new Rails(gfx.scene, slope, terrain, bumps);
const riderView = new RiderView(rider);
gfx.scene.add(riderView.group);
// The ground she can ride: the hill, and the village at its foot (`yard`, made with the resort below). `place` is the one under her.
const hill = { slope, terrain, map: snowMap, bumps, fx: null };
let place = hill, yard = null;
const cam = new CameraRig(gfx.camera, riderView, (p) => place.bumps.above(p, rider.state.snow));
const snow = new SnowFX(gfx.scene, riderView, slope, gfx.renderer, gfx.sunOffset, snowMap, bumps);
hill.fx = snow;
const forces = new ForceDebug(gfx.scene, rider);
const input = new Input();
const look = new Look(gfx.renderer.domElement, () => !lab?.active && !resort.title && !(resort.active && resort.ui.choosing));
const hud = document.getElementById('hud');
// Inside an embedded frame keys only arrive after a click; the button gives that click.
const startBtn = document.getElementById('start');
document.getElementById('start-ride').addEventListener('click', () => { startBtn.remove(); window.focus(); look.lock(); freeRide(); });
document.getElementById('start-game').addEventListener('click', () => { startBtn.remove(); window.focus(); look.lock(); toVillage('gate'); });
window.addEventListener('pointerdown', () => window.focus());

let offWanted = false; // she has been told to take the board off, and is stopping to do it
function standOn(on) {
  if (place === on) return;
  place = on;
  physics.slope = on.slope; physics.snow = on.map; physics.bumps = on.bumps; // what the board looks up the snow under it with
  on.fx.airTime = 0; on.fx.field.prev = null;
}

function reset() {
  offWanted = false;
  standOn(hill);
  rider.resetOnSlope(slope, START.position.x, START.position.z, START.heightAboveSurface);
  rider.updateState();
  riderView.update(1);
  cam.snap();
  snow.clear();
}
let run = null; // the marked run she is on, or null on a random hill

/** Make another hill and start at the top of it. The same number always gives the same hill. */
function newHill(seed = 1 + Math.floor(Math.random() * 9999), marked = null) {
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
  lab ??= new Lab(gfx.renderer, { onRide: closeLab });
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
  scene: gfx.scene, camera: gfx.camera, physics, look, hill, input,
  onRun: (r) => newHill(r.seed, r), onRide: () => { riding(true); reset(); }, onLab: openLab,
  onBoard: (position, heading, normal, speed, yaw, landing) => {
    standOn(position.z > SEAM ? yard : hill);
    rider.setOff(position.addScaledVector(normal, 0.03), heading, normal, speed);
    riderView.update(1);
    if (landing) riderView.anim?.touchDown();
    cam.take(new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw)));
    riding(true);
    input.pressed.clear();
  },
});
yard = resort.yard;
yard.fx = new SnowFX(gfx.scene, riderView, yard.slope, gfx.renderer, VILLAGE_SUN, yard.map, yard.bumps, resort.trod);
yard.fx.snowfall.object.visible = false; // the hill's follows the camera everywhere
yard.fx.field.base.removeFromParent();
cam.blocked = (x, y, z) => place === yard && inside(x, y - TERRACE.y, z, resort.walker.walls);
reset();

function riding(on) { riderView.group.visible = on; }
function hopOff() {
  offWanted = false;
  const s = rider.state, yaw = Math.atan2(cam.heading.x, cam.heading.z) + cam.yaw;
  riding(false);
  resort.hopOff(riderView.group.position, Math.atan2(s.lead.x, s.lead.z), yaw);
}
function freeRide() { if (!resort.active) return; resort.leave(); riding(true); newHill(); }
function toVillage(where) {
  if (!run) newHill(RUNS[0].seed, RUNS[0]); // the resort's own hill, not the random one
  riding(false);
  resort.enter(where);
}

/** Both grounds lie in one world. Show the better snow where she is near enough to see it, and light the scene for where she is. */
function scenery(dt, z) {
  const onHill = z < 785, inYard = z > 640, { smoothstep } = THREE.MathUtils, on = resort.active ? null : place;
  hill.fx.show(onHill); resort.far.mesh.visible = !onHill;
  yard.fx.show(inYard); resort.village.hole.value = inYard ? 1 : 0;
  gfx.light(smoothstep(z, 690, SEAM - 2));
  const at = resort.active ? resort.walker.position : riderView.group.position;
  if (onHill && on !== hill) hill.fx.settle(dt, at);
  if (inYard && on !== yard) yard.fx.settle(dt, at);
}
// Lily has things to say while you play, more so when you don't. In the lab she has her own lines (lab/lines.js).
const chatter = new Chatter(), chatterBox = new ChatterBox();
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
  if (lab?.active || resort.title) { chatter.poke(); chatter.hush(); }
  else {
    if (input.down.size || (!resort.active && rider.state.speed > 2)) chatter.poke(); // holding a key, or coasting along
    if (!resort.ui.fading && !resort.ui.choosing) {
      const still = resort.active ? resort.walker.still > 0 : rider.state.grounded && rider.state.speed < 0.5;
      swung = still ? swung + Math.abs(look.x) + Math.abs(look.y) : 0;
      chatter.watch(dt, still && swung > 60 && faceToFace(resort.active ? resort.walker.head : riderView.group.getObjectByName('head')), still);
      chatter.update(dt);
    }
  }
  chatterBox.show(chatter.line);
  flap += dt;
  const mouth = chatter.talking && Math.sin(flap * 21) + 0.6 * Math.sin(flap * 33.7) > 0.1 ? 'drawl' : null;
  for (const f of [resort.walker.face, riderView.face]) if (f) { f.mouth = mouth; f.pull = chatter.face; }
}
window.addEventListener('resize', () => { if (lab?.active) lab.resize(); });

toVillage('title');

let fps = 60;
const loop = new Loop({
  step() {
    if (lab?.active || resort.active) return;
    input.applyTo(rider.input);
    if (offWanted) { rider.input.brake = true; rider.input.tuck = false; }
    physics.step();
    const p = rider.state.position;
    if (place === hill && p.z > SEAM) standOn(yard); else if (place === yard && p.z < SEAM - 1) standOn(hill);
    if (offWanted && rider.state.grounded && rider.state.speed < 2.5) hopOff();
    else if (place.slope.isOff(p) && !resort.ui.fading) { if (place === yard) resort.ui.fade(() => toVillage('gate')); else reset(); }
  },
  render(alpha, frameTime) {
    resort.ui.update(frameTime);
    chat(Math.min(frameTime, 0.1));
    if (input.consume('KeyL') && !resort.ui.fading) { if (resort.title) resort.enter('lab'); startBtn.remove(); if (lab?.active) closeLab(); else openLab(); }
    if (lab?.active) { lab.update(frameTime); lab.render(); return; }
    resort.update(frameTime);
    if (resort.active) {
      gfx.followSun(resort.walker.position);
      scenery(frameTime, resort.title ? TERRACE.z : resort.walker.position.z);
      snow.snowfall.setPx(gfx.camera, gfx.renderer.domElement.height);
      snow.snowfall.update(frameTime, gfx.camera);
      rails.update(frameTime);
      gfx.render(frameTime);
      input.pressed.clear();
      return;
    }
    if (input.consume('KeyV') && !resort.ui.fading) { startBtn.remove(); resort.ui.fade(() => toVillage('finish')); }
    if (input.consume('KeyQ') || (place === yard && input.consume('KeyE'))) offWanted = !offWanted;
    if (input.consume('KeyR')) reset();
    if (input.consume('KeyN')) newHill();
    if (input.consume('KeyF')) forces.toggle();
    if (input.consume('KeyT')) { const mode = SNOW_MODES[(SNOW_MODES.indexOf(snowMap.mode) + 1) % SNOW_MODES.length]; snowMap.setMode(mode); yard.map.setMode(mode); place.fx.clear(); }
    if (input.consume('KeyB')) yard.bumps.on = bumps.on = !bumps.on;
    if (input.consume('KeyM')) riderView.nextModel();

    riderView.update(alpha);
    cam.front = input.has('KeyC');
    cam.look(look.take());
    cam.update(frameTime);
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
window.snwbrd = { gfx, cam, physics, slope, snowMap, bumps, terrain, newHill, resort, toVillage, RUNS, input, look, chatter, get place() { return place === yard ? 'yard' : 'hill'; }, yard, hill, hopOff, rider, riderView, reset, camera: gfx.camera, get lab() { return lab; } };
