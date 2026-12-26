import { movesList } from '../moves/Card.js';
import { isTouch } from '../touch/device.js';
import { halftone } from './halftone.js';
import { tidy, LONGEST } from '../core/naming.js';
import { trickTable } from '../tricks/TrickHUD.js';
import './title.css';
import './panel.css';

const el = (tag, cls, parent, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; parent?.append(e); return e; };
const button = (parent, text, click, cls) => { const b = el('button', cls, parent, text); b.type = 'button'; b.addEventListener('click', () => click(b)); return b; };

/** The words of the title screen: the game's name, the buttons, and the sheets behind Settings and Restart. */
export class TitleMenu {
  constructor({ bag, medals, save, onPlay, onFirst, onRestart, onSetting, onRandomHill, onSurf, onResume, onAgain, onLeave, onSkip, onUnwear, onTitle, onPhoto, onPod, moves = null, story = null }) {
    this.save = save;
    const root = this.root = el('div', null, document.body); root.id = 'title';
    el('h1', 'float', root, 'snwbrd');
    const page = document.documentElement; // everything else prints with them too: panel.css, shards.css
    page.style.setProperty('--dots', halftone(900, 700, 24, '#23151a', (x, y) => 1.12 - Math.hypot(x, (1 - y) * 1.05) * 1.15)); // thick in the bottom left corner
    page.style.setProperty('--grain', halftone(120, 60, 9, '#fff', (x) => (x - 0.6) * 2.4));                                // on the buttons, thick at the right
    page.style.setProperty('--corner', halftone(320, 300, 14, '#e9dccf', (x, y) => 1.1 - Math.hypot(1 - x, 1 - y) * 1.2));           // on paper, thick in the bottom right corner
    const nav = this.nav = el('nav', 'float', root); nav.setAttribute('aria-label', 'Menu');
    button(nav, 'Play', onPlay, 'play');
    this.settingsButton = button(nav, 'Settings', () => this.open(this.settings));
    button(nav, 'Achievements', () => this.open(this.medals));
    this.restartButton = button(nav, 'Restart', () => { if (save.begun) this.open(this.sure); else onRestart(); });

    this.marks = [];
    // the same menu in the middle of a game (Esc): main.js freezes everything behind it
    const pause = this.pauseNav = el('nav', 'pause', root); pause.setAttribute('aria-label', 'Paused');
    el('h2', null, pause, 'Paused');
    this.resumeButton = button(pause, 'Resume', () => this.resume(true));
    const leaving = (text, go) => button(pause, text, () => { this.resume(false); go(); });
    this.againButton = leaving('Restart this run', onAgain); this.leaveButton = leaving('Village', onLeave); this.skipButton = leaving('Skip tutorial slope', onSkip);
    this.photoButton = leaving('Photo mode', onPhoto);
    this.podButton = leaving('iPod', onPod);
    this.earButton = leaving('Take off headphones', onUnwear);
    this.bagButton = button(pause, 'The bag', () => this.open(this.bag));
    button(pause, 'Achievements', () => this.open(this.medals));
    button(pause, 'Tricks', () => this.open(this.tricks));
    button(pause, 'Settings', () => this.open(this.settings));
    leaving('Title screen', onTitle);
    this.onResume = onResume; this.paused = 0;

    const s = this.settings = this.sheet('Settings'); s.classList.add('tall');
    const row = (name) => { const r = el('div', 'row', s); el('span', null, r, name); return r; };
    const choice = (name, key, options) => {
      const set = el('div', null, row(name)); set.setAttribute('role', 'group'); set.setAttribute('aria-label', name);
      const all = options.map(([value, text]) => { const b = button(set, text, () => { save.set(key, value); mark(); onSetting(key, value); }); b.value_ = value; return b; });
      const mark = () => all.forEach((b) => b.setAttribute('aria-pressed', b.value_ === save.settings[key]));
      (this.marks ??= []).push(mark); mark();
    };
    const slider = (name, key, min, max, step) => {
      const i = el('input', null, row(name)); Object.assign(i, { type: 'range', min, max, step, value: save.settings[key] }); i.setAttribute('aria-label', name); this.marks.push(() => { i.value = save.settings[key]; });
      i.addEventListener('input', () => { save.set(key, +i.value); onSetting(key, +i.value); });
    };
    if (isTouch) choice('Optimize for phone', 'phone', [[true, 'On'], [false, 'Off']]);
    if (isTouch) { choice('Steering', 'steer', [['tilt', 'Tilt'], ['thumb', 'Thumb']]); this.tiltNote = el('p', 'tilt-note', s); slider('Tilt strength', 'tilt', 0.5, 2, 0.1); }
    slider(isTouch ? 'Looking speed' : 'Mouse speed', 'mouse', 0.3, 2.2, 0.1);
    const mine = this.nameBox(row('Your name'));
    mine.addEventListener('input', () => { save.set('name', tidy(mine.value)); onSetting('name', save.settings.name); });
    (this.marks ??= []).push(() => { if (document.activeElement !== mine) mine.value = save.settings.name ?? ''; }); mine.value = save.settings.name ?? '';
    choice('Weather', 'weather', [['auto', 'Auto'], ['sunset', 'Sunset'], ['dusk', 'Dusk'], ['snow', 'Snow'], ['night', 'Night'], ['day', 'Day']]);
    choice('Camera', 'camera', [['held', 'Handheld'], ['steady', 'Steady']]);
    choice('Front view on long combos', 'front', [[true, 'On'], [false, 'Off']]);
    choice('Sussy', 'sus', [[true, 'On'], [false, 'Off']]); // the boot in the face, and the side missions
    choice('Her boot print', 'print', [['full', 'Full'], ['faint', 'Faint']]);
    choice('Picture', 'picture', [['auto', 'Auto'], ['sharp', 'Sharp'], ['fast', 'Fast']]); if (isTouch) { const r = s.lastElementChild; this.marks.push(() => { r.hidden = !!save.settings.phone; }); r.hidden = !!save.settings.phone; } // it sees to that itself
    choice('Painted characters', 'painted', [[true, 'On'], [false, 'Off']]);
    choice('Detailed characters', 'fine', [['auto', 'Auto'], [true, 'On'], [false, 'Off']]); // off: only close by, in the closet and the photo mode
    choice('Bouncy hair', 'hair', [[true, 'On'], [false, 'Off']]); // off: the hair she had before
    choice('Sound', 'sound', [[true, 'On'], [false, 'Off']]);
    slider('Music', 'volume', 0, 2, 0.05);
    choice('Lumpy snow', 'bumps', [[true, 'On'], [false, 'Off']]);
    if (document.fullscreenEnabled) {
      const full = button(row('Full screen'), 'Off', () => { (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {}); });
      document.addEventListener('fullscreenchange', () => { full.textContent = document.fullscreenElement ? 'On' : 'Off'; });
    }
    const practise = row('Practise on a random hill'); practise.classList.add('only-title');
    button(practise, 'Ride', () => { this.close(); onRandomHill(); });
    const waves = row('Surfing (early test)'); waves.classList.add('only-title');
    button(waves, 'Surf', () => { this.close(); onSurf(); });
    const first = row('First slope and lessons'); first.classList.add('only-title');
    button(first, 'Ride again', () => { this.close(); onFirst(); });
    this.marks.push(() => { first.hidden = !save.progress.introDone; }); // until then Play goes there
    button(el('div', 'acts', s), 'Done', () => this.close(), 'main');

    const list = this.tricks = this.sheet('Tricks'); list.classList.add('wide', 'tall');
    el('p', null, list, isTouch ? 'With your right thumb in the air: flick to flip the board, swipe and stay to grab, let go to land. Flick your left thumb to flip yourself. Press Wild, or swipe from it, when it has filled up. Tilt or slide left to spin at the same time. On the snow, a tap jumps, and staying jumps higher; slow down and turn at once to powerslide. Ride or drop onto a rail, a log or the side fence to grind it.' : 'In the air, push a direction and press a key. Hold Space to jump higher, and A or D to spin at the same time. Keep I held to go round again. On the snow, hold J to ride on one end of the board, or S and a direction to powerslide: both keep a combo going. Ride or drop onto a rail, a log or the side fence to grind it, and push a direction to turn on it. Every trick makes the combo multiply; when its bar runs out the points are yours. Landed tricks fill the bars that wild ones use up.');
    trickTable(list); if (moves) this.marks.push(movesList(list, moves.all, moves.lessons, { ...moves, touch: isTouch, onLearn: (l) => { this.close(); moves.onLearn(l); this.resume(true); }, button }));
    button(el('div', 'acts', list), 'Done', () => this.close(), 'main');

    const q = this.sure = this.sheet('Start over?');
    el('p', null, q, 'This takes everything off your board and puts Lily back at the very beginning. Your settings stay.');
    const acts = el('div', 'acts', q);
    button(acts, 'Keep playing', () => this.close(), 'main');
    button(acts, 'Start over', () => { this.close(); onRestart(); });

    const b = this.bag = this.sheet('The bag'), rows = el('div', null, b); this.marks.push(() => { const all = bag(); this.bagButton.hidden = !all.length; rows.replaceChildren(); for (const [name, how] of all) { const r = el('div', 'row', rows); el('span', null, r, name); el('span', null, r, how).style.opacity = 0.65; } });
    button(el('div', 'acts', b), 'Done', () => this.close(), 'main');

    const won = this.medals = this.sheet('Achievements'); won.classList.add('wide', 'tall'); const all = el('div', 'medals', won); won.fill = () => medals?.(all); button(el('div', 'acts', won), 'Done', () => this.close(), 'main');

    if (story) this.storySheet(story);
    this.refresh();

    window.addEventListener('keydown', (e) => {
      if (!this.on) return;
      if (story && !this.sheetOpen && e.key?.length === 1) { this.typed = ((this.typed ?? '') + e.key.toLowerCase()).slice(-5); if (this.typed === 'story' && story.free()) { this.typed = ''; e.stopImmediatePropagation(); this.open(this.tales); return; } } // a secret, for trying things out
      if (e.code === 'Escape' && this.sheetOpen) { e.stopImmediatePropagation(); this.close(); }
      else if (this.paused) { if (e.code === 'Escape' && !e.repeat && performance.now() - this.paused > 250) this.resume(false); if (e.code !== 'Enter' && e.code !== 'Space' && e.code !== 'Tab') e.stopImmediatePropagation(); } // some browsers send the very Esc that let the mouse go as well
      const step = { ArrowDown: 1, KeyS: 1, ArrowUp: -1, KeyW: -1 }[e.code];
      if (step && !this.sheetOpen) { const all = [...(this.paused ? pause : nav).children].filter((b) => b.tagName === 'BUTTON' && !b.hidden), i = all.indexOf(document.activeElement); all[i < 0 ? 0 : (i + step + all.length) % all.length].focus(); }
    }, true);
  }

  get on() { return !!this.paused || document.body.classList.contains('at-title'); }
  /** `run`: she is on a run that can be started again. `away`: she is somewhere the village can be gone back to from. */
  pause({ run, away, intro, worn, photo, pod }) {
    if (this.paused) return;
    this.paused = performance.now(); this.againButton.hidden = !run; this.leaveButton.hidden = !away; this.skipButton.hidden = !intro; this.podButton.hidden = !pod; this.earButton.hidden = !worn || pod; this.photoButton.hidden = !photo;
    this.refresh(); document.body.classList.add('paused'); this.resumeButton.focus({ preventScroll: true });
  }
  /** `click`: the mouse did it, so the game may have it back. */
  resume(click) { if (!this.paused) return; this.close(); this.paused = 0; document.activeElement?.blur(); document.body.classList.remove('paused'); this.onResume(click); }
  sheet(name) { const s = el('section', 'sheet', this.root); s.setAttribute('role', 'dialog'); s.setAttribute('aria-label', name); el('h2', null, s, name); return s; }
  /** Every chapter and scene, to go straight to: type the word story on the title screen or while paused. */
  storySheet({ chapters, scenes, now, told, onJump, onPlay }) {
    const s = this.tales = this.sheet('Story'); s.classList.add('tall'); const acts = (go) => () => { this.close(); go(); };
    el('p', null, s, 'For trying things out. Going to a chapter forgets what happened in it and after it.');
    chapters.forEach((c, i) => {
      const r = el('div', 'row', s), name = el('span', null, r, c.name); if (!c.ready) { name.style.opacity = 0.65; el('span', null, r, 'not made yet').style.opacity = 0.65; return; }
      const b = button(r, '', () => { onJump(i); this.refresh(); }); this.marks.push(() => { b.textContent = now() === i ? 'You are here' : 'Go'; b.setAttribute('aria-pressed', now() === i); });
      for (const t of scenes.filter((x) => x.from === i)) { const q = el('div', 'row', s), n = el('span', null, q); button(q, 'Play', acts(() => onPlay(t))); this.marks.push(() => { const v = told(t.id); n.textContent = `Scene: ${t.name}${v === undefined ? '' : v ? `, picked ${v}` : ', seen'}`; }); }
    });
    button(el('div', 'acts', s), 'Done', () => this.close(), 'main');
  }
  /** Somewhere to type a name. The game must not take the letters for its keys. */
  nameBox(parent) {
    const i = el('input', null, parent); i.type = 'text'; i.maxLength = LONGEST; i.autocomplete = 'off'; i.spellcheck = false; i.setAttribute('aria-label', 'Your name');
    i.addEventListener('keydown', (e) => e.stopPropagation());
    return i;
  }
  open(sheet) { sheet.fill?.(); this.back = document.activeElement; this.sheetOpen = sheet; sheet.classList.add('on'); this.root.classList.add('busy'); (sheet.querySelector('.first') ?? sheet.querySelector('.main')).focus({ preventScroll: true }); }
  close() { if (!this.sheetOpen) return; this.sheetOpen.classList.remove('on'); this.sheetOpen = null; this.root.classList.remove('busy'); this.back?.focus?.({ preventScroll: true }); }
  refresh() { for (const m of this.marks) m(); }
  slide(x, y) { this.root.style.setProperty('--px', x.toFixed(3)); this.root.style.setProperty('--py', y.toFixed(3)); }
}
