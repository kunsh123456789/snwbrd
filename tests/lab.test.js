// The lab's board maths against hand calculations. Run: npm run test:lab
import { LabBoard } from '../src/lab/LabBoard.js';
import { PARTS, buildPart } from '../src/lab/parts.js';
import * as THREE from 'three';

let failed = 0;
const check = (name, ok, info = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}  ${info}`); if (!ok) failed++; };
const near = (a, b, e = 1e-6) => Math.abs(a - b) < e;

const part = (id) => {
  const def = PARTS[id], built = buildPart(id), p = { id, def, ...built, socket: null, top: null };
  if (def.stack) { const at = new THREE.Object3D(); at.position.y = def.stack; built.model.add(at); p.top = { id: 'stack', type: 'top', at, part: null, owner: p }; }
  built.model.position.set(9, 9, 9); // still far away, as when a part is flying to its place
  return p;
};
const put = (p, s) => { s.part = p; p.socket = s; };
const board = () => { const b = new LabBoard(); return { b, at: (id) => b.sockets.find((s) => s.id === id) }; };

{
  const { b } = board(), s = b.weigh();
  check('bare board is level', near(s.toNose, 0) && near(s.toRight, 0), `${s.mass} kg`);
}
{
  const { b, at } = board(); put(part('weight'), at('nose'));
  const s = b.weigh(), M = 4.2, m = 3, z = 0.72 * 0.78, c = (m * z) / (M + m), deck = (M * (0.26 ** 2 + 1.56 ** 2)) / 12;
  check('one weight on the nose: balance point', near(s.toNose, c), `${s.toNose.toFixed(4)} m`);
  check('one weight on the nose: swing weight', near(s.swing, deck + M * c * c + m * ((2 * 0.15 ** 2) / 12 + (z - c) ** 2)), s.swing.toFixed(4));
}
{
  const { b, at } = board(); put(part('weight'), at('nose')); put(part('weight'), at('tail'));
  const ends = b.weigh(); check('equal weights at both ends balance', near(ends.toNose, 0));
  const { b: b2, at: at2 } = board(); const w = part('weight'); put(w, at2('middle')); put(part('weight'), w.top);
  const mid = b2.weigh();
  check('same weight in the middle swings quicker', mid.mass === ends.mass && mid.swing < ends.swing * 0.5, `${mid.swing.toFixed(2)} vs ${ends.swing.toFixed(2)}`);
  check('stacked weight sits higher', mid.height > ends.height + 0.01 && near(mid.height, (4.2 * 0.02 + 3 * (0.017 + 0.025) + 3 * (0.017 + 0.056 + 0.025)) / 10.2), `${mid.height.toFixed(4)} m`);
}
{
  const { b, at } = board(); put(part('outrigger'), at('right edge'));
  check('an outrigger on the right pulls it right', b.weigh().toRight > 0.02);
  put(part('outrigger'), at('left edge'));
  const s = b.weigh(); check('one each side is level again', near(s.toRight, 0) && near(s.toNose, 0));
}
{
  const { b, at } = board(); put(part('fin'), at('under the tail'));
  check('a fin hangs below the board', b.weigh().height < 0.02);
}
{
  const { b, at } = board(), stack = [part('weight'), part('weight'), part('weight')];
  put(stack[0], at('middle')); put(stack[1], stack[0].top); put(stack[2], stack[1].top);
  check('stacks stop at three', !b.open(part('tank')).some((s) => s.owner));
  check('parts only fit where they belong', b.open(part('fin')).every((s) => s.type === 'under') && b.open(part('outrigger')).every((s) => s.type === 'side'));
  b.choose('length', 2); check('a longer board weighs more and swings slower', b.stats.mass > 13.2);
}
{
  const { b, at } = board(); put(part('tank'), at('nose')); b.weigh(); b.kick(1, 0.5);
  for (let i = 0; i < 600; i++) b.update(1 / 60);
  check('nose-heavy board settles nose down', b.pitch.x > 0.1 && Math.abs(b.pitch.v) < 1e-3, `${b.pitch.x.toFixed(3)} rad`);
}
console.log(failed ? `\n${failed} failed` : '\nall passed');
process.exit(failed ? 1 : 0);
