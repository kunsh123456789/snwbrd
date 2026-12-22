/**
 * Printed dots on a slanted grid, as a picture for CSS. `size(x, y)`, with x and y from 0 to 1 across it,
 * says how big a dot is there: 0 none, 1 touching its neighbours.
 */
export function halftone(w, h, step, colour, size) {
  let d = '';
  for (let row = 0, y = 0; y <= h + step; row++, y = row * step / 2) for (let x = row % 2 ? step / 2 : 0; x <= w + step; x += step) {
    const r = Math.min(1, size(x / w, y / h)) * step * 0.36;
    if (r > step * 0.05) d += `M${(x - r).toFixed(1)} ${y.toFixed(1)}a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(2 * r).toFixed(1)} 0a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(-2 * r).toFixed(1)} 0`;
  }
  return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"><path fill="${colour}" d="${d}"/></svg>`)}")`;
}
