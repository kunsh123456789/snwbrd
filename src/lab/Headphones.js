const el = (tag, cls, parent, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; parent?.append(e); return e; };

/** What is in her headphones, at the top on the right: all the time while she walks about, and for a moment with each new song while she rides. */
export class Headphones {
  constructor(box) {
    this.box = box; this.left = 0; const r = this.root = el('div', null, document.body); r.id = 'headphones'; r.setAttribute('role', 'status');
    const line = el('div', 'song', r); this.bars = el('i', null, line); for (let i = 0; i < 3; i++) el('u', null, this.bars); this.name = el('b', null, line); const k = this.keys = el('span', null, r); el('kbd', null, k, 'H'); k.append('next, hold for the iPod');
  }
  /** What the key is for, when there is nothing on it could skip. */
  tell() { this.told = 3; this.name.textContent = 'Lily\u2019s iPod'; }
  /** `foot`: she walks, so it stays; what the key does goes away again. */
  update(dt, outside, foot = false) {
    if (outside && !this.out) this.box.outside(); this.out = outside;
    const song = outside && this.box.worn && this.box.playing ? this.box.song : null;
    if (song !== this.was) { this.was = song; this.left = song ? 6 : 0; if (song) this.name.textContent = song.name; }
    this.left -= dt; this.told = (this.told ?? 0) - dt; const fresh = this.told > 0 || (!!song && this.left > 0); this.root.classList.toggle('on', fresh || (!!song && foot)); this.root.classList.toggle('brief', !fresh); this.bars.hidden = !song;
  }
}
