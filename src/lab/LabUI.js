const el = (tag, cls, parent, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; parent?.append(e); return e; };

/** The paper on top of the workshop: Lily's speech bubble, the test sheet and a few buttons. */
export class LabUI {
  constructor({ choices, choice, onChoose, onStrip, onRide, onSound, onBubble, areas, onArea, onDress, onTune }) {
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

    // the parts of the lab, for getting to one without dragging
    const nav = el('nav', 'lab-areas', root); nav.setAttribute('aria-label', 'Parts of the lab');
    this.areas = areas.map((a, i) => { const b = el('button', null, nav, a.name); b.type = 'button'; b.addEventListener('click', () => { onArea(i); if (matchMedia('(hover: hover)').matches) b.blur(); }); return b; });

    const sheet = (this.sheet = el('section', 'lab-sheet', root));
    sheet.setAttribute('aria-label', 'Your board');
    el('h2', null, sheet, 'Your board');
    for (const [key, c] of Object.entries(choices)) {
      const row = el('div', 'lab-choice', sheet);
      row.setAttribute('role', 'group'); row.setAttribute('aria-label', c.name);
      el('span', null, row, c.name);
      const set = el('div', null, row);
      const buttons = c.options.map((o, i) => { const b = el('button', null, set, o.label); b.type = 'button'; b.addEventListener('click', () => { if (onChoose(key, i) !== false) mark(i); }); return b; });
      const mark = (n) => buttons.forEach((b, i) => b.setAttribute('aria-pressed', i === n));
      mark(choice[key]);
      (this.marks ??= {})[key] = mark; if (c.earned) { (this.earned ??= {})[key] = row; row.hidden = true; const n = el('i', 'lab-new', row.firstChild, 'New'); n.hidden = true; }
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
    const strip = this.strip = el('button', null, bar, 'Clear board'); strip.type = 'button'; strip.addEventListener('click', onStrip);
    const dress = this.dress = el('button', null, bar, 'Change clothes'); dress.type = 'button'; dress.style.display = 'none'; dress.addEventListener('click', onDress);
    const tune = this.tune = el('button', null, bar, 'Jukebox'); tune.type = 'button'; tune.style.display = 'none'; tune.addEventListener('click', onTune);
    const sound = this.sound = el('button', null, bar, 'Sound on'); sound.type = 'button'; sound.addEventListener('click', () => { this.setSound(onSound()); });
    const ride = el('button', null, bar, 'Leave the lab'); ride.type = 'button'; ride.addEventListener('click', () => { ride.blur(); onRide(); });

    this.hint = el('p', 'lab-hint', root);
    this.label = el('div', 'lab-tag', root);
    this.labelName = el('b', null, this.label); this.labelText = el('span', null, this.label);
  }

  /** Which part of the lab is in front of you. The test sheet belongs to the bench. */
  setArea(n, bench, extra = null, hint = null) {
    this.dress.style.display = extra === 'dress' ? '' : 'none'; this.tune.style.display = extra === 'tune' ? '' : 'none';
    this.areas.forEach((b, i) => b.setAttribute('aria-current', i === n));
    this.root.classList.toggle('away', !bench); this.sheet.inert = this.strip.inert = !bench;
    this.hint.textContent = hint ?? (bench ? 'Drag parts onto the board. Drag the room to look around.' : 'Drag to look around. Press things.');
  }

  /** Choices she has to be given first. `tools`: { wax, edges, flex }, which of them there are; `fresh`: the one there is since just now. */
  earn(tools, fresh = null) { for (const [key, r] of Object.entries(this.earned)) { r.hidden = !tools[key]; r.classList.toggle('new', key === fresh); r.querySelector('.lab-new').hidden = key !== fresh; } }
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

  /** `side`: she is out of sight to the left (-1) or right (1) and says it from there, or (2) is being dressed, and the corner is free. */
  moveBubble(head, { w, h: H }, side = 0) {
    this.speech.classList.toggle('from-left', side < 0); this.speech.classList.toggle('corner', side === 2);
    if (this.narrow) { this.speech.style.left = this.speech.style.top = ''; return; }
    const width = this.speech.offsetWidth, h = this.speech.offsetHeight, gap = Math.max(46, w * 0.042);
    if (!side && head.x - width - gap < 12) { // no room on that side of her
      this.speech.classList.add('from-left'); this.speech.style.left = `${Math.min(w - width - 12, head.x + gap)}px`; this.speech.style.top = `${Math.max(12, head.y - h * 0.35)}px`; return;
    }
    this.speech.style.left = `${side === 2 ? w - width - 16 : side < 0 ? 24 : side > 0 ? w - width - 24 : Math.max(12, Math.min(w - width - 12, head.x - width - gap))}px`;
    this.speech.style.top = `${side === 2 ? 16 : side ? H * 0.3 : Math.max(12, head.y - h * 0.35)}px`;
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
    if (def) { this.labelName.textContent = def.mass ? `${def.name}, ${def.mass} kg` : def.name; this.labelText.textContent = def.about ?? ''; }
  }
  moveTag(p, { w, h }) {
    const tw = this.label.offsetWidth, th = this.label.offsetHeight;
    this.label.style.left = `${Math.max(8, Math.min(w - tw - 8, p.x - tw / 2))}px`;
    this.label.style.top = `${p.y + 62 + th > h ? p.y - th - 62 : p.y + 56}px`;
  }
}
