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
      if (!e.repeat) this.down.delete(e.code); // `down` keeps them in the order they were pressed
      this.down.add(e.code);
    });
    target.addEventListener('keyup', (e) => this.down.delete(e.code));
    target.addEventListener('blur', () => this.down.clear());
    // The mouse buttons too, once the game has the mouse.
    target.addEventListener('pointerdown', (e) => { if (document.pointerLockElement) { this.pressed.add(`Mouse${e.button}`); this.down.add(`Mouse${e.button}`); } });
    target.addEventListener('pointerup', (e) => this.down.delete(`Mouse${e.button}`));
  }

  has(...codes) {
    return codes.some((c) => this.down.has(c));
  }

  /** -1 left, 1 right. With both held the one pressed last counts: going from one to the other there is never a moment without either. */
  side() {
    let way = 0; const x = this.touch?.walk ? this.touch.stick.x : 0; if (Math.abs(x) > 0.35) way = Math.sign(x);
    for (const c of this.down) if (c === 'KeyA' || c === 'ArrowLeft') way = -1; else if (c === 'KeyD' || c === 'ArrowRight') way = 1;
    return way;
  }

  /** True once per key press. */
  consume(code) {
    const hit = this.pressed.has(code);
    this.pressed.delete(code);
    return hit;
  }

  applyTo(riderInput) {
    riderInput.steer = this.side();
    riderInput.tuck = this.has('KeyW', 'ArrowUp');
    riderInput.brake = this.has('KeyS', 'ArrowDown');
    if (this.consume('Space')) riderInput.jump = true;

    // Gamepad: left stick is an analog edge (partial tilt = wider carve); A ollie, B/LT brake, RT tuck.
    const pad = navigator.getGamepads?.().find((g) => g && g.connected);
    if (pad) {
      const x = pad.axes[0] ?? 0, dead = 0.15;
      if (Math.abs(x) > dead) riderInput.steer = Math.sign(x) * (Math.abs(x) - dead) / (1 - dead);
      const btn = (i) => pad.buttons[i]?.pressed;
      if (btn(1) || btn(6)) riderInput.brake = true;
      if (btn(7)) riderInput.tuck = true;
      if (btn(0) && !this.padJump) riderInput.jump = true;
      this.padJump = btn(0);
    }
    this.touch?.ride(riderInput);
    riderInput.keys = this.down;
  }

  /** The trick keys, for Tricks.update. `dir` is the way she is being pushed: '', W, S, A, D or two of them. */
  tricks() {
    const pad = navigator.getGamepads?.().find((g) => g && g.connected), btn = (i) => !!pad?.buttons[i]?.pressed, x = pad?.axes[0] ?? 0, y = pad?.axes[1] ?? 0;
    const hit = (name, i, ...codes) => { const was = (this.padWas ??= {})[name], now = btn(i); this.padWas[name] = now; return codes.map((c) => this.consume(c)).some(Boolean) || (now && !was); };
    const one = (a, b, more, less) => (more === less ? '' : more ? a : b);
    const keys = {
      dir: one('W', 'S', this.has('KeyW', 'ArrowUp') || y < -0.5, this.has('KeyS', 'ArrowDown') || y > 0.5) + one('A', 'D', this.side() < 0 || x < -0.5, this.side() > 0 || x > 0.5),
      grab: hit('grab', 2, 'KeyJ', 'Mouse0'), flip: hit('flip', 3, 'KeyK', 'Mouse2'), whirl: hit('whirl', 5, 'KeyI'), wild: hit('wild', 4, 'KeyL'),
      holding: this.has('KeyJ', 'Mouse0') || btn(2), whirling: this.has('KeyI') || btn(5), jump: this.has('Space') || btn(0),
    };
    return this.touch?.trick(keys) ?? keys;
  }
}
