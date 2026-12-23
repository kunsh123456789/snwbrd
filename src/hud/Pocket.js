import './pocket.css';

const el = (tag, cls, parent, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; parent?.append(e); return e; };
const num = (n) => Math.round(n).toLocaleString('en-US');

/** While she walks about: the points there are to spend (shop/Purse.js), at the top on the right. What is in her headphones hangs under it (lab/Headphones.js). */
export class Pocket {
  constructor(purse) { this.purse = purse; const r = this.root = el('p', null, document.body); r.id = 'pocket'; this.n = el('b', null, r); el('span', null, r, 'points to spend'); this.wait = 0; }
  update(dt, on) {
    if (on !== this.on) { this.on = on; this.wait = 0; this.root.classList.toggle('on', on); }
    if (!on || (this.wait -= dt) > 0) return; this.wait = 0.25; const left = this.purse.left; if (left === this.was) return;
    if (this.was !== undefined) { this.n.classList.remove('new'); void this.n.offsetWidth; this.n.classList.add('new'); } this.was = left; this.n.textContent = num(left);
  }
}
