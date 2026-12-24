const el = (tag, cls, parent, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; parent?.append(e); return e; };

/** The paper on top of the workshop: Lily's speech bubble, the test sheet and a few buttons. */
export class LabUI {
  constructor({ choices, choice, onChoose, onStrip, onRide, onSound, onBubble, areas, onArea, onDress, onTune, onHelp, onJob, onStopWax, folded = false, onFold = () => {}, onQuest = () => {}, drawers = [], onDrawer = () => {} }) {
    const root = (this.root = el('div', null, document.body));
    root.id = 'lab'; el('div', 'lab-warm', root); // the light of the fire, over the room and under the paper

    this.speech = el('button', 'lab-bubble', root);
    this.speech.type = 'button';
    this.who = el('b', null, this.speech, 'Lily');
    this.words = el('span', 'lab-words', this.speech);
    this.said = el('span', null, this.words);
    this.unsaid = el('span', 'lab-unsaid', this.words); // keeps the bubble its final size while she talks
    this.more = el('i', null, this.speech);
    this.speech.addEventListener('click', onBubble);

    // the parts of the lab, for getting to one without dragging
    const nav = el('nav', 'lab-areas', root); nav.setAttribute('aria-label', 'Parts of the lab');
    this.areas = areas.map((a, i) => { const b = el('button', null, nav, a.name); b.type = 'button'; b.addEventListener('click', () => { onArea(i); if (matchMedia('(hover: hover)').matches) b.blur(); }); return b; });

    // what to do next in the story: pressed, it is done
    const todo = this.todo = el('button', 'lab-quest', root); todo.type = 'button'; todo.hidden = true; this.chapter = el('b', null, todo); this.step = el('span', null, todo); this.how = el('i', null, todo); todo.addEventListener('click', () => { todo.blur(); onQuest(); });

    const sheet = (this.sheet = el('section', 'lab-sheet', root));
    sheet.setAttribute('aria-label', 'Your board');
    const title = el('h2', null, sheet, 'Your board'), fold = this.foldKey = el('button', 'lab-fold', sheet); fold.type = 'button'; fold.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 15 7-7 7 7"/></svg>'; // out of the way, but for its name
    for (const b of [title, fold]) b.addEventListener('click', () => { fold.blur(); this.fold(!this.folded); onFold(this.folded); }); this.fold(folded);
    for (const [key, c] of Object.entries(choices)) {
      const row = el('div', 'lab-choice', sheet);
      row.setAttribute('role', 'group'); row.setAttribute('aria-label', c.name);
      el('span', null, row, c.name);
      const set = el('div', null, row);
      const buttons = c.options.map((o, i) => { const b = el('button', null, set, o.label); b.type = 'button'; b.addEventListener('click', () => { if (onChoose(key, i) !== false) mark(i); }); return b; });
      const mark = (n) => buttons.forEach((b, i) => { b.setAttribute('aria-pressed', i === n); b.textContent = i !== n && c.options[i].todo || c.options[i].label; });
      mark(choice[key]);
      (this.marks ??= {})[key] = mark; (this.rows ??= {})[key] = row; if (c.earned) { (this.earned ??= {})[key] = row; row.hidden = true; const n = el('i', 'lab-new', row.firstChild, 'New'); n.hidden = true; }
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
    const list = this.jobsKey = el('button', null, bar, 'Side missions'); list.type = 'button'; list.style.display = 'none'; list.addEventListener('click', () => { list.blur(); this.openJobs(this.jobs.hidden); });
    const jobs = this.jobs = el('section', 'lab-jobs', root); jobs.hidden = true; jobs.setAttribute('role', 'dialog'); jobs.setAttribute('aria-label', 'Side missions'); el('h2', null, jobs, 'Side missions'); this.jobList = el('ul', null, jobs); const shut = el('button', 'close', jobs, 'Close'); shut.type = 'button'; shut.addEventListener('click', () => this.openJobs(false)); this.onJob = onJob;
    window.addEventListener('keydown', (e) => { if (!jobs.hidden && e.code === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); this.openJobs(false); } }, true);
    const sound = this.sound = el('button', null, bar, 'Sound on'); sound.type = 'button'; sound.addEventListener('click', () => { this.setSound(onSound()); });
    const ride = el('button', null, bar, 'Leave the lab'); ride.type = 'button'; ride.addEventListener('click', () => { ride.blur(); onRide(); });

    // waxing the board: what to do, and which stretches are still dry
    const wax = this.waxBox = el('section', 'lab-wax', root); wax.setAttribute('aria-label', 'Wax the board'); wax.hidden = true;
    this.waxHead = el('h2', null, wax, 'Wax the board'); this.waxText = el('p', null, wax);
    const ends = el('div', 'lab-wax-ends', wax); el('span', null, ends, 'nose'); this.waxCount = el('b', null, ends); el('span', null, ends, 'tail');
    this.waxCells = el('div', 'lab-wax-cells', wax); this.waxCells.setAttribute('aria-hidden', 'true'); for (let i = 0; i < 12; i++) el('i', null, el('span', null, this.waxCells));
    const row = el('div', 'lab-wax-row', wax), button = (text, f) => { const b = el('button', null, row, text); b.type = 'button'; b.addEventListener('click', () => { b.blur(); f(); }); return b; };
    this.waxHelp = button('Lily, show me', onHelp); button('Stop', onStopWax);
    this.ask = el('button', 'lab-ask', root, 'Show me how to wax'); this.ask.type = 'button'; this.ask.hidden = true; this.ask.addEventListener('click', () => { this.ask.blur(); onHelp(); });

    // which parts lie on the bench
    const chest = this.chest = el('nav', 'lab-drawers', root); chest.setAttribute('aria-label', 'Parts for the board'); el('span', null, chest, 'Parts');
    this.drawers = drawers.map((d, i) => { const b = el('button', null, chest, d.name); b.type = 'button'; b.dataset.id = d.id; b.addEventListener('click', () => { b.blur(); if ((this.narrow || window.innerHeight < 660) && !this.folded) this.fold(true); onDrawer(i); }); return b; });

    this.hint = el('p', 'lab-hint', root);
    this.label = el('div', 'lab-tag', root);
    this.labelName = el('b', null, this.label); this.labelText = el('span', null, this.label);
  }

  /** The sheet about the board down to its title, or all of it. */
  fold(yes) { this.folded = yes; this.sheet.classList.toggle('folded', yes); this.foldKey.setAttribute('aria-expanded', !yes); this.foldKey.setAttribute('aria-label', this.foldKey.title = yes ? 'Show your board' : 'Hide your board'); }

  setDrawer(n) { this.drawers.forEach((b, i) => b.setAttribute('aria-current', i === n)); }
  /** Drawers with something in them he has just earned: { id: true }. */
  freshen(which) { for (const b of this.drawers) b.classList.toggle('fresh', !!which[b.dataset.id]); }

  /** `list`: from story/quests.js, or null. */
  quest(list) {
    const q = list?.next, key = q ? `${list.name}|${q.text}` : ''; if (key === this.asked) return; const first = this.asked === undefined; this.asked = key; this.todo.hidden = !q; if (!q) return;
    this.chapter.textContent = list.name; this.step.textContent = q.text; this.how.textContent = q.how ?? 'Head out'; this.todo.classList.remove('fresh'); if (!first) { void this.todo.offsetWidth; this.todo.classList.add('fresh'); }
  }
  /** A choice made for him, as if he had pressed it. */
  choose(key, i) { this.rows[key].querySelectorAll('button')[i].click(); }
  /** This is the choice it is about. */
  point(key) { this.fold(false); const r = this.rows[key]; r.classList.remove('here'); void r.offsetWidth; r.classList.add('here'); r.querySelector('button').focus({ preventScroll: true }); }
  /** The side missions she has for him, from Story. None: no list. */
  setJobs(all) {
    const open = all.some((j) => j.open); this.jobsKey.style.display = open ? '' : 'none'; const left = all.filter((j) => j.open && !j.done).length; this.jobsKey.textContent = left ? `Side missions (${left})` : 'Side missions'; this.jobList.replaceChildren();
    for (const j of all) { const b = el('button', null, el('li', null, this.jobList)); b.type = 'button'; b.disabled = !j.open; el('span', null, b, j.name); el('small', null, b, !j.open ? `After ${j.after ?? 'the story goes on'}` : (j.out ? 'In the village. ' : '') + (j.done ? 'Done. Play again' : 'New')); b.addEventListener('click', () => { this.openJobs(false); this.onJob(j.id); }); }
    if (!open) this.jobs.hidden = true;
  }
  openJobs(yes) { this.jobs.hidden = !yes; if (yes) this.jobList.querySelector('button:not(:disabled)')?.focus(); }

  /** Which part of the lab is in front of you. The test sheet belongs to the bench. */
  setArea(n, bench, extra = null, hint = null) {
    this.dress.style.display = extra === 'dress' ? '' : 'none'; this.tune.style.display = extra === 'tune' ? '' : 'none';
    this.areas.forEach((b, i) => b.setAttribute('aria-current', i === n));
    this.root.classList.toggle('away', !bench); this.sheet.inert = this.strip.inert = this.chest.inert = !bench;
    this.hint.textContent = hint ?? (bench ? 'Drag parts onto the board. Drag the room to look around.' : 'Drag to look around. Press things.');
  }

  /** Choices she has to be given first. `tools`: { wax, edges, flex }, which of them there are; `fresh`: the one there is since just now. */
  earn(tools, fresh = null) { for (const [key, r] of Object.entries(this.earned)) { r.hidden = !tools[key]; r.classList.toggle('new', key === fresh); r.querySelector('.lab-new').hidden = key !== fresh; } }
  /** `w`: { cells, n, text, head, showing }, or null when nobody is waxing. */
  waxing(w) {
    this.waxBox.hidden = !w; this.root.classList.toggle('waxing', !!w); if (!w) return;
    if (this.waxText.textContent !== w.text) this.waxText.textContent = w.text; this.waxHead.textContent = w.head; this.waxCount.textContent = `${Math.floor(w.n * 100)}%`; this.waxHelp.hidden = w.showing;
    [...this.waxCells.children].forEach((c, i) => { c.firstChild.style.transform = `scaleY(${w.cells[i].toFixed(3)})`; c.classList.toggle('full', w.cells[i] >= 1); });
  }
  setSound(on) { this.sound.textContent = on ? 'Sound on' : 'Sound off'; }
  setNarrow(on, small, low = false) { this.narrow = on; this.root.classList.toggle('narrow', on); this.root.classList.toggle('small', small && !on); this.root.classList.toggle('low', low && !on); }

  bubble(text, shown = 0) {
    this.speech.classList.toggle('on', !!text);
    if (!text) return;
    this.said.textContent = text.slice(0, shown);
    this.unsaid.textContent = text.slice(shown);
    this.speech.classList.toggle('done', shown >= text.length);
  }
  setWho(name = 'Lily') { this.who.textContent = name; }
  setMore(on) { this.more.textContent = on ? 'next' : 'ok'; }

  /** `side`: she is out of sight to the left (-1) or right (1) and says it from there, or (2) is being dressed, and the corner is free. */
  moveBubble(head, size, side = 0) { this.putBubble(head, size, side); if (this.ask.hidden) return; const b = this.speech, up = b.classList.contains('on'), x = up ? b.offsetLeft : head.x - 120, y = up ? b.offsetTop + b.offsetHeight + 14 : head.y; this.ask.style.left = `${Math.max(12, Math.min(size.w - this.ask.offsetWidth - 34, x))}px`; this.ask.style.top = `${Math.max(12, y)}px`; }
  putBubble(head, { w, h: H }, side) {
    if (!this.speech.classList.contains('on')) return; // measuring it costs as much as drawing the room
    this.speech.classList.toggle('from-left', side < 0); this.speech.classList.toggle('corner', side === 2);
    if (this.narrow) { this.speech.style.left = this.speech.style.top = ''; return; }
    const width = this.speech.offsetWidth, h = this.speech.offsetHeight, gap = Math.max(46, w * 0.042);
    const free = this.waxBox.hidden ? 12 : this.waxBox.offsetLeft + this.waxBox.offsetWidth + 40;
    if (!side && head.x - width - gap < free) { // no room on that side of her
      this.speech.classList.add('from-left'); this.speech.style.left = `${Math.min(w - width - 12, head.x + gap)}px`; this.speech.style.top = `${Math.max(12, Math.min(H - h - 16, head.y - h * 0.35))}px`; return;
    }
    this.speech.style.left = `${side === 2 ? w - width - 16 : side < 0 ? 24 : side > 0 ? w - width - 24 : Math.max(12, Math.min(w - width - 12, head.x - width - gap))}px`;
    this.speech.style.top = `${side === 2 ? 16 : side ? H * 0.3 : Math.max(12, Math.min(H - h - 16, head.y - h * 0.35))}px`;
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
    const key = def?.key ?? def; if (key === this.tagged) return;
    this.tagged = key;
    this.label.classList.toggle('on', !!def); this.label.classList.toggle('locked', !!def?.locked);
    if (def) { this.labelName.textContent = def.mass ? `${def.name}, ${def.mass} kg` : def.name; this.labelText.textContent = def.about ?? ''; }
  }
  moveTag(p, { w, h }) {
    const tw = this.label.offsetWidth, th = this.label.offsetHeight;
    this.label.style.left = `${Math.max(8, Math.min(w - tw - 8, p.x - tw / 2))}px`;
    this.label.style.top = `${p.y + 62 + th > h ? p.y - th - 62 : p.y + 56}px`;
  }
}
