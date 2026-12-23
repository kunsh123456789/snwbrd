import { RUNS } from './runs.js';

const el = (tag, cls, parent, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; parent?.append(e); return e; };

/** What is written over the village: what to do next, what E does here, the run chooser, and the fade between places. */
export class ResortUI {
  constructor({ onUse, onRun }) {
    const root = this.root = el('div', null, document.body);
    root.id = 'resort';
    this.goal = el('p', 'resort-goal', root);
    this.prompt = el('button', 'resort-prompt', root);
    this.prompt.type = 'button';
    this.key = el('kbd', null, this.prompt, 'E'); this.what = el('span', null, this.prompt);
    this.prompt.addEventListener('click', () => { this.prompt.blur(); onUse(); });

    const sheet = this.sheet = el('section', 'resort-runs', root);
    sheet.setAttribute('aria-label', 'Choose a run');
    el('h2', null, sheet, 'Which run?');
    RUNS.forEach((r, i) => {
      const b = el('button', null, sheet); b.type = 'button';
      const sign = el('i', null, b, r.sign); sign.style.color = r.color; if (r.sign.length > 1) sign.className = 'two';
      const t = el('span', null, b); el('b', null, t, r.name); el('small', null, t, `${r.level}. ${r.about}`);
      el('kbd', null, b, String(i + 1));
      b.addEventListener('click', () => { b.blur(); onRun(r); });
    });
    // the ghost: on or off, before she goes up
    this.ghost = el('button', 'resort-ghost', sheet); this.ghost.type = 'button'; this.ghost.setAttribute('role', 'switch');
    const words = el('span', null, this.ghost); el('b', null, words, 'Ghost'); el('small', null, words, 'Race your own fastest run.'); this.ghostOn = el('em', null, this.ghost); el('kbd', null, this.ghost, 'X');
    this.onGhost = () => {}; this.ghost.addEventListener('click', () => { this.ghost.blur(); this.onGhost(); });
    const back = el('button', 'resort-back', sheet, 'Stay in the village'); back.type = 'button';
    back.addEventListener('click', () => { back.blur(); onRun(null); });

    this.shade = el('div', 'resort-fade', document.body);
    this.fading = null;
  }

  show(on) { document.body.classList.toggle('in-resort', on); if (!on) this.choose(false); }
  say(goal) { if (this.goal.textContent !== goal) this.goal.textContent = goal; }
  offer(text, key = 'E') { this.prompt.classList.toggle('on', !!text); if (text) { this.what.textContent = text; this.key.textContent = key; } }
  haunt(on) { this.ghost.setAttribute('aria-checked', String(!!on)); this.ghostOn.textContent = on ? 'On' : 'Off'; }
  choose(on) { this.choosing = on; this.sheet.classList.toggle('on', on); }

  /** Go dark, change something, and come back. `snow`: a faceful of it instead, and quicker. */
  fade(change, snow = false) { if (!this.fading) { this.fading = { t: 0, change, by: snow ? 0.15 : 0.3 }; this.shade.classList.toggle('snow', snow); } }
  update(dt) {
    const f = this.fading;
    if (!f) return;
    f.t += Math.min(dt, 0.05); // a slow frame while things load must not skip the fade
    if (!f.done && f.t >= f.by) { this.shade.style.opacity = 1; if (f.dark) { f.done = true; f.t = f.by; f.change(); } f.dark = true; return; } // one fully dark frame first
    this.shade.style.opacity = f.done ? Math.max(0, 1 - (f.t - f.by - 0.1) / 0.4) : f.t / f.by;
    if (f.t > f.by + 0.5) { this.shade.style.opacity = 0; this.fading = null; }
  }
}
