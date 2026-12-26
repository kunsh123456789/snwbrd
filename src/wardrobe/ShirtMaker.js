import { FONT, LETTERS, MOST, POINTS, STAMPS, clothOf, flat, marks, sizeOf, tidyShirt } from './shirt.js';
import { HUES } from './swimsets.js';
import './shirtmaker.css';

/** Where her T-shirt is drawn on: it lies flat on the table, and she stands next to it with it on. */
const el = (tag, cls, parent, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; parent?.append(e); return e; };
const button = (parent, text, click, id) => { const b = el('button', null, parent, text); b.type = 'button'; if (id) b.dataset.id = id; b.addEventListener('click', click); return b; };
const TOOLS = [['brush', 'Brush'], ['stamp', 'Stamps'], ['words', 'Words'], ['move', 'Move'], ['rub', 'Rubber']], PX = 640, BACK = 80;
const TIPS = { brush: 'Draw on the shirt.', stamp: 'Pick a stamp, then press on the shirt.', words: 'Write something, then press on the shirt.', move: 'Drag a stamp or some words about.', rub: 'Rub out what you don\'t like.' };
export class ShirtMaker {
  /** `onDraw(shirt)` while it is being drawn on, `onChange(shirt)` when a mark is finished, `onSide(back)` to have her turn round, `onClose(changed)`. */
  constructor(parent, { onDraw, onChange, onSide, onClose }) {
    Object.assign(this, { onDraw, onChange, onSide, onClose, on: false, side: 'f', tool: 'brush', color: '#cf2436', wide: 18, size: 110, turn: 0, stamp: 'heart', words: 'LILY', picked: -1 });
    const root = this.root = el('div', 'maker', parent); root.hidden = true;
    const top = el('div', 'maker-top', root); this.sides = [['f', 'Front'], ['b', 'Back']].map(([id, name]) => { const b = button(top, name, () => this.face(id), `side.${id}`); b.side = id; return b; }); this.undoes = button(top, 'Undo', () => this.step(-1), 'undo'); this.redoes = button(top, 'Redo', () => this.step(1), 'redo');
    const c = this.canvas = el('canvas', null, root); c.width = c.height = PX; c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'The T-shirt, laid flat. Draw on it.'); this.layer = document.createElement('canvas'); this.layer.width = this.layer.height = PX;
    this.tip = el('p', 'maker-tip', root); this.tip.setAttribute('aria-live', 'polite');
    const tools = el('div', 'maker-tools', root); tools.setAttribute('role', 'group'); tools.setAttribute('aria-label', 'Tools'); this.tools = TOOLS.map(([id, name]) => { const b = button(tools, name, () => this.take(id), `tool.${id}`); b.tool = id; return b; });
    this.stamps = el('div', 'maker-stamps', root); this.stamps.setAttribute('role', 'group'); this.stamps.setAttribute('aria-label', 'Stamps');
    for (const [id, [name, paint]] of Object.entries(STAMPS)) { const b = button(this.stamps, '', () => { this.stamp = id; this.picked = -1; this.show(); }, `stamp.${id}`), i = el('canvas', null, b), q = i.getContext('2d'); i.width = i.height = 60; q.translate(30, 30); q.scale(24, 24); q.lineCap = q.lineJoin = 'round'; q.fillStyle = q.strokeStyle = '#23151a'; paint(q, '#23151a', '#e6d8cb'); b.title = name; b.setAttribute('aria-label', name); b.stamp = id; }
    const say = this.say = el('label', 'maker-words', root, 'Words'); this.text = el('input', null, say); Object.assign(this.text, { type: 'text', maxLength: LETTERS, value: this.words, autocomplete: 'off', spellcheck: false }); this.text.addEventListener('input', () => { this.words = this.text.value; const m = this.mark; if (m?.[0] === 't' && this.words.trim()) { m[3] = this.words; this.draw(); this.later(); } });
    this.text.addEventListener('change', () => this.settle());
    this.dyes = el('div', 'maker-dyes', root); this.dyes.setAttribute('role', 'group'); this.dyes.setAttribute('aria-label', 'Colour'); for (const [id, name, color] of HUES) { const b = button(this.dyes, '', () => this.dip(color), `ink.${id}`); b.style.setProperty('--c', color); b.title = name; b.setAttribute('aria-label', name); b.color = color; }
    const any = el('label', 'maker-any', this.dyes); any.title = 'Any colour'; this.any = el('input', null, any); this.any.type = 'color'; this.any.value = this.color; this.any.setAttribute('aria-label', 'Any colour'); this.any.addEventListener('input', () => this.dip(this.any.value, false)); this.any.addEventListener('change', () => this.settle());
    const both = el('div', 'maker-slides', root), slide = (name, min, max, set) => { const l = el('label', 'maker-slide', both, name), i = el('input', null, l); Object.assign(i, { type: 'range', min, max }); i.addEventListener('input', () => set(+i.value)); i.addEventListener('change', () => this.settle()); l.input = i; return l; };
    this.big = slide('Size', 0, 100, (v) => { const m = this.mark, s = Math.round(24 * (320 / 24) ** (v / 100)); if (m) { m[2] = s; this.size = s; this.draw(); this.later(); } else if (this.tool === 'brush' || this.tool === 'rub') this.wide = Math.round(4 * (150 / 4) ** (v / 100)); else this.size = s; });
    this.turns = slide('Turn', -180, 180, (v) => { this.turn = v; const m = this.mark; if (m) { m[6] = v; this.draw(); this.later(); } });
    const acts = el('div', 'acts', root); this.ready = button(acts, 'Done', () => this.close(), 'maker.done'); this.ready.classList.add('main'); this.bin = button(acts, 'Delete it', () => this.drop(), 'maker.bin'); this.clears = button(acts, 'Clear this side', () => { if (!this.list.length) return; this.shirt[this.side] = []; this.picked = -1; this.settle(); this.show(); }, 'maker.clear');
    c.addEventListener('pointerdown', (e) => this.down(e)); c.addEventListener('pointermove', (e) => this.move(e)); for (const n of ['pointerup', 'pointercancel']) c.addEventListener(n, () => this.up());
    root.addEventListener('keydown', (e) => { if ((e.ctrlKey || e.metaKey) && e.code === 'KeyZ' && e.target !== this.text) { e.preventDefault(); this.step(e.shiftKey ? 1 : -1); } if ((e.code === 'Delete' || e.code === 'Backspace') && e.target.type !== 'text' && this.mark) { e.preventDefault(); this.drop(); } });
  }
  get list() { return this.shirt[this.side]; }
  /** The stamp or the words that the sliders are about. */
  get mark() { return ['st'.includes(this.list?.[this.picked]?.[0]) ? this.list[this.picked] : null][0]; }
  open(look) { this.look = look; this.shirt = structuredClone(tidyShirt(look.shirt) ?? { f: [], b: [] }); this.past = [JSON.stringify(this.shirt)]; this.at = 0; this.changed = false; this.picked = -1; this.on = true; this.root.hidden = false; this.face('f'); this.tools[0].focus({ preventScroll: true }); document.fonts?.load(`800 40px ${FONT}`).then(() => this.on && this.draw(), () => {}); }
  close() { if (!this.on) return; this.up(); this.settle(); this.on = false; this.root.hidden = true; this.onClose(this.changed); }
  face(side) { this.up(); this.side = side; this.picked = -1; this.show(); this.onSide(side === 'b'); }
  take(tool) { this.tool = tool; if (tool !== 'move') this.picked = -1; this.show(); }
  dip(color, done = true) { this.color = color; if (this.tool === 'rub') this.tool = 'brush'; const m = this.mark; if (m) { m[1] = color; this.later(); } if (done) this.settle(); this.show(); }
  drop() { if (!this.mark) return; this.list.splice(this.picked, 1); this.picked = -1; this.settle(); this.show(); }
  /** Something is finished: it can be undone from here on, and is kept. */
  settle() { const now = JSON.stringify(this.shirt); if (now === this.past[this.at]) return; this.past = [...this.past.slice(0, this.at + 1), now].slice(-BACK); this.at = this.past.length - 1; this.changed = true; this.onChange(tidyShirt(this.shirt)); this.buttons(); }
  step(by) { const to = this.at + by; if (!this.past[to]) return; this.at = to; this.shirt = JSON.parse(this.past[to]); this.picked = -1; this.changed = true; this.onChange(tidyShirt(this.shirt)); this.show(); }
  /** On her as well, but not more than some times a second. */
  later() { if (this.wait) return; this.wait = setTimeout(() => { this.wait = 0; if (this.on) this.onDraw(tidyShirt(this.shirt)); }, 110); }
  // ---- by hand
  where(e) { const r = this.canvas.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 1000, (e.clientY - r.top) / r.height * 1000].map((v) => Math.min(1050, Math.max(-50, Math.round(v)))); }
  get full() { return this.list.length >= MOST || [...this.shirt.f, ...this.shirt.b].reduce((n, m) => n + ('le'.includes(m[0]) ? m.at(-1).length : 0), 0) > POINTS - 400; }
  down(e) {
    if (e.button) return; e.preventDefault(); const [x, y] = this.where(e), { tool } = this; try { this.canvas.setPointerCapture(e.pointerId); } catch { /* a pointer that is gone already */ }
    if (tool === 'move') { this.picked = this.list.findLastIndex((m) => { if (!'st'.includes(m[0])) return false; const a = -m[6] * Math.PI / 180, dx = x - m[4], dy = y - m[5], [w, h] = sizeOf(m); return Math.abs(dx * Math.cos(a) - dy * Math.sin(a)) < Math.max(w, 30) && Math.abs(dx * Math.sin(a) + dy * Math.cos(a)) < Math.max(h, 30); }); const m = this.mark; if (m) { this.drag = [x - m[4], y - m[5]]; this.turn = m[6]; this.size = m[2]; this.color = m[1]; if (m[0] === 't') this.words = this.text.value = m[3]; } this.show(); return; }
    if (this.full) { this.tip.textContent = 'The shirt is full. Undo something, or clear a side.'; return; }
    if (tool === 'stamp' || tool === 'words') { if (tool === 'words' && !this.words.trim()) { this.text.focus(); return; } const words = this.words.trim(), fits = Math.max(24, Math.min(this.size, Math.round(205 / sizeOf(['t', '', 1, words])[0]))); /* as big as goes across her */ this.list.push(tool === 'stamp' ? ['s', this.color, this.size, this.stamp, x, y, this.turn] : ['t', this.color, fits, words, x, y, this.turn]); this.picked = this.list.length - 1; this.drag = [0, 0]; this.draw(); this.later(); return; }
    this.line = [x, y]; this.list.push(tool === 'rub' ? ['e', Math.round(this.wide * 1.6), this.line] : ['l', this.color, this.wide, this.line]); this.draw(); this.later();
  }
  move(e) {
    const m = this.mark; if (this.drag && m) { const [x, y] = this.where(e); m[4] = Math.min(1000, Math.max(0, x - this.drag[0])); m[5] = Math.min(1000, Math.max(0, y - this.drag[1])); this.draw(); this.later(); return; }
    if (!this.line) return; for (const p of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) { const [x, y] = this.where(p), l = this.line; if (Math.hypot(x - l.at(-2), y - l.at(-1)) < 7) continue; if (l.length > 700) { this.up(); return; } l.push(x, y); } this.draw(); this.later();
  }
  up() { if (!this.line && !this.drag) return; this.line = this.drag = null; this.settle(); this.show(); }
  // ---- what there is to see
  buttons() { this.undoes.disabled = this.at < 1; this.redoes.disabled = this.at >= this.past.length - 1; this.bin.hidden = !this.mark; this.clears.disabled = !this.list.length; }
  show() {
    const { tool, mark: m } = this, press = (b, on) => b.setAttribute('aria-pressed', on); for (const b of this.sides) press(b, b.side === this.side); for (const b of this.tools) press(b, b.tool === tool); for (const b of this.stamps.children) press(b, b.stamp === this.stamp); for (const b of this.dyes.children) if (b.color) press(b, b.color.toLowerCase() === this.color.toLowerCase());
    this.stamps.hidden = tool !== 'stamp'; this.say.hidden = tool !== 'words' && m?.[0] !== 't'; this.dyes.hidden = tool === 'rub'; this.turns.hidden = !['stamp', 'words'].includes(tool) && !m; this.big.hidden = tool === 'move' && !m; this.any.value = this.color; this.tip.textContent = TIPS[tool];
    const thin = tool === 'brush' || tool === 'rub'; this.big.input.value = thin && !m ? Math.log(this.wide / 4) / Math.log(150 / 4) * 100 : Math.log((m?.[2] ?? this.size) / 24) / Math.log(320 / 24) * 100; this.turns.input.value = m?.[6] ?? this.turn; this.buttons(); this.draw();
  }
  draw() {
    const q = this.canvas.getContext('2d'), o = this.layer.getContext('2d'), back = this.side === 'b', k = PX / 1000, cut = () => { q.beginPath(); flat(back).forEach(([x, y], i) => q[i ? 'lineTo' : 'moveTo'](x * k, y * k)); q.closePath(); }; q.clearRect(0, 0, PX, PX);
    q.save(); cut(); q.clip(); clothOf(q, this.look, back, PX); o.clearRect(0, 0, PX, PX); marks(o, this.list, PX); q.drawImage(this.layer, 0, 0); q.restore(); cut(); q.lineWidth = 5; q.lineJoin = 'round'; q.strokeStyle = '#23151a'; q.stroke();
    const m = this.mark; if (m) { const [w, h] = sizeOf(m); q.save(); q.scale(k, k); q.translate(m[4], m[5]); q.rotate(m[6] * Math.PI / 180); q.setLineDash([12, 9]); q.lineWidth = 4; q.strokeStyle = '#fff'; q.strokeRect(-w - 8, -h - 8, 2 * w + 16, 2 * h + 16); q.lineDashOffset = 10; q.strokeStyle = '#23151a'; q.strokeRect(-w - 8, -h - 8, 2 * w + 16, 2 * h + 16); q.restore(); }
  }
}
