import { TABS, USUAL, tidyLook, SAYS, anyLook } from './styles.js';
import { deckIcon } from './deck.js';
import './locker.css';

const el = (tag, cls, parent, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; parent?.append(e); return e; };
const button = (parent, text, click, cls) => { const b = el('button', cls, parent, text); b.type = 'button'; b.addEventListener('click', () => click(b)); return b; };

/** The inside of Lily's locker: tabs of things to wear. She puts them on as you pick them. */
export class Locker {
  /** `onLook(look)` when something is picked, `say(text, face)` for what she thinks of it, `onView(name)` for what to show. */
  constructor({ look, onLook, say }) {
    Object.assign(this, { look: { ...look }, onLook, say, on: false, last: {}, chatty: 0 });
    const root = this.root = el('section', null, document.body); root.id = 'locker'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'Lily\'s locker');
    el('h2', null, root, 'Lily\'s locker');
    const tabs = el('div', 'tabs', root); tabs.setAttribute('role', 'tablist');
    this.tabs = TABS.map((t, i) => { const b = button(tabs, t.name, () => this.show(i)); b.setAttribute('role', 'tab'); return b; });
    this.rows = el('div', 'rows', root); this.rows.setAttribute('role', 'tabpanel');
    const acts = el('div', 'acts', root);
    button(acts, 'Done', () => this.close(), 'main'); button(acts, 'Surprise me', () => this.set(anyLook(), 'random')); button(acts, 'Her usual', () => this.set({ ...USUAL }, 'usual'));
    root.addEventListener('keydown', (e) => { if (e.code !== 'Escape') e.stopPropagation(); });   // the keys work the buttons here, not Lily
    window.addEventListener('keydown', (e) => { if (this.on && e.code === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); this.close(); } }, true);
    this.tab = 0;
  }
  open({ onView, onClose } = {}) { this.on = true; this.onView = onView; this.onClose = onClose; document.body.classList.add('at-locker'); this.root.classList.add('on'); this.chatty = 0; this.show(0); this.tabs[0].focus({ preventScroll: true }); this.speak('open'); }
  close() { if (!this.on) return; this.on = false; document.activeElement?.blur(); document.body.classList.remove('at-locker'); this.root.classList.remove('on'); this.speak('done'); this.onClose?.(); }
  show(i) { this.tab = i; this.tabs.forEach((b, n) => b.setAttribute('aria-selected', n === i)); this.fill(); this.onView?.(TABS[i].view); }
  /** A word about it: never the same twice running. */
  speak(about) { const l = SAYS[about]; let i = Math.floor(Math.random() * l.length); if (l.length > 1 && i === this.last[about]) i = (i + 1) % l.length; this.last[about] = i; this.say(...l[i]); }
  set(change, about) {
    this.look = tidyLook({ ...this.look, ...change }); this.onLook(this.look); this.fill();
    if (about || this.chatty-- <= 0) { this.speak(about ?? TABS[this.tab].name); this.chatty = 3; }
  }
  fill() {
    const was = document.activeElement?.dataset?.id; this.rows.replaceChildren();
    for (const r of TABS[this.tab].rows) {
      if (r.when && !r.when(this.look)) continue;
      const set = el('div', r.dyes ? 'dyes' : 'styles', this.rows); set.setAttribute('role', 'group'); set.setAttribute('aria-label', r.name);
      const name = el('p', null, set, r.name);
      for (const [id, text, color] of r.dyes ?? r.options) {
        const b = button(set, r.dyes ? '' : text, () => this.set({ [r.key]: id }, id === 'piggy' ? 'piggy' : undefined)), on = this.look[r.key] === id;
        b.dataset.id = `${r.key}.${id}`; b.setAttribute('aria-pressed', on);
        if (r.key === 'board') { b.classList.add('deck'); const i = el('i'), art = deckIcon(id); if (art) i.style.backgroundImage = `url(${art})`; b.prepend(i); }
        if (r.dyes) { b.style.setProperty('--c', color ?? (r.key === 'hair' ? '#4a2c1c' : '#24242a')); b.title = text; b.setAttribute('aria-label', text); if (on) el('span', null, name, text); }
      }
    }
    if (was) this.rows.querySelector(`[data-id="${was}"]`)?.focus({ preventScroll: true });
  }
}
