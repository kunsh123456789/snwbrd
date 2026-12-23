import { clock } from '../run/RunScore.js';
import { lead } from './lead.js';
import './ghost.css';

const el = (tag, cls, parent, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; parent?.append(e); return e; };
const START = 7, AFTER = 2.5; // s it says what X does: at the top of a run, and after X

/** Beside her speed: the switch for the ghost at the top of a run, and from then on how far before or behind it she is. */
export class GhostTag {
  constructor(onSwitch) {
    const b = this.root = el('button', null, document.body); b.id = 'ghost'; b.type = 'button'; b.addEventListener('click', () => { b.blur(); onSwitch(); });
    this.key = el('kbd', null, b, 'X'); this.name = el('span', null, b); this.more = el('b', null, b); this.left = 0; this.wait = 0;
  }
  put(e, text) { if (e.textContent !== text) e.textContent = text; }
  start() { this.left = START; this.wait = 0; }
  switched() { this.left = Math.max(this.left, AFTER); this.wait = 0; }
  /** `show`: on a run. `on`: the ghost is wanted. `time`: of the ghost, or null while there is none. `gap`: s, or null. */
  update(dt, { show, on, time, gap }) {
    this.left -= dt; const asks = this.left > 0, go = show && (asks || (on && time !== null && gap !== null)); this.root.classList.toggle('on', !!go); if (!go) return;
    this.root.classList.toggle('asks', asks); this.root.classList.toggle('off', !on);
    if (asks) { this.root.classList.remove('good', 'bad'); this.put(this.name, on ? 'Ghost on' : 'Ghost off'); this.put(this.more, !on ? '' : time === null ? 'after your first finish' : clock(time)); return; }
    if ((this.wait -= dt) > 0) return; this.wait = 0.15; this.put(this.name, 'Ghost'); this.put(this.more, lead(gap)); this.root.classList.toggle('good', gap >= 0.05); this.root.classList.toggle('bad', gap <= -0.05);
  }
}
