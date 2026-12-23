/** Which records you like, which you never want to hear, and which are in the headphones and in what order. Only their ids; knows nothing about sound or the page. */
export class Shelf {
  constructor(ids = []) { this.ids = ids; this.favs = []; this.banned = []; this.queue = []; this.loop = false; this.onChange = () => {}; }
  /** What is played one after the other: `all` of the jukebox, `favs` or `queue`. An empty one gives way to them all. */
  list(from) { return from !== 'all' && this[from]?.length ? this[from] : this.ids; }
  /** The one `way` places on from `id`, round and round. From one that is not in there: the first, or the last. Those you never want to hear are passed over; null if there is nothing else. */
  next(from, id, way = 1) { const l = this.list(from), n = l.length, i = l.indexOf(id), start = i < 0 ? (way > 0 ? -1 : n) : i; for (let k = 1; k <= n; k++) { const at = l[(((start + way * k) % n) + n) % n]; if (!this.banned.includes(at)) return at; } return null; }
  toggle(which, id) { const l = this[which], i = l.indexOf(id); if (i < 0) l.push(id); else l.splice(i, 1); this.onChange(); return i < 0; }
  /** The same song over and over, or on to the next. */
  again() { this.loop = !this.loop; this.onChange(); }
  /** Somewhere else in the queue. */
  move(from, to) { const q = this.queue; to = Math.max(0, Math.min(q.length - 1, to)); if (!(from in q) || from === to) return false; q.splice(to, 0, ...q.splice(from, 1)); this.onChange(); return true; }
  /** Into the queue, or from where it is in there to another place in it, so that it comes straight after `after`; without that, at the end. */
  put(id, after = null) { const q = this.queue, was = q.indexOf(id); if (id === after) return; if (was >= 0) q.splice(was, 1); const i = q.indexOf(after); if (after === null) q.push(id); else q.splice(i + 1, 0, id); this.onChange(); }
  /** The queue in any order, the one that is on (`first`) at the top. An empty one: everything there is, but for what you never want to hear. */
  mix(first = null, random = Math.random) { const q = this.queue.length ? [...this.queue] : this.ids.filter((id) => !this.banned.includes(id)); for (let i = q.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [q[i], q[j]] = [q[j], q[i]]; } if (q.includes(first)) q.unshift(...q.splice(q.indexOf(first), 1)); this.queue = q; this.onChange(); }
  clear() { this.queue = []; this.onChange(); }
  /** What can be kept for next time: not the records off this computer, which are gone with the page. */
  get kept() { const keep = (l) => l.filter((id) => !id.startsWith('own')); return { loop: this.loop, favs: keep(this.favs), banned: keep(this.banned), queue: keep(this.queue) }; }
  recall(d) { this.loop = !!d?.loop; for (const k of ['favs', 'banned', 'queue']) this[k] = [...new Set([...(Array.isArray(d?.[k]) ? d[k] : []), ...this[k].filter((id) => String(id).startsWith('own'))])].filter((id) => this.ids.includes(id)); }
}
