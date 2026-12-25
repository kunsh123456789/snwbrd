# Building the story, piece by piece

The story itself is in STORY.md. Each step ends with something to play, and the next one waits until it has been played and liked.

**There already** (counting the other branch): the machine blowing up, the village, the lab and its basement with the skier, the chairlift ride (about 15 seconds, seen from outside), Snowdrop, Long Shadow and The Icebox as generated runs, rails and logs, tricks, the score at the end of a run, saving, flex and edges at the bench (free from the start).

**Missing:** story progress, A/B choices, first person with hands, parts to find, hand-placed obstacles, slopes 4 to 8, the garage, the Backroad.

| Step | What is built | Done when |
| --- | --- | --- |
| 0. One game (done) | bring the two branches together; all tests | nothing from either is lost |
| 1. Choices and memory (done; type the word *story* on the title screen or while paused for the chapters) | A/B box (black, white text, shards); story progress in the save; old saves carry on; a hidden way to jump to any chapter for testing | one lab scene (On Your Knees) plays, and is remembered |
| 2. His eyes (done) | first-person camera and hands: look round, drop, turn, hold things | The Punishment and The Bucket play (added since: The Pain Test, in the snow study) |
| 3. **Snowdrop, complete** (done) | lift 1 in first person with all its choices (the ride lasts as long as the talk, and can be skipped); wider slope with three lanes, bumps in a row, snowmen; the crank handle; bring it to the lab; wax | lift, slope, part, lab, upgrade: the whole loop, once |
| 4. Her and him (done) | The Stamp; Orders; Eyes up, piggy; the bag | they work on Snowdrop and in the village |
| 5. Slopes 2 and 3 (done) | slalom and fallen trees, banked corners, ice bridge; lifts 2 and 3; edges and flex become things to earn; The M Word | |
| 6. Slopes 4 and 5 (done) | half-pipe, quarter-pipe, rooftops, lift cable, rail lines, groomer; lifts 4 and 5; stance and weight; the tow rope | |
| 7. Slopes 6 to 8 (done) | off-road: rock gaps, split boulder, snowballs, giant pipe, icicles, avalanche; night and fog; lifts 6 to 8; board shape and headlamp | all eight parts can be found |
| 8. Side missions | in batches of five or six, with the lab scenes and While she's distracted; can be done in between steps 5 to 7. *Batch 1 done:* Arm Wrestling, The Safe Word, The Contract, Lily Says, Bad Piggy Jar, Boot Polish, and the scenes The Whipping and The Noise. *Batch 2 done:* Furniture, Stuck Boot, Shoulder Rub, Performance Review, The Bell, The Apology. *Batch 3 done:* Power Cut, Toilet Duty, The Wrong Drawer, Voice Control, Permission, Human Coat Rack. *Batch 4 done:* The Wrong Text, Test Dummy, Employee of the Month, The Promotion. *In the village, all done:* Special Delivery, Lost Property, Introduce Yourself, Yes, Mommy, Room 12, Loser's Bet, The Auction. *Left:* While she's distracted. The list is in the lab, from The M Word on | |
| 9. The garage and the Backroad | *Done.* The garage, the old woman, riding in first person, the camp, the ninth part | |
| 10. The end of Act 1 | *Done.* The confrontation, the basement, the backstory, lights out | |
| 11. Acts 2 and 3 | plan them first: only the outline is there. The swap uses the riding from step 9 | |

**Hardest:** step 2 (there are no first-person hands yet), the half-pipe and the giant pipe (the snow is one height per spot, so it cannot fold over itself: a pipe to ride upside down in needs its own way of riding), and riding in first person without making people sick.

**The village, lived in (done):** 27 more people with things to do (`people/crowd.js`: guards on their rounds, a watchman, market sellers, a band, skaters, chess players, children with snowballs), who sit down, sip and warm their hands (`People.js`, `gear.js`), dogs, cats and pigeons (`Life.js`), and a market, a rink, baskets of coals, log piles and washing (`cosy.js`). The new people have no lines yet: they wave.

**To settle on the way:** flex and edges: a new game earns them (toothed edges for the gauge, flex for the fan blade), and somebody who had a saved board keeps them. *(done)*

## Parts for the board (done)

Snap them on at the workbench; they weigh what they weigh and work on every hill and in the village. `src/lab/parts.js` holds each part, `src/lab/deeds.js` how it is earned, `src/sim/Gear.js` what it does, `src/render/GearView.js` how it looks out there, `tests/gear.test.js` checks all of it. New parts go at the END of `PARTS`: a saved board remembers them by their number.

Lily has a line of her own for eight of the newer ones (`ON_SNAP` in `src/lab/lines.js`); for the rest she says what she says of any part.

## The shops (done)

Points from the runs are the money: every finished run pays its total (`src/shop/Purse.js`, kept in the save as `earned`, `spent`, `bought`, `snack`). What is sold and for how much is in `src/shop/goods.js`, the counter on the page in `src/shop/ShopBox.js`, the stalls in `src/resort/cosy.js`, what he carries home in `src/resort/Carry.js`. `tests/shops.test.js` checks all of it.

- Chestnuts: one snack at a time, for one run. Grabs worth half as much again, a full meter, or softer landings. Lily eats half.
- Woollens: three hats, two scarves and two pairs of gloves for her closet. He carries the bags.
- Used parts, behind the Woollens stall: party rocket, whoopee cushion, rusty spring, trolley wheel. Better than the good ones, until they are not.
- Toys: three tin toys to race down the street (`src/shop/race.js` the race, `ToyRace.js` how it looks and is steered, `toys.js` the models). Hold Space and let go in the bright part, steer, take the golden keys. First place pays 2,000. Also a wooden sledge (`src/render/sledge.js`), which she rides in the village instead of the board; pick it in the closet under Board. No tricks on it.
- Gingerbread: ice a gingerbread Lily (`cookie.js` the shape and the marks, `bake.js` the drawing, `CookieBox.js` the table). Out of ten, for eyes, smile, hair, clothes and tidiness. It can hang in the living room of the lab.
- Photo booth: a picture is taken in the air of any trick that lands for 900 points or more (`Snaps.js`), and the best six are kept. A print is 3,000 points; four hang in the living room, and follow the player's account.

The sellers, Lily and he have their lines (`TALK`, `SOLD_WITH`, `BOUGHT` and `COOKIE` in `src/resort/people/lines.js`).

## How loud the music is (done)

The setting is `volume`, 0 to 2, and starts at 1, the middle. Up to 1 the music turns itself up; above it `SnowSound.blast` does, on a path of its own past the squeeze the other sounds share, with a limiter at the end so nothing crackles.

## Lily's iPod (done)

H held for a moment (a tap is the next song), or the pause menu. `src/hud/IPod.js` is what is seen, `src/sound/Jukebox.js` (`now`, `later`, `flip`, `drop`, `mix`) what it does, on the same songs, queue and favourites as the jukebox in the lab. The game waits while it is open. Stopped on it, it is quiet; with the headphones off the mountain has its own music back. A queue goes round; a queue of one is followed by all the others. `tests/ipod.test.js`.

## Speed and smashing through

- Flat out is about 200 km/h (`SNOW.top`, `DOWNHILL`, `tuckDragArea` in `config.js`; above `SNOW.top` the snow holds her back). The runout past the finish is deep snow and brakes hard above 22 m/s.
- `sim/Smash.js`: from 120 km/h (`BREAKS`) a tree, rock, split rock, dead tree or lift tower gives way and takes some of her speed; for 1.2 s after one she still gets through the next, down to 65 km/h. The speed bars are orange exactly while that holds. Snowballs, icicles, the groomer and branches on logs follow the same rule in `main.js`.
- `render/Smashed.js` shows what flies. A restart puts everything back (`mendAll`). Test: `npm run test:smash`.

## Bopping to the beat

Under the map `src/hud/Quests.js` shows the next step, or with O (saved as `todo`) every step and the side missions. While she walks `src/hud/Pocket.js` shows her points and `src/lab/Headphones.js` the song, at the top on the right.

`src/hud/Bop.js` makes the firs (`BOP`, a uniform of the shader in `render/Trees.js`) and the blocks on the screen bop to whatever is heard: the jukebox or iPod, or the mountain's own music (`Music.js` listens for its beat too, with `Beat.js`). The switch is on the iPod's screen, saved as the setting `bop`. With reduced motion nothing bops and the switch is hidden. Blocks are centred with `translate`, not `transform`, so that `scale` keeps them in place. `tests/bop.test.js`.

Records: the live page may hold 256 MiB in all, so the long ones (nanaiendo, c417, can-ye) are stored at 96 kbps; the rest are as they came.

## Muffled in the air

`src/sound/aloft.js`: from 3 m above the snow the music loses its top, the more the higher, down to 450 Hz at 15 m; bumps and hops stay under that. It is never turned down: `Timbre` listens to what a record sounds like and makes up for what the filter takes. The switch is on the iPod, the setting `muffle`. `tests/ghost.test.js`.

## Lily Time

Y, or the button beside the time under the map: `src/hud/LilyTime.js`, a ring to pull the sun round, clear/snow/fog, and time stopped, running or racing. The ride waits; `Weather.hold()` has the sky follow (`skyAt(t, what)` in `render/Weather.js`), `let()` gives it back. Kept as the setting `sky`. The Quiet Side and the film keep weather of their own (`allow`). A weather picked in the settings lets go of it. `npm run test:weather`.

## Village missions

`src/story/errands.js` has the words and the steps, `src/resort/Errands.js` runs them; those that are more than going to people have a file of their own (`errands-yes.js`, `errands-room.js`, `errands-bet.js`, `errands-auction.js`). Children are kept well away.

- Loser's Bet: against the racer from the finish line down through the village to a red gate. She keeps close (`Racer.update`: a little quicker behind, slower in front). `stroll.day` remembers until the page is closed who lost, and the loser says it whenever Lily and the racer talk.
- The Auction: seen with his own eyes (`HisEyes`, `staged`). Three things to try, and the bids go 10, 6, 3, 1. The receipt sticks out of the little drawer of her desk in the study from then on.

## The garage and the Backroad (done)

The words are in `src/story/backroad.js`, the building in `src/resort/garage.js`, the room in `src/resort/rooms/garage.js`. All of it is seen with his own eyes.

- In the garage: `Garage` in `src/resort/errands-garage.js` runs like the village missions, but from the story (chapter `garage`). What each `do` means is in `act()`. A hand that takes hold of an arm: `clasp()` and `people/reach.js`.
- The old woman is a villager with `hidden: true`: she stands far outside the village until the garage brings her.
- Down the road: `src/story/Ride.js` is how he rides (no page), `src/story/Road.js` what is seen of it. `runs.js` has the hill as `BACKROAD`.
- Broken off in the garage: it starts again. Broken off on the road: the old board is at the garage.
- The end is the lab scene `ninth`: Lily comes in by the door (`Lab.walkIn`).

## The end of Act 1 (done)

Three scenes, one straight after the other: `fight` at the bench, then `cuffs` and `listen` in the basement (`src/story/endact.js`). Left halfway, the list at the top goes on from the scene he was in.

- **What is done in them** is in `src/story/EndAct.js`: the grab for the part, her sleeve, the cuffs and the metal ones on his wrists, the taser, the cushion, the blinking part, the dust and the lights.
- **Two little games:** holding on to the part (`Mash`, `tug` until he nearly has it, then `lose`), and creeping up on her (`Sneak`, the same one as for her phone). Neither can be won, and doing nothing also gets there.
- **His bag:** a step with `fork` goes by what he did before. She says one thing if he showed her all he found, another if he hid something, and nothing if he found nothing.
- **In the basement:** a desk with her computer, his cushion as a thing of its own, and a wall on the side that is cut away, which is only there during these scenes.
- **Afterwards:** the next time she would stamp him, her boot comes up, stops, and goes down again (`Stamp.spare`). Once.

## Sussy

A setting, on to begin with (`sus`). Off: no boot in his face and no print of it (`story/Stamp.js`), and the lab's list of side missions is empty (`Story.jobs`: all of `missions.js` and `errands.js`). The main story does not need any of them.

## By the village fire, and two things for the closet

- The four logs round the village fire can be sat on (E, two places on each): `src/resort/Fireside.js`. She holds her hands out to it with her board stuck in the snow, until he moves, jumps, presses E or Q. Nobody else stands in front of a log.
- Christmas hat: `hat: 'santa'` in `styles.js`, sewn in `Wardrobe.js`. It starts red and can be dyed.
- Old Lily (`retro`): her first model, worn as a hidden outfit on the bones she has now (`src/wardrobe/old.js`). Found by pressing the photographs and both mirrors in the lab. O no longer swaps models.

## On a phone

`src/touch/`: `Swipes.js` says what two thumbs mean while she rides and `Tilt.js` how the phone is held; neither knows the page. `Touch.js` gives them the fingers and puts what comes out over the keys in `core/Input.js`; `fingers()` in main.js says which buttons there are. Test: `npm run test:touch`.
Tilt needs the `motion` capability on claude.ai and a browser: in the Claude app the events never come, and the left thumb steers.

"Optimize for phone" (Settings, on a phone only; on unless turned off): `Scene.setLite`, and `render/Lite.js` for what is left out: things too small to see from here, those of many alike that are out of the picture, half the grid lines far off, finer snow shading, bigger shadow maps. What is big, or stands there many times, is drawn as coarse as cannot be seen from where she is (`Some`, `Cut`: the same points, fewer triangles, made a few milliseconds a picture); of a sheet of snow (`mesh.userData.sheet`) only the slices ahead. What is hidden is not worked out at all (`whereabouts`): a hidden thing's `matrixWorld` is out of date until it is shown. People far off or behind you move less often, and the lab coat every other picture. `LITE.value` is there for shaders. It never touches anybody's `visible`, `count` or matrices. Test: `npm run test:lite`.

## What a ride looks like

- **Roofs** (`src/resort/roofs.js`, `RoofRide.js`): every house in the village has a roof to ride and walk on, and a trampoline that throws her onto it. `Yard`'s terrain has `on`, the roof she is on: with it set, the height of the snow is the roof's. She gets onto one only from above it. `test:visuals` has the sums.
- **In the air and on landing** (`src/render/Flair.js`): `Landing.js` the ring of snow and the flash at the edge of the picture, `PowderWave.js` the snow that curls up beside her in deep powder. The board leaves no light in the air: the player didn't like it. `SNOWED` in `src/wardrobe/painted.js` is how much snow sticks to her.
- **From in front** (`src/render/FrontShot.js`): four tricks or more in a row and enough air left, and the camera is ahead of her for a moment. It is back behind her before she lands, once a combo at most, and off in the settings, with reduced motion and while the mouse is looking round.
- **Moods** (`src/render/Moods.js`, colours in `looks.js`): for each run, what the firs are dyed, what drifts in the air, shafts of light, glowing ice. `NightRide.js`: torches, floodlights on the jumps and the glow of the village; the eight nearest light the snow and her through `FIRES` in `air.js`.
- **Christmas** (`src/resort/Christmas.js`): one mesh of bulbs along all roofs and round the big tree. It keeps time with the music by `beat`, also where the bopping is switched off; not with reduced motion.
- **The replay** (`src/run/Replay.js`): `Highlight` notes when the best landing was, `Replay` shows it from the ghost's tape. While it is on, `resort.active` is false and the rider's model is moved by the tape alone.
- **Flights** (`src/render/Flight.js`, `ResortUI.travel`): use `travel` in the place of `fade` where both ends are out of doors. It goes dark as before where one is not, and with reduced motion. The simulation waits meanwhile; any key hurries it.

## Something big in the trees, snowballs, games
- **Yeti.** `src/sim/Sighting.js` picks the ride, the tree and the moment (the first ride shows him, then about one in four, never more than five without); `src/render/Yeti.js` draws him, his wave and his footprints; Lily's lines are in `src/story/yeti.js`. He is harmless and never on her way.
- **Snowballs.** F in the village, or the Snowball button on a phone. `src/resort/SnowFight.js`: who it hits, what they say and whether they throw back.
- **Arcade.** The four cabinets in the basement (`src/arcade`). Lily holds the high scores.
- **House games.** One in each of six rooms (`src/parlour`): darts, mug slide, hot buns, cheese tower, find the pig, ring for service. Medals pay points.
- **Wacky parts.** The sixth drawer at the workbench. How each is earned stands in `src/lab/deeds.js`; what it does in `src/sim/Gear.js`.
- Tests: `test:yeti`, `test:snowfight`, `test:arcade`, `test:parlour`, `test:wacky`. The yeti test also checks that every face named in a line is one Lily has.

## The endless land

- `src/wild/sums.js`, `regions.js`, `sites.js`, `land.js`: the ground, as sums. The same sums stand in GLSL for the far land; change both or the ground tears.
- `Beyond.js` decides what happens to her out there and tells `main.js` (`outThere`). `Events.js` holds the avalanche, the thin ice, the herd and the wind; `EventsView.js` draws them.
- `built.js` says what is solid at a landmark, `SitesView.js` draws it, `Cave.js` carries her through the ice cave like the giant pipe (`sim/Tube.js`).
- `siteAt` gives the landmark of the square she is in, however far off; `siteNear(x, z, 0)` tells whether she is inside one.
- `finds.js`: what is hidden, in order. Kept in the save: `finds, searched, lands, sights, mark, fell`.
