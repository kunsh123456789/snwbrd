import { Quiz } from './eggs.js';
import './quiz.css';

const el = (tag, parent, text) => { const e = document.createElement(tag); if (text !== undefined) e.textContent = text; parent?.append(e); return e; };

/** The card the spider on the wall holds out: five names, typed one at a time. */
export class QuizCard {
  /** `say(text, face)`, `onDone()` when all five are there. */
  constructor({ say, onDone, tick = () => {} }) {
    Object.assign(this, { say, onDone, tick, on: false, wrong: 0, quiz: new Quiz() });
    const root = this.root = el('form', document.body); root.id = 'quiz'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'The spider\'s question'); root.noValidate = true;
    el('h2', root, 'Name five different spider-people'); el('p', root, 'From the animated films with all the worlds.');
    this.list = el('ol', root); this.word = el('input', root); this.word.type = 'text'; this.word.maxLength = 80; this.word.autocomplete = 'off'; this.word.spellcheck = false; this.word.setAttribute('aria-label', 'A spider-person'); this.word.placeholder = 'Who?';
    const acts = el('div', root), ok = el('button', acts, 'That one'), no = el('button', acts, 'Later'); ok.className = 'main'; no.type = 'button'; no.addEventListener('click', () => this.close());
    this.note = el('p', root, ''); this.note.setAttribute('role', 'status');
    root.addEventListener('submit', (e) => { e.preventDefault(); this.take(); });
    for (const n of ['keydown', 'keyup', 'pointerdown', 'wheel']) root.addEventListener(n, (e) => { if (e.code === 'Escape' && n === 'keydown') { e.preventDefault(); this.close(); } e.stopPropagation(); }); // the keys write here; they don't move Lily
  }
  open() { this.on = true; this.root.classList.add('on'); this.fill(); this.note.textContent = ''; this.word.value = ''; this.word.focus({ preventScroll: true }); }
  close() { if (!this.on) return; this.on = false; this.root.classList.remove('on'); document.activeElement?.blur(); }
  fill() { this.list.replaceChildren(); const names = [...this.quiz.got.values()]; for (let i = 0; i < this.quiz.need; i++) { const li = el('li', this.list, names[i] ?? ''); if (names[i]) li.className = 'got'; } }
  take() {
    const text = this.word.value.trim(); if (!text) return; const how = this.quiz.answer(text), left = this.quiz.need - this.quiz.got.size; this.fill(); this.word.select(); this.tick(how, this.quiz.got.size);
    if (this.quiz.done) { this.close(); this.onDone(); return; }
    if (how === 'new') this.word.value = '';
    this.note.textContent = how === 'new' ? `Yes! ${left} to go.` : how === 'again' ? 'You have that one already.' : 'Not one I know.';
    if (how === 'no' && ++this.wrong % 3 === 0) this.say('One\'s a teenager from Brooklyn. One\'s a pig. You should know the pig.', 'wink');
  }
}
