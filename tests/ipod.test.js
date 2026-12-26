import { Shelf } from '../src/sound/Shelf.js';
import { readFileSync } from 'node:fs';

let failed = 0; const check = (name, ok, more = '') => { if (!ok) failed++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${more ? `  ${more}` : ''}`); };
/** One class or function out of a file that also wants the page or a sound file. */
const part = (file, from, to) => { const s = readFileSync(new URL(file, import.meta.url), 'utf8'), i = s.indexOf(from); return s.slice(i, s.indexOf(to, i) + to.length); };
const { Held, turned } = new Function(`${part('../src/hud/IPod.js', 'export const turned', '};').replace('export', '')}\n${part('../src/hud/IPod.js', 'export class Held', '\n}').replace('export', '')}\nreturn { Held, turned };`)();
const Jukebox = new Function('SONGS', 'Shelf', 'Beat', 'LOUD', `${part('../src/sound/Jukebox.js', 'export class Jukebox', '\n}').replace('export', '')}\nreturn Jukebox;`)(['a', 'b', 'c', 'd', 'e'].map((id) => ({ id, name: id, url: id })), Shelf, class { clear() {} }, 1);
const box = (...queue) => { const b = new Jukebox({ guests: [] }); for (const id of queue) b.shelf.toggle('queue', id); return b; }, on = (b) => b.song?.id, run = (b, n) => Array.from({ length: n }, () => (b.over(), on(b))).join('');

{ const press = (secs) => { const h = new Held(), out = []; for (let t = 0, first = true; t < 2; t += 1 / 60, first = false) { const s = h.tick(first, t < secs, 1 / 60); if (s) out.push(s); } return out.join(); };
  check('a tap is a tap, held it is held, and only one of them', press(0.1) === 'tap' && press(0) === 'tap' && press(0.24) === 'tap' && press(0.4) === 'hold' && press(1.9) === 'hold');
  const h = new Held(); let two = ''; for (const d of [1, 1, 0, 1, 1, 0]) two += h.tick(d, d, 0.02) ?? '.'; check('and the next one counts again', two.match(/tap/g).length === 2);
  check('with the key never pressed there is nothing', new Held().tick(false, true, 1) === null); }
{ let sum = 0; for (let i = 0; i < 100; i++) { const a = i / 40 * 2 * Math.PI, b = (i + 1) / 40 * 2 * Math.PI; sum += turned(Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b)); } check('the wheel counts whole turns, past where the angle starts over', Math.abs(sum - 2.5) < 1e-6 && turned(1, 0, 0, -1) === -0.25); }

{ const b = box(); b.flip(); check('with nothing lined up it plays them all', on(b) === 'a' && b.heard && run(b, 3) === 'bcd');
  b.later('a'); check('one that is lined up comes next, whatever is on', on(b) === 'd' && run(b, 1) === 'a'); check('a queue of one is over when it is over, and the rest go on', run(b, 2) === 'bc'); }
{ const b = box('c', 'a', 'e'); b.flip(); check('the queue is played from the top, round and round', on(b) === 'c' && run(b, 4) === 'aeca'); b.now('d'); check('a song picked now goes in after the one that was on', on(b) === 'd' && b.shelf.queue.join('') === 'cade' && run(b, 2) === 'ec');
  b.later('e', true); check('play next is next', on(b) === 'c' && b.shelf.queue.join('') === 'cead' && run(b, 1) === 'e'); b.later('b'); check('added is last', b.shelf.queue.join('') === 'ceadb' && run(b, 1) === 'a');
  b.shelf.move(4, 3); check('moved, it is played where it was moved to', run(b, 2) === 'bd'); b.drop('d'); check('taken out, it plays to its end, and then the queue goes on', on(b) === 'd' && b.heard && run(b, 1) === 'c');
  b.empty(); check('emptied, what is on stays on and all the others follow', on(b) === 'c' && b.heard && run(b, 1) === 'd'); }
{ const b = box('a', 'b'), heard = []; b.audio = { play: async () => {}, pause() {}, currentTime: 0 }; b.onPlayed = (s) => heard.push(s.id); b.flip(); b.over(); b.step(1); b.step(-1); check('a song counts as played when it has come to its end, not when it is skipped', heard.join('') === 'a'); b.shelf.again(); heard.length = 0; const id = on(b); for (let i = 0; i < 10; i++) b.over(); check('looped, every time round counts', heard.join('') === id.repeat(10));
  b.song.parts = [{ url: 'x' }, { url: 'y' }]; b.part = 0; heard.length = 0; b.over(); const half = heard.length; b.over(); check('one in two parts counts once', half === 0 && heard.length === 1); }
{ const songs = readFileSync(new URL('../src/sound/songs.js', import.meta.url), 'utf8'), pics = [...songs.matchAll(/cover: new URL\('([^']+)'/g)].map((m) => m[1]); check('every song has a cover of its own', pics.length === [...songs.matchAll(/^  \{ id: '/gm)].length && new Set(pics).size === pics.length); check('and the pictures are there', pics.every((p) => readFileSync(new URL(p, new URL('../src/sound/songs.js', import.meta.url))).length > 4096)); }
{ const b = box('a', 'b'); b.flip(); b.flip(); check('stopped it is quiet, and nothing starts by itself', !b.heard && b.hush && b.worn); b.later('c'); check('not when something is added either', !b.heard && b.shelf.queue.join('') === 'abc'); b.flip(); check('and goes on where it was', on(b) === 'a' && b.heard && !b.hush);
  b.flip(); b.wear(false); check('headphones off: the mountain has its music back', !b.hush && !b.heard); }
{ let seed = 3; const random = () => (seed = seed * 16807 % 2147483647) / 2147483647, b = box(); b.shelf.toggle('banned', 'b'); b.now('d'); b.shelf.mix('d', random); check('shuffled, everything is in it once but what he never wants to hear, and what is on is first', b.shelf.queue.length === 4 && [...b.shelf.queue].sort().join('') === 'acde' && b.shelf.queue[0] === 'd');
  const seen = new Set(); for (let i = 0; i < 300; i++) { const s = new Shelf(['a', 'b', 'c']); s.mix(null, random); seen.add(s.queue.join('')); } check('in any order', seen.size === 6);
  const c = box(); c.mix(); check('and with nothing on it starts', c.heard && on(c) === c.shelf.queue[0] && c.shelf.queue.length === 5); }
{ const b = box('a'); b.audio = { play: async () => {}, pause() {}, currentTime: 0 }; b.flip(); b.shelf.again(); check('looped, it is the same song again; skipped, another', run(b, 2) === 'aa' && (b.step(1), on(b) === 'b')); }
console.log(failed ? `${failed} failed` : 'all good'); process.exit(failed ? 1 : 0);
