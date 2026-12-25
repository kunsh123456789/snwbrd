import * as THREE from 'three';
import { LOOKS, FILMS, Grade, fading, lookOf } from '../src/render/looks.js';
import { Weather } from '../src/render/Weather.js';
import { AIR, EVENING } from '../src/render/air.js';
import { RUNS } from '../src/resort/runs.js';
import { PhotoCamera, NEAR, FAR, ROAM } from '../src/photo/PhotoCamera.js';
import { drawFrame, sizeOf, barOf, FRAMES } from '../src/photo/frames.js';

let failed = 0; const check = (name, ok, more = '') => { if (!ok) failed++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${more ? `  ${more}` : ''}`); };
const luma = (c) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2], near = (a, b, e = 1e-6) => Math.abs(a - b) < e;

// the colours of the runs
check('every run has a look of its own', RUNS.every((r) => LOOKS[r.id]) && new Set(RUNS.map((r) => LOOKS[r.id].name)).size === RUNS.length);
check('a tint makes nothing brighter, or darker than its run is meant to be', [...Object.values(LOOKS), ...Object.values(FILMS)].every((l) => l.dim.every((d) => d > 0.4 && d <= 1) && near(luma(l.shade), l.dim[0]) && near(luma(l.light), l.dim[1]) && near(luma(l.haze), 1)));
{ const ids = RUNS.map((r) => r.id), far = (a, b) => Math.hypot(...['shade', 'light'].flatMap((n) => a[n].map((v, i) => v - b[n][i])), a.rich - b.rich); let least = 9, who = ''; for (const a of ids) for (const b of ids) if (a < b) { const d = far(LOOKS[a], LOOKS[b]); if (d < least) { least = d; who = `${a}, ${b}`; } } check('and no two could be taken for each other', least > 0.2, `${least.toFixed(2)} ${who}`); }
check('a hill of no name looks as it always did', lookOf(undefined) === LOOKS.plain && lookOf('first') === LOOKS.plain);
check('all of it at the top, none of it in the village', fading(0) === 1 && fading(0.7) === 1 && fading(1) === 0);
{ const g = new Grade(); check('plain is the picture the game was graded for', near(g.shade.w, 1.25) && near(g.light.w, 0.22) && [g.shade.x, g.shade.y, g.shade.z, g.light.x, g.light.y, g.light.z, ...g.haze].every((v) => near(v, 1)));
  g.set('rope'); let last = g.shade.z, most = 0; for (let i = 0; i < 600; i++) { g.update(1 / 60); most = Math.max(most, Math.abs(g.shade.z - last)); last = g.shade.z; } check('it comes on without a jump', most < 0.03 && near(g.shade.z, LOOKS.rope.shade[2], 1e-3), most.toFixed(4));
  g.set('green', 0); g.update(1, true); check('none of it is plain again, at once behind a cut', near(g.shade.z, 1) && near(g.light.w, 0.22));
  g.set('mono'); g.update(1, true); check('black and white has no colour', g.shade.w === 0); }
{ const w = new Weather(); w.write(); check('plain haze is the evening\'s', EVENING.slice(0, 12).every((v, i) => i === 11 || near(AIR.value[i], v))); w.haze = LOOKS.throat.haze; w.write(); check('the distance leans to the run\'s colour, no thicker than before', AIR.value[0] < EVENING[0] && AIR.value[2] > EVENING[2] && AIR.value[3] === EVENING[3]); Weather.indoors(); }
{ const w = new Weather(); w.turn(); w.turn(); check('the times the weather has settled are counted', w.version === 2, String(w.version)); }

// the camera of the photo mode
{ const c = new THREE.PerspectiveCamera(65, 1.6, 0.3, 100); c.position.set(0, 3, -6); c.lookAt(0, 1, 0); const q = c.quaternion.clone(), cam = new PhotoCamera(c), spot = new THREE.Vector3(0, 1, 0), hill = (x, z) => 0.3 * Math.sin(x) - 0.2 * z;
  cam.start(spot, { ground: hill }); c.updateMatrixWorld(); const seen = spot.clone().project(c); check('it begins with her in the middle, from the side he was on', Math.hypot(seen.x, seen.y) < 1e-6 && c.position.z < 0);
  let low = 9, far = 0, ok = true, n = 7; const r = () => (n = (n * 16807) % 2147483647) / 2147483647 - 0.5;
  for (let i = 0; i < 20000; i++) { const k = i % 4; if (k === 0) cam.turn(r() * 900, r() * 900); else if (k === 1) cam.zoom(Math.exp(r() * 3)); else if (k === 2) cam.slide(r() * 9, r() * 9, r() * 9); else { cam.lens(r() * 400); cam.tilt(r() * 9); }
    low = Math.min(low, c.position.y - hill(c.position.x, c.position.z)); far = Math.max(far, cam.aim.distanceTo(spot)); ok &&= [...c.position, ...c.quaternion, c.fov].every(Number.isFinite) && c.fov >= 14 && c.fov <= 95 && cam.dist >= NEAR && cam.dist <= FAR; }
  check('whatever he does it stays out of the snow', low > 0.2, `${low.toFixed(3)} m`); check('and near her', far < ROAM + 0.5, `${far.toFixed(2)} m`); check('and in order', ok);
  cam.stop(); check('then the game has its own back', c.position.distanceTo(new THREE.Vector3(0, 3, -6)) < 1e-9 && c.quaternion.angleTo(q) < 1e-6 && c.fov === 65 && c.near === 0.3); }
{ const c = new THREE.PerspectiveCamera(65, 1.6, 0.3, 100); c.position.set(0, 1, 4); c.lookAt(0, 1, 0); const cam = new PhotoCamera(c), wall = (x, y, z) => z > 1.5; cam.start(new THREE.Vector3(0, 1, 0), { blocked: wall }); let through = 0; for (let i = 0; i < 400; i++) { cam.turn(7, 0); cam.zoom(1.02); if (wall(...c.position)) through++; } check('nor does it go through a wall', !through); }

// what goes round the picture
{ const drawn = (w, h, f) => { const out = [], c = new Proxy({}, { get: (o, k) => (k === 'measureText' ? (t) => ({ width: t.length * parseFloat(/([\d.]+)px/.exec(o.font)[1]) * 0.7 }) : k in o ? o[k] : (...a) => { if (k === 'fillRect' || k === 'fillText') out.push([k, ...a]); }), set: (o, k, v) => { o[k] = v; return true; } }); drawFrame(c, w, h, f, 'Past the Rope, 60 km/h'); return out; };
  const flat = (l) => l.flatMap((a) => a.slice(1).filter((v) => typeof v === 'number')); check('a frame on the screen and in the saved picture are the same', Object.keys(FRAMES).every((f) => { const a = flat(drawn(800, 450, f)), b = flat(drawn(2400, 1350, f)); return a.length === b.length && a.every((v, i) => Math.abs(v * 3 - b[i]) <= 2); }));
  check('and stays inside it', [[2560, 1440], [390, 780]].every(([w, h]) => Object.keys(FRAMES).every((f) => drawn(w, h, f).every(([k, x, y, ww, hh]) => (k === 'fillText' ? ww > 0 && ww < h : x >= 0 && y >= 0 && x + ww <= w + 1 && y + hh <= h + 1)))) && barOf(390, 780) > 0); }
check('saved sharper than it is on a small screen, and never too big for a graphics card', sizeOf(1280, 720, 1) * 1280 === 2560 && sizeOf(3840, 2160, 2) * 3840 <= 4096 && sizeOf(390, 780, 3, 1920) * 780 === 2340);
console.log(failed ? `${failed} failed` : 'all good'); process.exit(failed ? 1 : 0);
