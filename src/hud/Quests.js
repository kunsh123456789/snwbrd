import './quests.css';

const el = (tag, cls, parent, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; parent?.append(e); return e; };
const FEW = 6; // side missions written out; the rest are only counted

/** The side missions to write out, those in the village first, and how many more there are. */
export function some(jobs, few = FEW) { const all = [...jobs.filter((j) => j.out), ...jobs.filter((j) => !j.out)], n = all.length === few + 1 ? few + 1 : few; return { list: all.slice(0, n), more: Math.max(0, all.length - n) }; }

/** What to do next, under the map: only the next step, or opened (O, or a click) every step so far and the side missions there are. */
export class Quests {
  constructor(under, { onFold = () => {} } = {}) {
    this.root = el('section', null, under); this.root.id = 'quests'; this.root.setAttribute('aria-label', 'To do'); this.key = ''; this.left = 0; this.glow = 0;
    const h = this.head = el('button', 'head', el('h2', null, this.root)); h.type = 'button'; this.name = el('span', 'name', h); el('kbd', null, h, 'O'); el('span', 'turn', h);
    this.body = el('div', 'steps', this.root); this.body.setAttribute('aria-live', 'polite');
    h.addEventListener('click', () => { h.blur(); this.fold(!this.open); onFold(this.open); }); this.fold(false);
  }
  fold(open) { this.open = !!open; this.root.classList.toggle('open', this.open); this.head.setAttribute('aria-expanded', this.open); this.head.title = this.open ? 'Show only what is next' : 'Show everything there is to do'; }

  /** `list`: from story/quests.js; `list.jobs`: the side missions that can be played, [{ name, out }], `out` for those in the village. */
  update(dt, list) {
    const jobs = list.jobs || [], key = JSON.stringify([list.id, list.steps.map((s) => [s.text, s.done]), jobs.map((j) => j.name), !!list.bar, list.note]), same = key === this.key;
    if (this.glow > 0 && (this.glow -= dt) <= 0) for (const li of this.body.querySelectorAll('.just')) li.classList.remove('just');
    if (same) { if (list.bar) this.bar.style.transform = `scaleX(${list.bar.u})`; if (!list.over || this.past || (this.left -= dt) >= 0) return; }
    const first = !this.key, was = this.shown?.id === list.id ? this.shown.steps : []; this.key = key; this.shown = list; if (!same) this.left = 7;
    // The story is told: the ticks stand a moment, then only the side missions are left, if there are any.
    this.past = !!list.over && (first || same || this.past); this.root.classList.toggle('over', this.past && !jobs.length); if (this.past && !jobs.length) return;
    this.name.textContent = this.past ? 'Side missions' : list.name; this.body.replaceChildren(); const ul = el('ul', null, this.body); ul.hidden = this.past;
    this.bar = null; if (list.bar) { const b = el('div', 'bar', this.body); el('span', null, b, list.bar.text); this.bar = el('i', null, el('div', null, b)); this.bar.style.transform = `scaleX(${list.bar.u})`; }
    if (list.note) el('p', 'note', this.body, list.note);
    const next = list.steps.findIndex((s) => !s.done), now = next < 0 ? list.steps.length - 1 : next;
    list.steps.forEach((s, i) => { const li = el('li', s.done ? 'done' : '', ul); if (i === now) li.classList.add('now'); el('i', null, li); el('span', null, li, s.text); if (s.done) el('small', null, li, ', done'); if (!first) { if (!was[i]) li.classList.add('new'); else if (s.done && !was[i].done) { li.classList.add('just'); this.glow = 4; } } });
    if (!jobs.length) return;
    if (this.past) el('p', 'count', this.body, `${jobs.length} to play`);
    const side = el('div', 'side', this.body), { list: few, more } = some(jobs); el('h3', null, side, this.past ? 'Start them in the lab' : 'Side missions: start in the lab'); const names = el('ol', null, side);
    for (const j of few) { const li = el('li', null, names); el('span', null, li, j.name); if (j.out) el('em', null, li, 'village'); }
    if (more) el('li', 'more', names, `and ${more} more`);
  }
}
