// Her lab coat as cloth: node tests/coat.test.js
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Cloth } from '../src/lab/Cloth.js';

const data = JSON.parse(readFileSync(new URL('../assets/models/lily_coat.json', import.meta.url))), at = data.at.map((n) => n / 1e4), cut = data.cut.map((n) => n / 1e4), n = at.length / 3;
const make = () => new Cloth({ at, cut, quads: data.quads, held: data.pins }), sound = (c) => c.x.every(Number.isFinite), lowest = (c) => { let y = Infinity; for (let i = 1; i < c.x.length; i += 3) y = Math.min(y, c.x[i]); return y; };
const moving = (c) => { let most = 0; for (let k = 0; k < c.x.length; k++) most = Math.max(most, Math.abs(c.x[k] - c.was[k])); return most; };

// the file: every point named exists, and every part of her trims adds up to one place
assert.equal(data.cut.length, data.at.length); assert.equal(data.kind.length, n); assert.equal(data.row.length, n); assert.ok(data.quads.every((i) => i >= 0 && i < n) && data.pins.every((i) => i >= 0 && i < n));
for (const t of data.trims) for (const v of t.v) assert.ok(Math.abs(v[4] + v[5] + v[6] + v[7] - 1) < 0.02 && v.slice(0, 4).every((i) => i >= 0 && i < n));

// a square held by two corners hangs down as far as it is long, and no further
{
  const N = 12, p = [], q = []; for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) p.push(c * 0.03, 1, r * 0.03);
  for (let r = 0; r < N - 1; r++) for (let c = 0; c < N - 1; c++) q.push(r * N + c, r * N + c + 1, (r + 1) * N + c + 1, (r + 1) * N + c);
  const c = new Cloth({ at: p, quads: q, held: [0, N - 1] }); for (let i = 0; i < 400; i++) c.step(1 / 60);
  assert.ok(sound(c)); assert.ok(lowest(c) < 1 - 0.3 && lowest(c) > 1 - 0.33 * 1.02 - 0.3, `it hangs: ${lowest(c)}`); assert.ok(c.stretch < 1.25, `it holds: ${c.stretch}`); assert.ok(moving(c) < 0.001, 'it comes to rest');
}
// held where it was, all of it hangs, holds together, comes to rest and goes through nothing
{
  const c = make(), m = Float32Array.from([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0.535, 0, 1]), w = Float32Array.from([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, -0.535, 0, 1]), box = { m, w, half: [0.28, 0.045, 0.19] }, rods = [{ a: [-0.07, 0.7, -0.03], b: [0.07, 0.7, -0.03], r: 0.11 }];
  for (let i = 0; i < 240; i++) c.step(1 / 60, { box, rods }); assert.ok(sound(c)); assert.ok(moving(c) < 0.004, `it lies still: ${moving(c)}`); assert.ok(lowest(c) > 0.05);
  for (let i = 0; i < n; i++) {
    if (c.hold[i]) continue; const [x, y, z] = c.x.subarray(3 * i, 3 * i + 3); assert.ok(!(Math.abs(x) < 0.275 && y > 0.5 && y < 0.575 && Math.abs(z) < 0.185), `point ${i} is in the stool`);
    const dx = x - Math.max(-0.07, Math.min(0.07, x)); if (!(Math.abs(x) < 0.29 && y < 0.6)) assert.ok(Math.hypot(dx, y - 0.7, z + 0.03) > 0.1, `point ${i} is in her`);
  }
  // pulled about by her arms, hard: it follows, and does not fly to bits
  const from = c.x.slice(); for (let i = 0; i < 120; i++) { const go = (k) => { for (const p of data.pins) c.x[3 * p] = from[3 * p] + 0.25 * Math.sin((i + k) * 0.12); }; c.step(1 / 60, { hand: go }); assert.ok(sound(c)); } assert.ok(c.stretch < 4, `it holds: ${c.stretch}`);
  c.put(at); assert.equal(moving(c), 0); // and put back it is as it was
}
// what belongs behind her comes out at the back, even from in front; anything else by the nearest side
{
  const p = [0, 1, 0.02, 0.01, 1, 0.02, 0.01, 1.01, 0.02, 0, 1.01, 0.02], rod = { a: [-0.1, 1, 0], b: [0.1, 1, 0], r: 0.1, front: [0, 0, 1] };
  for (const [behind, side] of [[new Uint8Array(4).fill(1), -1], [null, 1]]) { const c = new Cloth({ at: p, quads: [0, 1, 2, 3], behind }); c.gravity = 0; for (let i = 0; i < 20; i++) c.step(1 / 60, { rods: [rod] }); for (let i = 0; i < 4; i++) assert.ok(side * c.x[3 * i + 2] > 0.08, `${c.x[3 * i + 2]}`); }
}
console.log('coat: hangs, holds, lies on the stool, stays behind her');
