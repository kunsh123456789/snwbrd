const el = (tag, cls, parent, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; parent?.append(e); return e; };

/** The paper on top of the workshop: Lily's speech bubble, the test sheet and a few buttons. */
export class LabUI {
  constructor({ choices, choice, onChoose, onStrip, onRide, onSound, onBubble }) {
    const root = (this.root = el('div', null, document.body));
    root.id = 'lab';

    this.speech = el('button', 'lab-bubble', root);
    this.speech.type = 'button';
    el('b', null, this.speech, 'Lily');
    this.words = el('span', 'lab-words', this.speech);
    this.said = el('span', null, this.words);
    this.unsaid = el('span', 'lab-unsaid', this.words); // keeps the bubble its final size while she talks
    this.more = el('i', null, this.speech);
    this.speech.addEventListener('click', onBubble);

    const sheet = (this.sheet = el('section', 'lab-sheet', root));
    sheet.setAttribute('aria-label', 'Your board');
    el('h2', null, sheet, 'Your board');
    for (const [key, c] of Object.entries(choices)) {
      const row = el('div', 'lab-choice', sheet);
      row.setAttribute('role', 'group'); row.setAttribute('aria-label', c.name);
      el('span', null, row, c.name);
      const set = el('div', null, row);
      const buttons = c.options.map((o, i) => { const b = el('button', null, set, o.label); b.type = 'button'; b.addEventListener('click', () => { onChoose(key, i); mark(i); }); return b; });
      const mark = (n) => buttons.forEach((b, i) => b.setAttribute('aria-pressed', i === n));
      mark(choice[key]);
      (this.marks ??= {})[key] = mark;
    }
    const stats = el('dl', 'lab-stats', sheet);
    this.stats = {};
    for (const [key, name] of [['mass', 'Weight'], ['balance', 'Balance'], ['swing', 'Spin'], ['height', 'Top-heavy']]) {
      const d = el('div', null, stats); el('dt', null, d, name); this.stats[key] = el('dd', null, d);
    }
    // the board from above, with the balance point on it
    const map = el('div', 'lab-map', sheet);
    el('span', null, map, 'nose'); const deck = el('div', null, map); this.spot = el('i', null, deck); el('span', null, map, 'tail');

    const bar = el('div', 'lab-bar', root);
    const strip = el('button', null, bar, 'Clear board'); strip.type = 'button'; strip.addEventListener('click', onStrip);
    const sound = this.sound = el('button', null, bar, 'Sound on'); sound.type = 'button'; sound.addEventListener('click', () => { this.setSound(onSound()); });
    const ride = el('button', null, bar, 'Leave the lab'); ride.type = 'button'; ride.addEventListener('click', () => { ride.blur(); onRide(); });

    this.hint = el('p', 'lab-hint', root, 'Drag a part onto the board. Drag empty space to turn it.');
    this.label = el('div', 'lab-tag', root);
    this.labelName = el('b', null, this.label); this.labelText = el('span', null, this.label);
  }

  setSound(on) { this.sound.textContent = on ? 'Sound on' : 'Sound off'; }
  setNarrow(on, small) { this.narrow = on; this.root.classList.toggle('narrow', on); this.root.classList.toggle('small', small && !on); }

  bubble(text, shown = 0) {
    this.speech.classList.toggle('on', !!text);
    if (!text) return;
    this.said.textContent = text.slice(0, shown);
    this.unsaid.textContent = text.slice(shown);
    this.speech.classList.toggle('done', shown >= text.length);
  }
  setMore(on) { this.more.textContent = on ? 'next' : 'ok'; }

  moveBubble(head, { w }) {
    if (this.narrow) { this.speech.style.left = this.speech.style.top = ''; return; }
    const width = this.speech.offsetWidth, h = this.speech.offsetHeight;
    this.speech.style.left = `${Math.max(12, Math.min(w - width - 12, head.x - width - Math.max(46, w * 0.042)))}px`;
    this.speech.style.top = `${Math.max(12, head.y - h * 0.35)}px`;
  }

  setStats({ mass, toNose, toRight, swingRatio, height }) {
    const cm = (v) => Math.round(Math.abs(v) * 100);
    const s = this.stats;
    s.mass.textContent = `${mass.toFixed(1)} kg`;
    const along = Math.abs(toNose) > 0.035 ? `${cm(toNose)} cm ${toNose > 0 ? 'nose' : 'tail'}` : '', across = Math.abs(toRight) > 0.012 ? `${cm(toRight)} cm ${toRight > 0 ? 'right' : 'left'}` : '';
    s.balance.textContent = [along, across].filter(Boolean).join(', ') || 'Level';
    s.balance.classList.toggle('off', !!(along || across));
    s.swing.textContent = swingRatio < 0.85 ? 'Quick' : swingRatio < 1.6 ? 'Normal' : swingRatio < 3 ? 'Slow' : 'Very slow';
    s.height.textContent = height < 0.045 ? 'Not at all' : height < 0.08 ? 'A bit' : 'Very';
    s.height.classList.toggle('off', height >= 0.08);
    this.spot.style.left = `${50 - (toNose / 0.89) * 50}%`;
    this.spot.style.top = `${50 - (toRight / 0.13) * 50}%`;
  }

  tag(def) {
    if (def === this.tagged) return;
    this.tagged = def;
    this.label.classList.toggle('on', !!def);
    if (def) { this.labelName.textContent = `${def.name}, ${def.mass} kg`; this.labelText.textContent = def.about; }
  }
  moveTag(p, { w, h }) {
    const tw = this.label.offsetWidth, th = this.label.offsetHeight;
    this.label.style.left = `${Math.max(8, Math.min(w - tw - 8, p.x - tw / 2))}px`;
    this.label.style.top = `${p.y + 62 + th > h ? p.y - th - 62 : p.y + 56}px`;
  }
}
