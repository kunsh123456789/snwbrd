import { pushOut } from '../walls.js';
import { LIMITS } from '../land.js';

const CELL = 0.8, X = 121, Z0 = -52, Z1 = LIMITS.z[1] - 1;            // m: the grid they find their way on, and how far they go, in the village's axes
const NX = Math.floor((2 * X) / CELL) + 1, NZ = Math.floor((Z1 - Z0) / CELL) + 1;
const GIRTH = 0.32, ROOM = 0.5;                         // m: how wide they are, and how far from walls they plan their way
const EVERY = 0.72;                                     // m two people keep between them
const turn = (from, to) => Math.atan2(Math.sin(to - from), Math.cos(to - from)), clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/** The way from anywhere to anywhere else in the village. */
export class Paths {
  constructor(walls, from) {
    this.walls = walls; this.free = new Uint8Array(NX * NZ);
    const open = new Uint8Array(NX * NZ).fill(1);
    const shut = (x, z, reach, solid) => { for (let j = Math.max(0, Math.ceil((z - reach - Z0) / CELL)); j < NZ && j * CELL + Z0 <= z + reach; j++) for (let i = Math.max(0, Math.ceil((x - reach + X) / CELL)); i < NX && i * CELL - X <= x + reach; i++) if (solid(i * CELL - X - x, j * CELL + Z0 - z)) open[j * NX + i] = 0; };
    for (const w of walls.circles) shut(w.x, w.z, w.r + ROOM, (a, b) => Math.hypot(a, b) < w.r + ROOM);
    for (const w of [...walls.boxes, ...(walls.keep ?? [])]) { const c = Math.cos(w.rot), s = Math.sin(w.rot); shut(w.x, w.z, Math.hypot(w.hw, w.hd) + ROOM * 1.5, (a, b) => Math.abs(a * c - b * s) < w.hw + ROOM && Math.abs(a * s + b * c) < w.hd + ROOM); }
    const todo = [this.cell(...from)]; this.free[todo[0]] = 1; // only what can be walked to
    while (todo.length) { const c = todo.pop(), i = c % NX, j = (c - i) / NX; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = i + a, v = j + b, n = v * NX + u; if (u >= 0 && v >= 0 && u < NX && v < NZ && open[n] && !this.free[n]) { this.free[n] = 1; todo.push(n); } } }
    this.cost = new Float32Array(NX * NZ); this.back = new Int32Array(NX * NZ);
  }
  cell(x, z) { return clamp(Math.round((z - Z0) / CELL), 0, NZ - 1) * NX + clamp(Math.round((x + X) / CELL), 0, NX - 1); }
  at(c) { return { x: (c % NX) * CELL - X, z: Math.floor(c / NX) * CELL + Z0 }; }
  /** The nearest place to x, z where somebody can stand. */
  near(x, z) {
    const c = this.cell(x, z); if (this.free[c]) return c;
    let best = -1, d = Infinity; for (let n = 0; n < this.free.length; n++) if (this.free[n]) { const p = this.at(n), q = (p.x - x) ** 2 + (p.z - z) ** 2; if (q < d) { d = q; best = n; } }
    return best;
  }
  clear(a, b) { const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.35); for (let i = 1; i <= n; i++) if (!this.free[this.cell(a.x + (b.x - a.x) * i / n, a.z + (b.z - a.z) * i / n)]) return false; return true; }

  /** Corners to walk to, one after the other. Empty if there is no way. */
  find(from, to) {
    if (this.free[this.cell(to.x, to.z)] && this.clear(from, to)) return [{ x: to.x, z: to.z }]; // straight there
    const a = this.near(from.x, from.z), b = this.near(to.x, to.z), { cost, back, free } = this, goal = this.at(b), heap = [];
    cost.fill(Infinity); cost[a] = 0; back[a] = -1;
    const push = (f, c) => { let i = heap.push([f, c]) - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= f) break; heap[i] = heap[p]; i = p; } heap[i] = [f, c]; };
    const pop = () => { const top = heap[0], end = heap.pop(); if (heap.length) { let i = 0; for (;;) { let k = 2 * i + 1; if (k >= heap.length) break; if (k + 1 < heap.length && heap[k + 1][0] < heap[k][0]) k++; if (heap[k][0] >= end[0]) break; heap[i] = heap[k]; i = k; } heap[i] = end; } return top; };
    push(0, a);
    while (heap.length) {
      const c = pop()[1]; if (c === b) break;
      const i = c % NX, j = (c - i) / NX;
      for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) {
        const x = i + u, y = j + v, n = y * NX + x; if ((!u && !v) || x < 0 || y < 0 || x >= NX || y >= NZ || !free[n] || (u && v && (!free[c + u] || !free[c + v * NX]))) continue;
        const g = cost[c] + (u && v ? 1.414 : 1); if (g >= cost[n]) continue;
        cost[n] = g; back[n] = c; push(g + 1.6 * Math.hypot(goal.x - (x * CELL - X), goal.z - (y * CELL + Z0)) / CELL, n); // leaning towards the goal: not the very shortest way, but found much sooner
      }
    }
    if (cost[b] === Infinity) return [];
    const all = []; for (let c = b; c >= 0; c = back[c]) all.push(this.at(c)); all.reverse();
    const out = []; let p = from; for (let i = 0; i < all.length;) { let k = i; for (let n = Math.min(all.length - 1, i + 40); n > i; n--) if (this.clear(p, all[n])) { k = n; break; } p = all[k]; out.push(p); i = k + 1; } // cut the corners
    return out;
  }
}

/**
 * Everybody's comings and goings: walk somewhere they like, stand about for a while, chat with whoever is standing there too,
 * walk on. They step round one another and out of Lily's way. Knows nothing about how they look: see People.js.
 */
export class Stroll {
  constructor(cast, walls, places, entrance, random = Math.random) {
    this.random = random; this.walls = walls; this.places = places; this.paths = new Paths(walls, entrance); this.time = 0;
    this.people = cast.map((who, i) => {
      const spot = this.stand(who.haunts[i % who.haunts.length]);
      return { who, x: spot.x, z: spot.z, look: spot.look, heading: random() * 6.28, vx: 0, vz: 0, speed: 0, pace: (who.pace ?? 1) * (1.12 + 0.3 * random()), wait: 1 + random() * 12, way: [], next: 0, stuck: 0, aside: 0, chat: null, mood: 'calm', glance: 0, turnBy: 0, cross: 0 };
    });
    for (let i = 0; i < 30; i++) this.part(0);
  }
  /** A free place to stand near one of the `places`: { x, z, r, out }, round something to look at, or before a door. */
  stand(name) {
    const p = this.places[name] ?? this.places.square, taken = this.people ?? [];
    let best = null;
    for (let i = 0; i < 14; i++) {
      const a = this.random() * 6.283, r = p.r * (p.look ? 0.85 + 0.35 * this.random() : Math.sqrt(this.random())), q = this.paths.at(this.paths.near(p.x + Math.sin(a) * r, p.z + Math.cos(a) * r));
      const crowd = taken.reduce((n, o) => n + (Math.hypot((o.goal ?? o).x - q.x, (o.goal ?? o).z - q.z) < 1.1 ? 3 : 0), 0) + Math.hypot(q.x - p.x, q.z - p.z) * 0.05;
      if (!best || crowd < best.crowd) best = { ...q, crowd };
    }
    return { x: best.x, z: best.z, look: p.look ? { x: p.x, z: p.z } : null };
  }
  leave(p) {
    let i; do i = Math.floor(this.random() * p.who.haunts.length); while (p.who.haunts[i] === p.at && this.random() < 0.8);
    p.at = this.random() < 0.18 ? 'square' : p.who.haunts[i];
    p.goal = this.stand(p.at); p.look = p.goal.look; p.way = this.paths.find(p, p.goal); p.stuck = 0; p.chat = null;
    if (!p.way.length) p.wait = 2;
  }

  /** `her`: where Lily is and how fast, { x, z, vx, vz }, or null. */
  update(dt, her = null) {
    this.time += dt; let plans = 1;                      // one new way a frame is plenty
    for (const p of this.people) {
      if (p.spot) { p.talking = !!p.saying && p.saying.shown < p.saying.text.length; p.mood = p.talking ? 'talk' : p.hold ? 'smile' : 'calm'; continue; } // in a room: People.inside
      if (p.follow) this.heel(p, her, dt);
      const { x: x0, z: z0 } = p; let wx = 0, wz = 0, face = null;
      const dx = her ? her.x - p.x : 99, dz = her ? her.z - p.z : 99, far = Math.hypot(dx, dz), quick = her ? Math.hypot(her.vx, her.vz) : 0;
      if (p.cross > this.time && her) { p.chat = null; face = Math.atan2(dx, dz); } // she has broken something, and they saw
      else if (p.hold) { p.chat = null; face = Math.atan2(dx, dz); }  // talking to Lily
      else if (p.posted) { if (far < 7) face = Math.atan2(dx, dz); else if (p.look) face = Math.atan2(p.look.x - p.x, p.look.z - p.z); } // waiting there for her: resort/Errands.js
      else if (p.wait > 0) {
        p.wait -= dt; if (p.wait <= 0) { if (plans-- > 0) this.leave(p); else p.wait = 0.05; }
        const o = p.chat; if (o && (o.wait <= 0 || Math.hypot(o.x - p.x, o.z - p.z) > 2.6)) p.chat = null;
        if (!p.chat && !p.follow && p.speed < 0.1) { p.chat = this.people.find((q) => q !== p && !q.hold && !q.posted && !q.follow && q.wait > 2 && !q.chat && q.speed < 0.1 && Math.hypot(q.x - p.x, q.z - p.z) < 2.3) ?? null; if (p.chat) { p.chat.chat = p; p.wait = p.chat.wait = Math.max(p.wait, 7 + this.random() * 9); } }
        const to = p.chat ?? p.look; if (to) face = Math.atan2(to.x - p.x, to.z - p.z);
        if (far < 2.4 && !p.chat) face = Math.atan2(dx, dz);
      } else if (p.way.length) {
        const g = p.way[0], gx = g.x - p.x, gz = g.z - p.z, d = Math.hypot(gx, gz);
        if (d < (p.way.length > 1 ? 0.55 : 0.25)) { p.way.shift(); if (!p.way.length) p.wait = 6 + this.random() * 16; }
        else { wx = gx / d; wz = gz / d; }
        for (const o of this.people) { if (o === p) continue; const ax = o.x - p.x, az = o.z - p.z, q = Math.hypot(ax, az); if (q < 2 && ax * wx + az * wz > 0) { const k = (1 - q / 2) * 1.3; wx += -wz * -k * 0.8 - (ax / (q || 1)) * k * 0.5; wz += wx * -k * 0.8 - (az / (q || 1)) * k * 0.5; } } // keep to the same side
      } else p.wait = 1;
      // out of Lily's way: she is not going to go round
      if (her && !p.hold && !p.come && !(p.cross > this.time && far > 2) && far < 1.4 + quick * 0.55 && quick > 0.6) { const ahead = (-dx * her.vx - dz * her.vz) / quick, side = (-dx * her.vz + dz * her.vx) / quick; if (ahead > -0.3 && Math.abs(side) < 1.3) { const s = side < 0 ? -1 : 1, k = quick > 4 ? 2.4 : 1; wx += (her.vz / quick) * s * k; wz += (-her.vx / quick) * s * k; p.aside = 0.5; } }
      p.aside -= dt;
      const w = Math.hypot(wx, wz), top = p.pace * (p.follow ? p.follow.pace : p.come ? 1.35 : p.haste > this.time ? 1.9 : 1) * (p.aside > 0 && quick > 4 ? 2.2 : 1); let v = 0;
      if (w > 0.05) { const to = Math.atan2(wx, wz), off = turn(p.heading, to); p.heading += clamp(off, -5 * dt, 5 * dt); v = top * Math.max(0.12, Math.cos(off)) * Math.min(1, w); face = null; if (p.aside > 0 && quick > 4) { p.vx = wx / w * top; p.vz = wz / w * top; v = -1; } }
      if (v >= 0) { const k = 1 - Math.exp(-6 * dt); p.vx += (Math.sin(p.heading) * v - p.vx) * k; p.vz += (Math.cos(p.heading) * v - p.vz) * k; }
      if (face !== null) p.heading += clamp(turn(p.heading, face) * 3, -2.2, 2.2) * dt;
      p.x += p.vx * dt; p.z += p.vz * dt; this.keepOut(p);
      p.moved = Math.hypot(p.x - x0, p.z - z0);
      if (dt > 0) p.speed += (p.moved / dt - p.speed) * (1 - Math.exp(-10 * dt));
      if (p.way.length && p.wait <= 0 && !p.hold && !p.follow) { p.stuck = p.speed < 0.25 ? p.stuck + dt : 0; if (p.stuck > 2 && plans-- > 0) { this.leave(p); /* never mind, then: somewhere else */ } }
      // heads turn when Lily comes by
      const seen = far < 5.5 && Math.abs(turn(p.heading, Math.atan2(dx, dz))) < 1.75; p.glance = seen ? p.glance + dt : 0;
      const to = seen ? Math.atan2(dx, dz) : p.chat ? Math.atan2(p.chat.x - p.x, p.chat.z - p.z) : null, idle = p.wait > 0 && to === null ? 0.5 * Math.sin(this.time * 0.37 + p.pace * 40) * Math.sin(this.time * 0.13 + p.pace * 90) : 0;
      p.turnBy += ((to === null ? idle : clamp(turn(p.heading, to), -1.15, 1.15)) - p.turnBy) * (1 - Math.exp(-5 * dt));
      const beat = (this.time * 0.27 + (p.chat ? Math.min(this.people.indexOf(p), this.people.indexOf(p.chat)) * 0.37 : 0)) % 1; p.talking = p.saying ? p.saying.shown < p.saying.text.length : !!p.chat && (this.people.indexOf(p) < this.people.indexOf(p.chat)) === beat < 0.5;
      if (p.cross > this.time) p.talking ||= Math.sin(this.time * 2.3 + p.pace * 40) > -0.2;
      p.mood = p.cross > this.time ? 'cross' : p.talking ? 'talk' : (seen && p.glance > 0.35) || p.chat || p.hold ? 'smile' : 'calm';
    }
    this.part(dt);
  }
  /** Wherever she goes, a step behind and to one side: out of the picture's middle. */
  heel(p, her, dt) {
    const f = p.follow; p.chat = null; f.t = (f.t ?? 0) - dt; if (!her || p.hold) return; const quick = Math.hypot(her.vx, her.vz); if (quick > 0.4) { f.ux = her.vx / quick; f.uz = her.vz / quick; }
    const ux = f.ux ?? 0, uz = f.uz ?? 1, to = { x: her.x + uz * 2.1 - ux * 0.2, z: her.z - ux * 2.1 - uz * 0.2 }, d = Math.hypot(her.x - p.x, her.z - p.z); f.far = d; f.pace = d > 6 ? 3.6 : d > 3.2 ? 2.2 : 1.2;
    if (d < 2.4 && quick < 0.4) { p.way = []; p.wait = 1; return; } p.wait = 0; if (f.t > 0 && p.way.length) return; f.t = 0.45; const at = this.free(to) ? to : this.paths.at(this.paths.near(to.x, to.z)); p.way = Math.hypot(at.x - p.x, at.z - p.z) < 0.4 ? [] : this.paths.find(p, at); if (!p.way.length) p.wait = 0.5;
  }
  free(q) { return !!this.paths.free[this.paths.cell(q.x, q.z)]; }
  /** Out of the walls. Only those within a few steps are looked at, and which they are is worked out again every few steps. */
  keepOut(p) {
    if (p.spot) return;
    const c = p.close, all = this.walls;
    if (!c || Math.abs(c.x - p.x) > 1.5 || Math.abs(c.z - p.z) > 1.5) p.close = { x: p.x, z: p.z, limits: all.limits, boxes: all.boxes.filter((b) => Math.hypot(b.x - p.x, b.z - p.z) < Math.hypot(b.hw, b.hd) + 4), circles: all.circles.filter((b) => Math.hypot(b.x - p.x, b.z - p.z) < b.r + 4) };
    pushOut(p, p.close, GIRTH);
  }
  /** Nobody stands in anybody else. */
  part() {
    const all = this.people;
    for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
      const a = all[i], b = all[j], dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz); if (d >= EVERY) continue;
      const k = (EVERY - d) / 2, ux = d > 1e-3 ? dx / d : Math.cos(i), uz = d > 1e-3 ? dz / d : Math.sin(i);
      a.x -= ux * k; a.z -= uz * k; b.x += ux * k; b.z += uz * k; this.keepOut(a); this.keepOut(b);
    }
  }
  /** Lily bumps into people rather than walking through them; both give way. Returns whom she ran into, if anyone. */
  bump(p, r = 0.3) {
    let hit = null;
    for (const o of this.people) { const dx = p.x - o.x, dz = p.z - o.z, d = Math.hypot(dx, dz), need = r + GIRTH; if (d >= need) continue; hit = o; const k = need - d, ux = d > 1e-3 ? dx / d : 1, uz = d > 1e-3 ? dz / d : 0; o.x -= ux * k * 0.6; o.z -= uz * k * 0.6; this.keepOut(o); p.x += ux * k * 0.4; p.z += uz * k * 0.4; }
    return hit;
  }
}
