import { TALK, HINTS, CHARMER, TRIES, GIVEN_UP, REACT } from './lines.js';

const HEARS = 3.0, REACH = 2.1, LEFT = 6.5, SEES = 13;              // m: from where they speak up, from where she can start it, and when they give up talking to her back
const COSY = 240, EERIE = 200;                          // s in the village before anybody hints at anything, and between two hints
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
    this.now = null;                                    // { p, lines, i, wait }
    for (const p of stroll.people) { p.saying = null; p.quiet = 0; p.said = 0; }
  }
  get busy() { return !!this.now; }

  /** The nearest person she could talk to, if she is close enough. */
  near(x, z) {
    if (this.busy) return null;
    let best = null, d = REACH; for (const p of this.stroll.people) { const q = Math.hypot(p.x - x, p.z - z); if (q < d) { d = q; best = p; } }
    return best;
  }
  /** What this one has to say now. */
  choose(p) {
    const id = p.who.id;
    if (p === this.suitor) return this.tries < TRIES.length ? TRIES[this.tries++] : GIVEN_UP[p.said++ % GIVEN_UP.length];
    if (HINTS[id] && this.time > COSY && this.time - this.hinted > EERIE && this.random() < 0.4) { this.hinted = this.time; return HINTS[id]; }
    return TALK[id][p.said++ % TALK[id].length];
  }
  /** She goes up to somebody and talks. */
  start(p) { if (this.busy) return; if (p === this.suitor) this.pause = between(this.random, 45, 70); this.begin(p, this.choose(p), true); }
  /** `stay`: they stop for it and turn to her. */
  begin(p, lines, stay) {
    if (this.now) this.end();
    this.now = { p, lines, i: -1, wait: 0, stay }; p.hold = stay; p.come = null; p.quiet = between(this.random, 45, 80); this.next();
  }
  next() {
    const n = this.now; n.i++;
    if (n.i >= n.lines.length) return this.end();
    const line = n.lines[n.i];
    if (n.i % 2) { this.say(...line); n.wait = 0.9 + line[0].length * 0.05; } // time to read it
    else { n.p.saying = { text: line, shown: 0, left: 2.2 + line.length * 0.03 }; n.wait = 0.8 + line.length * (PER_LETTER + 0.018); }
  }
  /** Get on with it. */
  hurry() { if (this.now) this.now.wait = 0; }
  end() {
    const n = this.now; if (!n) return;
    n.p.hold = false; this.now = null; this.gap = between(this.random, 8, 15);
    if (n.p === this.suitor && n.stay) { n.p.wait = 0; this.stroll.leave(n.p); }     // off he goes
  }
  stop() { this.end(); for (const p of this.stroll.people) { p.saying = null; p.come = null; } }

  react(p, kind) {
    if (this.now?.stay || p.sore > this.time) return;
    p.sore = this.time + 7; const all = REACT[kind]; this.begin(p, all[Math.floor(this.random() * all.length)], false);
  }
  /** She ran into this one at `speed`. */
  bumped(p, speed) { if (p && speed > 1.4) this.react(p, 'bump'); }
  /** She landed at x, z after a 'Jump' or a 'Bound'. */
  landed(x, z, name) { const p = this.stroll.people.filter((o) => Math.hypot(o.x - x, o.z - z) < 3.8).sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0]; if (p && this.random() < 0.7) this.react(p, name === 'Bound' ? 'leap' : 'jump'); }

  /** Something was smashed at x, z. Everybody near turns on her with a face like thunder, and the nearest says so. */
  broke(x, z) {
    const saw = this.stroll.people.map((p) => [Math.hypot(p.x - x, p.z - z), p]).filter(([d]) => d < SEES).sort((a, b) => a[0] - b[0]).map(([, p]) => p), t = this.stroll.time;
    for (const p of saw) { p.cross = Math.max(p.cross, t) + (p.cross > t ? 1.5 : 4 + 3 * this.random()); p.cross = Math.min(p.cross, t + 11); }
    if (saw[0] && this.random() < 0.85) this.react(saw[0], 'bump');
    return saw;
  }

  /** `her`: { x, z, vx, vz } if she is about on foot or on her board, else null. `free`: she is standing on her own feet with nothing else to do. */
  update(dt, her, free = true) {
    for (const p of this.stroll.people) { const s = p.saying; if (!s) continue; s.shown = Math.min(s.text.length, s.shown + dt / PER_LETTER); if (s.shown >= s.text.length && (s.left -= dt) < 0) p.saying = null; }
    if (!her) { if (this.now) this.stop(); if (this.suitor) this.suitor.come = null; return; }
    this.time += dt; this.gap -= dt; this.pause -= dt;
    const far = (p) => Math.hypot(p.x - her.x, p.z - her.z), speed = Math.hypot(her.vx, her.vz);
    if (this.now) {
      if (far(this.now.p) > LEFT) this.end();
      else if ((this.now.wait -= dt) <= 0) this.next();
      return;
    }
    if (speed > 6) { const p = this.stroll.people.find((o) => far(o) < 1.9 && (o.x - her.x) * her.vx + (o.z - her.z) * her.vz > 0); if (p) return this.react(p, 'sprint'); }
    if (!free) return;
    if (this.stroll.people.some((o) => o.cross > this.stroll.time && far(o) < 8)) return;
    if (this.court(dt, her, far, speed)) return;
    if (this.gap > 0 || speed > 5) return;
    const p = this.stroll.people.find((o) => o !== this.suitor && far(o) < HEARS && this.time > (o.next ?? 0));
    if (p) { p.next = this.time + p.quiet + 45; this.begin(p, this.choose(p), true); }
  }
  /** He sees her standing about, comes over, and tries. Returns true while he is on his way. */
  court(dt, her, far, speed) {
    const p = this.suitor; if (!p || this.tries >= TRIES.length) return false;
    if (!p.come) { if (this.pause > 0 || far(p) > 70 || speed > 2.6) return false; p.come = { t: 0, plan: 0 }; }
    const c = p.come, d = far(p); c.t += dt;
    if (c.t > 60 || d > 80) { p.come = null; this.pause = 30; this.stroll.leave(p); return false; }
    if (d < 1.75) { this.pause = between(this.random, 45, 70); p.way = []; this.begin(p, this.choose(p), true); return true; }
    if (this.time > c.plan) { c.plan = this.time + 0.8; const k = 1.25 / d, to = { x: her.x + (p.x - her.x) * k, z: her.z + (p.z - her.z) * k }; p.wait = 0; p.chat = null; p.goal = to; p.way = this.stroll.paths.find(p, to); if (d < 3) p.way = [to]; }
    return true;
  }
}
