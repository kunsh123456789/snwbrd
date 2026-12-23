import './jukebox.css';

const el = (tag, cls, parent, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; parent?.append(e); return e; };
const button = (parent, text, click, cls) => { const b = el('button', cls, parent, text); b.type = 'button'; b.addEventListener('click', () => click(b)); return b; };
const ICONS = {
  back: '<path d="M4 4h3.6v7L20 3.6v16.8L7.6 13v7H4z"/>', next: '<path d="M20 4h-3.6v7L4 3.6v16.8L16.4 13v7H20z"/>',
  play: '<path d="M5 2.6 21.4 12 5 21.4z"/>', pause: '<path d="M4.6 3h5.2v18H4.6zM14.2 3h5.2v18h-5.2z"/>',
  heart: '<path class="shape" d="M12 20.4 3.9 12.3a5 5 0 0 1 7.1-7.1l1 1 1-1a5 5 0 0 1 7.1 7.1z"/>',
  ear: '<path class="line" d="M4 15v-3a8 8 0 0 1 16 0v3"/><path class="shape" d="M3.4 13.6h4.2v6.8H5.2a1.8 1.8 0 0 1-1.8-1.8zM20.6 13.6h-4.2v6.8h2.4a1.8 1.8 0 0 0 1.8-1.8z"/>',
  ban: '<path class="line" d="M12 3.4a8.6 8.6 0 1 0 0 17.2 8.6 8.6 0 0 0 0-17.2zM6 6l12 12"/>',
  loop: '<path class="line" d="M4 11.5V10a4 4 0 0 1 4-4h11M15.6 2.4 19.4 6l-3.8 3.6M20 12.5V14a4 4 0 0 1-4 4H5M8.4 21.6 4.6 18l3.8-3.6"/>',
  grip: '<path d="M4 6h16v2.4H4zM4 10.8h16v2.4H4zM4 15.6h16V18H4z"/>', out: '<path class="line" d="m6 6 12 12M18 6 6 18"/>',
};
const icon = (parent, name, label, click, cls = '') => { const b = button(parent, undefined, click, `icon ${cls}`); draw(b, name); b.setAttribute('aria-label', label); b.title = label; return b; };
const draw = (b, name) => { if (b.drawn !== name) { b.drawn = name; b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`; } };
const press = (b, yes) => { if (b.getAttribute('aria-pressed') !== String(yes)) b.setAttribute('aria-pressed', yes); };
const call = (b, label) => { if (b.title !== label) { b.title = label; b.setAttribute('aria-label', label); } };
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const TABS = [['all', 'Records'], ['favs', 'Favourites'], ['queue', 'Headphones']], NONE = { favs: 'Press the heart on a record and it is kept here.', queue: 'Press the headphones on a record to take it up the mountain.' };
const REST = 14; // s without a touch, while something plays, until everything but the room goes away

/** The front of the jukebox: what is on it, what is playing, what you like, what goes in the headphones, and a way to have nothing on the screen but the fire. */
export class JukeboxUI {
  /** `box`: a Jukebox. `onRest(yes)`: only listening, or back at the list. `onClose()`. */
  constructor(box, { onRest, onClose, onPress }) {
    Object.assign(this, { box, onRest, onClose, onPress, on: false, resting: false, idle: 0, tab: 'all' });
    const root = this.root = el('section', null, document.body); root.id = 'jukebox'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'Jukebox');
    el('h2', null, root, 'Jukebox');
    const now = el('div', 'now', root); this.name = el('b', null, now); this.by = el('span', null, now);
    const line = el('div', 'line', root); this.at = el('span', null, line, '0:00'); this.seek = el('input', null, line); this.seek.type = 'range'; this.seek.min = 0; this.seek.max = 1000; this.seek.value = 0; this.seek.setAttribute('aria-label', 'Place in the song'); this.end = el('span', null, line, '0:00');
    this.seek.addEventListener('input', () => { this.pulled = 0.4; box.seek(this.seek.value / 1000); });
    const mine = (which) => () => this.do(() => box.song && this.toggle(which, box.song.id));
    const keys = el('div', 'keys', root); this.like = icon(keys, 'heart', 'Favourite', mine('favs'), 'heart'); icon(keys, 'back', 'Back', () => this.do(() => box.step(-1))); this.go = icon(keys, 'play', 'Play', () => this.do(() => box.toggle()), 'go'); icon(keys, 'next', 'Next', () => this.do(() => box.step(1))); this.ear = icon(keys, 'ear', 'Add to headphones', mine('queue'));
    const tabs = el('div', 'tabs', root); tabs.setAttribute('role', 'tablist'); this.tabs = TABS.map(([id, name]) => { const b = button(tabs, name, () => this.do(() => this.show(id))); b.setAttribute('role', 'tab'); return b; });
    this.loop = button(root, undefined, () => this.do(() => box.shelf.again()), 'loop'); this.loop.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS.loop}</svg>`; el('span', null, this.loop, 'Loop this song');
    this.list = el('ol', null, root); this.none = el('p', 'none', root);
    const acts = el('div', 'acts', root); this.rest = button(acts, 'Just listen', () => this.listen(true), 'main'); const file = el('input', null, acts); file.type = 'file'; file.accept = 'audio/*,.mp3,.m4a,.ogg,.wav,.flac'; file.multiple = true; file.hidden = true; button(acts, 'Add your own', () => file.click()); button(acts, 'Close', () => this.close());
    file.addEventListener('change', () => { if (box.add(file.files)) { this.show('all'); this.list.lastElementChild.scrollIntoView({ block: 'nearest' }); } file.value = ''; });
    this.fill();
    root.addEventListener('keydown', (e) => { if (e.code !== 'Escape') e.stopPropagation(); }); // the keys work the buttons here, not the room
    window.addEventListener('keydown', (e) => { if (!this.on) return; if (this.resting) { e.stopImmediatePropagation(); e.preventDefault(); this.listen(false); } else if (e.code === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); this.close(); } this.idle = 0; }, true);
    window.addEventListener('pointermove', (e) => { if (this.on && Math.abs(e.movementX) + Math.abs(e.movementY) > 2) this.wake(); }); window.addEventListener('pointerdown', () => this.on && this.wake(), true); root.addEventListener('scroll', () => { this.idle = 0; }, true);
  }
  do(f) { this.onPress(); f(); }
  show(tab) { this.tab = tab; this.fill(); this.list.scrollTop = 0; }
  /** Liked or not, in the headphones or not. A list that it is no longer in closes up, and the next one along has the focus. */
  toggle(which, id, row = null) {
    if (which === 'queue') this.box.pocket(id); else if (which === 'banned') this.box.ban(id); else this.box.shelf.toggle(which, id);
    if (this.tab !== which) return this.count();
    const n = row ? this.rows.findIndex((r) => r.id === id) : -1; this.fill(); if (n >= 0) (this.rows[Math.min(n, this.rows.length - 1)]?.last ?? this.tabs[TABS.findIndex(([t]) => t === which)]).focus({ preventScroll: true });
  }
  count() {
    const { queue, favs } = this.box.shelf; this.tabs.forEach((b, i) => { const [id, name] = TABS[i], n = { queue, favs }[id]?.length; b.textContent = name; if (n) el('sup', null, b, String(n)); b.setAttribute('aria-selected', id === this.tab); });
  }
  fill() {
    const { box, tab } = this, { shelf } = box, ids = tab === 'all' ? shelf.ids : shelf[tab], q = tab === 'queue'; this.drop?.(); this.count(); this.list.replaceChildren(); this.list.classList.toggle('queue', q); this.loop.hidden = !q || !ids.length;
    this.none.textContent = NONE[tab] ?? ''; this.none.hidden = this.list.hidden = false; this.none.hidden = !!ids.length; this.list.hidden = !ids.length;
    this.rows = ids.map((id, n) => {
      const i = shelf.ids.indexOf(id), s = box.songs[i], li = el('li', null, this.list), r = { id, li };
      if (q) { r.grip = icon(li, 'grip', `Move ${s.name}: drag it, or the up and down keys`, () => {}, 'grip'); this.drag(r); }
      const b = r.b = button(li, undefined, () => this.do(() => box.play(i, tab)), 'row'); el('i', null, b, q ? String(n + 1) : `${'ABCDEFGHJKLMNP'[Math.floor(i / 3) % 14]}${(i % 3) + 1}`); const t = el('span', null, b); el('b', null, t, s.name); el('small', null, t, s.by);
      if (q) r.last = icon(li, 'out', `Take ${s.name} out of the headphones`, () => this.do(() => this.toggle('queue', id, li)));
      else { r.ban = icon(li, 'ban', '', () => this.do(() => this.toggle('banned', id, li)), 'ban'); r.heart = icon(li, 'heart', 'Favourite', () => this.do(() => this.toggle('favs', id, li)), 'heart'); r.ear = icon(li, 'ear', 'Add to headphones', () => this.do(() => this.toggle('queue', id, li))); r.last = r.heart; }
      return r;
    });
  }
  /** A row of the queue by its handle: it goes with the hand, and the others make way. */
  drag(r) {
    const { list } = this, move = (to) => { const from = this.rows.indexOf(r); if (!this.box.shelf.move(from, to)) return; this.fill(); };
    r.grip.addEventListener('keydown', (e) => { const way = { ArrowUp: -1, ArrowDown: 1 }[e.code]; if (!way) return; e.preventDefault(); move(this.rows.indexOf(r) + way); const now = this.rows.find((x) => x.id === r.id); now.grip.focus(); now.li.scrollIntoView({ block: 'nearest' }); });
    r.grip.addEventListener('pointerdown', (e) => {
      if (e.button || this.drop) return; e.preventDefault(); r.grip.focus({ preventScroll: true });
      let y = e.clientY, frame = 0, held = true; const hold = y - r.li.getBoundingClientRect().top; r.li.classList.add('held');
      const follow = () => { // every frame, for the list may be rolling under it
        if (!held) return;
        const box = list.getBoundingClientRect(), edge = 36; list.scrollTop += y < box.top + edge ? -6 : y > box.bottom - edge ? 6 : 0; this.idle = 0;
        r.li.style.translate = 'none'; const mid = y - hold + r.li.offsetHeight / 2; let before = null;
        for (const li of list.children) if (li !== r.li) { const b = li.getBoundingClientRect(); if (mid < b.top + b.height / 2) { before = li; break; } }
        if (r.li.nextElementSibling !== before) list.insertBefore(r.li, before);
        const low = box.top, high = box.bottom - r.li.offsetHeight; r.li.style.translate = `0 ${Math.max(low, Math.min(high, y - hold)) - r.li.getBoundingClientRect().top}px`; frame = requestAnimationFrame(follow);
      };
      const go = (m) => { if (m.pointerId === e.pointerId) y = m.clientY; }, end = (u) => { if (u.pointerId === e.pointerId) this.drop(true); };
      this.drop = (kept) => { this.drop = null; held = false; cancelAnimationFrame(frame); window.removeEventListener('pointermove', go); window.removeEventListener('pointerup', end); window.removeEventListener('pointercancel', end); const to = [...list.children].indexOf(r.li); r.li.classList.remove('held'); r.li.style.translate = ''; if (kept) { this.onPress(); move(to); this.rows.find((x) => x.id === r.id)?.grip.focus({ preventScroll: true }); } };
      window.addEventListener('pointermove', go); window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end); follow();
    });
  }
  open() { if (this.on) return; this.on = true; this.idle = 0; this.fill(); document.body.classList.add('at-jukebox'); this.root.classList.add('on'); this.go.focus({ preventScroll: true }); }
  close() { if (!this.on) return; this.drop?.(true); this.listen(false); this.on = false; document.activeElement?.blur(); document.body.classList.remove('at-jukebox'); this.root.classList.remove('on'); this.onClose(); }
  listen(yes) { this.idle = 0; if (yes === this.resting) return; if (yes && !this.box.playing) this.do(() => this.box.play()); this.resting = yes; this.since = performance.now(); document.body.classList.toggle('just-listening', yes); this.root.inert = yes; this.onRest(yes); }
  /** Moved or touched. The click that started it, and a hand coming to rest, do not count. */
  wake() { this.idle = 0; if (this.resting && performance.now() - this.since > 900) this.listen(false); }

  update(dt) {
    if (!this.on) return; const b = this.box, s = b.song, put = (e, t) => { if (e.textContent !== t) e.textContent = t; }, liked = (id) => b.shelf.favs.includes(id), worn = (id) => b.shelf.queue.includes(id);
    const mark = (h, e, id) => { press(h, liked(id)); call(h, liked(id) ? 'Take out of favourites' : 'Add to favourites'); press(e, worn(id)); call(e, worn(id) ? 'Take out of headphones' : 'Add to headphones'); };
    put(this.name, s ? s.name : 'Pick a record'); put(this.by, b.broken ? 'This one won\'t play here' : s ? s.by : 'It\'s free. For you.'); draw(this.go, b.playing ? 'pause' : 'play'); call(this.go, b.playing ? 'Pause' : 'Play');
    press(this.loop, b.shelf.loop); mark(this.like, this.ear, s?.id); this.like.disabled = this.ear.disabled = !s;
    put(this.at, clock(b.time)); put(this.end, clock(b.long)); if ((this.pulled = Math.max(0, (this.pulled ?? 0) - dt)) === 0) this.seek.value = b.long ? 1000 * b.time / b.long : 0; this.seek.style.setProperty('--u', `${this.seek.value / 10}%`);
    for (const r of this.rows) { const on = r.id === s?.id; press(r.b, on); r.li.classList.toggle('playing', on); const not = b.shelf.banned.includes(r.id); r.li.classList.toggle('banned', not); if (r.heart) { mark(r.heart, r.ear, r.id); press(r.ban, not); call(r.ban, not ? 'Never plays by itself: allow it again' : 'Don\'t play this one'); } }
    if (b.playing && !this.resting && (this.idle += dt) > REST) this.listen(true);
  }
}
