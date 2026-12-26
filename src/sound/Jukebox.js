import fire from './files/fire.mp3?base64';
import { SONGS, hear } from './songs.js';
import { airway, Timbre } from './aloft.js';
import { Beat } from './Beat.js';
import { Shelf } from './Shelf.js';

const LOUD = 0.95;

/** The jukebox: one record at a time, one after the other for as long as you like. Plays through the board's output (`base`, a SnowSound). */
export class Jukebox {
  constructor(base) {
    this.base = base; this.songs = SONGS.map((s) => ({ ...s, parts: s.parts ?? [{ url: s.url }] })); this.shelf = new Shelf(this.songs.map((s) => s.id)); this.from = 'all'; this.part = 0; this.beat = new Beat(); this.i = -1; this.wanted = false; this.worn = false; this.hush = false; this.lead = null; this.volume = 1; this.place = null; this.loud = 0; this.onSong = () => {};
    base.guests.push((ctx, out) => this.build(ctx, out));
  }
  async build(ctx, out) {
    const audio = this.audio = new Audio(), g = this.g = ctx.createGain(), all = this.all = ctx.createGain(), f = this.f = ctx.createBiquadFilter(), ear = this.ear = ctx.createAnalyser(); this.ctx = ctx;
    audio.preload = 'auto'; g.gain.value = 0; all.gain.value = this.strength; f.type = 'lowpass'; f.Q.value = 0.4; ear.fftSize = 512; ear.smoothingTimeConstant = 0.55; ear.maxDecibels = -8; this.bins = new Uint8Array(ear.frequencyBinCount); this.timbre = new Timbre(ear.frequencyBinCount, ctx.sampleRate / ear.fftSize);
    const src = ctx.createMediaElementSource(audio); src.connect(ear); src.connect(g).connect(all).connect(f); this.way = airway(ctx); f.connect(this.way.in); this.way.out.connect(this.base.tunes);
    audio.addEventListener('ended', () => this.over());
    audio.addEventListener('loadedmetadata', () => { if (this.goTo) audio.currentTime = this.goTo; this.goTo = 0; });
    audio.addEventListener('error', () => this.fetched(this.song?.parts[this.part]).catch(() => { if (this.wanted) { this.broken = this.song?.id; this.pause(); } }));
    const follow = () => { if (ctx.state !== 'running') audio.pause(); else if (this.wanted && audio.paused && this.place !== 'none') this.start(); };
    ctx.addEventListener('statechange', follow); for (const e of ['pointerup', 'keydown']) window.addEventListener(e, follow, true);
    this.place = null; if (this.song) { this.load(this.part); follow(); }
    const loop = this.base.voice(ctx, await this.base.decode(ctx, fire), 10, 'lowpass', out); loop.f.frequency.value = 6500; this.fire = loop.g;
  }
  air(how) { this.way?.set({ ...how, gain: this.timbre.makeup(how.tone) }); }
  start() { this.audio.play().catch(() => {}); }
  /** Some pages will not let a sound be played straight from its file: then it is fetched whole first. */
  async fetched(part) {
    if (!part || part.url.startsWith('blob:') || part.tried) throw new Error('unplayable'); part.tried = true;
    const got = await fetch(part.url); if (!got.ok) throw new Error(`HTTP ${got.status}`);
    part.url = URL.createObjectURL(new Blob([await got.arrayBuffer()], { type: 'audio/mpeg' })); if (this.song?.parts[this.part] === part) { this.audio.src = part.url; if (this.wanted) this.start(); }
  }
  /** Part `n` of the song on now, from `at` seconds into it. */
  load(n, at = 0) { this.part = n; this.goTo = at; this.next = null; this.audio.src = this.song.parts[n].url; }
  get strength() { return LOUD * this.volume ** 1.6 * (this.song?.level ?? 1); }
  get song() { return this.songs[this.i] ?? null; }
  get playing() { return this.wanted && !!this.song; }
  get before() { return this.song?.parts.slice(0, this.part).reduce((s, p) => s + p.long, 0) ?? 0; }
  get time() { return this.before + (this.goTo || (this.audio?.currentTime ?? 0)); }
  get long() { const d = this.audio?.duration, p = this.song?.parts ?? []; return p.length > 1 ? p.reduce((s, q) => s + q.long, 0) : Number.isFinite(d) ? d : 0; }

  /** `from`: the list it was picked from, which goes on after it: all, favs or queue. */
  play(i = this.i < 0 ? this.at(this.shelf.next(this.from)) : this.i, from = this.from) {
    if (i < 0) return;
    const same = i === this.i; this.from = from; this.i = i; this.wanted = true; this.hush = false; this.broken = null;
    if (!same) this.part = 0; if (this.audio) { if (!same) { this.load(0); this.beat.clear(); this.timbre?.clear(); this.set(this.volume); } this.start(); }
    if (!same) this.onSong(this.song);
  }
  pause() { this.wanted = false; this.audio?.pause(); }
  toggle() { if (this.wanted) this.pause(); else this.play(); }
  /** The headphones on, or off: what is in them stays in them. */
  wear(yes = !this.worn) { this.worn = yes; if (!yes) this.hush = false; }
  // The iPod (hud/IPod.js), wherever she goes. `hush`: stopped on it, so it is quiet and not the mountain's own music.
  get heard() { return this.worn && this.playing; }
  flip() { if (this.heard) { this.pause(); this.hush = true; } else { this.wear(true); if (this.i < 0 && this.shelf.queue.length) this.from = 'queue'; this.play(); } }
  /** This one now. With a queue it goes in there, after the one that was on, and the queue goes on from it. */
  now(id) { const { queue } = this.shelf; if (queue.length && !queue.includes(id)) this.shelf.put(id, this.song?.id ?? null); this.wear(true); this.play(this.at(id), queue.length ? 'queue' : 'all'); if (this.audio && this.time > 1) this.seek(0); }
  /** This one later: next, or at the end of the queue. With nothing on it starts at once. */
  later(id, next = false) { if (id === this.song?.id && this.shelf.queue.includes(id)) return; this.shelf.put(id, next ? this.song?.id ?? '' : null); if (this.from !== 'queue' || next) this.lead = id; this.from = 'queue'; if (!this.heard && !this.hush) this.now(id); }
  /** Out of the queue. What is on stays on. */
  drop(id) { if (this.shelf.queue.includes(id)) this.shelf.toggle('queue', id); if (!this.shelf.queue.length) this.from = 'all'; }
  mix() { const on = this.heard || this.hush; this.shelf.mix(on ? this.song?.id : null); this.from = 'queue'; this.lead = null; if (!on) this.now(this.shelf.next('queue')); }
  empty() { this.shelf.clear(); this.from = 'all'; this.lead = null; }
  /** A record into the headphones, at the end of what is in there, or out of them. With anything in them they are worn, and play wherever she goes. */
  pocket(id) { const into = this.shelf.toggle('queue', id); this.wear(this.shelf.queue.length > 0 && (into || this.worn)); if (into && !this.playing) this.play(this.at(id), 'queue'); }
  /** Never by itself again, or allowed again. The one that is on now goes off at once. */
  ban(id) { if (this.shelf.toggle('banned', id) && this.playing && this.song.id === id) this.step(1); }
  at(id) { return this.shelf.ids.indexOf(id); }
  /** Out of the lab, where there is only what is in the headphones. */
  outside() { const { queue } = this.shelf; if (!this.worn || !queue.length) return; this.from = 'queue'; if (this.playing && !queue.includes(this.song.id)) this.step(1); }
  /** This part is over: on to the next one, or the whole song again, or another. */
  /** A song has come to its end by itself: `onPlayed(song)`, looped or not. */
  over() { if (!this.song.parts[this.part + 1]) this.onPlayed?.(this.song); if (this.song.parts[this.part + 1]) { this.load(this.part + 1); this.start(); } else if (this.shelf.loop) { this.load(0); this.start(); } else this.step(1); }
  /** The next one, or the one before; going back early in a song, or late: from its start. */
  step(way) {
    if (way < 0 && this.time > 4) return this.seek(0); const { queue, banned } = this.shelf, on = this.song?.id, { lead } = this; this.lead = null;
    if (this.from === 'queue' && way > 0 && queue.length === 1 && queue[0] === on) this.from = 'all'; // a queue of one is over when it is over: `loop` is for hearing one again
    const i = this.at(way > 0 && queue.includes(lead) && !banned.includes(lead) && lead !== on ? lead : this.shelf.next(this.from, on, way));
    if (i < 0) return this.pause(); if (i === this.i && this.audio) this.load(0); this.play(i);
  }
  seek(u) {
    if (!this.audio || !this.long) return; let at = u * this.long, n = 0; const { parts } = this.song; while (parts[n + 1] && at >= parts[n].long) at -= parts[n++].long;
    if (n === this.part && !this.goTo) this.audio.currentTime = at; else { this.load(n, at); if (this.wanted) this.start(); }
  }
  /** Records of your own, off this computer: they are played from where they are, and forgotten when the page closes. */
  add(files) { const from = this.songs.length; for (const f of files) if (/^(audio|video)\//.test(f.type) || /\.(mp3|m4a|ogg|wav|flac|opus)$/i.test(f.name)) this.songs.push({ id: `own${this.songs.length}`, name: f.name.replace(/\.\w+$/, '').slice(0, 60), by: 'yours', own: true, parts: [{ url: URL.createObjectURL(f) }] }); this.shelf.ids = this.songs.map((s) => s.id); if (this.songs.length > from) this.play(from, 'all'); return this.songs.length - from; }

  set(volume) { this.volume = Math.min(1, volume); this.all?.gain.setTargetAtTime(this.strength, this.ctx.currentTime, 0.1); }
  /** `blaze`: how loud the fire is. `place`: living, lab (any other part of it), paused headphones, or none: there it stops where it is, and goes on when you come back. */
  update(place, dt, blaze = 0) {
    if (!this.ctx) return;
    if (this.fire && blaze !== this.blaze) { this.blaze = blaze; this.fire.gain.setTargetAtTime(blaze, this.ctx.currentTime, 0.4); }
    if (place !== this.place) {
      const m = hear(place), t = this.ctx.currentTime, slow = place === 'paused' || this.place === 'paused' ? 0.12 : 0.45, back = this.place === 'none'; this.place = place;
      this.g.gain.setTargetAtTime(m.gain, t, slow); this.f.frequency.setTargetAtTime(m.tone, t, slow / 2);
      if (place === 'none') { clearTimeout(this.off); this.off = setTimeout(() => { if (this.place === 'none') this.audio.pause(); }, 1600); } else if (back && this.wanted) this.start();
    }
    let want = 0; if (this.playing && !this.audio.paused) { this.ear.getByteFrequencyData(this.bins); for (let i = 1; i < 12; i++) want += this.bins[i] / 11 / 255; }
    if (want) { this.timbre.hear(dt, this.bins, this.ear.minDecibels, this.ear.maxDecibels); this.beat.hear(dt, (this.bins[0] + this.bins[1] + this.bins[2]) / 765); const { parts } = this.song, n = parts[this.part + 1]; if (n && !this.next && this.audio.duration - this.audio.currentTime < 25) { this.next = new Audio(); this.next.preload = 'auto'; this.next.src = n.url; } } // the rest of a long one, ready before it is needed
    this.loud += (want - this.loud) * (1 - Math.exp(-14 * dt));
  }
}
