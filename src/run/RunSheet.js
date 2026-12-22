import { clock } from './RunScore.js';
import './run.css';

const el = (tag, cls, parent, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; parent?.append(e); return e; };
const num = (n) => Math.round(n).toLocaleString('en');

/** What a run came to, once she has stopped below the finish. */
export class RunSheet {
  constructor({ onAgain, onOther, onClose }) {
    const root = this.root = el('section', null, document.body); root.id = 'run-sheet'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'Your run');
    this.name = el('h2', null, root);
    const t = el('p', 'total', root); this.total = el('b', null, t); this.unit = el('span', null, t, 'points'); this.flag = el('i', null, t, 'New best');
    this.list = el('dl', null, root);
    const acts = el('div', 'acts', root), b = (text, cls, go) => { const x = el('button', cls, acts, text); x.type = 'button'; x.addEventListener('click', () => { x.blur(); this.hide(); go(); }); return x; };
    this.first = b('Ride again', 'main', onAgain); b('Another run', '', onOther); b('Walk about', '', () => {});
    this.onClose = onClose; this.on = false;
  }
  show(r) {
    this.on = true; this.t = 0; this.r = r; this.name.textContent = r.name; this.flag.hidden = !r.newBest;
    const rows = [['Trick points', num(r.points)], ['Time bonus', num(r.bonus)], ['Time', clock(r.time) + (r.newTime ? ', fastest yet' : '')], ['Top speed', `${Math.round(r.top * 3.6)} km/h`], ['Tricks landed', num(r.tricks)], ['Best combo', r.best ? num(r.best) : 'None', r.bestName]];
    if (r.before && !r.newBest) rows.push(['Your best', num(r.before.points)]);
    this.list.replaceChildren(...rows.map(([k, v, more]) => { const d = el('div'); el('dt', null, d, k); const x = el('dd', null, d, v); if (more) el('small', null, x, more); return d; }));
    this.still = matchMedia('(prefers-reduced-motion: reduce)').matches; this.root.classList.add('on'); this.update(0); this.first.focus({ preventScroll: true });
  }
  hide() { if (!this.on) return; this.on = false; this.root.classList.remove('on'); this.onClose(); }
  /** The total counts up. */
  update(dt) { if (!this.on) return; this.t += dt; const u = this.still ? 1 : Math.min(1, this.t / 0.9); this.total.textContent = num(this.r.total * (1 - (1 - u) ** 3)); }
}
