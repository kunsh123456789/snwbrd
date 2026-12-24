import { clock } from './RunScore.js';
import './run.css';

const el = (tag, cls, parent, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; parent?.append(e); return e; };
const num = (n) => Math.round(n).toLocaleString('en');

/** What a run came to, once she has stopped below the finish. */
export class RunSheet {
  constructor({ onAgain, onOther, onClose, onWatch }) {
    const root = this.root = el('section', null, document.body); root.id = 'run-sheet'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'Your run');
    this.name = el('h2', null, root);
    const t = el('p', 'total', root); this.total = el('b', null, t); this.unit = el('span', null, t, 'points'); this.flag = el('i', null, t, 'New best');
    const g = el('p', 'grade', root); this.grade = el('b', null, g); this.word = el('span', null, g);
    this.list = el('dl', null, root);
    const acts = el('div', 'acts', root), b = (text, cls, go) => { const x = el('button', cls, acts, text); x.type = 'button'; x.addEventListener('click', () => { x.blur(); this.hide(); go(); }); return x; };
    this.first = b('Ride again', 'main', onAgain); this.watch = el('button', 'watch', acts, 'Watch your best trick'); this.watch.type = 'button'; this.watch.addEventListener('click', () => { this.watch.blur(); onWatch(); }); // the sheet waits behind it
     b('Another run', '', onOther); b('Walk about', '', () => {});
    this.onClose = onClose; this.on = false;
  }
  show(r) {
    this.on = true; this.t = 0; this.r = r; this.name.textContent = r.name; this.flag.hidden = !r.newBest; this.watch.hidden = !r.film;
    this.grade.textContent = r.rank; this.grade.dataset.rank = r.rank; this.word.replaceChildren(`“${r.word}”`); if (r.next) el('small', null, this.word, `${num(r.next.short)} more for ${/^[AS]/.test(r.next.rank) ? 'an' : 'a'} ${r.next.rank}`);
    const rows = [['Trick points', num(r.points)], ['Time bonus', num(r.bonus)], ['Time', clock(r.time) + (r.newTime ? ', fastest yet' : '')], ['Top speed', `${Math.round(r.top * 3.6)} km/h`], ['Tricks landed', num(r.tricks)], ['Longest multiplier', `× ${r.times}`], ['Golden pig', r.pig ? 'Caught' : 'Still up there'], ['Best combo', r.best ? num(r.best) : 'None', r.bestName]];
    if (r.part) rows.splice(7, 0, [r.part.name, r.part.got ? 'Found' : 'Still up there']);
    if (r.snack) rows.push(['Snack', r.snack]);
    if (r.hired) rows.push(['On hire', r.hired]);
    if (r.purse !== undefined) rows.push(['Points to spend', num(r.purse), 'in the village shops']);
    if (r.ghost) rows.push(['Ghost', r.ghost]);
    if (r.before && !r.newBest) rows.push(['Your best', num(r.before.points)]);
    this.list.replaceChildren(...rows.map(([k, v, more]) => { const d = el('div'); el('dt', null, d, k); const x = el('dd', null, d, v); if (more) el('small', null, x, more); return d; }));
    this.still = matchMedia('(prefers-reduced-motion: reduce)').matches; this.root.classList.add('on'); this.update(0); this.first.focus({ preventScroll: true });
  }
  hide() { if (!this.on) return; this.on = false; this.root.classList.remove('on'); this.onClose(); }
  /** The total counts up. */
  update(dt) { if (!this.on) return; this.t += dt; const u = this.still ? 1 : Math.min(1, this.t / 0.9); this.total.textContent = num(this.r.total * (1 - (1 - u) ** 3)); }
}
