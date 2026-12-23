const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/** Move a point out of every wall it is inside of. */
export function pushOut(p, { boxes, circles, limits }, r) {
  const over = (w) => w.prop?.down || p.y > w.top - 0.2; // broken, or she is above it
  for (const c of circles) {
    if (over(c)) continue;
    const dx = p.x - c.x, dz = p.z - c.z, d = Math.hypot(dx, dz), need = c.r + r;
    if (d < need) { const k = d > 1e-4 ? need / d : 0; p.x = c.x + (k ? dx * k : need); p.z = c.z + dz * k; }
  }
  for (const b of boxes) {
    if (over(b)) continue;
    const c = Math.cos(b.rot), s = Math.sin(b.rot), dx = p.x - b.x, dz = p.z - b.z;
    let u = dx * c - dz * s, v = dx * s + dz * c;       // in the box's own axes
    const a = b.hw + r - Math.abs(u), e = b.hd + r - Math.abs(v);
    if (a <= 0 || e <= 0) continue;
    if (a < e) u += a * Math.sign(u || 1); else v += e * Math.sign(v || 1);
    p.x = b.x + u * c + v * s; p.z = b.z - u * s + v * c;
  }
  if (limits?.hill && p.z < limits.hill.z && Math.abs(p.x) > limits.hill.x) { // the hill is narrower than the terrace
    if (Math.abs(p.x) - limits.hill.x < limits.hill.z - p.z) p.x = Math.sign(p.x) * limits.hill.x; else p.z = limits.hill.z;
  }
  if (limits) { p.x = clamp(p.x, limits.x[0], limits.x[1]); p.z = clamp(p.z, limits.z[0], limits.z[1]); }
}

/** Is this point inside something? Used to keep the camera out of the buildings. */
export function inside(x, y, z, { boxes, ceiling }, r = 0.2) {
  if (ceiling && y > ceiling(x) - 0.35) return true;
  return boxes.some((b) => {
    const foot = b.y ?? 0; if (b.prop || y > foot + (b.h ?? 3) || y < foot - 2) return false;
    const c = Math.cos(b.rot), s = Math.sin(b.rot), dx = x - b.x, dz = z - b.z;
    return Math.abs(dx * c - dz * s) < b.hw + r && Math.abs(dx * s + dz * c) < b.hd + r;
  });
}
