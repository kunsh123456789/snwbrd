import { SLOPE } from '../config.js';
import { LIMITS, SIZE, MID } from '../resort/land.js';
import { TERRACE } from '../resort/runs.js';
import { clock } from '../run/RunScore.js';
import { DayClock, written } from './DayClock.js';
import { WildMap } from '../wild/WildMap.js';
import './minimap.css';

export const FALL = Math.cos((SLOPE.angleDeg * Math.PI) / 180); export const HALF = 72, PX = 2; // PX: pixels of the drawn hill to a metre
const INK = '#23151a', WOODS = '#4a343d', FIRS = '#2b4a3c', STONE = '#8d7d80', SNOW = '#f8f1ea', DRIFT = '#cdbcb2', HOUSE = '#7a4a34', ORANGE = '#ff7a2a', STEEL = '#2c6fc4';
const NEAR = 42, FAR = 78, ON_FOOT = 38; // m to the edge of the map: standing, at full speed, and walking
const FASTEST = 28, OFTEN = 1 / 30;
export const FOOT = TERRACE.z + LIMITS.z[0]; // where the drawing of the village begins and that of the hill ends

const el = (tag, cls, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; parent?.append(e); return e; };
const turnTo = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));

/** From metres across and along the world to the map, with the way `yaw` at the top, `k` pixels to a metre and `x`, `z` at `cx`, `cy`: what `setTransform` takes. */
export function facing(yaw, k, x, z, cx, cy) {
  const s = Math.sin(yaw) * k, c = Math.cos(yaw) * k; // a camera that looks down the hill, along +z, has +x on its left
  return [-c, -s, s, -c, cx + c * x - s * z, cy + s * x + c * z];
}

/** The hill or the village round her, drawn from above, with the time of day under it, and the time of the run while she is on one. */
export class MiniMap {
  /** `walls`, `firs`: of the village. `spots`: places to go to there, [{ id, name, at }]. */
  constructor({ terrain, park, village, walls, spots, onOpen, onTime, summit = null }) {
    Object.assign(this, { terrain, park, village, walls, spots, summit });
    const root = this.root = el('div', null, document.body); root.id = 'minimap';
    this.canvas = el('canvas', null, root); this.canvas.setAttribute('role', 'img'); this.canvas.setAttribute('aria-label', 'Map'); this.g = this.canvas.getContext('2d');
    const b = el('button', null, root); b.type = 'button'; b.setAttribute('aria-label', 'Open the map'); el('kbd', null, b).textContent = 'M'; b.append('Map'); b.addEventListener('click', () => { b.blur(); onOpen(); });
    const g = this.gadget = el('button', 'time', root); g.type = 'button'; g.setAttribute('aria-label', 'Lily Time: change the time and the weather'); el('kbd', null, g).textContent = 'Y'; g.append('Lily Time'); g.addEventListener('click', () => { g.blur(); onTime(); });
    const line = el('p', null, root); this.sky = el('i', null, line); this.hour = el('time', null, line); this.ran = el('b', null, line);
    this.day = new DayClock(); this.twelve = new Intl.DateTimeFormat(undefined, { hour: 'numeric' }).resolvedOptions().hour12 !== false;
    this.beyond = new WildMap(); this.yaw = 0; this.reach = NEAR; this.low = 0; this.wait = 0; this.t = 0;
  }
  put(e, text) { if (e.textContent !== text) e.textContent = text; }

  /** `on`: whether there is anything to show. `map`: false where she is inside. `yaw`: the way the camera looks, or null to leave it. `goal`: { name, at } to go to, or null. `home`: the same, for the way back to the village. `sight`: the same, for something worth riding to. `ran`: s on this run, or null. */
  update(dt, { on, map = true, p, yaw = null, way = 0, speed = 0, foot = false, goal = null, ran = null, sky = 'sunset', at = null, ghost = null, home = null, sight = null }) {
    this.day.update(dt, sky, at); this.root.classList.toggle('on', on); if (!on) { this.fresh = true; return; }
    this.root.classList.toggle('inside', !map); this.sky.className = sky;
    this.put(this.hour, written(this.day.now, this.twelve)); this.put(this.ran, ran === null ? '' : clock(ran).slice(0, -1));
    if (!map) return;
    const k = this.fresh ? 1 : 1 - Math.exp(-6 * dt), wide = foot ? ON_FOOT : NEAR + (FAR - NEAR) * Math.min(1, speed / FASTEST);
    if (yaw !== null) this.yaw += turnTo(this.yaw, yaw) * k; this.reach += (wide - this.reach) * (this.fresh ? 1 : 1 - Math.exp(-1.2 * dt)); this.low += ((foot ? 0 : 1) - this.low) * k; this.t += dt;
    if ((this.wait -= dt) > 0 && !this.fresh) return; this.wait = OFTEN; this.fresh = false;
    this.draw(p, way, goal, ghost, home, sight);
  }
  draw(p, way, goal, ghost = null, home = null, sight = null) {
    const c = this.canvas, g = this.g, css = c.clientWidth || 168, dpr = Math.min(2, window.devicePixelRatio || 1), n = Math.round(css * dpr); if (c.width !== n) c.width = c.height = n;
    if (this.version !== this.terrain.version) { this.version = this.terrain.version; this.hill = drawHill(this.terrain, this.park, this.hill); }
    this.town ??= drawTown(this.village, this.walls);
    const k = n / 2 / this.reach, cx = n / 2, cy = n * (0.5 + 0.22 * this.low), at = facing(this.yaw, k, p.x, p.z, cx, cy);
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = WOODS; g.fillRect(0, 0, n, n);
    g.setTransform(...at); g.imageSmoothingQuality = 'high';
    if (p.z > FOOT - 120) this.beyond.draw(g, p.x, p.z, this.reach * (1.45 + 0.3 * this.low));
    g.drawImage(this.hill, -HALF, 0, HALF * 2, this.hill.height / PX); g.drawImage(this.town, LIMITS.x[0], FOOT, this.town.width / PX, this.town.height / PX);
    if (p.z < 90) this.summit?.draw(g);
    // --- places to go: at the edge of the map when they are further off
    const place = (x, z) => [at[0] * x + at[2] * z + at[4], at[1] * x + at[3] * z + at[5]], pad = 15 * dpr; g.setTransform(1, 0, 0, 1, 0, 0);
    const spots = p.z > FOOT - 40 && !home ? this.spots.filter((s) => s.name !== goal?.name) : []; for (const s of [...spots, sight, home ?? goal]) if (s) {
      const [u, foot] = place(s.at.x, s.at.z), v = foot - 20 * dpr, w = s === goal || s === home, m = w || s === sight, x = Math.min(n - pad * 1.4, Math.max(pad * 1.4, u)), y = Math.min(n - pad, Math.max(pad, v)); if (!m && (x !== u || y !== v)) continue;
      g.font = `700 ${12 * dpr}px Unbounded, "Arial Black", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; const long = g.measureText(s.name).width / 2 + 5 * dpr, x1 = Math.min(n - long - 5 * dpr, Math.max(long + 5 * dpr, x));
      g.fillStyle = w ? ORANGE : INK; g.fillRect(x1 - long, y - 9 * dpr, long * 2, 18 * dpr); g.fillStyle = w ? INK : SNOW; g.fillText(s.name, x1, y + dpr);
    }
    if (ghost) { const [u, v] = place(ghost.x, ghost.z); g.beginPath(); g.arc(u, v, 5.5 * dpr, 0, 7); g.lineWidth = 3 * dpr; g.strokeStyle = INK; g.stroke(); g.fillStyle = '#a9dcff'; g.fill(); }
    // --- herself, pointing the way she goes
    g.translate(cx, cy); g.rotate(-turnTo(this.yaw, way)); g.scale(dpr, dpr);
    g.beginPath(); g.moveTo(0, -10); g.lineTo(7.5, 8); g.lineTo(0, 4); g.lineTo(-7.5, 8); g.closePath(); g.lineJoin = 'round'; g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); g.fillStyle = ORANGE; g.fill();
  }
}

/** The whole run once, from above: the run itself, what stands beside it, the jumps, and the rails and logs. The golden pig is not on it. */
export function drawHill(T, park, c = document.createElement('canvas')) {
  c.width = HALF * 2 * PX; c.height = Math.ceil(FOOT) * PX; const g = c.getContext('2d'); g.setTransform(PX, 0, 0, PX, HALF * PX, 0);
  const z = (s) => s * FALL, dot = (x, s, r) => { g.beginPath(); g.arc(x, z(s), r, 0, 7); g.fill(); };
  g.fillStyle = WOODS; g.fillRect(-HALF, 0, HALF * 2, FOOT); g.fillStyle = '#6b525b'; g.fillRect(-T.width / 2, 0, T.width, FOOT);
  g.fillStyle = SNOW; g.beginPath(); for (let s = 0; s <= T.length; s += 3) g.lineTo(T.centre(s) + T.half(s), z(s)); for (let s = T.length; s >= 0; s -= 3) g.lineTo(T.centre(s) - T.half(s), z(s)); g.fill();
  const out = g.createLinearGradient(0, FOOT - 24, 0, FOOT); out.addColorStop(0, `${DRIFT}00`); out.addColorStop(1, DRIFT); g.fillStyle = out; g.fillRect(-HALF, FOOT - 24, HALF * 2, 24); // out onto the terrace
  for (const t of T.things) { g.fillStyle = t.kind === 'rock' ? STONE : FIRS; dot(t.x, t.s, t.kind === 'rock' ? 1 : 1.5 * t.size); }
  for (const p of T.pipes) { g.fillStyle = DRIFT; g.strokeStyle = ORANGE; g.lineWidth = 1.2; const edge = (e, s) => [T.lane(p.lane, s) + e * p.half, z(s)]; g.beginPath(); for (let s = p.from + 8; s <= p.to - 8; s += 4) g.lineTo(...edge(1, s)); for (let s = p.to - 8; s >= p.from + 8; s -= 4) g.lineTo(...edge(-1, s)); g.fill(); for (const e of [-1, 1]) { g.beginPath(); for (let s = p.from + 8; s <= p.to - 8; s += 4) g.lineTo(...edge(e, s)); g.stroke(); } }
  for (const f of T.features) {
    if (f.type === 'ledge') continue; const x = T.middle(f, f.s + f.run);
    if (f.type === 'roof') { g.fillStyle = HOUSE; g.fillRect(x - f.half, z(f.s + f.run), f.half * 2, f.long * FALL); continue; }
    if (f.type === 'quarter') { g.fillStyle = ORANGE; g.fillRect(x - f.half, z(f.s + f.run) - 1.1, f.half * 2, 2.2); continue; }
    if (f.type === 'rollers') { g.fillStyle = DRIFT; for (let i = 0; i < f.count; i++) g.fillRect(f.x - f.half, z(f.s + (i + 0.5) * f.run) - 0.9, f.half * 2, 1.8); continue; }
    const lip = z(f.s + f.run); g.fillStyle = ORANGE; g.beginPath(); g.moveTo(x - f.half, lip - 3); g.lineTo(x, lip); g.lineTo(x + f.half, lip - 3); g.lineTo(x + f.half, lip); g.lineTo(x, lip + 3); g.lineTo(x - f.half, lip); g.fill(); // an arrow over the edge
  }
  if (T.slide) { g.fillStyle = '#a9b7c9'; for (let s = T.slide.from; s < T.slide.to; s += 26) { const x = T.centre(s); g.beginPath(); g.moveTo(x - 9, z(s)); g.lineTo(x + 9, z(s)); g.lineTo(x, z(s) + 7); g.fill(); } } // the way the snow comes down after her
  for (const t of T.tubes) { g.lineCap = 'butt'; for (const [w, c] of [[11, INK], [8, STEEL]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (let s = t.from; s <= t.to; s += 4) g.lineTo(T.lane(t.lane ?? 0, s), z(s)); g.stroke(); } }
  for (const r of T.icicles) { g.strokeStyle = '#4f9ed0'; g.lineWidth = 1.6; g.setLineDash([1.6, 1.6]); const x = T.lane(r.lane ?? 0, r.at ?? r.s), h = r.half ?? 8; g.beginPath(); g.moveTo(x - h, z(r.at ?? r.s)); g.lineTo(x + h, z(r.at ?? r.s)); g.stroke(); g.setLineDash([]); }
  g.lineCap = 'round'; for (const l of park.lines) { if (l.kind === 'fence') continue; g.strokeStyle = l.kind === 'log' ? HOUSE : STEEL; g.lineWidth = 1.5; g.beginPath(); for (const [x, s] of l.at) g.lineTo(x, z(s)); g.stroke(); }
  return c;
}
/** The village once, from above. */
export function drawTown(village, walls) {
  const c = document.createElement('canvas'), [x0, x1] = LIMITS.x, [z0, z1] = LIMITS.z; c.width = (x1 - x0) * PX; c.height = (z1 - z0) * PX; const g = c.getContext('2d');
  g.setTransform(PX, 0, 0, PX, -x0 * PX, -z0 * PX); g.fillStyle = DRIFT; g.fillRect(x0, z0, x1 - x0, z1 - z0);
  g.globalCompositeOperation = 'screen'; g.globalAlpha = 0.85; g.drawImage(village.paths.image, -SIZE[0] / 2, MID - SIZE[1] / 2, ...SIZE); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  g.fillStyle = FIRS; for (const t of village.forest.at) { g.beginPath(); g.arc(t.x, t.z, 1.4 * t.s, 0, 7); g.fill(); }
  g.fillStyle = HOUSE; for (const b of walls.boxes) { if (b.prop || Math.min(b.hw, b.hd) < 1.4) continue; g.save(); g.translate(b.x, b.z); g.rotate(-(b.rot ?? 0)); g.fillRect(-b.hw, -b.hd, b.hw * 2, b.hd * 2); g.restore(); }
  return c;
}
