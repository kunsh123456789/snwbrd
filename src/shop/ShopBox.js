import { SHOPS, PRINT, LISTS } from './goods.js';
import './shop.css';

const el = (tag, cls, parent, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; parent?.append(e); return e; };
const num = (n) => n.toLocaleString('en');

/** The counter of a shop: what there is, what it costs and what he has. Numbers buy, E or Esc leaves. `snaps`: the photo booth's pictures. `onPlay(good)`: a toy of his is taken out. `onTry(good)`: she puts it on, to be looked at. */
export class ShopBox {
  constructor({ purse, snaps, town = () => null, onBuy, onPlay, onTry, onClose }) {
    Object.assign(this, { purse, snaps, town, onBuy, onPlay, onTry, onClose, on: false, trying: null });
    const root = this.root = el('section', null, document.body); root.id = 'shop'; root.setAttribute('role', 'dialog');
    const top = el('header', null, root); this.name = el('h2', null, top); const m = el('p', 'purse', top); this.money = el('b', null, m); el('span', null, m, 'points to spend');
    this.about = el('p', 'about', root); this.tabs = el('nav', 'lists', root); this.list = el('div', 'goods', root); this.word = el('p', 'word', root); this.word.setAttribute('role', 'status');
    const back = this.back = el('button', 'back', root); back.type = 'button'; el('kbd', null, back, 'E'); el('span', null, back, 'Leave'); back.addEventListener('click', () => this.close());
    window.addEventListener('keydown', (e) => {
      if (!this.on || e.ctrlKey || e.metaKey || e.altKey || document.body.classList.contains('paused')) return; const n = +(/^(?:Digit|Numpad)([1-9])$/.exec(e.code)?.[1] ?? 0);
      if (n) { if (!e.repeat) this.pick(this.rows[n - 1]); } else if (e.code === 'KeyE' || e.code === 'Escape') { if (!e.repeat) this.close(); e.preventDefault(); } else if (['ArrowLeft', 'ArrowRight'].includes(e.code)) { const all = [...this.tabs.children], b = all[(all.findIndex((q) => q.dataset.list === this.id) + (e.code === 'ArrowLeft' ? all.length - 1 : 1)) % all.length]; if (all.length > 1 && !e.repeat) b.click(); e.preventDefault(); } else if (['Tab', 'Enter', 'Space'].includes(e.code)) return e.stopPropagation(); // these work the buttons
      e.stopImmediatePropagation();
    }, true);
  }
  get rows() { if (this.id !== 'photo') return this.shop.goods; const { roll, prints } = this.snaps, all = [...prints.filter((p) => p?.img), ...roll]; return all.filter((p, i) => all.findIndex((q) => q.img === p.img) === i).slice(0, 9).map((p) => ({ kind: 'print', id: p.img, name: p.name, about: `${num(p.points)} points`, price: PRINT, pic: p })); }
  why(g) { return ['plan', 'style', 'deco'].includes(g.kind) ? this.town().bar(g) : g.kind !== 'print' ? this.purse.why(g.id) : this.snaps.has(g.pic) ? 'have' : g.pic.paid || this.purse.left >= g.price ? null : 'short'; }
  /** A shop's counter, or the board in the square and the market (resort/build/Town.js). */
  find(id) { this.purse.deals = null; return SHOPS[id] ?? this.town().counter(id); }
  open(id, word = '') { this.id = id; this.shop = this.find(id); this.on = true; this.trying = null; this.word.textContent = word; this.name.textContent = this.shop.name; this.root.setAttribute('aria-label', this.shop.name); this.about.textContent = this.shop.about; this.lists(); this.fill(); this.root.classList.toggle('fitting', !!this.shop.fitting); this.root.classList.add('on'); document.body.classList.add('at-shop'); }
  /** The tabs over the list, where a counter has more than one. */
  lists() { const all = LISTS.find((l) => l.some(([id]) => id === this.id)) ?? this.town()?.tabs(this.id) ?? []; this.tabs.replaceChildren(...all.map(([id, name]) => { const b = el('button', null, null, name); b.type = 'button'; b.dataset.list = id; b.setAttribute('aria-pressed', id === this.id); b.addEventListener('click', () => { if (id !== this.id) this.turn(id); }); return b; })); this.tabs.hidden = !all.length; }
  turn(id) { this.id = id; this.shop = this.find(id); this.trying = null; this.word.textContent = ''; this.about.textContent = this.shop.about; this.lists(); this.fill(); this.list.scrollTop = 0; this.tabs.querySelector(`[data-list="${id}"]`)?.focus({ preventScroll: true }); }
  close() { if (!this.on) return; this.on = false; this.purse.deals = null; document.activeElement?.blur(); this.root.classList.remove('on'); document.body.classList.remove('at-shop'); this.onClose(); }
  pick(g) {
    if (!g) return; if (['plan', 'style', 'deco'].includes(g.kind)) { this.word.textContent = this.town().take(g); return this.fill(); } const why = this.why(g);
    if (g.kind === 'print') return this.print(g, why); if (g.kind === 'toy' && why === 'have') return this.onPlay(g);
    if (this.shop.fitting && this.trying !== g.id) { this.trying = g.id; this.word.textContent = why === 'have' ? 'Hers already. Pick it again and she keeps it on.' : why === 'short' ? `She's trying it on. ${num(g.price - this.purse.left)} points short.` : 'She\'s trying it on. Pick it again to buy it.'; this.fill(); return this.onTry(g); }
    if (this.shop.fitting && why === 'have') { this.word.textContent = 'She keeps it on.'; return this.onBuy(g, 'wear'); }
    if (why) { this.word.textContent = why === 'have' ? 'You have that already.' : why === 'eaten' ? 'Finish a run first. The last snack is still warm.' : `${num(g.price - this.purse.left)} points short.`; this.onBuy(g, false); return; }
    this.purse.buy(g.id); this.word.textContent = g.kind === 'snack' ? 'It works on your next run.' : this.shop.fitting ? `${g.name}: hers now. She keeps it on.` : g.kind === 'toy' ? `${g.name}: yours. Race it.` : g.id === 'ride.sledge' ? 'She takes it from now on. Her closet has the board back.' : g.kind === 'wear' ? `${g.name}: in her closet now.` : `${g.name}: in the lab now.`; this.fill(); this.onBuy(g, true);
  }
  print(g, why) {
    if (why === 'have') { this.snaps.take(g.pic); for (const p of this.snaps.roll) if (p.img === g.pic.img) p.paid = 1; this.word.textContent = 'Taken down.'; this.fill(); return this.onBuy(g, 'down'); }
    if (why) { this.word.textContent = `${num(g.price - this.purse.left)} points short.`; return this.onBuy(g, false); }
    if (!g.pic.paid) this.purse.pay(g.price); const full = this.snaps.prints.every((p) => p?.img); this.snaps.hang({ ...g.pic, paid: 1 }); this.word.textContent = full ? 'It hangs in the living room, instead of the weakest one.' : 'It hangs in the living room now.'; this.fill(); this.onBuy(g, true);
  }
  fill() {
    const was = document.activeElement?.dataset?.id; this.money.textContent = num(this.purse.left); this.list.replaceChildren();
    this.rows.forEach((g, i) => {
      const why = this.why(g), play = g.kind === 'toy' && why === 'have', b = el('button', `${play ? 'play' : why ?? ''}${this.trying === g.id ? ' trying' : ''}`, this.list); b.type = 'button'; b.dataset.id = g.id; el('kbd', null, b, i < 9 ? String(i + 1) : ''); if (g.pic) { const m = el('img', null, b); m.src = g.pic.img; m.alt = ''; } const t = el('span', null, b); el('b', null, t, g.name); el('small', null, t, g.about);
      el('em', null, b, ['plan', 'style', 'deco'].includes(g.kind) ? this.town().tag(g) : play ? 'Race' : g.pic && why === 'have' ? 'Take down' : g.pic?.paid ? 'Hang up' : why === 'have' ? 'Yours' : why === 'eaten' && this.purse.snack === g.id ? 'Finished' : num(g.price)); b.setAttribute('aria-disabled', !!why && !play && !g.pic && !this.shop.fitting); if (this.shop.fitting) b.setAttribute('aria-pressed', this.trying === g.id); b.addEventListener('click', () => this.pick(g));
    });
    if (this.id === 'photo' && !this.list.children.length) el('p', 'none', this.list, 'No pictures yet. Land a good trick on a run first.');
    if (was) this.list.querySelector(`[data-id="${was}"]`)?.focus({ preventScroll: true });
  }
}
