import fire from './files/fire.mp3?base64';
import { SONGS, hear } from './songs.js';

const LOUD = 0.95;

/** The jukebox: one record at a time, one after the other for as long as you like. Plays through the board's output (`base`, a SnowSound). */
export class Jukebox {
  constructor(base) {
    this.base = base; this.songs = [...SONGS]; this.i = -1; this.wanted = false; this.volume = 0.7; this.place = null; this.loud = 0; this.onSong = () => {};
    base.guests.push((ctx, out) => this.build(ctx, out));
  }
  async build(ctx, out) {
    const audio = this.audio = new Audio(), g = this.g = ctx.createGain(), all = this.all = ctx.createGain(), f = this.f = ctx.createBiquadFilter(), ear = this.ear = ctx.createAnalyser(); this.ctx = ctx;
    audio.preload = 'auto'; g.gain.value = 0; all.gain.value = LOUD * this.volume ** 1.6; f.type = 'lowpass'; f.Q.value = 0.4; ear.fftSize = 512; ear.smoothingTimeConstant = 0.55; this.bins = new Uint8Array(ear.frequencyBinCount);
    const src = ctx.createMediaElementSource(audio); src.connect(ear); src.connect(g).connect(all).connect(f).connect(out);
    audio.addEventListener('ended', () => this.step(1));
    audio.addEventListener('error', () => this.fetched(this.song).catch(() => { if (this.wanted) { this.broken = this.song?.id; this.pause(); } }));
    const follow = () => { if (ctx.state !== 'running') audio.pause(); else if (this.wanted && audio.paused && this.place !== 'none') this.start(); };
    ctx.addEventListener('statechange', follow); for (const e of ['pointerup', 'keydown']) window.addEventListener(e, follow, true);
    this.place = null; if (this.song) { audio.src = this.song.url; follow(); }
    const loop = this.base.voice(ctx, await this.base.decode(ctx, fire), 10, 'lowpass', out); loop.f.frequency.value = 6500; this.fire = loop.g;
  }
  start() { this.audio.play().catch(() => {}); }
  /** Some pages will not let a sound be played straight from its file: then it is fetched whole first. */
  async fetched(song) {
    if (!song || song.url.startsWith('blob:') || song.tried) throw new Error('unplayable'); song.tried = true;
    const got = await fetch(song.url); if (!got.ok) throw new Error(`HTTP ${got.status}`);
    song.url = URL.createObjectURL(new Blob([await got.arrayBuffer()], { type: 'audio/mpeg' })); if (this.song === song) { this.audio.src = song.url; if (this.wanted) this.start(); }
  }
  get song() { return this.songs[this.i] ?? null; }
  get playing() { return this.wanted && !!this.song; }
  get time() { return this.audio?.currentTime ?? 0; }
  get long() { const d = this.audio?.duration; return Number.isFinite(d) ? d : 0; }

  play(i = Math.max(0, this.i)) {
    const same = i === this.i; this.i = i; this.wanted = true; this.broken = null;
    if (this.audio) { if (!same) this.audio.src = this.song.url; this.start(); }
    if (!same) this.onSong(this.song);
  }
  pause() { this.wanted = false; this.audio?.pause(); }
  toggle() { if (this.wanted) this.pause(); else this.play(); }
  /** The next one, or the one before; going back early in a song, or late: from its start. */
  step(way) { if (way < 0 && this.time > 4) return this.seek(0); this.play((this.i + way + this.songs.length) % this.songs.length); }
  seek(u) { if (this.audio && this.long) this.audio.currentTime = u * this.long; }
  /** Records of your own, off this computer: they are played from where they are, and forgotten when the page closes. */
  add(files) { const from = this.songs.length; for (const f of files) if (/^(audio|video)\//.test(f.type) || /\.(mp3|m4a|ogg|wav|flac|opus)$/i.test(f.name)) this.songs.push({ id: `own${this.songs.length}`, name: f.name.replace(/\.\w+$/, '').slice(0, 60), by: 'yours', own: true, url: URL.createObjectURL(f) }); if (this.songs.length > from) this.play(from); return this.songs.length - from; }

  set(volume) { this.volume = volume; this.all?.gain.setTargetAtTime(LOUD * volume ** 1.6, this.ctx.currentTime, 0.1); }
  /** `place`: living, lab (any other part of it), paused or none. Out of the lab it stops where it is, and goes on when you come back. */
  update(place, dt) {
    if (!this.ctx) return;
    if (place !== this.place) {
      const m = hear(place), t = this.ctx.currentTime, slow = place === 'paused' || this.place === 'paused' ? 0.12 : 0.45, back = this.place === 'none'; this.place = place;
      this.g.gain.setTargetAtTime(m.gain, t, slow); this.f.frequency.setTargetAtTime(m.tone, t, slow / 2); this.fire?.gain.setTargetAtTime(m.fire, t, slow); this.fireAt = m.fire;
      if (place === 'none') { clearTimeout(this.off); this.off = setTimeout(() => { if (this.place === 'none') this.audio.pause(); }, 1600); } else if (back && this.wanted) this.start();
    } else if (this.fire && !this.lit) { this.lit = true; this.fire.gain.setTargetAtTime(this.fireAt ?? 0, this.ctx.currentTime, 0.4); }
    let want = 0; if (this.playing && !this.audio.paused) { this.ear.getByteFrequencyData(this.bins); for (let i = 1; i < 12; i++) want += this.bins[i] / 11 / 255; }
    this.loud += (want - this.loud) * (1 - Math.exp(-14 * dt));
  }
}
