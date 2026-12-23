import { TALL, ICING, NAMES, TIPS, SWEETS, rate } from './cookie.js';
import { drawDough, drawStroke, drawSweet } from './bake.js';
import './cookie.css';

const el = (tag, cls, parent, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; parent?.append(e); return e; };
const S = 620, MOST = 1500, ROWS = [['eyes', 'Eyes'], ['smile', 'Smile'], ['hair', 'Hair'], ['clothes', 'Clothes'], ['tidy', 'Tidiness']]; // `MOST`: points of icing that go into the save

/** The gingerbread stall's table: a plain Lily, six colours, three nozzles and some sweets. Then Lily has her say. */
export class CookieBox {
  /** `onRate(score, rows)`, `onDone(what, cookie)`: 'hang', 'eat' or null. */
  constructor({ fx, onRate = () => {}, onDone }) {
    Object.assign(this, { fx, onRate, onDone, on: false, colour: 2, tip: 1, sweet: null }); const r = this.root = el('section', null, document.body); r.id = 'cookie'; r.setAttribute('role', 'dialog'); r.setAttribute('aria-label', 'Decorate a gingerbread Lily');
    const tray = el('div', 'tray', r); this.canvas = el('canvas', null, tray); this.canvas.width = S; this.canvas.height = Math.round(S * TALL); this.canvas.setAttribute('aria-label', 'The gingerbread Lily'); this.c = this.canvas.getContext('2d'); this.under = document.createElement('canvas'); this.under.width = S; this.under.height = this.canvas.height; this.u = this.under.getContext('2d');
    const side = el('div', 'side', r); el('h2', null, side, 'Gingerbread Lily'); const work = this.work = el('div', 'work', side), set = (name, cls) => { const p = el('div', cls, work); p.setAttribute('role', 'group'); p.setAttribute('aria-label', name); el('h3', null, p, name); const l = el('div', null, p); return l; }, button = (to, label, go) => { const b = el('button', null, to); b.type = 'button'; b.setAttribute('aria-label', label); b.title = label; b.addEventListener('click', () => { go(); this.press(); this.fx.play({ name: 'click', gain: 0.4 }); }); return b; };
    const cs = set('Icing', 'icing'); this.colours = ICING.map((hex, i) => { if (!hex) return null; const b = button(cs, NAMES[i], () => { this.colour = i; this.sweet = null; }); b.style.setProperty('--c', hex); return b; });
    const ts = set('Nozzle', 'tips'); this.tips = TIPS.map((t, i) => { const b = button(ts, ['Fine', 'Medium', 'Wide'][i], () => { this.tip = i; this.sweet = null; }); el('i', null, b).style.width = `${7 + 420 * t}px`; return b; });
    const ss = set('Sweets', 'sweets'); this.sweets = SWEETS.map((n, i) => { const b = button(ss, n, () => { this.sweet = i; }), k = el('canvas', null, b); k.width = k.height = 64; drawSweet(k.getContext('2d'), 1000, [i, 32, 32]); return b; });
    this.hint = el('p', 'hint', work); this.hint.setAttribute('role', 'status'); const acts = el('div', 'acts', work), act = (to, text, go, cls) => { const b = el('button', cls, to, text); b.type = 'button'; b.addEventListener('click', go); return b; }; this.back = act(acts, 'Undo', () => this.undo()); act(acts, 'Show her', () => this.judge(), 'main');
    const v = this.verdict = el('div', 'verdict', side); this.rows = el('dl', null, v); this.total = el('p', 'total', v); this.total.setAttribute('role', 'status'); const ends = this.ends = el('div', 'acts', v); this.hang = act(ends, 'Hang it in the lab', () => this.finish('hang'), 'main'); act(ends, 'Eat it', () => this.finish('eat'));
    const at = (e) => { const b = this.canvas.getBoundingClientRect(); return [(e.clientX - b.left) / b.width, (e.clientY - b.top) / b.width]; };
    this.canvas.addEventListener('pointerdown', (e) => { if (e.button || this.judged) return; e.preventDefault(); const p = at(e); if (this.sweet !== null) { if (this.list.length < 400) { this.list.push({ sweet: [this.sweet, ...p.map((n) => Math.round(n * 1000))] }); this.fx.play({ name: 'pop', gain: 0.25, rate: 1.4 }); this.bake(); } return; } this.canvas.setPointerCapture(e.pointerId); this.now = [this.colour, this.tip, ...p.map((n) => Math.round(n * 1000))]; this.draw(); });
    this.canvas.addEventListener('pointermove', (e) => { if (!this.now) return; for (const q of e.getCoalescedEvents?.() ?? [e]) { const [x, y] = at(q).map((n) => Math.round(n * 1000)), l = this.now; if (Math.hypot(x - l.at(-2), y - l.at(-1)) >= 9 && this.count + l.length / 2 < MOST) { l.push(x, y); if (l.length % 24 === 0) this.fx.play({ name: 'cloth', gain: 0.08, rate: 1.8 }); } } this.draw(); });
    for (const n of ['pointerup', 'pointercancel']) this.canvas.addEventListener(n, () => { if (this.now) { this.list.push({ stroke: this.now }); this.now = null; this.bake(); } });
    window.addEventListener('keydown', (e) => {
      if (!this.on || e.metaKey || e.altKey || document.body.classList.contains('paused')) return; const n = +(/^(?:Digit|Numpad)([1-6])$/.exec(e.code)?.[1] ?? 0);
      if (this.judged) { if (e.code === 'Escape' && !e.repeat) this.finish('eat'); } else if (n) { this.colour = n; this.sweet = null; this.press(); } else if (e.code === 'KeyZ' && !e.repeat) this.undo(); else if (e.code === 'Escape' && !e.repeat) this.judge();
      if (['Tab', 'Enter', 'Space'].includes(e.code)) return e.stopPropagation(); e.preventDefault(); e.stopImmediatePropagation();
    }, true);
  }
  get count() { return this.list.reduce((n, l) => n + (l.stroke ? l.stroke.length / 2 - 1 : 1), 0); }
  get cookie() { return { strokes: this.list.filter((l) => l.stroke).map((l) => l.stroke), sweets: this.list.filter((l) => l.sweet).map((l) => l.sweet) }; }
  open() { this.list = []; this.now = null; this.judged = null; this.t = 0; this.on = true; this.root.classList.remove('judged'); this.root.classList.add('on'); document.body.classList.add('at-shop'); this.bake(); this.press(); }
  close() { this.on = false; document.activeElement?.blur(); this.root.classList.remove('on'); document.body.classList.remove('at-shop'); }
  undo() { if (this.now || !this.list.length) return; this.list.pop(); this.fx.play({ name: 'paper', gain: 0.3 }); this.bake(); }
  /** Everything that is finished, once. */
  bake() { const { u } = this; u.clearRect(0, 0, S, this.under.height); drawDough(u, S, !this.judged); for (const l of this.list) if (l.stroke) drawStroke(u, S, l.stroke); for (const l of this.list) if (l.sweet) drawSweet(u, S, l.sweet); this.draw(); this.back.disabled = !this.list.length; this.hint.textContent = this.count >= MOST ? 'The icing is used up.' : 'Draw on her with the mouse. The marks show what goes where.'; }
  draw() { this.c.clearRect(0, 0, S, this.canvas.height); this.c.drawImage(this.under, 0, 0); if (this.now) drawStroke(this.c, S, this.now); }
  press() { this.colours.forEach((b, i) => b?.setAttribute('aria-pressed', this.sweet === null && i === this.colour)); this.tips.forEach((b, i) => b.setAttribute('aria-pressed', this.sweet === null && i === this.tip)); this.sweets.forEach((b, i) => b.setAttribute('aria-pressed', i === this.sweet)); }
  judge() {
    if (this.judged) return; const c = this.cookie; this.judged = rate(c.strokes, c.sweets); this.bake(); this.root.classList.add('judged'); this.rows.replaceChildren(); this.total.textContent = ''; this.ends.hidden = true; const { rows, score } = this.judged;
    this.cells = ROWS.map(([k, name]) => { const d = el('div', null, this.rows); el('dt', null, d, name); el('dd', null, d, `${rows[k]} / 2`); return d; }); this.shown = -1; this.t = 0; this.left = score;
  }
  update(dt) {
    if (!this.on || !this.judged || this.shown > ROWS.length) return; this.t += dt; const n = Math.floor((this.t - 0.3) / 0.42); if (n <= this.shown) return; this.shown++;
    if (this.shown < ROWS.length) { this.cells[this.shown].classList.add('in'); this.fx.play({ name: 'tick', gain: 0.35, rate: 1 + 0.12 * this.shown }); if (this.shown === ROWS.length - 1) this.t -= 0.5; }
    else { this.shown = 99; const { score, rows } = this.judged; this.total.textContent = `Lily: ${score} out of 10`; this.ends.hidden = false; this.hang.focus({ preventScroll: true }); this.fx.play(score >= 5 ? { name: 'bell', gain: 0.16, rate: 1 + 0.08 * score } : { name: 'wood', gain: 0.4, rate: 0.8 }); this.onRate(score, rows); }
  }
  finish(what) { if (this.shown < 99) return; const c = { score: this.judged.score, ...this.cookie }; if (what === 'eat') this.fx.all([0, 0.3, 0.62].map((delay, i) => ({ name: 'crack', gain: 0.22, rate: 1.4 + 0.15 * i, delay }))); else this.fx.play({ name: 'paper', gain: 0.5 }); this.close(); this.onDone(what, c); }
}
