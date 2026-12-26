import { TABS, USUAL, tidyLook, SAYS, anyLook, SECRET, LOCKED, UNDER, WITH, WOOLLENS, HIDDEN } from './styles.js';
import { LINES as SWUM } from './swimlines.js';
import { FURRY } from './furlines.js';
import { EGGS } from './eggs.js';
import { soldAt } from '../shop/goods.js';
import { POSES } from './poses.js';
import { LENT } from './goddess.js';
import { LEGWEAR } from './legs.js';
import { COSTUMES } from './costumes.js';
import { deckIcon } from './deck.js';
import { SETS, SWIM_KEYS, anySwim, toEarn } from './swimsets.js';
import './closet.css';
const LINES = { ...SWUM, ...FURRY }, HUED = new Set(['swimmain', 'swimtwo', 'swimtrim', 'swimbandhue']);

const el = (tag, cls, parent, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; parent?.append(e); return e; };
const button = (parent, text, click, cls) => { const b = el('button', cls, parent, text); b.type = 'button'; b.addEventListener('click', () => click(b)); return b; };

/** Lily's closet: tabs of things to wear. She puts them on as you pick them. */
export class Closet {
  /** `onLook(look)` when something is picked, `say(text, face)` for what she thinks of it, `onView(name)` for what to show. */
  constructor({ look, onLook, say, sussy = () => true, found = () => true, bought = () => true, done = () => 0 }) {
    this.sussy = sussy; this.bag = {};                     // whether she may be cheeky: sussy(); what she has not said yet about each
    this.done = done;                                      // how often something has been done out there: done('rails')
    this.bought = bought;                                  // whether something from Woollens has been: bought('hat.pig')
    this.found = found;                                    // whether a hidden one has been: found(id)
    Object.assign(this, { look: { ...look }, onLook, say, on: false, last: {}, chatty: 0 });
    const root = this.root = el('section', null, document.body); root.id = 'closet'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'Lily\'s closet');
    el('h2', null, root, 'Lily\'s closet');
    const tabs = el('div', 'tabs', root); tabs.setAttribute('role', 'tablist');
    this.tabs = TABS.map((t, i) => { const b = button(tabs, t.name, () => this.show(i)); b.setAttribute('role', 'tab'); return b; });
    this.rows = el('div', 'rows', root); this.rows.setAttribute('role', 'tabpanel');
    const acts = el('div', 'acts', root);
    button(acts, 'Done', () => this.close(), 'main'); button(acts, 'Surprise me', () => this.set(TABS[this.tab].swim && !this.shut('swim') ? anySwim(this.done) : { ...anyLook(Math.random, this.bought), ...this.made(), ride: this.look.ride }, 'random')); button(acts, 'Her usual', () => this.set({ ...USUAL, ...this.made() }, 'usual'));
    root.addEventListener('keydown', (e) => { if (e.code !== 'Escape') e.stopPropagation(); });   // the keys work the buttons here, not Lily
    window.addEventListener('keydown', (e) => { if (this.on && e.code === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); this.close(); } }, true);
    const tip = el('p', null, document.body, matchMedia('(hover: hover)').matches ? 'Scroll to zoom in. Drag to turn her and go up and down.' : 'Pinch to zoom in. Drag to turn her and go up and down.'); tip.id = 'closet-tip';
    this.tab = 0;
  }
  open({ onView, onClose, onPose, onFeet } = {}) { this.on = true; this.onFeet = onFeet; this.onPose = onPose; this.pose = POSES[0].id; this.onView = onView; this.onClose = onClose; document.body.classList.add('at-closet'); this.root.classList.add('on'); this.chatty = 0; this.show(0); this.tabs[0].focus({ preventScroll: true }); }
  close() { if (!this.on) return; this.on = false; document.activeElement?.blur(); document.body.classList.remove('at-closet', 'closet-moved'); this.root.classList.remove('on'); this.speak('done'); this.onClose?.(); }
  show(i) { this.tab = i; if (!TABS[i].poses && POSES.find((p) => p.id === this.pose)?.floor) { this.pose = POSES[0].id; this.onPose?.(this.pose); } /* up again to try things on */ this.tabs.forEach((b, n) => b.setAttribute('aria-selected', n === i)); { const b = this.tabs[i], row = b.parentElement; row.scrollLeft = b.offsetLeft - row.offsetLeft - (row.clientWidth - b.offsetWidth) / 2; } this.fill(); this.onView?.(TABS[i].view); }
  /** What there is to say about it, now. */
  lines(about) { return [...(SAYS[about] ?? []), ...(LINES[about] ?? POSES.find((p) => `pose.${p.id}` === about)?.say ?? [])].filter((l) => !l[2] || this.sussy()); }
  /** A word about it: all of them once before one comes again, and never the same twice running. */
  speak(about) {
    const all = this.lines(about); if (!all.length) return; let left = (this.bag[about] ?? []).filter((l) => all.includes(l)); if (!left.length) left = all.filter((l) => l !== this.last[about] || all.length < 2);
    const l = left.splice(Math.floor(Math.random() * left.length), 1)[0]; this.bag[about] = left; this.last[about] = l; this.say(l[0], l[1]);
  }
  /** Still to be found? */
  shut(id) { return LOCKED.has(id) && !this.found(WITH[id]?.[0] ?? id); }
  /** What there is to do for one that is not hers yet, where it is no secret. */
  goal(id) { const e = EGGS[id]; if (e?.sold) return soldAt(e.sold); return e?.deed ? this.left(e.deed) : ''; }
  left([what, n, how, unit]) { return `${how} (${Math.floor(Math.min(n, this.done(what)))} of ${n}${unit ? ` ${unit}` : ''})`; }
  /** In a shop, and not paid for yet? */
  unpaid(key, id) { const it = `${key}.${id}`; return (WOOLLENS.has(it) || HIDDEN.has(it)) && !this.bought(it); }
  /** The swimsuit she has put together: nothing else in the closet undoes it. */
  made() { return Object.fromEntries([...SWIM_KEYS].map((k) => [k, this.look[k]])); }
  /** One of the swimwear maker's: she puts the lot on. A ready-made set brings everything in it; changing the cloth makes it her own. */
  swim(key, id) { const e = toEarn(key, id, this.done); if (e && !this.shut('swim')) return this.speak('earn'); this.set({ ...(key === 'swimset' ? SETS[id]?.look : null), [key]: id, ...(TABS[this.tab].rows[0].key === 'swimset' && key !== 'swimset' ? { swimset: 'own' } : null), costume: 'swim' }, SETS[id] && key === 'swimset' ? id : this.lines(`${key}.${id}`).length ? `${key}.${id}` : undefined, HUED.has(key) ? 'colour' : undefined); }
  /** `about`: what she says something about, now; `later`: only now and then. */
  set(change, about, later = TABS[this.tab].name) {
    if (this.shut(change.costume)) return change.costume === SECRET ? this.speak('locked') : this.say(...EGGS[WITH[change.costume]?.[0] ?? change.costume].hint);
    if (!Object.keys(change).some((k) => UNDER.has(k))) change = { ...change, costume: 'none' };
    const was = LENT[this.look.costume], now = LENT[change.costume]; if ('costume' in change && was !== now) change = { ...Object.fromEntries([...Object.entries(was ?? {}).filter(([k, v]) => this.look[k] === v && USUAL[k] === 'none').map(([k]) => [k, 'none']), ...(now && now.wreath && this.look.wreath === 'none' ? Object.entries(now) : [])]), ...change }; // what comes with a costume goes with it again
    this.look = tidyLook({ ...this.look, ...change }); this.onLook(this.look); this.fill();
    if (about || this.chatty-- <= 0) { this.speak(about ?? later); this.chatty = 3; }
  }
  /** Ears or a tail: he is shown what he has picked. */
  fur(r, id) {
    this.onView?.(r.view); const l = this.look, bare = r.key === 'toenails', shows = bare || (LEGWEAR.includes(r.key) && id !== 'none'), swim = shows && !COSTUMES[l.costume]?.body ? { costume: this.shut('swim') ? 'goddess' : 'swim' } : null, off = bare && (swim?.costume === 'swim' || l.costume === 'swim') && l.swimfeet === 'trainers' ? { swimfeet: 'bare' } : null; // nobody sees them in trousers and boots
    const about = `${r.key}.${id}`; this.set({ ...swim, ...off, [r.key]: id }, this.lines(about).length ? about : bare ? `${r.key}.any` : undefined);
  }
  /** The poses there are (poses.js). */
  poses() {
    const set = el('div', 'poses', this.rows); set.setAttribute('role', 'group'); set.setAttribute('aria-label', 'Poses');
    for (const p of POSES) {
      if (p.lab && !set.querySelector('p')) el('p', null, set, 'Around the lab');
      const b = button(set, p.name, () => { this.pose = p.id; this.onPose?.(p.id); this.speak(`pose.${p.id}`); this.fill(); });
      b.dataset.id = `pose.${p.id}`; b.setAttribute('aria-pressed', this.pose === p.id);
    }
  }
  fill() {
    const was = document.activeElement?.dataset?.id; this.rows.replaceChildren();
    this.root.classList.toggle('posing', !!TABS[this.tab].poses);
    if (TABS[this.tab].poses) this.poses();
    if (TABS[this.tab].swim && this.shut('swim')) el('p', 'first', this.rows, `The maker comes with the ${EGGS.bikini.name.toLowerCase()}. ${this.goal('bikini')}`);
    for (const r of TABS[this.tab].rows) {
      if (r.when && !r.when(this.look)) continue;
      const set = el('div', r.dyes ? 'dyes' : 'styles', this.rows); set.setAttribute('role', 'group'); set.setAttribute('aria-label', r.name);
      const name = el('p', null, set, r.name);
      for (const [id, text, color] of r.dyes ?? r.options) {
        const b = button(set, r.dyes ? '' : r.key === 'costume' && this.shut(id) && !EGGS[id]?.sold ? '???' : text, () => SWIM_KEYS.has(r.key) ? this.swim(r.key, id) : r.view ? this.fur(r, id) : this.set(id === 'santa' ? { hat: id, hatdye: 'cherry' } : { [r.key]: id }, r.key === 'mask' ? 'mask' : id !== 'none' && (r.key === 'costume' || id === 'piggy' || id === 'pig' || id === 'santa') ? id : undefined)), on = this.look[r.key] === id && !(SWIM_KEYS.has(r.key) && this.look.costume !== 'swim'), todo = SWIM_KEYS.has(r.key) && toEarn(r.key, id, this.done);
        if (todo) { b.classList.add('goal', 'unpaid'); el('small', null, b, this.left(todo)); }
        if (this.unpaid(r.key, id)) { b.disabled = true; b.classList.add('unpaid'); el('small', null, b, soldAt(`${r.key}.${id}`)); }
        if (r.key === 'costume' && this.shut(id) && this.goal(id)) { b.classList.add('goal'); el('small', null, b, this.goal(id)); }
        b.dataset.id = `${r.key}.${id}`; b.setAttribute('aria-pressed', on);
        if (r.key === 'board' || (r.key === 'swimset' && SETS[id])) { b.classList.add('deck'); const i = el('i'), art = deckIcon(SETS[r.key === 'swimset' && id]?.deck ?? id); if (art) i.style.backgroundImage = `url(${art})`; b.prepend(i); }
        if (r.dyes) { b.style.setProperty('--c', color ?? (r.key === 'hair' ? '#4a2c1c' : r.key === 'toenails' ? '#e2ab98' : '#24242a')); b.title = text; b.setAttribute('aria-label', text); if (on) el('span', null, name, text); }
      }
    }
    if (this.onFeet && !TABS[this.tab].poses) { const set = el('div', 'styles', this.rows); button(set, 'Her feet, close up', () => this.onFeet()).dataset.id = 'feet.close'; }
    if (was) this.rows.querySelector(`[data-id="${was}"]`)?.focus({ preventScroll: true });
  }
}
