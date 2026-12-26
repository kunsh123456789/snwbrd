import { TABS, USUAL } from './styles.js';

/** One thing out of her closet, by itself: what goes with it, how it is held up, and which way round it is first seen (rad). Stand.js shows it, Closet.js asks for it. */
const HEAD = { on: 'head' }, LEG = { on: 'legs' }, ARM = { on: 'arm', turn: 0.9 };
export const ITEMS = {
  top: { with: ['teedye', 'teeprint', 'teetwo'], on: 'top' }, pattern: { with: ['jacket', 'second'], turn: 0.35 }, legs: { with: ['pants', 'denimdye'], turn: 0.4 }, gloves: { with: ['glovedye'], turn: 0.4 },
  hat: { with: ['hatdye'], ...HEAD }, wreath: { with: ['wreathdye'], ...HEAD }, extra: { with: ['extradye'], ...HEAD }, ears: { with: ['furdye', 'hair'], ...HEAD }, horn: { with: ['horndye'], ...HEAD }, swimhead: { with: ['swimtrim', 'swimtwo'], ...HEAD }, swimshades: { with: ['swimtrim'], ...HEAD },
  tail: { with: ['furdye', 'hair'], turn: Math.PI - 0.6 }, wings: { with: [], turn: Math.PI - 0.35 }, board: { with: [], turn: Math.PI - 0.35 },
  armband: { with: ['armdye', 'armside'], ...ARM }, hairtie: { with: ['tiedye', 'tieon', 'tieside'], ...ARM }, swimband: { with: ['swimbandhue', 'swimwrist'], ...ARM },
  socks: { with: ['sockdye', 'sockprint', 'socktwo'], ...LEG }, warmers: { with: ['warmdye'], ...LEG }, legband: { with: ['legdye', 'legside'], ...LEG }, straps: { with: ['strapdye'], ...LEG }, swimankle: { with: [], ...LEG }, swimfeet: { with: ['swimtrim', 'swimtwo', 'swimmain'], ...LEG },
  swimtop: { with: ['swimprint', 'swimon', 'swimmain', 'swimtwo', 'swimtrim', 'swimedge'], on: 'top' }, swimlow: { with: ['swimprint', 'swimon', 'swimmain', 'swimtwo', 'swimtrim', 'swimedge'], on: 'low' }, swimover: { with: ['swimmain', 'swimtwo', 'swimtrim'], on: 'top' },
  costume: { with: ['mask'], on: 'all' }, swimset: { with: [], on: 'all' },
};
/** What is no thing at all: picking it only takes something off. */
const NOTHING = new Set(['swimfeet.bare', 'swimset.own', 'top.jacket']);
/** How it is held up: as `on` says, but shorts are not trousers. */
export const held = (key, look) => (key === 'legs' && look.legs === 'denim' ? 'low' : ITEMS[key].on);
export const seen = (key, id) => key in ITEMS && id !== 'none' && !NOTHING.has(`${key}.${id}`);
/** Whether a choice in that row is about the thing being looked at: its colour, or which arm it goes on. */
export const about = (key, row) => ITEMS[key].with.includes(row);
/** Her closet with only that in it. `look`: what she has picked, colours and all. One arm is enough to show what goes on both. */
const PLAIN = { swimband: 'none', swimankle: 'none', swimhead: 'none', swimshades: 'none', swimover: 'none', swimfeet: 'bare' };
export function alone(key, look) {
  const on = held(key, look), out = { ...USUAL, ...PLAIN, costume: on && key !== 'hat' && key !== 'extra' ? 'swim' : 'none' }; for (const k of [key, ...ITEMS[key].with]) out[k] = look[k];
  if (key === 'legs' && on) out.swimlow = 'denim'; if (key === 'top' && look.shirt) out.shirt = look.shirt;
  for (const k of ['armside', 'tieside', 'swimwrist']) if (out[k] === 'both') out[k] = 'left';
  if (key === 'swimset') { for (const k in look) if (k.startsWith('swim')) out[k] = look[k]; out.costume = 'swim'; } else if (key === 'costume' && look.costume === 'swim') for (const k in look) if (k.startsWith('swim')) out[k] = look[k];
  return out;
}
const rows = Object.fromEntries(TABS.flatMap((t) => t.rows).map((r) => [r.key, r]));
/** What it is called. */
export const nameOf = (key, id) => rows[key].options.find(([i]) => i === id)[1];
/** What she says from behind the curtain, while he turns it round: [words, face]. */
export const LOOKING = [
  ['Take your time. I\'m only standing behind a curtain in the *cold*.', 'eyeroll'], ['Turn it round. The back matters. Ask my board.', 'smug'], ['No peeking. Look at the *thing*, piggy.', 'wink'],
  ['It\'s on a stand. I\'d look better in it than the stand does.', 'smug'], ['Are you reading the *label*? Who raised you? Well done.', 'happy'], ['Well? Is it me? It\'s all me, but is it *me*?', 'wink'],
  ['You break it, you wear it.', 'smug'], ['I can hear you thinking from in here.', 'smug']];
