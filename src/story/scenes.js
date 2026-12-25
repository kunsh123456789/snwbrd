import { FIGHT, CUFFS, LISTEN } from './endact.js';
/**
 * The scenes of the story, word for word from docs/STORY.md. The player is never seen: what he does is what the camera does.
 * `her`: how she stands meanwhile, which way she faces and a stance of lab/stances.js.
 * `when`: also has to be true, of what is saved (a bad run). `after`: the scene that has to have been, on an earlier visit. `fill`: puts numbers in the words.
 * `where`: the part of the lab it plays in. `from`: the chapter it can turn up in. `shots`: where his eyes are and what they look at, (`tall`: the same on a phone)
 * in metres from the middle of that part's floor. `play`: one step after another, each any of
 *   say   [text, face, body], as in lab/lines.js
 *   eye   the name of a shot, or null for where the camera always stands; `fall`: he gets there with a thud, `fast`: without one
 *   do    what his hands do, in story/Body.js, or null to put them away
 *   reply what he says to that, when there is only one thing to say: a block to press, and no choice
 *   yell  what comes out of him by itself, `loud` from 0 (a squeak) to 3; on a choice, `loud`: he screams it
 *   music  false: it stops, just like that; `below`: something comes up through the floor
 *   pose  another stance for her; `hum`: a tune, `pat`: a hand on his head
 *   cut   this step does not wait for the last line to go, only for its last word
 *   tap   a spoon on his helmet, once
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
    id: 'crank', name: 'The crank handle', where: 'bench', from: 1, when: (saved) => !!saved.story?.got?.crank,
    shots: { her: { at: [0.5, 1.5, 1.75], to: [1.02, 1.1, 0] }, bench: { at: [0.42, 1.52, 1.5], to: [0.82, 1.12, 0] } },
    play: [
      { eye: 'her', do: 'offer', rest: 1.5 },
      { say: ['You carried it in your *mouth*? ...No? Shame.', 'smug', 'Talk'] },
      { say: ['Smaller than I remember. I\'m used to that.', 'smug', 'Talk'] },
      { eye: 'bench', do: 'give', rest: 1.5 },
      { eye: null, do: null },
    ],
  },
  {
    id: 'gauge', name: 'The pressure gauge', where: 'bench', from: 2, when: (saved) => !!saved.story?.got?.gauge,
    shots: { her: { at: [0.5, 1.5, 1.75], to: [1.02, 1.1, 0] }, bench: { at: [0.42, 1.52, 1.5], to: [0.82, 1.12, 0] } },
    play: [
      { eye: 'her', do: 'offer', rest: 1.5 },
      { say: ['It\'s in the red. Same.', 'smug', 'Talk'] },
      { eye: 'bench', do: 'give', rest: 1.5 },
      { eye: null, do: null },
    ],
  },
  {
    id: 'blade', name: 'The fan blade', where: 'bench', from: 3, when: (saved) => !!saved.story?.got?.blade,
    shots: { her: { at: [0.5, 1.5, 1.75], to: [1.02, 1.1, 0] }, bench: { at: [0.42, 1.52, 1.5], to: [0.82, 1.12, 0] } },
    play: [
      { eye: 'her', do: 'offer', rest: 1.5 },
      { say: ['You carried that all the way down? In your *hands*? ...I\'d have used a bag.', 'smug', 'Talk'] },
      { eye: 'bench', do: 'give', rest: 1.5 },
      { eye: null, do: null },
    ],
  },
  {
    id: 'mword', name: 'The M Word', where: 'bench', from: 3, when: (saved) => saved.story?.told?.blade !== undefined,
    shots: { her: { at: [0.5, 1.5, 1.75], to: [1.02, 1.1, 0] }, near: { at: [0.66, 1.5, 1.35], to: [1.04, 1.24, 0] } },
    play: [
      { eye: 'her', say: ['Good piggy. See how nice I am when you do as you\'re told?', 'happy', 'Talk'] },
      { reply: 'Thanks, mommy.' },
      { music: false, rest: 1.5 },
      { below: 'Mmf?!', rest: 1.5 },
      { eye: 'near', rest: 0.5 },
      { ask: [
        { text: 'I said TOMMY', then: [{ say: ['Who\'s Tommy? Is he *also* a disappointment?', 'smug', 'Talk'] }] },
        { text: 'Pretend it didn\'t happen', act: true, then: [{ say: ['Oh no. We\'re having this conversation.', 'smug', 'Talk'] }] },
        { text: 'Say it again', act: true, then: [{ do: 'wrench', cut: true, rest: 1.5 }, { say: ['...Get back to work. *Slowly*.', 'whoa', 'Talk'] }] },
      ] },
      { say: ['No, no. You *started* this.', 'smug', 'Talk'], rest: 0.3 },
      { music: true, eye: null, do: null },
    ],
  },
  {
    id: 'pain', name: 'The Pain Test', where: 'study', from: 0, after: 'knees',
    her: { turn: 0, stance: 'notes', at: [0.08, 0] },
    shots: { her: { at: [0.12, 1.5, 1.95], to: [0.08, 1.12, 0] }, floor: { at: [0.14, 0.7, 0.98], to: [0.12, 0.06, 0.38], tall: { at: [0.12, 1.15, 1.15], to: [0.1, 0, 0.45], fov: 50 } }, up: { at: [0.12, 0.86, 1.8], to: [0.08, 1.27, 0] } },
    play: [
      { eye: 'her', say: ['Pain tolerance test! Kneel. Hands on the floor. Fingers *out*, piggy, don\'t be shy.', 'happy', 'Talk'] },
      { eye: 'floor', fall: true, do: 'kneel', cut: true, rest: 1.1 },
      { reply: 'Will it hurt?' },
      { eye: 'up', say: ['I\'ll be fine, thank you for asking.', 'happy', 'Talk'] },
      { eye: 'floor', do: 'step', cut: true, rest: 0.8 },
      { yell: 'AAAAAGH!', loud: 1, rest: 1.15 },
      { eye: 'up', hum: true, say: ['Hand... located.', 'joy', 'Talk'] },
      { ask: [
        { text: 'MY HAND!', loud: 1, then: [{ say: ['Yes, that one. Well done.', 'happy', 'Talk'] }] },
        { text: 'IT HURTS!', loud: 1, then: [{ hum: true, say: ['Hm? Oh, I love this song.', 'joy', 'Talk'] }] },
      ] },
      { eye: 'floor', do: 'stomp', rest: 0.75 },
      { yell: 'AAAAAAAAAGH! MOMMY!', loud: 2, rest: 1.7 },
      { eye: 'up', say: ['Aw. Yes, piggy?', 'happy', 'Talk'] },
      { ask: [
        { text: 'YOUR FOOT!', loud: 2, then: [{ say: ['Cute boots, right? They\'re new.', 'happy', 'Talk'] }] },
        { text: 'PLEASE!', loud: 2, then: [{ say: ['So polite! That\'s another point.', 'happy', 'Talk'] }, { eye: 'floor', do: 'again', cut: true, rest: 0.75 }, { yell: 'AAAAAGH!', loud: 2, rest: 1.2 }] },
      ] },
      { eye: 'floor', do: 'grind', pose: 'sip', rest: 0.6 },
      { yell: 'AAAAA-HA-HA-HAAAAAGH!', loud: 3, rest: 2.1 },
      { eye: 'up', say: ['Do you think I\'d suit bangs?', 'happy', 'Talk'] },
      { ask: [
        { text: 'AAAAAGH!', loud: 3, then: [{ say: ['You\'re right. Too much.', 'content', 'Talk'] }] },
        { text: 'YES! ANYTHING! YES!', loud: 3, then: [{ do: 'harder', say: ['You\'re so *sweet*.', 'joy', 'Talk'] }, { eye: 'floor', cut: true, rest: 1.3 }] },
      ] },
      { eye: 'floor', do: 'off', pose: 'notes', rest: 2.9 },
      { eye: 'up', say: ['And did you feel anything?', 'happy', 'Talk'] },
      { yell: 'Eep.', loud: 0, cut: true, rest: 1 },
      { say: ['Nothing! Amazing. So brave.', 'joy', 'Talk'], pat: true },
      { say: ['Now the other boot.', 'smug', 'Talk'] },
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
  {
    id: 'whipping', name: 'The Whipping', where: 'kitchen', from: 1, after: 'bucket',
    her: { turn: 0, stance: 'over' },
    shots: { her: { at: [-0.5, 1.52, 1.0], to: [-0.44, 1.18, -1.24] }, wall: { at: [0.86, 1.5, -0.95], to: [0.86, 1.42, -2.2] } },
    play: [
      { eye: 'her', say: ['I\'m going to whip you.', 'smug', 'Talk'] },
      { eye: 'wall', fast: true, cut: true, rest: 1.5 },
      { say: ['...some *cream*. For the cocoa.', 'eyeroll', 'Talk'] },
      { ask: [
        { text: 'Turn round', act: true, then: [{ eye: 'her', say: ['You *assumed the position*. Who taught you the position?', 'smug', 'Talk'] }] },
        { text: 'Stay facing the wall', act: true, then: [{ rest: 2.2 }, { tap: true, rest: 0.8 }, { say: ['There. Happy?', 'eyeroll', 'Talk'] }] },
      ] },
      { eye: null },
    ],
  },
  {
    id: 'noise', name: 'The Noise', where: 'bench', from: 2, after: 'crank',
    shots: { her: { at: [0.5, 1.5, 1.75], to: [1.02, 1.1, 0] }, near: { at: [0.66, 1.5, 1.35], to: [1.04, 1.24, 0] }, floor: { at: [0.5, 1.5, 1.75], to: [0.3, 0.6, 0.7] } },
    play: [
      { eye: 'her', say: ['What were you doing at two o\'clock this morning?', 'smug', 'Talk'] },
      { reply: 'Exercise.' },
      { say: ['It was very *short* exercise.', 'smug', 'Talk'] },
      { reply: 'It was high intensity.' },
      { eye: 'near', say: ['You said sorry at the end. To *whom*?', 'smug', 'Talk'] },
      { eye: 'floor', cut: true, rest: 0.9 },
      { reply: '...Your photo.' },
      { eye: 'her', say: ['Next time, turn me round first. I don\'t want to see that.', 'eyeroll', 'Talk'] },
      { eye: null },
    ],
  },
  {
    id: 'spring', name: 'The big spring', where: 'bench', from: 4, when: (saved) => !!saved.story?.got?.spring,
    shots: { her: { at: [0.5, 1.5, 1.75], to: [1.02, 1.1, 0] }, bench: { at: [0.42, 1.52, 1.5], to: [0.82, 1.12, 0] } },
    play: [
      { eye: 'her', do: 'offer', rest: 1.5 },
      { say: ['It\'s big, it\'s stiff and it bounces back. Take notes, piggy.', 'smug', 'Talk'] },
      { eye: 'bench', do: 'give', rest: 1.5 },
      { eye: null, do: null },
    ],
  },
  {
    id: 'nozzle', name: 'The snow nozzle', where: 'bench', from: 5, when: (saved) => !!saved.story?.got?.nozzle,
    shots: { her: { at: [0.5, 1.5, 1.75], to: [1.02, 1.1, 0] }, bench: { at: [0.42, 1.52, 1.5], to: [0.82, 1.12, 0] } },
    play: [
      { eye: 'her', do: 'offer', rest: 1.5 },
      { say: ['Don\'t blow in it. ...You\'ve already blown in it.', 'smug', 'Talk'] },
      { eye: 'bench', do: 'give', rest: 1.5 },
      { eye: null, do: null },
    ],
  },
  {
    id: 'pump', name: 'The pump', where: 'bench', from: 6, when: (saved) => !!saved.story?.got?.pump,
    shots: { her: { at: [0.5, 1.5, 1.75], to: [1.02, 1.1, 0] }, bench: { at: [0.42, 1.52, 1.5], to: [0.82, 1.12, 0] } },
    play: [
      { eye: 'her', do: 'offer', rest: 1.5 },
      { say: ['It\'s a pump, piggy. Don\'t look so *hopeful*.', 'smug', 'Talk'] },
      { eye: 'bench', do: 'give', rest: 1.5 },
      { eye: null, do: null },
    ],
  },
  {
    id: 'pipe', name: 'The long pipe', where: 'bench', from: 7, when: (saved) => !!saved.story?.got?.pipe,
    shots: { her: { at: [0.5, 1.5, 1.75], to: [1.02, 1.1, 0] }, bench: { at: [0.42, 1.52, 1.5], to: [0.82, 1.12, 0] } },
    play: [
      { eye: 'her', do: 'offer', rest: 1.5 },
      { say: ['Eight inches. *Actual* eight inches.', 'whoa', 'Talk'] },
      { eye: 'bench', do: 'give', rest: 1.5 },
      { eye: null, do: null },
    ],
  },
  {
    id: 'core', name: 'The engine core', where: 'bench', from: 8, when: (saved) => !!saved.story?.got?.core,
    shots: { her: { at: [0.5, 1.5, 1.75], to: [1.02, 1.1, 0] }, bench: { at: [0.42, 1.52, 1.5], to: [0.82, 1.12, 0] } },
    play: [
      { eye: 'her', do: 'offer', rest: 1.5 },
      { say: ['It\'s still warm. ...You didn\'t find this, did you? Somebody *left* it.', 'whoa', 'Think'] },
      { eye: 'bench', do: 'give', rest: 1.5 },
      { eye: null, do: null },
    ],
  },
  { // he is there first, and it is dark
    id: 'ninth', name: 'The ninth part', where: 'bench', from: 10, next: 'fight', when: (saved) => !!saved.story?.got?.ninth, her: { turn: 0, stance: 'notes', at: [0.08, 0] },
    shots: { table: { at: [0.42, 1.52, 1.5], to: [0.66, 1.0, 0.3] }, her: { at: [0.5, 1.5, 1.75], to: [1.02, 1.32, 0] }, part: { at: [0.46, 1.42, 1.3], to: [0.56, 0.86, 0.5] } },
    play: [
      { eye: 'table', do: 'late', rest: 1.2 },
      { do: 'offer', rest: 1.7 },
      { do: 'give', rest: 1.7 },
      { eye: 'table', do: null, rest: 4.2 },
      { do: 'door', rest: 1.7 },
      { eye: 'her', do: 'home', rest: 1.7 },
      { say: ['I looked for you for an *hour*.', 'whoa', 'Talk'] },
      { eye: 'part', rest: 2.4 },
      { eye: null, do: null },
    ],
  },
  FIGHT, CUFFS, LISTEN,
];
