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
    sheet.setAttribute('aria-label', 'Trail map');
    this.title = el('h2', null, sheet, 'Trail map'); el('p', 'resort-how', sheet, 'All eight start at the summit, each at its own gate. Pick one to mark its gate.');
    RUNS.forEach((r, i) => {
      const b = el('button', null, sheet); b.type = 'button';
      const sign = el('i', null, b, r.sign); sign.style.color = r.color; if (r.sign.length > 1) sign.className = 'two';
      const t = el('span', null, b); el('b', null, t, r.name); el('small', null, t, `${r.level}. ${r.about}`);
      el('kbd', null, b, String(i + 1));
      b.addEventListener('click', () => { b.blur(); onRun(r); }); (this.rows ??= []).push([r.id, b]);
    });
    // the ghost: on or off, before she goes up
    this.ghost = el('button', 'resort-ghost', sheet); this.ghost.type = 'button'; this.ghost.setAttribute('role', 'switch');
    const words = el('span', null, this.ghost); el('b', null, words, 'Ghost'); el('small', null, words, 'Race your own fastest run.'); this.ghostOn = el('em', null, this.ghost); el('kbd', null, this.ghost, 'X');
    this.onGhost = () => {}; this.ghost.addEventListener('click', () => { this.ghost.blur(); this.onGhost(); });
    const back = el('button', 'resort-back', sheet, 'Close'); back.type = 'button';
    back.addEventListener('click', () => { back.blur(); onRun(null); });

    // the sign by a gate: what is down there, and how she has done on it
    const card = this.card = el('aside', 'resort-trail', document.body); card.setAttribute('aria-live', 'polite'); const top = el('header', null, card); this.cardSign = el('i', null, top); const t = el('div', null, top); this.cardName = el('b', null, t); this.cardLevel = el('span', null, t); this.cardAbout = el('p', null, card); this.cardBest = el('dl', null, card); this.cardGhost = el('small', null, card);
    this.shade = el('div', 'resort-fade', document.body);
    this.fading = null;
  }

  show(on) { document.body.classList.toggle('in-resort', on); if (!on) this.choose(false); }
  say(goal) { if (this.goal.textContent !== goal) this.goal.textContent = goal; }
  offer(text, key = 'E') { this.prompt.classList.toggle('on', !!text); if (text) { this.what.textContent = text; this.key.textContent = key; } }
  haunt(on) { this.ghost.setAttribute('aria-checked', String(!!on)); this.ghostOn.textContent = on ? 'On' : 'Off'; }
  choose(on, aim = null) { this.choosing = on; if (on) for (const [id, b] of this.rows) b.classList.toggle('meant', id === aim); this.sheet.classList.toggle('on', on); document.body.classList.toggle('at-trails', on); }

  /** `run`: whose gate she is at, or null. `rows`: [[what, how much]]. */
  trail(run, rows = [], note = '') {
    const key = run ? run.id + rows.join() + note : ''; if (key === this.shown) return; this.shown = key; this.card.classList.toggle('on', !!run); if (!run) return;
    this.card.style.setProperty('--run', run.color); this.cardSign.textContent = run.sign; this.cardSign.className = run.sign.length > 1 ? 'two' : ''; this.cardName.textContent = run.name; this.cardLevel.textContent = run.level; this.cardAbout.textContent = run.about; this.cardGhost.textContent = note;
    this.cardBest.replaceChildren(); for (const [a, b] of rows) { const d = el('div', null, this.cardBest); el('dt', null, d, a); el('dd', null, d, b); }
  }
  /** Go dark, change something, and come back. `snow`: a faceful of it instead, and quicker. */
  fade(change, snow = false) { if (!this.fading) { this.fading = { t: 0, change, by: snow ? 0.15 : 0.3 }; this.shade.classList.toggle('snow', snow); } }
  /**
   * The same, but where both places are out of doors the camera flies from one to the other (render/Flight.js). `into`: a pose to fly to first, for going in somewhere; `from`: one to start from, for coming out.
   * `air`: { can(), same(), flight }, from main.js; without it, or where there is no flying, it goes dark as ever.
   */
  travel(change, { into = null, from = null } = {}) {
    if (this.fading) return; const { air } = this; if (!air || !air.can(!!from)) return this.fade(change);
    this.fading = { t: 0, by: 0.3, fly: true, change, from, into: !!into }; this.shade.classList.remove('snow'); document.body.classList.add('flying'); if (into) air.flight.to(into); air.start?.();
  }
  landed() { document.body.classList.remove('flying'); }
  soar(f, dt) {
    const { flight } = this.air; if (f.into) { this.shade.style.opacity = Math.max(0, Math.min(1, (flight.t - 0.74) / 0.2)); if (flight.t < 0.97) return; if (!f.dark) { f.dark = true; this.shade.style.opacity = 1; return; } }
    else if (f.gone) { if (!flight.on) { this.fading = null; this.landed(); } return; }
    f.gone = true; const pose = f.from ?? flight.now(); f.change(); if (this.fading !== f) { flight.clear(); this.landed(); return; } // it had a change of its own in mind
    if (!f.into && this.air.same()) { flight.from(pose); return; }
    flight.clear(); this.landed(); Object.assign(f, { fly: false, dark: true, done: true, t: f.by }); this.shade.style.opacity = 1;
  }
  update(dt) {
    const f = this.fading;
    if (!f) return;
    if (f.fly) return this.soar(f, dt);
    f.t += Math.min(dt, 0.05); // a slow frame while things load must not skip the fade
    if (!f.done && f.t >= f.by) { this.shade.style.opacity = 1; if (f.dark) { f.done = true; f.t = f.by; f.change(); } f.dark = true; return; } // one fully dark frame first
    this.shade.style.opacity = f.done ? Math.max(0, 1 - (f.t - f.by - 0.1) / 0.4) : f.t / f.by;
    if (f.t > f.by + 0.5) { this.shade.style.opacity = 0; this.fading = null; }
  }
}
