/**
 * What is hidden far out, one thing at a landmark, in this order: whichever landmark she searches next has the next of them. `kind`: clue (towards Act 2), part (lab/parts.js),
 * outfit (wardrobe/eggs.js). `see`: what lies there (FindView.js). `say`: Lily, when she has it.
 */
export const FINDS = [
  { id: 'prints', kind: 'clue', name: 'Two sets of prints', see: 'prints', say: ['Those are big. And next to them... those are *small*. Somebody\'s been walking the yeti, piggy.', 'whoa'] },
  { id: 'sail', kind: 'part', name: 'Scrap of sail', see: 'crate', say: ['A piece of sail! It wants to be on a board. It told me. Come on, off to the lab later.', 'joy'] },
  { id: 'cage', kind: 'clue', name: 'An empty cage', see: 'cage', say: ['A cage. Bent open from the *inside*. ...Good for you, big guy.', 'focus'] },
  { id: 'aviator', kind: 'outfit', name: 'Aviator', see: 'case', say: ['A pilot\'s suitcase! Leather, fur, goggles. Buckle up, piggy. I\'m going *down*.', 'wink'] },
  { id: 'tyres', kind: 'clue', name: 'Tyre tracks', see: 'tyres', say: ['Tyre tracks. There\'s no road for twenty kilometres. Who *drives* up here?', 'grimace'] },
  { id: 'antlers', kind: 'part', name: 'Old antlers', see: 'crate', say: ['Antlers! Shed, not stolen. I\'m going to be *so* horny on that board. ...What? They\'re horns.', 'wink'] },
  { id: 'crate', kind: 'clue', name: 'A crate with a logo', see: 'logo', say: ['I know that logo. It\'s on the box my *machine* came in. ...I don\'t like that. I don\'t like that at all.', 'grimace'] },
  { id: 'collar', kind: 'clue', name: 'A collar with a tag', see: 'collar', say: ['A collar. *Huge*. The tag says "Property of". The rest is scratched out. ...It isn\'t hunting, piggy. It ran away.', 'focus'] },
];
export const CLUES = FINDS.filter((f) => f.kind === 'clue').length;
/** When she has all the clues. */
export const ALL_CLUES = ['Prints, a cage, tyres, my logo, a collar. Somebody took that yeti, and they took my machine. Same somebody. I want a word with them.', 'angry'];
export const FAR_OUT = 600;                               // m from the village that a landmark has to be to hide anything
/** What is still to be found: the next one, or null. `p`: the progress in the save. */
export const nextFind = (p) => FINDS.find((f) => !p?.finds?.[f.id]) ?? null;
/** Would there be something at this landmark? `out`: how far from the village it is. */
export const hides = (p, site, out) => (out >= FAR_OUT && !p?.searched?.[site.id] ? nextFind(p) : null);
/** She has it: what to write into the save. */
export const found = (p, site, f) => ({ finds: { ...p?.finds, [f.id]: 1 }, searched: { ...p?.searched, [site.id]: 1 } });
