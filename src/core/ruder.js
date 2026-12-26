/**
 * Everything for grown-ups hangs on one switch, Sussy in the settings: with it on, every other line or so out of a list comes from a ruder one instead.
 * Which list goes with which is in rude.js; whoever picks a line asks `ruder(list)` first. Off, or in a test, it hands back what it was given.
 */
export const sussy = { on: false, tipsy: () => 0, often: 0.55, roll: Math.random };
const RUDE = new Map(), DRUNK = new Map();
export const rude = (list, lines, drunk = null) => { RUDE.set(list, lines); if (drunk) DRUNK.set(list, drunk); };
export function ruder(list) {
  if (!sussy.on || !RUDE.has(list)) return list;
  if (DRUNK.has(list) && sussy.tipsy() > 1.6 && sussy.roll() < 0.8) return DRUNK.get(list);
  return sussy.roll() < sussy.often ? RUDE.get(list) : list;
}
