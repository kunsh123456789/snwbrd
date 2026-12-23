/**
 * The side missions, word for word from docs/STORY.md, in the shape of scenes.js. They are picked from a list in the lab, and can be played again.
 * `needs`: the scene or mission that has to have been. `game`: something to do, in story/PlayBox.js: { kind, ..., then: { how it went: more steps } }
 */
const HER = { turn: 0, stance: 'over', at: [0.08, -0.02] }, SITS = { turn: 0, stance: 'chair', at: [0.08, -0.04, 0.43] }, SHOTS = {
  her: { at: [0.1, 1.45, 1.85], to: [0.08, 1.1, 0] }, table: { at: [0.1, 1.45, 1.62], to: [0.08, 0.68, 0.2], tall: { at: [0.1, 1.6, 1.9], to: [0.08, 0.75, 0.2], fov: 52 } }, near: { at: [0.02, 1.12, 1.0], to: [0.0, 0.78, 0.6] },
};
export const MISSIONS = [
  {
    id: 'wrestling', name: 'Arm Wrestling', where: 'study', from: 3, needs: 'mword', her: SITS, shots: SHOTS,
    play: [
      { eye: 'table', do: 'wrestle', rest: 1.4 },
      { ask: [
        { text: 'Try hard', act: true, then: [{ game: { kind: 'mash' } }, { eye: 'her', say: ['Aww. Was that all of it?', 'smug', 'Talk'] }] },
        { text: 'Let her win', act: true, then: [{ game: { kind: 'mash', how: 'limp' } }, { eye: 'her', say: ['Did you just *let* me? Again. Properly.', 'angry', 'Talk'] }, { eye: 'table', do: 'wrestle', rest: 1.1 }, { game: { kind: 'mash' } }, { eye: 'her', laugh: true, rest: 1.6 }] },
        { text: 'Cheat', act: true, then: [{ game: { kind: 'mash', how: 'cheat' } }, { eye: 'her', laugh: true, rest: 2 }] },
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
      { eye: null, do: null },
    ],
  },
  {
    id: 'says', name: 'Lily Says', where: 'study', from: 3, needs: 'mword', her: HER, shots: SHOTS,
    play: [
      { eye: 'her', rest: 0.8 },
      { game: { kind: 'says', then: {
        good: [{ say: ['Good piggy.', 'happy', 'Talk'], pat: true }],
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
      { eye: 'table', do: 'boots', rest: 2.2 },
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
];
/** The list on the wall, with what is open. */
export const jobs = (told) => MISSIONS.map((m) => ({ id: m.id, name: m.name, open: told(m.needs) !== undefined, done: told(m.id) !== undefined, after: MISSIONS.find((o) => o.id === m.needs)?.name ?? null }));
/** What a safe word is like. */
export const rate = (word) => (/harder/i.test(word) ? 'harder' : [...word].length > 10 || /\s/.test(word) ? 'long' : 'short');
