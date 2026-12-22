/**
 * The scenes of the story, word for word from docs/STORY.md. The player is never seen: what he does is what the camera does.
 * `her`: how she stands meanwhile, which way she faces and a stance of lab/stances.js.
 * `when`: also has to be true, of what is saved (a bad run). `after`: the scene that has to have been, on an earlier visit. `fill`: puts numbers in the words.
 * `where`: the part of the lab it plays in. `from`: the chapter it can turn up in. `shots`: where his eyes are and what they look at,
 * in metres from the middle of that part's floor. `play`: one step after another, each any of
 *   say   [text, face, body], as in lab/lines.js
 *   eye   the name of a shot, or null for where the camera always stands; `fall`: he gets there with a thud, `fast`: without one
 *   do    what his hands do, in story/Body.js, or null to put them away
 *   reply what he says to that, when there is only one thing to say: a block to press, and no choice
 *   cut   this step does not wait for the last line to go, only for its last word
 *   ask   what he can do about it: [{ text, act: true if he does it instead of saying it, then: more steps }]
 */
export const SCENES = [
  {
    id: 'knees', name: 'On Your Knees', where: 'kitchen', from: 0,
    her: { turn: 0, stance: 'over' },
    shots: { floor: { at: [-0.5, 0.8, 0.75], to: [-0.62, 0.3, -1.5] }, her: { at: [-0.5, 0.82, 0.75], to: [-0.4, 1.14, -1.24] }, boot: { at: [-0.46, 0.78, 0.1], to: [-0.38, 0.1, -1.15] } },
    play: [
      { say: ['Get on your knees and open wide.', 'smug', 'Talk'] },
      { eye: 'floor', fall: true, cut: true, rest: 1.3 },
      { eye: 'her', say: ['...The *cupboard*, piggy. The low one.', 'eyeroll', 'Talk'] },
      { ask: [
        { text: 'I knew that.', then: [{ say: ['Then close your mouth. I can see your *breakfast*.', 'smug', 'Talk'] }] },
        { text: 'Stay there', act: true, then: [{ say: ['Fine. Since you\'re down there, my lace is undone.', 'smug', 'Talk'] }, { eye: 'boot', cut: true, rest: 1.8 }] },
      ] },
      { eye: null },
    ],
  },
  {
    id: 'punished', name: 'The Punishment', where: 'bench', from: 0, when: (saved) => (saved.falls ?? 0) >= 4,
    fill: (text, saved) => text.replace('four times', `${['four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][(saved.falls ?? 4) - 4] ?? (saved.falls > 10 ? 'more than ten' : 'four')} times`),
    shots: { her: { at: [0.5, 1.5, 1.75], to: [1.02, 1.1, 0] }, bench: { at: [0.5, 1.31, 0.93], to: [0.5, 0.8, 0.24] }, up: { at: [0.42, 1.24, 1.12], to: [1.12, 1.06, 0.05] } },
    play: [
      { eye: 'her', say: ['You crashed four times. What do we do with bad piggies?', 'smug', 'Talk'] },
      { reply: 'Forgive them?' },
      { say: ['Over the bench. Hands flat.', 'smug', 'Point'] },
      { eye: 'bench', fast: true, do: 'slap', cut: true, rest: 2.1 },
      { eye: 'up', say: ['...I was going to have you *sand* it.', 'eyeroll', 'Talk'] },
      { reply: 'Oh.' },
      { say: ['Leave your hands there. I want to remember this.', 'smug', 'Talk'], rest: 0.4 },
      { eye: null, do: null },
    ],
  },
  {
    id: 'bucket', name: 'The Bucket', where: 'kitchen', from: 0, after: 'knees',
    her: { turn: 0, stance: 'over' },
    shots: { her: { at: [-0.5, 1.52, 1.0], to: [-0.44, 1.12, -1.24] }, water: { at: [-0.5, 1.5, 0.95], to: [-0.5, 0.92, 0.42] }, mop: { at: [-0.5, 1.52, 0.95], to: [-0.52, 1.0, -1.3] } },
    play: [
      { eye: 'her', do: 'lift', say: ['Every drop. I want to see the bottom.', 'smug', 'Talk'], rest: 0.7 },
      { eye: 'water', do: 'closer', cut: true, rest: 2.3 },
      { eye: 'mop', fast: true, do: 'stop', say: ['MOP! With the MOP!', 'angry', 'Talk'] },
      { ask: [
        { text: 'Put it down', act: true, then: [{ do: 'lower', rest: 0.5 }, { say: ['You were going to *drink* it. You didn\'t even ask what it was.', 'smug', 'Talk'] }] },
        { text: 'Take a sip', act: true, then: [
          { eye: 'water', do: 'sip', rest: 2.3 }, { eye: 'mop', do: 'hold', say: ['...Well?', 'smug', 'Talk'] }, { reply: 'Pine.' },
          { say: ['I\'m *so* worried about you.', 'happy', 'Talk'] }, { do: 'lower', rest: 0.4 },
        ] },
      ] },
      { eye: null, do: null },
    ],
  },
];
