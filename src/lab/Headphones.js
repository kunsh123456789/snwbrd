const el = (tag, cls, parent, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; parent?.append(e); return e; };

/** What is in her headphones, said for a moment in the corner when you go outside with a record on, and with each new one. */
export class Headphones {
  constructor(box) {
    this.box = box; this.left = 0; const r = this.root = el('p', null, document.body); r.id = 'headphones'; r.setAttribute('role', 'status');
    this.name = el('b', null, r); const k = el('span', null, r); el('kbd', null, k, 'H'); k.append('next, hold for the iPod');
  }
  /** What the key is for, when there is nothing on it could skip. */
  tell() { this.told = 3; this.name.textContent = 'Lily\u2019s iPod'; }
  update(dt, outside) {
    if (outside && !this.out) this.box.outside(); this.out = outside;
    const song = outside && this.box.worn && this.box.playing ? this.box.song : null;
    if (song !== this.was) { this.was = song; this.left = song ? 6 : 0; if (song) this.name.textContent = song.name; }
    this.left -= dt; this.told = (this.told ?? 0) - dt; this.root.classList.toggle('on', this.told > 0 || (!!song && this.left > 0));
  }
}
