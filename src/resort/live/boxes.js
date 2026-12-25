import { el, button } from '../../lab/bits.js';
import { SHAPES, GRID, cellsOf, rate, pack } from './shapes.js';
import { SKY, FIELD, seen, inGlass } from './stars.js';
import { RIVAL } from './words.js';
import { isTouch } from '../../touch/device.js';
import './live.css';

/** What all of them have in common: one at a time over the village, which waits. Esc shuts it. */
class Box {
  constructor(id, label, { onClose, fx = () => {} }) {
    Object.assign(this, { on: false, onClose, fx }); const r = this.root = el('section', 'live-box', document.body); r.id = id; r.setAttribute('role', 'dialog'); r.setAttribute('aria-label', label); this.body = el('div', 'body', r);
    window.addEventListener('keydown', (e) => { if (!this.on || e.ctrlKey || e.metaKey || e.altKey || document.body.classList.contains('paused')) return; if (e.code === 'Escape' || (e.code === 'KeyE' && !this.busy)) { if (!e.repeat) this.close(); } else if (['Tab', 'Enter', 'Space'].includes(e.code) && document.activeElement?.tagName === 'BUTTON') return e.stopPropagation(); else this.key?.(e); e.preventDefault(); e.stopImmediatePropagation(); }, true);
    window.addEventListener('keyup', (e) => this.on && this.up?.(e), true);
  }
  show() { this.on = true; this.root.classList.add('on'); document.body.classList.add('at-live'); }
  close(why = null) { if (!this.on) return; this.on = false; document.activeElement?.blur?.(); this.root.classList.remove('on'); document.body.classList.remove('at-live'); this.onClose(why); }
  update() {}
}
const pen = (c) => { const k = Math.min(2, window.devicePixelRatio || 1), r = c.getBoundingClientRect(), w = Math.max(1, Math.round(r.width * k)), h = Math.max(1, Math.round(r.height * k)); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } return [c.getContext('2d'), w, h, k]; };

/** A block of ice, and forty seconds. */
export class SculptBox extends Box {
  constructor(o) {
    super('sculpt', 'Ice sculpture', o); const b = this.body, top = el('header', null, b); this.title = el('h2', null, top); this.clock = el('b', 'clock', top); this.canvas = el('canvas', null, b); this.canvas.width = 450; this.canvas.height = 540; this.note = el('p', null, b, `Chip away everything outside the line. ${isTouch ? 'Just drag.' : 'Drag, or arrows and Space.'}`); this.done = button(el('div', 'foot', b), 'Finished', () => this.end()); this.at = [7, 9];
    const c = this.canvas, go = (e) => { const r = c.getBoundingClientRect(), i = Math.floor((e.clientX - r.left) / r.width * GRID.w), j = Math.floor((e.clientY - r.top) / r.height * GRID.h); this.chip(i, j); }; c.addEventListener('pointerdown', (e) => { if (e.button) return; e.preventDefault(); try { c.setPointerCapture(e.pointerId); } catch { /* gone already */ } this.down = e.pointerId; go(e); }); c.addEventListener('pointermove', (e) => { if (this.down === e.pointerId) go(e); }); for (const n of ['pointerup', 'pointercancel']) c.addEventListener(n, () => { this.down = null; });
  }
  open(n, then) { const s = this.shape = SHAPES[n % SHAPES.length]; this.want = cellsOf(s); this.left = this.want.map((r) => r.map(() => true)); this.t = 40; this.busy = true; this.then = then; this.bits = []; this.title.textContent = s.name; this.show(); this.draw(); }
  chip(i, j) { if (!this.on || i < 0 || j < 0 || i >= GRID.w || j >= GRID.h || !this.left[j][i] || this.t <= 0) return; this.left[j][i] = false; this.at = [i, j]; for (let n = 0; n < 5; n++) this.bits.push({ x: i + Math.random(), y: j + Math.random(), u: (Math.random() - 0.5) * 9, v: -3 - 4 * Math.random(), t: 0.5 }); if (performance.now() - (this.last ?? 0) > 45) { this.last = performance.now(); this.fx([{ name: this.want[j][i] ? 'crack' : 'click', gain: this.want[j][i] ? 0.4 : 0.3, rate: 1.6 + 0.6 * Math.random() }]); } }
  key(e) { const [i, j] = this.at, way = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.code]; if (e.code === 'Space') { this.chisel = true; this.chip(i, j); } else if (way) { this.at = [Math.min(GRID.w - 1, Math.max(0, i + way[0])), Math.min(GRID.h - 1, Math.max(0, j + way[1]))]; if (this.chisel) this.chip(...this.at); } }
  up(e) { if (e.code === 'Space') this.chisel = false; }
  end() { if (!this.on || !this.then) return; const t = this.then, out = { id: this.shape.id, name: this.shape.name, score: rate(this.want, this.left), rows: pack(this.left) }; this.then = null; this.busy = false; this.close('done'); t(out); }
  update(dt) { if (!this.on) return; this.t -= dt; for (const b of this.bits) { b.t -= dt; b.v += 22 * dt; b.x += b.u * dt; b.y += b.v * dt; } this.bits = this.bits.filter((b) => b.t > 0); this.clock.textContent = Math.max(0, Math.ceil(this.t)); this.clock.classList.toggle('late', this.t < 8); this.draw(); if (this.t <= 0) this.end(); }
  draw() {
    const [c, W, H] = pen(this.canvas), s = W / GRID.w, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#17244f'); g.addColorStop(1, '#3b5a8c'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    this.left.forEach((r, j) => r.forEach((on, i) => { if (!on) return; const l = 74 + ((i * 7 + j * 13) % 9); c.fillStyle = `hsl(199 70% ${l}%)`; c.fillRect(i * s, j * s, s + 0.5, s + 0.5); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(i * s, j * s, s, s * 0.14); c.fillStyle = 'rgba(30,90,140,.16)'; c.fillRect(i * s, (j + 0.88) * s, s, s * 0.12); }));
    c.strokeStyle = '#d3204f'; c.lineWidth = Math.max(3, s * 0.13); c.lineCap = 'round'; c.beginPath(); this.want.forEach((r, j) => r.forEach((w, i) => { if (!w) return; if (!r[i - 1]) { c.moveTo(i * s, j * s); c.lineTo(i * s, (j + 1) * s); } if (!r[i + 1]) { c.moveTo((i + 1) * s, j * s); c.lineTo((i + 1) * s, (j + 1) * s); } if (!this.want[j - 1]?.[i]) { c.moveTo(i * s, j * s); c.lineTo((i + 1) * s, j * s); } if (!this.want[j + 1]?.[i]) { c.moveTo(i * s, (j + 1) * s); c.lineTo((i + 1) * s, (j + 1) * s); } })); c.stroke();
    c.fillStyle = '#f2fbff'; for (const b of this.bits) { const q = s * 0.3 * (0.4 + b.t); c.fillRect(b.x * s - q / 2, b.y * s - q / 2, q, q); } c.strokeStyle = '#ffd05c'; c.lineWidth = 3; c.strokeRect(this.at[0] * s + 2, this.at[1] * s + 2, s - 4, s - 4);
  }
}

/** The telescope: the sky through a round glass, to be turned about until one of the pictures stands in the middle of it. */
export class StarBox extends Box {
  constructor(o) {
    super('stars', 'Telescope', o); this.found = o.found; this.onFind = o.onFind; const b = this.body; this.canvas = el('canvas', null, b); this.list = el('ul', null, b); this.word = el('p', null, b); button(el('div', 'foot', b), 'Leave', () => this.close()); this.to = [70, 40]; this.held = new Set(); this.go = [0, 0];
    let n = 7; const r = () => (n = (n * 16807) % 2147483647) / 2147483647; this.dust = Array.from({ length: 900 }, () => [r() * 360, Math.asin(r()) * 57.3, 0.3 + r() ** 3 * 1.5, r()]);
    const c = this.canvas; let was = null; c.addEventListener('pointerdown', (e) => { if (e.button) return; e.preventDefault(); try { c.setPointerCapture(e.pointerId); } catch { /* gone already */ } was = [e.clientX, e.clientY]; }); c.addEventListener('pointermove', (e) => { if (!was) return; const k = FIELD / c.getBoundingClientRect().height; this.turn(-(e.clientX - was[0]) * k / Math.max(0.25, Math.cos(this.to[1] / 57.3)), (e.clientY - was[1]) * k); was = [e.clientX, e.clientY]; }); for (const q of ['pointerup', 'pointercancel']) c.addEventListener(q, () => { was = null; });
  }
  turn(x, y) { this.to = [(this.to[0] + x + 360) % 360, Math.min(84, Math.max(6, this.to[1] + y))]; }
  open() { this.near = 0; this.lit = null; this.t = 0; this.held.clear(); this.show(); this.fill(); this.word.textContent = `Turn it ${isTouch ? 'by dragging' : 'with the arrow keys or drag'}. Hold a picture in the middle.`; }
  fill() { const f = this.found(); this.list.replaceChildren(...SKY.map((s) => { const li = el('li', f[s.id] ? 'found' : ''); li.style.setProperty('--tint', s.tint); el('b', null, li, f[s.id] ? s.name : 'Not found yet'); el('small', null, li, f[s.id] ? 'Its board is in her closet.' : s.hint); return li; })); }
  key(e) { this.held.add(e.code); } up(e) { this.held.delete(e.code); }
  update(dt) {
    if (!this.on) return; this.t += dt; const h = (...k) => +k.some((q) => this.held.has(q)), x = h('ArrowRight', 'KeyD') - h('ArrowLeft', 'KeyA'), y = h('ArrowUp', 'KeyW') - h('ArrowDown', 'KeyS'), k = 1 - Math.exp(-7 * dt); this.go[0] += (x - this.go[0]) * k; this.go[1] += (y - this.go[1]) * k; this.turn(this.go[0] * 34 * dt / Math.max(0.3, Math.cos(this.to[1] / 57.3)), this.go[1] * 26 * dt);
    const s = inGlass(this.to), f = this.found(); if (s && !f[s.id]) { this.near += dt; if (this.near > 0.9) { this.near = 0; this.lit = { id: s.id, t: 0 }; this.onFind(s); this.fill(); this.word.textContent = `${s.name}. Lily gets a board of it.`; } } else this.near = 0; if (this.lit) this.lit.t += dt; this.draw(s, f);
  }
  draw(here, f) {
    const [c, W, H] = pen(this.canvas), R = Math.min(W, H) * 0.485, k = R * 2 / FIELD, at = (a) => { const [x, y] = seen(a, this.to); return [W / 2 + x * k, H / 2 - y * k]; }; c.fillStyle = '#0b0810'; c.fillRect(0, 0, W, H); c.save(); c.beginPath(); c.arc(W / 2, H / 2, R, 0, 7); c.clip(); const g = c.createLinearGradient(0, H / 2 - R, 0, H / 2 + R); g.addColorStop(0, '#0a0f2c'); g.addColorStop(1, this.to[1] < 25 ? '#3a3a78' : '#1a1f56'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (const [a, b, m, p] of this.dust) { const [x, y] = at([a, b]); if (Math.hypot(x - W / 2, y - H / 2) > R) continue; c.globalAlpha = 0.45 + 0.35 * Math.sin(this.t * (1 + 2 * p) + p * 40); c.fillStyle = p > 0.85 ? '#ffd9b0' : p < 0.15 ? '#bcd4ff' : '#fff'; const q = m * W / 500; c.fillRect(x - q, y - q, q * 2, q * 2); }
    for (const s of SKY) { const [mx, my] = at(s.at); if (Math.hypot(mx - W / 2, my - H / 2) > R * 2) continue; const P = s.stars.map(([u, v]) => [mx + u * k * 0.62, my - v * k * 0.62]), got = f[s.id], grow = got ? (this.lit?.id === s.id ? Math.min(1, this.lit.t / 1.4) : 1) : 0; if (grow) { c.strokeStyle = s.tint; c.lineCap = 'round'; for (const [w, a] of [[9, 0.16], [4, 0.35], [1.6, 1]]) { c.lineWidth = w * W / 640; c.globalAlpha = a; s.lines.forEach(([a1, b1], i) => { const u = Math.min(1, Math.max(0, grow * s.lines.length - i)); if (!u) return; c.beginPath(); c.moveTo(...P[a1]); c.lineTo(P[a1][0] + (P[b1][0] - P[a1][0]) * u, P[a1][1] + (P[b1][1] - P[a1][1]) * u); c.stroke(); }); } } c.globalAlpha = 1; for (const [x, y] of P) { const q = W / 640 * (3.1 + 0.8 * Math.sin(this.t * 3 + x)); c.fillStyle = s.tint; c.globalAlpha = 0.4; c.beginPath(); c.arc(x, y, q * 2, 0, 7); c.fill(); c.globalAlpha = 1; c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, q, 0, 7); c.fill(); } }
    c.globalAlpha = 1; c.strokeStyle = here && !f[here.id] ? here.tint : 'rgba(255,240,210,.35)'; c.lineWidth = 2; c.beginPath(); c.arc(W / 2, H / 2, R * 0.33, 0, 7); c.stroke(); if (this.near) { c.lineWidth = 6; c.beginPath(); c.arc(W / 2, H / 2, R * 0.33, -1.57, -1.57 + 6.283 * this.near / 0.9); c.stroke(); } c.restore(); c.strokeStyle = '#c9992e'; c.lineWidth = R * 0.05; c.beginPath(); c.arc(W / 2, H / 2, R, 0, 7); c.stroke();
  }
}

/** A letter from over the ridge, and what she may write back. */
export class LetterBox extends Box {
  constructor(o) { super('letter', 'Letter', o); el('h2', null, this.body, `From ${RIVAL.name}, ${RIVAL.town}`); this.text = el('p', 'script', this.body); this.answers = el('div', 'answers', this.body); }
  open(l, picks, then) { this.text.textContent = l.text; this.answers.replaceChildren(...picks.map((t, i) => { const b = button(null, undefined, () => { this.close('said'); then(i); }); el('kbd', null, b, String(i + 1)); el('span', null, b, t.replace(/\*/g, '')); return b; })); this.show(); }
  key(e) { const n = +(/^(?:Digit|Numpad)([1-9])$/.exec(e.code)?.[1] ?? 0); if (n && !e.repeat) this.answers.children[n - 1]?.click(); }
}
/** The village paper, one page, fresh every time. */
export class Paper extends Box {
  constructor(o) { super('paper', 'The Daily Lily', o); }
  open(p) {
    const b = this.body; b.replaceChildren(); const top = el('header', null, b); el('span', null, top, `No. ${p.no}`); el('h2', null, top, 'The Daily Lily'); el('span', null, top, 'One smile'); const main = el('article', 'lead', b); el('h3', null, main, p.head); if (p.img) { const f = el('figure', null, main), i = el('img', null, f); i.src = p.img; i.alt = 'Lily, in mid-air'; el('figcaption', null, f, p.caption); } el('p', null, main, p.text);
    const row = el('div', 'columns', b); for (const [h, t] of p.columns) { const a = el('article', null, row); el('h4', null, a, h); el('p', null, a, t.replace(/\*/g, '')); } const foot = el('footer', null, b); el('span', null, foot, p.editor); button(foot, 'Fold it up', () => this.close()); this.show();
  }
}
