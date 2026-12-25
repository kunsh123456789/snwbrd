import { shaped, much } from '../src/lab/figure.js';
import data from '../assets/models/lily_shape.json' with { type: 'json' };
// Lab Lily's shape: her clothes there, made to fit the body she has in her costumes.
let failed = 0; const check = (name, ok, more = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${more ? `  (${more})` : ''}`); if (!ok) failed++; };
for (const [name, t] of Object.entries(data)) check(`${name}: a full table, and nothing wild in it`, t.k.length === t.y.length && t.k.every((r) => r.length === t.k[0].length && r.every((v) => v > (name === 'out' ? 0.05 : 0.6) && v < 1.45)));
check('it goes round without a step', Math.abs(much(data.trunk, 0.95, -1e-6) - much(data.trunk, 0.95, 1e-6)) < 1e-4 && Math.abs(much(data.trunk, 0.95, Math.PI * 2) - much(data.trunk, 0.95, 0)) < 1e-4);
const wide = (n, y, w) => shaped(n, [w, y, 0])[0];
check('narrower at the waist than at the chest and the hips', wide('TOP', 1.115, 0.087) < wide('TOP', 1.3, 0.13) && wide('TOP', 1.115, 0.087) < 0.62 * wide('SHORTS', 0.92, 0.154));
check('her shoulders and ankles stay', wide('TOP', 1.45, 0.157) === 0.157 && wide('SOCKS', 0.3, 0.19) === 0.19);
{ let bad = 0; for (const n of ['TOP', 'SHORTS', 'LEGS', 'SOCKS']) for (let y = 0.2; y < 1.5; y += 0.01) for (const x of [0.02, 0.08, 0.15]) for (const z of [-0.1, 0.03, 0.1]) { const a = shaped(n, [x, y, z]), b = shaped(n, [-x, y, z]); if (!a.every(Number.isFinite) || Math.abs(a[0] + b[0]) > 1.5e-3 || a[1] !== y) bad++; } check('both sides alike, and nobody taller', !bad, `${bad}`); }
{ const a = shaped('SHORTS', [0.107, 0.905, -0.131]); check('her pockets lie against her', Math.hypot(a[0], a[2]) < much(data.out, 0.905, Math.atan2(a[0], a[2])) + 0.02); }
console.log(failed ? `\n${failed} failed` : '\nall passed'); process.exit(failed ? 1 : 0);
