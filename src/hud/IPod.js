import { el, button, icon, draw, press, call, clock, dragging } from '../lab/bits.js';
import './ipod.css';

const TABS = [['queue', 'Up next'], ['all', 'All songs'], ['favs', 'Favourites']];
const NONE = { queue: 'Nothing lined up. Add songs with the plus, or shuffle all of them.', favs: 'Press the heart while a song plays and it is kept here.' };
const BARS = 13, TURN = 0.7; // how much louder one whole turn of the wheel makes it

/** How far a finger has gone round a wheel, in turns, from one place to the next. The short way round. */
export const turned = (ax, ay, bx, by) => { const d = (Math.atan2(by, bx) - Math.atan2(ay, ax)) / (2 * Math.PI); return d - Math.round(d); };

/**
 * H held down, or tapped. `tick(down, dt)` every frame says 'tap' when it is let go early and 'hold' once when it is not. After a hold nothing more comes until it is let go.
 */
export class Held {
  constructor(long = 0.28) { this.long = long; this.t = -1; }
  tick(hit, down, dt) {
    if (this.t === Infinity) { if (!down) this.t = -1; return null; }
    if (hit && this.t < 0) this.t = 0; if (this.t < 0) return null;
    if (!down) { this.t = -1; return 'tap'; }
    if ((this.t += dt) < this.long) return null; this.t = Infinity; return 'hold';
  }
}

/** Lily's iPod: what is on, what comes next, and every record there is. The game waits meanwhile and the music does not. */
export class IPod {
  /** `box`: a Jukebox. `volume()`, `onVolume(v)`: 0 to 1. `onClose(click)`: whether the mouse did it. */
  constructor(box, { volume, onVolume, bop, onBop, muffle, onMuffle, onPress, onClose, calm = () => false }) {
    Object.assign(this, { box, volume, onVolume, bop, onBop, muffle, onMuffle, onPress, onClose, calm, on: false, tab: 'queue', rows: [] });
    const root = this.root = el('section', null, document.body); root.id = 'ipod'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'Lily\'s iPod'); root.inert = true;
    const body = el('div', 'body', root), screen = el('div', 'screen', body), top = el('p', 'top', screen); this.state = el('span', null, top); this.place = el('span', null, top);
    const now = el('div', 'now', screen); this.art = button(now, undefined, () => this.do(() => this.grow(!root.classList.contains('grown'))), 'art'); this.pic = el('img', null, this.art); this.pic.alt = ''; this.art.hidden = true; const words = el('div', null, now);
    this.name = el('b', null, words); this.name.setAttribute('role', 'status'); this.bars = el('div', 'bars', words); this.bars.setAttribute('aria-hidden', 'true'); for (let i = 0; i < BARS; i++) el('i', null, this.bars);
    const range = (parent, label, go) => { const r = el('input', null, parent); r.type = 'range'; r.min = 0; r.max = 1000; r.setAttribute('aria-label', label); r.addEventListener('input', () => go(r.value / 1000)); return r; };
    const line = el('div', 'line', screen); this.at = el('span', null, line, '0:00'); this.seek = range(line, 'Place in the song', (u) => { this.pulled = 0.4; box.seek(u); }); this.end = el('span', null, line, '0:00');
    const vol = el('div', 'line', screen), v = el('span', 'sign', vol); draw(v, 'loud'); this.vol = range(vol, 'Volume', (u) => this.loud(u)); this.level = el('span', null, vol);
    const flip = (name, title, go) => { const b = button(screen, name, () => this.do(go), 'flip'); el('i', null, b); b.title = title; return b; };
    this.bopping = flip('Bop to the beat', 'Trees and signs bop along with the music', () => onBop(!bop())); this.dull = flip('Muffle in the air', 'The higher the jump, the more muffled the music', () => onMuffle(!muffle()));

    const wheel = this.wheel = el('div', 'wheel', body); wheel.title = 'Turn it for the volume'; const at = (cls, sign, label, go) => icon(wheel, sign, label, () => { if (!this.spun) this.do(go); }, cls);
    this.loop = at('up', 'loop', 'Loop this song', () => box.shelf.again()); at('left', 'back', 'Back', () => box.step(-1)); at('right', 'next', 'Next song', () => this.skip()); this.like = at('low', 'heart', 'Favourite', () => { if (box.song) { box.shelf.toggle('favs', box.song.id); if (this.tab === 'favs') this.fill(); else this.count(); } }); this.go = at('mid', 'play', 'Play', () => box.flip());
    wheel.addEventListener('pointerdown', (e) => this.spin(e)); wheel.addEventListener('wheel', (e) => { e.preventDefault(); this.loud(this.volume() - Math.sign(e.deltaY) * 0.04); }, { passive: false });
    el('p', 'tape', body, 'Lily\u2019s. Ask nicely.');

    const shelf = this.shelf = el('div', 'shelf', root), tabs = el('div', 'tabs', shelf); tabs.setAttribute('role', 'tablist'); this.tabs = TABS.map(([id]) => { const b = button(tabs, undefined, () => this.do(() => this.show(id))); b.setAttribute('role', 'tab'); return b; });
    this.list = el('ol', null, shelf); this.none = el('p', 'none', shelf);
    const acts = el('div', 'acts', shelf); this.mix = button(acts, 'Shuffle', () => this.do(() => { box.mix(); this.show('queue'); })); this.wipe = button(acts, 'Clear', () => this.do(() => { box.empty(); this.fill(); this.mix.focus({ preventScroll: true }); }));
    const file = el('input', null, acts); file.type = 'file'; file.accept = 'audio/*,.mp3,.m4a,.ogg,.wav,.flac'; file.multiple = true; file.hidden = true; button(acts, 'Add your own', () => file.click());
    file.addEventListener('change', () => { const from = box.songs.length; if (box.add(file.files)) { box.wear(true); for (const s of box.songs.slice(from)) box.shelf.put(s.id); box.from = 'queue'; this.show('queue'); this.list.lastElementChild.scrollIntoView({ block: 'nearest' }); } file.value = ''; });
    this.off = button(acts, 'Headphones off', () => this.do(() => { box.pause(); box.wear(false); })); button(acts, 'Close', () => this.close(true), 'close');

    root.addEventListener('pointerdown', (e) => { if (e.target === root) this.close(true); });
    root.addEventListener('keydown', (e) => e.stopPropagation()); // the keys work the buttons here, not her
    window.addEventListener('keydown', (e) => this.key(e), true);
  }
  do(f) { this.onPress(); f(); }
  key(e) {
    if (!this.on || e.ctrlKey || e.metaKey || e.altKey) return; const stop = () => { e.stopImmediatePropagation(); e.preventDefault(); };
    if (e.code === 'Escape' && this.root.classList.contains('grown')) { stop(); this.grow(false); return; }
    if (e.code === 'KeyH' || e.code === 'Escape') { stop(); if (!e.repeat) this.close(false); return; }        // H is still down when it opens, and repeats
    const t = e.target.closest?.('input, .grip'), way = { ArrowLeft: -1, ArrowRight: 1 }[e.code], loud = { ArrowUp: 1, ArrowDown: -1 }[e.code]; if (t) return;
    if (way) { stop(); if (!e.repeat) this.do(() => (way > 0 ? this.skip() : this.box.step(-1))); } else if (loud) { stop(); this.loud(this.volume() + loud * 0.05); } else if (e.code === 'Space' && !e.target.closest?.('button')) { stop(); if (!e.repeat) this.do(() => this.box.flip()); }
  }
  /** The next one, which also starts it if nothing was on. */
  skip() { this.box.wear(true); this.box.step(1); }
  loud(v) { this.onVolume(Math.round(Math.min(1, Math.max(0, v)) * 100) / 100); }
  /** A thumb round the wheel. Under it are buttons: they are pressed only if it has not gone anywhere. */
  spin(e) {
    if (e.button) return; this.spun = false; const r = this.wheel.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2; let x = e.clientX - cx, y = e.clientY - cy, sum = 0, v = this.volume();
    const go = (m) => { if (m.pointerId !== e.pointerId) return; const nx = m.clientX - cx, ny = m.clientY - cy; if (Math.hypot(nx, ny) > r.width * 0.12) { sum += turned(x, y, nx, ny); x = nx; y = ny; } if (Math.abs(sum) > 0.03) this.spun = true; if (this.spun) { this.wheel.style.setProperty('--turn', `${sum}turn`); this.loud(v + sum * TURN); } };
    const end = (m) => { if (m.pointerId !== e.pointerId) return; window.removeEventListener('pointermove', go); window.removeEventListener('pointerup', end); window.removeEventListener('pointercancel', end); setTimeout(() => { this.spun = false; }); };
    window.addEventListener('pointermove', go); window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);
  }

  /** The cover of what is on, as big as the iPod is wide, or small again. */
  grow(big) { this.root.classList.toggle('grown', big); call(this.art, big ? 'Make the cover small again' : 'See the whole cover'); this.art.setAttribute('aria-expanded', big); }
  show(tab) { this.tab = tab; this.fill(); this.list.scrollTop = 0; }
  count() {
    const { queue, favs } = this.box.shelf; this.tabs.forEach((b, i) => { const [id, name] = TABS[i], n = { queue, favs }[id]?.length; b.textContent = name; if (n) el('sup', null, b, String(n)); b.setAttribute('aria-selected', id === this.tab); });
    this.mix.textContent = queue.length ? 'Shuffle' : 'Shuffle all'; this.wipe.hidden = this.tab !== 'queue' || !queue.length;
  }
  /** The list anew. The row and the button that had the focus have it still, or those that took their place. */
  fill() {
    const { box, tab, list } = this, { shelf } = box, ids = tab === 'all' ? shelf.ids : shelf[tab], q = tab === 'queue', top = list.scrollTop, was = this.rows.findIndex((r) => r.li.contains(document.activeElement)), kind = document.activeElement?.dataset?.do; this.drop?.();
    this.count(); list.replaceChildren(); this.none.textContent = NONE[tab] ?? ''; this.none.hidden = !!ids.length; list.hidden = !ids.length;
    this.rows = ids.map((id, n) => {
      const s = box.songs[shelf.ids.indexOf(id)], li = el('li', null, list), r = { id, li }, sign = (what, name, label, go) => { const b = icon(li, name, label, () => this.do(go), what); b.dataset.do = what; return b; };
      if (q) { r.grip = sign('grip', 'grip', `Move ${s.name}: drag it, or the up and down keys`, () => {}); dragging(this, r); }
      r.b = button(li, undefined, () => this.do(() => { box.now(id); this.fill(); }), 'row'); r.b.dataset.do = 'row'; el('i', null, r.b, String(n + 1)); el('b', null, r.b, s.name); if (s.cover) { const c = el('img', null, r.b); c.loading = 'lazy'; c.alt = ''; c.src = s.cover; }
      if (q) sign('out', 'out', `Take ${s.name} out of the queue`, () => { box.drop(id); this.fill(); });
      else { sign('soon', 'soon', `Play ${s.name} next`, () => { box.later(id, true); this.count(); }); r.add = sign('add', 'add', '', () => { if (shelf.queue.includes(id)) box.drop(id); else box.later(id); this.count(); }); }
      return r;
    });
    list.scrollTop = top; if (was >= 0) (this.rows[Math.min(was, this.rows.length - 1)]?.li.querySelector(`[data-do="${kind}"]`) ?? this.go).focus({ preventScroll: true });
  }

  open() { if (this.on) return; this.on = true; this.root.inert = false; this.show(this.box.shelf.queue.length ? 'queue' : 'all'); this.root.classList.add('on'); document.body.classList.add('at-ipod'); this.go.focus({ preventScroll: true }); this.update(0); this.rows.find((r) => r.id === this.box.song?.id)?.li.scrollIntoView({ block: 'center' }); }
  close(click = false) { if (!this.on) return; this.grow(false); this.drop?.(true); this.on = false; this.root.inert = true; document.activeElement?.blur(); this.root.classList.remove('on'); document.body.classList.remove('at-ipod'); this.onClose(click); }

  update(dt) {
    if (!this.on) return; const b = this.box, s = b.song, { queue, favs, loop } = b.shelf, put = (e, t) => { if (e.textContent !== t) e.textContent = t; }, n = s ? queue.indexOf(s.id) : -1, v = this.volume();
    put(this.state, b.broken ? 'Won\'t play here' : b.heard ? 'Now playing' : s ? 'Paused' : 'Hello, piggy'); put(this.place, n >= 0 ? `${n + 1} of ${queue.length}` : ''); put(this.name, s ? s.name : 'Pick a song');
    if (this.shown !== s?.cover) { this.shown = s?.cover; this.art.hidden = !this.shown; this.grow(false); if (this.shown) this.pic.src = this.shown; }
    draw(this.go, b.heard ? 'pause' : 'play'); call(this.go, b.heard ? 'Pause' : 'Play'); press(this.loop, loop); press(this.like, !!s && favs.includes(s.id)); this.like.disabled = !s; this.off.hidden = !b.worn;
    put(this.at, clock(b.time)); put(this.end, clock(b.long)); if ((this.pulled = Math.max(0, (this.pulled ?? 0) - dt)) === 0) this.seek.value = b.long ? 1000 * b.time / b.long : 0; this.seek.style.setProperty('--u', `${this.seek.value / 10}%`);
    press(this.dull, this.muffle()); press(this.bopping, this.bop()); this.bopping.hidden = this.calm(); // with less motion asked for nothing bops
    this.vol.value = 1000 * v; this.vol.style.setProperty('--u', `${100 * v}%`); put(this.level, String(Math.round(100 * v)));
    const still = this.calm(), k = 1 - Math.exp(-16 * dt); [...this.bars.children].forEach((e, i) => { const w = !b.heard || !b.bins ? 0.06 : still ? 0.5 : 0.06 + 0.94 * (b.bins[1 + Math.round(i ** 1.6 * 1.7)] ?? 0) / 255; e.h = (e.h ?? 0.06) + (w - (e.h ?? 0.06)) * k; e.style.scale = `1 ${e.h.toFixed(3)}`; });
    for (const r of this.rows) { const on = r.id === s?.id; r.li.classList.toggle('playing', on); r.b.setAttribute('aria-current', on); if (r.add) { const into = queue.includes(r.id); draw(r.add, into ? 'tick' : 'add'); press(r.add, into); call(r.add, into ? 'Take out of the queue' : 'Add to the queue'); } }
  }
}
