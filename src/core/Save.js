import { merge } from './merge.js';

/** What the game remembers between visits: how far you are, and how you like it set up. */
const KEY = 'snwbrd', START = { introDone: false, seenLab: false, board: null, best: 0, far: 0, runs: {}, deeds: null, story: null, earned: null, spent: 0, bought: null, snack: null, town: null, live: null, moves: null };
const SETTINGS = { mouse: 1, picture: 'auto', sound: true, volume: 1, bumps: true, name: null, look: null, painted: true, hair: true, weather: 'auto', camera: 'held', print: 'full', ghost: true, records: null, folded: false, steer: 'tilt', tilt: 1, phone: true, todo: false, bop: true, muffle: true, sky: null, sus: true, front: true, fine: 'auto' }; // `fine`: detailed characters all the time; auto: not on a phone. The player's name; null until they have been asked. What Lily wears (src/wardrobe). `volume`: of the music, 0 to 2. `hair`: the new one, that moves; false is the one she had. `records`: liked, and in the headphones (src/sound/Shelf.js)
const PAUSE = 1500; // ms of quiet before it goes to the account

/** Kept in this browser at once, and in the player's own corner of the account (`cloud`, see account.js) soon after, where there is one. */
export class Save {
  constructor(store) {
    try { this.store = store ?? window.localStorage; } catch { this.store = null; } // some embedded pages may not keep anything
    let d = {};
    try { d = JSON.parse(this.store?.getItem(KEY) ?? '{}') ?? {}; } catch { /* unreadable: begin again */ }
    this.take(d); this.early = []; this.cloud = null; this.ready = Promise.resolve(false);
  }
  take(d) { this.at = d.at ?? 0; this.era = d.era ?? 0; this.progress = { ...START, ...d.progress }; const { music, ...s } = d.settings ?? {}; if (music !== undefined && music !== 0.7) s.volume ??= music; this.settings = { ...SETTINGS, ...s }; } // `music`: the slider from before, up to 1. Left alone at 0.7 it now starts in the middle
  get all() { return { at: this.at, era: this.era, progress: this.progress, settings: this.settings }; }
  keep() { try { this.store?.setItem(KEY, JSON.stringify(this.all)); } catch { /* full or not allowed */ } }
  write(change) { this.at = Date.now(); this.early?.push(change); this.keep(); this.soon(); }
  note(change) { const go = () => Object.assign(this.progress, change); go(); this.write(go); }
  set(key, value) { const go = () => { this.settings[key] = value; }; go(); this.write(go); }
  /** Has anything been done that starting over would lose? */
  get begun() { return this.progress.introDone || this.progress.seenLab || !!this.progress.board; }
  restart() { const go = () => { this.progress = { ...START }; this.era++; }; go(); this.write(go); }

  /** `open`: a promise of { read(), write(all) }, or of null where there is no account to keep it in. `onNews` when what was kept there changes anything here. */
  join(open, onNews) {
    this.disk = JSON.parse(JSON.stringify(this.all)); this.early = [];
    return this.ready = (async () => {
      const cloud = await open; if (!cloud) return false;
      const there = await cloud.read(), before = JSON.stringify(this.all), early = this.early, at = this.at; this.early = null;
      if (there) { this.take(JSON.parse(JSON.stringify(merge(this.disk, there)))); for (const again of early) again(); if (early.length) this.at = at; } // what was done while it was being fetched, on top
      this.cloud = cloud; this.keep();
      if (JSON.stringify(this.all) !== before) onNews?.();
      if (!there || JSON.stringify(merge(there, null)) !== JSON.stringify(this.all)) this.soon();
      return true;
    })().catch(() => false).finally(() => { this.early = null; });
  }
  soon() { if (!this.cloud) return; clearTimeout(this.timer); this.timer = setTimeout(() => this.send(), PAUSE); }
  /** To the account, one at a time, on top of whatever another device has put there meanwhile. */
  async send() {
    clearTimeout(this.timer); if (!this.cloud) return;
    if (this.sending) { this.again = true; return; }
    this.sending = true;
    try { const there = await this.cloud.read(); await this.cloud.write(JSON.parse(JSON.stringify(merge(this.all, there)))); this.tries = 0; }
    catch { if ((this.tries = (this.tries ?? 0) + 1) < 4) this.timer = setTimeout(() => this.send(), 4000 * this.tries); } // it is still in the browser, and goes with the next change
    this.sending = false;
    if (this.again) { this.again = false; this.soon(); }
  }
}
