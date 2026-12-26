import { together } from '../lab/deeds.js';

const best = (a = {}, b = {}) => ({ points: Math.max(a.points ?? 0, b.points ?? 0), time: Math.min(a.time ?? 1e9, b.time ?? 1e9) });

/** The basement's machines and the village's games: the best of either. */
const games = (a = {}, b = {}) => { const out = {}; for (const id of new Set([...Object.keys(a ?? {}), ...Object.keys(b ?? {})])) { const p = a?.[id] ?? {}, q = b?.[id] ?? {}; out[id] = { best: Math.max(p.best ?? 0, q.best ?? 0), won: !!(p.won || q.won), medal: Math.max(p.medal ?? 0, q.medal ?? 0) }; } return out; };
/** What has been built in either stays (resort/build/Town.js). */
function town(a, b) { if (!a || !b) return a ?? b ?? null; const built = [...new Set([...(a.built ?? []), ...(b.built ?? [])])], work = [a.work, b.work].filter((w) => w && !built.includes(w.id)).sort((p, q) => (q.ready ?? 0) - (p.ready ?? 0))[0] ?? null, best = Math.min(a.best ?? 1e9, b.best ?? 1e9); return { ...b, ...a, built, work, gifts: { ...b.gifts, ...a.gifts }, best: best < 1e9 ? best : null, met: Math.max(a.met ?? 0, b.met ?? 0) }; }
/** Life in the village (resort/live/Living.js): what was found, given or won in either stays; the rest is as it was last. */
function live(a, b) { if (!a || !b) return a ?? b ?? null; const both = { ...b, ...a }; for (const k of ['owned', 'stars', 'levers', 'gifts', 'home', 'heard']) both[k] = { ...b[k], ...a[k] }; both.hearts = {}; for (const k of new Set([...Object.keys(a.hearts ?? {}), ...Object.keys(b.hearts ?? {})])) both.hearts[k] = Math.max(a.hearts?.[k] ?? 0, b.hearts?.[k] ?? 0); for (const k of ['fest', 'siren', 'contest', 'cups', 'letters', 'rival', 'lost', 'vault', 'carts', 'rides', 'moved']) both[k] = Math.max(a[k] ?? 0, b[k] ?? 0); return both; }
/** What she has been taught (moves/Lessons.js), and how many runs it took. */
const moves = (a, b) => (!a || !b ? a ?? b ?? null : { known: { ...b.known, ...a.known }, runs: Math.max(a.runs ?? 0, b.runs ?? 0) });
/** How far the story is in both: jumped about in later (`turn`) counts alone. */
function tale(a, b) { if (!a || !b) return a ?? b ?? null; if ((a.turn ?? 0) !== (b.turn ?? 0)) return (a.turn ?? 0) > (b.turn ?? 0) ? a : b; return { ...b, ...a, at: Math.max(a.at ?? 0, b.at ?? 0), told: { ...b.told, ...a.told }, got: { ...b.got, ...a.got }, bag: { ...b.bag, ...a.bag }, ...((a.kept ?? b.kept) === undefined ? {} : { kept: !!(a.kept || b.kept) }) }; }

/**
 * Two saves of the same game made one. Nothing done in either is lost, unless one of them started over since (`era`): then only that one counts.
 * What cannot be added up (the board, the settings) comes from the one written last (`at`).
 */
export function merge(a, b) {
  if (!a || !b) return a ?? b;
  const [last, first] = (b.at ?? 0) > (a.at ?? 0) ? [b, a] : [a, b], settings = { ...first.settings, ...last.settings }, at = last.at ?? 0;
  const ea = a.era ?? 0, eb = b.era ?? 0;
  if (ea !== eb) return { era: Math.max(ea, eb), at, settings, progress: (ea > eb ? a : b).progress };
  const p = last.progress ?? {}, q = first.progress ?? {}, runs = {};
  for (const id of new Set([...Object.keys(p.runs ?? {}), ...Object.keys(q.runs ?? {})])) runs[id] = best(p.runs?.[id], q.runs?.[id]);
  return { era: ea, at, settings, progress: { ...q, ...p, introDone: !!(p.introDone || q.introDone), seenLab: !!(p.seenLab || q.seenLab), secret: !!(p.secret || q.secret), eggs: { ...q.eggs, ...p.eggs }, met: { ...q.met, ...p.met }, moves: moves(p.moves, q.moves), town: town(p.town, q.town), live: live(p.live, q.live), finds: { ...q.finds, ...p.finds }, searched: { ...q.searched, ...p.searched }, lands: { ...q.lands, ...p.lands }, sights: { ...q.sights, ...p.sights }, earned: p.earned == null ? q.earned ?? null : Math.max(p.earned, q.earned ?? 0), spent: Math.max(p.spent ?? 0, q.spent ?? 0), bought: p.bought || q.bought ? { ...q.bought, ...p.bought } : null, drop: Math.max(p.drop ?? 0, q.drop ?? 0), board: p.board ?? q.board ?? null, best: Math.max(p.best ?? 0, q.best ?? 0), far: Math.max(p.far ?? 0, q.far ?? 0), runs, deeds: together(p.deeds, q.deeds), story: tale(p.story, q.story), ...(p.arcade || q.arcade ? { arcade: games(p.arcade, q.arcade) } : {}), ...(p.parlour || q.parlour ? { parlour: games(p.parlour, q.parlour) } : {}), ...(p.roofs || q.roofs ? { roofs: [...new Set([...(p.roofs ?? []), ...(q.roofs ?? [])])] } : {}) } };
}
