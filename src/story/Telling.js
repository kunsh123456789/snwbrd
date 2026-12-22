/** Goes through one scene of scenes.js, step by step. Knows nothing about pictures or pages: `host` has { line, say(line), eye(name, fall, fast), act(name), ask(options or null) }. */
export class Telling {
  constructor(scene, host, onEnd = () => {}) {
    Object.assign(this, { scene, host, onEnd }); this.steps = [...scene.play]; this.options = null; this.picked = []; this.rest = 0; this.on = true; this.spoke = false;
    this.step();
  }
  get asking() { return !!this.options; }
  step() {
    const s = this.steps.shift(); this.spoke = false;
    if (!s) { this.on = false; this.onEnd(this.picked.join('')); return; }
    if ('eye' in s) this.host.eye(s.eye, !!s.fall, !!s.fast); if ('do' in s) this.host.act?.(s.do);
    if (s.say) { this.host.say(s.say); this.spoke = true; }
    this.rest = s.rest ?? 0;
    const ask = s.ask ?? (s.reply && [{ text: s.reply }]); if (ask) { this.options = ask; this.host.ask(ask); }
  }
  /** He has made up his mind. */
  pick(i) {
    const o = this.options?.[i]; if (!o || !this.on) return false;
    if (this.options.length > 1) this.picked.push('ABCD'[i]); this.options = null; this.host.ask(null); this.steps.unshift(...(o.then ?? [])); this.step(); return true;
  }
  update(dt) {
    if (!this.on || this.options) return;
    if (this.spoke) { const l = this.host.line, next = this.steps[0]; if (l && !((next?.ask || next?.reply || next?.cut) && l.shown >= l.text.length)) return; } // the last words stay up while he thinks
    if ((this.rest -= dt) > 0) return;
    this.step();
  }
  /** Broken off: it has not happened. */
  stop() { if (!this.on) return; this.on = false; if (this.options) { this.options = null; this.host.ask(null); } this.host.eye(null, false); }
}
