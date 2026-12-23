/** Which records you like, and which are in the headphones and in what order. Only their ids; knows nothing about sound or the page. */
export class Shelf {
  constructor(ids = []) { this.ids = ids; this.favs = []; this.queue = []; this.onChange = () => {}; }
  /** What is played one after the other: `all` of the jukebox, `favs` or `queue`. An empty one gives way to them all. */
  list(from) { return from !== 'all' && this[from]?.length ? this[from] : this.ids; }
  /** The one `way` places on from `id`, round and round. From one that is not in there: the first, or the last. */
  next(from, id, way = 1) { const l = this.list(from), i = l.indexOf(id); return i < 0 ? l.at(way > 0 ? 0 : -1) : l[(i + way + l.length) % l.length]; }
  toggle(which, id) { const l = this[which], i = l.indexOf(id); if (i < 0) l.push(id); else l.splice(i, 1); this.onChange(); return i < 0; }
  /** Somewhere else in the queue. */
  move(from, to) { const q = this.queue; to = Math.max(0, Math.min(q.length - 1, to)); if (!(from in q) || from === to) return false; q.splice(to, 0, ...q.splice(from, 1)); this.onChange(); return true; }
  /** What can be kept for next time: not the records off this computer, which are gone with the page. */
  get kept() { const keep = (l) => l.filter((id) => !id.startsWith('own')); return { favs: keep(this.favs), queue: keep(this.queue) }; }
  recall(d) { for (const k of ['favs', 'queue']) this[k] = [...new Set([...(Array.isArray(d?.[k]) ? d[k] : []), ...this[k].filter((id) => String(id).startsWith('own'))])].filter((id) => this.ids.includes(id)); }
}
