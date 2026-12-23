import { isTouch } from '../touch/device.js';
import { GRABS, FLIPS, WHIRLS, WILD, SPECIALS } from './moves.js';
import { PIPS } from './Tricks.js';
import './tricks.css';

const el = (tag, cls, parent, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; parent?.append(e); return e; };
const put = (e, text) => { if (e.textContent !== text) e.textContent = text; };
const num = (n) => Math.round(n).toLocaleString('en');

const FASTEST = 200, BARS = 16;  // km/h at which every bar is lit
/** What a combo is called for what it came to. She is not above a bit of flattery. */
const PRAISE = [[1500, 'Nice'], [4000, 'Naughty'], [9000, 'Filthy'], [18000, 'Indecent'], [35000, 'Get a room'], [70000, 'Oh my god']];
export const praise = (score) => PRAISE.findLast(([n]) => score >= n)?.[1] ?? '';

/** How fast she is, the combo as it grows and the time left to go on with it, what it came to, all her points, and the meter for the wild tricks. */
export class TrickHUD {
  constructor(best = 0) {
    const root = this.root = el('div', null, document.body); root.id = 'tricks';
    const s = this.speed = el('div', 'speed', root); this.kmh = el('b', null, s, '0'); el('span', null, s, 'km/h'); const bars = el('div', 'bars', s); this.ticks = Array.from({ length: BARS }, (_, i) => { const b = el('i', null, bars); b.style.setProperty('--i', i / (BARS - 1)); return b; });
    this.word = el('p', 'shout', root); this.word.setAttribute('role', 'status');
    const c = this.combo = el('div', 'combo', root);
    this.names = el('p', 'names', c); const sum = el('p', 'sum', c); this.points = el('b', null, sum); this.times = el('span', null, sum); this.time = el('div', 'time', c);
    const y = this.tally = el('div', 'tally', root); this.total = el('b', null, y, '0'); el('span', null, y, 'points'); this.plus = el('i', null, y);
    const m = this.meter = el('div', 'meter', root); m.setAttribute('role', 'img');
    this.key = el('kbd', null, m, 'L'); this.bars = Array.from({ length: PIPS }, () => el('i', null, m));
    const h = this.hint = el('p', 'hint', root); el('kbd', null, h, 'Tab'); h.append(' keys');
    this.best = best; this.left = this.shown = this.last = this.said = this.lit = this.rode = 0; this.count = 1;
  }
  /** `on`: she is riding. `v`: m/s. `breaks`: she would go through a tree. Returns how many ticks of the counter have gone by, for the sound of it. */
  update(dt, tricks, on, v = 0, breaks = false) {
    this.root.classList.toggle('on', on); document.body.classList.toggle('on-board', on); if (!on) { this.left = 0; this.rode = 0; return 0; }
    this.rode += dt; this.hint.classList.toggle('on', this.rode < 9);
    // --- her speed
    const kmh = v * 3.6, lit = Math.round(Math.min(1, kmh / FASTEST) * BARS); put(this.kmh, String(Math.round(kmh)));
    if (lit !== this.lit) { this.lit = lit; this.ticks.forEach((b, i) => b.classList.toggle('lit', i < lit)); } this.speed.classList.toggle('fast', breaks);
    // --- the combo
    const c = tricks.combo;
    if (c) {
      const n = tricks.times; this.show(c.items.map((i) => i.label), num(c.items.reduce((a, i) => a + i.points, 0)), n > 1 ? `× ${n}` : ''); this.combo.className = `combo on${tricks.hot ? ' hot' : ''}`; this.left = 0;
      if (n > this.count) pulse(this.times); this.count = n;
      this.time.style.setProperty('--left', tricks.left.toFixed(3)); this.combo.classList.toggle('hurry', tricks.left < 0.4);
    } else { this.count = 1; if ((this.left -= dt) <= 0) this.combo.classList.remove('on'); }
    // --- all of it
    let ticked = 0;
    if (tricks.score < this.shown) this.shown = tricks.score;
    if (this.shown !== tricks.score) { const gap = tricks.score - this.shown, step = Math.max(gap * (1 - Math.exp(-7 * dt)), 90 * dt); this.shown = gap <= step ? tricks.score : this.shown + step; ticked = 1; }
    put(this.total, num(this.shown));
    if (tricks.score !== this.last) { const d = tricks.score - this.last; this.last = tricks.score; if (d > 0) { put(this.plus, `+${num(d)}`); pulse(this.plus); pulse(this.total); } }
    this.tally.classList.toggle('hot', tricks.hot);
    if ((this.said -= dt) <= 0) this.word.classList.remove('on');
    this.bars.forEach((b, i) => b.style.setProperty('--full', i < tricks.pips ? 1 : i === tricks.pips ? tricks.fill.toFixed(3) : 0));
    this.meter.classList.toggle('ready', tricks.pips > 0); this.meter.setAttribute('aria-label', `Wild tricks ready: ${tricks.pips} of ${PIPS}`);
    return ticked;
  }
  /** A big word over her head. `kind`: how it looks. A smaller one does not push out a bigger one. */
  shout(text, kind = '', big = 1, secs = 1) { if (this.said > 0.25 && big < this.loud) return; this.loud = big; this.said = secs; put(this.word, text); this.word.className = `shout on ${kind}`; pulse(this.word); }
  show(names, points, times) { put(this.names, (names.length > 4 ? '… + ' : '') + names.slice(-4).join(' + ')); put(this.points, points); put(this.times, times); }
  /** A combo is over. True when it is the best yet. */
  banked(c) {
    const top = !c.sketchy && c.score > this.best && c.score >= 500; if (top) this.best = c.score;
    this.show(c.items.map((i) => i.label), num(c.score), c.sketchy ? 'Sketchy' : top ? 'Best yet' : '');
    this.combo.className = `combo on ${c.sketchy ? 'sketchy' : 'clean'}`; this.left = c.sketchy ? 1.3 : 1.9;
    if (!c.sketchy) { const w = praise(c.score); if (w) this.shout(w, 'praise', 3, 1.5); }
    return top;
  }
}
/** Start a CSS animation again from the top. */
const pulse = (e) => { e.classList.remove('pulse'); void e.offsetWidth; e.classList.add('pulse'); };

/** Every trick and its keys, for the pause menu. */
export function trickTable(parent) {
  const ways = ['', 'W', 'S', 'A', 'D', 'WA', 'WD', 'SA', 'SD'], t = el('table', 'trick-list', el('div', 'scroll', parent));
  const head = el('tr', null, el('thead', null, t)); el('th', null, head, isTouch ? 'Way' : 'Hold');
  if (isTouch) for (const [what, how] of [['Grab', 'swipe right and stay'], ['Flip the board', 'flick right'], ['Flip yourself', 'flick left'], ['Wild', 'swipe from Wild']]) { const h = el('th', null, head, what); h.scope = 'col'; el('small', null, h, ` ${how}`); }
  else for (const [key, what] of [['J', 'Grab'], ['K', 'Flip the board'], ['I', 'Flip yourself'], ['L', 'Wild']]) { const h = el('th', null, head); h.scope = 'col'; el('kbd', null, h, key); h.append(` ${what}`); }
  const body = el('tbody', null, t);
  for (const w of ways) { const r = el('tr', null, body), h = el('th', null, r); h.scope = 'row'; if (w) for (const k of w) el('kbd', null, h, isTouch ? { W: '↑', S: '↓', A: '←', D: '→' }[k] : k); else h.append(isTouch ? 'on the spot' : 'nothing'); for (const set of [GRABS, FLIPS, WHIRLS, WILD]) el('td', null, r, set[w]?.name ?? ''); }
  const more = el('dl', 'specials', parent); for (const x of SPECIALS) { el('dt', null, more, x.name); el('dd', null, more, x.how); }
}
