# snwbrd

Physics-based downhill snowboarding: one snowy slope, one rider on a board.
Three.js for rendering, [Rapier](https://rapier.rs) for rigid-body physics.

```bash
npm install
npm run dev        # play at http://localhost:5173
npm run test:sim   # headless physics checks
```

**Controls:** A/D or ←/→ lean and turn · W tuck (pushes with one foot on the flat) · Q board off / on · click to look with the mouse, Esc to free it · S skid / stop (with steer: powerslide) · Space ollie (with steer: spin; a 180 lands switch), W in the air grabs the board · hold C to see her face · T cycles the snow (mixed, all packed, all powder, all ice) · B bumps on/off · R reset · N new hill · F show forces · M map · P lab · V back to the village · Tab all the keys

## How the physics works

The board and the pill are **one dynamic rigid body with two colliders**. Nothing sets its
pose directly. Each fixed step (120 Hz), forces and torques are applied in this order:

1. **`SnowContact`** – a ray finds the snow, then the **slip angle** (how far the board points
   away from where she is travelling) decides the forces. A small angle bends her path and
   costs almost no speed (a carve); a big one ploughs snow and scrubs speed (a skid); fully
   sideways just stops her. Air drag is handled here too.
2. **`RiderControl`** – the rider's "muscles". Steer rolls her onto an edge through a spring,
   and the lean sets the slip angle. Leaning fast, turning hard at speed or braking pushes the
   tail out further. PD controllers turn that into an angular acceleration, and
   `rider.torqueFor` turns it into torque with the full inertia tensor, so it still works when
   the mass layout changes.
3. **Attachments** – each mounted attachment's `update()`.

All tuning values are in `src/config.js`.

## The look of the slope

`src/render/Scenery.js` makes the sky, the peaks, the shoulders of the hill and the rocks. The sun never moves, so at
start-up the graphics card carves the peaks into a height map and traces a ray from every point of it to the sun; riding
then costs one texture read. The piste (`SnowField.js`, lumps in `lumps.js`) traces its rays live, per pixel, through the
lumps and the tracks. Riders and rocks use ordinary shadow maps. `Post.js` adds glow, light shafts and colour grading.
The physics slope is flat; `src/sim/Bumps.js` lifts and tips her over the terrain and the lumps with a spring (`BUMPS` in config; B in game switches the lumps only).

### Weather and the time of day

`Weather.js` has four kinds: sunset (what the game was painted for), snow, night and day. The sun, or the moon, stands in the same place in all of
them, so the shade worked out at the start still holds; its colour, the sky, the haze, the wind and the snow in the air change. Every material reads
the same 24 numbers for that (`air.js`), and with the sunset's all looks as if there were no weather. On 'Auto' each run brings the next kind, and
one comes slowly by itself if you stay about; the player can also pick one in the settings. The first slope and the film stay at sunset. The physics
do not know about any of it. At night the lamps and lit windows light the village: `src/resort/lamplight.js` gathers them once into one small picture.

### The camera
`render/CameraRig.js` stays behind her on the slope: it steps round trees (`dodge`), and when she is high in the air it rises and looks down to where she will land (`above`). In the village `Resort.follow` does it.
`render/Operator.js` is the person holding it (her assistant, see `docs/STORY.md`): an unsteady hand, knees that give at a hard landing, steps when she walks or runs, and how much melted snow is on the glass. It only adds to where the camera already is, and never goes nearer to her by itself.

The village can be built up with riding points, twelve things in all: see `docs/BUILD.md`.
What goes on there (festival nights, the siren, the rival mayor, the contest, Lily's house, the bar, the observatory, the tunnels, friends, the newspaper) is in `docs/LIVING.md`.
The glass is in `Post.js` (`LENS_GLSL`): what is behind her goes out of focus when you look at her from the front (C) or she talks to somebody, and drops sit at the edges in falling snow and after a landing in powder. Settings has *Camera: Handheld / Steady*; with reduced motion it is always steady. Checked by `npm run test:camera`.


### Movement
Everything loose moves with one wind (`WIND` in `src/render/air.js`, set by the weather; none indoors). Firs bend with it (`Trees.js`), and one she brushes past swings, lets go of its snow (`Shed.js`) and stays bare until she has touched five others. Now and then one drops its snow by itself.
Lily's poses are as drawn; `Give.js` adds a little on top: landings go into her knees, stopping short throws her forward, her arms come up when she falls. Her clothes flutter (`LOOSE` in `src/wardrobe/painted.js`) and her hair feels the wind. None of it touches the riding. `npm run test:give`

### Map and clock
Top left (`src/hud`). The map turns with the camera: what she looks at is up. White is the run, orange arrows are jumps, blue lines rails, brown ones logs; the golden pig is not on it. In the village it shows the way to the lab or the lift. The clock is the mountain's own time and goes with the sky (`DayClock.js`): about a minute for every six seconds, and on to the next part of the day when the weather turns. Beside it, the time of the run. `npm run test:hud`

## Generated hills

`src/sim/Terrain.js` makes a hill from a number: a winding run between banks, steeper and mellower stretches, kickers, tables, rollers and drops, trees and rocks, and where the powder and ice lie. The same number always gives the same hill. The board, snow shader, shadows, camera and scenery all read its one height grid. Add a kind of jump in `FEATURES`. `npm run test:terrain` rides 16 of them from top to bottom (`HILLS=1` prints a table). If frames come slowly, `Scene.js` lowers the sharpness by itself.

## Snow types

`src/sim/SnowMap.js` lays patches of powder and ice over the packed hill. The physics and the snow
shader read the same map, so what you see is what you ride on.

| | Packed | Powder | Ice |
| --- | --- | --- | --- |
| Top speed, straight down | 96 km/h | 71 km/h | 100 km/h |
| Stop from 40 km/h (flat) | 8 m | 7 m | 14 m |
| Turn radius at 35 km/h | 9 m | 12 m | 16 m |
| Feel | crisp | slow edge changes, floaty, big plumes | the tail slides out, edges barely hold |

The numbers behind this are `SNOW_TYPES` in `src/config.js`; `npm run test:sim` checks them.

## Attachments

Subclass `Attachment` (`src/attachments/Attachment.js`):

```js
class Fin extends Attachment {
  constructor() {
    super({ name: 'fin', mass: 1.5, offset: new THREE.Vector3(0, -0.05, -0.6) });
  }
  update(dt, rider) {
    // rider.state has velocity, grounded, groundNormal, forward/right/up, ...
    rider.applyLocalForce(new THREE.Vector3(0, 0, 50), this.offset);
  }
  createView() { /* optional THREE.Object3D, in the board's local frame */ }
}
rider.mount(new Fin());
```

- **Mass** becomes a collider on the rider's body. Rapier then works out the new centre of
  mass and inertia. It doesn't collide with anything unless you pass `collides: true`.
- **Forces** go through `rider.applyForce`, `applyLocalForce` or `applyTorque`, so they show up
  in the force overlay (F).
- Local frame: +Z is the nose, +Y is up from the base, +X is the right edge. The origin is the
  middle of the board.

`src/attachments/examples/Thruster.js` is a worked example. It isn't mounted; uncomment
the two lines in `src/main.js` to try it (hold E).

## Rider model

The rider is `rider_sheet.glb`, built from the character sheet. The earlier one, `rider_puffer.glb`, shares its
skeleton and is a hidden outfit now (`src/wardrobe/old.js`).
`tools/build_rider_sheet.py` rebuilds the `sheet` model.

Two of her hidden costumes, Katara and the summer one, are modelled in Blender too: `python tools/costumes.py [name ...]` (`pip install bpy`) sculpts one body for both, cuts the cloth to it, lets the skirts hang, and writes `assets/models/costumes.json`, which `src/wardrobe/sewn.js` reads. What they are made with is in `tools/costume_kit.py`.

In the closet the wheel, a pinch or `+`/`-` brings the camera closer and dragging or the up and down arrows move it over her (`lean`, `rise` in `lab/Lab.js`); where you look for long, she remarks on (`wardrobe/stare.js`).

The `sheet` rider has her own animations:

- **Body:** poses over time in `tools/rider_clips.py`, baked into the model by the build script. `src/render/RiderAnimator.js` blends them (cruise, idle, toe and heel carves, tuck, tucked carves, brake, air, grabs, spins, plus one-off pop, land, celebrate and wobble) and mirrors them for switch.
- **Face:** pixel-art expressions come from `tools/pixel_face.py` (run it alone to repaint them) and are chosen in
  `src/render/RiderFace.js`. `FACE_STYLE` in `src/config.js` switches back to the earlier smooth `painted` ones; to get
  that head shape back too, rebuild with `python tools/build_rider_sheet.py painted` (and again with `lab painted`).
- **Hair:** `src/render/RiderHair.js` swings the strands and bun with wind and movement.

## Snow, trees and what things are made of

- **Groomed lines** down the marked runs, wind ripples and crystals are only light in `SnowField.js`; the board does not feel them. `resort/snow.js` has the same sparkle for the village.
- **Jumps** on the marked runs have blue dye along the lip and up the sides, also drawn by `SnowField.js`.
- **Stone, planks, bark, steel, chipped paint** and the snow on them are `render/surfaces.js`: worked out per pixel in metres, no pictures. Used by the boulders, fences, rails and logs.
- **Cliffs** far off are sharpened in `Scenery.js`; `hazeAt` there is the one haze for everything on the hill. Shadows are softened in `Scene.js`.
- **The village** is built with `resort/Kit.js`, the lab's Kit plus what each thing is made of. `resort/skins.js` tells that by colour (or by `skin: '…'`) and draws it all as one material: wood, laid stone, plaster, cloth, sheet metal, water. Lit windows have a room behind the glass; `SNOW` boxes become soft drifts. 
- **The lab** has its own version of that (`lab/bays/Kit.js`): the same materials by lamplight (`homely` in `skins.js`), each room dark in its own corners (`settle`), plus coals, fur, enamel, card, and `coat()` for clothes on hangers. The board's parts and her stool use it too, but in their own true colours (`onBench` in `parts.js`). Lily and the skier in the basement stay as they were.
- **Light:** `render/Post.js` darkens where things touch (from the depth of the picture, at half size; off when the picture is *fast*, and the first thing to go when the game is slow). `render/Around.js` takes what is all round the village and each room once, for metal, glass and enamel to mirror and for walls to pass light on. Drawn people are marked (`drawn` in `wardrobe/painted.js`) and hardly touched by it.
- **Fire, smoke and sparks:** every fire is `render/flames.js`; chimney smoke, steam and the film's explosion are `render/Fumes.js` (one drawing for all the clouds); sparks are streaks that cool from white to red (`render/Sparks.js`).
- **Woods** beside the pistes (`render/Flanks.js`): a forest on both flanks, clear of the lifts, with its shade laid on the peaks. Not in the *fast* picture, nor out in the wild.
- **Glitter** (`render/glitter.js`): crystals that flash as you move, thickest on the road of light toward the sun. Used by both snows, slope and village; not in the *fast* picture.
- **Villagers' talk**: `lines.js` holds the first exchanges and `people/chatter.js` the rest (`MORE`), with what they say about the weather (`NOTICED`). `tests/flanks.test.js` checks these and the woods.
- **Firs** (`render/Trees.js`): bent sheets with a picture of a branch, whole up to `NEAR` metres away and simpler beyond. The picture is drawn in Blender by `tools/fir_bough.py` (`pip install bpy pillow`).

## More to do on the way down

`src/moves/`: all of it is learnt, one lesson at a time (`Lessons.js`: what, when, and how often it has to be done). Esc, Tricks lists what is known and what is next, with "Learn it now".

| | Keys | Pad | |
|---|---|---|---|
| Riding switch | tap Shift | left stick press | tricks begun backwards × 1.35; a revert keeps a combo alive |
| Flow | hold Shift or Z | left stick press | tricks fill it (`Flow.js`), it is spent on speed |
| Lily Mode | 1 | d-pad up | all of a full flow: 10 s of double points, and nothing stands in her way |
| Bank it or risk it | Enter | d-pad down | × 1.25; once learnt, a fall loses the whole combo |
| Treetops | Space beside something in the air | A | trees, towers, cabins, rivals |
| Snowballs | F | d-pad right | boards, snowmen, villagers, rivals |
| Hand drag | J deep in a carve | grab | |
| Body slam, handplant | Shift in the air, at a lip | left stick press | |
| Wall rides | steer at a wall, Space to kick off | | |
| The hook | hold ; | right stick press | trees and towers |

Dares, gates on the beat (`Beat.js`: they light when she gets there, if she keeps her pace) and rivals (`Rival.js`) turn up by themselves. `Extras.js` directs it all. On the runs `Layout.js` sets out walls, boards and gates, always the same for the same run. In the open land `Course.js` finds room for them about 100 m ahead of her, whichever way she goes, and they come up out of the snow. `npm run test:moves` and `npm run test:extras` check it.

## Tricks

`src/tricks/`: `moves.js` is the list (name, points, pose), `Tricks.js` the rules, `TrickHUD.js` the screen. Esc has the full list.

- **Combo:** every trick, drift, grind, press and close shave adds its points and one to the multiplier (up to × 25). The bar under it is the time left on the snow to go on; it gets shorter as the combo grows. From × 8 she is on fire (`HOT`).
- **Flips** go round again while I is held. Landing straight is a Perfect landing. `SPECIALS` are combinations with a name and a big bonus.
- **Powerslide:** S and a direction. Held long enough it charges, and letting go shoves her forward.
- **Rails and logs** are laid out by `sim/Park.js` from the hill's own number, so a run always has the same ones, and drawn by `render/ParkView.js`. `sim/Grind.js` holds her on them, and on the side fences of the runs for a few seconds.
- **The golden pig:** each hill has one, after what Lily calls the player, with wings, high over one of the later jumps.
- **Landings:** every one is felt, trick or not. `hardness` in `Tricks.js` makes 0 to 1 of the drop and the time in the air; the thump, the shake, the snow bursting up (`Spray.slam`) and, for hard ones, a blink of slow motion go by it. A perfect landing (straight, right after a trick) gives 250 points and 1.6 m/s more; each one after another 250 and 0.5 m/s more, up to the fifth. A trick landed less than perfectly starts the row again, a plain jump does not.
- **Near misses** (`sim/Shave.js`): a tree or rock gone by within 1.5 m of the bark, at 40 km/h or more, is a close shave. The closer, the more points (150 to 350), the louder the whoosh and the harder the push (0.8 to 3.2 m/s; slalom trees 1.5 to 6). Another within 3.5 s counts up, for more of each. Two at once, one on either side, is `Squeezed through` (500). Flying over the top or running into it does not count. Her wind shakes the snow off firs she passes at speed.
- **Letting go late** (`Tricks.js`): a grab let go of in the last 0.4 s before the snow is a `Late release`, in the last 0.18 s `Last second`: 200 to 800 points and 0.8 to 2.6 m/s more out of the landing. Two ticks and some sparks tell him about half a second before she is down, and the words "Let go!" the first few times. Still holding on when she lands is a bad landing, as before.
- **Outside the village:** on the board she can ride out through the rope anywhere, onto land made up as she goes, without end and the same every time. `wild/land.js` is the sums for its shape, downhill on every side, in JavaScript and again in GLSL (keep the two alike); `wild/Wild.js` makes it in 16 m tiles round her, with jumps, firs and rocks, and has what the hill and the village have to be ridden on; `wild/WildView.js` draws the snow near her, the land as far as the mountains, and has the mountains move along (`shift`). `border` says when she is out. On foot the rope still holds.
  On top of the plain fall lie long steps (easy, then steep), bands of cliff that run out to both sides, gullies that lead down and out, fields of pillows and frozen lakes (`STEP`, `BAND`, `GULLY`, `PILLOW`, `TARN`); where it is too steep for snow the rock shows (`cragGlsl`).
  `wild/Animals.js` is who lives there and what they do when she comes (the fox races her, penguins slide along, seals clap), `wild/AnimalsView.js` how they look. Nobody can be hurt. Which she has met is saved, and her biggest drop.
- **The ghost:** her fastest ride down every marked run goes down again beside her, in blue, touching nothing. `run/Tape.js` writes down where she is (20 times a second) and how she holds herself (10 times), about 90 KB a minute; `run/Ghosts.js` keeps the fastest in the browser and in the player's own corner of the account; `render/GhostView.js` draws it; `hud/GhostTag.js` says how far ahead or behind she is. X turns it on or off, on the sheet of runs or while riding (`settings.ghost`). Change a run's number or style and its old ghost is gone, because it would go through the trees.
- **Music in the air** (`sound/aloft.js`): what plays goes under while she is in the air, the game's own or the headphones, and comes back with a bump when she lands. Hops of less than 0.14 s leave it alone.
- **Carving** (`sim/Carve.js`): a turn held hard at over 18 km/h fills up in about a second. The edge digs in: a tighter turn, a deeper lean, a wall of snow off the outside of it (`Spray.carve`), a heavier sound. Letting go, or going over to the other side, gives it back as a shove of up to 2.6 m/s; one after another, side to side, each is worth 12% more, up to the fifth. Beginners on the first slope get the snow but not the shove.
- **Feel:** chimes are `ring` in `sound/moments.js` (bells made on the spot, a step higher for each trick), particles `render/Sparks.js`, the look of speed `render/speed.js` (from 41 km/h up to 97: edges that blur, lines that fly past, a wider view, more wind; none of it with reduced motion on), slow motion `linger` in `main.js`. With reduced motion there is no slow motion, shake or streaking.
- **Ranks** D to SS on the results sheet: `RANKS` in `run/RunScore.js`.
- **Tab** shows the numbers (speed, snow, fps) and the keys.

`npm run test:tricks` and `npm run test:park` ride and check all of it; `test:park` also prints what a plain run down each hill is worth.

## The lab

`src/lab/` is the building half of the game: a basement workshop where parts are dragged onto the board and Lily
talks you through it. **P** (or the buttons) switches between the lab and the slope. What you build is not carried
into the ride yet.

- **Parts** (`parts.js`) have no magic stats: each is a mass, a size and the sockets it fits. `LabBoard.js` works out
  the weight, balance point and swing weight from those, and the stand really tips toward the heavy end. Some parts
  have a socket on top, so they stack (up to three). Positions use the same frame as `Attachment`.
- **Board** choices are length, flex and edges. Only length and weight affect the test sheet's numbers so far.
- **Her lab coat** (`lab/Coat.js`, `lab/Cloth.js`) is real cloth. `tools/lab_coat.py` cuts and sews it in Blender and drops it on her as she sits (`assets/models/lily_coat.json`: where it lies, how it was cut, what is sewn on); in the game it hangs from her upper arms and cuffs, lies on whatever she sits on (`on` in `stances.js`), rides up her arms when it has to, and its back always stays behind her. After a change to her model or how she sits: `python3 tools/build_rider_sheet.py lab`, then `python3 tools/lab_coat.py`.
- **Lily** (`LabGuide.js`) is `assets/models/lily_lab.glb`: the rider's head and rig with a lab coat
  (`tools/lab_outfit.py`) and clips of her sat on a stool (`tools/lab_clips.py`; `SEATED` there and in `LabGuide.js` puts her back on her feet). Rebuild with `python tools/build_rider_sheet.py lab`.
- **Dialogue** is all in `lines.js`, as `[text, expression, body clip]`. She is arrogant and a little put-upon, but she likes the player,
  smiles a lot and praises good work, and the building lines all teach something true about the board. Unfortunate things
  happened to her earlier assistants. The story: her snow machine blew up and scattered its pieces over the mountain.
- **Room** is `LabRoom.js`, built from small coloured shapes merged by `Kit.js`.
- **Areas:** drag the room (or swipe, press A / D or the arrows, or use the tabs) to move between the bathroom, the closet, Lily's corner,
  the kitchen, the workbench, the snow study and the living room (`bays/living.js`: a fire, and a jukebox, `src/sound/Jukebox.js`, whose records are listed in `songs.js` (each with its `cover`, shown on the iPod), and go along to the mountain in her headphones, in the order you put them, **H** for the next one, or one song in a loop; favourites, records never to be played and that queue are `Shelf.js`, and are saved; you can add your own from a file, for that visit). `Pan.js` is where you are looking and how it glides to a stop; drag the board itself to turn it.
  Each area beside the bench is a file in `bays/`, a `Bay`: a scene of its own with its own lamps, drawn only while it is in view.
- **The closet** (`bays/closet.js`) is where Lily's look is changed: `src/wardrobe/Closet.js` is the list of clothes, and the Lily behind the curtain is
  the same `Walker` as in the village.
- **Hidden outfits** (`src/wardrobe/outfits.js`, her winter clothes in other colours with a few things of their own, laid on with `body.js`): fourteen there and nine in `riding.js`, with their own boards (and her lab clothes, `lab.js`, which are there from the start), each behind something to find in the lab, the village
  or on the mountain. What finds which is in `src/wardrobe/eggs.js` (`QuizCard.js` is the spider's question, `postcard.js` what comes in the post after a swim); until then the closet shows `???` and Lily gives a hint. Five of the nine are earned by riding (`deed`, counted by `src/lab/deeds.js`; the closet shows how far along) and four are sold in the sport shop. `npm run test:eggs`.
- **Wings** (`src/wardrobe/wings.js`): five pairs from the sport shop, for show only. They hinge at her back over any outfit, open with her speed and beat in the air.
- **The two shops indoors**: the sport shop and the board shop have a counter (`COUNTERS` in `src/shop/goods.js`). Lily tries on what you pick, a second press pays. The board shop sells designs (`src/wardrobe/deck.js`), hers to keep.
- **What she is a fan of** (`bays/fandom.js`, posters in `bays/posters.js`) is scattered through all the areas, drawn in code as homage. Asking the four Marvel things
  (spider, moon, clock, heart) fills in the empty page in the closet and unlocks a costume (`src/wardrobe/costumes.js`).
- **Lily comes along**: each area has a `spot` for her, and `src/lab/stances.js` says how she sits or stands there (in the tub, on the closet rug, on her bed, in the
  rolling chair, stirring and sorting the fridge in the kitchen, warming her hands in the living room and nodding to whatever is on, `src/sound/Beat.js`). `LabGuide.settle` puts her there.
- **The basement** (`bays/basement.js`) is under the lab: scroll down, press the down arrow, or pull the view up. Nothing on screen mentions it. Its empty floor is `arena`, kept for a quest or minigame.
- **Poses** for the changing room go in `src/wardrobe/poses.js`; so far there is only her own.
- **Things to press:** `b.item(id, name, place, size, action)` in a bay, and lines for it under `THINGS` in `lines.js`.

`npm run test:lab` checks the board maths against hand calculations.

## The resort

`src/resort/` is where the game starts: a village at the foot of the hill, in the same world as the slope. Lily walks
(WASD, Shift to sprint, click for mouse look, E to use) to the lab door or the chairlift; the lift goes up to the run you
pick, and the run coasts out into the village. **Q** puts the board on or takes it off anywhere, also up on the hill. **V** goes there from anywhere, and "Free ride" is the random hills (**N** for a new one).

- **Runs** (`runs.js`): green, blue and black. Each is a hill number plus a style that turns parts of `Terrain` up or
  down, with side rails that hold her in (`Obstacles.js`) and flags (`render/Rails.js`).
- **Village** (`Village.js`) is built with the lab's `Kit`; everything solid is also a box or circle in `walls`.
- **Lily on foot** (`Walker.js`): clips from `tools/walk_clips.py`, stepped by the distance walked so her feet don't slide.
- **Riding in the village** (`Yard.js`): a second, level ground with its own `Terrain`, snow map and `Bumps`, so the board,
  tracks and spray work as on the hill. `main.js` swaps the two (`standOn`) where they meet, at `SEAM`; `hillside()` in
  `runs.js` is the curve that levels the hill out there, shared by the terrain, the scenery and the lift.
- **Lily's chatter** (`core/Chatter.js`): lines at the top of the screen after 15 s without input, and now and then anyway.
  Secret ones (`STARE`, `AWAY`) when she is standing still and the player turns the camera to look her in the face.
  In the lab it is the pointer resting on her face (`STARED`, `LOOKED_AWAY` in `lab/lines.js`),
  and clicking on her annoys her (`POKED`, then `POKED_LOTS`, then she counts).
  Easter egg: at the 40th poke (`ENOUGH`) without a 7 s break she gets up and slaps the camera (`lab/Slap.js`).
- **Getting on at a run** (`Leap` in `Walker.js`): over 3.5 m/s, Q is one leap onto the board. She lands at `LEAP.boost` times her speed and glides
  for `LEAP.glide` seconds (`config.js`).
- **Mouse** (`core/Look.js`): pointer lock, or dragging where a page does not allow it.
- **The hill from below** is `FarHill` in `snow.js`, a cheap stand-in for the real snow.

`npm run test:resort` checks that every place can be reached on foot, that walls hold, the lift's path, riding in the village, and the hill's run-out into it;
`npm run test:terrain` rides all three runs, also leaning on the rails the whole way.

## Layout

```
src/
  config.js            tuning constants
  physics/             Rapier init + world wrapper (pre/post-step hooks)
  sim/                 Slope, Terrain (generated hills), Bumps, Obstacles, SnowMap (snow types), Rider (body + force API), SnowContact, RiderControl
  attachments/         Attachment base class + examples
  render/              Three.js scene, views, snow effects, chase camera, force overlay
  core/                fixed-timestep loop, keyboard input
tests/sim.test.js      headless physics checks (no browser)
```
