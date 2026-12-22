const best = (a = {}, b = {}) => ({ points: Math.max(a.points ?? 0, b.points ?? 0), time: Math.min(a.time ?? 1e9, b.time ?? 1e9) });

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
  return { era: ea, at, settings, progress: { ...q, ...p, introDone: !!(p.introDone || q.introDone), seenLab: !!(p.seenLab || q.seenLab), secret: !!(p.secret || q.secret), board: p.board ?? q.board ?? null, best: Math.max(p.best ?? 0, q.best ?? 0), runs } };
}
