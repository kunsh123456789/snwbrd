/**
 * The garage and the Backroad, word for word from docs/STORY.md. The first time he does not do as she says, and the first time he is without her.
 * The steps are those of Telling.js; `who`: the old woman says it. What `do` means is in resort/errands-garage.js. The ride down is Road.js.
 */
export const STAGES = [{ id: 'garage', name: 'The garage', from: 9, posts: {}, start: 'here', steps: [], tale: true }, { id: 'road', name: 'The Backroad', from: 10 }];

export const GARAGE = {
  outside: [
    { say: ['Keys to my old snowmobile. You\'ll love it. You straddle it, hold on tight and it shakes the whole way.', 'wink'] },
    { ask: [
      { text: 'How old is it?', then: [{ say: ['Older than your *confidence*.', 'smug'] }] },
      { text: 'Can I hold on to you?', then: [{ say: ['You can hold on to the *exhaust*.', 'smug'] }] },
    ] },
  ],
  /** What there is to be found, in whatever order he looks. */
  finds: {
    cuff: { look: 'Look in the drawer', then: [{ do: 'cuff', rest: 0.9 }, { say: ['So *that\'s* where the other one went.', 'smug'] }, { do: 'away', rest: 0.5 }] },
    crop: { look: 'Look behind the tyres', then: [{ do: 'crop', rest: 0.9 }, { say: ['Horses.', 'content'] }, { reply: 'You don\'t have a horse.' }, { say: ['*Horses*, piggy.', 'smug'] }, { do: 'away', rest: 0.5 }] },
    helmet: { look: 'Look under the bench', then: [{ do: 'helmet', rest: 2.2 }, { do: 'hers', rest: 1.1 }, { say: ['That\'s nothing. Keep looking.', 'content'] }, { do: 'away', rest: 0.5 }] },
  },
  first: [{ do: 'in', rest: 0.8 }, { say: ['If it\'s pink and it buzzes, that\'s *not* the key.', 'wink'] }],
  sheet: [
    { do: 'breathing', rest: 2.6 }, { reply: 'Lift the dust sheet', act: true }, { do: 'sit', rest: 1.5 },
    { say: ['Soup\'s on the roof. Soup\'s on the roof.'], who: true }, { say: ['Oh, bless her. She\'s completely gone. Ask her about the keys, I\'ll check the back.', 'eyeroll'] },
    { do: 'leave', rest: 3.4 }, { do: 'wrist', rest: 1.6 }, { say: ['How many did she say? How many parts?'], who: true },
    { ask: [{ text: 'Eight.', then: [{ say: ['There were *nine*.'], who: true }] }, { text: 'Who are you?', then: [{ say: ['Somebody who knew the last one.'], who: true }] }] },
  ],
  /** Only if there is a bootprint on the glass. */
  mark: [{ do: 'touch', rest: 1.2 }, { say: ['They had that mark too. They thought it was funny.'], who: true }, { do: 'wrist', rest: 0.4 }],
  truth: [
    { ask: [{ text: 'What happened to them?', then: [{ say: ['Ask her why she never says their *name*.'], who: true }] }, { text: 'She\'s not like that.', then: [{ say: ['That\'s what they said. In that same voice.'], who: true }] }] },
    { say: ['She\'s lying to you.'], who: true }, { do: 'board', rest: 2.4 },
    { say: ['There were nine parts. Bottom of the old road. She\'ll tell you not to go.'], who: true },
    { do: 'hush', rest: 1.3 }, { say: ['Who are you talking to?', 'content'] }, { do: 'soup', say: ['Soup\'s on the roof!'], who: true }, { rest: 0.5 },
  ],
  road: [
    { do: 'keys', rest: 1.2 }, { reply: 'What\'s down that road?' }, { do: 'stern', rest: 1.0 }, { say: ['Nothing. You don\'t go down there.', 'content'] },
    { ask: [{ text: 'Why not?', then: [{ say: ['Because I *said*.', 'angry'] }] }, { text: 'Is it dangerous?', then: [{ do: 'close', say: ['Piggy. Look at me. *Not that road.*', 'content'] }] }] },
    { say: ['I\'ll start the snowmobile. Wait here. That\'s not a joke one.', 'content'] }, { do: 'corner', rest: 3.6 }, { do: 'cough' }, { rest: 4.5 }, { do: 'watched' }, { reply: 'Pick up the board', act: true }, { do: 'pick', rest: 0.4 },
  ],
};
/** Down the road: what he hears from behind him, and what he remembers her saying. */
export const ROAD = {
  straps: ['Do up the straps', 'Do them up again'], go: 'Drop in', take: 'Pick up the part',
  behind: ['Piggy? ...Piggy?', 'content'], recall: 'Bend your knees. Loosen up.', bend: 'Space: bend your knees',
};
