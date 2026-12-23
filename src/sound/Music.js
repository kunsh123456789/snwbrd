import { airway, Timbre } from './aloft.js';
import { Beat } from './Beat.js';

const TRACK = new URL('../../assets/audio/music.mp3', import.meta.url).href; // one 6:20 pass; it fades to near silence at both ends, so a plain loop is clean
const LOUD = 0.6;

/** How loud the music is and how much of its top is heard, for where she is. Knows nothing about the page. */
export function mix(place) {
  return {
    village: { gain: 1.3, tone: 16000 }, inside: { gain: 1.5, tone: 5200 }, lift: { gain: 1.4, tone: 16000 }, ride: { gain: 1.5, tone: 18000 },
    lab: { gain: 1, tone: 1500 }, jukebox: { gain: 0, tone: 1500 }, paused: { gain: 0.85, tone: 800 }, none: { gain: 0, tone: 800 }, cut: { gain: 0, tone: 1500 },
  }[place];
}

/** One track that never starts over; only how loud and how muffled it is changes. Plays through the board's output (`base`, a SnowSound). */
export class Music {
  constructor(base) {
    this.volume = 1; this.place = null; this.beat = new Beat(); this.loud = 0;
    this.fetched = typeof window === 'undefined' ? Promise.resolve() : this.get(); this.fetched.catch(() => {}); // straight away, so it is there for the first click
    base.guests.push((ctx) => this.build(ctx, base.tunes).catch((e) => console.warn('No music:', e.message)));
  }
  async get() {
    // Fetched beside the game, so it does not hold up loading; played from an element, because decoding it all takes 140 MB.
    const got = await fetch(TRACK); if (!got.ok) throw new Error(`HTTP ${got.status}`);
    this.audio = new Audio(URL.createObjectURL(new Blob([await got.arrayBuffer()], { type: 'audio/mpeg' }))); this.audio.loop = true;
  }
  /** During a click or a key: some browsers only let an element start later if it was started once in one. */
  unlock() { const a = this.audio; if (a?.paused && !this.ctx) { a.play().catch(() => {}); a.pause(); } }
  async build(ctx, out) {
    await this.fetched; const audio = this.audio;
    const all = this.all = ctx.createGain(), g = this.g = ctx.createGain(), f = this.f = ctx.createBiquadFilter();
    all.gain.value = 0; g.gain.value = 0; f.type = 'lowpass'; f.Q.value = 0.4; f.frequency.value = 800;
    const src = ctx.createMediaElementSource(audio), ear = this.ear = ctx.createAnalyser(); ear.fftSize = 512; ear.smoothingTimeConstant = 0.55; ear.maxDecibels = -8; this.bins = new Uint8Array(ear.frequencyBinCount); this.timbre = new Timbre(ear.frequencyBinCount, ctx.sampleRate / ear.fftSize); src.connect(ear);
    src.connect(g).connect(all).connect(f); this.way = airway(ctx); f.connect(this.way.in); this.way.out.connect(out);
    // Sound off or a hidden tab suspends ctx. Some browsers only let an element start during a key or click, so those try again.
    const follow = () => { if (ctx.state !== 'running') audio.pause(); else if (audio.paused) audio.play().catch(() => {}); };
    ctx.addEventListener('statechange', follow); for (const e of ['pointerup', 'keydown']) window.addEventListener(e, follow, true);
    this.ctx = ctx; this.place = null; this.set(this.volume); follow();
  }
  /** Off the snow, and on it again: what `Aloft` says. */
  air(how) { this.way?.set({ ...how, gain: this.timbre.makeup(how.tone) }); }
  get heard() { return !!this.ctx && !this.audio.paused && mix(this.place ?? 'none').gain > 0; }
  /** Listens for the beat, as the jukebox does. */
  hear(dt) {
    let want = 0; if (this.heard) { this.ear.getByteFrequencyData(this.bins); for (let i = 1; i < 12; i++) want += this.bins[i] / 11 / 255; }
    if (want) this.timbre.hear(dt, this.bins, this.ear.minDecibels, this.ear.maxDecibels), this.beat.hear(dt, (this.bins[0] + this.bins[1] + this.bins[2]) / 765); this.loud += (want - this.loud) * (1 - Math.exp(-14 * dt));
  }
  /** 0 to 2. Over 1 it is SnowSound that makes it louder. */
  set(volume) { this.volume = Math.min(1, volume); this.all?.gain.setTargetAtTime(LOUD * volume ** 1.6, this.ctx.currentTime, 0.1); }
  update(place) {
    if (!this.ctx || place === this.place) return;
    const m = mix(place), t = this.ctx.currentTime, slow = place === 'cut' ? 0.02 : place === 'none' || this.place === 'none' ? 1.6 : place === 'paused' || this.place === 'paused' ? 0.15 : 0.9; this.place = place;
    this.g.gain.setTargetAtTime(m.gain, t, slow); this.f.frequency.setTargetAtTime(m.tone, t, slow / 2);
  }
}
