/**
 * What the three shops in the village sell, and for how much: points from the runs are the money (Purse.js).
 *   snack   eaten on the spot, half of it by her; does something for one run
 *   wear    in Lily's closet from then on (wardrobe/styles.js)
 *   part    in the lab from then on (lab/parts.js)
 */
export const SHOPS = {
  chestnut: { name: 'Chestnuts', offer: 'Buy a snack', about: 'One snack at a time. It lasts for one run.', goods: [
    { id: 'chestnuts', kind: 'snack', name: 'Roast chestnuts', price: 2000, about: 'Warm hands: grabs are worth half as much again.' },
    { id: 'almonds', kind: 'snack', name: 'Burnt almonds', price: 3000, about: 'Sugar rush: start with a full meter.' },
    { id: 'punch', kind: 'snack', name: 'Hot punch', price: 3500, about: 'Soft knees: landings can be messier.' },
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
  dealer: { name: 'Used parts', offer: 'Look at the used parts', about: 'No refunds. It goes to the lab.', goods: [
    { id: 'party', kind: 'part', name: 'Party rocket', price: 45000, about: 'Twice the kick, in one go. Sometimes backwards.' },
    { id: 'whoopee', kind: 'part', name: 'Whoopee cushion', price: 25000, about: 'Soft landings, with a rude noise. Can throw you back up.' },
    { id: 'rusty', kind: 'part', name: 'Rusty spring', price: 30000, about: 'Jumps far higher than a good one. When it isn\'t stuck.' },
    { id: 'trolley', kind: 'part', name: 'Trolley wheel', price: 20000, about: 'Rolls faster than snow slides. Always wants to go somewhere else.' },
  ] },
};
export const GOODS = Object.values(SHOPS).flatMap((s) => s.goods);
export const good = (id) => GOODS.find((g) => g.id === id);
/** For one run: what it is called on the way, and what it does. */
export const SNACKS = { chestnuts: { name: 'Warm hands', grab: 1.5 }, almonds: { name: 'Sugar rush', full: true }, punch: { name: 'Soft knees', mercy: 1.3 } };
