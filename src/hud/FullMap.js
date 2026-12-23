import { HALF, PX, FOOT, FALL, drawHill, drawTown } from './MiniMap.js';
import { LIMITS } from '../resort/land.js';
import { TERRACE, RUNS } from '../resort/runs.js';
import { drawMountain, pathOf, PEAK } from '../resort/trails.js';
import './fullmap.css';

const SIDE = 50, WIDER = 1.8;                           // m of the hill to either side of its middle, drawn that much wider than it is
const HILL = { x: [-SIDE, SIDE], z: [0, FOOT] }, TOWN = { x: LIMITS.x, z: [FOOT, TERRACE.z + LIMITS.z[1]] };
const el = (tag, cls, parent, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; parent?.append(e); return e; };

/** The whole mountain at once, the hill beside the village at its foot, both with uphill at the top. The game waits while it is open. */
export class FullMap {
  /** `places`: [{ name, at }]. `onClose(click)`: whether the mouse did it. */
  constructor({ terrain, park, village, walls, places, onClose }) {
    Object.assign(this, { terrain, park, village, walls, onClose }); this.on = false;
    const root = this.root = el('section', null, document.body); root.id = 'full-map'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'Map'); root.inert = true;
    const page = el('div', 'page', root), head = el('header', null, page); el('h2', null, head, 'Map'); this.goal = el('p', null, head);
    const maps = el('div', 'maps', page), panel = (cls, area, wide) => { const f = el('figure', cls, maps), title = el('figcaption', null, f), box = el('div', null, f), c = el('canvas', null, box); box.style.setProperty('--shape', ((area.x[1] - area.x[0]) * wide / (area.z[1] - area.z[0])).toFixed(4)); return { f, area, title, box, c }; };
    this.all = panel('all', { x: [0, 1], z: [0, 1] }, 0.86); this.all.title.textContent = 'The mountain'; this.dot = el('i', 'her small'); // all eight ways down, and how far she is on hers
    this.hill = panel('hill', HILL, WIDER); this.town = panel('town', TOWN, 1); this.town.title.textContent = 'Village';
    this.places = places.map((p) => { const name = p.name.replace(/^The /, ''), e = el('span', 'place', this.town.box, name[0].toUpperCase() + name.slice(1)); this.pin(this.town, e, p.at); return { e, name: p.name }; });
    this.way = el('b', 'way'); this.wayName = el('span', null, this.way); el('i', null, this.way); this.her = el('i', 'her');
    this.close_ = el('button', null, page, 'Close'); this.close_.type = 'button'; this.close_.addEventListener('click', () => this.close(true)); root.addEventListener('pointerdown', (e) => { if (e.target === root) this.close(true); });
    window.addEventListener('keydown', (e) => { if (!this.on) return; e.stopImmediatePropagation(); if (['KeyM', 'Escape'].includes(e.code) && !e.repeat) { e.preventDefault(); this.close(false); } }, true);
  }
  pin(panel, e, at) { const { x, z } = panel.area, inside = (v, [a, b]) => Math.min(98, Math.max(2, (v - a) / (b - a) * 100)); if (e.parentNode !== panel.box) panel.box.append(e); e.style.left = `${inside(at.x, x)}%`; e.style.top = `${inside(at.z, z)}%`; }
  /** The names of the places, moved down or up as far as it takes for none to lie on another. `not`: that one has a mark of its own. */
  spread(not) {
    const box = (e, dy = 0) => { const r = e.getBoundingClientRect(); return [r.left - 2, r.top + dy - 1, r.right + 2, r.bottom + dy + 1]; }, hit = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3], edge = this.town.box.getBoundingClientRect();
    const taken = this.way.isConnected ? [box(this.wayName), box(this.way.querySelector('i'))] : [];
    for (const { e, name } of this.places) {
      e.hidden = name === not; if (e.hidden) continue; e.style.transform = ''; const r = e.getBoundingClientRect(), dx = Math.max(0, edge.left - r.left) - Math.max(0, r.right - edge.right), at = box(e); at[0] += dx; at[2] += dx; let dy = 0;
      for (let i = 0; i < 40; i++) { dy = (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 5; const b = [at[0], at[1] + dy, at[2], at[3] + dy]; if (b[1] > edge.top && !taken.some((t) => hit(t, b))) { taken.push(b); break; } }
      e.style.transform = `translate(${dx}px, ${dy}px)`;
    }
  }
  panelOf(at) { return at.z < FOOT ? this.hill : this.town; }

  /** `at`, `way`: where she is and which way she goes. `run`: the name of the hill. `point`: { name, at } to go to, or null. `todo`: what for. */
  open({ at, way, run, id = null, up = false, point, todo }) {
    if (this.on) return; this.on = true; this.from = document.activeElement; const { hill, town } = this;
    if (this.version !== this.terrain.version) { this.version = this.terrain.version; const from = this.drawn = drawHill(this.terrain, this.park, this.drawn), c = hill.c; c.width = SIDE * 2 * PX * WIDER; c.height = from.height; c.getContext('2d').drawImage(from, (HALF - SIDE) * PX, 0, SIDE * 2 * PX, from.height, 0, 0, c.width, c.height); }
    if (!town.done) { town.done = true; const from = drawTown(this.village, this.walls); town.c.width = from.width; town.c.height = from.height; town.c.getContext('2d').drawImage(from, 0, 0); }
    { const c = this.all.c, on = !up && at.z < FOOT && id ? id : null, key = `${on}`; if (this.mountain !== key) { this.mountain = key; c.width = 1032; c.height = 1200; drawMountain(c.getContext('2d'), c.width, c.height, { on }); }
      const r = RUNS.find((q) => q.id === id), way = r && pathOf(r), k = Math.min(1, Math.max(0, at.z / FOOT)) * 40, [x, z] = up ? PEAK : at.z > FOOT ? [0.5, 0.95] : way ? way[Math.round(k)] : [0.5, 0.5]; this.pin(this.all, this.dot, { x, z }); this.hill.f.hidden = up; }
    hill.title.textContent = run; this.goal.textContent = todo ?? ''; this.goal.hidden = !todo;
    this.her.hidden = up; if (!up) this.pin(this.panelOf(at), this.her, at); this.her.style.rotate = `${Math.PI - way}rad`;       // up the page is up the hill, -z
    if (point && !up) { this.wayName.textContent = point.name; this.pin(this.panelOf(point.at), this.way, point.at); this.way.classList.toggle('left', point.at.x > 60); } else this.way.remove();
    this.spread(up ? undefined : point?.name); this.root.inert = false; this.root.classList.add('on'); this.close_.focus({ preventScroll: true });
  }
  close(click = false) { if (!this.on) return; this.on = false; this.root.inert = true; this.root.classList.remove('on'); document.activeElement?.blur(); this.onClose(click); }
}
