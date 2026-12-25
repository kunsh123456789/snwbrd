// Every file in files/ that is heard once at a time. A name with a number belongs to a set, of which one is picked. Where they came from: files/CREDITS.md
const FILES = import.meta.glob('./files/{pop,catch,whoosh*,wild,clip*,wood*,ratchet,branch*,rock,thud,fence,cloth*,zip,click,tick,paper,cheer,boom,crack,metal,slap,needle,jukebox,snow*,land*,flock*}.mp3', { query: '?base64', import: 'default', eager: true });
const SAME = { step: 'snow', drop: 'land', scrape: 'land' }, NOTE = 523.25;

/** Plays single sounds through the board's output (`base`, a SnowSound). */
export class Effects {
  constructor(base) { this.base = base; this.prev = {}; this.live = 0; base.guests.push((ctx, out) => this.build(ctx, out)); }
  async build(ctx, out) {
    const sets = {};
    await Promise.all(Object.entries(FILES).map(async ([path, b64]) => { const name = path.match(/(\w+?)\d*\.mp3$/)[1], b = await this.base.decode(ctx, b64); (sets[name] ??= []).push(b); }));
    this.ctx = ctx; this.out = out; this.sets = sets;
  }
  get ready() { return !!this.sets && this.base.on && this.ctx.state === 'running'; }
  /** `rate`: 1 is as recorded, or for a 'note' one C. */
  play({ name, gain = 0.5, rate = 1, pan = 0, delay = 0, hz, long = 1 }) {
    if (!this.ready || this.live > 40 || gain < 0.004) return;
    const c = this.ctx, t = c.currentTime + delay, g = c.createGain(); let s, stop = 0;
    if (name === 'bell') return this.bell(NOTE * rate, gain, t, pan, long);
    if (name === 'sub' || name === 'rise') {                                     // a thump felt more than heard, and a swoop up
      const up = name === 'rise', long = up ? 0.45 : 0.32, f = up ? 180 * rate : 150 * rate; s = c.createOscillator(); s.type = up ? 'triangle' : 'sine';
      s.frequency.setValueAtTime(f, t); s.frequency.exponentialRampToValueAtTime(up ? f * 6 : f * 0.28, t + long * (up ? 1 : 0.5));
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(gain, t + (up ? long * 0.8 : 0.004)); g.gain.exponentialRampToValueAtTime(0.0001, t + long); stop = t + long + 0.02;
    } else if (name === 'note' || name === 'voice' || name === 'buzz') { // `buzz`: something in a box, against its sides
      s = c.createOscillator(); const f = hz ?? (name === 'buzz' ? 92 : NOTE) * rate, long = name === 'note' ? 0.42 : name === 'buzz' ? 0.34 : 0.06; s.type = name === 'buzz' ? 'sawtooth' : 'triangle';
      s.frequency.setValueAtTime(f, t); if (name === 'voice') s.frequency.exponentialRampToValueAtTime(f * 0.9, t + long);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(gain, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + long); stop = t + long + 0.02;
    } else if (name === 'siren') {                                                  // on its pole in the square: up, and down again
      const long = 2.1, f = 330 * rate, low = c.createBiquadFilter(); s = c.createOscillator(); s.type = 'sawtooth'; low.type = 'lowpass'; low.frequency.value = 1300; s.frequency.setValueAtTime(f, t); s.frequency.exponentialRampToValueAtTime(f * 2, t + long * 0.5); s.frequency.exponentialRampToValueAtTime(f, t + long);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(gain, t + 0.2); g.gain.setValueAtTime(gain, t + long - 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t + long); stop = t + long + 0.02; s.connect(low); s = Object.assign(s, { from: low });
    } else if (name === 'bark') {                                                   // a grown man
      s = c.createOscillator(); s.type = 'sawtooth'; const f = 210 * rate, low = c.createBiquadFilter(); low.type = 'lowpass'; low.frequency.value = 1100; low.Q.value = 3; s.frequency.setValueAtTime(f * 0.8, t); s.frequency.exponentialRampToValueAtTime(f * 1.7, t + 0.05); s.frequency.exponentialRampToValueAtTime(f * 0.6, t + 0.17);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(gain, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2); stop = t + 0.22; s.connect(low); s = Object.assign(s, { from: low });
    } else if (name === 'scratch') {                                                // claws, through a wall
      const long = 0.7 / rate, b = c.createBuffer(1, Math.ceil(c.sampleRate * long), c.sampleRate), d = b.getChannelData(0); let grit = 0; for (let i = 0; i < d.length; i++) { if (i % 90 === 0) grit = Math.random() ** 3; const u = i / d.length; d[i] = (Math.random() * 2 - 1) * (0.2 + grit) * Math.sin(Math.PI * u) ** 0.6; }
      s = c.createBufferSource(); s.buffer = b; const band = c.createBiquadFilter(); band.type = 'bandpass'; band.Q.value = 1.3; band.frequency.setValueAtTime(2100 * rate, t); band.frequency.exponentialRampToValueAtTime(700 * rate, t + long); g.gain.value = gain; s.connect(band); s = Object.assign(s, { from: band });
    } else {
      const set = this.sets[SAME[name] ?? name]; let i = Math.floor(Math.random() * set.length); if (set.length > 1 && i === this.prev[name]) i = (i + 1) % set.length; this.prev[name] = i;
      s = c.createBufferSource(); s.buffer = set[i]; s.playbackRate.value = rate * (0.95 + 0.1 * Math.random()); g.gain.value = gain;
    }
    let end = (s.from ?? s).connect(g); if (pan) { const p = c.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); end = end.connect(p); } end.connect(this.out);
    this.live++; s.onended = () => { this.live--; }; s.start(t); if (stop) s.stop(stop);
  }
  /** A small bright bell: a few pure tones that are not quite in step, the high ones gone first. */
  bell(f, gain, t, pan = 0, big = 1) {
    const c = this.ctx, out = c.createGain(); out.gain.value = gain; let end = out; if (pan) { const p = c.createStereoPanner(); p.pan.value = pan; end = out.connect(p); } end.connect(this.out);
    for (const [k, loud, for_] of [[1, 1, 0.9], [2, 0.45, 0.6], [3.01, 0.22, 0.32], [5.4, 0.16, 0.12]]) { const long = for_ * big;
      if (f * k > 12000) continue;
      const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f * k; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(loud, t + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, t + long);
      o.connect(g).connect(out); o.start(t); o.stop(t + long + 0.02); if (k === 1) { this.live++; o.onended = () => { this.live--; out.disconnect(); }; }
    }
  }
  all(list) { for (const x of list) this.play(x); }
}

/** Every button on the page: a tick when it is pointed at or stepped to, a click when it is pressed, and a step along a slider. */
export function buttons(fx, quiet = () => false) {
  const of = (e) => e.target.closest?.('button'); let last = null, at = 0;
  const tick = (b) => { const now = performance.now(); if (!b || b === last || quiet(b)) { if (b) last = b; return; } last = b; if (now - at < 35) return; at = now; fx.play({ name: 'tick', gain: 0.16 }); };
  document.addEventListener('pointerover', (e) => { const b = of(e); if (b) tick(b); else last = null; }, true);
  document.addEventListener('focusin', (e) => { const b = of(e); if (b?.matches(':focus-visible')) tick(b); });
  document.addEventListener('click', (e) => { const b = of(e); if (b && !quiet(b)) fx.play({ name: 'click', gain: 0.4, rate: b.matches('.play, .main') ? 0.85 : 1 }); }, true);
  document.addEventListener('input', (e) => { if (e.target.type === 'range') fx.play({ name: 'tick', gain: 0.18, rate: 0.7 + 0.8 * ((e.target.value - e.target.min) / (e.target.max - e.target.min)) }); else if (e.target.type === 'text') fx.play({ name: 'tick', gain: 0.14, rate: 0.9 }); });
}
