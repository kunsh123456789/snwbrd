import { TALK, HINTS, CHARMER, TRIES, GIVEN_UP, REACT, WRECKED, ABOUT, MINE, CHILDREN, RAMPAGE, NICE_ONE } from './lines.js';
import { NOTICED } from './chatter.js';
import { BIKINI, OUTFIT } from './beachwear.js';

const HEARS = 3.0, REACH = 2.1, LEFT = 6.5, SEES = 13;              // m: from where they speak up, from where she can start it, and when they give up talking to her back
const COSY = 240, EERIE = 200;                          // s in the village before anybody hints at anything, and between two hints
const EARSHOT = 45, RUN = 8, AGAIN = 90;                  // m a shout carries; s between two things broken for it to be one spree; s before a line about it is used again
const UPWARD = 90;                                      // s between two remarks about the sky
const PER_LETTER = 1 / 38;
const between = (random, a, b) => a + random() * (b - a);

/**
 * Who says what to Lily, and when: a word as she goes by, a proper exchange if she asks, a shout if she runs into somebody,
 * and one man who keeps trying. One conversation at a time. Knows nothing about the page: `p.saying` is what a person is saying,
 * { text, shown, left }, and her own answers go to `say(text, face)`.
 */
export class Talk {
  constructor(stroll, say, random = Math.random) {
    Object.assign(this, { stroll, say, random });
    this.time = 0; this.gap = 6; this.hinted = -1e9; this.tries = 0; this.suitor = stroll.people.find((p) => p.who.id === CHARMER); this.pause = 25;
    this.wrecked = 0; this.last = -1e9; this.told = 0; this.used = new Map(); this.lost = 0; // how many in this spree, when the last one went, how much has been said of it
    this.now = null;                                    // { p, lines, i, wait }
    for (const p of stroll.people) { p.saying = null; p.quiet = 0; p.said = 0; }
  }
  get busy() { return !!this.now; }
  beach = null;                                         // which bikini she has on, if she has: a function that says, one of beachwear.js BEACH, or null
  rude = null; harsh = null;                            // what a grown-up says that is not for children: functions of who (and of what happened), a line or null
  sky = null;                                           // what the weather is like, for a word about that: a function that says

  /** The nearest person she could talk to, if she is close enough. */
  near(x, z) {
    if (this.busy) return null;
    let best = null, d = REACH; for (const p of this.stroll.people) { if (p.out) continue; const q = Math.hypot(p.x - x, p.z - z); if (q < d) { d = q; best = p; } }
    return best;
  }
  /** What this one has to say now. */
  choose(p) {
    const id = p.who.id;
    if (this.stroll.day?.id === id) return this.stroll.day.how === 'won' ? ['Yes, mommy.'] : [null, ['Yes, mommy.', 'eyeroll']]; // whoever lost the race says it all day: story/errands.js
    if (id === 'grandma' && this.printed?.() && !this.admired) { this.admired = true; return NICE_ONE; }
    { const l = p !== this.suitor && this.news?.(p); if (l) return l; } // about what has been built: build/Town.js
    { const l = this.chilly(p); if (l) return l; }
    { const l = p !== this.suitor && !CHILDREN.includes(id) && this.rude?.(p); if (l) return l; } // with Sussy on: core/rude.js
    if (p === this.suitor) return this.tries < TRIES.length ? TRIES[this.tries++] : GIVEN_UP[p.said++ % GIVEN_UP.length];
    if (HINTS[id] && this.time > COSY && this.time - this.hinted > EERIE && this.random() < 0.4) { this.hinted = this.time; return HINTS[id]; }
    const seen = !CHILDREN.includes(id) && p.said > 0 && NOTICED[this.sky?.()]; if (seen && this.time - (this.looked ?? -1e9) > UPWARD && this.random() < 0.35) { this.looked = this.time; return seen[Math.floor(this.random() * seen.length)]; }
    return TALK[id] ? TALK[id][p.said++ % TALK[id].length] : null; // null: nothing but a wave
  }
  /** She is out in a bikini: both of their own lines about it first, one after the other, and from then on only now and then. */
  chilly(p) {
    const on = this.beach?.(), own = on && BIKINI[p.who.id]; if (!own) return null; const n = p.chilled ?? 0; if (n >= own.length && this.random() > 0.35) return null;
    if (n && !CHILDREN.includes(p.who.id) && OUTFIT[on] && this.dressed !== on && this.random() < 0.4) { this.dressed = on; return OUTFIT[on][0]; }
    p.chilled = n + 1; return own[n % own.length];
  }
  /** She goes up to somebody and talks. */
  start(p) { if (this.busy) return; if (p === this.suitor) this.pause = between(this.random, 45, 70); const l = this.choose(p); if (l) this.begin(p, l, true); else this.wave(p); }
  /** Somebody without a line of their own yet. */
  wave(p) { p.sign = { what: 'wave', until: this.stroll.time + 1.9 }; p.wait = Math.max(p.wait, 2.5); }
  /** `stay`: they stop for it and turn to her. `loud`: shouted after her, however fast she goes. */
  begin(p, lines, stay, loud = false) {
    if (this.now) this.end();
    this.now = { p, lines, i: -1, wait: 0, stay, loud }; p.hold = stay || loud; this.lost = 0; p.come = null; p.quiet = between(this.random, 45, 80); this.next();
  }
  next() {
    const n = this.now; n.i++;
    if (n.i >= n.lines.length) return this.end();
    const line = n.lines[n.i];
    if (n.i % 2) { this.say(...line); n.wait = 0.9 + line[0].length * 0.05; } // time to read it
    else if (line === null) { n.p.sign = { what: 'laugh', until: this.stroll.time + 1.5 }; n.wait = 1; }
    else { n.p.saying = { text: line, shown: 0, left: 2.2 + line.length * 0.03, loud: n.loud }; n.wait = n.loud ? 0.7 + line.length * 0.03 : 0.8 + line.length * (PER_LETTER + 0.018); }
  }
  /** Held for one of story/errands.js, by somebody or by Lily alone (null): nobody else speaks up until it is over. */
  keep(p) { if (this.now) this.end(); if (p) { this.now = { p, lines: [], i: 0, wait: Infinity, stay: true, kept: true }; p.hold = true; p.come = null; p.saying = null; } else this.gap = Math.max(this.gap, 12); }
  /** Get on with it. */
  hurry() { if (this.now && !this.now.kept) this.now.wait = 0; }
  end() {
    const n = this.now; if (!n) return;
    n.p.hold = false; this.now = null; this.gap = between(this.random, 8, 15);
    if (n.p === this.suitor && n.stay && !n.kept) { n.p.wait = 0; this.stroll.leave(n.p); }     // off he goes
  }
  stop() { this.end(); for (const p of this.stroll.people) { p.saying = null; p.come = null; } }

  react(p, kind) {
    if (this.now?.stay || p.sore > this.time) return;
    p.sore = this.time + 7; const all = this.harsh?.(p, kind) ?? REACT[kind]; this.begin(p, all[Math.floor(this.random() * all.length)], false);
  }
  /** She ran into this one at `speed`. */
  bumped(p, speed) { if (p && speed > 1.4) this.react(p, 'bump'); }
  /** She landed at x, z after a 'Jump' or a 'Bound'. */
  landed(x, z, name) { const p = this.stroll.people.filter((o) => Math.hypot(o.x - x, o.z - z) < 3.8).sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0]; if (p && this.random() < 0.7) this.react(p, name === 'Bound' ? 'leap' : 'jump'); }

  /** Something was smashed at x, z, while she was going `v`. Everybody near turns on her with a face like thunder, and one of them says so. */
  broke(x, z, kind = '', v = null) {
    const t = this.stroll.time, speed = v ? Math.hypot(v.x, v.z) : 0;
    const rank = (p) => { const dx = p.x - x, dz = p.z - z; return Math.hypot(dx, dz) - (speed > 1 ? 6 * (dx * v.x + dz * v.z) / speed / (Math.hypot(dx, dz) || 1) : 0); }; // rather one she is heading for than one she has left behind
    const saw = this.stroll.people.filter((p) => Math.hypot(p.x - x, p.z - z) < SEES).sort((a, b) => rank(a) - rank(b));
    this.wrecked = t - this.last < RUN ? this.wrecked + 1 : 1; if (this.wrecked === 1) this.told = 0; this.last = t;
    for (const p of saw) { p.cross = Math.max(p.cross, t) + (p.cross > t ? 1.5 : 4 + 3 * this.random()); p.cross = Math.min(p.cross, t + 11); }
    if (!saw.length) return saw;
    const grown = saw.filter((p) => !CHILDREN.includes(p.who.id)), angry = grown.filter((p) => !MINE[p.who.id]?.calm);
    const spree = RAMPAGE.findLast(([n]) => this.wrecked >= n);
    if (spree && spree[0] > this.told && angry[0]) { this.told = spree[0]; if (spree === RAMPAGE.at(-1)) this.wrecked = this.told = 0; this.shout(angry[0], spree[1]); return saw; }
    if (this.now?.loud) { const o = saw.find((p) => p !== this.now.p && !p.saying && !(p.sore > this.time) && !MINE[p.who.id]?.calm); if (o) { o.sore = this.time + 7; o.saying = { text: this.random() < 0.5 ? 'Oi!' : 'Hey!', shown: 0, left: 1.6, loud: true }; } return saw; }
    const fresh = (lines) => lines && !(this.used.get(lines) > this.time - AGAIN);
    const own = saw.filter((p) => { const m = MINE[p.who.id]; return m && (!m.of || m.of.includes(kind)) && fresh(m.lines); }), said = WRECKED[ABOUT[kind]];
    const p = own.find((o) => MINE[o.who.id].of?.length === 1) ?? (own.length && (!fresh(said) || !angry.length || this.random() < 0.55) ? own[0] : null);
    if (p) { if (MINE[p.who.id].calm) p.cross = 0; this.shout(p, MINE[p.who.id].lines); } else if (fresh(said) && angry[0]) this.shout(angry[0], said); else { const o = saw.find((q) => !MINE[q.who.id]?.calm); if (o) this.react(o, 'bump'); }
    return saw;
  }
  shout(p, lines) { this.used.set(lines, this.time); p.sore = this.time + 7; this.begin(p, lines, false, true); }

  /** `her`: { x, z, vx, vz } if she is about on foot or on her board, else null. `free`: she is standing on her own feet with nothing else to do. */
  update(dt, her, free = true) {
    for (const p of this.stroll.people) { const s = p.saying; if (!s) continue; s.shown = Math.min(s.text.length, s.shown + dt / PER_LETTER); if (s.shown >= s.text.length && (s.left -= dt) < 0) p.saying = null; }
    if (this.now?.kept) return;
    if (!her && this.now?.loud && (this.lost += dt) < 2) { if ((this.now.wait -= dt) <= 0) this.next(); return; } // only in the air
    if (!her) { if (this.now) this.stop(); if (this.suitor) this.suitor.come = null; return; }
    this.time += dt; this.gap -= dt; this.pause -= dt;
    const far = (p) => Math.hypot(p.x - her.x, p.z - her.z), speed = Math.hypot(her.vx, her.vz);
    if (this.now) {
      if (this.now.p.out) return this.end(); this.lost = 0; if (far(this.now.p) > (this.now.loud ? EARSHOT : LEFT)) this.end();
      else if ((this.now.wait -= dt) <= 0) this.next();
      return;
    }
    if (speed > 6) { const p = this.stroll.people.find((o) => !o.out && far(o) < 1.9 && (o.x - her.x) * her.vx + (o.z - her.z) * her.vz > 0); if (p) return this.react(p, 'sprint'); }
    if (!free) return;
    if (this.stroll.people.some((o) => o.cross > this.stroll.time && far(o) < 8)) return;
    if (this.court(dt, her, far, speed)) return;
    if (this.gap > 0 || speed > 5) return;
    const p = this.stroll.people.find((o) => o !== this.suitor && !o.out && far(o) < HEARS && this.time > (o.next ?? 0));
    if (p) { p.next = this.time + p.quiet + 45; const l = this.choose(p); if (l) this.begin(p, l, true); else { this.wave(p); p.next += 40; this.gap = 5; } }
  }
  /** He sees her standing about, comes over, and tries. Returns true while he is on his way. */
  court(dt, her, far, speed) {
    const p = this.suitor; if (!p || this.tries >= TRIES.length) return false;
    if (p.out) return false; if (!p.come) { if (this.pause > 0 || far(p) > 70 || speed > 2.6) return false; p.come = { t: 0, plan: 0 }; }
    const c = p.come, d = far(p); c.t += dt;
    if (c.t > 60 || d > 80) { p.come = null; this.pause = 30; this.stroll.leave(p); return false; }
    if (d < 1.75) { this.pause = between(this.random, 45, 70); p.way = []; this.begin(p, this.choose(p), true); return true; }
    if (this.time > c.plan) { c.plan = this.time + 0.8; const k = 1.25 / d, to = { x: her.x + (p.x - her.x) * k, z: her.z + (p.z - her.z) * k }; p.wait = 0; p.chat = null; p.goal = to; p.way = this.stroll.paths.find(p, to); if (d < 3) p.way = [to]; }
    return true;
  }
}
