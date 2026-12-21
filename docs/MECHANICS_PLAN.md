# Mechanics plan

Direction: **arcade**. It should be forgiving, snappy and easy to carve, while staying physically grounded. Mechanics come first; visuals come after.

Every mechanic has a **feel spec** with target numbers, checked by `npm run test:sim`. The numbers below are starting targets that get tuned by playing.

## Phases 1 and 2: Leaning, carving, skidding and stopping (done)

The first, yaw-rate based version was scrapped because the board and the travel direction were locked together, so she turned like a car on rails. Now:

- **Steer leans her.** The lean is a spring, so it has weight and passes through flat between edges.
- **The lean points the board into the turn, ahead of where she is travelling.** That slip angle is what bends her path. Every turn starts with a small kick of the tail.
- **Carve vs skid:** a small slip angle is nearly free; a big one scrubs speed. Holding a full lean at high speed washes the tail out. Tucking (W) locks the board into a wider, clean carve.
- **Brake (S)** swings the board sideways: a hockey stop alone, a powerslide with steer. Letting go swings it back downhill.
- A held turn settles into a traverse instead of climbing back up the hill.
- Shoulders and head stay facing the travel direction while the board slides out underneath her.

Measured by `npm run test:sim`:
| Check | Now |
| --- | --- |
| Turn radius at 30 km/h, full lean | 9.1 m |
| Speed kept through a 90° turn at 30 km/h | 92% |
| Speed kept through a 60° powerslide at 55 km/h | 67% |
| Board starts moving after a key press | 0.07 s |
| Full lean | 0.36 s |
| Hockey stop from 40 km/h (flat) | 8.0 m, sideways in 0.25 s |

Tuning lives in `SNOW` and `CONTROL` in `src/config.js`. To make it driftier, lower `bite` or raise `washDeg`; for snappier edge changes, raise `leanSpeed`.

## Phase 3: Jumps

- **Charged ollie:** hold Space to load the tail, release to pop. Pop height scales with charge.
- **Air control:** steer spins the board, and there's a grab/tweak button. Arcade: spins are quick and easy to stop.
- **Done early: spins and switch.** Steer spins in the air. Letting go lines her up with the nearest end, so a 180 lands switch (facing left) and she keeps riding that way until the next 180.
- **Landing check:** compare the board's direction to the travel direction on touchdown.
  - Within 30°: clean landing, small speed boost.
  - 30–60°: washout, speed loss and a wobble.
  - More than 60°, or landing on her back or side: crash.
- **Crash and recovery:** she ragdolls briefly, then gets back up in about 1.5 s at a safe spot.

Feel spec:
| Check | Target |
| --- | --- |
| Tap ollie height | ≈ 0.4 m |
| Full-charge ollie height | ≈ 1.0 m |
| Time for a 360° spin | ≈ 0.8 s |

## Phase 4: Terrain

- Rollers, a kicker and a box/rail, placed down the slope to test Phases 1–3.
- The current red test boxes are replaced by these.

## Then

- **Snow types:** powder (slower, softer turns), ice (fast, low grip) and packed (the current snow). Each plugs into the Phase 1 grip model as a grip and drag multiplier.
- **Snow visuals** (done): the snow has real depth (`SnowField.js`). The board presses trenches into it, pushes up piles and leaves churned snow, and the low sun shades it all. Spray, lumps that land and stay, and snowfall are in `SnowFX.js`. Looks only: the physics slope is still flat.
- Score and trick system, once the goal of the game is decided.
