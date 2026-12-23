import './quests.css';

const el = (tag, cls, parent, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; parent?.append(e); return e; };

/** What to do next in the story, under the map. Each step is ticked off as it is done, and then the next one comes in. */
export class Quests {
  constructor(under) { this.root = el('section', null, under); this.root.id = 'quests'; this.root.setAttribute('aria-label', 'To do'); this.root.setAttribute('aria-live', 'polite'); this.key = ''; this.left = 0; }

  /** `list`: from story/quests.js. */
  update(dt, list) {
    const key = JSON.stringify([list.id, list.steps.map((s) => [s.text, s.done]), list.jobs, !!list.bar, list.note]); if (list.bar && key === this.key) this.bar.style.transform = `scaleX(${list.bar.u})`;
    if (this.root.classList.contains('over')) { if (key === this.key) return; } else if (list.over && key === this.key && (this.left -= dt) < 0) this.root.classList.add('over');
    if (key === this.key) return;
    const first = !this.key, was = this.shown?.id === list.id ? this.shown.steps : []; this.key = key; this.shown = list; this.left = 7;
    this.root.classList.toggle('over', list.over && first); this.root.replaceChildren(); el('h2', null, this.root, list.name); const ul = el('ul', null, this.root);
    this.bar = null; if (list.bar) { const b = el('div', 'bar', this.root); el('span', null, b, list.bar.text); this.bar = el('i', null, el('div', null, b)); this.bar.style.transform = `scaleX(${list.bar.u})`; }
    if (list.note) el('p', null, this.root, list.note);
    if (list.jobs) el('p', null, this.root, `Side missions in the lab: ${list.jobs}`);
    list.steps.forEach((s, i) => { const li = el('li', s.done ? 'done' : '', ul); el('i', null, li); el('span', null, li, s.text); if (s.done) el('small', null, li, ', done'); if (!first) { if (!was[i]) li.classList.add('new'); else if (s.done && !was[i].done) li.classList.add('just'); } });
  }
}
