import './choice.css';

/** What he can say or do: two black blocks, A and B, or one if there is only one thing to say. The same everywhere in the game. */
export class ChoiceBox {
  constructor(onPick) {
    const root = this.root = document.createElement('div'); root.id = 'choice'; root.setAttribute('role', 'group'); root.setAttribute('aria-label', 'What do you do?'); root.inert = true;
    this.buttons = ['A', 'B'].map((letter, i) => {
      const b = document.createElement('button'), k = document.createElement('kbd'), t = document.createElement('span'); b.type = 'button'; k.textContent = letter; b.append(k, t); root.append(b);
      b.addEventListener('click', () => { if (this.on) { b.blur(); onPick(i); } }); return { b, t };
    });
    document.body.append(root); this.on = false;
    window.addEventListener('keydown', (e) => {
      const i = { KeyA: 0, KeyB: 1, Digit1: 0, Digit2: 1, Numpad1: 0, Numpad2: 1 }[e.code];
      const only = this.one && ['Space', 'Enter', 'KeyA', 'Digit1', 'Numpad1'].includes(e.code); if (this.one && i !== undefined && !only) return; if (!this.on || (i === undefined && !only) || e.repeat || e.ctrlKey || e.metaKey || e.altKey || document.body.classList.contains('paused')) return;
      e.stopImmediatePropagation(); if (only) e.preventDefault(); onPick(i ?? 0);
    }, true);
  }
  /** `options`: one or two of { text, act }, or null to take them away. */
  show(options) {
    this.on = !!options; this.root.inert = !options; this.root.classList.toggle('on', this.on); if (!options) return; // the words stay while it goes
    this.one = options.length === 1; this.root.classList.toggle('one', this.one); this.buttons.forEach(({ b, t }, i) => { b.hidden = !options[i]; if (!options[i]) return; t.textContent = options[i].text; b.classList.toggle('act', !!options[i].act); });
  }
}
