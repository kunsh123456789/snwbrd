/** Goes through one scene of scenes.js, step by step. Knows nothing about pictures or pages: `host` has { line, say(line), eye(name, fall, fast), act(name), look(name), laugh(), pose(stance), yell(text, loud), hum(), pat(), ask(options or null), game(what, done) }. */
export class Telling {
  constructor(scene, host, onEnd = () => {}) {
    Object.assign(this, { scene, host, onEnd }); this.steps = [...scene.play]; this.options = null; this.game = false; this.picked = []; this.rest = 0; this.on = true; this.spoke = false;
    this.step();
  }
  get asking() { return !!this.options || this.game; }
  step() {
    const s = this.steps.shift(); this.spoke = false;
    if (!s) { this.on = false; this.onEnd(this.picked.join('')); return; }
    if ('eye' in s) this.host.eye(s.eye, !!s.fall, !!s.fast); if ('do' in s) this.host.act?.(s.do);
    if (s.look) this.host.look?.(s.look); if (s.laugh) this.host.laugh?.(); if (s.shake) this.host.shake?.(); for (const k of ['halt', 'pray']) if (k in s) this.host[k]?.(s[k]); for (const k of ['faint', 'drip', 'speaker', 'bounce', 'breathe', 'hold', 'wet', 'ice', 'tongue', 'tap', 'whistle', 'dark', 'pink', 'light']) if (s[k]) this.host[k]?.();
    if ('music' in s) this.host.music?.(s.music); if (s.below) this.host.below?.(s.below); if (s.pose) this.host.pose?.(s.pose); if (s.move) this.host.move?.(s.move); if (s.hum) this.host.hum?.(); if (s.pat) this.host.pat?.(); if (s.yell) this.host.yell?.(s.yell, s.loud ?? 1); if (s.say) { this.host.say(s.say, s.who); this.spoke = true; }
    this.rest = s.rest ?? 0; if (s.face) this.host.face?.(s.face); if (s.fork) { this.steps.unshift(...(s.then[this.host.fork?.(s.fork) ?? Object.keys(s.then)[0]] ?? [])); return; } // `fork`: goes by what he did before
    if (s.game) { this.game = true; this.host.game(s.game, (how) => { if (!this.game) return; this.game = false; this.steps.unshift(...(s.game.then?.[how] ?? [])); this.step(); }); return; }
    const ask = s.ask ?? (s.reply && [{ text: s.reply }]); if (ask) { this.options = ask; this.host.ask(ask); }
  }
  /** He has made up his mind. */
  pick(i) {
    const o = this.options?.[i]; if (!o || !this.on) return false;
    if (this.options.length > 1) this.picked.push('ABCD'[i]); this.options = null; this.host.ask(null); this.steps.unshift(...(o.loud ? [{ yell: o.text, loud: o.loud, rest: 0.85 }] : []), ...(o.then ?? [])); this.step(); return true;
  }
  update(dt) {
    if (!this.on || this.options || this.game) return;
    if (this.spoke) { const l = this.host.line, next = this.steps[0]; if (l && !((next?.ask || next?.reply || next?.game || next?.cut) && l.shown >= l.text.length)) return; } // the last words stay up while he thinks
    if ((this.rest -= dt) > 0) return;
    this.step();
  }
  /** Broken off: it has not happened. */
  stop() { if (!this.on) return; this.on = false; if (this.options) { this.options = null; this.host.ask(null); } if (this.game) { this.game = false; this.host.game(null); } this.host.eye(null, false); }
}
