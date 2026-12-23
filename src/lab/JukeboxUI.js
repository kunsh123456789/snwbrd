import './jukebox.css';

const el = (tag, cls, parent, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; parent?.append(e); return e; };
const button = (parent, text, click, cls) => { const b = el('button', cls, parent, text); b.type = 'button'; b.addEventListener('click', () => click(b)); return b; };
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const REST = 14; // s without a touch, while something plays, until everything but the room goes away

/** The front of the jukebox: what is on it, what is playing, and a way to have nothing on the screen but the fire. */
export class JukeboxUI {
  /** `box`: a Jukebox. `onRest(yes)`: only listening, or back at the list. `onClose()`. */
  constructor(box, { onRest, onClose, onPress }) {
    Object.assign(this, { box, onRest, onClose, onPress, on: false, resting: false, idle: 0 });
    const root = this.root = el('section', null, document.body); root.id = 'jukebox'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'Jukebox');
    el('h2', null, root, 'Jukebox');
    const now = el('div', 'now', root); this.name = el('b', null, now); this.by = el('span', null, now);
    const line = el('div', 'line', root); this.at = el('span', null, line, '0:00'); this.seek = el('input', null, line); this.seek.type = 'range'; this.seek.min = 0; this.seek.max = 1000; this.seek.value = 0; this.seek.setAttribute('aria-label', 'Place in the song'); this.end = el('span', null, line, '0:00');
    this.seek.addEventListener('input', () => { this.pulled = 0.4; box.seek(this.seek.value / 1000); });
    const keys = el('div', 'keys', root); button(keys, 'Back', () => this.do(() => box.step(-1))); this.go = button(keys, 'Play', () => this.do(() => box.toggle())); button(keys, 'Next', () => this.do(() => box.step(1)));
    this.ear = button(keys, 'Add to headphones', () => this.do(() => box.wear()), 'ear');
    this.list = el('ol', null, root);
    const acts = el('div', 'acts', root); this.rest = button(acts, 'Just listen', () => this.listen(true), 'main'); const file = el('input', null, acts); file.type = 'file'; file.accept = 'audio/*,.mp3,.m4a,.ogg,.wav,.flac'; file.multiple = true; file.hidden = true; button(acts, 'Add your own', () => file.click()); button(acts, 'Close', () => this.close());
    file.addEventListener('change', () => { if (box.add(file.files)) { this.fill(); this.list.lastElementChild.scrollIntoView({ block: 'nearest' }); } file.value = ''; });
    this.fill();
    root.addEventListener('keydown', (e) => { if (e.code !== 'Escape') e.stopPropagation(); }); // the keys work the buttons here, not the room
    window.addEventListener('keydown', (e) => { if (!this.on) return; if (this.resting) { e.stopImmediatePropagation(); e.preventDefault(); this.listen(false); } else if (e.code === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); this.close(); } this.idle = 0; }, true);
    window.addEventListener('pointermove', (e) => { if (this.on && Math.abs(e.movementX) + Math.abs(e.movementY) > 2) this.wake(); }); window.addEventListener('pointerdown', () => this.on && this.wake(), true); root.addEventListener('scroll', () => { this.idle = 0; }, true);
  }
  do(f) { this.onPress(); f(); }
  fill() {
    this.list.replaceChildren(); this.rows = this.box.songs.map((s, i) => { const b = button(el('li', null, this.list), undefined, () => this.do(() => this.box.play(i))); el('i', null, b, `${'ABCDEFGHJKLMNP'[Math.floor(i / 3) % 14]}${(i % 3) + 1}`); const t = el('span', null, b); el('b', null, t, s.name); el('small', null, t, s.by); return b; });
  }
  open() { if (this.on) return; this.on = true; this.idle = 0; document.body.classList.add('at-jukebox'); this.root.classList.add('on'); this.go.focus({ preventScroll: true }); }
  close() { if (!this.on) return; this.listen(false); this.on = false; document.activeElement?.blur(); document.body.classList.remove('at-jukebox'); this.root.classList.remove('on'); this.onClose(); }
  listen(yes) { this.idle = 0; if (yes === this.resting) return; if (yes && !this.box.playing) this.do(() => this.box.play()); this.resting = yes; this.since = performance.now(); document.body.classList.toggle('just-listening', yes); this.root.inert = yes; this.onRest(yes); }
  /** Moved or touched. The click that started it, and a hand coming to rest, do not count. */
  wake() { this.idle = 0; if (this.resting && performance.now() - this.since > 900) this.listen(false); }

  update(dt) {
    if (!this.on) return; const b = this.box, s = b.song, put = (e, t) => { if (e.textContent !== t) e.textContent = t; };
    put(this.name, s ? s.name : 'Pick a record'); put(this.by, b.broken ? 'This one won\'t play here' : s ? s.by : 'It\'s free. For you.'); put(this.go, b.playing ? 'Pause' : 'Play');
    put(this.ear, b.worn ? 'In your headphones' : 'Add to headphones'); if (this.ear.getAttribute('aria-pressed') !== String(b.worn)) this.ear.setAttribute('aria-pressed', b.worn);
    put(this.at, clock(b.time)); put(this.end, clock(b.long)); if ((this.pulled = Math.max(0, (this.pulled ?? 0) - dt)) === 0) this.seek.value = b.long ? 1000 * b.time / b.long : 0; this.seek.style.setProperty('--u', `${this.seek.value / 10}%`);
    this.rows.forEach((r, i) => { const on = String(i === b.i); if (r.getAttribute('aria-pressed') !== on) r.setAttribute('aria-pressed', on); });
    if (b.playing && !this.resting && (this.idle += dt) > REST) this.listen(true);
  }
}
