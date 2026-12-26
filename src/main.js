import { Carry } from './resort/Carry.js';
import { Errands } from './resort/Errands.js';
import { StepOff } from './hud/StepOff.js';
import { GearDial } from './hud/GearDial.js';
import { Gear } from './sim/Gear.js';
import { GearTrail } from './render/GearView.js';
import { Deeds } from './lab/deeds.js';
import { ALL } from './lab/fit.js';
import { PARTS } from './lab/parts.js';
import { OffBoard } from './hud/OffBoard.js';
import * as THREE from 'three';
import { inLight, inShade, hour } from './render/Weather.js';
import { lamplight } from './resort/lamplight.js';
import { initPhysics, PhysicsWorld } from './physics/PhysicsWorld.js';
import { Slope } from './sim/Slope.js';
import { SnowMap, SNOW_MODES } from './sim/SnowMap.js';
import { Rider } from './sim/Rider.js';
import { Terrain } from './sim/Terrain.js';
import { Obstacles } from './sim/Obstacles.js';
import { Park } from './sim/Park.js';
import { Bridge } from './sim/Bridge.js';
import { Banks } from './sim/Banks.js';
import { HalfPipe } from './sim/HalfPipe.js';
import { Lips } from './sim/Lips.js';
import { Groomer } from './sim/Groomer.js';
import { Tube } from './sim/Tube.js';
import { Gaps } from './sim/Gaps.js';
import { Snowballs } from './sim/Snowballs.js';
import { Icicles, noise } from './sim/Icicles.js';
import { Avalanche } from './sim/Avalanche.js';
import { Shave, shaveBurst } from './sim/Shave.js';
import { Wild, border, jumpsNear, CHUNK } from './wild/Wild.js';
import { WildView } from './wild/WildView.js';
import { BOX, downhill, inCracks, onTarn, outside, poolAt, riverAt, siteNear, steepness, wallAt } from './wild/land.js';
import { LITE } from './render/Lite.js';
import { Animals, KINDS } from './wild/Animals.js';
import { AnimalsView } from './wild/AnimalsView.js';
import { Eggs, EGGS } from './wardrobe/eggs.js';
import { EARN, pieceName } from './wardrobe/swimsets.js';
import { COSTUMES } from './wardrobe/costumes.js';
import { jobs } from './story/missions.js';
import { QuizCard } from './wardrobe/QuizCard.js';
import { postcard } from './wardrobe/postcard.js';
import { OUT, NO_WALK, FAR, BACK, MET, ALL_MET, DROPPED, ON_ICE } from './wild/lines.js';
import { Input } from './core/Input.js';
import { Loop } from './core/Loop.js';
import { Look } from './core/Look.js';
import { Chatter, ChatterBox, WEATHER, SUNHAND, FIRESIDE, ANYTIME } from './core/Chatter.js';
import { Naming } from './core/naming.js';
import { SceneRenderer, VILLAGE_SUN } from './render/Scene.js';
import { RiderView } from './render/RiderView.js';
import { Things } from './render/Things.js';
import { Operator } from './render/Operator.js';
import { aimOf, rushOf } from './render/speed.js';
import { Smash, BREAKS } from './sim/Smash.js';
import { Medals } from './hud/Medals.js';
import { MEDALS } from './hud/medalList.js';
import { portrait } from './render/RiderFace.js';
import { Bop, feel, pose as throb } from './hud/Bop.js';
import { Smashed } from './render/Smashed.js';
import { CameraRig } from './render/CameraRig.js';
import { ForceDebug } from './render/ForceDebug.js';
import { HeroAir } from './render/HeroAir.js';
import { Birds } from './render/Birds.js';
import { Lanterns } from './render/Lanterns.js';
import { Fireworks } from './render/Fireworks.js';
import { SnowFX } from './render/SnowFX.js';
import { Lab } from './lab/Lab.js';
import { Bumps } from './sim/Bumps.js';
import { Rails } from './render/Rails.js';
import { ParkView } from './render/ParkView.js';
import { BridgeView } from './render/BridgeView.js';
import { RidesView } from './render/RidesView.js';
import { WildsView } from './render/WildsView.js';
import { Headlamp } from './render/Headlamp.js';
import { Tow } from './story/Tow.js';
import { fading } from './render/looks.js';
import { IPod, Held } from './hud/IPod.js';
import { PhotoMode } from './photo/PhotoMode.js';
import { dressFirs, shaken } from './render/Trees.js';
import { Shed } from './render/Shed.js';
import firPicture from '../assets/textures/fir.webp?base64';
import { Sparks, GOLD, STEEL, SNOWY, EMBER } from './render/Sparks.js';
import { Resort } from './resort/Resort.js';
import { RUNS, FIRST, TERRACE, BACKROAD } from './resort/runs.js';
import { clock } from './run/RunScore.js';
import { gateOf, nearest, outlook, through } from './resort/trails.js';
import { SEAM } from './resort/Yard.js';
import { inside } from './resort/walls.js';
import { BOOSTS } from './resort/land.js';
import { stripAt } from './resort/park.js';
import { START, BUMPS } from './config.js';
import { account } from './core/account.js';
import { Save } from './core/Save.js';
import { TitleMenu } from './title/TitleMenu.js';
import { Loading, within } from './title/Loading.js';
import { Intro } from './intro/Intro.js';
import { Bubbles } from './resort/people/Bubbles.js';
import { wardrobe } from './wardrobe/Wardrobe.js';
import { painted } from './wardrobe/painted.js';
import { oldSelf } from './wardrobe/old.js';
import { labClothes } from './wardrobe/lab.js';
import { Closet } from './wardrobe/Closet.js';
import { tidyLook } from './wardrobe/styles.js';
import { SnowSound } from './sound/SnowSound.js';
import { Effects, buttons } from './sound/Effects.js';
import { RideMoments, FootMoments, CountMoments, Mumble, OtherFeet, banked, chime, ring, pitch, shove, thump, outOf, smash, boost, stomp, breath } from './sound/moments.js';
import { RunScore } from './run/RunScore.js';
import { RunSheet } from './run/RunSheet.js';
import { Tape } from './run/Tape.js';
import { Ghosts, nameOf } from './run/Ghosts.js';
import { GhostView } from './render/GhostView.js';
import { GhostTag } from './hud/GhostTag.js';
import { Aloft } from './sound/aloft.js';
import { Music } from './sound/Music.js';
import { Jukebox } from './sound/Jukebox.js';
import { where, crackle } from './sound/songs.js';
import { Headphones } from './lab/Headphones.js';
import { VillageSound } from './sound/VillageSound.js';
import { Tricks, BEYOND, LATE, PIPS } from './tricks/Tricks.js';
import * as MOVES from './tricks/moves.js';
import { TrickHUD } from './tricks/TrickHUD.js';
import { MiniMap } from './hud/MiniMap.js';
import { LilyTime } from './hud/LilyTime.js';
import { Quests } from './hud/Quests.js';
import { Pocket } from './hud/Pocket.js';
import { Touch, fill } from './touch/Touch.js';
import { isTouch } from './touch/device.js';
import { todo } from './story/quests.js';
import { FullMap } from './hud/FullMap.js';
import { Waypoint } from './hud/Waypoint.js';
import { Gaze, GAZE } from './story/gaze.js';
import { Orders, SAID } from './story/Orders.js';
import { Extras } from './moves/Extras.js';
import { LESSONS } from './moves/Lessons.js';
import { TEACH, DARED, DID, MISSED, RIVAL, MOVES_SAY } from './moves/lines.js';
import { moveSounds } from './moves/sounds.js';
import { Stamp } from './story/Stamp.js';
import { Stomp } from './story/Stomp.js';
import { FINDS, WHAT } from './story/bag.js';
import { ChoiceBox } from './story/ChoiceBox.js';
import { CHILDREN } from './resort/people/lines.js';
import { BEACH } from './resort/people/beachwear.js';
import { Dodge } from './resort/Dodge.js';
import { Flight, poseOf } from './render/Flight.js';
import { Highlight, Replay } from './run/Replay.js';
import { Moods } from './render/Moods.js';
import { NightRide } from './render/NightRide.js';
import { Flair } from './render/Flair.js';
import { RoofRide, keyOf } from './resort/RoofRide.js';
import { Lying } from './resort/Lying.js';
import { PLANS } from './resort/rooms/plans.js';
import { Purse } from './shop/Purse.js';
import { colorOf } from './wardrobe/styles.js';
import { Tousle } from './render/Tousle.js';
import { Tipsy, slur } from './shop/Tipsy.js';
import { ruder, sussy } from './core/ruder.js';
import { TIPSY, FOLK, SEEN_DRUNK, BUMPS as KNOCKED, REGULARS } from './core/rude.js';
import { ShopBox } from './shop/ShopBox.js';
import { Living } from './resort/live/Living.js';
import { Town } from './resort/build/Town.js';
import { BOARDS } from './resort/build/plans.js';
import { ToyRace, NTH, num } from './shop/ToyRace.js';
import { PAY } from './shop/race.js';
import { Parlour } from './parlour/Parlour.js';
import { PRIZE } from './parlour/games.js';
import { sideOf } from './parlour/tables.js';
import { PARLOUR } from './parlour/lines.js';
import { SnowFight, FIGHT } from './resort/SnowFight.js';
import { Fist, OLD, PUNCH, Punch } from './resort/Punch.js';
import { land as resortLand } from './resort/land.js';
import { Sighting } from './sim/Sighting.js';
import { FrontShot } from './render/FrontShot.js';
import { Yeti } from './render/Yeti.js';
import { Beyond, HOLE } from './wild/Beyond.js';
import { EventsView } from './wild/EventsView.js';
import { SitesView } from './wild/SitesView.js';
import { ALL_CLUES, CLUES, FINDS as HIDDEN } from './wild/finds.js';
import { BLOWN, BURIED, CROSSED, DUNKED, FURTHER, LAND, OUTRUN, PASSED, SIGHTS, SLIDING, STAMPEDE } from './wild/lines.js';
import { heightAt as wildAt } from './wild/Wild.js';
import { YETI } from './story/yeti.js';
import { ArcadeBox } from './arcade/ArcadeBox.js';
import { ARCADE } from './arcade/lines.js';
import { CookieBox } from './shop/CookieBox.js';
import { tidyCookie } from './shop/cookie.js';
import { Snaps, crop } from './shop/Snaps.js';
import { BOUGHT, COOKIE, WELCOME, SOLD_WITH } from './resort/people/lines.js';
import { SHOPS, SNACKS } from './shop/goods.js';
import { BUMPED, FLOWN, FLUSHED, GOOD, WILD_LANDED, SKETCHY, SHAVED, SHAVED_FIVE, SMASHED, ONCE, LAST_SECOND, GRINDING, ON_FIRE, PIGGED, BUMPY, BOWLED } from './tricks/lines.js';
import { Finale } from './movie/Finale.js';
import { Story, CHAPTERS } from './story/Story.js';
import { Road } from './story/Road.js';
import { Surf } from './surf/Surf.js';
import { SCENES } from './story/scenes.js';
import { LIFTS } from './story/lifts.js';
import { LiftTalk } from './resort/LiftTalk.js';
import { PartView } from './render/PartView.js';
import { Snowmen } from './render/Snowmen.js';
import { Pump } from './sim/Pump.js';
import './shards.css'; // last: it goes over what the parts bring themselves
let living = null;                                      // what goes on in the village: made further down, once there is a village
// Example attachment, not mounted by default:
// import { Thruster } from './attachments/examples/Thruster.js';

const loading = new Loading(() => { menu.root.inert = false; window.focus(); snowSound.wake(); music.unlock(); if (isTouch && save.settings.steer === 'tilt') askTilt(); }); // first: it keeps the keys to itself until it is gone
const tipsy = new Tipsy(); sussy.tipsy = () => tipsy.felt; // what the bar does to her: only with Sussy on
const save = new Save(), naming = new Naming(), story = new Story(save);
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
const park = physics.park = new Park(slope, terrain, bumps);
const rider = new Rider(physics);
// rider.mount(new Thruster()); // hold E to fire

const gfx = new SceneRenderer(document.getElementById('game'), slope);
const things = new Things(gfx.scene, slope, terrain, bumps);
const rails = new Rails(gfx.scene, slope, terrain, bumps), lanterns = new Lanterns(gfx.scene, terrain, bumps), moods = new Moods(gfx.scene, terrain, bumps), nightRide = new NightRide(gfx.scene, terrain, bumps, new THREE.Vector3(TERRACE.x ?? 0, TERRACE.y + 6, TERRACE.z + 95)), birds = new Birds(gfx.scene, { slope, terrain, ground: bumps });
const perch = () => { moods.rebuild(run?.id); nightRide.rebuild(!!run && !run.off, terrain.seed); lanterns.rebuild(); birds.rebuild(terrain.seed, things.forest, !!run?.dark); }; // nobody sits about on The Quiet Side
const parkView = new ParkView(gfx.scene, park), sparks = new Sparks(gfx.scene), flair = new Flair(gfx.scene); gfx.post.flash.value = flair.landing.flash;
// Snowdrop: bumps to press down on, snowmen like bowling pins, and the part of the machine that landed there
let pumped = 0;               // how often she has got one right: until then she is told how
/** She lets go of a carve, the `n`-th in a row: what was in it, `size` m/s, comes out forwards. Not for beginners. See sim/Carve.js. */
rider.carve.on = (n, size, full) => {
  if (rider.calm || finale.on) return;
  tricks.carved(size); fx.all(outOf(n, full)); place.fx.spray.burst(riderView.group, rider.state, 1.2 + 3 * full); if (!calmly.matches) cam.kick = Math.max(cam.kick, 0.18 + 0.3 * full);
  if (n > 2) trickHud.shout(`Carve × ${n}`, 'small', 1, 0.7);
};
const pump = new Pump(rider, (what, n) => { if (what === 'pump') { pumped++; tricks.pumped(n); } else if (n > 0 && n < 3) brag(BUMPY, 0.4); });
const partView = new PartView(gfx.scene), found = { here: null };
const snowmen = new Snowmen(gfx.scene, terrain, bumps, (what, n) => { deeds.did('snowmen', n); tricks.bowled(n, what === 'strike'); }, (o, v, spec) => burstSnow(o, v, spec));
/** Trees and rocks she only just misses, on the hill: the closer, the harder it throws her on. */
const shave = new Shave(({ thing, k, n, needle, side }) => {
  fx.all(ring.near(side * Math.sign(gfx.camera.matrixWorld.elements[0]), k, n));
  tricks.near({ k, n, needle, push: shaveBurst(k, n, thing.slalom) }); if (!intro.on) deeds.did('near', 1); wardrobe.flare();
});
// The Icebox: corners banked up like a bowl, and a bridge that does not last
const banks = new Banks((k) => { if (!intro.on) tricks.wall(k); }), bridge = new Bridge(terrain, (what) => {
  if (what === 'crack') { fx.play({ name: 'crack', gain: 0.55, rate: 0.75 + 0.3 * Math.random() }); if (!calmly.matches) cam.shake = Math.max(cam.shake, 0.05); }
  else if (what === 'fall') fx.all([{ name: 'thud', gain: 0.5, rate: 0.6, delay: 0.35 }, { name: 'boom', gain: 0.18, rate: 1.3, delay: 0.4 }]); else if (what === 'over') { tricks.bridged(); lily(['It held *me*. It gave up when it saw you.', 'happy']); boast = 6; }
}), bridgeView = new BridgeView(gfx.scene, bridge);
// Harold's Leap and The Washboard: a half-pipe, walls to go up, roofs, and a groomer to jump over
const pipe = new HalfPipe(rider, (n, high) => { if (!intro.on) tricks.piped(n, high); }), lips = new Lips(rider, (what) => { if (!intro.on) tricks[what === 'roof' ? 'roofed' : 'quarter'](); });
const groomer = new Groomer(terrain, (what) => {
  if (what === 'over') return tricks.groomed();
  const past = breaking(); rider.applyImpulse(rider.state.velocity.clone().multiplyScalar((past ? -0.3 : -0.55) * rider.state.mass)); fx.all([{ name: 'metal', gain: 0.6, rate: 0.6 }, { name: 'thud', gain: 0.8, rate: 0.7 }]); shake(0.18); if (past) tricks.smashed(wreck.count(), 'tower'); else tricks.tripped();
});
const ridesView = new RidesView(gfx.scene, { slope, terrain, ground: bumps, park, groomer, still: () => calmly.matches });
// Past the Rope, The Throat, The Quiet Side: rock gaps and split boulders, snowballs, icicles, a pipe to ride all the way round, and an avalanche
const gaps = new Gaps(rider, (what) => { if (intro.on) return; if (what === 'gap') tricks.gapped(); else if (what === 'split') { tricks.threaded(); fx.all([{ name: 'whoosh', gain: 0.6, rate: 1.1 }]); } else { fx.play({ name: 'thud', gain: 0.7, rate: 0.9 }); shake(0.12); } });
/** Something has hit her: it takes a share of her speed, and whatever trick she was in the middle of. */
const struck = (share, sounds) => { rider.applyImpulse(rider.state.velocity.clone().multiplyScalar(-share * rider.state.mass)); fx.all(sounds); shake(0.2); tricks.tripped(); score.fell(); };
const balls = new Snowballs(terrain, (what, b) => {
  const p = bumps.point(b.x, b.at), v = slope.downhill.clone().multiplyScalar(b.v);
  if (what === 'start') { fx.all([{ name: 'thud', gain: 0.45, rate: 0.7 }, { name: 'snow', gain: 0.5, rate: 0.5, delay: 0.1 }]); hint('ball', 'Something is rolling after you. Jump it'); }
  else if (what === 'near') { fx.play({ name: 'whoosh', gain: 0.7, rate: 0.5 }); trickHud.shout('Jump!', 'small', 2, 0.5); }
  else if (what === 'over') { tricks.overBall(); once('overball'); } else if (what === 'hit' && breaking()) { burstSnow(p, v, { h: 1.2, sound: 'snow' }); shake(0.16); rider.applyImpulse(rider.state.velocity.clone().multiplyScalar(-0.2 * rider.state.mass)); tricks.smashed(wreck.count(), 'ball'); } else if (what === 'hit' && rider.gear.smash) { burstSnow(p, v, { h: 1.2, sound: 'snow' }); shake(0.12); } else if (what === 'hit') { once('flattened'); burstSnow(p, v, { h: 1.2, sound: 'snow' }); struck(0.5, [{ name: 'thud', gain: 0.9, rate: 0.8 }]); } else if (what === 'burst' && Math.abs(p.z - rider.state.position.z) < 60) burstSnow(p, v, { h: 1.2, sound: 'snow' });
});
const icicles = new Icicles(terrain, (what, i) => {
  if (what === 'crack') { fx.all([{ name: 'crack', gain: 0.7, rate: 1.2 }, { name: 'crack', gain: 0.4, rate: 0.8, delay: 0.18 }]); hint('ice', 'Too loud. Skidding brings the icicles down'); once('hushnow'); }
  else if (what === 'fall') { fx.all([{ name: 'needle', gain: 0.3, rate: 1.5 }, { name: 'crack', gain: 0.3, rate: 1.6 }]); const p = bumps.point(i.x, i.s); for (let n = 0; n < 12; n++) hill.fx.spray.spawn(p, new THREE.Vector3(3 * (Math.random() - 0.5), 1 + 2 * Math.random(), 3 * (Math.random() - 0.5)), 0.03 + 0.12 * Math.random(), 0.5); }
  else if (what === 'hit' && breaking()) { sparks.burst(bumps.point(i.x, i.s).add(new THREE.Vector3(0, 0.8, 0)), rider.state.velocity, 60, 6, SNOWY, { size: 0.12 }); fx.play({ name: 'crack', gain: 0.9, rate: 1.4 }); shake(0.1); rider.applyImpulse(rider.state.velocity.clone().multiplyScalar(-0.12 * rider.state.mass)); tricks.smashed(wreck.count(), 'ice'); } else if (what === 'hit') { sparks.burst(bumps.point(i.x, i.s).add(new THREE.Vector3(0, 0.8, 0)), rider.state.velocity, 60, 6, SNOWY, { size: 0.12 }); struck(0.35, [{ name: 'crack', gain: 0.9, rate: 1.4 }, { name: 'thud', gain: 0.6 }]); } else if (what === 'quiet') tricks.hushed();
});
const slide = new Avalanche(terrain, (what) => {
  if (what === 'start') { fx.all([{ name: 'boom', gain: 1, rate: 0.6 }, { name: 'crack', gain: 0.8, rate: 0.5 }, { name: 'boom', gain: 0.7, rate: 0.45, delay: 0.5 }]); shake(0.3); trickHud.shout('Avalanche', 'praise', 5, 1.8); hint('slide', 'Get down. Don\'t stop'); }
  else if (what === 'out') { if (score.on) tricks.outran(); once('outran'); } else if (what === 'caught' && !resort.ui.fading) { score.fell(); tricks.reset(); fx.all([{ name: 'thud', gain: 1, rate: 0.6 }, { name: 'snow', gain: 1, rate: 0.5 }]); resort.ui.fade(dugOut, true); }
});
/** Out from under it: she is back above where it began, and so is the snow. */
function dugOut() { const s = terrain.slide.from - 34, x = terrain.lane(0, s); slide.reset(); tow.let(); rider.setOff(bumps.point(x, s).addScaledVector(slope.normal, 0.3), 0, slope.normal, 9); riderView.update(1); cam.snap(); hill.fx.clear(); once('buried'); }
const tube = rider.tube = new Tube(rider, (what, n) => {
  if (what === 'in') { fx.play({ name: 'whoosh', gain: 0.7, rate: 0.55 }); tow.let(); once('tunnel'); } else if (what === 'over') tricks.overhead(); else if (what === 'loop') { tricks.looped(n); once('topside'); if (!calmly.matches) cam.kick = Math.max(cam.kick, 0.3); } else if (what === 'fell') fx.play({ name: 'whoosh', gain: 0.5, rate: 0.8 });
});
const wildsView = new WildsView(gfx.scene, { slope, terrain, ground: bumps, balls, icicles, slide, tube, spray: (p, v, size, span) => hill.fx.spray.spawn(p, v, size, span), still: () => calmly.matches }), headlamp = new Headlamp(gfx.scene);
/** The human tow rope: he is on the other end of it. */
const tow = new Tow(gfx.scene, (what) => { fx.all(what === 'tree' ? [{ name: 'thud', gain: 0.8, rate: 0.9 }, { name: 'branch', gain: 0.7 }] : [{ name: 'thud', gain: 0.5, rate: 1.1 }, { name: 'land', gain: 0.5 }]); if (what === 'tree') for (const t of things.trunks) if (Math.hypot(t.x - tow.p.x, t.z - tow.p.z) < 1.5) { firs(0.001, tow.p, tow.v); break; } });
const told1 = {}; /** A hint, once. */
const THUMBED = { wound: 'Tap the dial: let the flywheel go', rope: 'Grab her tow rope: the button on the right', let: 'Let go: the button on the right', home: 'Pause, then Village: the way back' }; // with no keys to press
const hint = (key, text) => { if (touch.on) text = THUMBED[key] ?? text; if (told1[key] || intro.on) return; told1[key] = true; trickHud.shout(text, 'small', 2, 3); };
/** Fast enough, nothing stops her: trees, rocks and the rest fly (sim/Smash.js, render/Smashed.js). */
const wrecks = new Smashed(gfx.scene, (x, z) => place.bumps.level(x, z));
const wreck = new Smash((t, n, v) => {
  const wood = t.kind === 'tree' || t.kind === 'snag', at = { x: t.x, y: t.y, z: t.z }; if (t.thing) t.thing.down = true; for (const w of t.walls ?? []) { w.wide = w.r; w.r = -99; }
  if (t.burnt) { if (t.drawn) { t.drawn[0].setMatrixAt(t.drawn[1], _nothing); t.drawn[0].instanceMatrix.needsUpdate = true; } } else if (t.kind === 'tree') for (const f of [place === hill ? things.forest : wildView.forest, resort.village.forest]) { const was = f.fell(t.x, t.z); if (was) { wrecks.tree(was.m, was.kind, v); break; } }
  else if (t.kind === 'rock' || t.kind === 'split') { const d = (t.thing ?? t).drawn, half_ = t.of && wildsView.group.children.find((o) => o.userData.split?.[0] === t.of && o.userData.split[1] === t.side); if (d) { d[0].setMatrixAt(d[1], _nothing); d[0].instanceMatrix.needsUpdate = true; } if (half_) half_.visible = false; wrecks.rock(t.x, t.y, t.z, t.size, v); }
  else { const o = [...ridesView.group.children, ...wildsView.group.children].filter((c) => c.userData.breaks).find((c) => Math.hypot(c.position.x - t.x, c.position.z - t.z) < 2.6); if (o) wrecks.thing(o, o.userData.breaks, v); }
  burstSnow(at, v, { h: t.kind === 'tree' ? 3.6 * t.size : 1.2, sound: t.kind === 'tower' ? 'metal' : wood ? 'wood' : 'snow' }); if (!wood && t.kind !== 'tower') fx.all([{ name: 'rock', gain: 0.9, rate: 0.75 }, { name: 'rock', gain: 0.5, rate: 1.2, delay: 0.12 }]);
  fx.all([{ name: 'sub', gain: 0.6, rate: 0.9 }, { name: 'boom', gain: 0.2, rate: 1.5 }]); sparks.burst({ x: t.x, y: t.y + 0.8, z: t.z }, v, 26, 7, wood ? SPLINTER : t.kind === 'tower' ? STEEL : GRIT, { size: 0.11, span: 0.7, keep: 0.7 });
  shake(0.16); linger(0.07, 0.35); tricks.smashed(n, t.kind); if (t.kind === 'tree') { deeds.did('felled', ++ride.trees); if (wearing().bang) trickHud.shout(wearing().bang, 'small', 2, 0.8); } else if (t.kind === 'rock' || t.kind === 'split') deeds.did('rocks');
}), _nothing = new THREE.Matrix4().makeScale(0, 0, 0), SPLINTER = [0.95, 0.58, 0.26], GRIT = [0.42, 0.42, 0.48];
/** Would something she runs into now give way? And if it does, how much of her speed is left. */
const breaking = () => !rider.calm && wreck.ready(rider.state.speed);
/** Everything stands again. */
function mendAll() {
  if (!wreck.gone.length) return; let rocks = false; for (const t of wreck.mend()) { if (t.thing) { t.thing.down = false; rocks = true; } for (const w of t.walls ?? []) w.r = w.wide; }
  wrecks.clear(); for (const o of wildsView.group.children) if (o.userData.split) o.visible = true; if (rocks) things.rebuild(); resort.village.forest.mend(); wildView.forest.mend(); wildView.at.set(1e9, 0, 0);
}
const lie = () => { found.here = story.lies(run) ? run.part : null; partView.put(found.here, found.here && bumps.point(terrain.lane(0, found.here.s), found.here.s).add(new THREE.Vector3(0, found.here.up ?? 0, 0))); };
const riderView = new RiderView(rider), dial = new GearDial();
rider.gear = rider.mount(new Gear(rider, (what, k = 1) => gearNews(what, k)));
const trail = new GearTrail(gfx.scene);
gfx.scene.add(riderView.group);
const tricks = riderView.tricks = new Tricks(rider, { on: (what, v, m) => trickNews(what, v, m) }), trickHud = new TrickHUD(save.progress.best);
const snowSound = new SnowSound(), villageSound = new VillageSound(snowSound), fx = new Effects(snowSound), music = new Music(snowSound), jukebox = new Jukebox(snowSound), headphones = new Headphones(jukebox);
buttons(fx, (b) => b.closest('.dyes, .styles')); // the closet's own have the sound of what they put on
// Her and him: she notices what he looks at, she gives orders on the way down, and there is always the boot.
const gaze = new Gaze(), orders = new Orders(); let owed = null, spared = 0, shy = 0; // what he has coming, s until he can get another, and s that she looks away
const stamp = new Stamp({ say: (l) => lily(l), still: () => calmly.matches, thump: () => fx.all([{ name: 'thud', gain: 1.1, rate: 0.8 }, { name: 'slap', gain: 0.7, rate: 0.75 }, { name: 'land', gain: 0.6 }]), grind: () => fx.all([{ name: 'snow', gain: 0.7, rate: 0.7 }, { name: 'cloth', gain: 0.5, rate: 0.6 }]), boot: () => herBoot.seen(gfx.camera) });
/** Her words at once, over whatever she was saying. */
/** A big shooting star has gone over. */
const WISHES = [['Shooting star! I made a wish. It involves you, me and no gloves.', 'wink'], ['Did you see that? Long, bright, and over in a second. ...I\'m not saying anything.', 'smug'], ['Make a wish, piggy. ...Not that one. We\'re outside.', 'eyeroll']];
const lily = ([text, face]) => chatter.say(text.replace(/\*/g, ''), face);
const score = new RunScore(); // of the ride down she is on
let crossed = false;          // over the finish line, not yet down
let boast = 0;                // s before she has something to say about her riding again
let flying = 0, sticky = false; const hopped = { s: 0 }; // s in the air so far; has he been told about the flats; where she was a step ago
let slow = 0, slowTo = 1;     // s of slow motion left, and how slow
/** Time drags for a moment, so that she can be seen doing it. */
const linger = (secs, to) => { if (!calmly.matches && !intro.on && secs >= slow) { slow = secs; slowTo = to; } };
const shake = (m) => { if (!calmly.matches) cam.shake = Math.max(cam.shake, m); };
/** Something for her to say about it, now and then. */
const brag = (lines, chance = 1) => { if (boast <= 0 && !intro.on && !chatter.line && Math.random() < chance) { chatter.say(...chatter.pick(lines)); boast = 14; } };
const feet = () => _feet.copy(rider.state.position), _feet = new THREE.Vector3();
/** He has done as he was told. */
let said = {}, roofs = 0, dragged = 0; // what she has said on this run already, how many roofs she has been over, and s he has been on her rope
const once = (what) => { if (said[what] || intro.on) return; said[what] = true; lily(ONCE[what]); boast = 8; };
const obeyed = () => { tricks.burst(5); fx.all(ring.special()); trickHud.shout('Boost', 'praise', 3, 1.2); lily(SAID.good); boast = 6; };
let timed = 0, lessons = 0;     // grabs let go of at the last moment, and how often he was told when
/** Something on her board has gone off. */
function gearNews(what, k) {
  const s = rider.state, p = feet();
  if (what === 'fire') { fx.all([{ name: 'boom', gain: 0.45, rate: 1.5 }, { name: 'whoosh', gain: 0.8, rate: 0.6 }]); shake(0.08); sparks.burst(p, s.velocity, 24, 5, EMBER, { size: 0.14, span: 0.5 }); if (!calmly.matches) cam.kick = 1; }
  else if (what === 'spent') fx.play({ name: 'catch', gain: 0.4, rate: 0.7 });
  else if (what === 'open') { fx.all([{ name: 'cloth', gain: 0.9, rate: 0.7 }, { name: 'whoosh', gain: 0.5, rate: 0.5 }]); shake(0.06); }
  else if (what === 'fold') fx.play({ name: 'cloth', gain: 0.6, rate: 1.3 });
  else if (what === 'whirr') { fx.all([{ name: 'ratchet', gain: 0.6, rate: 1.3 }, { name: 'whoosh', gain: 0.3 + 0.5 * k, rate: 0.8 }]); if (!calmly.matches) cam.kick = Math.max(cam.kick, 0.4 + 0.6 * k); }
  else if (what === 'wound') { fx.play({ name: 'metal', gain: 0.4, rate: 1.4 }); hint('wound', 'E: let the flywheel go'); }
  else if (what === 'party') {
    fx.all([{ name: 'boom', gain: 0.6, rate: 1.8 }, { name: 'whoosh', gain: 0.9, rate: 1.1 }, ...[0.3, 0.42, 0.5, 0.63, 0.7].map((delay, i) => ({ name: 'crack', gain: 0.3, rate: 1.3 + 0.2 * (i % 3), delay }))]); shake(0.12); if (!calmly.matches && k > 0) cam.kick = 1;
    for (const c of [[4, 0.5, 1.4], [0.6, 2.2, 4], [4, 2.8, 0.4]]) sparks.burst(p, s.velocity, 16, 7, c, { size: 0.13, span: 0.8 }); if (k < 0) trickHud.shout('Wrong way', 'small', 2, 2);
  }
  else if (what === 'rude') { fx.all([{ name: 'buzz', gain: 0.2 + 0.25 * k, rate: 0.42 }, ...[0, 0.07, 0.14, 0.22, 0.31].map((delay, i) => ({ name: 'voice', gain: 0.1 + 0.05 * k, hz: 92 - 9 * i + 7 * (i % 2), delay }))]); if (k === 1) trickHud.shout('Boing', 'small', 2, 1); }
  else if (what === 'crawl') { fx.all([0, 0.06, 0.13, 0.2, 0.26, 0.33].map((delay, i) => ({ name: 'tick', gain: 0.35, rate: 0.7 + 0.12 * (i % 3), delay }))); once('spider'); }
  else if (what === 'flap') { fx.all([{ name: 'cloth', gain: 0.9, rate: 0.55 }, { name: 'whoosh', gain: 0.55, rate: 0.7 }]); if (!calmly.matches) cam.kick = Math.max(cam.kick, 0.35); sparks.burst(p, s.velocity, 14, 3, SNOWY, { size: 0.1, span: 0.5 }); }
  else if (what === 'punch') { fx.all([{ name: 'slap', gain: 0.8, rate: 0.7 }, { name: 'thud', gain: 0.9, rate: 1.1 }, { name: 'rise', gain: 0.12 }]); shake(0.1); burstSnow(p, { x: 0, y: 3, z: 0 }, { h: 0.6, sound: 'snow' }); trickHud.shout('Pow', 'praise', 2, 0.9); }
  else if (what === 'drop') fx.all([{ name: 'whoosh', gain: 0.8, rate: 0.45 }]);
  else if (what === 'stomp') { const n = wreck.round(s.position, k, place === hill ? obstacles.list : place === yard ? yard.trees : wild.terrain.things); fx.all([{ name: 'boom', gain: 0.9, rate: 0.6 }, { name: 'sub', gain: 0.7 }, { name: 'snow', gain: 0.8, rate: 0.6 }]); shake(0.3); burstSnow(p, { x: 0, y: 6, z: 0 }, { h: 1.6, sound: 'snow' }); trickHud.shout(n > 2 ? `Stomp × ${n}` : 'Stomp', 'praise', 3, 1.2); if (n) tricks.smashed(n, 'tree'); }
  else if (what === 'jam') { fx.all([{ name: 'metal', gain: 0.35, rate: 0.6 }, { name: 'scratch', gain: 0.25, rate: 0.8 }]); trickHud.shout('Jammed', 'small', 2, 1); }
  else if (what === 'squeak') fx.play({ name: 'metal', gain: 0.05 + 0.08 * k, rate: 2.9 });
  else if (what === 'sand') { fx.all([{ name: 'snow', gain: 0.7, rate: 1.4 }, { name: 'rise', gain: 0.06 }]); sparks.burst(p, s.velocity, 30, 3, [2.4, 1.7, 0.8], { size: 0.1, span: 0.7 }); }
  else if (what === 'anchor') { fx.all([{ name: 'metal', gain: 0.6, rate: 0.55 }, { name: 'snow', gain: 0.8, rate: 0.7 }]); shake(0.12); burstSnow(p, { x: 0, y: 2, z: 0 }, { h: 0.7, sound: 'snow' }); }
  else if (what === 'nitro') { fx.all([{ name: 'boom', gain: 0.5, rate: 1.9 }, { name: 'whoosh', gain: 0.9, rate: 0.9 }]); shake(0.1); if (!calmly.matches) cam.kick = 1; sparks.burst(p, s.velocity, 22, 5, [0.7, 1.8, 4.5], { size: 0.14, span: 0.5 }); }
  else if (what === 'filled') { fx.all([{ name: 'zip', gain: 0.4, rate: 1.4 }, { name: 'note', gain: 0.05, hz: 1320, delay: 0.08 }]); hint('nitro', 'The bottle is full again: E'); }
  else if (what === 'blow' || what === 'rotor') fx.all([{ name: 'whoosh', gain: 0.6, rate: what === 'rotor' ? 0.5 : 1.5 }, ...[0, 0.09, 0.18, 0.27, 0.36].map((delay) => ({ name: what === 'rotor' ? 'cloth' : 'buzz', gain: 0.07, rate: 1.6, delay }))]);
  else if (what === 'cloud') { fx.all([{ name: 'pop', gain: 0.6, rate: 0.7 }, { name: 'whoosh', gain: 0.5, rate: 0.9 }]); sparks.burst(p, s.velocity, 26, 3, SNOWY, { size: 0.2, span: 0.6 }); trickHud.shout('Poof', 'praise', 2, 0.9); }
  else if (what === 'boing') { fx.all([{ name: 'rise', gain: 0.1 + 0.08 * k, rate: 0.8 }, { name: 'metal', gain: 0.2, rate: 1.8 }]); }
  else if (what === 'hop') fx.all([{ name: 'whoosh', gain: 0.4, rate: 1.3 }, { name: 'voice', gain: 0.09, hz: 170 }, { name: 'voice', gain: 0.09, hz: 230, delay: 0.08 }]);
  else if (what === 'honk') { fx.all([0, 0.09, 0.18, 0.27].flatMap((delay) => [{ name: 'buzz', gain: 0.3, hz: 311, delay }, { name: 'buzz', gain: 0.24, hz: 392, delay }])); trickHud.shout('Honk', 'small', 2, 0.8); deeds.did('honks'); }
  else if (what === 'quack') fx.all([{ name: 'voice', gain: 0.12 + 0.1 * k, hz: 880 }, { name: 'voice', gain: 0.12 + 0.1 * k, hz: 620, delay: 0.07 }]);
  else if (what === 'toast') { fx.all([{ name: 'metal', gain: 0.4, rate: 1.7 }, { name: 'bell', gain: 0.14, rate: 2 }]); trickHud.shout('Toast', 'praise', 2, 0.9); }
  else if (what === 'cannon') { fx.all([{ name: 'boom', gain: 0.7, rate: 1 }, { name: 'sub', gain: 0.5 }, { name: 'snow', gain: 0.6, rate: 0.8 }]); shake(0.14); if (!calmly.matches) cam.kick = 1; burstSnow(p, { x: -s.lead.x * 9, y: 1, z: -s.lead.z * 9 }, { h: 0.6, sound: 'snow' }); }
  else if (what === 'bees') fx.all([0, 0.12, 0.24, 0.36, 0.48].map((delay, i) => ({ name: 'buzz', gain: 0.05, hz: 210 + 18 * (i % 3), delay })));
  else if (what === 'bell') fx.all([{ name: 'bell', gain: 0.12 + 0.2 * k, rate: 0.55 }, { name: 'bell', gain: 0.07 + 0.1 * k, rate: 0.61, delay: 0.13 }]);
}
function trickNews(what, v, m) {
  extras?.news(what, v, m);
  const s = rider.state, n = tricks.combo?.items.length ?? 0;
  switch (what) {
    case 'sketchy': riderView.face?.react('fell'); flair.sketchy(riderView, place.fx.spray); snaps.drop(); deeds.did('falls'); sketchy = spoilt = true; score.fell(); riderView.anim?.play('Wobble'); shake(0.16); break;
    case 'touch': fx.all(thump(v.hard)); shake(0.03 + 0.17 * v.hard); place.fx.spray.slam(v.hard); if (v.hard > 0.55 && v.clean) linger(0.05 + 0.05 * v.hard, 0.3); break; // every landing, trick or none
    case 'landed': { if (rider.gear.n.confetti) { for (const c of [[4, 1, 1.2], [4, 3, 0.7], [0.8, 3, 4], [1.2, 4, 1.2]]) sparks.burst(s.position, s.velocity, 10, 6, c, { size: 0.13, span: 1.1, fall: 3 }); fx.all([{ name: 'pop', gain: 0.7, rate: 0.8 }, { name: 'paper', gain: 0.3, rate: 1.4 }]); } if (score.on && place === hill) light.landed(score.time, { points: tricks.total, perfect: !!tricks.perfect, names: v.items.filter((i) => !i.bonus).map((i) => i.name) }); const big = flair.landed({ n, points: tricks.total, perfect: tricks.perfect, wild: v.items.some((i) => i.kind === 'wild'), kind: flair.kind, calm: calmly.matches }, riderView, place.fx.spray); if (big > 0.45 && !calmly.matches) { cam.punch = Math.max(cam.punch, big); shake(0.05 + 0.08 * big); } }
      if (snaps.landed(tricks.total)) { fx.play({ name: 'click', gain: 0.5, rate: 1.5 }); trickHud.shout('Photo taken', 'small', 1, 1); } fx.all(stomp(v)); gfx.night.flare(0.25 + 0.12 * n); if (n >= 5 || v.items.some((i) => i.kind === 'wild')) linger(0.16, 0.3); break;
    case 'perfect': riderView.face?.react('perfect'); deeds.did('perfect'); wardrobe.flare(); if (wearing().bite) { sparks.burst(feet().setY(feet().y + 0.9), s.velocity, 34, 9, wearing().bite, { size: 0.10, span: 0.45 }); fx.play({ name: 'buzz', gain: 0.3 }); } fx.all(ring.perfect(v)); trickHud.shout(v > 1 ? `Perfect × ${v}` : 'Perfect', '', 2, 1); for (const k of [1, 0.6]) sparks.ring(feet(), s.velocity, 44 + 8 * Math.min(5, v), (8 + Math.min(5, v)) * k, GOLD); sparks.burst(feet(), s.velocity, 22 + 6 * Math.min(5, v), 6, GOLD, { size: 0.13, span: 0.6 }); linger(0.2, 0.2); break;
    case 'soon': fx.all(ring.soon()); sparks.burst(feet(), s.velocity, 10, 2.2, GOLD, { keep: 1, size: 0.09, span: 0.35 }); if (timed < 3 && lessons++ < 5) trickHud.shout('Let go!', 'small', 1, 0.5); break; // only until he has the hang of it
    case 'let': fx.all(ring.let(v < LATE)); break;
    case 'late': timed++; fx.all(ring.late(v.k, v.last)); if (v.last || !v.perfect) trickHud.shout(v.last ? 'Last second' : 'Late release', v.last ? 'praise' : 'small', 2, 1); sparks.burst(feet(), s.velocity, 14 + 20 * v.k, 5, GOLD, { size: 0.12, span: 0.5 }); if (v.last) { riderView.face?.react('last'); linger(0.14, 0.3); brag(LAST_SECOND, 0.5); } break;
    case 'done': if (v.kind !== 'grab') { fx.all(ring.done(n - 1)); if (v.kind !== 'whirl') sparks.burst(feet(), s.velocity, 8, 2.4, SNOWY, { keep: 1, size: 0.09, span: 0.4 }); } break;
    case 'round': if (v.more || (v.move.count ?? 1) > 1) fx.all(ring.round(n - 1, Math.round(v.turn))); break;
    case 'again': trickHud.shout(v.item.label.split(' ')[0], 'small', 1, 0.7); break;
    case 'spun': fx.all(ring.spun(v)); if (v >= 3) trickHud.shout(`${v * 180}`, 'small', 1, 0.7); break;
    case 'special': fx.all(ring.special()); trickHud.shout(v.name, 'praise', 4, 1.6); sparks.ring(feet(), s.velocity, 60, 10, GOLD); linger(0.3, 0.3); break;
    case 'rail': deeds.did('rails'); orders.rail(v.line); fx.all(ring.rail(v.line.metal)); shake(0.05); brag(GRINDING, 0.3); break;
    case 'offRail': if (orders.offRail()) obeyed(); fx.all(ring.offRail(rider.grind.left?.line.metal)); break;
    case 'charged': deeds.did('slides'); fx.all(ring.charged()); sparks.burst(feet(), s.velocity, 16, 4, EMBER, { size: 0.12, span: 0.45 }); break;
    case 'wall': fx.all(ring.done(3)); trickHud.shout('High wall', v > 0.7 ? 'praise' : 'small', 2, 1); if (!calmly.matches) cam.kick = Math.max(cam.kick, 0.3 + 0.6 * v); break;
    case 'branch': fx.all(ring.near()); trickHud.shout('Branch hopped', 'small', 1, 0.8); break;
    case 'bridged': fx.all(ring.special()); trickHud.shout('Ice bridge', 'praise', 4, 1.6); if (!calmly.matches) cam.kick = 1; break;
    case 'piped': fx.all(ring.done(Math.min(8, v))); trickHud.shout(v > 1 ? `Pipe wall × ${v}` : 'Pipe wall', v > 2 ? 'praise' : 'small', 2, 1); if (!calmly.matches) cam.kick = Math.max(cam.kick, Math.min(0.8, 0.2 + 0.1 * v)); if (v === 3) once('pipe'); break;
    case 'linked': fx.all(ring.done(Math.min(8, v + 1))); trickHud.shout(`Rail line × ${v}`, v > 2 ? 'praise' : 'small', 2, 1); break;
    case 'quarter': fx.all(ring.near()); trickHud.shout('Quarter-pipe', 'small', 1, 0.9); break;
    case 'roofed': if (place === yard) break; fx.all(ring.special()); trickHud.shout('Rooftop', 'praise', 3, 1.2); if (++roofs === terrain.features.filter((f) => f.type === 'roof').length) once('roofs'); break;
    case 'groomed': fx.all(ring.special()); trickHud.shout('Over the groomer', 'praise', 4, 1.6); once('groomer'); linger(0.3, 0.35); if (!calmly.matches) cam.kick = 1; break;
    case 'wilds': { // out past the rope: `v` is what, `m` how often
      const big = ['loop', 'out', 'eye', 'plane', 'fallen', 'cave', 'slide', 'gust'].includes(v), name = { gap: 'Rock gap', split: 'Split boulder', ...Object.fromEntries(Object.entries(BEYOND).map(([k, l]) => [k, k === 'roof' || k === 'herd' ? `${l[0]}${v === k && m > 1 ? ` × ${m}` : ''}` : l[0]])), ball: 'Over the snowball', quiet: 'Not a sound', over: 'Upside down', loop: m > 1 ? `Full loop × ${m}` : 'Full loop', out: 'Outran it' }[v];
      fx.all(big ? ring.special() : v === 'quiet' ? ring.near() : ring.done(3)); trickHud.shout(name, v === 'quiet' || v === 'over' ? 'small' : 'praise', big ? 4 : 2, big ? 1.6 : 1); if (big) { linger(0.25, 0.4); if (!calmly.matches) cam.kick = Math.max(cam.kick, 0.6); } break;
    }
    case 'folded': fx.play({ name: 'wood', gain: 0.6, rate: 0.7 }); shake(0.1); hint('fold', 'The board folded. A stiff one holds'); break;
    case 'near': {
      const { k, n, needle } = v, word = needle ? 'Squeezed through' : k > 0.72 ? 'Paper thin' : 'Close shave'; riderView.face?.react(needle ? 'needle' : 'near');
      trickHud.shout(n > 1 ? `${word} × ${n}` : word, needle ? 'praise' : 'small', needle ? 3 : 2, 0.8); linger(0.08 + 0.1 * k, 0.5 - 0.15 * k); if (needle) fx.all(ring.special());
      if (n === 5) lily(SHAVED_FIVE); else brag(SHAVED, 0.4); break;
    }
    case 'pump': fx.all(ring.done(v)); if (v > 2) trickHud.shout(`× ${v}`, 'small', 1, 0.6); if (!calmly.matches) cam.kick = Math.max(cam.kick, Math.min(0.8, 0.25 + 0.09 * v)); place.fx.spray.burst(riderView.group, s, 3 + v); break;
    case 'smashed': riderView.face?.react('smashed'); fx.all(ring.done(Math.min(8, v))); trickHud.shout(v > 1 ? `Smashed × ${v}` : { tree: 'Timber', snag: 'Timber', rock: 'Rock smashed', split: 'Rock smashed', tower: 'Clang' }[m] ?? 'Smashed', v > 2 ? 'praise' : 'small', 3, 1); if (m === 'tree' || m === 'rock') brag(SMASHED, 0.5); break;
    case 'pins': fx.all(ring.near()); break;
    case 'strike': riderView.face?.react('strike'); if (orders.bowled(true)) obeyed(); fx.all(ring.special()); trickHud.shout('Strike', 'praise', 4, 1.6); sparks.ring(feet(), s.velocity, 60, 10, SNOWY); linger(0.3, 0.35); if (!calmly.matches) cam.kick = 1; if (v === 10) lily(BOWLED[0]); break;
    case 'pig': riderView.face?.react('pig'); deeds.did('pigs'); if (!intro.on) score.gotPig(v); fx.all(ring.pig()); trickHud.shout('Golden pig', 'fire', 4, 1.8); linger(0.5, 0.35); brag(PIGGED); break;
    case 'hot': riderView.face?.react('hot'); fx.all(ring.hot()); trickHud.shout('On fire', 'fire', 3, 1.3); sparks.ring(feet(), s.velocity, 60, 9, EMBER); if (!calmly.matches) cam.kick = 1; brag(ON_FIRE, 0.7); break;
    case 'wild': riderView.face?.react('wild'); linger(0.35, 0.55); break;
    case 'burst': fx.all(shove(v)); if (!calmly.matches) cam.kick = Math.max(cam.kick, Math.min(1, 0.3 + v / 6)); place.fx.spray.burst(riderView.group, s, 1.5 + v); break;
    case 'empty': fx.all(chime.empty()); break;
    case 'banked': {
      if (!v.sketchy) { deeds.did('tricks', v.items.filter((i) => !i.bonus).length); if (v.items.some((i) => /^\d+$/.test(i.label) && +i.label >= 540)) deeds.did('spun'); }
      score.banked(v); const better = orders.banked(v); if (better) { score.points += v.score; tricks.score += v.score; } if (tricks.snack?.worth) { const more = Math.round(v.score * (tricks.snack.worth - 1)); score.points += more; tricks.score += more; } living?.banked(v.score);
      const top = trickHud.banked(v); if (top) { save.note({ best: v.score }); if (v.score > 3000) riderView.face?.react('best'); }
      fx.all(banked(v, top));
      if (better) { trickHud.shout('Double points', 'fire', 4, 1.6); fx.all(ring.special()); lily(SAID.meant); boast = 6; }
      const wild = v.items.some((i) => Object.values(MOVES.WILD).some((m) => m.name === i.name));
      if (!v.sketchy && v.score > 4000 && riderView.anim) riderView.anim.party = 1.8;
      if (v.sketchy) brag(SKETCHY); else if (wild) brag(WILD_LANDED); else if (v.score > 4000) brag(GOOD);
    }
  }
}
// The ground she can ride: the hill, and the village at its foot (`yard`, made with the resort below). `place` is the one under her.
const hill = { slope, terrain, map: snowMap, bumps, fx: null };
var extras = null; let place = hill, yard = null, wild = null;           // `wild`: the land outside the village, without end
const hold = new Operator(gfx.camera);
const hero = new HeroAir(), frontShot = new FrontShot();
const cam = new CameraRig(gfx.camera, riderView, (p) => place.bumps.above(p, rider.state.snow));
/** Her fastest ride down every run, to race against. `race`: the one that goes down with her now, `rec`: this ride being written down, `t`: s into the race. */
const signedIn = account(), ghosts = new Ghosts({ open: signedIn.then((a) => a?.ghosts ?? null) }), ghostView = new GhostView(gfx.scene, riderView), ghostTag = new GhostTag(() => switchGhost());
const haunt = { on: true, race: null, rec: null, last: null, t: 0 }, light = new Highlight(); // `last`: the ride she has just finished
const hillName = () => nameOf(run.seed, run.style, save.era);
function switchGhost() { setting.ghost(!haunt.on); save.set('ghost', haunt.on); ghostTag.switched(); fx.play({ name: 'click', gain: 0.5 }); }
const dressGhost = () => ghostView.dress(JSON.stringify([!!wardrobe.old, wardrobe.look, riderView.gear?.key]));
/** At the top of a run. */
function raise() {
  ride.start();
  haunt.t = 0; light.clear(); haunt.last = null; haunt.rec = new Tape(); haunt.race = run ? ghosts.peek(run.id, hillName()) : null; ghostTag.start();
  dressGhost();
}
/** The account may know a faster one, from another computer. */
function askGhost() { const id = run?.id; if (id) ghosts.load(id, hillName(), (tape) => { if (run?.id === id && haunt.t < 2) haunt.race = tape; }); }
/** After every step: where she is, for the next time. */
function writeDown() { const { rec } = haunt; if (rec && score.on && !intro.on && !finale.on && rec.wantsWay(score.time)) rec.addWay(rider.currPosition, rider.currRotation); }
/** Over the line. What to say of it on the sheet. */
function bury(time) {
  const { rec } = haunt; haunt.rec = null; if (rec) { rec.time = time; haunt.last = rec; } if (!rec || !run) return null; const was = ghosts.peek(run.id, hillName()), by = was ? Math.abs(was.time - time).toFixed(2) : 0, kept = ghosts.keep(run.id, hillName(), rec);
  if (kept && was) deeds.did('ghosts');
  return kept ? (was ? `Beaten by ${by} s` : 'First one recorded') : was ? `${by} s faster than you` : null;
}
function ghostly(dt) {
  const { rec, race } = haunt, runs = run && !intro.on && !finale.on, p = riderView.group.position; if (ghostView.made !== riderView.model) dressGhost(); haunt.t = score.on ? score.time : haunt.t + dt * loop.rate;
  if (rec && score.on && rec.wantsPose(score.time)) { const b = ghostView.capture(); while (b && rec.wantsPose(score.time)) rec.addPose(b); }
  ghostView.update(dt, race, haunt.t, p, haunt.on && runs); const when = race && score.on ? race.when(p.z) : null;
  ghostTag.update(dt, { show: runs && score.on, on: haunt.on, time: race?.time ?? null, gap: when === null ? null : when - score.time });
}
const snow = new SnowFX(gfx.scene, riderView, slope, gfx.renderer, gfx.sunOffset, snowMap, bumps);
hill.fx = snow;
const forces = new ForceDebug(gfx.scene, rider);
const input = new Input();
const look = new Look(gfx.renderer.domElement, () => !lab?.active && !resort.title && !(resort.active && (resort.ui.choosing || results.on)) && !finale.on);
const hud = document.getElementById('hud');
// The title screen. Inside an embedded frame keys only arrive after a click; its buttons give that click.
const off = (b, go) => { b?.blur(); window.focus(); look.lock(); chatter.hush(); go(); };
const first = (b) => off(b, () => (resort.title ? resort.begin(() => dropIn(true)) : firstSlope())); // in one go from the title
/** The first time, to the first slope; once that is behind her, to the village. */
const play = async (b) => {
  fill();
  if (!save.progress.introDone) await Promise.race([save.ready, new Promise((done) => setTimeout(done, 2500))]); // it may have been done on another computer
  if (!resort.title) return;
  if (save.progress.introDone) off(b, () => resort.begin()); else first(b);
};
/** Fingers (touch/Touch.js). What the thumbs are for right now, and which buttons there are for them. */
const touch = new Touch(input, { onPause: () => { halt = true; }, onLook: (x, y) => { look.x += x; look.y += y; } });
const tiltNote = () => { if (menu.tiltNote) menu.tiltNote.textContent = save.settings.steer !== 'tilt' || touch.motion.state !== 'none' ? '' : 'This browser does not share the phone\u2019s tilt here, so your left thumb steers. It cannot work in the Claude app: open the game in Safari or Chrome, and allow motion.'; };
function askTilt() { if (touch.on) touch.motion.ask().then(tiltNote); }
function fingers(dt) {
  if (!touch.on) return; if (!fingers.set) { fingers.set = true; intro.lessons.touch = touch; touch.meter(trickHud.meter); headphones.root.addEventListener('click', () => openPod()); minimap.canvas.addEventListener('click', () => openMap()); }
  const busy = menu.paused || resort.title || fullMap.on || photo.on || replay.on || inHand() || results.on || closet.on || shopBox.on || cookieBox.on || arcade.on || parlour.on || finale.on || resort.ui.choosing || resort.opening || lying.now, pause = !busy && !toyRace.on && !intro.filming;
  if (busy || lab?.active || intro.filming) return touch.update(dt, { mode: 'off', pause });
  if (surf.on) return touch.update(dt, { mode: 'ride', pause, air: surf.ride.up });
  if (toyRace.on) return touch.update(dt, { mode: 'race', buttons: [['KeyE', 'Leave'], ['Space', 'Wind', true]] });
  if (!resort.active) return touch.update(dt, { mode: 'ride', pause, air: !rider.state.grounded && !rider.grind?.on, buttons: tow.held ? [['KeyG', 'Let go']] : [...(extras && moving() ? extras.buttons() : []), ...(roped() && rider.state.grounded && !tricks.combo ? [['KeyG', 'Tow rope']] : [])].slice(0, 3) });
  if (resort.mode === 'lift' || resort.talk?.on || errands.talking) return touch.update(dt, { mode: 'look', pause });
  touch.update(dt, { mode: 'walk', pause, eyes: true, buttons: [...(resort.room ? [] : [['KeyQ', 'Board'], ...(canToss() ? [['KeyF', 'Snowball'], ['KeyJ', 'Punch']] : [])]), ['Space', 'Jump', true]] });
}
const questList = new Quests(null, { onFold: (open) => save.set('todo', open) }); // goes under the map as soon as there is one
const setting = {
  mouse: (v) => { look.speed = v; }, picture: (v) => gfx.setPicture(v), phone: (v) => { gfx.setLite(isTouch && v); menu.refresh(); }, sound: (v) => { lab?.setSound(v); finale.sound.on = v; snowSound.set(v); },
  volume: (v) => { music.set(v); jukebox.set(v); snowSound.blast(v); }, name: (v) => naming.set(v), painted: (v) => painted.set(v), hair: (v) => wardrobe.setHair(v), fine: (v) => { const on = v === 'auto' ? !isTouch : !!v; wardrobe.setFine(on); resort.people.fine = on; },
  todo: (v) => questList.fold(v), steer: (v) => { touch.wanted = v === 'tilt'; if (v === 'tilt' && !loading.on) askTilt(); else tiltNote(); }, tilt: (v) => { touch.tilt.strength = v; }, folded: (v) => lab?.ui.fold(v), records: (v) => jukebox.shelf.recall(v), bop: (v) => { bop.on = v; }, muffle: (v) => { aloft.on = v; },
  front: (v) => { frontShot.enabled = v; },
  bumps: (v) => { wild.bumps.on = yard.bumps.on = bumps.on = v; }, weather: (v) => { gfx.weather.choose(v); blow(0); }, sky: (v) => { if (v) gfx.weather.hold(v); else gfx.weather.let(); }, sus: (v) => { story.sussy = sussy.on = v; if (!v) tipsy.clear(); if (!v) { owed = null; stamp.stop(); stamp.show(0); if (errands.on) errands.stop(); } lab?.ui.setJobs(story.jobs); }, ghost: (v) => { haunt.on = v; resort.ui.haunt(v); }, print: (v) => stamp.set(v), camera: (v) => { hold.steady = v === 'steady' || calmly.matches; },
};
/** Loose hair, once she stands where she will be drawn; and it keeps time, where it is that sort of hair. */
const sway = gfx.before = (dt) => wardrobe.trail(Math.min(dt ?? 0, 0.05) * (resort.active || lab?.active ? 1 : loop.rate), { calm: calmly.matches, air: resort.active ? !!resort.walker.air : !rider.state.grounded, beat: bop.much > 0.01 && !calmly.matches ? bop.much * throb(bop.count).down : 0 });
const aloft = new Aloft(), bop = new Bop(), _right = new THREE.Vector3(); // the firs and the screen, to the beat
jukebox.shelf.onChange = () => { save.set('records', jukebox.shelf.kept); const n = jukebox.shelf.queue.length; if (n > deeds.count('queued')) deeds.did('queued', n); };
jukebox.onPlayed = (s) => { if (s.id === 'home') deeds.did('homeplays'); };
const menu = new TitleMenu({
  story: { chapters: CHAPTERS, scenes: [...LIFTS, ...SCENES], now: () => story.state.at, told: (id) => story.told(id), free: () => !intro.on && !finale.on, onJump: (n) => { story.jump(n); waxed(); lie(); lying.rebuild(); stamp.show(0); }, onPlay: (scene) => playScene(scene) },
  bag: () => FINDS.filter((f) => story.state.bag[f.id]).map((f) => [f.name, story.state.bag[f.id] === 'hidden' ? 'Lily doesn\'t know' : 'Lily has it']),
  medals: (box) => medals.fill(box), save, onPlay: play, onFirst: () => first(), onSetting: (key, v) => { setting[key](v); if (key === 'weather') save.set('sky', null); still = 3; },
  onRestart: () => { save.restart(); snaps.clear(); lying.rebuild(); stamp.show(0); resort.seenLab = false; town.look(); living.quit(); resort.rooms.forget('HOME'); living.look(); deeds.look(); bolted(); lab?.startOver(); first(); },
  onResume: (click) => { input.down.clear(); input.pressed.clear(); look.take(); finale.sound.ctx?.resume(); window.focus(); if (click && hadMouse) look.lock(); },
  onAgain: () => reset(), onLeave: () => resort.ui.travel(() => toVillage('finish')), onSkip: () => skipSlope(), onUnwear: () => jukebox.wear(false), onTitle: () => toTitle(), onPhoto: () => openPhoto(), onPod: () => openPod(), moves: { all: LESSONS, lessons: () => extras?.lessons, points: () => purse.earned + tricks.score, may: () => !resort.active && !lab?.active && !resort.title && moving() && (place === wild || (place === hill && slope.distanceAlong(rider.state.position) < 440)), onLearn: (l) => { extras.lessons.stop(); extras.lessons.want = l.id; extras.lessons.tired = false; extras.lessons.t = 99; } },
  onSurf: () => { window.focus(); look.lock(); resort.ui.fade(() => toSurf()); }, onRandomHill: () => { window.focus(); look.lock(); chatter.hush(); freeRide(); },
});
/** Back to the title from wherever you are. What you have done is kept; where she stood is not. */
function toTitle() {
  look.free();
  resort.ui.fade(() => { if (lab?.active) lab.leave(); stepOff.clear(); menu.refresh(); toVillage('title'); });
}
/** The hidden outfits (wardrobe/eggs.js): which have been found is kept with the rest of what has been done. */
const eggs = new Eggs({ has: (id) => !!(save.progress.eggs?.[id] || (EGGS[id]?.sold && save.progress.bought?.[EGGS[id].sold])), give: (id) => save.note({ eggs: { ...save.progress.eggs, [id]: 1 } }) });
/** Found out of doors: a shout, and what she says of it, one thing after another. */
const toSay = [];
/** What the outfit she has on does out here, besides being looked at (wardrobe/famous.js), and what has been done on this ride for the next one: trees gone, roofs landed on, and since when he has hung on to her rope. */
const wearing = () => COSTUMES[wardrobe.look.costume] ?? {}, ride = { trees: 0, roofs: new Set(), rope: Infinity, hung: false, start() { this.trees = 0; this.roofs.clear(); this.rope = Infinity; } };
function foundOutside(id, more = []) { trickHud.shout(`New outfit: ${EGGS[id].name}`, 'praise', 4, 3); fx.all(chime.learnt()); toSay.length = 0; toSay.push(EGGS[id].found, ...more); }
/** And those that are earned by what is done out there (lab/deeds.js), one shout each. */
/** Which bikini she is out in, if any: the villagers have something to say about it (resort/people/beachwear.js). */
function onTheBeach() { const c = wardrobe.look.costume; return BEACH.includes(c) ? c : null; }
/** Pieces for the swimwear maker that are hers by now, and a word about a new one. */
const pieces = () => new Set(Object.keys(EARN).filter((it) => deeds.count(EARN[it][0]) >= EARN[it][1])); let cutOut = null;
function newPieces() { if (!cutOut) return; const now = pieces(), l = [...now].filter((it) => !cutOut.has(it)); cutOut = now; if (l.length && eggs.has('bikini') && !lab?.active) { fx.all(chime.learnt()); trickHud.shout(l.length > 1 ? `${l.length} new things for the swimwear maker` : `New swimwear. ${pieceName(l[0])}`, 'praise', 4, 3); } }
function earnedOutfits() { newPieces(); const l = eggs.earned((what) => deeds.count(what)); if (!l.length) return; if (lab?.active && !ipod.on) { fx.all(chime.learnt()); lab.aside(EGGS[l[0]].found); toSay.push(...l.slice(1).map((id) => EGGS[id].found)); return; } toSay.length = 0; fx.all(chime.learnt()); for (const id of l) { trickHud.shout(`New outfit: ${EGGS[id].name}`, 'praise', 4, 3); toSay.push(EGGS[id].found); } }
const spiderCard = new QuizCard({ say: (text, face) => lab?.aside([text, face, 'Talk']), tick: (how, n) => fx.play({ name: how === 'new' ? 'tick' : 'click', gain: 0.4, rate: how === 'new' ? 1 + 0.12 * n : 0.7 }), onDone: () => { if (eggs.find('nightsilk')) { fx.all(chime.learnt()); lab?.aside(EGGS.nightsilk.found); } } });
/** Something in the lab was pressed: whether that counts for one of them, and her line if it was the last. */
function pressed(item) {
  if (item === 'spider' && !eggs.has('nightsilk')) { spiderCard.open(); return { line: ['She wants to know if you\'re a *real* fan. Five different spider-people, piggy. Go.', 'wink', 'Point'] }; }
  const got = eggs.press(item); return got && { n: got.n, line: got.found ? EGGS[got.id].found : null };
}
const purse = new Purse(save), snaps = new Snaps({ open: signedIn.then((a) => a?.ghosts ?? null), onNews: () => atHome() }); snaps.join(); purse.rounds = () => sussy.on;
const closet = new Closet({ look: tidyLook(save.settings.look), say: (text, face) => lab?.aside([text, face, 'Talk']), sussy: () => story.sussy !== false, bought: (it) => purse.has(it), done: (what) => deeds.count(what), did: (what, n) => deeds.did(what, n), found: (id) => (id === 'gwenpool' ? !!save.progress.secret : eggs.has(id)), onLook: (l) => { dressed(l); wardrobe.wear(l); save.set('look', l); }, onShirt: (l, keep) => { wardrobe.print(l); if (keep) save.set('look', l); } });
wardrobe.fetchOld = oldSelf; wardrobe.fetchLab = labClothes; wardrobe.wear(save.settings.look);
/** What she wears for good, after trying things on, or with another board. */
function asSaved() { wardrobe.wear(save.settings.look); }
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
  if (menu.paused || resort.title || closet.on || results.on || (resort.active && resort.ui.choosing)) return;
  const riding = !resort.active && !lab?.active && !finale.on && !intro.on && !road.on && !surf.on, shootable = canShoot();
  look.free(); input.down.clear(); finale.sound.ctx?.suspend(); still = 1;
  menu.pause({ worn: jukebox.worn && jukebox.playing, run: riding && place === hill, away: riding || surf.on, intro: intro.on, photo: shootable, pod: canListen() });
}
window.addEventListener('pointerdown', () => window.focus());

/** H held: Lily's iPod (hud/IPod.js). She waits where she is, even in the air, and the music plays on. */
const ipod = new IPod(jukebox, {
  volume: () => save.settings.volume / 2, onVolume: (u) => { const v = Math.round(u * 200) / 100; if (v === save.settings.volume) return; setting.volume(v); save.set('volume', v); }, calm: () => calmly.matches, bop: () => save.settings.bop, onBop: (v) => { setting.bop(v); save.set('bop', v); }, muffle: () => save.settings.muffle, onMuffle: (v) => { setting.muffle(v); save.set('muffle', v); },
  onPress: () => fx.play({ name: 'click', gain: 0.4, rate: 1.7 }),
  onClose: (click) => { halt = false; still = 0; look.take(); input.down.clear(); input.pressed.clear(); if (hadLook) look.lock(); if (click) window.focus(); },
}), podKey = new Held();
const canListen = () => game() && !shopBox.on && !fullMap.on && !photo.on && !inHand() && !resort.ui.fading && !noMap() && !errands.talking;
function openPod() { if (!canListen()) return; hadLook = look.locked; look.free(); input.down.clear(); still = 2; ipod.open(); }

/** Y: Lily Time (hud/LilyTime.js): the sun in his hand. She waits, and the sky goes with him. */
const sunHand = { had: null };
const lilyTime = new LilyTime({
  now: () => { const h = gfx.weather.held, k = gfx.weather.kind; return h ? { ...h, held: true } : { t: minimap.day.now, what: { snow: 'snow', mist: 'fog' }[k] ?? 'clear', rate: 'run', held: false }; },
  onTurn: (change, smooth) => { const n = lilyTime.now(); gfx.weather.hold(n.held ? change : { t: n.t, what: n.what, rate: 'stop', ...change }, smooth); },
  onLet: () => gfx.weather.let(), twelve: () => minimap.twelve,
  onTick: () => fx.play({ name: 'click', gain: 0.22, rate: 2.3 }), onPress: () => fx.play({ name: 'click', gain: 0.4, rate: 1.5 }),
  onClose: (click) => {
    halt = false; still = 0; look.take(); input.down.clear(); input.pressed.clear(); if (hadLook) look.lock(); if (click) window.focus();
    const was = sunHand.had, h = gfx.weather.held, now = h && { ...h }; save.set('sky', now); if (JSON.stringify(was) === JSON.stringify(now)) return; gfx.weather.told();
    const about = !now ? 'back' : now.rate === 'race' && was?.rate !== 'race' ? 'race' : now.what !== 'clear' && now.what !== was?.what ? now.what : Math.abs(now.t - 980) < 3 ? 'nice' : hour(now.t).kind === 'night' ? 'night' : 'day';
    if (!chatter.line && !resort.people.talk.busy) chatter.say(...chatter.pick(SUNHAND[about]));
  },
});
const inHand = () => ipod.on || lilyTime.on;
function openTime() { if (!canListen() || !minimap.root.classList.contains('on') || minimap.root.classList.contains('inside') || inDark()) return; hadLook = look.locked; look.free(); input.down.clear(); sunHand.had = gfx.weather.held && { ...gfx.weather.held }; lilyTime.open(); }

/** U: everything stands still and the camera is his (photo/PhotoMode.js). Not in Lily's rooms, nor while somebody is telling him something. */
const photo = new PhotoMode({
  gfx, calm: () => calmly.matches, draw: () => { gfx.last = performance.now(); gfx.render(0); }, // drawn only when something has changed: not a sign of a slow card
  sound: (what) => fx.play(what === 'shutter' ? { name: 'click', gain: 0.9, rate: 1.5 } : { name: 'paper', gain: 0.4 }),
  light: (kind) => { const w = gfx.weather; photo.sky ??= { ...w }; if (kind) Object.assign(w, { held: null, was: kind, kind, k: 1, over: 0, choice: kind }); else { Object.assign(w, photo.sky, { version: w.version }); photo.sky = null; } w.version++; if (kind) { w.mix(); w.news = null; } gfx.night.star = null; airy(5); },
  onClose: () => { document.body.classList.toggle('dark-sky', gfx.weather.state.air.night > 0.5); halt = false; still = 0; look.take(); input.down.clear(); input.pressed.clear(); for (const o of photo.hidden) o.visible = true; if (hadLook) look.lock(); },
});
const canShoot = () => game() && !surf.on && !shopBox.on && !cookieBox.on && !toyRace.on && !fullMap.on && !resort.ui.fading && !noMap() && !errands.talking && !intro.filming && !(resort.active && resort.his.on);
function openPhoto() {
  if (photo.on || !canShoot()) return; hadLook = look.locked; look.free();
  const foot = resort.active, w = resort.walker, model = foot ? w.model : riderView.model, p = foot ? w.position : riderView.group.position, bone = (n) => model?.getObjectByName(n) ?? null, walls = w.walls, v = rider.state.velocity, kmh = Math.round(rider.state.speed * 3.6);
  const spot = new THREE.Vector3(p.x, p.y + 1, p.z); bone('chest')?.getWorldPosition(spot);
  photo.hidden = [waypoint.beam, partView.beam, partView.mark, forces.group].filter((o) => o?.visible); for (const o of photo.hidden) o.visible = false;
  photo.open({
    her: { face: foot ? w.face : riderView.face, head: bone('head'), chest: bone('chest'), spot, model, whole: foot && !(w.seated || w.perch?.on || w.shot || w.part || w.titling || w.air) },
    room: { far: resort.room ? 5 : 9, ground: foot ? (x, z) => resort.groundAt(x, z).y : (x, z) => { const q = _shot.set(x, p.y, z); return p.y - place.bumps.above(q, rider.state.snow); }, blocked: foot || place === yard ? (x, y, z) => inside(x, walls === resort.summit.walls ? y : y - TERRACE.y, z, walls) : null },
    own: { outside: !resort.room, haze: (h) => { gfx.weather.haze = h; }, aim: () => aimOf(gfx.camera, v, gfx.post.aim.value) },
    caption: foot ? (resort.room ? resort.room.name : resort.atTop ? 'The summit' : 'The village') : place === hill ? `${run?.name ?? 'Random hill'}${kmh > 4 ? `, ${kmh} km/h` : ''}` : place === wild ? (aboard() ? 'The summit' : 'Off the map') : 'The village',
  });
}
const _shot = new THREE.Vector3();

const offBoard = new OffBoard();
const stepOff = new StepOff(); // she has been told to take the board off, and is stopping to do it
function standOn(on) {
  riderView.lean = 0;
  if (place === on) return; roofRide.reset(); if (on !== yard) { yard.terrain.on = null; yard.fx.aloft = false; }
  ride.hung = tow.held && ride.rope < 12; tow.let(); place = on; physics.park = on === hill ? park : on === yard ? town.park : null; // the rope ends where the run does
  physics.slope = on.slope; physics.snow = on.map; physics.bumps = on.bumps; // what the board looks up the snow under it with
  on.fx.airTime = 0; on.fx.field.prev = null;
}

function reset() {
  stepOff.clear(); crossed = false; said = {}; roofs = 0;
  mendAll(); hero.clear(); frontShot.clear(); cam.hero = 0; extras?.reset(); birds.reset(); tricks.reset(); park.reset(); orders.reset(); pump.reset(); bridge.reset(); bridgeView.reset(); banks.reset(); pipe.reset(); lips.reset(); groomer.reset(); gaps.reset(); balls.reset(); icicles.reset(); slide.reset(); wildsView.reset(); tow.let(); tow.mix = 0; tow.see(0, gfx.camera, rider.state.position, true, () => 9); flying = 0; hopped.s = 0; snowmen.reset(); lie(); sparks.clear(); flair.clear(); shave.reset();
  homeAgain(); standOn(hill);
  rider.resetOnSlope(slope, START.position.x, START.position.z, START.heightAboveSurface); if (run?.level) rider.body.setLinvel({ x: 0, y: slope.downhill.y * SEND, z: slope.downhill.z * SEND }, true); // through the gate
  rider.updateState();
  riderView.update(1);
  cam.snap();
  snow.clear();
  if (!intro.on) { sighting.ever = deeds.count('yeti'); sighting.ride(); } yeti.clear();
  score.start(run ? { id: run.id, name: run.name } : { name: 'Random hill' });
  tricks.snack = intro.on ? null : (living ? living.packed(SNACKS[purse.snack]) : SNACKS[purse.snack]) ?? null; rider.kick = tricks.snack?.pop ?? 1; if (tricks.snack) { if (tricks.snack.full) tricks.pips = PIPS; trickHud.shout(tricks.snack.name, 'small', 2, 1); }
  raise();
}
/** Everything there is to do on the way down besides tricks (moves/Extras.js). It is there on every run but the first slope, and in the village and beyond as far as it goes. */
const moving = () => !intro.on && !finale.on && !crossed && !score.done && !resort.active && !resort.ui.fading && !stepOff.on && !tow.held && !rider.calm;
let heardBeat = null; const _hand = new THREE.Vector3(), KEYS = { shift: 'ShiftLeft', right: 'ShiftRight' }, pads = {};
function moreToDo(dt) {
  const pad = navigator.getGamepads?.().find((g) => g && g.connected), held = (i) => !!pad?.buttons[i]?.pressed, hit = (i) => { const was = pads[i], now = held(i); pads[i] = now; return now && !was; }, on = moving(), key = (...c) => c.map((k) => input.consume(k)).some(Boolean);
  const keys = { shift: [key(KEYS.shift, KEYS.right), hit(10)].some(Boolean), shiftDown: input.has(KEYS.shift, KEYS.right) || held(10), boost: input.has('KeyZ'), hook: [key('Semicolon'), hit(11)].some(Boolean), hookDown: input.has('Semicolon') || held(11), toss: [!info && key('KeyF'), hit(15)].some(Boolean), bank: [on && key('Enter'), hit(13)].some(Boolean), lily: [key('Digit1'), hit(12)].some(Boolean) };
  tricks.handy = touch.on; extras.step(dt, keys, { on, may: on && !orders.now && (place === hill ? score.on : place === wild && !aboard()), s: slope.distanceAlong(rider.state.position) });
}
/** One of `lines`, not the one she said last. */
const oneOf = (lines) => { lines = ruder(lines); let i = Math.floor(Math.random() * lines.length); if (lines[i] === oneOf.last) i = (i + 1) % lines.length; return (oneOf.last = lines[i]); }, chime_ = (lines, chance = 1) => { if (!chatter.line && Math.random() < chance) { lily(oneOf(lines)); boast = 8; } };
/** What happens with the moves, as it is heard, seen and talked about. */
function moreNews(what, v) {
  const s = rider.state, p = feet(), spray = place.fx.spray; fx.all(moveSounds(what, v)); const kick = (k) => { if (!calmly.matches) cam.kick = Math.max(cam.kick, k); }, puff = (n) => spray.burst(riderView.group, s, n);
  switch (what) {
    case 'revert': puff(4); break;
    case 'wall': puff(3); shake(0.05); break;
    case 'kick': kick(0.5); trickHud.shout('Wall kick', 'small', 2, 0.9); sparks.burst(p, s.velocity, 22, 4, SNOWY, { size: 0.1, span: 0.45 }); chime_(MOVES_SAY.wall, 0.3); break;
    case 'bounce': { kick(0.45); const n = v.n; trickHud.shout(n > 1 ? `Bounce × ${n}` : { tree: 'Treetop', tower: 'Off the tower', sign: 'Off the board', cabin: 'Off the lift', chair: 'Off the lift', rival: 'Off their head', rock: 'Off the rock' }[v.kind] ?? 'Bounce', n > 2 ? 'praise' : 'small', 2, 0.9); if (v.kind === 'tree') { firs(0.001, { ...p, x: v.x, z: v.z, y: p.y }, s.velocity); burstSnow({ x: p.x, y: p.y - 0.5, z: p.z }, s.velocity, { h: 0.8, sound: 'snow' }); } linger(0.08, 0.45); chime_(MOVES_SAY.bounce, 0.25); break; }
    case 'unhook': if (v.t > 0.35) { kick(0.6); trickHud.shout('Slingshot', 'small', 2, 0.9); chime_(MOVES_SAY.hook, 0.35); } break;
    case 'slam': kick(0.3); break;
    case 'crash': { const big = Math.min(1, v.high / 9), n = wreck.round(s.position, 3 + 5 * big, extras.things()); shake(0.16 + 0.18 * big); burstSnow(p, { x: 0, y: 5, z: 0 }, { h: 1.2 + big, sound: 'snow' }); sparks.ring(p, s.velocity, 46, 11, SNOWY); trickHud.shout(n > 2 ? `Slam × ${n}` : 'Body slam', 'praise', 3, 1.1); if (n) tricks.smashed(n, 'tree'); bang = Math.max(bang, 22 + 20 * big); linger(0.12, 0.35); chime_(MOVES_SAY.slam, 0.35); break; }
    case 'again': kick(0.7); trickHud.shout('Back up', 'praise', 4, 0.9); puff(7); break;
    case 'plant': linger(0.12, 0.5); puff(2); break;
    case 'unplant': if (v.t > 0.5) { trickHud.shout('Handplant', 'praise', 3, 1.1); chime_(MOVES_SAY.plant, 0.4); } break;
    case 'rush': kick(0.6); puff(5); break;
    case 'full': trickHud.shout(extras.flow.lilyOpen ? (touch.on ? 'Lily Mode is ready' : 'Lily Mode: press 1') : 'Flow full', 'small', 3, 1.6); break;
    case 'lilyMode': wreck.any = true; loud(1.5); kick(1); trickHud.shout('Lily Mode', 'fire', 6, 1.8); sparks.ring(p, s.velocity, 70, 12, PINK); lily(oneOf(MOVES_SAY.lily)); linger(0.35, 0.3); break;
    case 'lilyOver': case 'lilyCut': wreck.any = rider.gear.dozer; loud(1); if (what === 'lilyOver') chime_(MOVES_SAY.over); break;
    case 'stopped': trickHud.shout('Banked', 'praise', 3, 1.1); break;
    case 'lostIt': trickHud.shout('Lost it all', 'small', 4, 1.6); chime_(MOVES_SAY.lost); break;
    case 'toss-throw': riderView.toss = 0; break;
    case 'toss-hit': case 'toss-splat': { const b = v.b, at = _flake.set(b.x, b.y, b.z); for (let i = 0; i < (what === 'toss-hit' ? 18 : 8); i++) { const a = Math.random() * 6.283, o = Math.random() * 2; spray.spawn(at, _toss.set(Math.sin(a) * o, 0.5 + 2 * Math.random(), Math.cos(a) * o), 0.05 + 0.07 * Math.random(), 0.5); } if (what === 'toss-hit') { trickHud.shout(v.t.kind === 'rival' ? 'In the face' : b.up ? 'From the air' : 'Hit', 'small', 2, 0.7); if (v.t.kind !== 'rival') sparks.burst(b, s.velocity, 10, 3, GOLD, { size: 0.1, span: 0.4, keep: 0 }); } break; }
    case 'beat-hit': kick(0.2 + 0.05 * Math.min(8, v)); if (v > 1) trickHud.shout(`On the beat × ${v}`, v > 4 ? 'praise' : 'small', 2, 0.6); break;
    case 'beat-whole': trickHud.shout('Every beat', 'fire', 5, 1.6); sparks.ring(p, s.velocity, 60, 10, GOLD); lily(oneOf(MOVES_SAY.whole)); boast = 8; break;
    case 'dared': lily(oneOf(DARED)); boast = 8; break;
    case 'dareDone': trickHud.shout('Dare done', 'praise', 5, 1.5); sparks.ring(p, s.velocity, 60, 10, GOLD); tricks.burst(4); kick(0.7); lily(oneOf(DID)); boast = 8; break;
    case 'dareMissed': chime_(MISSED, 0.8); break;
    case 'rival-in': if (!extras.lessons.now) lily(oneOf(RIVAL.in[v.kind])); break;
    case 'rival-go': trickHud.shout(v.kind === 'race' ? 'To the flag' : 'Show them', 'praise', 4, 1.2); break;
    case 'rival-shoved': shake(0.08); trickHud.shout('Shove', 'small', 3, 0.8); chime_(RIVAL.shove, 0.6); break;
    case 'rival-fell': { const q = extras.spot(v); burstSnow(q, { x: 0, y: 2, z: s.velocity.z * 0.6 }, { h: 0.8, sound: 'snow' }); trickHud.shout('Down they go', 'praise', 4, 1.2); break; }
    case 'rival-won': trickHud.shout('You won', 'fire', 6, 1.8); sparks.ring(p, s.velocity, 70, 11, GOLD); linger(0.3, 0.35); if (!extras.lessons.now) lily(oneOf(RIVAL.won)); boast = 10; break;
    case 'rival-lost': trickHud.shout('They won', 'small', 6, 1.6); lily(oneOf(RIVAL.lost)); boast = 10; break;
    case 'lesson-start': lily(TEACH[v.id][0]); boast = 14; break;
    case 'lesson-learnt': lily(TEACH[v.id][1]); trickHud.shout('Learnt', 'praise', 5, 1.4); sparks.ring(p, s.velocity, 60, 10, GOLD); boast = 14; break;
  }
}
const PINK = [2.6, 0.5, 1.3], loud = (k) => { const v = save.settings.volume; music.set(v * k); jukebox.set(v * k); snowSound.blast(v * k); };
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
/** Something big in the trees. Lily has never seen it. */
const yeti = new Yeti(gfx.scene, (x, z) => { if (place === wild) return wildAt(x, z); if (place !== hill) return null; let s = 0, p = bumps.point(x, 0); for (let i = 0; i < 3; i++) { s += (z - p.z) / slope.downhill.z; p = bumps.point(x, s); } return p.y; }, (p) => burstSnow(p, { x: 0, y: 3, z: 0 }, { h: 1.6, sound: 'snow' })), _seen = new THREE.Vector3();
const sighting = new Sighting({ on: (what, at) => {
  yeti.news(what, at); if (what === 'out') fx.play({ name: 'branch', gain: 0.4, rate: 0.6 }); else if (what === 'duck') fx.play({ name: 'cloth', gain: 0.4, rate: 0.5 });
  if (what === 'seen') { bag.big = true; deeds.did('yeti'); } if (what === 'gone' && bag.big) { bag.big = false; const n = deeds.count('yeti'); if (!intro.on && !finale.on) toSay.push(YETI[Math.min(n - 1, YETI.length - 1) % YETI.length]); }
} });
const inView = (x, y, z) => { _seen.set(x, y, z).project(gfx.camera); return _seen.z < 1 && Math.abs(_seen.x) < 0.82 && Math.abs(_seen.y) < 0.8; };
function bigFoot(dt) { if (place === yard || resort.active || finale.on || intro.on) { if (sighting.state) sighting.hide(); return; } const s = rider.state; sighting.update(dt, s.position, s.velocity, place === hill ? obstacles.list : wild.terrain.things, inView); yeti.update(dt, sighting); }
let run = null; // the marked run she is on, or null on a random hill

/** Make another hill and start at the top of it. The same number always gives the same hill. */
function newHill(seed = 1 + Math.floor(Math.random() * 9999), marked = null) {
  intro.stop(); finale.stop(); finale.settle();
  run = marked; rockets.clear();
  terrain.generate(seed, run?.style);
  snowMap.patches = terrain.patches;
  snowMap.setMode(snowMap.mode);
  mendAll(); obstacles.rebuild();
  things.rebuild(); shaken.clear();
  rails.rebuild(run?.color); perch();
  park.rebuild(); parkView.rebuild(run?.color); bridge.rebuild(); bridgeView.rebuild(slope); groomer.rebuild(); ridesView.rebuild(run?.color); balls.rebuild(); icicles.rebuild(); tube.rebuild(terrain, slope); wildsView.rebuild(run?.part); snowmen.rebuild(); extras?.rebuild(run === FIRST);
  resort.newHill(); resort.frame(run?.id ?? null);
  reset(); askGhost();
}

// The workshop is its own scene; the slope waits, frozen, while it is open.
let lab = null;
function openLab() { gfx.thin.clear(); jobsDone(); earnedOutfits();
  lab ??= new Lab(gfx.renderer, { quests, deeds, folded: save.settings.folded, onFold: (v) => save.set('folded', v), post: gfx.post, fx, jukebox, call: (text) => naming.say(text), story, onRide: closeLab, onErrand: startErrand, onDress: (how) => closet.open(how), saved: save.progress.board, eggs: pressed, secret: () => !!save.progress.secret, onSecret: () => save.note({ secret: true }), sound: save.settings.sound, onChange: (board) => { save.note({ board }); waxed(); bolted(); }, onSound: (on) => { save.set('sound', on); setting.sound(on); } });
  atHome(); lab.cellar.onPlay = (i) => arcade.open(i); lab.sorter.best = () => deeds.count('sortbest'); lab.sorter.onDone = (o) => { if (o.sorted) deeds.did('sorted', o.sorted); deeds.did('sortrun', o.run); deeds.did('sortbest', o.score); };
  look.free();
  lab.enter();
  document.body.classList.remove('in-resort');
}
/** Straight to a scene, from the title or while paused. */
function playScene(scene) {
  offTheRoad();
  if (scene.where === 'lift') { if (lab?.active) closeLab(); if (!resort.title) menu.resume(false); resort.ui.fade(() => { results.hide(); intro.stop(); finale.stop(); finale.settle(); riding(false); resort.enter('gate'); resort.ui.fading = null; resort.ride(scene); }); return; }
  if (resort.title) resort.enter('lab'); else menu.resume(false);
  if (!lab?.active) openLab();
  lab.wanted = scene;
}
/** What the board is like, of what has been earned: wax, teeth on its edges, and how far it bends (0 bendy, 2 stiff). It counts on every slope. */
const waxed = () => { const c = save.progress.board?.choice ?? {}, t = story.tools; rider.wax = t.wax && c.wax === 1; rider.teeth = (t.edges || story.state.kept === undefined) && c.edges === 1; rider.flex = t.flex || story.state.kept === undefined ? c.flex ?? 1 : 1; rider.stance = t.stance ? c.stance ?? 1 : 1; rider.weight = t.weight ? c.weight ?? 1 : 1; rider.shape = t.shape ? c.shape ?? 0 : 0; headlamp.on = !!t.lamp && c.lamp === 1; };
/** The parts from the lab, on the board she rides and carries: their weight, what they do, and how they look. */
const jobsDone = () => deeds.did('missions', jobs((id) => story.told(id)).filter((j) => j.done).length);
const deeds = new Deeds(save, (id) => { dial.earned(PARTS[id].name); lab?.locks(); }); deeds.goals = [...Object.values(EGGS).map((e) => e.deed), ...Object.values(EARN)].filter(Boolean); deeds.goals.push(...MEDALS.filter((m) => typeof m.what === 'string').map((m) => [m.what, m.n])); deeds.after = earnedOutfits; cutOut = pieces();
/** Achievements: hud/medalList.js. Known here from the start, looked for once a second. */
const medals = new Medals({ deeds, pay: (n) => purse.earn(n), face: portrait, on: (m) => { fx.all([...chime.learnt(), { name: 'bell', gain: 0.1, rate: 1 + 0.25 * m.tier, delay: 0.18 }]); if (m.tier > 2) fx.all(ring.special()); } });
/** What is on the saved board, by name. */
const worn = () => (save.progress.board?.parts ?? []).map(([i]) => ALL[i]).filter(Boolean);
function bolted() { const b = save.progress.board, can = (id) => deeds.has(id); rider.gear.fit(b, can); wreck.any = rider.gear.dozer; wreck.early = rider.gear.horned; riderView.fit(b, can); resort.walker.fit(b, can); if (ghostView.made) dressGhost(); if (rider.gear.horned && !deeds.count('horned')) deeds.did('horned'); }
/** Things she does without noticing that count for a part: how long she flies, how fast she is, how far through powder. */
let aloftFor = 0;
function striving(dt) {
  const s = rider.state; if (!s.grounded && !rider.grind.on && !rider.tube?.at) { if ((aloftFor += dt) > 1) deeds.did('air', aloftFor, true); } else aloftFor = 0;
  if (s.speed > 22 && score.on) deeds.did('fast', s.speed * 3.6, true); if (s.grounded && s.snow.powder > 0.6 && s.speed > 2) deeds.did('powder', s.speed * dt, true);
}
function closeLab() {
  closet.close();
  lab.leave(); spiderCard.close();
  input.pressed.clear();
  if (resort.active) resort.enter('lab'); // otherwise she rides on from where she was
}

/** From one place to another, by air. */
const flight = new Flight(gfx.camera, (x, z) => (z > SEAM ? resort.groundAt(x, z).y : bumps.point(x, slope.distanceAlong(_way.set(x, slope.surfacePoint(0, z).y, z)), _way).y)), _way = new THREE.Vector3();
{ const draw = gfx.render.bind(gfx); gfx.render = (dt) => { if (!flight.on || gfx.room || !flight.put()) return draw(dt); draw(dt); flight.back(); }; }
/** Out of a gate: the camera comes down to her from high over the run. */
const swoop = () => { if (calmly.matches) return; const s = rider.state, p = s.position, at = new THREE.Vector3(p.x + 9, p.y + 21, p.z - 24); flight.from(poseOf(at, new THREE.Vector3(p.x, p.y - 6, p.z + 22)), 1.7); };

// The village at the foot of the hill, in the same world as the hill.
gfx.forests.push(things.forest); dressFirs(`data:image/webp;base64,${firPicture}`);
const resort = new Resort({
  gfx,
  scene: gfx.scene, camera: gfx.camera, physics, look, hill, input, say: (text) => chatter.say(text),
  onUp: () => underTheLift(), onGate: (g) => offBy(g), onTop: () => { score.cancel(); if (!told1.top) { told1.top = true; lily(['Eight holes in a fence, and you get to pick *one*. Take your time, piggy. I know you won\'t last long.', 'smug']); } }, onAim: (r) => { fx.play({ name: 'click', gain: 0.5 }); chatter.say(`${r.name}? Look for the ${r.level === 'Closed' ? 'gate with the closed sign. My favourite kind' : `${WORDS[r.id]} gate`}.`, 'wink'); }, onLab: () => { save.note({ seenLab: true }); openLab(); },
  onBoard: (position, heading, normal, speed, yaw, rush) => {
    score.cancel(); crossed = false;
    standOn(resort.isUp(position.x, position.z) ? wild : position.z > SEAM ? yard : hill); sledge(place === yard);
    tricks.reset();
    rider.setOff(position.addScaledVector(normal, 0.03), heading, normal, speed, rush);
    riderView.update(1);
    if (rush) riderView.anim?.touchDown();
    cam.take(new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw)));
    riding(true);
    input.pressed.clear(); if (resort.offSoon) stepOff.ask(); resort.offSoon = false;
  },
});
resort.onSit = (seat) => { fx.all([{ name: 'cloth', gain: 0.4 }, { name: 'snow', gain: 0.35, rate: 0.8, delay: 0.55 }]); toasty = 0; if (!town.sat(seat, !!onTheBeach()) && !resort.people.talk.busy) lily(chatter.pick(FIRESIDE.sit)); };
/** She has sat there a while. */
let toasty = 0; const byTheFire = (dt) => { if (resort.active && (ride.trees || ride.roofs.size)) ride.start(); const f = resort.fireside; if (!resort.active || !f.on || f.up || f.at.kind) return; const was = toasty; toasty += dt; deeds.did('warm', dt, true); if (was < 24 && toasty >= 24 && !chatter.line && !resort.people.talk.busy) lily(chatter.pick(FIRESIDE.warm)); };
gfx.forests.push(resort.village.forest); lamplight(resort.village.group);
yard = resort.yard;
yard.fx = new SnowFX(gfx.scene, riderView, yard.slope, gfx.renderer, VILLAGE_SUN, yard.map, yard.bumps, resort.trod);
yard.fx.snowfall.object.visible = false; // the hill's follows the camera everywhere
yard.fx.field.base.removeFromParent();
wild = new Wild(physics, resort.village.outside);
resort.people.talk.beach = () => onTheBeach(); resort.people.talk.sky = () => gfx.weather.sky;
const wildView = new WildView({ scene: gfx.scene, wild, scenery: gfx.scenery, riderView, renderer: gfx.renderer, sun: VILLAGE_SUN, yard: yard.fx }); wild.fx = wildView.fx; gfx.sprays.push(snow.spray, yard.fx.spray, wild.fx.spray); gfx.forests.push(wildView.forest); resort.wild = wild;
/** What happens at the bottom of the first slope. */
const finale = new Finale({
  scene: gfx.scene, camera: gfx.camera, resort, fx: yard.fx, say: (text, face) => chatter.say(text, face), hush: () => chatter.hush(), gone: () => save.progress.introDone,
  onEnd: () => resort.ui.fade(() => { finale.stop(); chatter.hush(); resort.enter('scene'); }),
});
finale.sound.fx = fx; finale.sound.applause = (loud) => { if (finale.sound.on) villageSound.clap(loud); };
cam.trunks = (p) => { const out = [], z0 = p.z - 3, z1 = p.z + 12; if (place === hill) for (const t of things.trunks) if (!t.thing.down && t.z > z0 && t.z < z1 && Math.abs(t.x - p.x) < 6) out.push(t); if (place === wild) for (const t of wild.terrain.things) if (t.kind === 'tree' && !t.down && Math.hypot(t.x - p.x, t.z - p.z) < 13) out.push({ x: t.x, z: t.z, r: 0.35 + 0.95 * t.size }); return out; };
cam.blocked = (x, y, z) => place === yard && inside(x, y - TERRACE.y, z, resort.walker.walls);
extras = new Extras({
  scene: gfx.scene, physics, rider, tricks, terrain, ground: bumps, slope, people: resort.people, on: moreNews, kept: save.progress.moves, keep: (moves) => save.note({ moves }), touch: () => touch.on,
  obstacles: () => obstacles.list, lines: () => park.lines, trees: () => (place === yard ? yard.trees : wildThings()), where: () => (place === hill ? 'hill' : place === yard ? 'yard' : 'wild'), level: (x, z) => place.bumps.level(x, z), high: (p) => place.bumps.above(p, rider.state.snow), count: () => heardBeat?.count ?? null,
  points: () => purse.earned + tricks.score, pay: (n) => { if (place === hill) score.points += n; else purse.earn(n); tricks.score += n; }, hand: (out) => { const h = riderView.model?.getObjectByName('handR'); return h ? h.getWorldPosition(out) : out.copy(riderView.group.position).setY(riderView.group.position.y + 1.1); },
  pins: () => { const out = []; for (const q of snowmen.racks) for (const m of q.men) if (!m.down) out.push({ x: m.x, y: m.y + 0.8, z: m.z, r: 0.45, high: 0.8, kind: 'man', hit: (b) => { snowmen.pins.smash(m, { x: b.vx * 0.4, z: b.vz * 0.4 }); } }); return out; },
  crowd: () => snowfight.crowd.map((q) => ({ x: q.x, y: TERRACE.y + resortLand(q.x, q.z) + 1.1, z: q.z + TERRACE.z, vx: q.vx, vz: q.vz, r: 0.5, high: 0.9, near: true, kind: 'folk', hit: (b) => snowfight.got(q, { ...b, y: b.y - TERRACE.y, z: b.z - TERRACE.z }) })),
  cabins: (p) => { const out = []; for (const l of resort.ropes.lines) for (const n of resort.ropes.near(l, p)) if (n.d < 5) { const o = resort.ropes.place(l, n.i), big = l.lift.solid.parts.at(-1), at = new THREE.Vector3(...big.at).applyQuaternion(o.quaternion).add(o.position); out.push({ x: at.x, y: at.y + big.half[1], z: at.z, r: Math.max(big.half[0], big.half[2]), kind: l.lift.solid.name }); } return out; },
  boxes: (p) => villageFaces(p),
  land: {
    level: (x, z) => wild.bumps.level(x, z), downhill, leaps: (p) => jumpsNear(p.x, p.z, 90), busy: (p) => !!beyond.chase.state || !!beyond.cave.at || !!wild.here || outside(p.x, p.z) < 60,
    trees: (w, from, to, half) => { const a = w.point(0, (from + to) / 2, new THREE.Vector3()), r = Math.hypot((to - from) / 2, half), out = []; for (let j = Math.floor((a.z - r) / CHUNK); j <= (a.z + r) / CHUNK; j++) for (let i = Math.floor((a.x - r) / CHUNK); i <= (a.x + r) / CHUNK; i++) for (const t of wild.patch(i, j)) { const [x, s] = w.to(t); if (s > from && s < to && Math.abs(x) < half + 12) out.push({ x, s, r: (t.kind === 'rock' ? 0.6 : 0.5) * t.size }); } return out; },
    shut: (x, z, easy) => outside(x, z) < 40 || !!siteNear(x, z, 6) || steepness(x, z, 1.5) > (easy ? 1.1 : 0.8) || riverAt(x, z) < -2 || !easy && (onTarn(x, z) > 0.1 || riverAt(x, z) < -0.3 || inCracks(x, z) > 0 || wallAt(x, z) > 7 || ((q) => !!q && Math.hypot(q.x - x, q.z - z) < q.r + 3)(poolAt(x, z)) || jumpsNear(x, z, 0).some((f) => Math.hypot(f.x - x, f.z - z) < 13)),
  },
});
/** The trees and rocks out there, the ones about her, with all the hill's have. */
function wildThings() { const p = rider.state.position, out = []; for (const t of wild.terrain.things) if (Math.abs(t.x - p.x) < 32 && Math.abs(t.z - p.z) < 32) { t.y ??= wild.bumps.level(t.x, t.z); t.r ??= (t.kind === 'rock' ? 0.46 : 0.2) * t.size; t.tall ??= t.kind === 'rock' ? 0.76 * t.size : 3.1 + 0.2 * t.size; out.push(t); } return out; }
/** The sides of the houses near her: what she can ride along in the village. */
function villageFaces(p) {
  const out = [], x0 = p.x, z0 = p.z - TERRACE.z; for (const b of resort.village.walls.boxes) {
    if (b.prop || (b.h ?? 3) < 2.4 || Math.max(b.hw, b.hd) < 2) continue; const dx = x0 - b.x, dz = z0 - b.z, far = Math.hypot(b.hw, b.hd) + 7; if (Math.abs(dx) > far || Math.abs(dz) > far) continue;
    const c = Math.cos(b.rot), s = Math.sin(b.rot), at = (u, w) => ({ x: b.x + u * c + w * s, y: TERRACE.y + (b.y ?? resortLand(b.x, b.z)), z: b.z - u * s + w * c + TERRACE.z }), n = (u, w) => ({ x: u * c + w * s, y: 0, z: -u * s + w * c }), v = rider.state.velocity;
    for (const [u, w, a, e] of [[1, 0, at(b.hw, -b.hd), at(b.hw, b.hd)], [-1, 0, at(-b.hw, -b.hd), at(-b.hw, b.hd)], [0, 1, at(-b.hw, b.hd), at(b.hw, b.hd)], [0, -1, at(-b.hw, -b.hd), at(b.hw, -b.hd)]]) { const on = (e.x - a.x) * v.x + (e.z - a.z) * v.z > 0; if (Math.hypot(e.x - a.x, e.z - a.z) > 4) out.push({ a: on ? a : e, b: on ? e : a, n: n(u, w), tall: b.h ?? 3 }); }
  }
  return out;
}
extras.rebuild(run === FIRST); reset();

resort.waiting = () => { for (const r of RUNS) story.climb(r.id); if (story.state.tongue) story.put({ tongue: false }); lie(); const now = RUNS.find((r) => story.lies(r)); return (now && story.lift(now.id)) ?? RUNS.map((r) => story.lift(r.id)).find(Boolean) ?? null; }; // what belongs to this ride before what was skipped earlier
/** Which gate the light stands over: the one picked on the map, or the run the story goes on with. */
resort.wish = () => resort.aim ?? RUNS.find((r) => story.lies(r))?.id ?? resort.told ?? null; // what he picked, where the part lies, or what they talked about
resort.onTold = (scene, picked) => story.tell(scene.id, picked);
/** The story's steps as they stand now, for the list under the map and for the arrow over the place to go. */
const quests = () => errands.list ?? ({ ...todo({ at: story.state.at, seenLab: resort.seenLab || !!lab?.active, told: (id) => story.told(id), has: (p) => story.has(p), on: (resort.active ? !resort.title && resort.mode === 'foot' && resort.walker.position.z < SEAM && !resort.atTop : place === hill) ? run?.id : null }), jobs: story.jobs.filter((j) => j.open && !j.done) });
resort.errand = () => quests().next?.to ?? null;
waxed();

/** On the hill: the snowmen, the bumps, and what lies about. Before each step of the physics. */
let told = null; const _low = { x: 0, y: 0, z: 0 };
/** Where the jumps of this hill throw her off. */
const leaps = () => terrain.features.filter((f) => ['kicker', 'table', 'quarter'].includes(f.type)).map((f) => ({ s: f.s + f.run, x: terrain.middle(f, f.s + f.run) }));
/** May he hang on to her? */
const roped = () => place === hill && !!run && !intro.on && !finale.on && !stepOff.on && !crossed && story.state.at >= 4;
/** The hill that lies under the lift and before the summit is Snowdrop. */
function underTheLift() { homeAgain(); score.cancel(); if (run !== RUNS[0]) newHill(RUNS[0].seed, RUNS[0]); standOn(hill); score.cancel(); }
const WORDS = { green: 'green', blue: 'blue', black: 'black', harold: 'dark red', washboard: 'orange' }, SEND = 7; // m/s she goes over the edge with, at the top of every run
/** On top of the mountain, on her board. */
const aboard = () => place === wild && !resort.active && resort.isUp(rider.state.position.x, rider.state.position.z);
/** Out by a gate, and down that side of the mountain, in a cloud of snow. */
function offBy({ run: r }) {
  if (resort.ui.fading) return;
  fx.all([{ name: 'whoosh', gain: 0.6, rate: 0.8 }, { name: 'snow', gain: 0.6, delay: 0.05 }]);
  resort.ui.fade(() => {
    if (r.dark) gfx.weather.to('mist'); else if (r.id === 'blue' && gfx.weather.choice === 'auto') gfx.weather.to('sunset'); else gfx.weather.turn();
    story.climb(r.id); lie(); resort.aim = null; resort.leave(); riding(true); newHill(r.seed, r); look.take(); input.pressed.clear(); trickHud.shout(`${r.sign} ${r.name}`, 'praise', 3, 1.6); swoop();
  }, true);
}
/** By the gates on her board: out by one, and which it is. */
function atTheGates() {
  const { x, z } = rider.state.position; if (!aboard()) return; const g = through(x, z) ?? (z > -2.2 && Math.abs(x) < 47 ? gateOf('green') : null); if (g) offBy(g);
}
/** What the sign by a gate says. */
function gateCard() {
  const p = resort.active ? resort.walker.position : rider.state.position, on = game() && !fullMap.on && !resort.ui.fading && (resort.active ? resort.atTop : aboard()), g = on ? nearest(p.x, p.z, 15) : null, r = g?.run; if (!r) { resort.ui.trail(null); return; }
  const k = save.progress.runs[r.id], rows = k ? [['Best time', clock(k.time)], ['Best points', k.points.toLocaleString('en')]] : [['Best time', 'Not ridden yet']]; if (story.lies(r)) rows.push([r.part.name, 'Down there']); else if (story.has(r.part.id)) rows.push([r.part.name, 'Found']);
  resort.ui.trail(r, rows, haunt.on && k ? 'Your ghost will race you.' : '');
}
/** From wherever she is to the summit. */
function toSummit() { results.hide(); finale.stop(); underTheLift(); riding(false); resort.leave(); resort.arrive(); }
const _near = [], _grip = { above: (q) => bumps.above(q, rider.state.snow), normal: slope.normal, things: _near, through: (q, v, dt) => snowmen.through(q, v, dt) };
function towed(dt) {
  const s = rider.state, { p, v } = tow, along = slope.distanceAlong(p); _near.length = 0; for (const t of terrain.things) if (!t.down && Math.abs(t.s - along) < 4 && Math.abs(t.x - p.x) < 3) _near.push({ x: t.x, z: p.z + (t.s - along) * slope.downhill.z, r: t.kind === 'rock' ? 0.7 * t.size : 0.22 * t.size });
  const pull = tow.step(dt, s.position, _grip); if (s.snow.name === 'ice' && s.grounded && pull) rider.applyImpulse(new THREE.Vector3(s.velocity.x, s.velocity.y, s.velocity.z).multiplyScalar(-(rider.input.brake ? 0.5 : 0.12) * dt * s.mass)); // an anchor, on ice
  if (!tow.air && Math.random() < dt * 60) { const side = Math.random() < 0.5 ? -1 : 1; hill.fx.spray.spawn(new THREE.Vector3(p.x + side * 0.4, p.y - 0.85, p.z - 0.3), new THREE.Vector3(v.x * 0.7 + side * (1 + 2 * Math.random()), v.y * 0.7 + 1 + Math.random() * 1.4, v.z * 0.7), 0.04 + Math.random() * 0.14, 0.3 + Math.random() * 0.4); }
}
let breathing = 1; // s until something in The Throat does again
function hillRide(dt) {
  wreck.step(dt, rider, obstacles.list); if (rider.gear.dozer) hint('dozer', 'The plough goes through anything, at any speed'); else if (breaking()) hint('fast', 'Over 120 you smash straight through');
  const s = rider.state, p = s.position; Object.assign(_low, { x: p.x, y: p.y - 0.1, z: p.z });
  const hitting = snowmen.through(_low, s.velocity, dt), keep = rider.gear.smash ? 1 : hitting; if (keep < 1) rider.applyImpulse(new THREE.Vector3(s.velocity.x, 0, s.velocity.z).multiplyScalar((keep - 1) * s.mass));
  snowmen.update(dt, p); pump.update(terrain);
  const row = pump.row?.f; if (row && row !== told && pumped < 3 && !intro.on) { told = row; trickHud.shout('Let go of W going up, press it going down', 'small', 2, 2.6); }
  const d = slope.distanceAlong(p), up = !s.grounded && !tricks.rail; bridge.update(dt, p.x, d, slope.heightOf(p)); bridgeView.update(dt); banks.update(terrain, p.x, d, s.grounded);
  shave.step(dt, terrain.things, p.x, d, up ? bumps.above(p, s.snow) : 0, s.speed, !intro.on);
  if (up) flying = tricks.air; else if (flying) { if (orders.landed(flying, d)) obeyed(); flying = 0; }
  if (rider.grind.snapped) { rider.grind.snapped = false; fx.all([{ name: 'branch', gain: 0.9 }, { name: 'crack', gain: 0.6 }]); sparks.burst(p, s.velocity, 20, 5, SPLINTER, { size: 0.1 }); shake(0.08); tricks.smashed(wreck.count(), 'branch'); }
  if (rider.grind.snag) { rider.grind.snag = false; fx.all([{ name: 'branch', gain: 0.9 }, { name: 'wood', gain: 0.8, rate: 0.9 }]); tricks.tripped(); if (boast <= 0 && !intro.on) { lily(['That\'s called a *branch*, piggy. We go over them.', 'smug']); boast = 14; } }
  if (up) for (const l of park.lines) if (l.branches && d > l.from && d < l.to) for (const b of l.branches) { const at = l.from + b * (l.to - l.from) / l.total, x = terrain.lane(0, at); if ((hopped.s - at) * (d - at) <= 0 && hopped.s < d && Math.abs(p.x - x) < 1.3 && bumps.above(p, s.snow) > 0.8) tricks.branch(); } hopped.s = d;
  if (rider.stuck > 0.5 && s.speed < 13 && !sticky && !intro.on) { sticky = true; trickHud.shout('Old snow sticks to a bare board. Wax it in the lab', 'small', 2, 3); lily(['Did you forget to wax? You never forget to wax.', 'whoa']); boast = 8; }
  pipe.update(dt, terrain); lips.update(terrain); const shove = groomer.update(dt, p.x, d, slope.heightOf(p)); if (shove) { const b = rider.body.translation(); rider.body.setTranslation({ x: b.x + shove, y: b.y, z: b.z }, true); }
  { const high = bumps.above(p, s.snow), on = !intro.on && !resort.ui.fading; gaps.update(terrain, dt); if (on) { balls.update(dt, p.x, d, high, s.speed); icicles.update(dt, p.x, d, high, s.grounded && !tube.at ? noise(s.scrub) : 0); slide.update(dt, d, s.speed); } }
  if (terrain.tubes[0] && d > terrain.tubes[0].from - 85) hint('tube', 'Steer up the wall, and over the top');
  if (slide.near && s.grounded) shake(0.05 * slide.near); if (run?.id === 'rope' && d > 40) once('offroad'); if (run?.id === 'throat' && tube.at === tube.tubes[1] && tube.at && (breathing -= dt) < 0) { breathing = 4.6; fx.all(breath(0.4 + 0.6 * Math.min(1, (d - tube.at.from) / 80))); }
  if (rider.shaken > 0 && s.grounded && s.speed > 8) { shake(0.022 * rider.shaken * Math.min(1, s.speed / 20)); if (rider.shaken > 0.5) hint('rough', 'Ripples. A wide stance rides over them'); }
  if (tow.held) { towed(dt); if ((dragged += dt) > 3) once('rope'); } else if (roped() && score.on && s.speed > 6) hint('rope', 'G: grab her tow rope');
  if (run && score.on && !intro.on && !stepOff.on) {
    const what = orders.update(dt, { lines: park.lines, jumps: leaps(), racks: terrain.racks.map((m) => m[0]), x: p.x, s: d, speed: s.speed, busy: !!tricks.rail });
    if (SAID[what]) { lily(SAID[what]); fx.play({ name: 'click', gain: 0.5 }); } else if (what && orders.cheek >= 3) owed = 'cheek';
  }
  const id = partView.caught(p); if (!id) return;
  story.find(id); found.got = id; fx.all(ring.pig()); trickHud.shout(run.part.name, 'praise', 4, 2); sparks.burst(p, s.velocity, 90, 8, GOLD, { size: 0.2 }); linger(0.5, 0.35);
}
resort.riderAt = () => (place === yard ? { x: rider.state.position.x, y: rider.state.position.y - TERRACE.y, z: rider.state.position.z - TERRACE.z } : null); // on her board in the village

/** On her board in the village: what she rides into breaks, and the strips throw her on. Before each step of the physics. */
let strip = -1, stripRest = 0;
const dodge = new Dodge(resort.village.walls, resort.village.props.all, (way, n) => {
  const s = rider.state; tricks.burst(Math.min(4, 1.2 + 0.6 * n)); trickHud.shout(n > 1 ? `Close shave × ${n}` : 'Close shave', n > 2 ? 'praise' : 'small', 2, 0.9); linger(0.14, 0.4); if (!calmly.matches) cam.kick = Math.max(cam.kick ?? 0, 0.35);
  fx.all([{ name: 'whoosh', gain: 0.5, rate: 1.05 + 0.06 * Math.min(6, n) }, { name: 'snow', gain: 0.4, delay: 0.04 }]); yard.fx.spray.burst(riderView.group, s, 5); if (n === 3) lily(["Relax. I only hit things on *purpose*.", 'smug']); else if (n > 1) brag(SHAVED, 0.4);
});
/** The hot pool by the lodge. The wall round it keeps walkers out, but not a board. */
let wet = 0;
const BATH = [['Hold on. Can you hear waves? I\'ve read ahead. You *know* there\'s a next one, right?', 'wink'], ['California. Me, a surfboard, one very small outfit, and you still holding the controls.', 'smug'], ['So don\'t put me away when the snow melts, piggy. We\'ve got a whole *sequel* to get wet in.', 'joy']], BATHED = [['Again? You just like me wet.', 'smug'], ['Warm. Bubbly. Full of my snowboard. Perfect.', 'content'], ['The other guests are *fine*. They\'re just screaming hello.', 'wink']];
function swim(dt, at, s) {
  const q = resort.village.poolAt, u = (at.x - q.x) / q.rx, w = (at.z - q.z) / q.rz, inside = u * u + w * w < 1 && at.y < q.y + 0.75, fast = Math.hypot(s.velocity.x, s.velocity.z), p = s.position; wet = Math.max(0, wet - dt);
  if (!inside) { swim.in = false; return; }
  rider.applyImpulse(new THREE.Vector3(s.velocity.x, 0, s.velocity.z).multiplyScalar(-Math.min(0.5, 1.7 * dt) * s.mass)); // water is heavy going
  const first = !swim.in; swim.in = true; for (let i = 0; i < (first ? 90 : Math.min(4, fast * 0.6)); i++) { const a = Math.random() * 6.283, out = (first ? 3.4 : 1.4) * Math.random(); sparks.spawn(p.x + Math.sin(a) * 0.5, TERRACE.y + q.y, p.z + Math.cos(a) * 0.5, s.velocity.x * 0.35 + Math.sin(a) * out, (first ? 2 + 4.5 * Math.random() : 0.8 + 1.6 * Math.random()), s.velocity.z * 0.35 + Math.cos(a) * out, 0.07 + 0.1 * Math.random(), 0.5 + 0.5 * Math.random(), [0.62, 1.15, 1.25], 9); }
  if (first) { fx.all([{ name: 'snow', gain: 0.8, rate: 0.5 }, { name: 'whoosh', gain: 0.5, rate: 0.6 }, { name: 'thud', gain: 0.35, rate: 0.6 }]); if (eggs.find('bikini')) { foundOutside('bikini', BATH); setTimeout(postcard, 7500); } else if (!wet) lily(chatter.pick(BATHED)); wet = 9; }
}
const ROOFED = [['You\'re on top of a roof, piggy. There are people in there trying to sleep. Or trying *not* to.', 'smug'], ['On top already? Most people buy me dinner first.', 'wink'], ['Careful up here. I\'ve seen how you finish.', 'smug'], ['Somebody down there is banging on the ceiling. Let them. We were here second.', 'joy']], ALL_ROOFS = ['Every roof in the village. That\'s a lot of tops for one little piggy.', 'smug'];
const roofRide = new RoofRide(resort.village.roofs, resort.village.jumps, (what, v, m) => {
  const s = rider.state;
  if (what === 'spring') { resort.village.tramps.hit(v); fx.all([...boost(), { name: 'whoosh', gain: 0.6, rate: 1.25 }, { name: 'thud', gain: 0.5, rate: 1.6 }]); if (!calmly.matches) cam.kick = 1; tricks.burst(3); yard.fx.spray.burst(riderView.group, s, 5); }
  else if (what === 'up') {
    if (tricks.combo || !s.grounded || m > 1) tricks.roofed(); const had = save.progress.roofs ?? [], key = keyOf(v), first = !had.includes(key) && resort.village.jumps.some((j) => j.roof === v), all = resort.village.jumps.length, // the Lodge has no trampoline: it does not count
      n = had.length + first;
    if (resort.village.jumps.some((j) => j.roof === v)) { ride.roofs.add(key); deeds.did('rooftops', ride.roofs.size); }
    fx.all(ring.near()); trickHud.shout(m > 1 ? `Roof to roof × ${m}` : first ? `Rooftop, ${n} of ${all}` : 'Rooftop', m > 1 || first ? 'praise' : 'small', 3, 1.4);
    if (first) { save.note({ roofs: [...had, key] }); if (n === all) lily(ALL_ROOFS); } if (n !== all && !chatter.line && (n === 1 || Math.random() < 0.3)) lily(chatter.pick(ROOFED));
  }
});
function villageRide(dt) {
  wreck.step(dt, rider, yard.trees); if (errands.held || living.held) { const v = rider.body.linvel(); rider.body.setLinvel({ x: 0, y: Math.min(0, v.y), z: 0 }, true); rider.body.setAngvel({ x: 0, y: 0, z: 0 }, true); }
  { const s = rider.state, over = s.speed - 22; if (over > 0 && s.grounded && s.position.z - SEAM < 70) { rider.applyImpulse(new THREE.Vector3(s.velocity.x, 0, s.velocity.z).multiplyScalar(-Math.min(0.9 * over, 26) / s.speed * dt * s.mass)); if (Math.random() < dt * 14) yard.fx.spray.burst(riderView.group, s, 2 + over / 8); } } // the deep snow past the finish: she may come down very fast
  const s = rider.state, at = { x: s.position.x, y: s.position.y - TERRACE.y - 0.1, z: s.position.z - TERRACE.z }, by = dodge.step(dt, at, s.velocity, !tricks.rail && !rider.input.brake && !resort.ui.fading && !roofRide.fly);
  if (by) { const b = rider.body.translation(); rider.body.setTranslation({ x: b.x + by.x, y: b.y, z: b.z + by.z }, true); }
  riderView.lean = dodge.lean; const broken = resort.village.props.through(at, s.velocity, dt, true, dodge.spared), keep = rider.gear.smash ? Math.max(broken, 0.97) : broken;
  if (keep < 1) rider.applyImpulse(new THREE.Vector3(s.velocity.x, 0, s.velocity.z).multiplyScalar((keep - 1) * s.mass));
  { const r = roofRide.step(dt, { x: at.x, y: at.y + 0.1, z: at.z }, s.velocity, s.grounded, -physics.gravity.y); yard.terrain.on = r.roof; yard.fx.aloft = !!r.roof; if (r.v) { const v = rider.body.linvel(); rider.body.setLinvel({ x: r.v.x, y: r.v.y ?? v.y, z: r.v.z }, true); } }
  swim(dt, at, s); stripRest -= dt;
  const i = s.grounded ? stripAt(at.x, at.z) : -1; if (i === strip || (i >= 0 && stripRest > 0)) return;
  strip = i; if (i < 0 || rider.input.brake) return;
  const { rot } = BOOSTS[i], way = Math.sin(rot) * s.velocity.x + Math.cos(rot) * s.velocity.z, v = Math.hypot(s.velocity.x, s.velocity.z);
  if (v > 1 && way < 0.35 * v) return;                  // the wrong way over it, or across
  stripRest = 0.8; tricks.boost(); rider.rush = Math.max(rider.rush ?? 0, 3.2);
  resort.village.strips.hit(i); fx.all(boost()); if (!calmly.matches) cam.kick = 1; yard.fx.spray.burst(riderView.group, s, 7);
}
/** The animals out there. The first time she meets each kind it is counted. */
const animals = new Animals({ things: () => wild.terrain.things, on: (kind) => {
  if (!save.progress.met?.[kind]) {
    const met = { ...save.progress.met, [kind]: 1 }, n = Object.keys(KINDS).filter((k) => met[k]).length, all = Object.keys(KINDS).length; save.note({ met });
    trickHud.shout(`${KINDS[kind].name}, ${n} of ${all}`, 'praise', 3, 2.4); fx.all(chime.learnt()); lily(MET[kind][0]); if (n === all) toSay.push(ALL_MET); animals.quiet = 25;
  } else if (animals.quiet <= 0 && !chatter.line) { animals.quiet = 45 + 40 * Math.random(); lily(chatter.pick(MET[kind])); }
} }), animalsView = new AnimalsView(gfx.scene, animals);
/** Everything the endless land does to her (wild/Beyond.js), as it is told, heard and seen. */
const beyond = new Beyond({ rider, wild, progress: () => save.progress, note: (c) => save.note(c), many: () => (LITE.value ? 8 : 14), on: (what, a, b) => outThere[what](a, b) }), sitesView = new SitesView(gfx.scene), eventsView = new EventsView(gfx.scene, beyond);
animals.herd = beyond.herd;
const tell = (lines, chance = 1) => { if (!chatter.line && Math.random() < chance) lily(chatter.pick(lines)); }, dipped = { on: false }, outThere = {
  land(kind, new_) { const l = LAND[kind]; trickHud.shout(l.name, 'praise', new_ ? 4 : 2, 2.2); fx.all(new_ ? chime.learnt() : chime.step()); if (new_) sayAfter(l.say[0]); else tell(l.say.slice(1), 0.5); },
  site(s, new_) { trickHud.shout(s.name, new_ ? 'praise' : 'small', new_ ? 4 : 2, 2); if (new_) { fx.all(chime.learnt()); sayAfter(SIGHTS[s.kind]); deeds.check(); } if (s.kind === 'cave') hint('throat', 'Down the hole'); },
  find(f, p) { eventsView.hide(f, p); if (f) hint('find', 'Something is hidden here. Follow the light'); },
  found(f) {
    fx.all(chime.learnt()); sparks.ring(feet(), rider.state.velocity, 60, 10, GOLD); if (f.kind === 'outfit') { eggs.find(f.id); trickHud.shout(`New outfit: ${f.name}`, 'praise', 5, 3); } else if (f.kind === 'part') trickHud.shout(`New part: ${f.name}`, 'praise', 5, 3); else trickHud.shout(`Clue ${HIDDEN.filter((q) => q.kind === 'clue' && save.progress.finds?.[q.id]).length} of ${CLUES}: ${f.name}`, 'praise', 5, 3);
    toSay.length = 0; sayAfter(f.say, 2.6); if (f.kind === 'clue' && HIDDEN.every((q) => q.kind !== 'clue' || save.progress.finds?.[q.id])) setTimeout(() => toSay.push(ALL_CLUES), 9000); if (f.kind === 'part') { deeds.had.add(f.id); deeds.after?.(); } else if (f.kind === 'clue') setTimeout(() => deeds.check(), 6000);
  },
  feat(what, n) { if (what === 'cave') deeds.did('caves'); tricks.beyond(what, typeof n === 'number' && what === 'roof' ? n : 1); if (what === 'fallen' && !calmly.matches) linger(0.5, 0.4); },
  chase(what) {
    if (what === 'start') { fx.all([{ name: 'boom', gain: 1, rate: 0.6 }, { name: 'crack', gain: 0.8, rate: 0.5 }, { name: 'boom', gain: 0.7, rate: 0.45, delay: 0.5 }]); shake(0.3); trickHud.shout('Avalanche', 'praise', 5, 1.8); hint('slide', 'Get down. Don\'t stop'); chatter.hush(); tell(SLIDING); }
    else if (what === 'out') { tricks.beyond('slide'); tell(OUTRUN); }
    else if (what === 'caught' && !resort.ui.fading) { tricks.reset(); fx.all([{ name: 'thud', gain: 1, rate: 0.6 }, { name: 'snow', gain: 1, rate: 0.5 }]); const { x, z } = rider.state.position; beyond.down({ x, z }); resort.ui.fade(() => { beyond.chase.reset(); setDown(x, z, 7); chatter.hush(); tell(BURIED); }, true); }
  },
  lake(what) {
    if (what === 'crack') { fx.all([{ name: 'crack', gain: 0.7, rate: 0.8 }, { name: 'crack', gain: 0.4, rate: 0.5, delay: 0.2 }]); trickHud.shout('It\'s breaking', 'praise', 3, 1.4); hint('thin', 'Keep your speed'); }
    else if (what === 'creak') fx.play({ name: 'crack', gain: 0.35, rate: 0.6 + 0.5 * Math.random() }); else if (what === 'weak') { trickHud.shout('Faster!', 'small', 3, 0.8); fx.play({ name: 'crack', gain: 0.8, rate: 0.5 }); }
    else if (what === 'over') { tricks.beyond('thin'); tell(CROSSED, 0.6); }
    else if (what === 'dunk') { const { state: s } = rider; burstSnow(s.position, { x: 0, y: 5, z: 0 }, { h: 1.4, sound: 'snow' }); sparks.burst(feet(), s.velocity, 60, 7, [0.55, 0.85, 1.0], { size: 0.13, span: 0.8 }); fx.all([{ name: 'thud', gain: 0.8, rate: 0.5 }, { name: 'whoosh', gain: 0.6, rate: 0.6 }]); shake(0.25); tricks.tripped(); rider.applyImpulse(new THREE.Vector3(-0.8 * s.velocity.x, 3.2, -0.8 * s.velocity.z).multiplyScalar(s.mass)); chatter.hush(); tell(DUNKED); deeds.did('dunks'); }
  },
  herd(what, n) { if (what === 'start') { fx.all([{ name: 'boom', gain: 0.5, rate: 0.5 }, { name: 'sub', gain: 0.6, rate: 0.6 }, { name: 'boom', gain: 0.35, rate: 0.7, delay: 0.4 }]); trickHud.shout('Stampede', 'praise', 3, 1.8); hint('herd', 'Stay in the middle of them'); } else if (what === 'among') { tricks.beyond('herd', n); if (n === 1) { tell(STAMPEDE); deeds.did('stampedes'); } } },
  wind(what) { if (what === 'caught') { fx.all([{ name: 'whoosh', gain: 0.9, rate: 0.45 }, { name: 'whoosh', gain: 0.5, rate: 0.7, delay: 0.3 }]); if (!calmly.matches) cam.kick = Math.max(cam.kick, 0.7); } else if (what === 'rode') { deeds.did('flown'); tricks.beyond('gust'); tell(BLOWN, 0.7); } },
  cave(what, n) { if (what === 'in') { fx.play({ name: 'whoosh', gain: 0.7, rate: 0.55 }); hint('caved', 'Steer up the walls'); } else if (what === 'over') tricks.overhead(); else if (what === 'loop') { tricks.looped(n); if (!calmly.matches) cam.kick = Math.max(cam.kick, 0.3); } else if (what === 'fell') fx.play({ name: 'whoosh', gain: 0.5, rate: 0.8 }); },
  splash(p) { const s = rider.state; for (let i = 0; i < 30; i++) { const a = Math.random() * 6.283, o = Math.random() * 2.5; wild.fx.spray.spawn(new THREE.Vector3(s.position.x, p.y + 0.2, s.position.z), new THREE.Vector3(Math.sin(a) * o + s.velocity.x * 0.5, 2 + 3 * Math.random(), Math.cos(a) * o + s.velocity.z * 0.5), 0.05 + 0.15 * Math.random(), 0.6); } fx.all([{ name: 'snow', gain: 0.6, rate: 0.6 }, { name: 'whoosh', gain: 0.3, rate: 0.8 }]); if (!dipped.on) { dipped.on = true; tell(LAND.springs.say); } },
  best() { trickHud.shout('New record', 'fire', 5, 2.2); fx.all(ring.special()); sparks.ring(feet(), rider.state.velocity, 60, 10, GOLD); tell(FURTHER); }, passed() { fx.all(ring.near()); tell([PASSED]); },
  fell() { eventsView.plant(save.progress.mark, save.progress.fell); }, hear([name, gain, rate]) { fx.play({ name, gain, rate: rate * (0.85 + 0.3 * Math.random()) }); },
};
/** What she says once a big title is out of the way. */
const after = []; const sayAfter = (line, t = 2.2) => { after.length = 0; after.push({ line, t }); };
function afterwards(dt) { const a = after[0]; if (a && (a.t -= dt) <= 0) { after.length = 0; if (chatter.line) toSay.push(a.line); else lily(a.line); } }
/** The avalanche is behind her, where nobody looks: snow comes in at the edges, the ground shakes, and it says how far off it is. */
const slideEdge = document.createElement('div'); slideEdge.id = 'slide-edge'; slideEdge.setAttribute('aria-hidden', 'true'); document.body.append(slideEdge); slideEdge.append(document.createElement('b'));
let rumble = 0; function slideFeel(dt, on) {
  const c = beyond.chase, live = on && c.state === 'on', k = live ? c.near : 0; slideEdge.classList.toggle('on', live); if (!live) return; slideEdge.style.setProperty('--k', k.toFixed(3)); const t = `${Math.max(1, Math.round(c.gap))} m behind`; if (slideEdge.firstChild.textContent !== t) slideEdge.firstChild.textContent = t;
  shake(0.05 + 0.13 * k); if ((rumble -= dt) <= 0) { rumble = 0.9 - 0.4 * k; fx.play({ name: 'boom', gain: 0.25 + 0.5 * k, rate: 0.35 + 0.15 * Math.random() }); }
}
/** Down on the snow out there, facing down the hill. */
function setDown(x, z, v) { const d = downhill(x, z), up = new THREE.Vector3(-d.x * -d.steep, 1, -d.z * -d.steep).normalize(); wild.terrain.follow(x, z - BOX.z0, 999); rider.setOff(new THREE.Vector3(x, wildAt(x, z) + 0.35, z), Math.atan2(d.x, d.z), up, v); riderView.update(1); cam.snap(); wild.fx.clear(); }
/** What the land does to her: how far she fell, and whether she is on a lake. */
const feat = { top: null, air: 0, ice: 0 };
function terrainFeats(dt, s) {
  feat.ice -= dt;
  if (!s.grounded) { feat.air += dt; feat.top = Math.max(feat.top ?? -1e9, s.position.y); return; }
  if (feat.top !== null) {
    const fell = Math.round(feat.top - s.position.y), long = feat.air > 0.7; beyond.landed(fell, feat.air); feat.top = null; feat.air = 0;
    if (long && fell >= 6) { const most = fell > (save.progress.drop ?? 0); if (most) save.note({ drop: fell }); trickHud.shout(`${fell} metre drop${most && fell > 7 ? ', your biggest' : ''}`, 'praise', 3, 2); if (fell >= 9 && !chatter.line) lily(chatter.pick(DROPPED)); }
  }
  if (feat.ice <= 0 && onTarn(s.position.x, s.position.z) > 0.9) { feat.ice = 60; if (!chatter.line) lily(chatter.pick(ON_ICE)); }
}
/** Outside the village. Before each step of the physics. */
const roam = { along: 0, most: 0, told: 0, times: 0, near: [] };
function wildRide(dt) {
  const s = rider.state, p = s.position, v = s.velocity, fast = Math.hypot(v.x, v.z); riderView.lean = 0; wild.follow(p); wreck.step(dt, rider, wild.terrain.things); animals.update(dt, p, v); terrainFeats(dt, s); beyond.step(dt); afterwards(dt);
  // Close to a tree is close to a tree, whichever way she goes: seen along her own way.
  roam.along += fast * dt; roam.near.length = 0;
  if (fast > 4) for (const t of wild.terrain.things) { const x = t.x - p.x, z = t.z - p.z, g = t.g ??= { kind: t.kind, size: t.size }; g.down = t.down; g.s = roam.along + (x * v.x + z * v.z) / fast; g.x = (x * v.z - z * v.x) / fast; roam.near.push(g); }
  shave.step(dt, roam.near, 0, roam.along, s.grounded ? 0 : wild.bumps.above(p, s.snow), s.speed);
  const far = outside(p.x, p.z), km = Math.floor(far / 1000);
  if (km > roam.told) { roam.told = km; fx.all(chime.step()); trickHud.shout(`${km} km out`, 'praise', 2, 1.8); if (km % 2) lily(chatter.pick(FAR)); }
  if (far > roam.most) { roam.most = far; if (far > (save.progress.far ?? 0)) { roam.at ??= {}; roam.at.x = p.x; roam.at.z = p.z; } deeds.did('far', far, true); }
}
/** Over the edge of the village, one way or the other. */
function crossing(to) {
  const on = { hill, yard, wild }[to], out = on === wild; if (place === on) return;
  if (out) { sighting.ride(); feat.top = null; feat.air = 0; stepOff.clear(); crossed = false; roam.most = roam.told = 0; roam.at = null; roam.been = null; beyond.reset(); rider.tube = beyond.cave; eventsView.plant(save.progress.mark, save.progress.fell); if (score.on) score.cancel(); }
  else if (place === wild) { leaveWild(); const far = Math.round(roam.most), was = save.progress.far ?? 0; if (far > Math.max(was, 300)) { save.note({ far, ...marked() }); trickHud.shout(`Furthest out: ${(far / 1000).toFixed(1)} km`, 'praise', 3, 2.4); } if (far > 500) { extras.lessons.finished(); extras.keep(extras.lessons.kept); lily(chatter.pick(BACK)); } }
  shave.reset(); standOn(on);
  if (on === hill) { const low = -hill.bumps.above(rider.state.position, rider.state.snow); if (low > 0) { const b = rider.body.translation(); rider.body.setTranslation({ x: b.x, y: b.y + low + 0.05, z: b.z }, true); } }
  if (out && roam.times++ % 4 === 0) { trickHud.shout('Off the map', 'praise', 2, 1.8); hint('home', 'V: back to the village'); lily(chatter.pick(OUT)); boast = 10; }
}
/** Where the flag of her best ride goes. */
const marked = () => (roam.at ? { mark: { x: Math.round(roam.at.x), z: Math.round(roam.at.z) } } : {});
/** However she leaves there, with V, R or the title: what she has done counts. */
function leaveWild() { wild.follow(rider.state.position, false); wild.visit(rider.state.position, false); beyond.reset(); eventsView.hide(null); rider.tube = tube; physics.park = null; }
function homeAgain() { if (place !== wild) return; const far = Math.round(roam.most); leaveWild(); if (far > Math.max(300, save.progress.far ?? 0)) save.note({ far, ...marked() }); standOn(yard); }

/** Snow flying off something she has gone through, all in the world. */
function burstSnow(o, v, spec) {
  fx.all(smash(spec.sound, Math.hypot(v.x, v.z))); heard.ride.quiet = 0.4; const { spray } = hill.fx, p = new THREE.Vector3(), q = new THREE.Vector3();
  for (let i = 0; i < 46; i++) { const a = Math.random() * 6.283, out = Math.random() * 2; spray.spawn(p.set(o.x + Math.sin(a) * 0.4, o.y + Math.random() * spec.h, o.z + Math.cos(a) * 0.4), q.set(Math.sin(a) * out + v.x * 0.6, (v.y ?? 0) * 0.6 + 1 + Math.random() * 3, Math.cos(a) * out + v.z * 0.6), 0.05 + Math.random() * 0.32, 0.4 + Math.random() * 0.7); }
}
/** Somebody will have to pay for that. */
resort.village.props.on = (o, v, spec) => {
  const her = resort.active ? resort.walker.position : rider.state.position, speed = Math.hypot(v.x, v.z);
  fx.all(smash(spec.sound, speed)); heard.ride.quiet = 0.4;
  if (!resort.active && !calmly.matches) cam.kick = Math.max(cam.kick ?? 0, 0.25);
  errands.knock(0.2); if (!resort.active) deeds.did('smashed'); if (o.kind === 'cone' && eggs.count('foxbow', `${o.x},${o.z}`)?.found) foundOutside('foxbow');
  if (resort.people.group.visible) resort.people.talk.broke(o.x, o.z, o.kind, v);
  const { spray, field } = yard.fx, p = new THREE.Vector3(), q = new THREE.Vector3();
  for (let i = 0; i < 14 + (spec.snow ?? 0) * 2; i++) { const a = Math.random() * 6.283, out = Math.random() * 1.6; spray.spawn(p.set(o.x + Math.sin(a) * 0.4, her.y + Math.random() * spec.h * 0.8, o.z + TERRACE.z + Math.cos(a) * 0.4), q.set(Math.sin(a) * out + v.x * 0.55, 1 + Math.random() * 2.4, Math.cos(a) * out + v.z * 0.55), 0.04 + Math.random() * (spec.sound === 'snow' ? 0.3 : 0.14), 0.4 + Math.random() * 0.6); }
};

/** In the village she sits on a sledge instead, if he has bought one and she has picked it (Closet, Board): no tricks and none of the board's parts, but it slides and jumps as well. */
const sledging = { on: false }, NO_TRICKS = { grab: false, flip: false, whirl: false, wild: false, holding: false, whirling: false };
function sledge(on) { on = !!on && save.settings.look?.ride === 'sledge' && purse.has('ride.sledge'); if (on === sledging.on) return; sledging.on = on; document.body.classList.toggle('sledging', on); riderView.sit(on); if (on) { rider.gear.fit(null); wreck.any = false; if (!bag.sledge) remark('sledge'); } else bolted(); }
function riding(on) { if (!on) sledge(false); riderView.group.visible = on; if (!on) ghostView.group.visible = false; }
function hopOff() {
  stepOff.clear(); crossed = false; tow.let();
  const done = score.done; score.cancel();
  tricks.bank(); tricks.reset();
  const s = rider.state, yaw = Math.atan2(cam.heading.x, cam.heading.z) + cam.yaw;
  riding(false);
  resort.hopOff(riderView.group.position, Math.atan2(s.lead.x, s.lead.z), yaw);
  if (done) { if (done.before && (done.newBest || done.newTime)) celebrate(done); look.free(); input.pressed.clear(); document.body.classList.add('at-results'); results.show(done); }
}
/** She has beaten her best, in points or in time: fireworks behind the village. */
const rockets = new Fireworks(gfx.scene, (s) => fx.play(s));
let proud = null;             // what she says of it once the sheet is gone
function celebrate(done) {
  const calm = calmly.matches, { yaw } = resort, p = riderView.group.position, far = calm ? 360 : 260, side = 62, c = Math.cos(yaw), s = Math.sin(yaw); // beside the sheet, wherever she has pulled up
  rockets.show({ x: p.x + s * far - c * side, y: TERRACE.y - 12, z: p.z + c * far + s * side }, calm, yaw);
  proud = done.newTime && !done.newBest ? ['Fireworks for finishing early. That\'s a first for you, piggy.', 'smug'] : chatter.pick([['All that banging, just for us. The neighbours must be so jealous.', 'wink'], ['New best! They blew up half the village\'s savings on that. Worth it. I\'m worth it.', 'joy'], ['There\'s a heart up there, piggy. I didn\'t order it. ...Stop looking at me.', 'smug']]);
}
/** Over the line at the bottom: the clock stops there, and once her last trick is down she pulls up by herself. */
function overTheLine() {
  crossed = true;
  if (!rider.state.grounded) return;
  tricks.bank(); crossed = false;
  const done = score.finish(score.id && save.progress.runs[score.id]);
  if (stamp.prints) { stamp.show(0); story.put({ prints: 0 }); } if (done.falls >= 3) owed = 'falls'; // it has worn off; and there may be another
  save.note({ falls: done.falls }); if (run?.part) done.part = { name: run.part.name, got: story.has(run.part.id) };
  if (run !== FIRST) { extras.lessons.finished(); extras.keep(extras.lessons.kept); } purse.earn(done.total); done.purse = purse.left; if (tricks.snack) { done.snack = tricks.snack.name; tricks.snack = null; rider.kick = 1; } purse.digest(); tipsy.drink(-1);
  done.ghost = bury(done.time); done.film = !!light.best && !!haunt.last?.m; if (done.id) save.note({ runs: { ...save.progress.runs, [done.id]: done.keep } }); deeds.did('fast', Math.round(done.top * 3.6)); if (done.id && !done.falls) deeds.did('clean'); if (gfx.weather.state.air.lamps > 0.5) deeds.did('moonlit'); if (gfx.weather.kind === 'mist' || gfx.weather.held?.what === 'fog') deeds.did('misty'); if (ride.hung) deeds.did('hung'); deeds.flush(); deeds.check();
  stepOff.ask(false); town.rode(); living.rode({ ...done, name: run?.name });
}
const results = new RunSheet({
  onAgain: () => resort.ui.travel(() => { resort.leave(); riding(true); reset(); look.take(); }),
  onOther: () => resort.ui.travel(() => { toSummit(); look.take(); }),
  onWatch: () => watchBest(),
  onClose: () => { document.body.classList.remove('at-results'); if (proud) { lily(proud); proud = null; } input.pressed.clear(); window.focus(); },
});
/** Her best trick of the ride, again: she goes down the hill from the tape of it while the one who has got off waits below. */
resort.ui.air = { flight, can: (out) => !calmly.matches && !finale.on && !intro.on && (out || (!lab?.active && !resort.title && !resort.room && !resort.opening)), same: () => !lab?.active && !resort.title && !resort.room && !finale.on && !intro.on, start: () => fx.play({ name: 'whoosh', gain: 0.35, rate: 0.6 }) };
const replay = new Replay(riderView, gfx.camera, {
  press: () => fx.play({ name: 'click', gain: 0.4 }),
  close: () => { const w = replaying; replaying = null; rider.updateState(); riderView.group.position.copy(w.at); riderView.group.quaternion.copy(w.turn); riderView.hair?.reset?.(); riding(false); resort.active = true; resort.walker.group.visible = true; place = w.place; flair.clear(); hill.fx.aloft = false; gfx.post.focus.value.copy(w.focus); gfx.post.fine = w.fine; results.root.inert = false; input.pressed.clear(); look.free(); results.watch.focus({ preventScroll: true }); },
  save: async (what) => {
    fx.play({ name: 'click', gain: 0.5, rate: 1.5 }); const { renderer } = gfx, was = gfx.scale; let blob; try { gfx.scale = Math.max(was, Math.min(2, 1920 / innerWidth)); gfx.resize(); gfx.render(0); gfx.render(0); blob = await new Promise((done) => renderer.domElement.toBlob(done, 'image/png')); } finally { gfx.scale = was; gfx.resize(); } if (!blob) return 'That one did not come out. Try again.';
    const save_ = await photo.findSaver(); if (!save_) return 'It cannot be saved from this page.'; photo.url = URL.createObjectURL(blob); try { await save_(blob, `snwbrd ${what.split(',')[0].replace(/[^\w +°-]/g, '')}.png`); return 'Saved.'; } catch (e) { return e?.code === 'declined' ? 'Not saved.' : 'It could not be saved here.'; } finally { const u = photo.url; photo.url = null; setTimeout(() => URL.revokeObjectURL(u), 4000); }
  },
});
let replaying = null;
function watchBest() {
  if (!results.on || replay.on || !resort.active) return; const g = riderView.group, w = { at: g.position.clone(), turn: g.quaternion.clone(), place, focus: gfx.post.focus.value.clone(), fine: gfx.post.fine }; if (!replay.open(haunt.last, light, (x, z) => { const q = _shot.set(x, 0, z), s = slope.distanceAlong(q); return slope.surfacePoint(x, s, q).y + terrain.height(x, s) * slope.normal.y; })) return;
  replaying = w; results.root.inert = true; resort.active = false; resort.walker.group.visible = false; riding(true); place = hill; flair.clear(); hill.fx.aloft = true;
}
function showBest(dt) {
  const r = replay.update(dt), s = rider.state, { post } = gfx; if (!replay.on) return; if (r.cut) { flair.clear(); snow.spray.clear(); }
  s.position.copy(r.p); s.velocity.copy(r.v); s.speed = r.v.length(); s.grounded = !r.up; s.groundNormal.copy(slope.normal); riderView.hair?.update(r.dt, r.v);
  flair.show(r.dt, riderView, r.up ? r.kind ?? 'air' : null, light.best, gfx.weather.state); if (r.landed) { flair.landed({ n: light.best.names.length, points: light.best.points, perfect: light.best.perfect, kind: flair.kind, calm: calmly.matches }, riderView, snow.spray); snow.spray.burst(riderView.group, s, 5); fx.all([{ name: 'thud', gain: 0.5, rate: 0.7 }]); }
  if (!calmly.matches) post.focus.value.set(replay.reach, 0.32); post.rush.value = 0; scenery(dt, r.p); hill.fx.update(r.dt, gfx.camera, gfx.renderer.domElement.height); hillLives(r.dt, r.p, r.v); sparks.update(r.dt, gfx.camera, gfx.renderer.domElement.height); gfx.followSun(r.p); gfx.render(dt);
}
/** The old road behind the gate, in his own eyes: story/Road.js. */
const road = new Road({ scene: gfx.scene, camera: gfx.camera, hill: { slope, bumps, map: snowMap, terrain, fx: snow }, view: riderView, headlamp, fx, box: { get root() { return chatterBox.root; }, show: (l) => chatterBox.show(l) }, input, calm: () => calmly.matches, onDone: () => homeFromRoad() });
function downTheRoad() {
  errands.stop(); results.hide(); resort.leave(); riding(true); newHill(BACKROAD.seed, BACKROAD); finale.settle(false); score.cancel(); riderView.group.visible = false; chatter.hush(); remarks.length = 0; waypoint.update(null, gfx.camera, riderView.group.position, { x: 0, y: 0 });
  gfx.weather.to('night'); resort.lift.group.visible = resort.gondola.group.visible = false; road.start(); look.take(); input.pressed.clear(); input.down.clear();
}
/** Surfing, to try out: from Settings on the title screen. In the story it is where Lily's teleporter goes, after Act 3. */
const surf = new Surf({ gfx, input, wardrobe, fx, touch, calm: () => calmly.matches, sway: (dt) => sway(dt) });
function toSurf() { errands.stop(); results.hide(); chatter.hush(); remarks.length = 0; resort.leave(); riding(false); score.cancel(); surf.start(); look.take(); input.pressed.clear(); input.down.clear(); }
function surfing(dt) { const go = !resort.ui.fading; if (!go) { input.pressed.clear(); } surf.update(dt, look.take(), input.has('KeyC')); surf.render(dt); input.pressed.clear(); }
function offTheRoad() { surf.stop(); if (!road.on) return; road.stop(); resort.lift.group.visible = resort.gondola.group.visible = riderView.group.visible = true; snow.clear(); newHill(RUNS[0].seed, RUNS[0]); score.cancel(); }
/** The light has found him: black, and he is in the lab before her. */
function homeFromRoad() { resort.ui.fade(() => { offTheRoad(); toVillage('lab'); resort.ui.fading = null; story.find('ninth'); openLab(); lab.wanted = SCENES.find((s) => s.id === 'ninth'); }); }
function onTheRoad(dt) {
  const turn = look.take(), go = !resort.ui.fading, h = gfx.renderer.domElement.height; road.update(dt, { steer: go ? input.side() : 0, knees: input.has('Space'), brake: input.has('KeyS', 'ArrowDown') }, turn); if (!road.on) return; const p = riderView.group.position;
  film(dt, { speed: road.ride.v }, 0, p); scenery(dt, p); snow.update(dt, gfx.camera, h); gfx.followSun(p); gfx.render(dt); input.pressed.clear();
}
function freeRide() { if (!resort.active) return; gfx.weather.turn(); resort.leave(); riding(true); newHill(); }
function toVillage(where) {
  offTheRoad(); homeAgain();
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
  const p = rider.state.position, along = place.slope.distanceAlong(p); let best = null, d = 4;
  for (const t of place.terrain.things) { if (t.down) continue; const x = t.x - p.x, z = t.s - along; if (Math.abs(z) > 4 || Math.abs(x) > 4) continue; const q = Math.hypot(x, z) - 0.3 * t.size; if (q < d) { d = q; best = t; } }
  return best && { id: best, kind: best.kind, d, side: gfx.camera.matrixWorld.elements[0] * (best.x - p.x) > 0 ? 1 : -1 };
}
/** What the snow and the air look like when she is doing well, and the seconds running out. */
let heat = 0, tock = 0, ticking = 0; const _aim = new THREE.Vector2();
const ASH = [1.42, 1.16, 0.92], _ash = new THREE.Color(), _ash2 = new THREE.Color(), FIRE = new THREE.Color(3.2, 1.05, 0.25);
/** The photo booth's camera: the best moment of the best trick in the air. */
function aimBooth() {
  const a = tricks.act ?? (tricks.whirl && { kind: 'whirl', move: tricks.whirl.move, w: tricks.whirl.w }); if (!a || rider.state.grounded || finale.on || intro.on || resort.ui.fading) return;
  const ripe = a.kind === 'flip' || a.kind === 'wild' ? a.u > 0.35 && a.u < 0.65 : (a.w ?? 0) > 0.95; if (!ripe) return; const cam_ = gfx.camera; (riderView.model?.getObjectByName('hips') ?? riderView.group).getWorldPosition(_shot); const far = _shot.distanceTo(cam_.position); _shot.project(cam_);
  if (_shot.z > 1 || Math.abs(_shot.x) > 0.75 || Math.abs(_shot.y) > 0.75) return; aimBooth.at = [[(_shot.x + 1) / 2, (1 - _shot.y) / 2], 1 / (far * Math.tan(cam_.fov * Math.PI / 360))]; snaps.ask(a.move.name, a.move.points ?? 200);
}
function remember() { if (score.on && !finale.on && !intro.on) light.watch(score.time, !rider.state.grounded && !tricks.rail, flair.live, riderView.trickPose?.board); }
const falling = () => Math.min(1, gfx.weather.state.gale); // how hard it snows
function flourish(dt) {
  flair.ride(dt * loop.rate, riderView, tricks, gfx.weather.state, { off: yard.fx.aloft && place === yard, falls: falling(), lit: heat > 0.05 ? FIRE : null }); remember();
  const s = rider.state, g = rider.grind.on, p = feet(), v = s.velocity, on = !resort.active && !finale.on;
  heat += ((tricks.hot && on ? 1 : 0) - heat) * (1 - Math.exp(-5 * dt)); place.fx.spray.object.material.uniforms.uColor.value.lerpColors(inLight(gfx.weather.state, ASH, _ash), FIRE, heat); // `airy` has it too
  if (on && g) for (let i = 0; i < Math.ceil(dt * 150); i++) sparks.spawn(p.x, p.y - 0.03, p.z, v.x * 0.55 + 4 * (Math.random() - 0.5), v.y * 0.55 + 2.6 * Math.random(), v.z * 0.55 + 3 * (Math.random() - 0.5), 0.07, 0.25 + 0.4 * Math.random(), g.line.metal ? STEEL : g.line.kind === 'log' ? [1.1, 0.6, 0.3] : SNOWY, 9);
  if (on && heat > 0.1 && s.speed > 3) for (let i = 0; i < Math.ceil(dt * 90 * heat); i++) { const k = 0.75 * (Math.random() * 2 - 1); sparks.spawn(p.x + s.forward.x * k, p.y + 0.05, p.z + s.forward.z * k, v.x * 0.35 + Math.random() - 0.5, v.y * 0.35 + 1.4 * Math.random(), v.z * 0.35 + Math.random() - 0.5, 0.16, 0.35 + 0.4 * Math.random(), Math.random() < 0.4 ? GOLD : EMBER, -1.5); }
  if (on && tricks.slid?.full) sparks.burst(p, v, 2, 3, EMBER, { size: 0.09, span: 0.35, keep: 0.4 });
  const fast = calmly.matches || !on || finale.on || intro.filming ? 0 : rushOf(s.speed, cam.kick, heat), { rush, rushAt, aim } = gfx.post; // see render/speed.js
  rush.value += (fast - rush.value) * (1 - Math.exp(-(fast > rush.value ? 7 : 4) * dt)); rushAt.value = (rushAt.value + dt * (0.8 + 0.5 * rush.value)) % 1000;
  if (rush.value > 0.01) aim.value.lerp(aimOf(gfx.camera, v, _aim), 1 - Math.exp(-6 * dt));
  if (tricks.combo && s.grounded && on && tricks.left < 0.4 && (tock -= dt) <= 0) { tock = 0.13; fx.all(ring.hurry(tricks.left / 0.4)); }
}
/** The firs she gets into, on the board or on foot: they swing and their snow comes down. Now and then one lets go by itself. */
const shed = new Shed(), _to = new THREE.Vector3();
function firs(dt, p, v) {
  const out = !resort.active && place === wild, forest = out && outside(p.x, p.z) > 20 ? wildView.forest : out || place === yard || resort.active ? resort.village.forest : things.forest, { fx: snowFx } = out ? wild : place === yard || resort.active ? yard : hill, fast = Math.hypot(v.x, v.z);
  for (const t of forest.touch(p, v, 0.25 + Math.min(0.6, fast / 40))) { // at speed the wind of her is enough
    const much = THREE.MathUtils.clamp(0.25 + fast / 16, 0, 1), k = Math.min(0.26 * fast, 3.2) / Math.max(fast, 0.1);
    shed.add(forest.shake(t, v.x * k, v.z * k, much * 0.9), much, v); fx.play({ name: 'branch', gain: 0.12 + 0.3 * much, rate: 0.8 }); fx.play({ name: 'snow', gain: 0.2 + 0.35 * much, rate: 0.62, delay: 0.16 });
  }
  forest.breeze(p, v); if (bang > 0) forest.at.map((t) => ({ t, d: Math.hypot(t.x + forest.parent.position.x - p.x, t.z + forest.parent.position.z - p.z) })).filter((o) => o.d < bang * 0.4).sort((a, b) => a.d - b.d).slice(0, 3).forEach(({ t }) => shed.add(forest.shake(t, 0.5, 0.5, 0.7), 0.6)); // she has come down like a bomb
  const t = shed.idle(dt, forest, gfx.camera.position, gfx.camera.getWorldDirection(_to)); if (t) shed.add(forest.shake(t, 0.35 * (Math.random() - 0.5), 0.35 * (Math.random() - 0.5), 0.45), 0.3);
  shed.update(dt, snowFx); shaken.update(dt); wrecks.update(dt);
}
/** A really big jump: the music is gone, there is the wind, and the camera hangs back to show how far down it goes. */
let bang = 0, spoilt = false, rung = 0; // m that the last landing was heard, whether a combo was just lost, and how many lanterns have rung
function bigAir(dt) {
  const s = rider.state, p = riderView.group.position, up = !s.grounded && !tricks.rail && !intro.on && !finale.on && !rider.tube?.at && !tow.held;
  const news = hero.update(dt, { up, left: () => tricks.timeLeft(), z: p.z, high: up ? place.bumps.above(p, s.snow) : 0 });
  if (news === 'off') { fx.play({ name: 'whoosh', gain: 0.4, rate: 0.5 }); cam.heroSide = place === hill ? (p.x > terrain.centre(slope.distanceAlong(s.position)) ? 1 : -1) : Math.random() < 0.5 ? -1 : 1; } // out over the middle of the run
  else if (news && s.grounded) {
    bang = 26 + 24 * news.big; fx.all([{ name: 'sub', gain: 0.5 + 0.4 * news.big, rate: 0.7 }, { name: 'boom', gain: 0.12 + 0.2 * news.big, rate: 0.8 }]); if (!spoilt) { trickHud.shout(`${Math.round(news.long)} m`, 'praise', 3, 1.4); if (news.big > 0.5) brag(FLOWN, 0.6); }
  }
  cam.hero = calmly.matches || intro.filming ? 0 : hero.mix;
}
/** The lift is as solid as she is: a chair or a cabin has hit her. */
resort.onRope = (what, hard, foot) => {
  const big = what === 'cabin'; fx.all([{ name: 'metal', gain: 0.35 + 0.5 * hard, rate: big ? 0.55 : 0.85 }, { name: 'thud', gain: 0.3 + 0.6 * hard, rate: big ? 0.6 : 0.8 }, { name: 'metal', gain: 0.12, rate: 1.2, delay: 0.3 }]); if (!foot) shake(0.05 + 0.12 * hard); if (hard > 0.2 || foot) brag(BUMPED[what], foot ? 1 : 0.7);
};
/** What else there is on the hill takes notice of her: the choughs are off, and the lanterns come on as her combo grows. */
function hillLives(dt, p, v) {
  const on = place === hill && !finale.on, off = birds.update(dt, p, on ? v : _still, gfx.camera.position, on ? bang : 0); bang = 0;
  for (const f of off.slice(0, 2)) { const far = f.at.distanceTo(p), pan = side(f.at); fx.play({ name: 'flock', gain: 0.75 / (1 + far / 22), rate: 0.95, pan, delay: far / 340 }); }
  if (off.length && off[0].at.distanceTo(p) < 28) brag(FLUSHED, 0.18);
  const lit = lanterns.update(dt, { times: on ? tricks.times : 1, s: slope.distanceAlong(rider.state.position), hot: on && tricks.hot, lost: spoilt, night: gfx.weather.state.air.night }); spoilt = false;
  if (tricks.times < 2) rung = 0; for (const l of lit.slice(0, 2)) fx.play({ name: 'bell', gain: 0.045, rate: 2 * 2 ** ([0, 2, 4, 7, 9][rung % 5] / 12 + Math.min(1, Math.floor(rung / 5))), pan: side(l), delay: 0.06 * (rung++ % 2) });
}
const _still = new THREE.Vector3(), side = (q) => { _to.setFromMatrixColumn(gfx.camera.matrixWorld, 0); const c = gfx.camera.position, x = q.x - c.x, z = q.z - c.z; return 0.7 * (x * _to.x + z * _to.z) / (Math.hypot(x, z) || 1); };
/** The hand on the camera and what its glass does. `soft`: how far everything behind `her` is out of focus. */
function film(dt, { still, indoors, ...how }, soft = 0, her = null) {
  const q = gfx.post, w = gfx.weather.state;
  if (!still) hold.update(dt, { ...how, snowing: indoors ? 0 : w.gale, gust: gfx.weather.gust }); else hold.wet = 0;
  q.focus.value.set(her ? Math.max(1, gfx.camera.position.distanceTo(her)) : 5, q.fine ? soft : 0); q.wet.value.set(resort.active ? hold.wet : hold.wet * (1 - cam.frontMix), hold.time); // never on her face
}
/** Where there is no music, whatever he is wearing. */
const hushed = () => !lab?.active && (road.on || !!errands.hushed);
function hearMoments(dt) {
  const ears = { lab: lab?.active ? (lab.inLiving ? 'living' : 'lab') : null, worn: jukebox.worn, paused: menu.paused, film: finale.on }, from = where(ears), record = from !== 'none' && (jukebox.playing || (jukebox.hush && from !== 'living' && from !== 'lab'));
  jukebox.update(lab?.silent || hushed() ? 'none' : from, dt, crackle(ears)); headphones.update(dt, !lab?.active && !finale.on, resort.active);
  music.update(lab?.active && lab.silent || hushed() ? 'cut' : record ? 'jukebox' : menu.paused ? 'paused' : lab?.active ? 'lab' : finale.on ? (finale.i < 4 ? 'village' : 'none') : inDark() ? 'none' : resort.active ? (resort.mode === 'lift' ? 'lift' : resort.room ? 'inside' : 'village') : 'ride');
  music.hear(dt); const tune = jukebox.heard || (jukebox.playing && from === 'living') ? jukebox : music.heard ? music : null;
  heardBeat = tune && feel(tune.beat, tune.loud) > 0.15 ? tune.beat : null; resort.village.beat = tune && !calmly.matches ? { count: tune.beat.count, much: feel(tune.beat, tune.loud) } : null; resort.village.night = gfx.weather.state.air.night;
  bop.update(dt, calmly.matches || menu.paused || photo.on || finale.on || lab?.silent ? null : tune, _right.setFromMatrixColumn(gfx.camera.matrixWorld, 0).setY(0).normalize());
  const flies = !surf.on && !menu.paused && !photo.on && !inHand() && !lab?.active && !resort.active && !finale.on && !intro.waiting && !rider.state.grounded && !tricks.rail, how = aloft.update(flies ? place.bumps.above(rider.state.position, rider.state.snow) : 0); if (how) { music.air(how); jukebox.air(how); } // the higher, the more muffled
  const open = !!(menu.sheetOpen || menu.paused || closet.on || resort.ui.choosing || results.on);
  if (open !== heard.open) { heard.open = open; if (closet.on) fx.play({ name: 'cloth', gain: 0.5 }); else if (!results.on) fx.play({ name: 'paper', gain: 0.35, rate: open ? 1 : 1.2 }); }
  fx.all(heard.count.update(results));
  if (menu.paused || lab?.active) return;
  const riding = !resort.active && !finale.on && !intro.waiting && !road.on && !surf.on;
  const close = riding && place !== yard ? beside() : null;
  fx.all(heard.ride.update(dt, riding ? { state: rider.state, ollie: rider.control.ollieTimer } : null, tricks, close, sketchy)); sketchy = false; if (heard.ride.hits > (heard.hits ?? 0)) { heard.hits = heard.ride.hits; score.fell(); }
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
    at: { x: p.x, z: p.z - TERRACE.z }, right: _ear, spots: { fire: [{ x: v.fireAt[0], z: v.fireAt[1] }, ...v.cosy.fires].sort((a, b) => Math.hypot(a.x - p.x, a.z + TERRACE.z - p.z) - Math.hypot(b.x - p.x, b.z + TERRACE.z - p.z))[0], lift: { x: v.liftSpot[0], z: v.liftSpot[1] }, gondola: { x: gs[0], z: gs[1] }, flags: FLAGS, guns: GUNS }, still: foot ? 1 : 1 - Math.min(1, rider.state.speed / 16), riding: foot && resort.mode === 'lift', gale: gfx.weather.state.gale * gfx.weather.gust,
    room: room ? { name: room.name, busy: /lodge|hotel|café/i.test(room.name), fire: hearth ? Math.hypot(p.x - hearth[0], p.z - TERRACE.z - hearth[2]) : undefined } : null,
  }, walking ? { phase: w.phase, speed: Math.hypot(w.velocity.x, w.velocity.z), up: !!w.air } : null);
}

/** The weather, and whatever hangs in the air and takes its colour from it. The first slope and the film at its foot were made for the evening. */
/** On the run that is always night and fog, or on the way up it. */
const inDark = () => !!run?.dark && !resort.title && (resort.active ? resort.mode === 'lift' : place === hill);
const nightly = (dt) => { const { air } = gfx.weather.state; gfx.night.update(dt, air.night * (1 - Math.min(1, Math.max(0, air.thick - 2) / 6)), calmly.matches); };
/** What takes its colour from the weather. `dt`: also what shows in the sky, `dt` s of it. */
function airy(dt = 0) {
  const w = gfx.weather; if (dt) { nightly(dt); w.glow = [...gfx.night.glow]; } snow.snowfall.fewer = !gfx.post.fine; snow.snowfall.weather(w.state, w.gust); document.body.classList.toggle('dark-sky', w.state.air.night > 0.5);
  place.fx.spray.object.material.uniforms.uColor.value.lerpColors(inLight(w.state, ASH, _ash), FIRE, heat);
  const f = resort.village.fumes.uniforms; inLight(w.state, [1.25, 1.12, 1.0], f.uSun.value); inShade(w.state, [0.42, 0.47, 0.62], f.uShade.value);
}
/** Every run has colours of its own (render/looks.js). At the summit they come up as she walks to its gate, and they are gone again by the village. */
function colours(dt, film) {
  const { grade } = gfx.post; let id = 'plain', much = 1;
  if (film || resort.title) id = 'plain';
  else if (resort.active ? resort.atTop : aboard()) { const { x, z } = resort.active ? resort.walker.position : rider.state.position, g = nearest(x, z, 22); if (g) { id = g.run.id; much = 1 - THREE.MathUtils.smoothstep(Math.hypot(x - g.x, z - g.z), 4, 22); } }
  else if (!resort.active && place === hill && run?.id) { id = run.id; much = fading(slope.distanceAlong(rider.state.position) / terrain.length); }
  else if (place === wild && !resort.active && beyond.land) { id = beyond.land; much = beyond.cave.at ? 0.4 : beyond.much; }
  grade.set(id, much * (1 - 0.4 * gfx.weather.state.air.night)); grade.update(dt, resort.ui.fading && !resort.ui.fading.fly);
  gfx.weather.haze = [...grade.haze];
  const riding_ = !resort.active && !resort.title && !film, eye = gfx.camera.position, near = resort.active && resort.atTop && id === run?.id ? 0.7 * much : 0; moods.wild(riding_ && place === wild ? beyond.land : null); moods.update(dt, riding_ && (place === hill || moods.id_) ? much : near, gfx.weather.state, eye, sunWay(), inLight(gfx.weather.state, [1.1, 1.0, 0.9], _lit));
  nightRide.update(dt, resort.active ? resort.walker.position : rider.state.position, gfx.weather.state.air.lamps, !film && !resort.title);
}
const _ash3 = new THREE.Color(), _lit = new THREE.Color(), _sun = new THREE.Vector3(), sunWay = () => _sun.copy(gfx.post.sunDir);
function blow(dt) {
  const w = gfx.weather, film = finale.on || intro.on && w.choice === 'auto' && !w.held, out = resort.active && !lab?.active ? errands.sky : null, dark = inDark() || !!out; w.allow(!dark && !film); if (w.ruled) { /* he has it in hand */ } else if (dark) { const sky = road.on ? road.sky : out ?? 'mist'; if (w.kind !== sky) w.to(sky); } else if (w.kind === 'mist' && !film && w.choice === 'auto') w.to('night', true); else if (film && (w.kind !== 'sunset' || w.over)) w.to('sunset'); else if (!film && w.choice !== 'auto' && w.kind !== w.choice) w.to(w.choice);
  if (place === hill && !resort.active && !resort.title && !film) w.ride(THREE.MathUtils.smoothstep(slope.distanceAlong(rider.state.position) / terrain.length, 0.10, 0.92)); // gold at the top, dusk by the time she is down
  resort.skyward = rockets.on && !rockets.calm; rockets.update(dt, gfx.camera, gfx.renderer.domElement.height); nightly(dt); w.glow = gfx.night.glow.map((v, i) => v + rockets.flash[i]);
  gfx.scenery.turn.value = run && place === hill && !resort.active && !finale.on ? outlook(run.id, slope.distanceAlong(rider.state.position) / terrain.length) : 0;
  colours(dt, film); w.update(dt, film || dark || resort.title); 
  airy();
}

/** Both grounds lie in one world. Show the better snow where she is near enough to see it, and light the scene for where she is. */
function scenery(dt, p) {
  const { x, z } = p, out = (!resort.active && place === wild) || resort.atTop, gone = out ? outside(x, z) : 0, onHill = z < 785 && gone < 130, inYard = z > 640 && gone < 130, { smoothstep } = THREE.MathUtils, on = resort.active ? null : place;
  hill.fx.show(onHill); resort.far.mesh.visible = !onHill;
  yard.fx.show(inYard); resort.village.hole.value = inYard ? 1 : 0;
  const lamp = resort.active ? resort.lamp : 0, village = smoothstep(z, 690, SEAM - 2); // the title has the village's sun, and shade fine enough to see close by
  blow(dt);
  wildView.update(p, out, !out && z < 640, out && resort.active); if (out) animalsView.update(); else animalsView.show(false);
  slideFeel(dt, on === wild); { const seen = out || (!onHill && Math.abs(x) + z > 1100); if (seen && wildView.sites !== sitesView.last) { sitesView.last = wildView.sites; if (wildView.sites) { sitesView.show(wildView.sites, x, z); wildView.holes(beyond.mouths(wildView.sites, x, z), HOLE); } } sitesView.update(dt, seen); eventsView.update(Math.min(dt, 0.05) * loop.rate, on === wild ? p : null, { px: gfx.renderer.domElement.height, light: inLight(gfx.weather.state, [1.15, 1.1, 1.05], _ash3), still: calmly.matches, gorge: beyond.site?.kind === 'wind' ? beyond.site : null }); }
  gfx.light(Math.max(village, lamp, +out), (out ? 1 - 0.6 * smoothstep(gone, 10, 90) : village) * (1 - lamp), Math.max(lamp, intro.close, finale.on ? 0.7 : 0));
  const at = resort.active ? resort.walker.position : riderView.group.position;
  resort.people.group.visible = z > 560 && gone < 260 && !finale.on;                  // the film has a crowd of its own
  resort.people.update(dt, gfx.camera, resort.title || resort.room ? null : { position: at, velocity: resort.active ? resort.walker.velocity : rider.state.velocity }, resort.active && resort.mode === 'foot' && !resort.opening && !resort.ui.fading && !resort.ui.choosing && !results.on && !resort.walker.busy);
  bubbles.update(gfx.camera, resort.people.group.visible && !resort.title && !resort.room);
  if (onHill && on !== hill) hill.fx.settle(dt, at);
  if (inYard && on !== yard) yard.fx.settle(dt, at);
}
// Lily has things to say while you play, more so when you don't. In the lab she has her own lines (lab/lines.js).
const chatter = new Chatter((text, who) => { const t = naming.say(text).replace(/\*/g, ''); return who ? t : slur(t, tipsy.much); }), chatterBox = new ChatterBox(), bubbles = new Bubbles(resort.people.stroll.people);
resort.talk = new LiftTalk({ camera: gfx.camera, scene: gfx.scene, walker: resort.walker, chatter, fx, still: () => calmly.matches });
resort.say = (text, face) => chatter.say(text, face);
/** The side missions out here. */
const carry = new Carry(gfx.scene), errands = resort.task = new Errands({ resort, carry, chatter, fx, look, onDone: (id) => { story.tell(id, ''); jobsDone(); if (id === 'garage') { story.reach(10); resort.ui.fade(downTheRoad); } }, shout: (text, glad) => { trickHud.shout(text, glad ? 'praise' : 'fail', 2, 2.2); if (glad) fx.all(chime.learnt()); },
  ride: (x, z) => { const g = resort.groundAt(x, z), p = new THREE.Vector3(x, g.y, z), n = g.normal.clone(); if (resort.active) resort.leave(); else tricks.bank(); resort.onBoard(p, 0, n, 0, 0, 0); } });
errands.marked = () => stamp.prints > 0; errands.calm = () => calmly.matches;
/** The garage: she has something for him in there, and after that there is only the board. */
resort.garage = () => (story.told('core') === undefined || errands.on ? null : story.told('garage') === undefined ? 'Go into the garage' : story.has('ninth') ? null : 'Pick up the old board');
resort.onGarage = () => { if (story.told('garage') !== undefined) resort.ui.fade(downTheRoad); else { story.reach(9); living?.quit(); errands.begin('garage'); } };
function startErrand(id) { resort.ui.fade(() => { closet.close(); if (lab?.active) lab.leave(); toVillage('lab'); errands.begin(id); }); }
/** After the camera: his hands, and whether it can go on. */
function errand(dt) {
  if (errands.on && (lab?.active || resort.title || intro.on || finale.on || resort.mode === 'lift' && resort.active)) errands.stop();
  const foot = resort.active, clear = !resort.room && !resort.title && !results.on && !toyRace.on && !resort.his.mix && !stamp.on && !lying.now;
  errands.place = riderView.group.position; errands.update(dt, foot ? resort.walker.position : errands.place, foot ? null : rider.state.velocity, foot && (!resort.room || errands.inside) && !resort.ui.fading);
  if (carry.own && (lab?.active || resort.title || intro.on || finale.on || (!foot && score.on) || (foot && resort.mode === 'lift'))) carry.clear();
  carry.see(dt, gfx.camera, (errands.on || carry.own) && (clear || errands.shows) && (foot || errands.on), calmly.matches);
}
/** The shops: the counter opens beside the stall, and what is bought goes where it belongs. */
const seller = (id) => (resort.clerk ? resort.clerk.p : resort.people.stroll.people.find((q) => q.who.spot === id)), bag = {}; // `bag`: which of her lines is next
/** What somebody says about what he bought: the seller first, then her, one after the other. */
const remarks = [];
function remark(kind, id) {
  const p = seller(shopBox.id), said = SOLD_WITH[id], egg = kind === 'outfit' && EGGS[id.slice(8)], list = egg ? [[egg.found]] : BOUGHT[id] ?? BOUGHT[kind]; remarks.length = 0; if (said && p) { resort.people.talk.stop(); p.saying = { text: said, shown: 0, left: 3.2 + said.length * 0.03, loud: false }; }
  if (list) { const i = bag[kind + (BOUGHT[id] ? id : '')] ?? 0; bag[kind + (BOUGHT[id] ? id : '')] = i + 1; list[i % list.length].forEach((l, n) => remarks.push({ l, after: n > 0, wait: n ? 0.7 : said ? 2.8 : 0.9 })); }
}
function remarking(dt) { const r = remarks[0]; if (!r) return; if (r.wait > 0) { if (!r.after || !chatter.line) r.wait -= dt; return; } if (errands.talking || errands.staged) { remarks.length = 0; return; } remarks.shift(); chatter.say(r.l[0].replace(/\*/g, ''), r.l[1], r.l[2] ?? null); }
const COINS = [{ name: 'metal', gain: 0.22, rate: 2.1 }, { name: 'metal', gain: 0.16, rate: 2.5, delay: 0.07 }, { name: 'bell', gain: 0.07, rate: 1.7, delay: 0.1 }, { name: 'paper', gain: 0.5, delay: 0.25 }];
const shopBox = new ShopBox({
  purse, snaps,
  onClose: () => { resort.held = null; input.pressed.clear(); look.lock(); if (resort.fitting) { resort.fit(null); asSaved(); } },
  onTry: (g) => { if (resort.clerk?.p) resort.clerk.p.saying = null; const [key, id] = g.id.split('.'), l = tidyLook({ ...save.settings.look, [key]: id, ...(['pattern', 'hat', 'extra'].includes(key) ? { costume: 'none' } : {}), ...(['pattern', 'gloves'].includes(key) ? { top: 'jacket' } : {}), ...(key === 'costume' ? { board: 'peaks' } : {}) }); if (id === 'leopard' && l.jacket === 'black') Object.assign(l, { jacket: 'butter', second: 'ink' }); wardrobe.wear(l); resort.fit(key === 'board' ? 'back' : key === 'wings' ? 'wings' : key === 'hat' || key === 'extra' ? 'head' : 'all'); fx.play(key === 'board' ? { name: 'catch', gain: 0.45, rate: 0.8 } : { name: 'cloth', gain: 0.5 }); },
  onPlay: (g) => { shopBox.close(); resort.held = 'The toy race'; resort.ui.fade(() => toyRace.start(g.id.slice(4))); },
  town: () => counters, onBuy: (g, paid) => {
    if (!paid) { fx.play({ name: 'wood', gain: 0.4, rate: 0.8 }); return; }
    if (paid === 'down') { fx.play({ name: 'paper', gain: 0.5 }); return; }
    if (paid === 'wear' || (paid && shopBox.shop.fitting)) { save.set('look', wardrobe.look); closet.look = wardrobe.look; } if (paid === 'wear') { fx.play({ name: 'zip', gain: 0.3 }); return; }
    fx.all(COINS); if (g.kind === 'print') remark('print'); if (g.kind === 'print' || g.kind === 'toy') return;
    if (g.kind === 'bake') { shopBox.close(); resort.held = g.name; look.free(); cookieBox.open(); return; }
    if (g.id === 'ride.sledge') { const l = tidyLook({ ...save.settings.look, ride: 'sledge' }); save.set('look', l); closet.look = l; return; }
    remark(g.id === 'punch' ? 'punch' : g.kind === 'snack' ? 'snack' : g.kind === 'outfit' ? 'outfit' : g.id.startsWith('board.') ? 'board' : g.kind === 'wear' ? 'bags' : '', g.id);
    if (errands.on) { if (g.kind === 'part') deeds.check(); return; } // his hands are full
    if (g.id.startsWith('bar.')) { if (sussy.on) round(g); for (let i = 0; i < 3; i++) fx.play({ name: 'zip', gain: 0.1, rate: 0.7 + 0.05 * i, delay: 0.6 + 0.4 * i }); return; } if (g.id.startsWith('board.')) return; if (g.kind === 'wear' || g.kind === 'outfit') carry.shop(); else if (g.kind === 'part') deeds.check();
    else carry.treat(g.id, () => resort.walker.mouth(_ahead), (i, n, sip) => { fx.play(sip ? { name: 'zip', gain: 0.1, rate: 0.7 + 0.05 * i } : { name: 'crack', gain: 0.16, rate: 1.7 + 0.1 * (i % 3) }); resort.walker.mood = i === n - 1 ? null : 'happy'; });
  },
});
/** The village as it is being built up. It is laid out once the rest of the page is there. */
let clapping = 0; const town = new Town({
  resort, save, purse, dodge, point: Park.prototype.point, say: (l, after) => { if (after || chatter.line) toSay.push(l); else lily(l); }, shout: (text, big) => { trickHud.shout(text, 'praise', big === false ? 2 : 4, 3); if (big !== false) fx.all(chime.learnt()); }, fx: (l) => fx.all(l),
  fade: (f) => resort.ui.fade(f), clock: () => minimap.day.now, openShop: (id) => openShop(id),
  sound: (l, x, z, far) => { const c = gfx.camera.position, d = Math.hypot(x - c.x, z - (c.z - TERRACE.z)), k = Math.max(0, 1 - d / far) ** 2; if (k > 0.02 && !resort.room && !resort.title && !lab?.active && !finale.on) fx.all(l.map((s) => ({ ...s, gain: s.gain * k }))); },
  cheer: (x, z) => { const calm = calmly.matches, far = calm ? 300 : 210, { yaw } = resort; clapping = 6; rockets.show({ x: x + Math.sin(yaw) * far, y: TERRACE.y - 12, z: z + TERRACE.z + Math.cos(yaw) * far }, calm, yaw); for (const p of resort.people.stroll.people) if (!p.spot && Math.hypot(p.x - x, p.z - z) < 40) p.sign = { what: 'wave', until: resort.people.stroll.time + 5 + 2 * Math.random() }; },
  gladden: (s) => { const w = resort.walker; w.mood = 'happy'; setTimeout(() => { if (w.mood === 'happy') w.mood = null; }, s * 1000); }, play: () => { if (jukebox.heard) jukebox.step(1); else jukebox.flip(); }, throne: () => { if (eggs.find('icequeen')) foundOutside('icequeen'); },
  ride: ({ position, heading, v, fly }) => { const yaw = heading; resort.leave(); resort.onBoard(position, heading, new THREE.Vector3(0, 1, 0), Math.hypot(v[0], v[2]), yaw, 0); rider.body.setLinvel({ x: v[0], y: v[1], z: v[2] }, true); rider.updateState(); if (fly) roofRide.fly = fly; look.take(); },
  blast: (x, y, z) => { for (let i = 0; i < 70; i++) { const a = Math.random() * 6.283, o = 2.5 * Math.random(); sparks.spawn(x, TERRACE.y + y, TERRACE.z + z, Math.sin(a) * o, 2 + 6 * Math.random(), 3 + Math.cos(a) * o + 5 * Math.random(), 0.12 + 0.14 * Math.random(), 0.5 + 0.8 * Math.random(), [1.5, 1.6, 1.75], 7); } if (!calmly.matches) cam.kick = 1; },
});
/** What goes on in the village: resort/live. */
living = new Living({
  resort, save, purse, town, dodge, snaps, input, scene: gfx.scene, camera: gfx.camera, yell: errands.yell, say: town.say, shout: town.shout, fx: (l) => fx.all(l), cheer: town.cheer, clap: (s) => { clapping = Math.max(clapping, s); }, fade: (f) => resort.ui.fade(f), openShop: (id) => openShop(id), lite: () => gfx.lite, bright: () => 0.95 - 0.72 * gfx.weather.state.air.night,
  hold: (name) => { resort.held = name; look.free(); }, free: () => { resort.held = null; input.down.clear(); input.pressed.clear(); look.lock(); }, music: () => jukebox.playing && (jukebox.heard || save.settings.volume > 0), bank: () => tricks.bank(), ground: (x, z) => resort.groundAt(x, z).y, hill: () => hill,
  sky: { dark: () => gfx.weather.state.air.night > 0.75, held: () => (gfx.weather.held ? { ...gfx.weather.held } : null), hold: (o) => gfx.weather.hold(o, true), back: (o) => { if (o) gfx.weather.hold(o, true); else gfx.weather.let(); } },
  busy: () => !!(errands.on || toyRace.on || stamp.on || lying.now || resort.aboard || town.run || results.on), away: (n) => !!(surf.on || lab?.active || resort.title || intro.on || finale.on || road.on || (!n.hill && !town.her())),
  rider: () => (resort.active || place !== hill ? null : rider.state.position), ride: (x, z) => errands.ride(x, z), foot: (x, z, h) => { const w = resort.walker; tricks.bank(); riding(false); resort.enter('finish'); w.place(x, resort.groundAt(x, z + TERRACE.z).y, z + TERRACE.z, h); resort.yaw = h; resort.follow(1, true); },
  run: (id, then) => resort.ui.travel(() => { const r = RUNS.find((q) => q.id === id); story.climb(id); if (run !== r) newHill(r.seed, r); resort.leave(); riding(true); reset(); look.take(); then(); }), redraw: () => town.redraw(),
});
/** Whose counter it is, where it is none of the shops'. */
const mine = (g) => g.kind === 'deco', counters = { counter: (id) => living.counter(id) ?? town.counter(id), tabs: (id) => living.tabs(id) ?? town.tabs(id), bar: (g) => (mine(g) ? living.stands(g) : town.bar(g)), tag: (g) => (mine(g) ? living : town).tag(g), take: (g) => (mine(g) ? living : town).take(g) };
function openShop(id, word) { purse.refund(); look.free(); resort.held = (SHOPS[id] ?? BOARDS[id] ?? living.counter(id)).name; shopBox.open(id, word); }
resort.onShop = (id) => { const p = seller(id); if (resort.clerk) { openShop(id); fx.play({ name: 'bell', gain: 0.12, rate: 1.5 }); const l = WELCOME[id]; if (p) p.saying = { text: l[bag[`in-${id}`] = ((bag[`in-${id}`] ?? -1) + 1) % l.length], shown: 0, left: 3.5, loud: false }; return; } openShop(id); fx.play({ name: 'wood', gain: 0.4, rate: 1.2 }); if (p && !(resort.village.time - p.greeted < 90)) { p.greeted = resort.village.time; resort.people.talk.start(p); } };
/** The gingerbread stall: hung up it goes into the save, and onto the wall in the living room. */
const cookieBox = new CookieBox({ fx, onRate: (score) => { remarks.length = 0; chatter.say(...COOKIE.find(([n]) => score >= n)[1]); }, onDone: (what, c) => { deeds.did('iced'); if (what === 'hang') { save.note({ cookie: c }); atHome(); } openShop('ginger', what === 'hang' ? 'She hangs in the living room now.' : 'All gone.'); if (what === 'eat') remark('ate'); } });
/** The games in the village's houses. She stands beside the table, and has something to say about it. */
const parlour = resort.parlour = new Parlour({
  camera: gfx.camera, fx, calm: () => calmly.matches, best: (id) => save.progress.parlour?.[id] ?? {},
  onStart: (h) => { const w = resort.walker, [x, z] = sideOf(h); resort.held = h.name; look.free(); input.down.clear(); w.place(x + 0, w.position.y, z + TERRACE.z, h.rot + h.look); },
  onOver: (h, n, m, fresh) => { const all = save.progress.parlour ?? {}, was = all[h.id] ?? {}; if (fresh) { let p = 0; for (let k = (was.medal ?? 0) + 1; k <= m; k++) p += PRIZE[k]; purse.earn(p); fx.all(COINS); parlour.tell(`${parlour.word.textContent} ${num(p)} points.`); } save.note({ parlour: { ...all, [h.id]: { best: Math.max(n, was.best ?? 0), medal: Math.max(m, was.medal ?? 0) } } }); deeds.check(); remarks.length = 0; chatter.say(...(m === 3 ? PARLOUR[h.id].gold : m ? PARLOUR[h.id].good : PARLOUR[h.id].none)); },
  onStop: () => { resort.held = null; resort.walker.mood = null; input.down.clear(); input.pressed.clear(); if (resort.room) { const { x, z } = resort.play.at; resort.walker.place(x, resort.walker.position.y, z, parlour.house.rot + Math.PI); resort.yaw = parlour.house.rot + Math.PI; resort.follow(1, true); } look.lock(); },
});
parlour.onMood = (m) => { resort.walker.mood = m; }; resort.onPlay = (door, room) => parlour.start(door, room);
parlour.grown = () => sussy.on; { const over = parlour.onOver; parlour.onOver = (h, n, m, fresh) => { over(h, n, m, fresh); if (h.id === 'down' && n && tipsy.drink(Math.min(2, n / 4))) setTimeout(blackout, 3200); }; }
/** The world, when there is something in her. */
function woozy() { if (tipsy.much && !calmly.matches) gfx.camera.rotateZ(tipsy.roll); }
/** And what it has done to her: her face, her feet, her hair, and dark glasses the morning after. */
resort.stray = () => (calmly.matches ? 0 : tipsy.stray); // she walks where she thinks she's going
const tousled = new Map(); let shaded = false;
function dishevelled(dt) {
  const { state } = tipsy, w = resort.walker, l = wardrobe.look, own = l.hat === 'none' && l.costume === 'none', color = colorOf('hair', l) ?? '#4a2c1c'; w.reel = !calmly.matches && !w.busy ? tipsy.reel : [0, 0];
  for (const [who, face, model] of [['walker', w.face, w.model], ['rider', riderView.face, riderView.model]]) { if (face) face.state = state; if (!model) continue; let t = tousled.get(who); if (!t && state) tousled.set(who, t = new Tousle(model)); t?.update(dt, state === 'hungover' ? 1 : tipsy.much, color, !own); }
  const want = state === 'hungover' && !closet.on && !lab?.active && !resort.fitting; if (want !== shaded) { shaded = want; const k = tidyLook(save.settings.look); if (want && k.extra === 'none') wardrobe.wear({ ...k, extra: 'shades' }); else if (!want && !closet.on && !resort.fitting) asSaved(); }
}
/** Another one at the bar. One too many, and that was that evening. */
function round(g) {
  const milk = g.id === 'bar.milk', out = tipsy.drink(milk ? -2 : 1), n = Math.max(1, Math.round(tipsy.level)); if (!milk) deeds.did('drinks'); remarks.length = 0; chatter.say(...(milk ? chatter.pick(TIPSY.sober) : TIPSY.rounds[n - 1]));
  shopBox.word.textContent = milk ? 'Her head clears a bit. It works on your next run.' : out ? 'The barkeeper takes her keys.' : `Glass number ${['one', 'two', 'three', 'four'][n - 1]}. The last one works on your next run.`; if (out) setTimeout(blackout, 2600);
}
/** She wakes up in the snow, by a door that is not hers. */
const SLEPT = ['HOTEL', 'BAKERY', 'CAFÉ', 'SPORT', 'CHEESE & CHOCOLATE', 'lodge'];
function blackout() {
  if (!resort.active || !resort.room || resort.ui.fading) return; shopBox.close(); if (parlour.on) parlour.stop(); chatter.hush(); trickHud.shout(TIPSY.end[0], 'small', 3, 1.4);
  resort.ui.fade(() => {
    const all = resort.village.doors.filter((d) => SLEPT.includes(d.id)), d = all[Math.floor(Math.random() * all.length)] ?? resort.door, s = Math.sin(d.rot), c = Math.cos(d.rot), x = d.x + 2.1 * s + 1.2 * c, z = d.z + 2.1 * c - 1.2 * s; resort.stepOut(); tipsy.regret(); deeds.did('blackout');
    living.sit({ x, y: resort.groundAt(x, z + TERRACE.z).y - TERRACE.y + 0.04, z, heading: d.rot, by: [x + 0.9 * s, z + 0.9 * c] }, TIPSY.wake); resort.yaw = d.rot + 2.6; resort.pitch = 0.2; resort.follow(1, true); trickHud.shout(TIPSY.end[1], 'praise', 5, 2.6); fx.play({ name: 'bell', gain: 0.1, rate: 0.6 });
  });
}
resort.people.talk.rude = (p) => { if (!sussy.on || !p.said) return null; const plain = (t) => t.map((l) => (typeof l === 'string' ? l.replace(/\*/g, '') : l)); if (tipsy.felt > 2 && Math.random() < 0.6) return plain(chatter.pick(SEEN_DRUNK)); if (p.dirty || !FOLK[p.who.id] || Math.random() > 0.5) return null; p.dirty = true; return plain(FOLK[p.who.id]); };
resort.people.talk.harsh = (p, kind) => (sussy.on && kind === 'bump' && !CHILDREN.includes(p.who.id) && Math.random() < 0.6 ? KNOCKED : null);
/** The machines in the basement. What she says about it waits until he steps back from the screen. */
let bragged = null; const arcade = new ArcadeBox({
  fx, best: (id) => save.progress.arcade?.[id]?.best ?? 0,
  onScore: (m, n, won) => { const all = save.progress.arcade ?? {}, was = all[m.id] ?? {}; if (won && !was.won) bragged = ARCADE.won[m.id]; else if (!won && !bragged) bragged = (bag.lost = (bag.lost ?? -1) + 1) % 3 ? null : ARCADE.lost[(bag.lost / 3) % ARCADE.lost.length]; save.note({ arcade: { ...all, [m.id]: { ...was, best: Math.max(n, was.best ?? 0), won: !!(won || was.won) } } }); deeds.check(); },
  onClose: () => { input.pressed.clear(); if (bragged && lab?.active) lab.aside(bragged); bragged = null; },
});
/** The toy race: he goes with the toy, she stays at the stall. */
const toStall = (word, said) => resort.ui.fade(() => { toyRace.stop(); resort.follow(1, true); openShop('toys', word); if (said) remark(said); });
const toyRace = new ToyRace({
  scene: gfx.scene, camera: gfx.camera, input, fx, calm: () => calmly.matches, ground: (x, z) => resort.groundAt(x, z).y, people: () => resort.people.stroll.people,
  onQuit: () => toStall(''), onOver: (place) => { const p = PAY[place - 1]; if (p) purse.earn(p); toStall(p ? `${NTH[place - 1]} place: ${num(p)} points.` : 'Last. Have another go.', place === 1 ? 'won' : place === PAY.length ? 'last' : null); },
});
/** What he has hung up, on the wall of the living room. */
function atHome() { if (!lab) return; lab.lounge.showPrints(snaps.prints); lab.lounge.showCookie(tidyCookie(save.progress.cookie)); }
const bagBox = new ChoiceBox((i) => { const f = lying.now; bagBox.show(null); if (!f) return; story.keep(f.id, i ? 'hidden' : 'shown'); lying.now = resort.held = null; lying.rebuild(); fx.play({ name: i ? 'cloth' : 'paper', gain: 0.6 }); look.lock(); if (!i) lily(f.says); });
const lying = new Lying(resort, FINDS, (id) => !story.state.bag[id]);
resort.onFind = (spot) => { lying.now = spot.find; resort.held = spot.find.name; fx.play({ name: 'paper', gain: 0.6 }); look.free(); bagBox.show(WHAT); };
/** Snowballs in the village: F, or the button on a phone. She throws. */
const snowfight = new SnowFight({ group: resort.people.group, stroll: resort.people.stroll, walls: resort.village.walls, on: (what, x, y, z, v, p) => {
  const c = gfx.camera.position, at = _toss.set(x, y + TERRACE.y, z + TERRACE.z), k = Math.max(0, 1 - at.distanceTo(c) / 34) ** 2;
  if (what === 'throw') { if (k > 0.02) fx.play({ name: 'whoosh', gain: 0.3 * k, rate: 1.9 }); return; }
  if (what === 'over') { const l = v.us > v.them ? FIGHT.won : v.them > v.us + 1 ? FIGHT.lost : null; if (l && !chatter.line) lily(l[Math.floor(Math.random() * l.length)]); if (l === FIGHT.won) deeds.did('fights'); return; }
  for (let i = 0; i < 16; i++) { const a = Math.random() * 6.283, o = Math.random() * 1.6; yard.fx.spray.spawn(at, _flake.set(Math.sin(a) * o + (v.x ?? 0) * 0.15, 0.6 + Math.random() * 1.8, Math.cos(a) * o + (v.z ?? 0) * 0.15), 0.05 + 0.06 * Math.random(), 0.5 + 0.3 * Math.random()); }
  fx.play({ name: 'snow', gain: 0.55 * k, rate: 1.25 + 0.2 * Math.random() });
  if (what === 'hit') { deeds.did('snowed'); fx.play({ name: 'pop', gain: 0.14 * k, rate: 1.2 }); if (!bag.snow) { bag.snow = 1; if (!chatter.line) lily(FIGHT.first); } }
  if (what === 'ouch') { const w = resort.walker; w.velocity.x += v.x * 0.12; w.velocity.z += v.z * 0.12; fx.play({ name: 'slap', gain: 0.25, rate: 1.2 }); damp = 0.9; if (!calmly.matches) { cam.kick = Math.max(cam.kick, 0.2); } if (!chatter.line && !(bag.cold > resort.village.time)) { bag.cold = resort.village.time + 14; lily(FIGHT.hit[(bag.ouch = (bag.ouch ?? -1) + 1) % FIGHT.hit.length]); } }
} }), _toss = new THREE.Vector3(), _flake = new THREE.Vector3(); let damp = 0, tossed = null;
const canToss = () => resort.active && resort.mode === 'foot' && !resort.room && !resort.atTop && !resort.held && !resort.fireside.on && !resort.walker.busy && !errands.on && !stamp.on && !lying.now && !resort.talk.on && resort.walker.position.z > SEAM;
resort.fun = () => snowfight.note || (canToss() && !deeds.count('snowed') && resort.peeked && !touch.on ? 'F: throw a snowball at somebody' : canToss() && !deeds.count('punched') && deeds.count('snowed') && !touch.on ? 'Click or J: punch somebody' : '');
function toss(dt, foot) {
  const w = resort.walker, can = foot && canToss(), hit = input.consume('KeyF'); if ((damp -= dt) > 0) w.mood = 'whoa'; else if (damp > -dt) w.mood = null;
  if (hit && can && tossed === null && !w.air) { tossed = 0; w.toss = 0; const yaw = resort.his.on ? resort.his.yaw : resort.yaw; if (Math.hypot(w.velocity.x, w.velocity.z) < 0.6) w.heading = yaw; }
  if (tossed !== null && (tossed += dt) > 0.19) { tossed = null; if (can) { const yaw = resort.his.on ? resort.his.yaw : resort.yaw, s = Math.sin(yaw), c = Math.cos(yaw), p = w.position; snowfight.last = -9; snowfight.throw({ x: p.x + 0.35 * s - 0.2 * c, y: p.y - TERRACE.y + 1.55, z: p.z - TERRACE.z + 0.35 * c + 0.2 * s }, yaw); } }
  const p = w.position; snowfight.update(Math.min(dt, 0.05), can ? { x: p.x, y: p.y - TERRACE.y, z: p.z - TERRACE.z, vx: w.velocity.x, vz: w.velocity.z } : null);
}
/** Her fists: the left mouse button or J, or the button on a phone. */
const punching = new Punch({ group: resort.people.group, stroll: resort.people.stroll, beach: () => !!onTheBeach(), on: (what, x, y, z, v) => {
  const w = resort.walker, at = _toss.set(x, y + TERRACE.y, z + TERRACE.z), k = Math.max(0, 1 - at.distanceTo(gfx.camera.position) / 34) ** 2, kick = (n) => { if (!calmly.matches) cam.kick = Math.max(cam.kick, n); };
  const say = (all, every) => { if (chatter.line || bag.fist > resort.village.time) return; bag.fist = resort.village.time + every; all = ruder(all); bag.fists = (bag.fists ?? -1) + 1; lily(all[bag.fists % all.length]); }, puff = (n, up) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, o = 0.4 + Math.random() * 1.8; yard.fx.spray.spawn(at, _flake.set(Math.sin(a) * o, 0.4 + Math.random() * up, Math.cos(a) * o), 0.05 + 0.07 * Math.random(), 0.5 + 0.3 * Math.random()); } };
  if (what === 'swing') return fx.play({ name: 'whoosh', gain: v.big ? 0.5 : 0.35, rate: v.big ? 1.3 : 1.7 });
  if (what === 'land') { if (k > 0.01) { fx.play({ name: v.wall ? 'thud' : 'snow', gain: 0.7 * k * v.hard, rate: 0.8 + 0.2 * Math.random() }); if (!v.wall) puff(Math.round(8 + 20 * v.hard), 2.4); } return; }
  if (what === 'up') { if (!CHILDREN.includes(v.p.who.id) && Math.random() < 0.4) snowfight.join(v.p, 1.2); return; }
  if (what === 'five') { fx.play({ name: 'slap', gain: 0.4, rate: 1.4 }); deeds.did('fives'); return say(PUNCH.five, 12); }
  if (what === 'bowl') { fx.all([{ name: 'thud', gain: 0.5 * k }, { name: 'wood', gain: 0.4 * k, rate: 1.3 }]); deeds.did('punched'); deeds.did('skittles', v.n); if (v.n >= 3) { bag.fist = 0; say(PUNCH.skittles, 12); } return; }
  const big = !!v.big; fx.all([{ name: 'thud', gain: big ? 0.9 : 0.6, rate: big ? 0.8 : 1.15 }, { name: 'slap', gain: big ? 0.6 : 0.4, rate: big ? 0.85 : 1.1 }, ...(big ? [{ name: 'boom', gain: 0.28, rate: 1.8 }] : [])]); kick(big ? 0.55 : 0.25); puff(big ? 14 : 6, 1.6); deeds.did('punched');
  if (!deeds.count('skittles')) deeds.did('skittles', 1); if (!bag.punched) { bag.punched = 1; say(PUNCH.first, 9); } else if (OLD.includes(v.p.who.id)) say(PUNCH.old, 12); else if (big && what === 'big') say(PUNCH.big, 16);
} }), herFist = new Fist(resort.walker, punching);
function punch(dt, foot) {
  const w = resort.walker, can = foot && canToss() && !(resort.people.talk.now?.kept), hit = [input.consume('KeyJ'), !touch.on && !resort.his.on && input.consume('Mouse0')].some(Boolean), p = w.position, her = can ? { x: p.x, z: p.z - TERRACE.z, vx: w.velocity.x, vz: w.velocity.z, air: !!w.air } : null, going = Math.hypot(w.velocity.x, w.velocity.z) > 0.6, yaw = her && !punching.aim(her, going ? w.heading : resort.yaw) && punching.aim(her, w.heading) ? w.heading : going ? w.heading : resort.yaw; // where you look, or else where she does
  const s = punching.swing; if (hit && can && tossed === null) punching.throw(her, yaw); punching.update(Math.min(dt, 0.05), her, yaw);
  const now = punching.swing; if (now && now !== s) { w.heading = now.to; const d = now.p ? Math.hypot(now.p.x - her.x, now.p.z - her.z) : 0, v = now.p ? Math.max(0, Math.min(7, (d - 0.85) * 9)) : 1.2; if (Math.hypot(w.velocity.x, w.velocity.z) < v) { w.velocity.x = Math.sin(now.to) * v; w.velocity.z = Math.cos(now.to) * v; } }
}
const herBoot = new Stomp(resort.walker, stamp, () => resort.his.eye());
resort.people.life.on = (what, x, z, rate = 1) => { // the dogs, the birds, and a snowball that hits
  if (!resort.people.group.visible || resort.room || resort.title) return; const c = gfx.camera.position, d = Math.hypot(x - c.x, z - (c.z - TERRACE.z)), k = Math.max(0, 1 - d / 34) ** 2; if (k < 0.02) return;
  if (what === 'bark') fx.all([0, 0.24].map((delay) => ({ name: 'bark', gain: 0.13 * k, rate, delay }))); else if (what === 'flap') fx.all([0, 0.09, 0.17, 0.26, 0.34].map((delay, i) => ({ name: 'cloth', gain: 0.4 * k * (1 - i * 0.14), rate: 1.7 + 0.15 * i, delay }))); else fx.play({ name: 'snow', gain: 0.4 * k, rate: 1.2 });
};
resort.people.talk.printed = () => stamp.prints > 0; stamp.show(story.state.prints);
/** On foot in the village, once a frame. */
function herAndHim(dt) {
  const w = resort.walker, foot = resort.active && resort.mode === 'foot' && !resort.title && !resort.opening && !resort.room && !lab?.active && !resort.ui.fading && !resort.ui.choosing && !results.on && !finale.on && !toyRace.on && !cookieBox.on;
  if (resort.active && !resort.room) punch(dt, foot); else if (resort.people.stroll.people.some((p) => p.out || p.bop)) punching.update(Math.min(dt, 0.05), null);
  if (resort.active && !resort.room) toss(dt, foot); else if (snowfight.fighters.size) snowfight.update(dt, null);
  if (stamp.wear(dt) === 'gone') story.put({ prints: 0 });
  if (!foot) { stamp.stop(); resort.his.knock = 0; resort.kneeling = false; gaze.rest(); if (!resort.talk.on) w.glance = null; if (lying.now) { lying.now = resort.held = null; bagBox.show(null); } return; }
  spared -= dt; const busy = stamp.on || resort.people.talk.busy || errands.talking || errands.staged, what = gaze.update(dt, busy ? null : resort.his.seen(resort.people.stroll.people.filter((p) => !CHILDREN.includes(p.who.id)).map((p) => ({ x: p.x, z: p.z + TERRACE.z })), resort.shutThings), !!chatter.line);
  if (what?.boot) { if (spared < 0) owed = 'stare'; } else if (what) {
    const line = GAZE[what.what][what.n]; if (Array.isArray(line)) lily(line); else if (line.act === 'change') lily([chatter.pick(ANYTIME), 'grimace']); else if (line.act === 'away') shy = 2.6;
    else { const h = resort.his, d = h.dir(); resort.cut = { t: 0, x: h.x + d.x * 1.9, z: h.z + d.z * 1.9 }; }
  }
  w.glance = (shy -= dt) > 0 ? { yaw: 1.1, pitch: 0.12 } : null;
  if (!story.sussy) owed = null;
  if (owed && spared < 0 && !busy && !chatter.line && !lying.now && !w.busy && !w.air && (owed === 'stare' || w.still > 0.8)) { if (story.told('listen') !== undefined && story.told('spared') === undefined) { stamp.spare(); story.tell('spared', ''); } else stamp.start(owed === 'stare'); owed = null; spared = 45; } // once, after the cellar, she thinks better of it
  resort.kneeling = stamp.low > 0; if (stamp.update(dt) === 'hit') story.put({ prints: stamp.prints }); const leg = stamp.leg; resort.his.drop = 0.42 * Math.max(0, leg.up); if (!errands.staged) resort.his.knock = stamp.knock; w.mood = stamp.on ? 'smug' : w.mood === 'smug' ? null : w.mood;
}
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
  else if (resort.title || resort.opening || finale.on || resort.talk.on) { chatter.poke(); chatter.next = Math.max(chatter.next, 40); if (chatter.line) chatter.update(dt); }
  else {
    if (input.down.size || (!resort.active && rider.state.speed > 2)) chatter.poke(); // holding a key, or coasting along
    if (!resort.ui.fading && !resort.ui.choosing && !results.on) {
      const still = resort.active ? resort.walker.still > 0 : rider.state.grounded && rider.state.speed < 0.5;
      swung = still ? swung + Math.abs(look.x) + Math.abs(look.y) : 0;
      if (resort.people.talk.busy) { chatter.poke(); chatter.next = Math.max(chatter.next, 14); } // somebody is talking to her
      else if (resort.active && resort.his.mix) { chatter.poke(); chatter.next = Math.max(chatter.next, 14); } // what he looks at then is another matter: herAndHim
      else chatter.watch(dt, still && swung > 60 && faceToFace(resort.active ? resort.walker.head : riderView.group.getObjectByName('head')), still);
      if (intro.on) chatter.next = Math.max(chatter.next, 25); // she has enough to say about the lessons
      if (!chatter.line && !intro.on && !resort.people.talk.busy && !errands.staged) { const w = gfx.weather.told(); if (w && WEATHER[w]) chatter.say(...chatter.pick(WEATHER[w])); }
      chatter.update(dt);
    }
  }
  if (toSay.length && !chatter.line && !errands.staged) lily(toSay.shift());
  chatterBox.show(chatter.line);
  flap += dt;
  const mouth = chatter.talking && Math.sin(flap * 21) + 0.6 * Math.sin(flap * 33.7) > 0.1 ? 'drawl' : null;
  for (const f of [resort.walker.face, riderView.face]) if (f) { f.mouth = mouth; f.pull = chatter.face; }
}
window.addEventListener('resize', () => { if (lab?.active) lab.resize(); });

resort.seenLab = save.progress.seenLab; resort.ui.onGhost = switchGhost;
for (const key in setting) setting[key](save.settings[key]);
/** What the account remembered has come in, with something this browser did not know. */
save.join(signedIn, () => {
  for (const key in setting) setting[key](save.settings[key]);
  resort.seenLab = save.progress.seenLab; trickHud.best = Math.max(trickHud.best, save.progress.best);
  if (!closet.on) { closet.look = tidyLook(save.settings.look); asSaved(); }
  if (!intro.on && !finale.on) finale.settle();
  town.look(); resort.rooms.forget('HOME'); living.look(); deeds.look(worn()); medals.check(true); cutOut = pieces(); if (lab && !lab.active) lab.restore(save.progress.board); bolted();
  menu.refresh(); still = 3; askGhost();
});
deeds.look(worn()); medals.check(true); bolted();
window.addEventListener('pagehide', () => save.send());
toVillage('title'); town.look();

const PLACES = { lift: 'Lift', lab: 'Lab', garage: 'Garage' };
const minimap = new MiniMap({ terrain, park, village: resort.village, walls: resort.village.walls, spots: resort.spots.filter((s) => s.id in PLACES).map((s) => ({ id: s.id, name: PLACES[s.id], at: s.at })), onOpen: () => openMap(), onTime: () => openTime(), summit: resort.summit }), _ahead = new THREE.Vector3(), pocket = new Pocket(purse); minimap.root.append(questList.root);
const waypoint = new Waypoint(gfx.scene), fullMap = new FullMap({
  terrain, park, village: resort.village, walls: resort.village.walls, onClose: () => { look.take(); input.down.clear(); input.pressed.clear(); if (hadLook) look.lock(); },
  places: [...resort.spots.filter((s) => s.id in PLACES).map((s) => ({ name: PLACES[s.id], at: s.at })), ...resort.spots.filter((s) => s.door?.id).map((s) => ({ name: PLANS[s.door.id]?.name ?? 'Lily\'s house', at: s.at })), ...living.places],
});
town.redraw = () => { minimap.town = null; fullMap.town.done = false; };
let hadLook = false;
/** Where the story wants him to go, if that is somewhere: on both maps and out in the world. */
function whereTo() {
  if (resort.active ? resort.atTop : aboard()) { const id = resort.wish(), g = id && gateOf(id); return g ? { name: g.run.name, at: resort.up(g.x, g.z) } : null; }
  if (errands.on) return errands.list.point ?? null;
  const to = quests().next?.to; if (!to) return null; if (!(to in PLACES)) return partView.id === to ? { name: run.part.name, at: partView.group.position, lit: true } : null;
  return { name: PLACES[to], at: resort.spots.find((s) => s.id === to).at };
}
/** While something is going on that the map must not cut into, nothing says that there is one. */
const noMap = () => !!(toyRace.on || parlour.on || cookieBox.on || intro.on || resort.talk.on || stamp.on || lying.now);
/** The whole map. Everything waits meanwhile. */
function openMap() {
  if (fullMap.on || menu.paused || !minimap.root.classList.contains('on') || resort.ui.fading || noMap()) return;
  hadLook = look.locked; look.free(); still = 1; fx.play({ name: 'paper', gain: 0.5 });
  fullMap.open({ at: resort.active ? resort.walker.position : riderView.group.position, way: resort.active ? resort.walker.heading : mapOut.way ?? 0, run: run?.name ?? 'Random hill', id: run?.id ?? null, up: resort.active ? resort.atTop : aboard(), point: whereTo(), todo: quests().next?.text });
}
/** Out there the map shows the way back, and how far it is. */
/** The landmark closest to her that she has not been to since she left home. */
function worthIt(foot) {
  if (foot || place !== wild || aboard() || !wildView.sites) return null; const p = riderView.group.position; let near = null, far = 900; for (const s of wildView.sites) { if (roam.been?.has(s.id)) continue; const d = Math.hypot(s.x - p.x, s.z - p.z); if (d < far) { far = d; near = s; } }
  if (near && far < near.r) { (roam.been ??= new Set()).add(near.id); return null; } return near && { name: `? ${Math.round(far / 10) * 10} m`, at: near };
}
function homeward(foot) { if (foot || place !== wild || aboard()) return null; const p = riderView.group.position, d = outside(p.x, p.z); return d < 60 ? null : { name: `Home ${d < 1000 ? `${Math.round(d / 10) * 10} m` : `${(d / 1000).toFixed(1)} km`}`, at: { x: THREE.MathUtils.clamp(p.x, -BOX.x + 20, BOX.x - 20), z: THREE.MathUtils.clamp(p.z, BOX.z0 + 40, BOX.z1 - 30) } }; }
/** How far into the picture the map and the list under it come: looked up now and then, because asking is slow. */
const _corner = { x: 0, y: 0, wait: 0 };
function corner(dt) { if ((_corner.wait -= dt) <= 0) { _corner.wait = 0.4; const a = minimap.root.getBoundingClientRect(), b = questList.root.getBoundingClientRect(); _corner.x = Math.max(a.right, b.right); _corner.y = Math.max(a.bottom, b.bottom); } return _corner; }
/** The map and the time: while she is out on the hill or in the village, and nothing is being shown. */
function mapOut(dt) {
  const foot = resort.active, w = resort.walker, v = rider.state.velocity, on = !lab?.active && !finale.on && !intro.filming && !closet.on && !results.on && !(foot && (resort.title || resort.opening || resort.ui.choosing));
  gfx.camera.getWorldDirection(_ahead); if (foot || rider.state.speed > 1.5) mapOut.way = foot ? w.heading : Math.atan2(v.x, v.z);
  const to = on && !intro.on ? whereTo() : null; waypoint.update(foot && (resort.room || resort.mode === 'lift') || stamp.on ? null : to, gfx.camera, foot ? w.position : riderView.group.position, corner(dt));
  minimap.update(dt, { on, map: !(foot && resort.room), p: foot ? w.position : riderView.group.position, yaw: !foot && (cam.frontMix > 0.02 || cam.show) ? null : Math.atan2(_ahead.x, _ahead.z), way: mapOut.way ?? 0, speed: rider.state.speed, foot, goal: to, ran: !foot && score.on && !intro.on ? score.time : null, sky: gfx.weather.sky, at: gfx.weather.ruled ? gfx.weather.held.t : null, ghost: !foot && ghostView.group.visible ? ghostView.group.position : null, home: homeward(foot), sight: worthIt(foot) });
  minimap.root.classList.toggle('shut', noMap()); minimap.gadget.hidden = inDark(); questList.root.hidden = !!intro.on; if (on && !intro.on) questList.update(dt, quests()); pocket.update(dt, on && foot && !intro.on && !shopBox.on);
}

let fps = 60, info = false;
const _chest = new THREE.Vector3();
// Tab shows the numbers and the keys, and hides them again. Where there are buttons to step through it is left alone.
window.addEventListener('keydown', (e) => { if (e.code !== 'Tab' || e.altKey || e.ctrlKey || e.metaKey || !game()) return; e.preventDefault(); if (!e.repeat) { info = !info; document.body.classList.toggle('show-info', info); } });
const game = () => !menu.paused && !resort.title && !lab?.active && !closet.on && !results.on && !finale.on && !intro.on && !resort.ui.choosing && !resort.opening && !inHand();
const loop = new Loop({
  step() {
    if (resort.ui.fading?.fly) return;
    if (menu.paused || fullMap.on || photo.on || replay.on || inHand() || lab?.active || resort.active || intro.waiting || road.on || surf.on) return;
    input.applyTo(rider.input); if (tipsy.much) rider.input.steer = Math.max(-1, Math.min(1, rider.input.steer + tipsy.steer));
    if (stepOff.on || crossed) { rider.input.brake = true; rider.input.tuck = false; }
    else if (!finale.on) tricks.update(physics.dt, sledging.on ? { ...input.tricks(), ...NO_TRICKS } : input.tricks());
    if (extras) moreToDo(physics.dt);
    if (place === wild) wildRide(physics.dt); else if (place === yard && !finale.on) villageRide(physics.dt); else if (!finale.on && !crossed) hillRide(physics.dt);
    resort.ropes.step(physics.dt, rider.state.position, rider.state.velocity); physics.step();
    const p = rider.state.position;
    if (place === hill && !crossed && !finale.on) { const g = park.catchPig(_chest.copy(p).addScaledVector(rider.state.up, 0.75)); if (g) { sparks.burst(g.p, rider.state.velocity, 90, 8, GOLD, { size: 0.2 }); tricks.pig(); } }
    atTheGates(); if (place === hill && p.z > SEAM) standOn(yard);
    if (place === yard && p.z < SEAM - 1 && Math.abs(p.x) < 57) { standOn(hill); sledge(false); } else if (place !== hill && !finale.on && !resort.ui.fading) crossing(border(place === wild ? 'wild' : 'yard', p.x, p.z));
    if (!crossed) { score.step(physics.dt, rider.state.speed); writeDown(); if (!finale.on && !intro.on) striving(physics.dt); }
    if (score.on && place === yard && !finale.on) { if (intro.on) score.cancel(); else overTheLine(); }
    const s = rider.state, keep = resort.ui.fading ? 1 : stepOff.step(physics.dt, s, !!tricks.rail, place.bumps.above(p, s.snow) < 1.6);
    if (keep === null) hopOff();
    else if (keep < 1) rider.applyImpulse(new THREE.Vector3(s.velocity.x, s.velocity.y, s.velocity.z).multiplyScalar((keep - 1) * s.mass));
    if (!resort.active && place.slope.isOff(p) && !resort.ui.fading) { if (place === yard) resort.ui.travel(() => toVillage('gate')); else reset(); }
  },
  render(alpha, frameTime) {
    fingers(Math.min(frameTime, 0.1));
    snowSound.update(menu.paused || fullMap.on || photo.on || inHand() || lab?.active || resort.active || finale.on || intro.waiting || surf.on ? null : rider.state, !!riderView.trickPose?.touch, gfx.weather.state.gale * gfx.weather.gust, rider.carve.dig, hero.mix);
    hearVillage(); hearMoments(Math.min(frameTime, 0.1));
    if (photo.on) { photo.update(frameTime); return; }
    if (replay.on) { showBest(Math.min(frameTime, 0.05)); return; }
    ipod.update(frameTime);
    if (lilyTime.on) { const dt = Math.min(frameTime, 0.1); blow(dt); snow.snowfall.setPx(gfx.camera, gfx.renderer.domElement.height); snow.snowfall.update(dt, gfx.camera); minimap.day.update(dt, gfx.weather.sky, gfx.weather.ruled ? gfx.weather.held.t : null); lilyTime.update(); gfx.render(dt); return; }
    if (menu.paused || fullMap.on || inHand()) { if (still-- > 0) { if (lab?.active) lab.render(); else if (surf.on) surf.render(0); else gfx.render(0); } return; }
    if (!(resort.active && (resort.ui.choosing || results.on)) && input.consume('Escape')) { hadMouse = false; halt = true; } // the run chooser closes with it instead
    if (halt && !resort.ui.fading) { pause(); if (menu.paused) return; }
    if (surf.on) { wardrobe.fly(Math.min(frameTime, 0.05), { calm: calmly.matches, air: surf.ride.up, speed: surf.ride.v }); resort.ui.update(frameTime); if (surf.on) surfing(Math.min(frameTime, 0.05)); return; }
    if (road.on) { resort.ui.update(frameTime); if (road.on) onTheRoad(Math.min(frameTime, 0.05)); return; }
    toyRace.keysOf(); cookieBox.update(Math.min(frameTime, 0.1)); arcade.update(Math.min(frameTime, 0.1)); remarking(Math.min(frameTime, 0.1));
    if (resort.ui.fading?.fly && input.pressed.size) { flight.hurry(); input.pressed.clear(); }
    flight.step(frameTime); resort.ui.update(frameTime); results.update(frameTime);
    if (results.on && ['Escape', 'KeyE', 'Enter'].some((k) => input.consume(k))) results.hide();
    chat(Math.min(frameTime, 0.1)); herAndHim(Math.min(frameTime, 0.1)); if (!lab?.active && !menu.paused) { town.update(Math.min(frameTime, 0.1)); living.update(Math.min(frameTime, 0.1)); } if ((clapping -= frameTime) > 0 && !resort.room) villageSound.clap(Math.min(1, clapping / 2)); lying.update(frameTime);
    if (trickHud.update(frameTime, tricks, !resort.active && !lab?.active && !finale.on && !intro.filming, rider.state.speed, breaking()) && (ticking -= frameTime) <= 0) { ticking = 0.055; fx.play({ name: 'tick', gain: 0.1, rate: 1.5 }); }
    mapOut(Math.min(frameTime, 0.1)); gateCard();
    if (dial.tell(frameTime, !lab?.active && !resort.title && !resort.opening && !intro.on && !finale.on)) fx.all(chime.learnt()); if (!menu.paused) medals.update(frameTime, !resort.title && !resort.opening && !intro.on && !finale.on && !resort.ui.fading && !closet.trial);
    if (!menu.paused) { tipsy.update(Math.min(frameTime, 0.1)); dishevelled(Math.min(frameTime, 0.1)); } { const b = tipsy.blur && !calmly.matches && !lab?.active && !resort.title && !closet.on && !shopBox.on && !finale.on ? tipsy.blur.toFixed(1) : ''; if (woozy.blur !== b) { woozy.blur = b; gfx.renderer.domElement.style.filter = b ? `blur(${b}px) saturate(1.15)` : ''; } }
    boast -= frameTime; slow = Math.max(0, slow - frameTime); loop.rate += ((slow > 0 ? slowTo : 1) - loop.rate) * (1 - Math.exp(-(slow > 0 ? 40 : 9) * frameTime)); if (loop.rate > 0.995) loop.rate = 1;
    if (!resort.active && !lab?.active && (tricks.busy || !rider.state.grounded)) for (const k of ['KeyP', 'KeyE']) input.consume(k); // a finger beside the trick keys must not end the run. Q is remembered until she is down
    if (intro.on) for (const k of ['KeyP', 'KeyN']) input.consume(k); // the first slope ends at its foot, or with X: not in the lab before the machine has blown up, nor on another hill
    const h = podKey.tick(input.consume('KeyH'), input.has('KeyH'), frameTime); // a tap: the next song. Held: the iPod
    if (h === 'tap' && !finale.on) { if (jukebox.heard) jukebox.step(1); else if (canListen()) headphones.tell(); } else if (h === 'hold' && canListen()) { openPod(); return; }
    if (input.consume('KeyM')) openMap();
    if (input.consume('KeyO') && canListen() && minimap.root.classList.contains('on')) questList.head.click();
    if (input.consume('KeyY')) { openTime(); if (lilyTime.on) return; }
    if (input.consume('KeyU')) { openPhoto(); if (photo.on) return; }
    if (resort.talk.on || stamp.on || lying.now || errands.talking) input.consume('KeyP');
    if (input.consume('KeyP') && !results.on && !resort.opening && !resort.ui.fading && !finale.on) { if (resort.title) { menu.close(); resort.enter('lab'); } if (lab?.active) { if (resort.active) resort.ui.travel(closeLab, { from: resort.atLab() }); else closeLab(); } else if (resort.active && !resort.room) resort.ui.travel(openLab, { into: resort.atLab() }); else openLab(); }
    if (lab?.active && errands.on) errands.stop();
    wardrobe.fly(Math.min(frameTime, 0.05) * (resort.active || lab?.active ? 1 : loop.rate), lab?.active || resort.fitting ? { show: true, calm: calmly.matches } : { calm: calmly.matches, air: resort.active ? !!resort.walker.air : !rider.state.grounded, speed: resort.active ? Math.hypot(resort.walker.velocity.x, resort.walker.velocity.z) * 0.6 : rider.state.speed });
    if (lab?.active) { film(0, { still: true }); bubbles.update(gfx.camera, false); lab.update(frameTime); sway(frameTime); lab.render(); return; }
    if (finale.on) { if (input.consume('Enter')) finale.skip(); look.take(); finale.update(frameTime); } else { resort.update(frameTime); byTheFire(frameTime); }
    if (intro.on && input.consume('Enter')) intro.skip();
    if (intro.on && input.consume('KeyX')) skipSlope();
    if (intro.on) finale.await(frameTime, riderView.group.position.z);
    if (!finale.on) finale.machine.update(Math.min(frameTime, 0.05), resort.active || riderView.group.position.z > 500);
    intro.update(frameTime, resort.active ? resort.walker.position.z > SEAM : place === yard, !resort.active);
    if (resort.active && !finale.on) { const w = resort.walker, v = Math.hypot(w.velocity.x, w.velocity.z), free = !resort.title && !resort.opening && resort.mode !== 'lift'; film(frameTime, { speed: v, foot: free ? w.phase : 0, still: !free, indoors: !!resort.room }, free ? 0.75 * resort.beside : 0, w.position); }
    if (finale.on) film(0, { still: true });
    if (resort.active) flair.rest(Math.min(frameTime, 0.1), gfx.weather.state, !!resort.room, falling());
    if (resort.active && resort.room) { if (parlour.on) parlour.update(Math.min(frameTime, 0.1)); living.regulars(Math.min(frameTime, 0.1), REGULARS); woozy(); if (!errands.inside && !resort.clerk) resort.people.talk.stop(); if (resort.clerk && !errands.inside) resort.people.serve(resort.clerk.p, Math.min(frameTime, 0.05)); errand(Math.min(frameTime, 0.05)); bubbles.update(gfx.camera, errands.inside || !!resort.clerk, true); gfx.render(frameTime); input.pressed.clear(); return; }
    if (resort.active) {
      if (toyRace.on) toyRace.update(Math.min(frameTime, 0.1)); if (parlour.on) parlour.stop();
      gfx.followSun(toyRace.on ? toyRace.at : resort.walker.position); headlamp.update(frameTime, false, null, null, 0, 0);
      if (resort.title) menu.slide(resort.shot.at.x, resort.shot.at.y);
      if (!finale.on) firs(Math.min(frameTime, 0.1), resort.walker.position, resort.walker.velocity);
      scenery(frameTime, resort.walker.position);
      snow.snowfall.setPx(gfx.camera, gfx.renderer.domElement.height);
      snow.snowfall.update(frameTime, gfx.camera);
      rails.update(frameTime); errand(Math.min(frameTime, 0.05)); if (!resort.title) woozy();
      gfx.render(frameTime);
      input.pressed.clear();
      return;
    }
    if (input.consume('KeyV') && !resort.ui.fading) { resort.ui.travel(() => toVillage('finish')); }
    { const g = rider.gear, live = !finale.on && !intro.on && !score.done && !crossed && !resort.ui.fading; g.touch = !!dial.held; dial.update(live ? g.dials : null); if (g.uses.length) input.consume('KeyE'); trail.update(Math.min(frameTime, 0.05) * loop.rate, riderView.gear, g, rider.state, !!riderView.gear && !finale.on, sparks); }
    if (place === wild && !aboard() && ['KeyQ', 'KeyE'].map((k) => input.consume(k)).some(Boolean)) lily(chatter.pick(NO_WALK));
    if (offBoard.update(input, (place !== wild || aboard()) && !finale.on && !intro.waiting && !crossed && !score.done && !resort.ui.fading, stepOff.on) || (place === yard && input.consume('KeyE'))) stepOff.ask();
    if (input.consume('KeyG')) { if (tow.held) tow.let(); else if (roped()) { tow.grab(rider.state.position, rider.state.velocity); tow.dye(wearing().rope); ride.rope = score.time; fx.play({ name: 'cloth', gain: 0.5 }); told1.rope = true; dragged = 0; hint('let', 'G: let go'); } }
    if (input.consume('KeyR')) { if (aboard()) resort.ui.travel(toSummit); else reset(); }
    if (input.consume('KeyX') && run) switchGhost();
    if (input.consume('KeyN')) newHill();
    if (input.consume('KeyF') && info) forces.toggle();
    if (input.consume('KeyT')) { const mode = SNOW_MODES[(SNOW_MODES.indexOf(snowMap.mode) + 1) % SNOW_MODES.length]; snowMap.setMode(mode); yard.map.setMode(mode); wild.map.setMode(mode); place.fx.clear(); }
    if (input.consume('KeyB')) { setting.bumps(!bumps.on); save.set('bumps', bumps.on); }

    if (extras) extras.frame(Math.min(frameTime, 0.05) * loop.rate, { camera: gfx.camera, still: calmly.matches, riding: moving() });
    riderView.update(alpha); flourish(Math.min(frameTime, 0.05));
    cam.front = input.has('KeyC') && !tow.held; cam.filming = frontShot.update(Math.min(frameTime, 0.05) * loop.rate, { combo: tricks.combo, up: !rider.state.grounded && !tricks.rail, left: () => tricks.timeLeft(), ok: !cam.front && !calmly.matches && !intro.on && !finale.on && !rider.tube?.at && !tow.held && cam.idle > 1 });
    const turn = look.take();
    if (!intro.filming) cam.look(turn);
    cam.show = tricks.act?.kind === 'wild' && tricks.act.u < 0.8 && cam.idle > 1 ? 0.85 * tricks.act.flip : 0;
    cam.dig = calmly.matches ? 0 : rider.carve.dig;
    cam.vista = place === hill && !calmly.matches && !tow.held ? terrain.view(slope.distanceAlong(rider.state.position)) : 0;
    bigAir(Math.min(frameTime, 0.05) * loop.rate); cam.update(frameTime); if (!intro.filming) woozy(); if (tricks.snack?.sway && !calmly.matches) gfx.camera.rotateZ(0.085 * Math.sin(performance.now() * 0.0011) + 0.04 * Math.sin(performance.now() * 0.0023)); if (place !== yard && !intro.filming && cam.frontMix < 0.3) (place === wild ? beyond.cave : tube).film(gfx.camera, riderView.group.position); tow.see(Math.min(frameTime, 0.05), gfx.camera, riderView.group.position, calmly.matches, (q) => place.bumps.above(q, rider.state.snow));
    hold.follow(rider.state); if (!intro.filming) film(frameTime * loop.rate, { speed: rider.state.speed }, 0.8 * cam.frontMix, riderView.group.position);
    intro.film(riderView.group.position);
    scenery(frameTime, riderView.group.position);
    firs(Math.min(frameTime, 0.1) * loop.rate, riderView.group.position, rider.state.velocity); hillLives(Math.min(frameTime, 0.05) * loop.rate, riderView.group.position, rider.state.velocity);
    place.fx.update(frameTime * loop.rate, gfx.camera, gfx.renderer.domElement.height); // slow motion slows the snow as well
    if (place !== hill) { snow.snowfall.setPx(gfx.camera, gfx.renderer.domElement.height); snow.snowfall.update(frameTime, gfx.camera); }
    rails.update(frameTime, riderView.group.position, rider.state.speed); parkView.update(frameTime, gfx.camera.position); ridesView.update(frameTime * loop.rate); wildsView.update(Math.min(frameTime, 0.05) * loop.rate, place === hill ? { x: rider.state.position.x, s: slope.distanceAlong(rider.state.position) } : null, gfx.renderer.domElement.height, inLight(gfx.weather.state, [1.15, 1.1, 1.05], _ash2)); { const a = gfx.weather.state.air, inside = (place === hill && (tube.sunk || tube.at)) || (place === wild && beyond.cave.at) ? 1 : 0; headlamp.update(frameTime, headlamp.on, riderView.group.getObjectByName('head'), rider.state.velocity, Math.max(a.night, 0.75 * inside), a.thick); }partView.update(frameTime); sparks.update(Math.min(frameTime, 0.05) * loop.rate, gfx.camera, gfx.renderer.domElement.height);
    ghostly(Math.min(frameTime, 0.05));
    gfx.followSun(riderView.group.position);
    forces.update(); errand(Math.min(frameTime, 0.05)); aimBooth(); bigFoot(Math.min(frameTime, 0.05));
    gfx.render(frameTime); if (snaps.want) { const c = gfx.renderer.domElement; snaps.shoot(c, crop(c.width, c.height, ...aimBooth.at)); }

    fps += (1 / Math.max(frameTime, 1e-3) - fps) * 0.05;
    if (!info) return;
    const s = rider.state;
    hud.textContent =
      `speed    ${(s.speed * 3.6).toFixed(0).padStart(4)} km/h\n` +
      (place === wild ? `outside  ${(outside(s.position.x, s.position.z) / 1000).toFixed(2)} km\n` : place === yard ? 'village\n' : run ? `run      ${run.name}\n` : `hill     #${terrain.seed} (N)\n`) +
      `distance ${slope.distanceAlong(s.position).toFixed(0).padStart(4)} m\n` +
      `ground   ${s.grounded ? 'yes' : 'air'}\n` +
      `snow     ${s.snow.name}${snowMap.mode === 'mixed' ? '' : ' (all)'}\n` +
      `bumps    ${bumps.on ? 'on' : 'off'} (B)\n` +
      `mass     ${s.mass.toFixed(1)} kg` +
      (rider.attachments.length ? `\nattach   ${rider.attachments.map((a) => a.name).join(', ')}` : '') +
      `\npoints   ${tricks.score}` +
      `\nfps      ${fps.toFixed(0)}`;
  },
});
loop.start();
// Lily stands there with her face on, the shaders have been built (the first pictures do that), and the music is here to start with the click.
menu.root.inert = loading.on;
const seen = (n) => new Promise((done) => { const look_ = () => (resort.walker.model && resort.walker.face?.material.map && n-- <= 0 ? done() : requestAnimationFrame(look_)); look_(); });
Promise.all([within(seen(4), 25000), within(music.fetched, 8000)]).then(() => loading.ready());

// Handy for poking at the sim from the browser console.
gfx.night.on = () => { if (!resort.title && !intro.on && !finale.on && !lab?.active && !chatter.line && !errands.talking && boast <= 0) { lily(chatter.pick(WISHES)); boast = 20; } };
window.snwbrd = { surf, toSurf, extras, moreNews, RUNS, town, living, wildAt, beyond, eventsView, sitesView, frontShot, road, downTheRoad, partIds: ALL, yeti, sighting, snowfight, parlour, arcade, flight, replay, light, watchBest, moods, nightRide, flair, riding, standOn, roofRide, linger, touch, questList, pocket, lilyTime, openTime, bop, aloft, wreckList: () => obstacles.list, ipod, wreck, wrecks, snaps, toyRace, cookieBox, sledge, photo, openPhoto, purse, shopBox, deeds, dial, bolted, trail, toSummit, offBy, gateOf, aboard, hero, birds, lanterns, eggs, postcard, swim, animals, animalsView, feat, rockets, errands, carry, startErrand, goto: (id) => { const r = RUNS.find((o) => o.id === id); newHill(r.seed, r); riding(true); reset(); }, loading, tube, balls, icicles, slide, gaps, wildsView, headlamp, wildView, roam, wild, ghosts, ghostView, haunt, aloft, pipe, lips, groomer, ridesView, tow, bridge, banks, SCENES, LIFTS, quests, gaze, orders, dodge, stamp, lying, fullMap, openMap, whereTo, owe: (why) => { owed = why; spared = -1; }, pump, snowmen, partView, minimap, shaken, shed, story, park, things, terrain, parkView, sparks, loop, music, jukebox, fx, heard, score, results, snowSound, villageSound, save, closet, wardrobe, finale, intro, firstSlope, menu, toTitle, gfx, cam, hold, physics, slope, snowMap, bumps, terrain, newHill, resort, toVillage, RUNS, input, look, chatter, get place() { return place === wild ? 'wild' : place === yard ? 'yard' : 'hill'; }, yard, hill, hopOff, rider, riderView, reset, tricks, trickHud, MOVES, camera: gfx.camera, get lab() { return lab; } };
