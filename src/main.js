import { initPhysics, PhysicsWorld } from './physics/PhysicsWorld.js';
import { Slope } from './sim/Slope.js';
import { SnowMap, SNOW_MODES } from './sim/SnowMap.js';
import { Rider } from './sim/Rider.js';
import { Terrain } from './sim/Terrain.js';
import { Obstacles } from './sim/Obstacles.js';
import { Input } from './core/Input.js';
import { Loop } from './core/Loop.js';
import { SceneRenderer } from './render/Scene.js';
import { RiderView } from './render/RiderView.js';
import { Things } from './render/Things.js';
import { CameraRig } from './render/CameraRig.js';
import { ForceDebug } from './render/ForceDebug.js';
import { SnowFX } from './render/SnowFX.js';
import { Lab } from './lab/Lab.js';
import { Bumps } from './sim/Bumps.js';
import { Rails } from './render/Rails.js';
import { Resort } from './resort/Resort.js';
import { RUNS } from './resort/runs.js';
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
const cam = new CameraRig(gfx.camera, riderView, (p) => bumps.above(p, rider.state.snow));
const snow = new SnowFX(gfx.scene, riderView, slope, gfx.renderer, gfx.sunOffset, snowMap, bumps);
const forces = new ForceDebug(gfx.scene, rider);
const input = new Input();
const hud = document.getElementById('hud');
// Inside an embedded frame keys only arrive after a click; the button gives that click.
const startBtn = document.getElementById('start');
document.getElementById('start-ride').addEventListener('click', () => { startBtn.remove(); window.focus(); freeRide(); });
document.getElementById('start-game').addEventListener('click', () => { startBtn.remove(); window.focus(); toVillage('gate'); });
window.addEventListener('pointerdown', () => window.focus());

function reset() {
  rider.resetOnSlope(slope, START.position.x, START.position.z, START.heightAboveSurface);
  rider.updateState();
  riderView.update(1);
  cam.snap();
  snow.clear();
}
reset();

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
  reset();
}

// The workshop is its own scene; the slope waits, frozen, while it is open.
let lab = null;
function openLab() {
  lab ??= new Lab(gfx.renderer, { onRide: closeLab });
  lab.enter();
  document.body.classList.remove('in-resort');
}
function closeLab() {
  lab.leave();
  input.pressed.clear();
  if (resort.active) resort.enter('lab'); else reset();
}

// The village at the foot of the hill, on foot. It is in the same world; the board and its costly snow rest meanwhile.
const resort = new Resort({
  scene: gfx.scene, camera: gfx.camera, dom: gfx.renderer.domElement, slope, terrain, field: snow.field, input,
  onRun: (r) => newHill(r.seed, r), onRide: () => { onSlope(true); reset(); }, onLab: openLab,
});
function onSlope(on) {
  riderView.group.visible = snow.field.mesh.visible = snow.field.base.visible = snow.spray.object.visible = snow.lumps.object.visible = on;
  gfx.light(!on);
}
function freeRide() { if (!resort.active) return; resort.leave(); onSlope(true); newHill(); }
function toVillage(where) {
  if (!run) newHill(RUNS[0].seed, RUNS[0]); // the resort's own hill, not the random one
  onSlope(false);
  resort.enter(where);
}
window.addEventListener('resize', () => { if (lab?.active) lab.resize(); });

const FINISH = 776; // m down a marked run where the ride ends and she walks into the village
toVillage('title');

let fps = 60;
const loop = new Loop({
  step() {
    if (lab?.active || resort.active) return;
    input.applyTo(rider.input);
    physics.step();
    if (run && !resort.ui.fading && slope.distanceAlong(rider.state.position) > FINISH) resort.ui.fade(() => toVillage('finish'));
    if (slope.isOff(rider.state.position) && !resort.ui.fading) reset();
  },
  render(alpha, frameTime) {
    resort.ui.update(frameTime);
    if (input.consume('KeyL') && !resort.ui.fading) { if (resort.title) resort.enter('lab'); startBtn.remove(); if (lab?.active) closeLab(); else openLab(); }
    if (lab?.active) { lab.update(frameTime); lab.render(); return; }
    resort.update(frameTime);
    if (resort.active) {
      gfx.followSun(resort.walker.position);
      snow.snowfall.setPx(gfx.camera, gfx.renderer.domElement.height);
      snow.snowfall.update(frameTime, gfx.camera);
      rails.update(frameTime);
      gfx.render(frameTime);
      input.pressed.clear();
      return;
    }
    if (input.consume('KeyV') && !resort.ui.fading) { startBtn.remove(); resort.ui.fade(() => toVillage('finish')); }
    if (input.consume('KeyR')) reset();
    if (input.consume('KeyN')) newHill();
    if (input.consume('KeyF')) forces.toggle();
    if (input.consume('KeyT')) { snowMap.setMode(SNOW_MODES[(SNOW_MODES.indexOf(snowMap.mode) + 1) % SNOW_MODES.length]); snow.clear(); }
    if (input.consume('KeyB')) bumps.on = !bumps.on;
    if (input.consume('KeyM')) riderView.nextModel();

    riderView.update(alpha);
    cam.front = input.has('KeyC');
    cam.update(frameTime);
    snow.update(frameTime, gfx.camera, gfx.renderer.domElement.height);
    rails.update(frameTime);
    gfx.followSun(riderView.group.position);
    forces.update();
    gfx.render(frameTime);

    fps += (1 / Math.max(frameTime, 1e-3) - fps) * 0.05;
    const s = rider.state;
    hud.textContent =
      `speed    ${(s.speed * 3.6).toFixed(0).padStart(4)} km/h\n` +
      (run ? `run      ${run.name}\n` : `hill     #${terrain.seed} (N)\n`) +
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
window.snwbrd = { gfx, cam, physics, slope, snowMap, bumps, terrain, newHill, resort, toVillage, RUNS, input, rider, riderView, reset, camera: gfx.camera, get lab() { return lab; } };
