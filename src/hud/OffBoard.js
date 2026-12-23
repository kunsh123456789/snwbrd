import './offboard.css';

/** "Q get off board", while she rides: the key, or a click on it when the mouse is free. */
export class OffBoard {
  constructor() {
    const b = this.root = document.createElement('button'); b.id = 'off-board'; b.type = 'button'; b.tabIndex = -1; b.innerHTML = '<span>Tap</span><kbd>Q</kbd><span></span>'; document.body.append(b);
    this.what = b.lastChild; b.addEventListener('click', () => { b.blur(); this.hit = true; });
  }
  /** `on`: she can get off. `stopping`: she is about to. True when it has been pressed. */
  update(input, on, stopping) {
    const hit = input.consume('KeyQ') || this.hit; this.hit = false; if (on !== this.on) { this.on = on; this.root.classList.toggle('on', on); }
    const text = stopping ? 'getting off' : document.body.classList.contains('sledging') ? 'get off sledge' : 'get off board'; if (this.what.textContent !== text) this.what.textContent = text; return on && !!hit;
  }
}
