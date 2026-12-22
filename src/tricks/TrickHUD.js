import { GRABS, FLIPS, WHIRLS, WILD } from './moves.js';
import { PIPS } from './Tricks.js';
import './tricks.css';

const el = (tag, cls, parent, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; parent?.append(e); return e; };
const put = (e, text) => { if (e.textContent !== text) e.textContent = text; };
const num = (n) => Math.round(n).toLocaleString('en');

/** The combo as it grows, what it came to, and the meter for the wild tricks. */
export class TrickHUD {
  constructor(best = 0) {
    const root = this.root = el('div', null, document.body); root.id = 'tricks';
    const c = this.combo = el('div', 'combo', root);
    this.names = el('p', 'names', c); const sum = el('p', 'sum', c); this.points = el('b', null, sum); this.times = el('span', null, sum);
    const m = this.meter = el('div', 'meter', root); m.setAttribute('role', 'img');
    this.key = el('kbd', null, m, 'U'); this.bars = Array.from({ length: PIPS }, () => el('i', null, m));
    this.best = best; this.left = 0;
  }
  /** `on`: she is riding. */
  update(dt, tricks, on) {
    this.root.classList.toggle('on', on); if (!on) { this.left = 0; return; }
    const c = tricks.combo;
    if (c) { this.show(c.items.map((i) => i.label), num(c.items.reduce((n, i) => n + i.points, 0)), c.items.length > 1 ? `× ${c.items.length}` : ''); this.combo.className = 'combo on'; this.left = 0; }
    else if ((this.left -= dt) <= 0) this.combo.classList.remove('on');
    this.bars.forEach((b, i) => b.style.setProperty('--full', i < tricks.pips ? 1 : i === tricks.pips ? tricks.fill.toFixed(3) : 0));
    this.meter.classList.toggle('ready', tricks.pips > 0); this.meter.setAttribute('aria-label', `Wild tricks ready: ${tricks.pips} of ${PIPS}`);
  }
  show(names, points, times) { put(this.names, names.slice(-5).join(' + ')); put(this.points, points); put(this.times, times); }
  /** A combo is over. True when it is the best yet. */
  banked(c) {
    const top = !c.sketchy && c.score > this.best && c.score >= 500; if (top) this.best = c.score;
    this.show(c.items.map((i) => i.label), num(c.score), c.sketchy ? 'Sketchy' : top ? 'Best yet' : '');
    this.combo.className = `combo on ${c.sketchy ? 'sketchy' : 'clean'}`; this.left = c.sketchy ? 1.3 : 1.9;
    return top;
  }
}

/** Every trick and its keys, for the pause menu. */
export function trickTable(parent) {
  const ways = ['', 'W', 'S', 'A', 'D', 'WA', 'WD', 'SA', 'SD'], t = el('table', 'trick-list', el('div', 'scroll', parent));
  const head = el('tr', null, el('thead', null, t)); el('th', null, head, 'Hold');
  for (const [key, what] of [['J', 'Grab'], ['K', 'Flip the board'], ['I', 'Flip yourself'], ['U', 'Wild']]) { const h = el('th', null, head); h.scope = 'col'; el('kbd', null, h, key); h.append(` ${what}`); }
  const body = el('tbody', null, t);
  for (const w of ways) { const r = el('tr', null, body), h = el('th', null, r); h.scope = 'row'; if (w) for (const k of w) el('kbd', null, h, k); else h.append('nothing'); for (const set of [GRABS, FLIPS, WHIRLS, WILD]) el('td', null, r, set[w]?.name ?? ''); }
}
