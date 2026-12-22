/** What the game remembers between visits: how far you are, and how you like it set up. */
const KEY = 'snwbrd', START = { introDone: false, seenLab: false, board: null, best: 0, runs: {} };
const SETTINGS = { mouse: 1, picture: 'auto', sound: true, music: 0.7, bumps: true, name: null, look: null, painted: true }; // the player's name; null until they have been asked. What Lily wears (src/wardrobe)

export class Save {
  constructor(store) {
    try { this.store = store ?? window.localStorage; } catch { this.store = null; } // some embedded pages may not keep anything
    let d = {};
    try { d = JSON.parse(this.store?.getItem(KEY) ?? '{}') ?? {}; } catch { /* unreadable: begin again */ }
    this.progress = { ...START, ...d.progress };
    this.settings = { ...SETTINGS, ...d.settings };
  }
  write() { try { this.store?.setItem(KEY, JSON.stringify({ progress: this.progress, settings: this.settings })); } catch { /* full or not allowed */ } }
  note(change) { Object.assign(this.progress, change); this.write(); }
  set(key, value) { this.settings[key] = value; this.write(); }
  /** Has anything been done that starting over would lose? */
  get begun() { return this.progress.introDone || this.progress.seenLab || !!this.progress.board; }
  restart() { this.progress = { ...START }; this.write(); }
}
