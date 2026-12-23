const ROLL = 'snwbrd-snaps', PRINT = 'snwbrd-print-', MOST = 6;
export const HUNG = 4, GOOD = 900; // pictures in the lab, and points a landing has to be worth to be kept

/**
 * The photo booth's pictures: one of the best moment of every good trick, the best MOST of them on the roll. Prints are his: in this browser,
 * and in the player's own corner of the account (`open`, as the ghosts have it), a small picture each, HUNG of them at most.
 */
export class Snaps {
  constructor({ store, open = null, onNews = () => {} } = {}) {
    try { this.store = store ?? window.localStorage; } catch { this.store = null; } this.open = Promise.resolve(open).catch(() => null); this.onNews = onNews; this.wait = null; this.best = 0;
    this.roll = this.read(ROLL)?.filter?.(good) ?? []; this.prints = Array.from({ length: HUNG }, (_, i) => { const d = this.read(PRINT + i); return d && (good(d) || d.gone) ? d : null; });
  }
  read(k) { try { return JSON.parse(this.store?.getItem(k) ?? 'null'); } catch { return null; } }
  put(k, d) { try { this.store?.setItem(k, JSON.stringify(d)); return true; } catch { return false; } }
  /** In the air: is this trick worth the film? `worth`: what it is good for. Once for each, at its best moment. */
  ask(name, worth) { if (worth <= this.best) return; this.best = worth; this.want = name; }
  /** Straight after the picture on the screen has been drawn. `box`: [x, y, w, h] of it, in its own pixels. */
  shoot(canvas, box) {
    const name = this.want; this.want = null; if (!name) return; this.dark ??= Object.assign(document.createElement('canvas'), { width: 480, height: 320 }); const c = this.dark.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(canvas, ...box, 0, 0, 480, 320); this.wait = name;
  }
  /** She fell, or stopped: nothing of it. */
  drop() { this.wait = this.want = null; this.best = 0; }
  /** Landed, for `points` in all: true if it goes on the roll. */
  landed(points) {
    const name = this.wait; this.drop(); if (!name || points < GOOD) return false; const least = this.roll.at(-1); if (this.roll.length >= MOST && least.points >= points) return false;
    const twin = this.roll.findIndex((p) => p.name === name); if (twin >= 0) { if (this.roll[twin].points >= points) return false; this.roll.splice(twin, 1); }
    this.roll.push({ name, points: Math.round(points), img: this.develop() }); this.roll.sort((a, b) => b.points - a.points); this.roll.length = Math.min(MOST, this.roll.length); this.put(ROLL, this.roll); return true;
  }
  develop() { let u = this.dark.toDataURL('image/webp', 0.8); if (!u.startsWith('data:image/webp')) u = this.dark.toDataURL('image/jpeg', 0.8); return u; }
  has(p) { return this.prints.some((q) => q?.img === p.img); }
  /** Up on the wall: in an empty frame, or instead of the one with the fewest points. */
  hang(p) { let i = this.prints.findIndex((q) => !q?.img); if (i < 0) i = this.prints.reduce((m, q, j, l) => (q.points < l[m].points ? j : m), 0); this.set(i, { ...p, at: Date.now() }); return i; }
  take(p) { const i = this.prints.findIndex((q) => q?.img === p.img); if (i >= 0) this.set(i, { gone: 1, at: Date.now() }); }
  set(i, d) { this.prints[i] = d; this.put(PRINT + i, d); this.onNews(); this.send(i, d); }
  async send(i, d) { try { const cloud = await this.open; await cloud?.write(`print-${i}`, d); } catch { /* it is still here */ } }
  /** What the account has, if it is newer. */
  async join() {
    const cloud = await this.open; if (!cloud) return; let news = false;
    await Promise.all(this.prints.map(async (_, i) => { try { const d = await cloud.read(`print-${i}`), now = this.prints[i]; if (d && (good(d) || d.gone) && (d.at ?? 0) > (now?.at ?? 0)) { this.prints[i] = d; this.put(PRINT + i, d); news = true; } else if (now && (now.at ?? 0) > (d?.at ?? 0)) await cloud.write(`print-${i}`, now); } catch { /* later */ } }));
    if (news) this.onNews();
  }
  /** Beginning again: an empty roll, and nothing on the wall. */
  clear() { this.drop(); this.roll = []; this.put(ROLL, []); this.prints.forEach((p, i) => { if (p?.img) this.set(i, { gone: 1, at: Date.now() }); }); }
}
const good = (d) => !!d && typeof d.name === 'string' && d.name.length < 60 && Number.isFinite(d.points) && /^data:image\/(webp|jpeg);base64,[\w+/=]+$/.test(d.img ?? '') && d.img.length < 150000;
/** The part of the picture she is in: `at` and `tall` in it (0 to 1 from the top left, and how much of its height she takes). */
export function crop(w, h, at, tall) { const ch = Math.min(h, w / 1.5, Math.max(h * 0.32, tall * h * 1.7)), cw = ch * 1.5, x = Math.min(w - cw, Math.max(0, at[0] * w - cw / 2)), y = Math.min(h - ch, Math.max(0, at[1] * h - ch / 2)); return [x, y, cw, ch]; }
