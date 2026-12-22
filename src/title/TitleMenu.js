import { halftone } from './halftone.js';
import { tidy, LONGEST } from '../core/naming.js';
import './title.css';
import './panel.css';

const el = (tag, cls, parent, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; parent?.append(e); return e; };
const button = (parent, text, click, cls) => { const b = el('button', cls, parent, text); b.type = 'button'; b.addEventListener('click', () => click(b)); return b; };

/** The words of the title screen: the game's name, the buttons, and the sheets behind Settings and Restart. */
export class TitleMenu {
  constructor({ save, onPlay, onVillage, onRestart, onSetting, onRandomHill, onLocker, onResume, onAgain, onLeave, onTitle }) {
    this.save = save;
    const root = this.root = el('div', null, document.body); root.id = 'title';
    el('h1', 'float', root, 'snwbrd');
    const page = document.documentElement; // Lily's locker prints with them too
    page.style.setProperty('--dots', halftone(900, 700, 24, '#23151a', (x, y) => 1.12 - Math.hypot(x, (1 - y) * 1.05) * 1.15)); // thick in the bottom left corner
    page.style.setProperty('--grain', halftone(120, 60, 9, '#fff', (x) => (x - 0.6) * 2.4));                                // on the buttons, thick at the right
    page.style.setProperty('--corner', halftone(320, 300, 14, '#e9dccf', (x, y) => 1.1 - Math.hypot(1 - x, 1 - y) * 1.2));           // on paper, thick in the bottom right corner
    const nav = this.nav = el('nav', 'float', root); nav.setAttribute('aria-label', 'Menu');
    button(nav, 'Play', onPlay, 'play');
    const village = button(nav, 'Village', onVillage);      // for those who have been there
    this.lockerButton = button(nav, 'Locker', onLocker);
    this.nameButton = button(nav, '', () => this.open(this.naming));
    this.settingsButton = button(nav, 'Settings', () => this.open(this.settings));
    this.restartButton = button(nav, 'Restart', () => { if (save.begun) this.open(this.sure); else onRestart(); });

    (this.marks ??= []).push(() => { village.hidden = !save.progress.introDone; this.nameButton.textContent = save.settings.name ? `Name: ${save.settings.name}` : 'Your name'; });

    // the same menu in the middle of a game (Esc): main.js freezes everything behind it
    const pause = this.pauseNav = el('nav', 'pause', root); pause.setAttribute('aria-label', 'Paused');
    el('h2', null, pause, 'Paused');
    this.resumeButton = button(pause, 'Resume', () => this.resume(true));
    const leaving = (text, go) => button(pause, text, () => { this.resume(false); go(); });
    this.againButton = leaving('Restart this run', onAgain); this.leaveButton = leaving('Village', onLeave);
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
    const speed = el('input', null, row('Mouse speed')); Object.assign(speed, { type: 'range', min: 0.3, max: 2.2, step: 0.1, value: save.settings.mouse }); speed.setAttribute('aria-label', 'Mouse speed');
    speed.addEventListener('input', () => { save.set('mouse', +speed.value); onSetting('mouse', +speed.value); });
    const mine = this.nameBox(row('Your name'));
    mine.addEventListener('input', () => { save.set('name', tidy(mine.value)); onSetting('name', save.settings.name); });
    (this.marks ??= []).push(() => { mine.value = save.settings.name ?? ''; }); mine.value = save.settings.name ?? '';
    choice('Picture', 'picture', [['auto', 'Auto'], ['sharp', 'Sharp'], ['fast', 'Fast']]);
    choice('Sound in the lab', 'sound', [[true, 'On'], [false, 'Off']]);
    choice('Lumpy snow', 'bumps', [[true, 'On'], [false, 'Off']]);
    if (document.fullscreenEnabled) {
      const full = button(row('Full screen'), 'Off', () => { (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {}); });
      document.addEventListener('fullscreenchange', () => { full.textContent = document.fullscreenElement ? 'On' : 'Off'; });
    }
    const practise = row('Practise on a random hill'); practise.classList.add('only-title');
    button(practise, 'Ride', () => { this.close(); onRandomHill(); });
    button(el('div', 'acts', s), 'Done', () => this.close(), 'main');

    const n = this.naming = this.sheet('What\'s your name?');
    el('p', null, n, 'Lily will use it when she talks to you. Expect the odd "piggy" anyway.');
    const form = el('form', null, n), box = this.nameBox(form); box.classList.add('first');
    const go = el('div', 'acts', form), done = (name) => { save.set('name', name); onSetting('name', name); this.refresh(); this.close(); };
    el('button', 'main', go, 'Done').type = 'submit';
    button(go, 'No name', () => done(''));
    form.addEventListener('submit', (e) => { e.preventDefault(); done(tidy(box.value)); });

    this.marks.push(() => { box.value = save.settings.name ?? ''; });

    const q = this.sure = this.sheet('Start over?');
    el('p', null, q, 'This takes everything off your board and puts Lily back at the very beginning. Your settings stay.');
    const acts = el('div', 'acts', q);
    button(acts, 'Keep playing', () => this.close(), 'main');
    button(acts, 'Start over', () => { this.close(); onRestart(); });

    this.refresh();

    window.addEventListener('keydown', (e) => {
      if (!this.on) return;
      if (e.code === 'Escape' && this.sheetOpen) { e.stopImmediatePropagation(); this.close(); }
      else if (this.paused) { if (e.code === 'Escape' && !e.repeat && performance.now() - this.paused > 250) this.resume(false); if (e.code !== 'Enter' && e.code !== 'Space' && e.code !== 'Tab') e.stopImmediatePropagation(); } // some browsers send the very Esc that let the mouse go as well
      const step = { ArrowDown: 1, KeyS: 1, ArrowUp: -1, KeyW: -1 }[e.code];
      if (step && !this.sheetOpen) { const all = [...(this.paused ? pause : nav).children].filter((b) => b.tagName === 'BUTTON' && !b.hidden), i = all.indexOf(document.activeElement); all[i < 0 ? 0 : (i + step + all.length) % all.length].focus(); }
    }, true);
  }

  get on() { return !!this.paused || document.body.classList.contains('at-title'); }
  /** `run`: she is on a run that can be started again. `away`: she is somewhere the village can be gone back to from. */
  pause({ run, away }) {
    if (this.paused) return;
    this.paused = performance.now(); this.againButton.hidden = !run; this.leaveButton.hidden = !away;
    this.refresh(); document.body.classList.add('paused'); this.resumeButton.focus({ preventScroll: true });
  }
  /** `click`: the mouse did it, so the game may have it back. */
  resume(click) { if (!this.paused) return; this.close(); this.paused = 0; document.activeElement?.blur(); document.body.classList.remove('paused'); this.onResume(click); }
  sheet(name) { const s = el('section', 'sheet', this.root); s.setAttribute('role', 'dialog'); s.setAttribute('aria-label', name); el('h2', null, s, name); return s; }
  /** Somewhere to type a name. The game must not take the letters for its keys. */
  nameBox(parent) {
    const i = el('input', null, parent); i.type = 'text'; i.maxLength = LONGEST; i.autocomplete = 'off'; i.spellcheck = false; i.setAttribute('aria-label', 'Your name');
    i.addEventListener('keydown', (e) => e.stopPropagation());
    return i;
  }
  open(sheet) { this.back = document.activeElement; this.sheetOpen = sheet; sheet.classList.add('on'); this.root.classList.add('busy'); (sheet.querySelector('.first') ?? sheet.querySelector('.main')).focus({ preventScroll: true }); }
  close() { if (!this.sheetOpen) return; this.sheetOpen.classList.remove('on'); this.sheetOpen = null; this.root.classList.remove('busy'); this.back?.focus?.({ preventScroll: true }); }
  refresh() { for (const m of this.marks) m(); }
  slide(x, y) { this.root.style.setProperty('--px', x.toFixed(3)); this.root.style.setProperty('--py', y.toFixed(3)); }
}
