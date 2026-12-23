/** What goes round a photograph. All in parts of its shorter side, so the preview and the saved picture come out the same. */
export const FRAMES = { none: 'No frame', card: 'Postcard', wide: 'Cinema', signed: 'Signed' };
export const CARD = { edge: 0.035, foot: 0.13, paper: '#fbf6ee', ink: '#23151a' };
const FONT = (px, w = 800) => `${w} ${px}px Unbounded, "Arial Black", sans-serif`;
/** How high each of the two bars of a cinema picture is, of its height. */
export const barOf = (w, h) => Math.max(0.06, (1 - w / 2.39 / h) / 2);
/** Words along the bottom, made smaller until they fit. */
function words(c, text, x, y, px, room, right = false, weight = 800) {
  c.font = FONT(px, weight); const wide = c.measureText(text).width; if (wide > room) c.font = FONT(px * room / wide, weight);
  c.textAlign = right ? 'right' : 'left'; c.textBaseline = 'middle'; c.fillText(text, x, y);
}
/** Draws `frame` over the picture on `c`, `w` by `h`, with `caption` on it. */
export function drawFrame(c, w, h, frame, caption = '') {
  const u = Math.min(w, h);
  if (frame === 'card') {
    const e = CARD.edge * u, f = CARD.foot * u, y = h - f / 2; c.fillStyle = CARD.paper; c.fillRect(0, 0, w, e); c.fillRect(0, 0, e, h); c.fillRect(w - e, 0, e, h); c.fillRect(0, h - f, w, f);
    c.fillStyle = CARD.ink; words(c, 'snwbrd', e, y, f * 0.42, w * 0.4); if (caption) words(c, caption, w - e, y, f * 0.22, w * 0.5, true, 500);
  } else if (frame === 'wide') { const b = Math.round(barOf(w, h) * h); c.fillStyle = '#000'; c.fillRect(0, 0, w, b); c.fillRect(0, h - b, w, b); }
  else if (frame === 'signed') { c.save(); c.fillStyle = '#fff'; c.shadowColor = 'rgba(20, 12, 24, .6)'; c.shadowBlur = 0.02 * u; words(c, 'snwbrd', w - 0.05 * u, h - 0.065 * u, 0.055 * u, w * 0.5, true); c.restore(); }
}
/** How big a picture is saved: its longer side `most`, but never smaller than what is on the screen. */
export function sizeOf(w, h, dpr, most = 2560) { const k = Math.max(dpr, most / Math.max(w, h)); return Math.min(k, 4096 / Math.max(w, h)); }
