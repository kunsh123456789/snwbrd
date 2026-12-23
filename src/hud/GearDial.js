import './gear.css';

const el = (tag, cls, parent, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; parent?.append(e); return e; };

/** What E sets off on her board, and how full it is. Pressing on it does the same as the key. Also says when a part has been earned. */
export class GearDial {
  constructor() {
    const b = this.root = el('button', null, document.body); b.id = 'gear'; b.type = 'button'; b.tabIndex = -1; el('kbd', null, b, 'E'); this.rows = el('span', 'rows', b); this.key = '';
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); this.held = true; }); for (const t of ['pointerup', 'pointercancel', 'blur']) window.addEventListener(t, () => { this.held = false; });
    this.news = el('div', null, document.body); this.news.id = 'new-part'; this.news.setAttribute('role', 'status'); this.head = el('b', null, this.news); this.text = el('span', null, this.news); this.waiting = []; this.left = 0;
  }
  /** `dials`: from sim/Gear.js, or nothing to hide it. */
  update(dials) {
    const on = !!dials?.length; if (on !== this.on) { this.on = on; this.root.classList.toggle('on', on); if (!on) this.held = false; } if (!on) return;
    const key = dials.map((d) => d.id).join(); if (key !== this.key) { this.key = key; this.rows.replaceChildren(); this.bars = dials.map((d) => { const r = el('span', 'row', this.rows); el('span', null, r, d.name); const bar = el('i', null, r); return { r, fill: el('em', null, bar) }; }); }
    dials.forEach((d, i) => { const { r, fill } = this.bars[i], full = d.full.toFixed(2); if (r.full !== full) { r.full = full; fill.style.transform = `scaleX(${full})`; } r.classList.toggle('going', d.on); r.classList.toggle('empty', !d.ready); });
  }
  /** One part after another, each for a few seconds. */
  earned(name) { this.waiting.push(name); }
  tell(dt, free) {
    if (this.left > 0 && (this.left -= dt) <= 0) this.news.classList.remove('on');
    if (this.left > -0.4 || !free || !this.waiting.length) { if (this.left <= 0) this.left -= dt; return false; }
    this.head.textContent = this.waiting.shift(); this.text.textContent = 'New part, waiting in the lab'; this.news.classList.add('on'); this.left = 4.5; return true;
  }
}
