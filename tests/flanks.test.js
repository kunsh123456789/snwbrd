// The forest on the hill's flanks (src/render/Flanks.js), and what the villagers have to say (people/chatter.js). node tests/flanks.test.js
import { flankFirs, flankShade, SHADE } from '../src/render/Flanks.js';
import { MORE, NOTICED } from '../src/resort/people/chatter.js';
import { TALK } from '../src/resort/people/lines.js';
import { CAST } from '../src/resort/people/cast.js';
import { KINDS } from '../src/render/Weather.js';
let bad = 0; const check = (name, ok, more = '') => { console.log(ok ? 'PASS' : 'FAIL', name, more); if (!ok) bad++; };

const firs = flankFirs(), again = flankFirs();
check('a real forest, on both sides', firs.length > 1200 && firs.length < 4500 && Math.abs(firs.filter((f) => f.x > 0).length / firs.length - 0.5) < 0.15, `${firs.length} firs`);
check('the same every time', firs.every((f, i) => f.x === again[i].x && f.size === again[i].size));
check('no branch reaches the chairs or the gondolas', firs.every((f) => Math.abs(f.x) - 1.5 * f.size > 60.5), Math.min(...firs.map((f) => Math.abs(f.x) - 1.5 * f.size)).toFixed(1) + ' m from the middle');
check('none at the top gates or on the village\'s snow', firs.every((f) => f.z > 14 && f.z < 735));
{ const f = { x: 90, z: 300, y: 0, size: 2 }, { data, w } = flankShade([f], () => 0), at = (x, z) => data[Math.round((z - SHADE.z0) * 2) * w + Math.round((x + SHADE.x) * 2)]; check('its shade falls away from the sun', at(88, 296) > 100 && at(92, 304.5) === 0, `${at(88, 296)} ${at(92, 304.5)}`); }

const fine = (t) => t.length > 0 && t.every((l, i) => (i % 2 ? Array.isArray(l) && l.length === 2 && l[0] : typeof l === 'string' && l.length > 1 && l.length < 110));
check('everybody who can be talked to has more than one thing to say', CAST.filter((p) => !p.hidden && p.id !== 'teal').every((p) => TALK[p.id]?.length >= 2), CAST.filter((p) => !p.hidden && p.id !== 'teal' && !(TALK[p.id]?.length >= 2)).map((p) => p.id).join(' '));
check('nobody in there who is not in the village', Object.keys(MORE).every((id) => CAST.some((p) => p.id === id)));
check('they take turns', [...Object.values(MORE).flat(), ...Object.values(NOTICED).flat()].every(fine));
check('no line twice', (() => { const all = Object.values(TALK).flat().map((t) => t[0]); return new Set(all).size === all.length; })());
check('a word about every sky over the village', Object.keys(KINDS).filter((k) => k !== 'mist').every((k) => NOTICED[k]?.length));
console.log(bad ? `${bad} failed` : 'all passed'); process.exit(bad ? 1 : 0);
