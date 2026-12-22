/**
 * The scenes of the story, word for word from docs/STORY.md. The player is never seen: what he does is what the camera does.
 * `her`: how she stands meanwhile, which way she faces and a stance of lab/stances.js.
 * `where`: the part of the lab it plays in. `from`: the chapter it can turn up in. `shots`: where his eyes are and what they look at,
 * in metres from the middle of that part's floor. `play`: one step after another, each any of
 *   say   [text, face, body], as in lab/lines.js
 *   eye   the name of a shot, or null for where the camera always stands; `fall`: he gets there with a thud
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
];
