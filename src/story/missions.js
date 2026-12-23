/**
 * The side missions, word for word from docs/STORY.md, in the shape of scenes.js. They are picked from a list in the lab, and can be played again.
 * `needs`: the scene or mission that has to have been. `game`: something to do, in story/PlayBox.js: { kind, ..., then: { how it went: more steps } }
 */
const HER = { turn: 0, stance: 'over', at: [0.08, -0.02] }, SITS = { turn: 0, stance: 'chair', at: [0.08, -0.04, 0.43] }, SHOTS = {
  her: { at: [0.1, 1.45, 1.85], to: [0.08, 1.1, 0] }, table: { at: [0.1, 1.45, 1.62], to: [0.08, 0.68, 0.2], tall: { at: [0.1, 1.6, 1.9], to: [0.08, 0.75, 0.2], fov: 52 } }, near: { at: [0.02, 1.12, 1.0], to: [0.0, 0.78, 0.6] }, away: { at: [-4.9, 1.5, 2.5], to: [-1.2, 1.25, 0.4], dash: 'table' },
};
const WORTHLESS = 'I\'m a worthless little piggy and I don\'t deserve mugs', FOUR = [{ do: 'four', say: ['Four. Lower.', 'smug', 'Point'] }, { eye: 'lower', fall: true, rest: 0.9 }, { reply: WORTHLESS }];
export const MISSIONS = [
  {
    id: 'wrestling', name: 'Arm Wrestling', where: 'study', from: 3, needs: 'mword', her: SITS, shots: SHOTS,
    play: [
      { eye: 'table', do: 'wrestle', rest: 1.4 },
      { ask: [
        { text: 'Try hard', act: true, then: [{ game: { kind: 'mash' } }, { eye: 'her', say: ['Aww. Was that all of it?', 'smug', 'Talk'] }] },
        { text: 'Let her win', act: true, then: [{ game: { kind: 'mash', how: 'limp' } }, { eye: 'her', say: ['Did you just *let* me? Again. Properly.', 'angry', 'Talk'] }, { eye: 'table', do: 'wrestle', rest: 1.1 }, { game: { kind: 'mash' } }, { eye: 'her', laugh: true, rest: 1.6 }] },
        { text: 'Cheat', act: true, then: [{ game: { kind: 'mash', how: 'cheat' } }, { eye: 'her', laugh: true, say: ['Two hands? Cute. I\'ve got two as well, and mine *work*.', 'smug', 'Talk'] }] },
      ] },
      { eye: null, do: null },
    ],
  },
  {
    id: 'safeword', name: 'The Safe Word', where: 'study', from: 3, needs: 'mword', her: { ...HER, stance: 'notes' }, shots: SHOTS,
    play: [
      { eye: 'her', say: ['For lab safety.', 'smug', 'Talk'] },
      { game: { kind: 'word', then: {
        short: [{ say: ['Quick to say. Smart. You\'ll need it.', 'smug', 'Talk'] }],
        long: [{ say: ['That\'s not a safe word, that\'s a *speech*.', 'eyeroll', 'Talk'] }],
        harder: [{ say: ['...That\'s going to cause problems.', 'whoa', 'Talk'] }],
      } } },
      { eye: null },
    ],
  },
  {
    id: 'contract', name: 'The Contract', where: 'study', from: 3, needs: 'mword', her: SITS, shots: SHOTS,
    play: [
      { eye: 'table', do: 'paper', rest: 1.2 },
      { eye: 'her', say: ['Clause 4: Lily is always right.', 'smug', 'Talk'] },
      { say: ['Clause 9: begging is allowed.', 'smug', 'Talk'] },
      { say: ['Clause 12: begging is *encouraged*.', 'happy', 'Talk'] },
      { ask: [
        { text: 'Sign unread', act: true, then: [{ eye: 'table', do: 'sign', rest: 2.9 }, { eye: 'her', say: ['Oh, you\'re going to be *fun*.', 'joy', 'Talk'] }] },
        { text: 'Refuse', act: true, then: [{ say: ['Cute. Sign it.', 'smug', 'Point'] }, { eye: 'table', do: 'sign', cut: true, rest: 3.4 }] },
      ] },
      { eye: 'her', say: ['Lovely. You\'re mine until you die. Or until I\'m bored.', 'happy', 'Talk'] },
      { eye: null, do: null },
    ],
  },
  {
    id: 'says', name: 'Lily Says', where: 'study', from: 3, needs: 'mword', her: HER, shots: SHOTS,
    play: [
      { eye: 'her', rest: 0.8 },
      { game: { kind: 'says', then: {
        good: [{ say: ['Good piggy.', 'happy', 'Talk'], pat: true }, { say: ['Not one mistake. Who *trained* you? ...Oh, right. *Me*.', 'smug', 'Talk'] }],
        bad: [{ wet: true, say: ['*Bad* piggy.', 'angry', 'Point'] }],
        rebel: [{ say: ['Oh, you *want* the bottle.', 'smug', 'Talk'] }, { wet: true, rest: 1.4 }],
      } } },
      { eye: null },
    ],
  },
  {
    id: 'jar', name: 'Bad Piggy Jar', where: 'study', from: 3, needs: 'mword', her: SITS, shots: SHOTS,
    play: [
      { eye: 'table', do: 'jar', rest: 1.3 },
      { eye: 'her', rest: 0.7 },
      { ask: [
        { text: 'Say nothing', act: true, then: [{ say: ['That\'s a coin. I saw your face.', 'smug', 'Point'] }, { eye: 'table', do: 'coin', rest: 1.7 }, { do: 'pour', rest: 3.4 }] },
        { text: 'Pay ahead', act: true, then: [{ eye: 'table', do: 'pour', rest: 3.4 }, { eye: 'her', say: ['Fifty coins? What are you *planning*?', 'whoa', 'Talk'] }] },
      ] },
      { eye: 'table', do: 'boots', rest: 1.2 },
      { say: ['Look what your filthy little brain bought me.', 'happy', 'Talk'] },
      { eye: null, do: null },
    ],
  },
  {
    id: 'polish', name: 'Boot Polish', where: 'study', from: 3, needs: 'jar', her: SITS, shots: SHOTS,
    play: [
      { eye: 'table', do: 'boots', rest: 1.2 },
      { do: 'polish', rest: 0.4 },
      { game: { kind: 'beat', beats: 14 } },
      { ask: [
        { text: 'Polish', act: true, then: [{ eye: 'her', say: ['Fine. Boring, but fine.', 'eyeroll', 'Talk'] }] },
        { text: 'Spit shine', act: true, then: [{ do: 'spit', rest: 0.7 }, { eye: 'her', say: ['Ew. ...Keep going.', 'eyeroll', 'Talk'] }, { eye: 'table', do: 'polish', rest: 0.3 }, { game: { kind: 'beat', beats: 8, quick: true } }] },
        { text: 'Lick them', act: true, then: [
          { eye: 'near', do: 'lick', rest: 1.6 }, { ice: true, rest: 0.9 }, { eye: 'her', say: ['I said *polish*. I\'m not even mad. I\'m *impressed*.', 'whoa', 'Talk'] }, { tongue: true, reply: 'Thowwy, Lily.' },
        ] },
      ] },
      { eye: null, do: null },
    ],
  },
  {
    id: 'furniture', name: 'Furniture', where: 'study', from: 3, needs: 'mword', her: { turn: -1.2, stance: 'notes', at: [2.35, 1.5] }, shots: { floor: { at: [0.1, 0.82, 1.9], to: [0.1, 0.62, 0.2] } },
    play: [
      { eye: 'floor', fall: true, rest: 1.1 },
      { do: 'rest', rest: 1.1 },
      { game: { kind: 'still' } },
      { ask: [
        { text: 'Say nothing', act: true, then: [{ rest: 0.8 }, { say: ['Best footrest I\'ve ever had.', 'content', 'Talk'] }] },
        { text: 'Complain', act: true, then: [{ say: ['Footrests don\'t talk.', 'eyeroll', 'Talk'] }] },
        { text: 'Say thank you', act: true, then: [{ rest: 2.6 }, { say: ['...We\'ll unpack that later.', 'whoa', 'Talk'] }] },
      ] },
      { eye: null, do: null },
    ],
  },
  {
    id: 'boot', name: 'Stuck Boot', where: 'study', from: 3, needs: 'mword', her: { turn: 1.0, stance: 'booted', at: [-0.4, 0.1, 0.43] },
    shots: { boot: { at: [0.18, 1.52, 2.3], to: [0.04, 0.6, 0.2] }, back: { at: [0.5, 0.86, 2.7], to: [0.45, 1.85, 1.2] } },
    play: [
      { eye: 'boot', do: 'tug', rest: 1.3 },
      { ask: [
        { text: 'Gently', act: true, then: [{ game: { kind: 'tap', head: 'Gently', text: 'Pull', need: 5 } }, { say: ['I won\'t break. Put your back into it.', 'eyeroll', 'Talk'] }] },
        { text: 'Hard', act: true, then: [] },
      ] },
      { game: { kind: 'tap', head: 'Pull!', text: 'As fast as you can', need: 15, slips: 2.2 } },
      { eye: 'back', fall: true, do: 'fly', rest: 1.7 },
      { say: ['On your back already? I haven\'t even started.', 'smug', 'Talk'] },
      { eye: null, do: null },
    ],
  },
  {
    id: 'rub', name: 'Shoulder Rub', where: 'study', from: 3, needs: 'mword', her: { turn: Math.PI, stance: 'chair', at: [0.08, -0.04, 0.43] },
    shots: { back: { at: [0.1, 1.62, 1.15], to: [0.08, 0.72, -0.1], tall: { at: [0.08, 1.68, 1.5], to: [0.08, 0.86, -0.1], fov: 50 } } },
    play: [
      { eye: 'back', do: 'rub', rest: 1.2 },
      { say: ['Lower.', 'content', 'Talk'] }, { game: { kind: 'tap', head: 'Lower', text: 'Lower', way: 'down', need: 5, part: 'low' } },
      { say: ['Left.', 'content', 'Talk'] }, { game: { kind: 'tap', head: 'Left', text: 'Left', way: 'left', need: 5, part: 'left' } },
      { say: ['Harder.', 'content', 'Talk'] }, { game: { kind: 'tap', head: 'Harder', text: 'Harder', need: 12, slips: 1.5, part: 'hard' } },
      { rest: 0.8 }, { say: ['...That\'s the chair, piggy.', 'eyeroll', 'Talk'] },
      { do: 'again', rest: 0.9 },
      { game: { kind: 'tap', head: 'Her actual shoulders', text: 'Rub', need: 14, slips: 1.2, part: 'hard' } },
      { hum: true, rest: 1.5 },
      { say: ['...Tell anyone I made that noise and you\'re fired.', 'whoa', 'Talk'] },
      { eye: null, do: null },
    ],
  },
  {
    id: 'review', name: 'Performance Review', where: 'study', from: 3, needs: 'mword', her: SITS, shots: SHOTS,
    play: [
      { eye: 'table', do: 'review', rest: 1.1 },
      { do: 'mark1', say: ['Obedience: seven.', 'smug', 'Talk'] },
      { do: 'mark2', say: ['Stamina: we\'ll see.', 'smug', 'Talk'] },
      { do: 'mark3', say: ['Begging: *excellent*.', 'happy', 'Talk'] },
      { eye: 'her', rest: 0.4 },
      { ask: [
        { text: 'Ask for a raise', act: true, then: [{ say: ['You get to stay. That\'s the raise.', 'smug', 'Talk'] }] },
        { text: 'Grade her', act: true, then: [{ game: { kind: 'tap', head: 'Lily, out of ten', text: 'One more', need: 10, count: true } }, { say: ['Ten. Correct. Dismissed.', 'happy', 'Talk'] }] },
      ] },
      { eye: null, do: null },
    ],
  },
  {
    id: 'bell', name: 'The Bell', where: 'study', from: 3, needs: 'mword', her: SITS, shots: SHOTS,
    play: [
      { eye: 'away', do: 'bell', rest: 1.6 },
      { do: 'ring', rest: 0.5 }, { game: { kind: 'run' } }, { eye: 'table', do: 'pen1', rest: 1.7 },
      { eye: 'away', rest: 1.2 }, { do: 'ring', rest: 0.4 }, { game: { kind: 'run' } }, { eye: 'table', do: 'pen2', rest: 1.7 },
      { eye: 'away', rest: 1.2 }, { do: 'ring', rest: 0.4 }, { game: { kind: 'run' } },
      { eye: 'her', rest: 1.2 }, { say: ['I just like how you run.', 'happy', 'Talk'] },
      { ask: [
        { text: 'Hide the bell', act: true, then: [{ eye: 'table', do: 'hide', rest: 1.5 }, { eye: 'away', rest: 1.6 }, { whistle: true, rest: 0.7 }, { game: { kind: 'run' } }, { eye: 'her', say: ['Oh, that\'s *worse* for you.', 'joy', 'Talk'] }] },
        { text: 'Leave it there', act: true, then: [{ do: 'ring', rest: 0.8 }, { laugh: true, rest: 1.4 }] },
      ] },
      { eye: null, do: null },
    ],
  },
  {
    id: 'apology', name: 'The Apology', where: 'study', from: 3, needs: 'mword', her: SITS, shots: { ...SHOTS, knees: { at: [0.1, 1.12, 1.72], to: [0.08, 1.0, 0] }, lower: { at: [0.1, 0.9, 1.72], to: [0.08, 1.06, 0] } },
    play: [
      { eye: 'table', do: 'mug', rest: 1.8 },
      { eye: 'knees', fall: true, rest: 1.1 },
      { ask: [
        { text: 'I\'m sorry', then: [{ do: 'two', say: ['Two.', 'eyeroll', 'Talk'] }, { ask: [{ text: 'I\'m sorry, Lily', then: FOUR }, { text: WORTHLESS, then: [] }] }] },
        { text: 'I\'m sorry, Lily', then: FOUR },
        { text: WORTHLESS, then: [] },
      ] },
      { rest: 1 }, { do: 'nine', say: ['...Nine. That came out *fast*. Have you been practising?', 'whoa', 'Talk'] },
      { eye: null, do: null },
    ],
  },
];
/** The list on the wall, with what is open. */
export const jobs = (told) => MISSIONS.map((m) => ({ id: m.id, name: m.name, open: told(m.needs) !== undefined, done: told(m.id) !== undefined, after: MISSIONS.find((o) => o.id === m.needs)?.name ?? null }));
/** What a safe word is like. */
export const rate = (word) => (/harder/i.test(word) ? 'harder' : [...word].length > 10 || /\s/.test(word) ? 'long' : 'short');
