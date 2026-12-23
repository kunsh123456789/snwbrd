import { SHOPS } from './goods.js';
import './shop.css';

const el = (tag, cls, parent, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; parent?.append(e); return e; };
const num = (n) => n.toLocaleString('en');

/** The counter of a shop: what there is, what it costs and what he has. Numbers buy, E or Esc leaves. */
export class ShopBox {
  constructor({ purse, onBuy, onClose }) {
    Object.assign(this, { purse, onBuy, onClose, on: false });
    const root = this.root = el('section', null, document.body); root.id = 'shop'; root.setAttribute('role', 'dialog');
    const top = el('header', null, root); this.name = el('h2', null, top); const m = el('p', 'purse', top); this.money = el('b', null, m); el('span', null, m, 'points to spend');
    this.about = el('p', 'about', root); this.list = el('div', 'goods', root); this.word = el('p', 'word', root); this.word.setAttribute('role', 'status');
    const back = this.back = el('button', 'back', root); back.type = 'button'; el('kbd', null, back, 'E'); el('span', null, back, 'Leave'); back.addEventListener('click', () => this.close());
    window.addEventListener('keydown', (e) => {
      if (!this.on || e.ctrlKey || e.metaKey || e.altKey || document.body.classList.contains('paused')) return; const n = +(/^(?:Digit|Numpad)([1-9])$/.exec(e.code)?.[1] ?? 0);
      if (n) { if (!e.repeat) this.pick(this.shop.goods[n - 1]); } else if (e.code === 'KeyE' || e.code === 'Escape') { if (!e.repeat) this.close(); e.preventDefault(); } else if (['Tab', 'Enter', 'Space'].includes(e.code)) return e.stopPropagation(); // these work the buttons
      e.stopImmediatePropagation();
    }, true);
  }
  open(id) { this.id = id; this.shop = SHOPS[id]; this.on = true; this.word.textContent = ''; this.name.textContent = this.shop.name; this.root.setAttribute('aria-label', this.shop.name); this.about.textContent = this.shop.about; this.fill(); this.root.classList.add('on'); document.body.classList.add('at-shop'); }
  close() { if (!this.on) return; this.on = false; document.activeElement?.blur(); this.root.classList.remove('on'); document.body.classList.remove('at-shop'); this.onClose(); }
  pick(g) {
    if (!g) return; const why = this.purse.why(g.id);
    if (why) { this.word.textContent = why === 'have' ? 'You have that already.' : why === 'eaten' ? 'Finish a run first. The last snack is still warm.' : `${num(g.price - this.purse.left)} points short.`; this.onBuy(g, false); return; }
    this.purse.buy(g.id); this.word.textContent = g.kind === 'snack' ? 'It works on your next run.' : g.kind === 'wear' ? `${g.name}: in her closet now.` : `${g.name}: in the lab now.`; this.fill(); this.onBuy(g, true);
  }
  fill() {
    const was = document.activeElement?.dataset?.id; this.money.textContent = num(this.purse.left); this.list.replaceChildren();
    this.shop.goods.forEach((g, i) => {
      const why = this.purse.why(g.id), b = el('button', why ?? '', this.list); b.type = 'button'; b.dataset.id = g.id; el('kbd', null, b, String(i + 1)); const t = el('span', null, b); el('b', null, t, g.name); el('small', null, t, g.about);
      el('em', null, b, why === 'have' ? 'Yours' : why === 'eaten' && this.purse.snack === g.id ? 'Finished' : num(g.price)); b.setAttribute('aria-disabled', !!why); b.addEventListener('click', () => this.pick(g));
    });
    if (was) this.list.querySelector(`[data-id="${was}"]`)?.focus({ preventScroll: true });
  }
}
