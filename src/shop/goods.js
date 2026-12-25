/**
 * What the shops in the village sell, and for how much: points from the runs are the money (Purse.js).
 *   snack   eaten on the spot, half of it by her; does something for one run
 *   wear    in Lily's closet from then on (wardrobe/styles.js)
 *   toy     raced down the street from then on (race.js)
 *   bake    decorated on the spot (cookie.js)
 *   part    in the lab from then on (lab/parts.js)
 *   outfit  a whole costume, in her closet from then on (wardrobe/eggs.js, `sold`)
 * With `fitting` she tries things on first: the first press puts it on her, the second pays.
 */
/** Boards that are not for sale: where they are to be found (resort/live). */
export const FOUND = { ...Object.fromEntries(['pig', 'fox', 'skier', 'wheel', 'heart', 'crown'].map((k) => [`board.star_${k}`, 'Written in the stars: look through the telescope'])), 'board.gold': 'Locked away under the village' };
export const SHOPS = {
  chestnut: { name: 'Chestnuts', offer: 'Buy a snack', about: 'One snack at a time. It lasts for one run.', goods: [
    { id: 'chestnuts', kind: 'snack', name: 'Roast chestnuts', price: 2000, about: 'Warm hands: grabs are worth half as much again.' },
    { id: 'almonds', kind: 'snack', name: 'Burnt almonds', price: 3000, about: 'Sugar rush: start with a full meter.' },
    { id: 'punch', kind: 'snack', name: 'Hot punch', price: 3500, about: 'Soft knees: landings can be messier.' },
  ] },
  bar: { name: 'Lily\'s bar', offer: 'Order a drink', about: 'One at a time. It does something to the next run.', goods: [
    { id: 'bar.mule', kind: 'snack', name: 'Mountain mule', price: 2500, about: 'It kicks: she jumps a good deal higher.' },
    { id: 'bar.lilytini', kind: 'snack', name: 'The Lilytini', price: 3000, about: 'Long, elegant fingers: grabs are worth double.' },
    { id: 'bar.firewater', kind: 'snack', name: 'Firewater', price: 3500, about: 'Start with a full meter, on hot feet: landings have to be cleaner.' },
    { id: 'bar.milk', kind: 'snack', name: 'Hot milk', price: 1500, about: 'Brave and careful: almost any landing will do.' },
    { id: 'bar.wobbler', kind: 'snack', name: 'The Wobbler', price: 4000, about: 'The mountain sways. Every trick is worth half as much again.' },
  ] },
  wool: { name: 'Woollens', offer: 'Look at the woollens', about: 'For Lily. It goes into her closet in the lab.', goods: [
    { id: 'hat.flaps', kind: 'wear', name: 'Hat with flaps', price: 9000, about: 'Three bobbles, two warm ears.' },
    { id: 'hat.longcap', kind: 'wear', name: 'Sleeping cap', price: 12000, about: 'Flops over to one side, with a bobble.' },
    { id: 'hat.pig', kind: 'wear', name: 'Pig hat', price: 24000, about: 'Knitted, with ears and a snout.' },
    { id: 'extra.stripes', kind: 'wear', name: 'Striped scarf', price: 8000, about: 'Long, with a fringe at both ends.' },
    { id: 'extra.cowl', kind: 'wear', name: 'Chunky cowl', price: 14000, about: 'Thick wool, right up to her chin.' },
    { id: 'gloves.fingers', kind: 'wear', name: 'Two-tone gloves', price: 6000, about: 'With white fingers.' },
    { id: 'gloves.fluffy', kind: 'wear', name: 'Fluffy gloves', price: 11000, about: 'With a fluffy cuff.' },
  ] },
  toys: { name: 'Toys', offer: 'Look at the toys', about: 'Buy one, then race it down the street. First place pays 2,000.', goods: [
    { id: 'toy.mouse', kind: 'toy', name: 'Tin mouse', price: 4000, about: 'Quick and nimble. Its spring runs down in no time.' },
    { id: 'toy.pig', kind: 'toy', name: 'Tin pig', price: 8000, about: 'Steady, with a longer spring.' },
    { id: 'toy.yeti', kind: 'toy', name: 'Tin yeti', price: 15000, about: 'Hard to steer, hard to stop.' },
    { id: 'ride.sledge', kind: 'wear', name: 'Wooden sledge', price: 40000, about: 'She rides it in the village instead of her board.' },
  ] },
  ginger: { name: 'Gingerbread', offer: 'Decorate a gingerbread Lily', about: 'You do the icing. Lily rates it out of ten.', goods: [
    { id: 'lily', kind: 'bake', name: 'Gingerbread Lily', price: 1500, about: 'Plain, with six colours of icing and some sweets.' },
  ] },
  photo: { name: 'Photo booth', offer: 'Look at the pictures', about: 'It takes one whenever she lands a good trick. Prints hang in the living room of the lab.', goods: [] },
  dealer: { name: 'Used parts', offer: 'Look at the used parts', about: 'No refunds. It goes to the lab.', goods: [
    { id: 'party', kind: 'part', name: 'Party rocket', price: 45000, about: 'Twice the kick, in one go. Sometimes backwards.' },
    { id: 'whoopee', kind: 'part', name: 'Whoopee cushion', price: 25000, about: 'Soft landings, with a rude noise. Can throw you back up.' },
    { id: 'rusty', kind: 'part', name: 'Rusty spring', price: 30000, about: 'Jumps far higher than a good one. When it isn\'t stuck.' },
    { id: 'trolley', kind: 'part', name: 'Trolley wheel', price: 20000, about: 'Rolls faster than snow slides. Always wants to go somewhere else.' },
  ] },
  sport: { name: 'The sport shop', offer: 'Look at the clothes', about: 'She tries on whatever you pick. Pick it again to buy it.', fitting: true, goods: [
    { id: 'extra.hearts', kind: 'wear', name: 'Heart sunglasses', price: 9000, about: 'Everything looks better. Mostly her.' },
    { id: 'pattern.stars', kind: 'wear', name: 'Stars', price: 10000, about: 'A jacket pattern, in any two colours.' },
    { id: 'pattern.leopard', kind: 'wear', name: 'Leopard', price: 14000, about: 'A jacket pattern, in any two colours. Loud.' },
    { id: 'hat.bunny', kind: 'wear', name: 'Bunny ears', price: 16000, about: 'One of them never stands up.' },
    { id: 'costume.rescue', kind: 'outfit', name: 'Ski patrol', price: 45000, about: 'With a radio, a rope and a board of its own.' },
    { id: 'costume.neon', kind: 'outfit', name: 'Neon 1986', price: 50000, about: 'Shoulder pads, a visor, a bum bag and a board.' },
    { id: 'costume.ramona', kind: 'outfit', name: 'Ramona Flowers', price: 60000, about: 'New hair, goggles, the star bag and a board.' },
    { id: 'costume.felicia', kind: 'outfit', name: 'Black Cat', price: 80000, about: 'White fur, a mask, a tail and a board.' },
  ] },
  wings: { name: 'The sport shop', offer: 'Look at the wings', about: 'They go with any outfit. They open when she rides, and beat when she jumps.', fitting: true, goods: [
    { id: 'wings.cardboard', kind: 'wear', name: 'Cardboard wings', price: 6000, about: 'A parcel, a marker and a lot of tape.' },
    { id: 'wings.butterfly', kind: 'wear', name: 'Butterfly wings', price: 20000, about: 'Blue, with a black edge.' },
    { id: 'wings.devil', kind: 'wear', name: 'Devil wings', price: 26000, about: 'With claws. Suits her.' },
    { id: 'wings.fairy', kind: 'wear', name: 'Fairy wings', price: 32000, about: 'They glow a little.' },
    { id: 'wings.angel', kind: 'wear', name: 'Angel wings', price: 45000, about: 'Fifty feathers. Nobody will believe it.' },
  ] },
  boards: { name: 'The board shop', offer: 'Look at the boards', about: 'Hers to keep. Pick one to see it, again to buy it.', fitting: true, goods: [
    { id: 'board.pizza', kind: 'wear', name: 'Pizza', price: 10000, about: 'No pineapple.' },
    { id: 'board.koi', kind: 'wear', name: 'Koi pond', price: 12000, about: 'Two of them, going round.' },
    { id: 'board.mixtape', kind: 'wear', name: 'Mixtape', price: 14000, about: 'Side A.' },
    { id: 'board.sushi', kind: 'wear', name: 'Sushi', price: 16000, about: 'Salmon, tuna, egg, prawn. Still fresh.' },
    { id: 'board.circuit', kind: 'wear', name: 'Circuit board', price: 18000, about: 'Get it? She laughed for a week.' },
    { id: 'board.shark', kind: 'wear', name: 'Shark', price: 22000, about: 'All teeth at the front.' },
    { id: 'board.wave', kind: 'wear', name: 'The big wave', price: 26000, about: 'Snow is only water that waits.' },
    { id: 'board.galaxy', kind: 'wear', name: 'Galaxy', price: 30000, about: 'A hundred billion stars, one topsheet.' },
    { id: 'board.tarot', kind: 'wear', name: 'The Moon', price: 36000, about: 'A tarot card, in gold leaf.' },
  ] },
};
/** The two shops with a counter indoors: by the sign over the door, who stands behind it, and where the two of them stand; `face` is the way she turns to be looked at. */
export const COUNTERS = {
  SPORT: { shop: 'sport', who: 'violet', clerk: { x: 4.5, z: 1.85, heading: -Math.PI / 2 }, at: [2.85, 1.2], face: -Math.PI / 2 },
  BAR: { shop: 'bar', who: 'barkeeper', clerk: { x: 2.7, z: -3.55, heading: 0 }, at: [2.4, -1.4], face: 0 },
  'SKI & BOARD SHOP': { shop: 'boards', who: 'tech', clerk: { x: 2.15, z: -1.15, heading: 0 }, at: [1.5, 0.55], face: 0 },
};
/** Where something is sold, for the closet. */
export const soldAt = (id) => { if (FOUND[id]) return FOUND[id]; const s = Object.values(SHOPS).find((o) => o.goods.some((g) => g.id === id)); return s ? `Sold at ${s.name.replace(/^The/, 'the')}` : ''; };
/** Counters with more than one list: what stands on the tabs over it. */
export const LISTS = [[['sport', 'Clothes'], ['wings', 'Wings']]];
export const GOODS = Object.values(SHOPS).flatMap((s) => s.goods);
export const good = (id) => GOODS.find((g) => g.id === id);
/** For one run: what it is called on the way, and what it does. */
export const SNACKS = { chestnuts: { name: 'Warm hands', grab: 1.5 }, almonds: { name: 'Sugar rush', full: true }, punch: { name: 'Soft knees', mercy: 1.3 }, 'bar.mule': { name: 'It kicks', pop: 1.32 }, 'bar.lilytini': { name: 'Elegant fingers', grab: 2 }, 'bar.firewater': { name: 'Hot feet', full: true, mercy: 0.85 }, 'bar.milk': { name: 'Brave little man', mercy: 1.6 }, 'bar.wobbler': { name: 'Two of everything', worth: 1.5, sway: 1 } };
/** A print from the photo booth. */
export const PRINT = 3000;
