import './choice.css';

/** What he can say or do: black blocks, A and B and now and then C, or one if there is only one thing to say. The same everywhere in the game. */
export class ChoiceBox {
  constructor(onPick) {
    const root = this.root = document.createElement('div'); root.id = 'choice'; root.setAttribute('role', 'group'); root.setAttribute('aria-label', 'What do you do?'); root.inert = true;
    this.buttons = ['A', 'B', 'C'].map((letter, i) => {
      const b = document.createElement('button'), k = document.createElement('kbd'), t = document.createElement('span'); b.type = 'button'; k.textContent = letter; b.append(k, t); root.append(b);
      b.addEventListener('click', () => { if (this.on) { b.blur(); onPick(i); } }); return { b, t };
    });
    document.body.append(root); this.on = false;
    window.addEventListener('keydown', (e) => {
      const i = { KeyA: 0, KeyB: 1, Digit1: 0, KeyC: 2, Digit2: 1, Digit3: 2, Numpad1: 0, Numpad2: 1, Numpad3: 2 }[e.code];
      const only = this.one && ['Space', 'Enter', 'KeyA', 'Digit1', 'Numpad1'].includes(e.code); if (this.one && i !== undefined && !only) return; if (!this.on || (i === undefined && !only) || (i ?? 0) >= this.many || e.repeat || e.ctrlKey || e.metaKey || e.altKey || document.body.classList.contains('paused')) return;
      e.stopImmediatePropagation(); if (only) e.preventDefault(); onPick(i ?? 0);
    }, true);
  }
  /** `options`: one to three of { text, act }, or null to take them away. */
  show(options) {
    this.on = !!options; this.root.inert = !options; this.root.classList.toggle('on', this.on); if (!options) return; // the words stay while it goes
    this.many = options.length; this.root.classList.toggle('three', this.many > 2); this.one = options.length === 1; this.root.classList.toggle('one', this.one); this.buttons.forEach(({ b, t }, i) => { b.hidden = !options[i]; if (!options[i]) return; t.textContent = options[i].text.replace(/\*/g, ''); b.classList.toggle('act', !!options[i].act); });
  }
}
