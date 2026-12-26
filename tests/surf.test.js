// Surfing: the wave holds together everywhere, she can stay on it, and what can be done on it can be done.
import { SurfRide } from '../src/surf/SurfRide.js';
import { N, lengths, place, profile } from '../src/surf/wave.js';

let failed = 0; const check = (name, ok, more = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${more !== '' ? `: ${more}` : ''}`); if (!ok) failed++; };
const { cos, hypot, max, min, sin } = Math;
{ let bad = 0, jump = 0, seam = 0, was = null; for (let q = -200; q <= 250; q += 0.25) { const p = profile(q, 0), l = lengths(p); for (let i = 0; i < N; i++) { if (!Number.isFinite(p[i * 2 + 1])) bad++; if (i && l[i] <= l[i - 1]) bad++; if (was) jump = max(jump, hypot(p[i * 2] - was[i * 2], p[i * 2 + 1] - was[i * 2 + 1])); } seam = max(seam, Math.abs(p[1]), Math.abs(p[N * 2 - 1])); was = p; }
  check('the water has no holes or folds in it', !bad); check('nor steps along it', jump < 0.4, jump.toFixed(2)); check('it lies flat where the sea begins', seam < 1e-6); }
{ const p = place(-1, 0, 1.2), lip = p.tipY; check('she fits into the tube', p.tipA > 3 && lip < 1 && place(-1, 0, p.top).y > 2.6, `the lip comes down ${p.tipA.toFixed(1)} m out`); }
{ let worst = 0, was = null; for (let w = -8; w < 6; w += 0.02) { const p = place(20, 0, w); if (was) worst = max(worst, Math.abs(Math.atan2(p.ty, p.ta) - Math.atan2(was.ty, was.ta)) % 6.2); was = { ...p }; } check('no bump under the board', worst < 0.12, worst.toFixed(3)); }

const ride = (how, secs, fps = 120, r = new SurfRide()) => { const log = []; let q = [1e9, -1e9], v = 0; for (let t = 0; t < secs; t += 1 / fps) { r.step(1 / fps, how(r, t) ?? {}); log.push(...r.take()); if (!r.down) { q = [min(q[0], r.q), max(q[1], r.q)]; v = max(v, r.v); } if (![r.u, r.w, r.v, r.way].every(Number.isFinite)) throw new Error('lost her'); } return { r, log, q, v, n: (what, name) => log.filter((e) => e.what === what && (!name || e.name?.includes(name))).length }; };
const say = (d) => `q ${d.q.map((x) => x.toFixed(0)).join('..')}, top ${(d.v * 3.6).toFixed(0)} km/h, falls ${d.n('fall')}, ${Math.round(d.r.score)} points, ${Object.entries(d.log.filter((e) => e.what === 'move').reduce((o, e) => { const k = e.name.replace(/[\d. ]+s?$/, ''); o[k] = (o[k] ?? 0) + 1; return o; }, {})).map((e) => e.join(' ')).join(', ')}`;
const pump = (r) => { const goal = r.goal ?? 0.8; if (r.w > 4.6) r.goal = -0.8; if (r.w < 1) r.goal = 0.8; return max(-1, min(1, (goal - r.way) * 3)); };
const none = ride(() => ({}), 60), weave = ride((r) => ({ steer: pump(r) }), 90);
check('hands off for a minute is not a disaster', none.n('fall') <= 4, say(none)); check('up and down the face, she stays ahead of it', weave.n('fall') < 4, say(weave));
const turnTo = (r, to) => max(-1, min(1, (to - r.way) * 3)), air = (after) => (r) => { // down for speed, and straight up and out
  if (r.up) { r.plan = null; return after(r); } if (!r.plan && r.v > 12.5 && r.q > 10) r.plan = 'down'; if (r.plan === 'down' && r.w < 1.2) r.plan = 'up'; if (r.plan === 'up' && r.way < -0.2 && r.w > 3) r.plan = null;
  if (r.plan === 'up' && r.w > r.at.top - 1.6) return { jump: true }; return r.plan ? { steer: turnTo(r, r.plan === 'up' ? 1.15 : -0.9), pump: true } : {}; };
const airs = ride(air(() => ({ grab: true })), 90), spins = ride(air((r) => ({ steer: Math.abs(r.spin) < 5 ? 1 : 0 })), 90);
check('airs, with grabs', airs.n('move', 'Grab air') >= 6 && airs.n('fall') < 2, say(airs)); check('and round once', spins.n('move', '360') >= 6 && spins.n('fall') < 2, say(spins));
const tube = ride((r) => ({ stall: r.q > 3 && !r.tube, pump: r.tube > 2 }), 90); check('slower, and she is in the tube; faster, and out again', tube.n('out') >= 4 && tube.n('fall') === 0 && tube.r.best > 4000, say(tube));
const cut = ride((r) => { if (!r.plan && r.q > 30) r.plan = 'back'; if (r.plan === 'back' && cos(r.way) < -0.6) r.plan = 'on'; if (r.plan === 'on' && cos(r.way) > 0.6) r.plan = null; return r.plan ? { steer: r.plan === 'back' ? 1 : -1 } : {}; }, 90); check('cutbacks', cut.n('move', 'Cutback') >= 3 && cut.n('fall') < 2, say(cut));
{ const r = ride((x) => ({ stall: true }), 60); check('standing on the brake, the white water gets her, and she gets another wave', r.n('fall') >= 1 && r.n('again') >= 1, say(r)); }
{ let k = 7; const rnd = () => (k = (k * 16807) % 2147483647) / 2147483647, keys = {}, wild = ride((r, t) => { if (rnd() < 0.03) Object.assign(keys, { steer: Math.round(rnd() * 2 - 1), stall: rnd() < 0.15, pump: rnd() < 0.4, grab: rnd() < 0.4 }); return { ...keys, jump: rnd() < 0.01 }; }, 400); check('any keys at all', true, say(wild)); }
{ const a = ride((r) => ({ steer: pump(r) }), 40, 60), b = ride((r) => ({ steer: pump(r) }), 40, 120); check('the same at half as many steps', a.n('fall') === b.n('fall') && Math.abs(a.r.u - b.r.u) < 60, (a.r.u - b.r.u).toFixed(1)); }
console.log(failed ? `${failed} failed` : 'all passed'); process.exit(failed ? 1 : 0);
