import './medals.css';
import { MEDALS, GROUPS, METAL, PAYS, done } from './medalList.js';

const el = (tag, cls, parent, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; parent?.append(e); return e; };
const LONG = 5.2, GAP = 0.45;       // s a card stays, and between two of them
const plain = (s) => s.replace(/\*/g, ''), n_ = (n) => Math.floor(n).toLocaleString('en');

/** Achievements: a card at the top left when one is done, one after another, and the list of all of them in the menu. */
export class Medals {
  /** `pay(points)`; `on(medal or null)`: a card has just come up; `face(name)`: her face as a picture. */
  constructor({ deeds, pay, on = () => {}, face = () => '' }) {
    Object.assign(this, { deeds, pay, on, face }); this.waiting = []; this.left = 0; this.look = 0;
    const c = this.card = el('div', null, document.body); c.id = 'medal'; c.setAttribute('role', 'status');
    this.art = el('i', null, c); const t = el('div', null, c), top = el('p', 'top', t); this.kind = el('span', null, top); this.sum = el('em', null, top); this.name = el('b', null, t); this.how = el('span', 'how', t); this.say = el('q', null, t);
  }
  get got() { return this.deeds.counts.medals ?? {}; }
  has(id) { return !!this.got[id]; }
  get count() { return MEDALS.filter((m) => this.has(m.id)).length; }
  /** Looks for what has been done since. `before`: done before there were any achievements, or on another device: one card for the lot. */
  check(before = false) {
    let l = MEDALS.filter((m) => m.id !== 'every' && !this.has(m.id) && done(m, this.deeds) >= m.n); const last = MEDALS.at(-1);
    if (!this.has('every') && this.count + l.length >= last.n) l = [...l, last];
    if (!l.length) return; const points = l.reduce((n, m) => n + PAYS[m.tier], 0);
    this.deeds.write({ medals: { ...this.got, ...Object.fromEntries(l.map((m) => [m.id, 1])) } }); this.pay(points);
    if (before && l.length > 2) this.waiting.push({ id: 'lot', kind: 'Achievements', tier: 3, points, name: `${l.length} already yours`, how: 'For all you\'ve done so far. The list is in the menu.', face: 'sparkle', say: '' }); else this.waiting.push(...l.map((m) => ({ ...m, kind: 'Achievement', points: PAYS[m.tier] })));
  }
  /** `free`: nothing else has the screen. */
  update(dt, free) {
    if ((this.look -= dt) <= 0) { this.look = 1; this.check(); }
    if (this.left > 0 && (this.left -= dt) <= 0) { document.body.classList.remove('medal-up'); this.card.classList.remove('on'); }
    if (this.left > 0 || !free || !this.waiting.length) { if (this.left <= 0) this.left = Math.max(-GAP, this.left - dt); return; }
    if (this.left > -GAP && this.shown) { this.left -= dt; return; }
    const m = this.waiting.shift(); this.shown = true; this.left = LONG; this.kind.textContent = m.kind; this.sum.textContent = `+${n_(m.points)}`; this.name.textContent = m.name; this.how.textContent = m.how; this.say.textContent = plain(m.say); this.say.hidden = !m.say;
    this.art.style.backgroundImage = `url(${this.face(m.face)})`; this.card.dataset.tier = m.tier; this.card.classList.add('on'); document.body.style.setProperty('--medal', `${this.card.offsetHeight + 10}px`); document.body.classList.add('medal-up'); this.on(m);
  }
  /** The list, in a sheet of the menu. */
  fill(box) {
    box.replaceChildren(); el('p', 'sum', box, `${this.count} of ${MEDALS.length}`);
    for (const [name, l] of GROUPS) {
      el('h3', null, box, name); const list = el('ul', null, box);
      for (const m of l) {
        const has = this.has(m.id), dark = m.dark && !has, r = el('li', has ? 'has' : '', list), art = el('i', null, r); r.dataset.tier = m.tier; if (has) art.style.backgroundImage = `url(${this.face(m.face)})`; else art.textContent = '?';
        const t = el('div', null, r); el('b', null, t, dark ? '???' : m.name); el('span', null, t, dark ? 'A secret' : m.how); if (has) el('q', null, t, plain(m.say));
        const s = el('small', null, r, has ? METAL[m.tier] : `${n_(PAYS[m.tier])} points`); if (!has && !dark && m.n > 1) { const at = Math.min(m.n, done(m, this.deeds)); el('u', null, t).style.setProperty('--k', at / m.n); s.textContent = `${m.unit === 's' ? at.toFixed(1) : n_(at)} of ${m.unit === 's' ? m.n : n_(m.n)}${m.unit ? ` ${m.unit}` : ''}`; }
      }
    }
  }
}
