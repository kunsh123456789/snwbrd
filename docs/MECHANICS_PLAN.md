# Mechanics plan

Direction: **arcade**. It should be forgiving, snappy and easy to carve, while staying physically grounded. Mechanics come first; visuals come after.

Every mechanic has a **feel spec** with target numbers, checked by `npm run test:sim`. The numbers below are starting targets that get tuned by playing.

## Phase 1: Carving and skidding (done)

Measured by `npm run test:sim`, after the jank fix:
- full-edge radius at 30 km/h: 8.4 m (widened from 6 m; 6 m was twitchy on a keyboard);
- clean carve keeps 96% of its speed;
- a full turn at 55 km/h skids and keeps 65%;
- full edge in 0.25 s, and a reversal starts in 0.1 s;
- the board tips onto its edge by at most 30°;
- 30 s of random key mashing: she never tips over or leaves the snow, and turns always go the pressed way.

Tuning lives in `CONTROL` and `SNOW` in `src/config.js`: `carveRadius`, `maxTurnAccel`, `edgeGripMu`, `skidMu`, `edgeRate`, `heelSide`, `pivotRate` and `maxEdgeDeg`.

- The steer input sets the **edge angle**; it no longer sets a turn rate directly. The board's sidecut turns that edge angle into a turn radius (`R ≈ sidecut · cos(edge)`). More tilt gives a tighter turn.
- **Carve vs skid:**
  - If you ask for more turn than the edge can hold, the tail breaks loose and slides.
  - A carve keeps your speed; a skid scrubs it.
  - Arcade: the edge holds generously, and a skid recovers by itself once you ease off.
- Heel-side and toe-side differ slightly.
- Analog input (gamepad stick) maps to edge angle. Keyboard ramps it in.

Feel spec:
| Check | Target |
| --- | --- |
| Full-carve turn radius at 30 km/h | ≈ 6 m |
| Speed kept through a full clean carve | ≥ 90% |
| Speed kept through a full skid | ≤ 70% |
| Time from key press to full edge | ≈ 0.25 s |

## Phase 2: Hockey stop

- Holding S swings the board across the fall line and digs in the uphill edge.
- Stopping force scales with how sideways the board is and how hard it is edged.
- The existing brake animation fits this: the back foot steps back and the nose lifts.
- Releasing S swings the board back downhill.

Feel spec:
| Check | Target |
| --- | --- |
| Stopping distance from 40 km/h | ≈ 8 m |
| Board swing to sideways | ≈ 0.3 s |

## Phase 3: Jumps

- **Charged ollie:** hold Space to load the tail, release to pop. Pop height scales with charge.
- **Air control:** steer spins the board, and there's a grab/tweak button. Arcade: spins are quick and easy to stop.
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
- **Snow visuals:**
  1. snow surface;
  2. spray from the edge, driven by grip force and skid speed;
  3. board tracks;
  4. falling snow.
- Score and trick system, once the goal of the game is decided.
