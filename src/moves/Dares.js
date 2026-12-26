const { hypot } = Math;
export const DARE = { most: 3, every: 17, first: 12, prize: 1500 };
/**
 * What she can be dared to, and how it is seen to be done. `can(c)`: is it to be had here? c: { jump, roof, rail, wall, tree, men, board, speed, knows(id) }, the nearest ahead.
 * `see(e, m)`: true when that did it. e: ['landed', names, times], ['moved', what], ['near'], ['smashed'], ['rail'], ['speed', km/h], ['strike'], ['bank', score]. `m`: its own memory.
 */
const has = (names, ...any) => names.some((n) => any.some((a) => (a instanceof RegExp ? a.test(n) : n === a))), PRESSED = /press|50-50|slide|grind/i;
export const DARES = [
  { id: 'roof', text: 'Backflip off that cabin', secs: 9, can: (c) => c.roof, see: (e) => e[0] === 'landed' && has(e[1], /backflip$/i) },
  { id: 'back', text: 'Backflip off that jump', secs: 9, can: (c) => c.jump, see: (e) => e[0] === 'landed' && has(e[1], /backflip$/i) },
  { id: 'grab', text: 'Grab it over that jump', secs: 9, can: (c) => c.jump, see: (e) => e[0] === 'landed' && has(e[1], 'Indy', 'Nose grab', 'Tail grab', 'Method', 'Mute', 'Japan', 'Rocket', 'Stalefish', 'Cannonball') },
  { id: 'spin', text: 'Spin all the way round', secs: 11, can: (c) => c.jump, see: (e) => e[0] === 'landed' && e[1].some((n) => /^\d+$/.test(n) && +n >= 360) },
  { id: 'rail', text: 'Get on that rail', secs: 9, can: (c) => c.rail, see: (e) => e[0] === 'rail' },
  { id: 'near', text: 'Shave two trees', secs: 13, can: (c) => c.trees >= 3, see: (e, m) => e[0] === 'near' && (m.n = (m.n ?? 0) + 1) >= 2 },
  { id: 'fast', text: 'Over 110 km/h', secs: 12, can: (c) => c.speed > 62 && c.speed < 100, see: (e) => e[0] === 'speed' && e[1] >= 110 },
  { id: 'men', text: 'Knock those snowmen down', secs: 9, can: (c) => c.men, see: (e) => e[0] === 'strike' },
  { id: 'three', text: 'Three tricks in one combo', secs: 16, can: (c) => c.jump, see: (e) => e[0] === 'landed' && e[2] >= 3 },
  { id: 'wall', text: 'Ride that wall', secs: 9, needs: 'wall', can: (c) => c.wall, see: (e) => e[0] === 'moved' && e[1] === 'wall' },
  { id: 'tree', text: 'Bounce off a treetop', secs: 12, needs: 'bounce', can: (c) => c.trees >= 4, see: (e) => e[0] === 'moved' && e[1] === 'bounce' },
  { id: 'board', text: 'Hit two boards', secs: 14, needs: 'toss', can: (c) => c.boards >= 2, see: (e, m) => e[0] === 'moved' && e[1] === 'hit' && (m.n = (m.n ?? 0) + 1) >= 2 },
  { id: 'air', text: 'Hit something from the air', secs: 13, needs: 'toss', can: (c) => c.boards >= 1 && c.jump, see: (e) => e[0] === 'moved' && e[1] === 'hit' && e[2] === 'air' },
  { id: 'slam', text: 'Body slam, off that jump', secs: 9, needs: 'slam', can: (c) => c.jump, see: (e) => e[0] === 'moved' && e[1] === 'crash' },
  { id: 'plant', text: 'One hand on that lip', secs: 9, needs: 'plant', can: (c) => c.jump, see: (e) => e[0] === 'moved' && e[1] === 'plant' },
  { id: 'hook', text: 'Hook something and let go', secs: 11, needs: 'hook', can: (c) => c.trees >= 2, see: (e) => e[0] === 'moved' && e[1] === 'hook' },
  { id: 'switch', text: 'Land a trick out of switch', secs: 16, needs: 'switch', can: (c) => c.jump, see: (e) => e[0] === 'landed' && has(e[1], /^Switch /) },
];

/** Every so often she dares him: something that is just ahead, a few seconds for it, and a lot for doing it. */
export class Dares {
  constructor(on = () => {}, random = Math.random) { Object.assign(this, { on, random }); this.reset(); }
  reset() { this.now = null; this.rest = DARE.first; this.n = 0; this.had ??= []; }
  /** `ahead()`: see DARES. `may`: nothing else is being asked of him. */
  update(dt, may, ahead, knows) {
    if (this.now) { if ((this.now.left -= dt) <= 0) { const d = this.now; this.now = null; this.rest = DARE.every; this.on('missed', d); } return; }
    this.rest -= dt; if (!may || this.rest > 0 || this.n >= DARE.most) return; this.rest = 0.5; const c = ahead(), all = DARES.filter((d) => (!d.needs || knows(d.needs)) && d.can(c)); if (!all.length) return;
    const fresh = all.filter((d) => !this.had.slice(-6).includes(d.id)), from = fresh.length ? fresh : all; this.give(from[Math.floor(this.random() * from.length)]);
  }
  give(d) { this.now = { ...d, left: d.secs, m: {} }; this.had.push(d.id); this.n++; this.on('dared', this.now); }
  see(...e) { const d = this.now; if (!d || !d.see(e, d.m)) return false; this.now = null; this.rest = DARE.every; this.on('done', d); return true; }
}
