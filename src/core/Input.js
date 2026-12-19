/**
 * Keyboard state. Writes into a rider's `input` object every frame; raw key
 * codes are also exposed (input.keys) so attachments can bind their own keys.
 */
export class Input {
  constructor(target = window) {
    this.down = new Set();
    this.pressed = new Set(); // keys that went down since the last poll
    target.addEventListener('keydown', (e) => {
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
      if (!e.repeat) this.pressed.add(e.code);
      this.down.add(e.code);
    });
    target.addEventListener('keyup', (e) => this.down.delete(e.code));
    target.addEventListener('blur', () => this.down.clear());
  }

  has(...codes) {
    return codes.some((c) => this.down.has(c));
  }

  /** True once per key press. */
  consume(code) {
    const hit = this.pressed.has(code);
    this.pressed.delete(code);
    return hit;
  }

  applyTo(riderInput) {
    const left = this.has('KeyA', 'ArrowLeft');
    const right = this.has('KeyD', 'ArrowRight');
    riderInput.steer = (right ? 1 : 0) - (left ? 1 : 0);
    riderInput.tuck = this.has('KeyW', 'ArrowUp');
    riderInput.brake = this.has('KeyS', 'ArrowDown');
    if (this.consume('Space')) riderInput.jump = true;
    riderInput.keys = this.down;
  }
}
