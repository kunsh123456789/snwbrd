// What is remembered, here and in the account: npm run test:save
import { Save } from '../src/core/Save.js';
import { merge } from '../src/core/merge.js';
let failed = 0;
const check = (name, ok, info = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}  ${info}`); if (!ok) failed++; };
const disk = (d) => { const m = new Map(d ? [['snwbrd', JSON.stringify(d)]] : []); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), get now() { return JSON.parse(m.get('snwbrd') ?? 'null'); } }; };
const cloud = (d = null, slow = 0) => { const c = { d, writes: 0, busy: 0, most: 0, down: false, read: async () => { await wait(slow); if (c.down) throw new Error('down'); return c.d; }, write: async (x) => { c.most = Math.max(c.most, ++c.busy); await wait(5); c.busy--; c.writes++; c.d = x; } }; return c; };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const old = { progress: { introDone: true, best: 900, board: { base: 'wax' }, runs: { green: { points: 3000, time: 40 } } }, settings: { mouse: 1.4, name: 'Sam' } }; // as saved before there was an account

{ const d = disk(old), c = cloud(), s = new Save(d); await s.join(c); await s.send();
  check('a game from before is kept, and goes to the account', s.progress.introDone && s.settings.name === 'Sam' && c.d.progress.runs.green.points === 3000 && s.settings.volume === 1); }
{ const at = (music) => new Save(disk({ settings: { music } })).settings, s = new Save(disk({ settings: { music: 0.7 } })); s.set('volume', 0.7);
  check('the music starts in the middle, and stays where somebody had put it', at(0.7).volume === 1 && at(0.3).volume === 0.3 && at(0).volume === 0 && !('music' in at(0.3)) && s.settings.volume === 0.7); }
{ const d = disk(), c = cloud({ ...old, at: 5, era: 0 }), s = new Save(d); let news = 0; await s.join(c, () => news++);
  check('a new browser gets it all back', s.progress.introDone && s.progress.board.base === 'wax' && s.settings.mouse === 1.4 && news === 1 && d.now.progress.best === 900); }
{ const s = new Save(disk()); const p = s.join(cloud({ ...old, at: 5 }, 20)); s.set('sound', false); s.note({ seenLab: true }); await p;
  check('what is changed while it is fetched does not wipe it', s.settings.sound === false && s.settings.name === 'Sam' && s.progress.seenLab && s.progress.introDone); }
{ const m = merge({ at: 9, progress: { best: 100, runs: { green: { points: 10, time: 30 } } }, settings: { mouse: 2 } }, { at: 3, progress: { introDone: true, best: 500, board: 1, runs: { green: { points: 90, time: 50 }, red: { points: 1, time: 2 } } }, settings: { mouse: 1, name: 'A' } });
  check('two computers add up', m.progress.introDone && m.progress.best === 500 && m.progress.runs.green.points === 90 && m.progress.runs.green.time === 30 && m.progress.runs.red && m.settings.mouse === 2 && m.settings.name === 'A' && m.progress.board === 1); }
{ const c = cloud({ ...old, at: 5 }), s = new Save(disk()); await s.join(c); s.restart(); await s.send(); const t = new Save(disk({ ...old, at: 5 })); await t.join(c);
  check('starting over stays started over, everywhere', !c.d.progress.introDone && !t.progress.introDone && t.progress.best === 0 && t.settings.name === 'Sam'); }
{ const c = cloud(old), s = new Save(disk()); c.down = true; const got = await s.join(c); s.note({ best: 7 }); await wait(5);
  check('with the account out of reach it plays on, and writes nothing there', got === false && s.progress.best === 7 && c.writes === 0); }
{ const s = new Save(disk()), got = await s.join(null); s.note({ introDone: true }); check('nor does it need one', got === false && s.progress.introDone); }
{ const c = cloud(), s = new Save(disk()); await s.join(c); for (let i = 0; i < 5; i++) { s.set('mouse', i); s.send(); } await wait(60); await s.send(); check('one write at a time, the last one there', c.most === 1 && c.d.settings.mouse === 4, `${c.writes} writes`); }
console.log(failed ? `${failed} failed` : 'all passed'); process.exit(failed ? 1 : 0);
