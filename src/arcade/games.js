/**
 * What runs on the machines in the basement. The screen is 192 by 144. Each game: `step(dt, i)` with i = { x: -1..1, at: where a finger is (0..192) or null, fire: held, hit: just pressed }, `draw(c)`, `score`, `over`.
 * It says what is to be heard through `say(what)`: hit, good, bad, up. Nothing here knows about the page.
 */
export const W = 192, H = 144;
const INK = '#1b1a22', PINK = '#e2648f', GOLD = '#f2c14e', TEAL = '#5fd0c4', RED = '#e9574a', CREAM = '#f8f1ea', clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const px = (c, q, x, y, w, h) => { c.fillStyle = q; c.fillRect(Math.round(x), Math.round(y), w, h); };
export const word = (c, t, x, y, q = CREAM, s = 9, a = 'left') => { c.fillStyle = q; c.font = `bold ${s}px ui-monospace, Menlo, Consolas, monospace`; c.textAlign = a; c.fillText(t, x, y); };
/** Little pictures: one letter a dot. */
const ART = {
  pig: ['.pp....pp.', 'pppppppppp', 'ppkppppkpp', 'pppddddppp', 'pppdkkdppp', 'pppddddppp', '.pppppppp.', '..pp..pp..'],
  her: ['..hhhh..', '.hhhhhh.', '.hssssh.', '.hskskh.', '..ssss..', '.jjjjjj.', 'jjjjjjjj', '..jjjj..', '..j..j..', 'bbbbbbbb'],
  tree: ['...g...', '..ggg..', '..gwg..', '.ggggg.', '.gwggg.', 'ggggwgg', 'ggggggg', '...t...'],
  heart: ['.r.r.', 'rrrrr', 'rrrrr', '.rrr.', '..r..'], flag: ['of', 'off', 'offf', 'off', 'o', 'o', 'o'], rock: ['..aaa..', '.aaaaa.', 'aawaaaa', 'aaaaaaa'],
}, INKS = { p: '#f2a7b5', d: '#d2708a', k: INK, h: '#6b3a2e', s: '#f0c6a4', j: '#33303c', b: '#e0703c', g: '#2f7a52', w: '#eaf6ff', t: '#6b4630', r: RED, o: '#4a3a40', f: GOLD, a: '#7d8794' };
export const art = (c, name, x, y, n = 1, only = null) => ART[name].forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== '.') { c.fillStyle = only ?? INKS[row[i]]; c.fillRect(Math.round(x) + i * n, Math.round(y) + j * n, n, n); } });
class Game { constructor(say = () => {}, rand = Math.random) { this.say = say; this.rand = rand; this.score = 0; this.over = false; this.t = 0; this.notes = []; this.start(); } note(t, x, y, q = GOLD) { this.notes.push({ t, x, y, q, a: 0 }); } tick(dt) { this.t += dt; this.notes = this.notes.filter((n) => (n.a += dt) < 0.7); } tell(c) { for (const n of this.notes) word(c, n.t, clamp(n.x, 24, W - 24), n.y - n.a * 14, n.q, 8, 'center'); } lose() { if (!this.over) { this.over = true; this.say('bad'); } } }

/** Down, between the trees. Flags count, and so does going past a tree by a hair. */
export class Powder extends Game {
  start() { this.x = 92; this.v = 0; this.things = []; this.next = 0; this.trail = []; this.lane = 96; }
  get speed() { return Math.min(170, 62 + this.t * 2.3); }
  step(dt, i) {
    if (this.over) return; this.tick(dt); const v = this.speed; this.score += dt * v * 0.12; const want = i.at !== null ? clamp((i.at - this.x - 4) / 12, -1, 1) : i.x; this.v += (want * 105 - this.v) * (1 - Math.exp(-9 * dt)); this.x = clamp(this.x + this.v * dt, 2, W - 10);
    if ((this.next -= dt * v) <= 0) { this.next = 24; this.lane = clamp(this.lane + (this.rand() - 0.5) * 66, 34, W - 34); const free = Math.max(19, 31 - this.t * 0.16); for (let k = 0; k < 3; k++) { const x = this.rand() * W; if (Math.abs(x - this.lane) > free) this.things.push({ kind: this.rand() < 0.2 ? 'rock' : 'tree', x: x - 7, y: H + 6 }); } if (this.rand() < 0.5) this.things.push({ kind: 'flag', x: this.lane - 3 + (this.rand() - 0.5) * 20, y: H + 6 }); }
    for (const o of this.things) {
      o.y -= v * dt; if (o.gone || o.y > 48 || o.y < 14) continue; const flag = o.kind === 'flag', w = flag ? 6 : 14, foot = o.y + (o.kind === 'tree' ? 11 : 4), dx = Math.max(o.x - (this.x + 7), this.x + 1 - (o.x + w)), touch = foot > 34 - 2 && foot < 34 + 9;
      if (flag) { if (dx < 1 && touch) { o.gone = true; this.score += 25; this.note('+25', o.x, 30); this.say('good'); } } else if (dx < -3 && touch) { this.hit = o; this.lose(); } else if (!o.near && dx < 3 && touch) { o.near = true; this.score += 15; this.note('CLOSE', this.x, 26, TEAL); this.say('up'); }
    }
    this.things = this.things.filter((o) => o.y > -20 && !o.gone); this.trail.push([this.x + 4, 44]); for (const p of this.trail) p[1] -= v * dt; if (this.trail.length > 60) this.trail.shift();
  }
  draw(c) { px(c, '#eaf4fb', 0, 0, W, H); for (let k = 0; k < 14; k++) px(c, '#d3e4f0', (k * 53) % W, (k * 37 - this.t * 62 * 1.4) % (H + 20) < 0 ? ((k * 37 - this.t * 87) % (H + 20)) + H + 20 : (k * 37 - this.t * 87) % (H + 20), 9, 2); for (const [x, y] of this.trail) px(c, '#b9cfdf', x, y, 2, 3); for (const o of this.things) art(c, o.kind, o.x, o.y, 2); art(c, 'her', this.x, 34, 1); if (this.over && this.t % 0.4 < 2) word(c, 'OW', this.x + 4, 30, RED, 10, 'center'); this.tell(c); }
}
/** Pigs from space. They want their mud back. */
export class Invaders extends Game {
  start() { this.x = 92; this.lives = 3; this.wave = 0; this.shots = []; this.mud = []; this.cool = 0; this.safe = 0; this.line(); }
  line() { this.wave++; this.pigs = []; for (let r = 0; r < 4; r++) for (let k = 0; k < 7; k++) this.pigs.push({ x: 16 + k * 21, y: 14 + r * 13 + Math.min(24, this.wave * 4), r }); this.way = 1; this.of = this.pigs.length; }
  step(dt, i) {
    if (this.over) return; this.tick(dt); this.safe -= dt; this.x = clamp(this.x + (i.at !== null ? clamp((i.at - this.x - 5) / 5, -1, 1) : i.x) * 95 * dt, 2, W - 12);
    if ((this.cool -= dt) <= 0 && (i.fire || i.hit) && this.shots.length < 3) { this.cool = 0.24; this.shots.push({ x: this.x + 4, y: 124 }); this.say('hit'); }
    const v = (9 + 6 * this.wave) * (1 + 2.4 * (1 - this.pigs.length / this.of)); let turn = false; for (const p of this.pigs) { p.x += this.way * v * dt; if (p.x < 3 || p.x > W - 13) turn = true; } if (turn) { this.way *= -1; for (const p of this.pigs) { p.x = clamp(p.x, 3, W - 13); p.y += 4.5; } }
    if (this.pigs.length && this.rand() < dt * (0.5 + 0.22 * this.wave)) { const p = this.pigs[Math.floor(this.rand() * this.pigs.length)]; this.mud.push({ x: p.x + 4, y: p.y + 8 }); }
    for (const s of this.shots) { s.y -= 190 * dt; const p = this.pigs.find((q) => s.x > q.x - 1 && s.x < q.x + 10 && s.y > q.y && s.y < q.y + 9); if (p) { this.pigs.splice(this.pigs.indexOf(p), 1); s.y = -9; const n = 10 * (4 - p.r); this.score += n; this.note('OINK', p.x + 5, p.y, PINK); this.say('good'); } } this.shots = this.shots.filter((s) => s.y > 0);
    for (const m of this.mud) { m.y += (54 + 7 * this.wave) * dt; if (m.y > 125 && m.y < 134 && m.x > this.x - 2 && m.x < this.x + 10 && this.safe <= 0) { m.y = 999; this.lives--; this.safe = 1.6; this.say('bad'); if (!this.lives) this.lose(); } } this.mud = this.mud.filter((m) => m.y < H);
    if (this.pigs.some((p) => p.y > 114)) this.lose(); if (!this.pigs.length && !this.over) { this.score += 100; this.note('WAVE +100', 96, 70); this.say('up'); this.line(); }
  }
  draw(c) { px(c, '#120f24', 0, 0, W, H); for (let k = 0; k < 30; k++) px(c, k % 3 ? '#3a3560' : '#8f88c8', (k * 71) % W, (k * 47 + this.t * (4 + (k % 3) * 3)) % H, 1, 1); for (const p of this.pigs) art(c, 'pig', p.x, p.y + (Math.floor(this.t * 3) % 2), 1); for (const s of this.shots) px(c, TEAL, s.x, s.y, 2, 5); for (const m of this.mud) px(c, '#8a5a3a', m.x, m.y, 3, 4); if (this.safe <= 0 || this.t % 0.2 < 0.1) { px(c, TEAL, this.x + 4, 124, 2, 4); px(c, '#8fe0dc', this.x, 128, 10, 5); px(c, TEAL, this.x - 1, 132, 12, 2); } for (let k = 0; k < this.lives; k++) art(c, 'heart', 4 + k * 8, 137, 1); this.tell(c); }
}
/** Knock down his walls, one brick at a time. Behind them is his heart. */
export class Bricks extends Game {
  start() { this.x = 82; this.balls = 3; this.level = 0; this.wall(); this.serve(); }
  wall() { this.level++; this.bricks = []; for (let r = 0; r < 5; r++) for (let k = 0; k < 10; k++) this.bricks.push({ x: 6 + k * 18, y: 18 + r * 8, r, heart: r === 0 && (k === 4 || k === 5) }); }
  serve() { this.ball = null; this.wait = 0; this.run = 0; }
  get wide() { return Math.max(22, 32 - this.level * 3); }
  step(dt, i) {
    if (this.over) return; this.tick(dt); const was = this.x; this.x = clamp(i.at !== null ? this.x + clamp(i.at - this.wide / 2 - this.x, -260 * dt, 260 * dt) : this.x + i.x * 150 * dt, 2, W - 2 - this.wide);
    if (!this.ball) { this.wait += dt; if (i.hit || this.wait > 2.5) { this.ball = { x: this.x + this.wide / 2, y: 126, a: 38 * (this.rand() < 0.5 ? -1 : 1), b: -88 - 10 * this.level }; this.say('hit'); } return; }
    const b = this.ball, n = 3; for (let k = 0; k < n; k++) {
      b.x += b.a * dt / n; b.y += b.b * dt / n; if (b.x < 3) { b.x = 3; b.a = Math.abs(b.a); } if (b.x > W - 3) { b.x = W - 3; b.a = -Math.abs(b.a); } if (b.y < 14) { b.y = 14; b.b = Math.abs(b.b); }
      if (b.b > 0 && b.y > 127 && b.y < 133 && b.x > this.x - 3 && b.x < this.x + this.wide + 3) { const u = (b.x - this.x) / this.wide * 2 - 1, v = Math.min(175, Math.hypot(b.a, b.b) * 1.018), g = clamp(u * 1.05 + (this.x - was) * 0.05, -1.15, 1.15); b.a = v * Math.sin(g); b.b = -v * Math.cos(g); this.run = 0; this.say('hit'); }
      const h = this.bricks.find((q) => b.x > q.x - 2 && b.x < q.x + 18 && b.y > q.y - 2 && b.y < q.y + 9); if (h) { this.bricks.splice(this.bricks.indexOf(h), 1); const side = Math.min(Math.abs(b.x - h.x), Math.abs(b.x - h.x - 16)) < Math.min(Math.abs(b.y - h.y), Math.abs(b.y - h.y - 7)); if (side) b.a *= -1; else b.b *= -1; this.run++; const s = h.heart ? 60 : 10 * Math.min(4, this.run); this.score += s; this.note(h.heart ? 'SWOON' : `+${s}`, h.x + 8, h.y, h.heart ? PINK : GOLD); this.say('good'); }
      if (b.y > H + 4) { this.balls--; this.say('bad'); if (this.balls) this.serve(); else this.lose(); return; }
    }
    if (!this.bricks.length) { this.score += 200; this.note('NEXT!', 96, 70); this.say('up'); this.wall(); this.serve(); }
  }
  draw(c) { px(c, '#1c2430', 0, 0, W, H); px(c, '#31405a', 0, 10, W, 2); for (const b of this.bricks) { px(c, [RED, '#e0703c', GOLD, TEAL, '#7a8cff'][b.r], b.x, b.y, 16, 7); px(c, '#ffffff55', b.x, b.y, 16, 1); if (b.heart) { px(c, '#5a1f30', b.x, b.y, 16, 7); art(c, 'heart', b.x + 5, b.y + 1, 1); } } px(c, PINK, this.x, 129, this.wide, 4); px(c, '#f7b6cd', this.x + 2, 129, this.wide - 4, 1); const b = this.ball ?? { x: this.x + this.wide / 2, y: 126 }; px(c, CREAM, b.x - 2, b.y - 2, 4, 4); for (let k = 0; k < this.balls; k++) px(c, CREAM, 4 + k * 7, 138, 4, 4); if (!this.ball) word(c, 'READY?', 96, 92, CREAM, 10, 'center'); this.tell(c); }
}
/** Lean in when the hearts line up. Too soon, and there is a hand in it. */
export class Kiss extends Game {
  start() { this.lives = 3; this.combo = 0; this.round(); }
  round() { this.u = this.rand(); this.way = 1; this.mid = 0.2 + 0.6 * this.rand(); this.size = Math.max(0.055, 0.15 - 0.008 * this.combo - 0.0015 * this.t); this.act = null; }
  get pace() { return 0.75 + 0.075 * this.combo + 0.008 * this.t; }
  step(dt, i) {
    if (this.over) return; this.tick(dt); if (this.act) { if ((this.act.t += dt) > 0.62) { if (!this.lives) return this.lose(); this.round(); } return; }
    this.u += this.way * this.pace * dt; if (this.u > 1) { this.u = 2 - this.u; this.way = -1; } if (this.u < 0) { this.u = -this.u; this.way = 1; }
    if (!i.hit) return; const off = Math.abs(this.u - this.mid);
    if (off < this.size) { const best = off < this.size * 0.3; this.combo++; const n = (best ? 60 : 30) + 5 * Math.min(12, this.combo); this.score += n; this.note(best ? 'MWAH!' : 'SMOOCH', 96, 34, best ? GOLD : PINK); this.say(best ? 'up' : 'good'); this.act = { kiss: true, best, t: 0 }; } else { this.combo = 0; this.lives--; this.note('SLAP', 96, 34, RED); this.say('bad'); this.act = { t: 0 }; }
  }
  face(c, x, side, q, hair, k) { const f = (a, y, w, h, col) => px(c, col, side < 0 ? x + a : x - a - w, y, w, h); f(0, 44, 26, 30, '#f0c6a4'); f(-3, 38, 27, 12, hair); f(-3, 44, 8, side < 0 ? 34 : 12, hair); f(26, 58, 3, 5, '#f0c6a4'); f(17, 53, 3, k ? 1 : 5, INK); f(23, 66, 5, 4, RED); f(8, 74, 10, 8, '#d9a983'); f(-6, 82, 34, 26, q); }
  draw(c) {
    px(c, '#3a1c4d', 0, 0, W, H); for (let k = 0; k < 9; k++) art(c, 'heart', (k * 43 + 10 * Math.sin(this.t + k)) % W, H - ((this.t * 11 + k * 31) % 160), 1 + (k % 2), k % 2 ? '#6a2f6e' : '#54265f'); px(c, '#1d0f28', 0, 108, W, 36);
    const a = this.act, in_ = a?.kiss ? Math.min(1, a.t * 6) : 0, away = a && !a.kiss ? Math.min(1, a.t * 8) : 0; this.face(c, 34 + 26 * in_ + 2 * Math.sin(this.t * 3) - 12 * away, -1, '#33303c', '#6b3a2e', a?.kiss); this.face(c, W - 34 - 26 * in_ - 2 * Math.sin(this.t * 2.6), 1, '#2c6fc4', '#e9c46a', a?.kiss); if (a?.kiss) art(c, 'heart', 86, 44 - a.t * 20, 4); if (away) { px(c, '#f0c6a4', 74 - 4 * away, 56, 16, 9); word(c, '*', 70, 62, GOLD, 20, 'center'); }
    px(c, INK, 20, 118, 152, 12); const l = 22 + 148 * (this.mid - this.size), w = 148 * this.size * 2; px(c, PINK, l, 120, w, 8); px(c, GOLD, l + w * 0.35, 120, w * 0.3, 8); px(c, CREAM, 21 + 148 * this.u, 116, 3, 16); for (let k = 0; k < this.lives; k++) art(c, 'heart', 4 + k * 8, 137, 1); if (this.combo > 1) word(c, `x${this.combo}`, W - 6, 142, GOLD, 9, 'right'); this.tell(c);
  }
}
/** `lil`: what she has scored on it. In the order they stand in. */
export const MACHINES = [
  { id: 'powder', name: 'Powder Run', Game: Powder, lil: 900, how: 'Left and right. Miss the trees, but not by much.', touch: 'Slide your finger. Miss the trees, but not by much.' },
  { id: 'invaders', name: 'Piggy Invaders', Game: Invaders, lil: 1300, how: 'Left and right, Space to shoot.', touch: 'Slide to move. It shoots by itself.' },
  { id: 'bricks', name: 'Brick Date', Game: Bricks, lil: 1100, how: 'Left and right to keep it up. Space lets it go.', touch: 'Slide to keep it up. Tap lets it go.' },
  { id: 'kiss', name: 'Last Kiss II', Game: Kiss, lil: 700, how: 'Space when the marker is on the hearts.', touch: 'Tap when the marker is on the hearts.' },
];
/** The list on the screen: hers three times over, and yours where it belongs. */
export const board = (m, best) => [...[1, 0.72, 0.5].map((k) => ({ who: 'LIL', n: Math.round(m.lil * k / 10) * 10 })), ...(best ? [{ who: 'YOU', n: best, me: true }] : []), { who: 'PIG', n: 10 }].sort((a, b) => b.n - a.n || (b.me ? 1 : -1));
