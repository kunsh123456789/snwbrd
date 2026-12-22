# snwbrd

Physics-based downhill snowboarding: one grey slope, one pill rider on a board.
Three.js for rendering, [Rapier](https://rapier.rs) for rigid-body physics.

```bash
npm install
npm run dev        # play at http://localhost:5173
npm run test:sim   # headless physics checks
```

**Controls:** A/D or ←/→ steer · W tuck · S brake · Space ollie · R reset · F show forces · M mute music

## How the physics works

The board and the pill are **one dynamic rigid body with two colliders**. Nothing sets its
pose directly. Each fixed step (120 Hz), forces and torques are applied in this order:

1. **`SnowContact`** – a ray finds the snow. Rapier's friction is the same in all directions,
   so the board's sideways grip is added as a force. A turn happens because the board
   rotates and its edge redirects the momentum. Braking and air drag are handled here too.
2. **`RiderControl`** – the rider's "muscles". PD controllers ask for an angular acceleration
   to stay balanced, lean into turns and twist the board. That acceleration is turned into
   torque with the body's full inertia tensor (`rider.torqueFor`), so it still works when
   the mass layout changes.
3. **Attachments** – each mounted attachment's `update()`.

All tuning values are in `src/config.js`.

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

## Layout

```
src/
  config.js            tuning constants
  physics/             Rapier init + world wrapper (pre/post-step hooks)
  sim/                 Slope, Rider (body + force API), SnowContact, RiderControl
  attachments/         Attachment base class + examples
  render/              Three.js scene, views, chase camera, force overlay
  core/                fixed-timestep loop, keyboard input, background music
assets/audio/         background music (one 6:20 loop)
tests/sim.test.js      headless physics checks (no browser)
```
