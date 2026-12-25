/**
 * The side missions, word for word from docs/STORY.md, in the shape of scenes.js. They are picked from a list in the lab, and can be played again.
 * `needs`: the scene or mission that has to have been. `game`: something to do, in story/PlayBox.js: { kind, ..., then: { how it went: more steps } }
 */
import { ERRANDS } from './errands.js';
const HER = { turn: 0, stance: 'over', at: [0.08, -0.02] }, SITS = { turn: 0, stance: 'chair', at: [0.08, -0.04, 0.43] }, SHOTS = {
  her: { at: [0.1, 1.45, 1.85], to: [0.08, 1.1, 0] }, table: { at: [0.1, 1.45, 1.62], to: [0.08, 0.68, 0.2], tall: { at: [0.1, 1.6, 1.9], to: [0.08, 0.75, 0.2], fov: 52 } }, near: { at: [0.02, 1.12, 1.0], to: [0.0, 0.78, 0.6] }, away: { at: [-4.9, 1.5, 2.5], to: [-1.2, 1.25, 0.4], dash: 'table' },
};
const WORTHLESS = 'I\'m a worthless little piggy and I don\'t deserve mugs', FOUR = [{ do: 'four', say: ['Four. Lower.', 'smug', 'Point'] }, { eye: 'lower', fall: true, rest: 0.9 }, { reply: WORTHLESS }];
const MORNING = [{ reply: 'Good morning, mommy' }, { reply: 'May I sit?' }, { say: ['No.', 'smug', 'Talk'] }, { reply: 'May I breathe?' }, { say: ['Through your nose. Quietly.', 'eyeroll', 'Talk'] }, { game: { kind: 'hold', head: 'Breathe. Quietly', text: 'Hold to breathe in', part: 'breath', need: 4, wander: 0.2, pace: 1.1 } }];
const UNDER = { move: { at: [1.9, 1.9, 0.43], turn: Math.PI }, eye: 'under', do: 'wrap' }, TEXT = 'She could step on me and I\'d say thank you.';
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
      { game: { kind: 'still', then: { held: [], fell: [{ say: ['I\'ve had *chairs* with more stamina.', 'eyeroll', 'Talk'] }] } } },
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
      { say: ['You can stop sniffing it now.', 'eyeroll', 'Talk'] },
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
        { text: 'Grade her', act: true, then: [{ game: { kind: 'tap', head: 'Lily, out of ten', text: 'One more', need: 10, count: true } }, { say: ['Only ten? I\'ll wait.', 'smug', 'Talk'] }, { game: { kind: 'tap', head: 'Lily, out of ten', text: 'One more', need: 10, from: 10, count: true } }, { say: ['Ten. Correct. Dismissed.', 'happy', 'Talk'] }] },
      ] },
      { eye: null, do: null },
    ],
  },
  {
    id: 'bell', name: 'The Bell', where: 'study', from: 3, needs: 'mword', her: SITS, shots: SHOTS,
    play: [
      { eye: 'away', do: 'bell', rest: 1.6 },
      { do: 'ring', rest: 0.5 }, { game: { kind: 'run', then: { there: [], tripped: [{ say: ['Two legs, piggy. Use *both*.', 'smug', 'Talk'] }] } } }, { eye: 'table', do: 'pen1', rest: 1.7 },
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
  {
    id: 'cut', name: 'Power Cut', where: 'study', from: 3, needs: 'mword', her: SITS,
    shots: { her: { at: [0.1, 1.38, 1.85], to: [0.08, 1.05, 0.2] }, under: { at: [0.1, 1.06, 2.05], to: [0.08, 0.86, 0.6] } },
    play: [
      { eye: 'her', do: 'candle', rest: 1.6 },
      { dark: true, do: 'cold', rest: 1.4 },
      { game: { kind: 'tap', head: 'Freezing', text: 'Rub your hands', need: 12, slips: 1.6, part: 'cold' } },
      { do: 'blanket', rest: 1 },
      { ask: [
        { text: 'Give it to her', act: true, then: [{ rest: 1 }, { say: ['...Get in. It\'s *science*. Body heat.', 'whoa', 'Talk'] }, { ...UNDER, rest: 4.5 }] },
        { text: 'Take it', act: true, then: [{ say: ['Bold. Move over.', 'smug', 'Talk'] }, { ...UNDER, rest: 2.2 }, { say: ['Your feet are *ice*. Keep them on your side, piggy.', 'eyeroll', 'Talk'] }, { rest: 2.4 }] },
      ] },
      { say: ['The last one used to hum when it was dark.', 'content', 'Talk'] },
      { rest: 2.6 },
      { light: true, rest: 1.2 },
      { say: ['We\'re never talking about this.', 'whoa', 'Talk'] },
      { eye: null, do: null },
    ],
  },
  {
    id: 'loo', name: 'Toilet Duty', where: 'bath', from: 3, needs: 'mword', her: { turn: 0.55, stance: 'over', at: [0.85, -1.35] },
    shots: { her: { at: [1.75, 1.2, 0.45], to: [0.98, 1.3, -1.35] }, bowl: { at: [1.62, 1.12, -0.6], to: [1.86, 0.36, -1.8], tall: { at: [1.7, 1.2, -0.4], to: [1.86, 0.4, -1.8], fov: 50 } } },
    play: [
      { eye: 'her', rest: 0.5 }, { say: ['On your knees. You know the position.', 'smug', 'Point'] },
      { eye: 'bowl', fall: true, do: 'loo', rest: 1.1 },
      { do: 'scrub', rest: 0.3 }, { game: { kind: 'beat', beats: 10, head: 'Scrub on the beat', text: 'Scrub', then: { done: [], poor: [{ eye: 'her', say: ['You missed a spot. You missed *all* the spots.', 'eyeroll', 'Talk'] }, { eye: 'bowl', rest: 0.8 }] } } },
      { ask: [
        { text: 'Scrub harder', act: true, then: [{ game: { kind: 'beat', beats: 8, quick: true, head: 'Harder', text: 'Scrub' } }, { eye: 'her', say: ['Look at that wrist. Somebody lives alone.', 'smug', 'Talk'] }] },
        { text: 'Complain', act: true, then: [{ eye: 'her', say: ['I\'ve had men *beg* to clean that.', 'eyeroll', 'Talk'] }] },
        { text: 'Ask for gloves', act: true, then: [{ eye: 'her', say: ['Gloves are for people who\'ve earned them.', 'smug', 'Talk'] }] },
      ] },
      { eye: 'bowl', rest: 0.9 }, { game: { kind: 'beat', beats: 8, quick: true, head: 'And the rest of it', text: 'Scrub' } },
      { eye: 'her', rest: 0.5 }, { say: ['I could eat off that. *You* could eat off that.', 'happy', 'Talk'] },
      { eye: 'bowl', rest: 1.5 }, { eye: 'her', say: ['...Don\'t. I saw you think about it.', 'whoa', 'Talk'] },
      { eye: null, do: null },
    ],
  },
  {
    id: 'drawer', name: 'The Wrong Drawer', where: 'study', from: 3, needs: 'mword', her: { turn: -0.55, stance: 'over', at: [2.05, 0.4] },
    shots: { her: { at: [-0.1, 1.45, 1.95], to: [1.7, 1.3, 0.5] }, drawers: { at: [0.02, 1.32, 1.95], to: [0.08, 0.4, 0.75] }, up: { at: [0.08, 1.05, 1.9], to: [-0.5, 1.75, -1.6] } },
    play: [
      { eye: 'her', do: 'drawers', rest: 0.6 }, { say: ['Second drawer. NOT the third.', 'smug', 'Point'] },
      { eye: 'drawers', rest: 0.8 },
      { ask: [
        { text: 'Second drawer', act: true, then: [{ do: 'open2', rest: 1.8 }, { ask: [{ text: 'Third drawer', act: true }] }] },
        { text: 'Third drawer', act: true, then: [] },
      ] },
      { do: 'open3', rest: 0.45 }, { eye: 'up', pink: true, fast: true, rest: 2.4 },
      { ask: [
        { text: 'Close it', act: true, then: [{ light: true, do: 'close3', rest: 0.5 }, { eye: 'her', say: ['You opened the third one.', 'eyeroll', 'Talk'] }] },
        { text: 'What is it for?', act: true, then: [{ eye: 'her', say: ['Tuesdays.', 'smug', 'Talk'] }, { light: true, do: 'close3', rest: 0.6 }] },
        { text: 'Why so big?', act: true, then: [{ eye: 'her', say: ['Ambition.', 'happy', 'Talk'] }, { light: true, do: 'close3', rest: 0.6 }] },
      ] },
      { eye: null, do: null },
    ],
  },
  {
    id: 'voice', name: 'Voice Control', where: 'bench', from: 3, needs: 'mword',
    shots: { all: { at: [-0.1, 1.5, 2.55], to: [0.02, 1.2, -1] }, near: { at: [0.12, 1.55, 2.35], to: [-0.14, 1.14, 1.2] } },
    play: [
      { eye: 'all', do: 'voice', rest: 1.6 },
      { game: { kind: 'hold', head: 'It only answers to moaning', text: 'Hold to moan', part: 'voice', need: 4.5, wander: 0.18, pace: 0.8 } },
      { say: ['Oh, you\'ve *practiced*.', 'smug', 'Talk'] },
      { do: 'grandma', rest: 1.1 }, { say: ['Louder. It can\'t hear you. *Grandma* can, but it can\'t.', 'smug', 'Talk'] },
      { game: { kind: 'hold', head: 'Louder', text: 'Hold to moan', part: 'voice', need: 5.5, wander: 0.27, pace: 1.35 } },
      { do: 'works', rest: 1.5 },
      { eye: 'near', do: 'button', rest: 1.2 }, { say: ['It also has a button. I just wanted to see if you\'d do it.', 'joy', 'Talk'] },
      { eye: null, do: null },
    ],
  },
  {
    id: 'permission', name: 'Permission', where: 'study', from: 3, needs: 'mword', her: { turn: 0, stance: 'notes', at: [0.08, -0.15] },
    shots: { her: { at: [0.1, 1.5, 1.85], to: [0.08, 1.32, -0.15] }, low: { at: [0.1, 1.12, 1.9], to: [0.08, 1.38, -0.15] } },
    play: [
      { eye: 'her', rest: 0.8 }, ...MORNING,
      { ask: [
        { text: 'Sit down', act: true, then: [{ eye: 'low', fall: true, rest: 0.9 }, { say: ['Start again. From \'good morning, mommy\'.', 'eyeroll', 'Point'] }, { eye: 'her', rest: 0.6 }, ...MORNING, { ask: [{ text: 'Ask to stop asking', act: true }] }] },
        { text: 'Ask to stop asking', act: true, then: [] },
      ] },
      { rest: 0.5 }, { say: ['That was very clever. No.', 'happy', 'Talk'] },
      { eye: null },
    ],
  },
  {
    id: 'rack', name: 'Human Coat Rack', where: 'study', from: 3, needs: 'mword', her: SITS, shots: { rack: { at: [0.1, 1.55, 2.2], to: [0.08, 1.02, 0] } },
    play: [
      { eye: 'rack', do: 'rack', rest: 1 },
      { game: { kind: 'still', list: 'coats', head: 'You are a coat rack. Hold still' } },
      { say: ['Is that... a person?', 'content', 'Talk', 'Visitor'] }, { say: ['Barely.', 'smug', 'Talk'] },
      { do: 'feather', rest: 1.2 },
      { ask: [
        { text: 'Sneeze', act: true, then: [{ do: 'sneeze', rest: 1.3 }, { say: ['It does that. I\'m getting it fixed.', 'eyeroll', 'Talk'] }] },
        { text: 'Hold it in', act: true, then: [{ game: { kind: 'hold', head: 'Do not sneeze', text: 'Hold it in', part: 'breath', need: 4.5, wander: 0.27, pace: 1.6 } }, { do: 'rack', laugh: true, rest: 1.5 }, { say: ['Good rack. *Very* good rack.', 'joy', 'Talk'] }] },
      ] },
      { eye: null, do: null },
    ],
  },
  {
    id: 'text', name: 'The Wrong Text', where: 'study', from: 3, needs: 'mword', her: { turn: 1.25, stance: 'notes', at: [0.08, -0.12] },
    shots: { mine: { at: [0.1, 1.45, 1.8], to: [0.08, 1.2, 0] }, table: { at: [0.1, 1.55, 1.95], to: [-0.3, 0.98, 0.15], tall: { at: [0.1, 1.6, 1.95], to: [0.08, 0.86, 0.2], fov: 54 } }, her: SHOTS.her },
    play: [
      { eye: 'mine', do: 'text', rest: 4 },
      { eye: 'table', do: 'buzz', rest: 1 },
      { game: { kind: 'sneak', head: 'Grab her phone', text: 'Hold to reach', then: {
        there: [{ do: 'got', rest: 1.3 }, { move: { turn: 0, stance: 'watch' }, eye: 'her', rest: 1.8 }, { laugh: true, rest: 0.9 }, { say: ['Cute. I read it on my *watch*, piggy.', 'smug', 'Talk'] }],
        late: [{ move: { turn: 0, stance: 'phone' }, eye: 'her', do: 'hers', rest: 1 }, { say: [TEXT, 'content', 'Talk'] }, { rest: 0.7 }, { say: ['She could *step* on me and I\'d say *thank you*.', 'smug', 'Talk'] }, { move: { stance: 'peek' }, rest: 1.6 }, { move: { stance: 'over' }, say: ['Which foot?', 'smug', 'Talk'] }],
      } } },
      { eye: null, do: null },
    ],
  },
  {
    id: 'dummy', name: 'Test Dummy', where: 'study', from: 3, needs: 'mword', her: SITS,
    shots: { chair: { at: [0.1, 1.4, 1.8], to: [0.08, 0.92, 0.2] }, floor: { at: [0.5, 0.86, 2.7], to: [0.45, 1.85, 1.2] } },
    play: [
      { eye: 'chair', do: 'chair', rest: 1.5 },
      { ask: [
        { text: 'Gentle', act: true, then: [{ do: 'gentle', rest: 2.4 }] },
        { text: 'Firm', act: true, then: [{ do: 'firm', rest: 2.4 }] },
        { text: 'Divorce', act: true, then: [] },
      ] },
      { do: 'divorce', rest: 1.6 }, { say: ['It stops when you say please.', 'smug', 'Talk'] },
      { game: { kind: 'still', list: 'ride', long: 8, head: 'Hold on' } },
      { ask: [{ text: 'PLEASE!', loud: 1 }] }, { say: ['Huh. That\'s the *turbo* word.', 'whoa', 'Talk'] },
      { do: 'turbo', rest: 0.8 }, { game: { kind: 'still', list: 'turbo', long: 6.5, head: 'Hold on!' } },
      { eye: 'floor', fall: true, do: 'thrown', rest: 1.8 }, { laugh: true, rest: 1.2 }, { say: ['Five stars. I\'d break you again.', 'joy', 'Talk'] },
      { eye: null, do: null },
    ],
  },
  {
    id: 'employee', name: 'Employee of the Month', where: 'study', from: 3, needs: 'mword', her: { turn: -0.2, stance: 'over', at: [0.78, -0.1] },
    shots: { all: { at: [0.1, 1.5, 2.3], to: [0.12, 1.28, 0], tall: { at: [0.1, 1.5, 3.2], to: [0.1, 1.25, 0], fov: 64 } } },
    play: [
      { eye: 'all', do: 'poster', rest: 2 },
      { say: ['He\'s quiet, he\'s tied up and he never asks for lunch. *Learn* from him.', 'smug', 'Point'] },
      { do: 'clap', rest: 0.5 },
      { ask: [
        { text: 'Clap', act: true, then: [{ game: { kind: 'tap', head: 'Clap for him', text: 'Clap', need: 14, slips: 1.5, part: 'clap' } }] },
        { text: 'Clap slowly', act: true, then: [{ game: { kind: 'beat', beats: 5, gap: 1.05, head: 'Clap slowly', text: 'Clap' } }, { say: ['Faster. Like you mean it. Like you do for my *walk*.', 'eyeroll', 'Talk'] }, { game: { kind: 'tap', head: 'Faster', text: 'Clap', need: 18, slips: 2.2, part: 'clap' } }] },
      ] },
      { do: 'poster', laugh: true, rest: 1.2 }, { say: ['He can\'t clap back. That\'s what I *like* about him.', 'smug', 'Talk'] },
      { eye: null, do: null },
    ],
  },
  {
    id: 'promotion', name: 'The Promotion', where: 'study', from: 3, needs: 'mword', her: SITS, shots: SHOTS,
    play: [
      { eye: 'her', rest: 0.6 }, { say: ['You want a title?', 'smug', 'Talk'] }, { reply: 'Yes.' },
      { say: ['Yes *what*?', 'smug', 'Talk'] }, { reply: '...Yes, mommy.' },
      { eye: 'table', do: 'badge', rest: 1.8 },
      { ask: [
        { text: 'Wear it', act: true, then: [{ do: 'wear', rest: 2 }, { eye: 'her', say: ['Look at you. You\'re *glowing*. It\'s a bit sad.', 'happy', 'Talk'] }] },
        { text: 'Throw it away', act: true, then: [{ do: 'throw', rest: 2 }, { do: 'more', rest: 2.6 }, { eye: 'her', say: ['I know you. I ordered *fifty*.', 'smug', 'Talk'] }] },
      ] },
      { eye: null, do: null },
    ],
  },
  {
    // with Sussy on she turns round as well: her neck and her back, and a tickle at her waist
    id: 'sunscreen', name: 'Sunscreen', clean: true, where: 'study', from: 3, needs: 'mword', her: SITS,
    shots: { face: { at: [0.1, 1.33, 0.98], to: [0.08, 1.2, 0.1], tall: { at: [0.09, 1.34, 1.05], to: [0.08, 1.17, 0.1] } }, table: SHOTS.table, back: { at: [0.1, 1.4, 1.0], to: [0.08, 0.89, -0.05], tall: { at: [0.09, 1.44, 1.1], to: [0.08, 1.0, -0.05] } } },
    play: [
      { eye: 'table', do: 'cream', rest: 1.5 },
      { eye: 'face', say: ['Snow throws the sun straight back at you. I burn in *four* minutes.', 'eyeroll', 'Talk'] }, { say: ['So. *Rub*.', 'smug', 'Talk'] },
      { ask: [
        { text: 'Dab it on', act: true, then: [{ say: ['Gently. I\'m a national treasure.', 'content', 'Talk'] }] },
        { text: 'Squirt it', act: true, then: [{ do: 'splat', rest: 0.9 }, { say: ['I said a *dab*. I look like a *trifle*.', 'whoa', 'Talk'] }] },
        { text: 'Read the label', act: true, then: [{ say: ['\'Keep out of eyes.\' So keep *yours* to yourself.', 'smug', 'Talk'] }] },
      ] },
      { do: 'nose', rest: 0.6 }, { say: ['*Boop* it and you lose the finger.', 'smug', 'Talk'] }, { game: { kind: 'tap', head: 'Her nose', text: 'Rub', need: 8, slips: 0.8, part: 'nose' } },
      { do: 'cheeks', rest: 0.5 }, { say: ['Both sides. *Evenly*. I\'m not a pancake.', 'eyeroll', 'Talk'] }, { game: { kind: 'tap', head: 'Her cheeks', text: 'Rub', need: 11, slips: 1.2, part: 'cheeks' } },
      { do: 'brow', rest: 0.5 }, { say: ['Mind the fringe. The fringe is *load-bearing*.', 'whoa', 'Talk'] }, { game: { kind: 'tap', head: 'Her forehead', text: 'Rub', need: 9, slips: 1, part: 'brow' } },
      { do: 'ears', rest: 0.5 }, { say: ['Ears too. Everyone forgets the ears.', 'content', 'Talk'] }, { game: { kind: 'beat', beats: 7, head: 'Behind her ears', text: 'Rub' } }, { hum: true, rest: 1 }, { say: ['...You didn\'t hear that. That was the *radiator*.', 'whoa', 'Talk'] },
      { fork: 'sussy', then: {
        off: [{ say: ['The rest I can do myself. I\'ve got *arms*.', 'happy', 'Talk'] }],
        on: [
          { say: ['Now my back. I can\'t reach it. I\'ve *tried*. Don\'t picture it.', 'smug', 'Talk'] },
          { say: ['It\'s all right, I\'ve got my swimming things on under this. I\'m *organised*.', 'happy', 'Talk'] },
          { move: { turn: Math.PI }, eye: 'back', do: 'neck', rest: 1.3 },
          { say: ['Neck first. *Cold!* Cold hands! What do you keep them *in*?', 'whoa', 'Talk'] }, { game: { kind: 'tap', head: 'The back of her neck', text: 'Rub', need: 10, slips: 1, part: 'neck' } },
          { do: 'spine', rest: 0.6 },
          { ask: [
            { text: 'Where do I start?', then: [{ say: ['At the top, piggy. It\'s a *back*, not a crossword.', 'smug', 'Talk'] }] },
            { text: 'Yes, mommy', then: [{ say: ['Good piggy. *Both* hands. I\'m not made of glass.', 'smug', 'Talk'] }] },
          ] },
          { game: { kind: 'tap', head: 'Her back', text: 'Rub', need: 20, slips: 1.3, part: 'back' } },
          { say: ['Left a bit. Up a bit. ...*There*. You\'re wasted on science.', 'content', 'Talk'] },
          { do: 'waist', rest: 0.8 }, { say: ['And my waist. If you tickle me, I bite.', 'smug', 'Talk'] },
          { game: { kind: 'tap', head: 'Her waist. Do not tickle', text: 'Quickly', need: 4, part: 'waist' } },
          { do: 'flinch', laugh: true, rest: 0.9 }, { say: ['*Stop!* Ha! I\'m ticklish! That\'s *classified*!', 'joy', 'Talk'] }, { wet: true, rest: 1.2 },
          { say: ['...You did that on *purpose*.', 'angry', 'Talk'] },
          { ask: [
            { text: 'My hand slipped', then: [{ say: ['It slipped *four times*, piggy. I counted.', 'smug', 'Talk'] }] },
            { text: 'It was for science', then: [{ say: ['Then write it up. Title: \'How I Lost My Hands\'.', 'smug', 'Talk'] }] },
            { text: 'Sorry, mommy', then: [{ say: ['No you\'re not. ...*Good*.', 'whoa', 'Talk'] }] },
          ] },
          { move: { turn: 0 }, eye: 'face', do: 'dressed', rest: 1.2 },
        ],
      } },
      { say: ['So? How do I look?', 'smug', 'Talk'] },
      { ask: [
        { text: 'Shiny', then: [{ say: ['Shiny? I\'m *glazed*. Like a doughnut. Don\'t bite.', 'smug', 'Talk'] }] },
        { text: 'You\'ve got some on your nose', then: [{ say: ['It\'s a *look*. It says I burn, and I bite.', 'smug', 'Talk'] }] },
        { text: 'Perfect', then: [{ rest: 0.8 }, { say: ['...Shut up. You missed a bit.', 'whoa', 'Talk'] }] },
      ] },
      { eye: null, do: null },
    ],
  },
];
/** The list on the wall, with what is open. `clean`: also with Sussy off. */
export const jobs = (told) => [...MISSIONS, ...ERRANDS].map((m) => ({ id: m.id, name: m.name, clean: !!m.clean, out: !!m.village, open: told(m.needs) !== undefined, done: told(m.id) !== undefined, after: MISSIONS.find((o) => o.id === m.needs)?.name ?? null }));
/** What a safe word is like. */
export const rate = (word) => (/harder/i.test(word) ? 'harder' : [...word].length > 10 || /\s/.test(word) ? 'long' : 'short');
