// Two thumbs and a tilted phone. Run: npm run test:touch
import { held, Tilt } from '../src/touch/Tilt.js';
import { Swipes, wayOf, stick, RADIUS } from '../src/touch/Swipes.js';

let failed = 0; const check = (name, ok, more = '') => { if (!ok) failed++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}  ${more}`); }, near = (a, b, e = 0.6) => Math.abs(a - b) < e, dt = 1 / 60;
// --- the phone. The angles of a held phone, worked out the other way round: from which way is up on it, (x, y, z)
const angles = (x, y, z) => { const b = Math.asin(y), g = Math.atan2(-x, z); return [b * 180 / Math.PI, g * 180 / Math.PI]; }, R = Math.PI / 180;
const hold = (side, pitch, screen) => { const u = [-Math.sin(side * R), Math.cos(side * R) * Math.cos(pitch * R), Math.cos(side * R) * Math.sin(pitch * R)], a = screen * R; return held(...angles(u[0] * Math.cos(a) + u[1] * Math.sin(a), -u[0] * Math.sin(a) + u[1] * Math.cos(a), u[2]), screen); };
for (const screen of [0, 90, 270, -90, 180]) { let ok = true; for (const side of [-40, -10, 0, 15, 40]) for (const pitch of [5, 30, 45, 70]) { const h = hold(side, pitch, screen); ok &&= near(h.side, side) && near(h.pitch, pitch); } check(`held the same whichever way up the screen is: ${screen}`, ok); }
check('flat on its back and the right edge down is to the right', held(0, 20).side > 15 && held(0, -20).side < -15); check('upright, 0; on its back, 90', near(held(89.9, 0).pitch, 0) && near(held(0, 0).pitch, 90));
{ const t = new Tilt(), at = (side, pitch, secs = 0.1) => { for (let s = 0; s < secs; s += dt) t.update(dt, { side, pitch }); return t; };
  at(0, 40); check('held still she rides straight', t.steer === 0 && !t.fore && !t.back); check('a tremble is nothing', at(2, 41).steer === 0); check('more tilt, more turn, and no more than all of it', at(8, 40).steer < at(16, 40).steer && at(70, 40).steer === 1 && at(-70, 40).steer === -1);
  at(0, 40, 1); check('tipped away: tuck', at(0, 58).fore && !t.back); check('and she stays in it', at(0, 58, 6).fore); at(0, 40, 1); check('tipped back: brake', at(0, 20).back && !t.fore); at(0, 40, 1); check('and upright again: neither', !t.fore && !t.back);
  at(0, 52, 20); check('held another way for a while, that is the middle', at(0, 60).fore === false && at(0, 70).fore); t.reset(); at(0, 80); check('held anew', !t.fore && !t.back); t.update(dt, null); check('no phone to feel: nothing', t.steer === 0 && !t.fore);
  const a = new Tilt(), b = new Tilt(); b.strength = 2; a.update(dt, { side: 8, pitch: 40 }); b.update(dt, { side: 8, pitch: 40 }); check('stronger, if he wants it', b.steer > a.steer * 1.5); }
// --- the thumbs
const ways = { W: [0, -60], S: [0, 60], A: [-60, 0], D: [60, 0], WA: [-50, -50], WD: [50, -50], SA: [-50, 50], SD: [50, 50] };
check('eight ways to swipe', Object.entries(ways).every(([w, [x, y]]) => wayOf(x, y) === w) && wayOf(9, 9) === '');
const play = (moves) => { const s = new Swipes(), did = []; let jumped = 0, held = 0; for (let i = 0; i < 90; i++) { const t = i * dt; for (const m of moves) if (!m.done && t >= m.at) { m.done = true; m.go(s); } s.update(dt, moves.air?.(t) ?? true); if (s.takeJump()) jumped++; if (s.holding) held += dt; const k = s.take(); if (k) did.push(`${k.kind}:${k.dir}`); } return { did: did.join(' '), jumped, held }; };
const swipe = (side, air, at, [x, y], secs, id = 1) => [{ at, go: (s) => s.down(id, side, 300, 200, air) }, { at: at + 0.04, go: (s) => s.move(id, 300 + x, 200 + y) }, { at: at + secs, go: (s) => s.up(id, air) }];
{ let ok = true; for (const w in ways) ok &&= play(swipe('right', true, 0.1, ways[w], 0.1)).did === `flip:${w}`; check('a flick on the right flips the board, any way', ok);
  ok = true; for (const w in ways) { const r = play(swipe('right', true, 0.1, ways[w], 0.8)); ok &&= r.did === `grab:${w}` && near(r.held, 0.6, 0.1); } check('a swipe that stays grabs it until it lets go', ok);
  ok = true; for (const w in ways) ok &&= play(swipe('left', true, 0.1, ways[w], 0.15)).did === `whirl:${w}`; check('a flick on the left turns her over', ok); check('steering in the air does not', play(swipe('left', true, 0.1, ways.D, 0.9)).did === ''); check('nor a flick on the snow', play(swipe('left', false, 0.1, ways.D, 0.1)).did === '');
  check('resting on it in the air: a plain grab', play(swipe('right', true, 0.1, [2, 1], 0.7)).did === 'grab:'); check('a tap in the air: a plain flip', play(swipe('right', true, 0.1, [1, 0], 0.08)).did === 'flip:');
  check('the wild ones start on the meter', play(swipe('wild', true, 0.1, ways.WA, 0.1)).did === 'wild:WA' && play(swipe('wild', true, 0.1, [2, 2], 0.1)).did === 'wild:'); }
{ const tap = swipe('right', false, 0.1, [1, 1], 0.1); tap.air = (t) => t > 0.13; const r = play(tap); check('a tap on the snow jumps, once, and nothing else', r.jumped === 1 && r.did === '', r.did);
  const long = swipe('right', false, 0.1, [1, 1], 0.9); long.air = (t) => t > 0.13; const q = play(long); check('and held it only jumps higher', q.jumped === 1 && q.did === '', q.did);
  const both = swipe('right', false, 0.1, ways.A, 0.8); both.air = (t) => t > 0.13; const g = play(both); check('one swipe from the snow: jump and grab', g.jumped === 1 && g.did === 'grab:A', g.did);
  const flick = swipe('right', false, 0.1, ways.W, 0.1); flick.air = (t) => t > 0.13; const f = play(flick); check('one flick from the snow: jump and flip', f.jumped === 1 && f.did === 'flip:W', f.did);
  const early = swipe('right', true, 0.1, [0, 0], 0.05); early.air = (t) => t < 0.2; check('a tap just before she lands still jumps', play(early).jumped === 1); const far = swipe('right', true, 0.1, [0, 0], 0.05); far.air = (t) => t < 0.6; check('one long before does not', play(far).jumped === 0); }
{ const s = new Swipes(); s.down(1, 'left', 100, 200, true); s.move(1, 100 + RADIUS, 200); s.down(2, 'right', 500, 200, true); s.move(2, 500, 150); s.update(0.3, true); s.update(0.01, true); check('both thumbs at once', near(s.stick.x, 1, 0.01) && s.holding && s.take().dir === 'W'); s.cancel(2); check('a finger the phone takes away lets go', !s.holding && s.left); s.clear(); check('and all of them', !s.left && s.stick.x === 0); }
check('a stick: nothing at first, then more, and never past the end', stick({ x0: 0, y0: 0, x: 5, y: 0 }).x === 0 && stick({ x0: 0, y0: 0, x: 30, y: 0 }).x > 0.3 && near(stick({ x0: 0, y0: 0, x: 0, y: -400 }).y, -1, 0.01));
console.log(failed ? `\n${failed} failed` : '\nall passed'); process.exit(failed ? 1 : 0);
