import './moves.css';
const el = (tag, cls, parent, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; parent?.append(e); return e; };
const put = (e, text) => { if (e.textContent !== text) e.textContent = text; };

/** The one place on the screen for whatever is going on: a lesson, a dare, or a rival. A title, a line, how far it is, and the time that is left. */
export class Card {
  constructor(root = document.getElementById('tricks')) {
    const c = this.root = el('div', 'card', root); c.setAttribute('role', 'status'); this.kind = el('small', null, c); this.name = el('b', null, c); this.line = el('p', null, c); this.sum = el('span', 'pips', c); this.bar = el('i', 'bar', c); this.hold = 0; this.shown = '';
  }
  /** `v`: { kind, name, line, n, of, left (0..1), say }, or null. */
  update(dt, v) {
    if (this.hold > 0) { this.hold -= dt; v = this.last; } this.root.classList.toggle('on', !!v); if (!v) return; put(this.kind, v.kind); put(this.name, v.name); put(this.line, v.line ?? ''); this.line.hidden = !v.line;
    const key = `${v.n ?? ''}/${v.of ?? ''}/${v.how ?? ''}`; if (key !== this.shown) { this.shown = key; this.root.dataset.how = v.how ?? ''; this.sum.replaceChildren(); if (v.of > 1) for (let i = 0; i < v.of; i++) el('i', i < v.n ? 'full' : '', this.sum); } this.sum.hidden = !(v.of > 1); this.bar.hidden = v.left === undefined; if (v.left !== undefined) this.bar.style.setProperty('--left', Math.max(0, v.left).toFixed(3));
  }
  /** How it ended, for a moment. */
  end(v, secs = 2.2) { this.hold = 0; this.last = v; this.hold = secs; }
  clear() { this.hold = 0; this.last = null; this.root.classList.remove('on'); }
}

/** Under her points: how full the flow is. */
export class FlowBar {
  constructor(tally) { this.bar = el('div', 'flow', tally); this.bar.setAttribute('role', 'img'); this.text = el('em', null, this.bar); this.is = ''; }
  update(flow, key) {
    const how = !flow.open ? 'none' : flow.mode ? 'mode' : flow.full ? 'full' : flow.rushing ? 'rush' : 'some'; if (how !== this.is) { this.is = how; this.bar.className = `flow ${how}`; put(this.text, how === 'full' && flow.lilyOpen ? key : ''); } if (how === 'none') return;
    this.bar.style.setProperty('--full', (flow.mode ? flow.left / 10 : flow.level).toFixed(3)); this.bar.setAttribute('aria-label', flow.mode ? 'Lily Mode' : `Flow: ${Math.round(flow.level * 100)} percent`);
  }
}

/** What she can do, and what she will learn next, for the pause menu. `lessons` is moves/Lessons.js. Gives what brings it up to date. */
export function movesList(parent, all, lessons, { touch, points, may, onLearn, button }) {
  const box = el('div', 'moves-list', parent);
  return () => {
    const l = lessons(); if (!l) return; box.replaceChildren(); const known = all.filter((m) => l.knows(m.id)), next = all.filter((m) => !l.knows(m.id)), row = (m, known_) => { const r = el('div', `move${known_ ? '' : ' not-yet'}`, box), t = el('div', null, r); el('b', null, t, m.name); el('p', null, t, known_ ? m.does : m.how); return r; };
    el('h3', null, box, known.length ? 'More she can do' : 'More she will teach you'); for (const m of known) { const r = row(m, true), k = touch ? m.thumbs : m.keys; if (k) el('kbd', null, r, k); }
    if (next.length && known.length) el('h3', null, box, 'Still to learn');
    next.forEach((m, i) => { const r = row(m, false); if (i === 0) { if (may()) button(r, 'Learn it now', () => onLearn(m)); else el('span', null, r, 'Next, on a run'); } else { const p = points(); el('span', null, r, p >= m.at[0] || l.runs >= m.at[1] ? 'Soon' : `At ${m.at[0].toLocaleString('en')} points, or ${m.at[1]} runs`); } });
  };
}
