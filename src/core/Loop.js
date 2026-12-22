import { PHYSICS } from '../config.js';

/**
 * Fixed-timestep loop: physics always advances in PHYSICS.timestep steps,
 * rendering happens once per animation frame with an interpolation factor.
 */
export class Loop {
  constructor({ step, render }) {
    this.step = step;
    this.render = render;
    this.acc = 0;
    this.last = 0;
    this.running = false;
    this.rate = 1;            // how fast the game's time goes: less than 1 is slow motion
    this.frame = this.frame.bind(this);
  }

  start() {
    this.running = true;
    this.last = performance.now();
    requestAnimationFrame(this.frame);
  }

  frame(now) {
    if (!this.running) return;
    const dt = PHYSICS.timestep;
    const frameTime = Math.max(0, Math.min((now - this.last) / 1000, dt * PHYSICS.maxSubSteps)); // the first frame can be stamped earlier than start()
    this.last = now;
    this.acc += frameTime * this.rate;
    while (this.acc >= dt) {
      this.step(dt);
      this.acc -= dt;
    }
    this.render(this.acc / dt, frameTime);
    requestAnimationFrame(this.frame);
  }
}
