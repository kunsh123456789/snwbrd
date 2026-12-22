import { tidy, LONGEST } from '../core/naming.js';
import './title.css';

const el = (tag, cls, parent, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; parent?.append(e); return e; };
const button = (parent, text, click, cls) => { const b = el('button', cls, parent, text); b.type = 'button'; b.addEventListener('click', () => click(b)); return b; };

/** The words of the title screen: the game's name, the buttons, and the sheets behind Settings and Restart. */
export class TitleMenu {
  constructor({ save, onPlay, onVillage, onRestart, onSetting, onRandomHill, onLocker }) {
    this.save = save;
    const root = this.root = el('div', null, document.body); root.id = 'title';
    el('h1', 'float', root, 'snwbrd');
    const nav = this.nav = el('nav', 'float', root); nav.setAttribute('aria-label', 'Menu');
    const play = button(nav, 'Play', onPlay, 'play');
    play.insertAdjacentHTML('beforeend', '<svg aria-hidden="true" viewBox="0 0 330 32" preserveAspectRatio="none"><path d="M5 17 C127 -9 207 37 325 15" fill="none" stroke="currentColor" stroke-width="10" stroke-linecap="round"/></svg>');
    const village = button(nav, 'Village', onVillage);      // for those who have been there
    this.lockerButton = button(nav, 'Locker', onLocker);
    this.nameButton = button(nav, '', () => this.open(this.naming));
    this.settingsButton = button(nav, 'Settings', () => this.open(this.settings));
    this.restartButton = button(nav, 'Restart', () => { if (save.begun) this.open(this.sure); else onRestart(); });

    (this.marks ??= []).push(() => { village.hidden = !save.progress.introDone; this.nameButton.textContent = save.settings.name ? `Name: ${save.settings.name}` : 'Your name'; });

    const s = this.settings = this.sheet('Settings');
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
    button(row('Practise on a random hill'), 'Ride', () => { this.close(); onRandomHill(); });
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
      const step = { ArrowDown: 1, KeyS: 1, ArrowUp: -1, KeyW: -1 }[e.code];
      if (step && !this.sheetOpen) { const all = [...nav.children].filter((b) => !b.hidden), i = all.indexOf(document.activeElement); all[i < 0 ? 0 : (i + step + all.length) % all.length].focus(); }
    }, true);
  }

  get on() { return document.body.classList.contains('at-title'); }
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
