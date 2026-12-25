import './play.css';
import { rate } from './missions.js';

const el = (tag, cls, parent, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; parent?.append(e); return e; };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const WAYS = { up: ['Look up', 0, 1], down: ['Look down', 0, -1], left: ['Look left', -1, 0], right: ['Look right', 1, 0] };
const KEYS = { KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down', KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right' };

/** Arm wrestling. `u`: 1 he has won, -1 she has. He never does. `tug`, then `lose`: something they both have hold of, as far as he nearly gets it, and from there. */
export class Mash {
  constructor({ how = 'try' } = {}) { this.how = how; this.u = how === 'lose' ? 0.7 : 0; this.v = 0; this.t = 0; this.hits = 0; }
  hit() { if (this.how === 'limp') return; this.hits++; this.v += this.how === 'cheat' ? 0.5 : 0.3; }
  update(dt) {
    this.t += dt; const { how, t } = this; let push = how === 'limp' ? -1.6 * t : -0.55 - 0.16 * Math.max(0, t - 2.5) ** 2; // she lets him think so for a while
    if (how === 'cheat') push = this.other ? -9 : -0.35; if (how === 'cheat' && !this.other && (this.u > 0.72 || t > 5)) { this.other = true; this.onOther?.(); }
    if (how === 'tug') push = t < 9 ? -0.5 : 0.6; if (how === 'lose') push = -0.7 - 0.9 * t * t;
    this.v += (push - 2.6 * this.v) * dt; this.u = clamp(this.u + this.v * dt, -1, 0.86); if (this.u >= 0.86) this.v = Math.min(this.v, 0);
    if (how === 'tug') { this.u = Math.max(this.u, -0.75); return this.u > 0.7 ? 'near' : null; } return this.u <= -1 ? 'lost' : null;
  }
}
/** Do it when Lily says so, and only then. */
export class Says {
  constructor({ rounds = 10 } = {}, random = Math.random) {
    const ways = Object.keys(WAYS); let last = null; this.list = Array.from({ length: rounds }, (_, i) => { let way; do way = ways[Math.floor(random() * 4)]; while (way === last); last = way; return { way, says: i < 3 || random() < 0.62 }; });
    if (this.list.every((c) => c.says)) this.list[3].says = false; this.i = -1; this.gap = 0.5; this.wrong = this.rebel = 0; this.now = null; this.right = 0;
  }
  get long() { return 2.1 - 0.1 * Math.min(9, this.i); }
  hit(way) {
    const c = this.now; if (!c) return null; const ok = c.says && way === c.way; if (ok) this.right++; else if (c.says) { this.rebel++; this.wrong++; } else this.wrong++;
    this.end(ok ? 'yes' : 'no'); return ok;
  }
  end(how) { this.now = null; this.how = how; this.gap = how === 'no' ? 1.15 : 0.5; }
  update(dt) {
    if (this.now) { if ((this.left -= dt) > 0) return null; const c = this.now; if (c.says) { this.rebel++; this.wrong++; this.end('no'); } else { this.right++; this.end('yes'); } return null; }
    if ((this.gap -= dt) > 0) return null; if (++this.i >= this.list.length) return this.rebel > 2 ? 'rebel' : this.wrong ? 'bad' : 'good';
    this.now = this.list[this.i]; this.left = this.long; this.how = null; return null;
  }
}
/** Again and again. `need`: how often, `slips`: how much of it goes back in a second. */
export class Tap {
  constructor({ need = 10, slips = 0 } = {}) { this.need = need; this.slips = slips; this.n = 0; }
  get u() { return clamp(this.n / this.need, 0, 1); }
  hit() { this.n = Math.min(this.need, this.n + 1); }
  update(dt) { if (this.n >= this.need) return (this.wait = (this.wait ?? 0.35) - dt) <= 0 ? 'done' : null; this.n = Math.max(0, this.n - this.slips * dt); return null; }
}
/** One foot after the other, to her. The same foot twice is a stumble. */
export class Run {
  constructor() { this.u = 0; this.v = 0; this.foot = null; this.steps = 0; this.trips = 0; }
  hit(way) { if (way !== 'left' && way !== 'right') return false; const ok = way !== this.foot; this.foot = way; this.steps++; if (!ok) this.trips++; this.v = ok ? Math.min(0.95, this.v + 0.17) : this.v * 0.5; return ok; }
  update(dt) { this.v *= Math.exp(-1.5 * dt); this.u = Math.min(1, this.u + this.v * dt); return this.u >= 1 ? (this.trips ? 'tripped' : 'there') : null; }
}
/** A piece of furniture does not move. `x`: how far he leans, -1 to 1; what goes wrong around him pushes. */
export const WRONG = [{ at: 2.2, what: 'fly', push: 0.55 }, { at: 5.2, what: 'mug', push: -1 }, { at: 8.2, what: 'sheet', push: 0.7 }, { at: 11, what: 'heel', push: -1.15 }];
/** And what a coat rack gets handed. */
export const COATS = [{ at: 1.6, what: 'coat', push: 0.6 }, { at: 4, what: 'coat', push: -0.85 }, { at: 6.8, what: 'coat', push: 0.95 }, { at: 9.4, what: 'coat', push: -1.1 }, { at: 11.6, what: 'hat', push: 0.5 }];
/** A massage chair, and the same one after the wrong word. */
export const RIDE = [0.65, -0.8, 0.85, -0.95].map((push, i) => ({ at: 1 + 1.7 * i, what: 'jolt', push })), TURBO = [0.8, -0.95, 0.9, -1.05, 1].map((push, i) => ({ at: 0.6 + 1.1 * i, what: 'jolt', push }));
const LISTS = { coats: COATS, ride: RIDE, turbo: TURBO };
export class Still {
  constructor({ list = WRONG, long = 14 } = {}) { this.list = list; this.long = long; this.x = 0.12; this.v = 0; this.t = 0; this.i = 0; this.falls = 0; }
  hit(way) { this.v += way === 'left' ? -0.42 : way === 'right' ? 0.42 : 0; }
  update(dt) {
    this.t += dt; const w = this.list[this.i]; if (w && this.t > w.at) { this.i++; this.v += w.push; this.onWrong?.(w.what); }
    this.v += (1.5 * this.x + 0.35 * Math.sin(this.t * 1.7) - 1.1 * this.v) * dt; this.x += this.v * dt; if (Math.abs(this.x) > 1) { this.falls++; this.x *= 0.3; this.v = 0; this.onWrong?.('fell'); } return this.t > this.long ? (this.falls ? 'fell' : 'held') : null;
  }
}
/** Held down it goes up, let go it comes down: `need` seconds of it in the band, that wanders. */
export class Hold {
  constructor({ need = 5, wander = 0.22, pace = 0.8, band = 0.17 } = {}) { Object.assign(this, { need, wander, pace, band }); this.y = 0.08; this.v = 0; this.t = 0; this.n = 0; this.held = false; }
  get mid() { return 0.52 + this.wander * Math.sin(this.t * this.pace) * Math.min(1, this.t / 2); }
  get good() { return Math.abs(this.y - this.mid) < this.band; }
  get u() { return clamp(this.n / this.need, 0, 1); }
  update(dt) { this.t += dt; this.v += ((this.held ? 2.1 : -1.9) - 2.6 * this.v) * dt; this.y += this.v * dt; if (this.y < 0 || this.y > 1) { this.y = clamp(this.y, 0, 1); this.v = 0; } this.n = Math.max(0, this.n + (this.good ? dt : -0.3 * dt)); return this.n >= this.need ? 'done' : null; }
}
/** Something of hers, within reach for as long as she looks the other way. `u`: how far his hand is. Held: it goes there; seen: most of the way back. */
export class Sneak {
  constructor({ long = 10 } = {}, random = Math.random) { this.long = long; this.random = random; this.t = 0; this.u = 0; this.held = false; this.is = 'away'; this.left = 1.5; }
  update(dt) {
    this.t += dt; if ((this.left -= dt) <= 0) { const r = this.random(); this.is = { away: 'turn', turn: 'look', look: 'away' }[this.is]; this.left = { away: 1.1 + 0.7 * r, turn: 0.45, look: 0.6 + 0.3 * r }[this.is]; this.seen = false; this.onIs?.(this.is); }
    if (this.held && this.is === 'look' && !this.seen && this.left < 0.5) { this.seen = true; this.back = Math.max(0, this.u - 0.3); this.onIs?.('seen'); }
    if (this.seen && this.u > this.back) this.u = Math.max(this.back, this.u - 1.6 * dt); else if (this.held && !this.seen) this.u = Math.min(1, this.u + 0.21 * dt);
    return this.u >= 1 ? 'there' : this.t >= this.long ? 'late' : null;
  }
}
/** On the beat. `shine`: how much of it he got right. */
export class Beat {
  constructor({ beats = 14, quick = false, gap } = {}) { this.gap = gap ?? (quick ? 0.44 : 0.62); this.t = -1.6; this.beats = Array.from({ length: beats }, (_, i) => ({ at: (i + (i % 4 === 3 ? 0.5 : 0)) * this.gap, hit: null })); this.last = 0; }
  get shine() { return this.beats.reduce((a, b) => a + (b.hit ?? 0), 0) / this.beats.length; }
  hit() { const b = this.beats.filter((x) => x.hit === null).sort((a, c) => Math.abs(a.at - this.t) - Math.abs(c.at - this.t))[0]; if (!b) return 0; const off = Math.abs(b.at - this.t); if (off > 0.2) return 0; b.hit = off < 0.09 ? 1 : 0.6; this.last = this.t; return b.hit; }
  update(dt) { this.t += dt; for (const b of this.beats) if (b.hit === null && this.t - b.at > 0.2) b.hit = 0; return this.t > this.beats.at(-1).at + 0.6 ? (this.shine < 0.5 ? 'poor' : 'done') : null; }
}

/** The black box he plays in: one of the little games at a time. `on`: { tick(kind, how), glance(x, y), wet(), word(text) }. */
export class PlayBox {
  constructor(on) {
    this.on = on; const root = this.root = el('section', null, document.body); root.id = 'play'; root.inert = true; root.setAttribute('aria-live', 'polite'); this.head = el('h2', null, root); this.body = el('div', 'body', root); this.game = null;
    window.addEventListener('keydown', (e) => {
      if (!this.game || e.ctrlKey || e.metaKey || e.altKey || document.body.classList.contains('paused') || e.code === 'Escape' || e.code === 'Tab') return;
      if (this.kind === 'word') { if (e.target === this.input) e.stopPropagation(); if (e.code === 'Enter' && e.target === this.input) { e.preventDefault(); e.stopImmediatePropagation(); this.say(); } return; }
      const way = KEYS[e.code], ways = { says: ['up', 'down', 'left', 'right'], run: ['left', 'right'], still: ['left', 'right'] }[this.kind] ?? (this.way ? [this.way] : null);
      if (ways ? ways.includes(way) : e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) this.hit(KEYS[e.code]); }
    }, true);
    const off = () => { if ((this.kind === 'hold' || this.kind === 'sneak') && this.game) this.game.held = false; }; window.addEventListener('keyup', (e) => { if (e.code === 'Space' || e.code === 'Enter') off(); }, true); for (const n of ['pointerup', 'pointercancel', 'blur']) window.addEventListener(n, off);
  }
  start(spec, done) {
    this.stop(); this.kind = spec.kind; this.done = done; this.body.replaceChildren(); this.root.dataset.kind = spec.kind; this.root.classList.add('on'); this.root.inert = false;
    const button = (text, f, parent = this.body, cls) => { const b = el('button', cls, parent); b.type = 'button'; b.append(...[].concat(text)); b.addEventListener('pointerdown', (e) => { e.preventDefault(); f(); }); b.addEventListener('click', (e) => { if (!e.detail) f(); }); return b; }, key = (k) => el('kbd', null, null, k);
    if (spec.kind === 'mash') { this.game = new Mash(spec); this.game.onOther = () => this.on.tick('mash', 'other'); this.head.textContent = spec.how === 'limp' ? 'Letting her win' : spec.head ?? 'Push!'; const m = el('div', 'meter', this.body); el('span', null, m, 'Lily'); this.mark = el('i', null, el('div', null, m)); el('span', null, m, 'You'); this.key = spec.how === 'limp' ? null : button([key('Space'), 'As fast as you can'], () => this.hit()); }
    if (spec.kind === 'says') { this.game = new Says(spec); this.head.textContent = 'Only when Lily says so'; this.text = el('p', null, this.body); const pad = el('div', 'pad', this.body); this.pads = Object.fromEntries(Object.entries(WAYS).map(([w, [name]]) => [w, button([key({ up: 'W', down: 'S', left: 'A', right: 'D' }[w])], () => this.hit(w), pad, w)])); for (const [w, b] of Object.entries(this.pads)) b.setAttribute('aria-label', WAYS[w][0]); this.time = el('i', null, el('div', 'time', this.body)); this.shown = undefined; }
    if (spec.kind === 'beat') { this.game = new Beat(spec); this.head.textContent = spec.head ?? 'Polish on the beat'; this.track = el('div', 'track', this.body); this.ring = el('b', null, this.track); this.dots = this.game.beats.map(() => el('i', null, this.track)); this.key = button([key('Space'), spec.text ?? 'Polish'], () => this.hit()); }
    this.way = spec.way; const pair = (l, r) => { const pad = el('div', 'pad', this.body); button([key('A'), l], () => this.hit('left'), pad); button([key('D'), r], () => this.hit('right'), pad); };
    if (spec.kind === 'tap') { this.game = new Tap(spec); this.part = spec.part; this.head.textContent = spec.head; if (spec.count) this.text = el('p', null, this.body, String(this.from = spec.from ?? 0)); else this.time = el('i', null, el('div', 'time thick', this.body)); button([key(spec.way ? { up: 'W', down: 'S', left: 'A', right: 'D' }[spec.way] : 'Space'), spec.text], () => this.hit(spec.way)); }
    if (spec.kind === 'run') { this.game = new Run(); this.head.textContent = 'Run!'; this.time = el('i', null, el('div', 'time thick', this.body)); pair('Left foot', 'Right foot'); }
    if (spec.kind === 'still') { this.game = new Still({ list: LISTS[spec.list], long: spec.long }); this.game.onWrong = (w) => this.on.tick('still', w); this.head.textContent = spec.head ?? 'You are a footrest. Hold still'; const m = el('div', 'meter level', this.body); this.mark = el('i', null, el('div', null, m)); this.time = el('i', null, el('div', 'time', this.body)); pair('Left', 'Right'); }
    if (spec.kind === 'hold') { this.game = new Hold(spec); this.part = spec.part; this.next = 0; this.head.textContent = spec.head; const m = el('div', 'track hold', this.body); this.zone = el('u', null, m); this.mark = el('b', null, m); this.time = el('i', null, el('div', 'time', this.body)); button([key('Space'), spec.text], () => this.hit()); }
    if (spec.kind === 'sneak') { this.game = new Sneak(spec); this.game.onIs = (is) => this.on.tick('sneak', is); this.head.textContent = spec.head; this.text = el('p', null, this.body); this.far = el('i', null, el('div', 'time thick', this.body)); this.time = el('i', null, el('div', 'time', this.body)); button([key('Space'), spec.text], () => this.hit()); }
    if (spec.kind === 'word') { this.game = {}; this.head.textContent = 'Your safe word'; const f = el('div', 'word', this.body); this.input = el('input', null, f); Object.assign(this.input, { type: 'text', maxLength: 28, autocomplete: 'off', spellcheck: false }); this.input.setAttribute('aria-label', 'Your safe word'); button(['Say it'], () => this.say(), f); setTimeout(() => this.input.focus(), 60); }
  }
  say() { const word = this.input.value.replace(/\s+/g, ' ').trim(); if (!word) { this.input.focus(); return; } this.input.blur(); this.on.word(word); this.end(rate(word)); }
  hit(way) {
    const g = this.game; if (!g) return;
    if (this.kind === 'mash') { g.hit(); this.on.tick('mash', 'hit'); }
    else if (this.kind === 'beat') { const k = g.hit(); this.on.tick('beat', k); this.ring.classList.remove('hit', 'miss'); void this.ring.offsetWidth; this.ring.classList.add(k ? 'hit' : 'miss'); }
    else if (this.kind === 'tap') { g.hit(); this.on.tick('tap', this.part ?? 'pull'); } else if (this.kind === 'run') this.on.tick('run', g.hit(way) ? 'step' : 'trip'); else if (this.kind === 'still') g.hit(way); else if (this.kind === 'hold' || this.kind === 'sneak') g.held = true;
    else if (this.kind === 'says' && g.now) { const [, x, y] = WAYS[way], ok = g.hit(way); this.on.glance(x, y); this.on.tick('says', ok ? 'yes' : 'no'); if (!ok) this.on.wet(); }
  }
  end(how) { const f = this.done; this.stop(); f?.(how); }
  stop() { this.game = null; this.done = null; this.root.classList.remove('on'); this.root.inert = true; }
  update(dt) {
    const g = this.game; if (!g || this.kind === 'word') return; const asked = g.now, how = g.update(dt);
    if (this.kind === 'tap') { if (this.time && !this.text?.isConnected) this.time.style.transform = `scaleX(${g.u})`; else { const n = String(this.from + Math.round(g.n)); if (this.text.textContent !== n) this.text.textContent = n; } }
    if (this.kind === 'hold') { this.mark.style.left = `${100 * g.y}%`; this.zone.style.left = `${100 * (g.mid - g.band)}%`; this.zone.style.width = `${200 * g.band}%`; this.root.dataset.how = g.good ? 'yes' : ''; this.time.style.transform = `scaleX(${g.u})`; if (g.held && (this.next -= dt) <= 0) { this.next = 0.13; this.on.tick('hold', this.part, g.y); } }
    if (this.kind === 'sneak') { const s = { away: 'Not looking', turn: 'Careful', look: 'Looking!' }[g.is]; if (this.text.textContent !== s) this.text.textContent = s; this.root.dataset.how = { away: 'yes', turn: '', look: 'no' }[g.is]; this.far.style.transform = `scaleX(${g.u})`; this.time.style.transform = `scaleX(${clamp(1 - g.t / g.long, 0, 1)})`; }
    if (this.kind === 'run') this.time.style.transform = `scaleX(${g.u})`; if (this.kind === 'still') { this.mark.style.left = `${50 + 50 * g.x}%`; this.time.style.transform = `scaleX(${clamp(1 - g.t / g.long, 0, 1)})`; }
    if (this.kind === 'mash') this.mark.style.left = `${50 + 50 * g.u}%`;
    if (this.kind === 'beat') g.beats.forEach((b, i) => { const d = this.dots[i], x = (b.at - g.t) / 1.6; d.style.left = `${16 + 84 * x}%`; d.style.opacity = b.hit !== null ? 0 : clamp((1.05 - x) * 6, 0, 1); });
    if (this.kind === 'says') {
      if (asked && !g.now && asked.says) { this.on.tick('says', 'no'); this.on.wet(); } else if (asked && !g.now) this.on.tick('says', 'yes'); if (!g.now && g.gap < 0.2) this.on.glance(0, 0);
      const text = g.now ? `${g.now.says ? 'Lily says: ' : ''}${g.now.says ? WAYS[g.now.way][0].toLowerCase() : WAYS[g.now.way][0]}` : g.how === 'yes' ? 'Good' : g.how === 'no' ? 'No' : ''; if (text !== this.shown) { this.shown = text; this.text.textContent = text || '\u00a0'; this.root.dataset.how = g.now ? '' : g.how ?? ''; if (g.now) this.on.tick('says', 'new'); }
      this.time.style.transform = `scaleX(${g.now ? clamp(g.left / g.long, 0, 1) : 0})`;
    }
    if (how) this.end(how);
  }
}
