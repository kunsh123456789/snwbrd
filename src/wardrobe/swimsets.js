/**
 * What there is to choose from in the swimwear maker, and ten sets put together from it. swim.js sews it, Closet.js shows it.
 * A piece with a deed ([what, how many, how to]: lab/deeds.js) has to be earned first; the rest comes with the summer bikini.
 */
/** [id, name, colour] */
export const HUES = [['white', 'White', '#f8f3ee'], ['black', 'Black', '#232128'], ['cherry', 'Cherry', '#cf2436'], ['orange', 'Orange', '#f5803a'], ['lemon', 'Lemon', '#f7d84a'], ['lime', 'Lime', '#a6e23c'], ['leaf', 'Leaf green', '#3f9a4f'], ['teal', 'Teal', '#1fa3a0'], ['ice', 'Ice blue', '#8ccbef'], ['blue', 'Blue', '#2f6fd8'], ['navy', 'Navy', '#22305e'], ['violet', 'Violet', '#7d4fc9'], ['pink', 'Hot pink', '#f23f93'], ['rose', 'Baby pink', '#f8b4cd']];
const first = (id) => [...HUES].sort((a, b) => (b[0] === id) - (a[0] === id)), METAL = [['gold', 'Gold', '#e2ae3c'], ['silver', 'Silver', '#cfd4dd'], ['wood', 'Wood', '#9a6a3e']];

export const SWIM_ROWS = [
  { key: 'swimtop', name: 'Top', options: [['triangle', 'Triangle'], ['halter', 'Halter'], ['bandeau', 'Bandeau'], ['sporty', 'Sporty'], ['twist', 'Twist front'], ['shoulder', 'One shoulder'], ['ruffle', 'Ruffle'], ['surf', 'Surf top']] },
  { key: 'swimlow', name: 'Bottoms', options: [['classic', 'Classic'], ['ties', 'Side ties'], ['high', 'High waist'], ['shorts', 'Sporty shorts'], ['frill', 'Ruffle skirt'], ['denim', 'Denim shorts'], ['wrap', 'Wrap skirt']] },
  { key: 'swimprint', name: 'Pattern', options: [['plain', 'Plain'], ['stripes', 'Stripes'], ['dots', 'Polka dots'], ['gingham', 'Gingham'], ['tiedye', 'Tie-dye'], ['hibiscus', 'Hibiscus'], ['checker', 'Checkerboard'], ['fade', 'Sunset fade'], ['flakes', 'Snowflakes'], ['waves', 'Waves'], ['zigzag', 'Zigzag'], ['lemons', 'Lemons'], ['seeds', 'Strawberry'], ['racing', 'Racing stripes']] },
  { key: 'swimon', name: 'Pattern goes on', options: [['both', 'Both'], ['top', 'The top'], ['low', 'The bottoms']], when: (l) => l.swimprint !== 'plain' },
  { key: 'swimmain', name: 'Main colour', dyes: first('teal') },
  { key: 'swimtwo', name: 'Pattern colour', dyes: first('white'), when: (l) => l.swimprint !== 'plain' },
  { key: 'swimtrim', name: 'Ties and edges', dyes: first('white') },
  { key: 'swimedge', name: 'Edges', options: [['thin', 'Thin edge'], ['none', 'No edge'], ['fluffy', 'Fluffy']] },
];
export const BEACH_ROWS = [
  { key: 'swimband', name: 'Bracelet', options: [['none', 'None'], ['bangles', 'Bangles'], ['beads', 'Beads'], ['cord', 'Surf cord'], ['friends', 'Friendship'], ['shells', 'Shells'], ['pearls', 'Big pearls'], ['cuff', 'Cuff'], ['charms', 'Charms'], ['watch', 'Surf watch']] },
  { key: 'swimbandhue', name: 'Bracelet colour', dyes: [...METAL, ...HUES], when: (l) => l.swimband !== 'none' },
  { key: 'swimwrist', name: 'Which wrist', options: [['right', 'Right'], ['left', 'Left'], ['both', 'Both']], when: (l) => l.swimband !== 'none' },
  { key: 'swimankle', name: 'Anklet', options: [['none', 'None'], ['gold', 'Gold'], ['beads', 'Beads'], ['shells', 'Shells']] },
  { key: 'swimhead', name: 'On her head', options: [['none', 'Nothing'], ['hat', 'Sun hat'], ['flower', 'Flower']] },
  { key: 'swimshades', name: 'Sunglasses', options: [['none', 'None'], ['on', 'On'], ['up', 'Pushed up'], ['hearts', 'Hearts']] },
  { key: 'swimover', name: 'Over it', options: [['none', 'Nothing'], ['shirt', 'Beach shirt'], ['aloha', 'Flowery shirt']] },
  { key: 'swimfeet', name: 'On her feet', options: [['sandals', 'Sandals'], ['flipflops', 'Flip-flops'], ['trainers', 'Trainers'], ['bare', 'Bare feet']] },
];
/** Her toenails, which stay as they are whatever she has on. Her own colour first. */
const POLISH = [['own', 'Her own', null], ...['cherry', 'pink', 'rose', 'orange', 'lemon', 'lime', 'teal', 'ice', 'blue', 'violet', 'black', 'white'].map((id) => HUES.find((h) => h[0] === id)), ...METAL.slice(0, 2)];
export const NAIL_ROWS = [{ key: 'toenails', name: 'Toenails', view: 'toes', dyes: POLISH }];
export const SWIM_KEYS = new Set(['swimset', ...SWIM_ROWS, ...BEACH_ROWS].map((r) => r.key ?? r));

/** What has to be done for a piece: `key.id`. */
export const EARN = {
  'swimtop.twist': ['tricks', 10, 'Land 10 tricks'], 'swimtop.shoulder': ['rails', 5, 'Slide 5 rails'], 'swimtop.ruffle': ['perfect', 3, 'Make 3 perfect landings'], 'swimtop.surf': ['far', 500, 'Ride 500 m out of the village', 'm'],
  'swimlow.shorts': ['runs', 1, 'Finish a run'], 'swimlow.frill': ['slides', 3, 'Hold 3 full powerslides'], 'swimlow.denim': ['smashed', 5, 'Break 5 things in the village'], 'swimlow.wrap': ['tops', 3, 'Land on 3 roofs in the village'],
  'swimprint.tiedye': ['queued', 3, 'Put 3 songs in the queue on my iPod'], 'swimprint.hibiscus': ['landmarks', 1, 'Visit a landmark out in the wild'], 'swimprint.checker': ['rails', 10, 'Slide 10 rails'], 'swimprint.fade': ['fast', 60, 'Reach 60 km/h on a run', 'km/h'], 'swimprint.flakes': ['snowmen', 5, 'Knock over 5 snowmen'], 'swimprint.waves': ['powder', 500, 'Ride 500 m through powder', 'm'], 'swimprint.zigzag': ['spun', 1, 'Land a 540'], 'swimprint.lemons': ['perfect', 5, 'Make 5 perfect landings'], 'swimprint.seeds': ['pigs', 1, 'Catch a golden pig'], 'swimprint.racing': ['marked', 2, 'Finish 2 different runs'],
  'swimband.friends': ['snowed', 5, 'Hit 5 people with snowballs'], 'swimband.shells': ['landmarks', 1, 'Visit a landmark out in the wild'], 'swimband.cuff': ['marked', 3, 'Finish 3 different runs'], 'swimband.charms': ['pigs', 1, 'Catch a golden pig'], 'swimband.watch': ['air', 2, 'Stay in the air for 2 seconds', 's'],
};
const set = (name, deck, top, low, print, main, two, trim, more = {}) => ({ name, deck, look: { swimtop: top, swimlow: low, swimprint: print, swimon: 'both', swimmain: main, swimtwo: two, swimtrim: trim, swimedge: 'thin', swimband: 'none', swimbandhue: 'gold', swimwrist: 'right', swimankle: 'none', swimhead: 'none', swimshades: 'none', swimover: 'none', swimfeet: 'sandals', ...more } });
/** Ten put together already, each with a board of its own (decks2.js). A set is there as soon as everything in it is. */
export const SETS = {
  sunset: set('Sunset Fade', 'dusk', 'twist', 'ties', 'fade', 'orange', 'pink', 'violet', { swimband: 'bangles', swimankle: 'gold', swimfeet: 'flipflops' }),
  hibiscus: set('Hibiscus', 'lagoon', 'triangle', 'wrap', 'hibiscus', 'teal', 'white', 'lemon', { swimband: 'shells', swimbandhue: 'white', swimhead: 'flower', swimankle: 'shells' }),
  cherry: set('Cherry Gingham', 'picnic', 'ruffle', 'high', 'gingham', 'white', 'cherry', 'cherry', { swimhead: 'hat', swimband: 'pearls', swimbandhue: 'cherry' }),
  checker: set('Checkerboard', 'chequers', 'sporty', 'classic', 'checker', 'white', 'black', 'black', { swimband: 'cord', swimbandhue: 'black', swimfeet: 'trainers' }),
  tiedye: set('Tie-Dye', 'swirl', 'bandeau', 'shorts', 'tiedye', 'pink', 'lemon', 'teal', { swimband: 'friends', swimbandhue: 'violet', swimwrist: 'both', swimfeet: 'flipflops' }),
  lemonade: set('Lemonade', 'citrus', 'halter', 'frill', 'lemons', 'white', 'lemon', 'leaf', { swimband: 'beads', swimbandhue: 'lemon', swimhead: 'hat' }),
  team: set('Surf Team', 'team', 'surf', 'classic', 'racing', 'navy', 'white', 'cherry', { swimband: 'watch', swimbandhue: 'cherry', swimfeet: 'bare' }),
  berry: set('Strawberry', 'jam', 'triangle', 'ties', 'seeds', 'pink', 'lemon', 'leaf', { swimband: 'charms', swimshades: 'hearts', swimfeet: 'flipflops' }),
  neon: set('Neon 80s', 'arcadia', 'shoulder', 'high', 'zigzag', 'pink', 'lime', 'lime', { swimband: 'bangles', swimbandhue: 'lime', swimwrist: 'both', swimshades: 'on', swimfeet: 'trainers' }),
  bunny: set('Snow Bunny', 'flurry', 'halter', 'classic', 'flakes', 'ice', 'white', 'white', { swimedge: 'fluffy', swimband: 'pearls', swimbandhue: 'white' }),
};
export const SET_ROW = { key: 'swimset', name: 'Ready-made', options: [['own', 'My own'], ...Object.entries(SETS).map(([id, s]) => [id, s.name])] };
const named = Object.fromEntries([...SWIM_ROWS, ...BEACH_ROWS].map((r) => [r.key, r]));
/** What a piece is called: 'swimtop.twist'. */
export const pieceName = (it) => { const [key, id] = it.split('.'); return `${named[key].name}: ${named[key].options.find(([i]) => i === id)[1]}`; };
/** What still has to be done for a choice, or null: `count(what)` is how often it has been. For a set, the first piece of it that is missing. */
export function toEarn(key, id, count) {
  if (key === 'swimset') { for (const [k, v] of Object.entries(SETS[id]?.look ?? {})) { const e = toEarn(k, v, count); if (e) return e; } return null; }
  const e = EARN[`${key}.${id}`]; return e && count(e[0]) < e[1] ? e : null;
}
/** Anything at all, out of what is there. */
export const anySwim = (count, random = Math.random) => Object.fromEntries([...SWIM_ROWS, ...BEACH_ROWS].map((r) => { const l = (r.options ?? r.dyes).filter(([id]) => !toEarn(r.key, id, count)); return [r.key, l[Math.floor(random() * l.length)][0]]; }).concat([['swimset', 'own'], ['costume', 'swim']]));
