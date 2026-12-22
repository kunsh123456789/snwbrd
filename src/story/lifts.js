/**
 * What is said on the way up, word for word from docs/STORY.md. Steps as in scenes.js, and `laugh`: she does; `look`: his eyes go to 'her', 'boots' or 'ahead'.
 * Five choices each. What she asks next depends on the one just made, so every answer brings the rest of the ride with it.
 */
const her = (text, face = 'smug', more = {}) => ({ say: [text, face], look: 'her', ...more }), laughs = (text, face = 'joy') => her(text, face, { laugh: true }), he = (reply) => ({ reply });
/** `list`: for every choice what she opens it with after an A and after a B, and his two answers: [his words, what follows]. */
function ride(list, i = 0, last = 'a', made = new Map()) {
  if (i === list.length) return [];
  const key = i + last; if (made.has(key)) return made.get(key);
  const { ask, a, b } = list[i][last] ?? list[i].a, on = (o, way) => ({ text: o[0], then: [...o.slice(1), ...ride(list, i + 1, way, made)] });
  const steps = [ask, { ask: [on(a, 'a'), on(b, 'b')] }]; made.set(key, steps); return steps;
}

export const LIFTS = [
  {
    id: 'lift1', name: 'The lift up Snowdrop', where: 'lift', run: 'green', from: 1,
    play: ride([
      { a: {
        ask: her('First time? I\'ll be gentle. That\'s a lie, but it relaxes people.'),
        a: ['I\'ve done this loads.', her('With *other people*, or just on your own?')],
        b: ['Please don\'t be gentle.', laughs('Oh, I *like* you. Nine seconds and you\'re already mine.')],
      } },
      { a: {
        ask: her('How long do you usually last?'),
        a: ['On a slope? Ages!', her('Your voice just cracked.', 'happy')],
        b: ['Two minutes.', her('And you *said* that. Out loud. To a woman.', 'eyeroll')],
      }, b: {
        ask: her('Do you beg everyone, or am I special?'),
        a: ['I wasn\'t begging!', her('Your hands are *clasped*.')],
        b: ['I also begged the bus driver.', her('Did it work?', 'happy'), he('No.'), her('No. It wouldn\'t.'),
          he('I\'d eat soup out of your boot.'), laughs('What *flavour*?'), { look: 'boots', cut: true, rest: 0.9 }, he('Boot.')],
      } },
      { a: {
        ask: her('Rule one. I\'m on top.'),
        a: ['What if I want to be on top?', her('You\'d get *vertigo*.')],
        b: ['Oh, thank God.', laughs('Most men argue for a week. Come here, your hat\'s crooked.', 'happy'), { pat: true, rest: 1 }],
      }, b: {
        ask: her('Rule one. You don\'t finish until I say.'),
        a: ['I\'ve got great control.', her('You cried at a yoghurt advert.', 'eyeroll')],
        b: ['What if I already have?', her('...The *slope*, piggy. Tell me you meant the slope.', 'whoa'),
          he('I\'d lick this lift clean if you sat on it once.'), her('I\'ve sat on *all* of them, piggy.'), he('...I\'ll need the week off.')],
      } },
      { a: {
        ask: her('Grip the bar. Not like that. Have you never held one?', 'eyeroll'),
        a: ['Mine\'s different.', her('Smaller?')],
        b: ['Only my own.', her('I walked into that. I\'m going to go and *lie down*.', 'grimace')],
      }, b: {
        ask: her('When did somebody last touch you?'),
        a: ['Recently!', her('The dentist doesn\'t count.', 'eyeroll')],
        b: ['The dentist.', her('And you *enjoyed* it, didn\'t you?', 'happy'), he('He was very thorough.'),
          he('If you spat in my coffee, I\'d ask for a large.'), laughs('*Large!* Oh, you\'re staying.')],
      } },
      { a: {
        ask: { ...her('Bend your knees, loosen your hips and stop thinking about your mother.'), look: 'ahead' },
        a: ['I wasn\'t!', her('You are now.')],
        b: ['How did you know?', her('It\'s written all over you.', 'happy')],
      }, b: {
        ask: her('You\'re shaking.', 'happy'),
        a: ['It\'s cold.', her('It\'s *sunny*.', 'eyeroll')],
        b: ['Your knee touched mine.', laughs('Through *four layers*, piggy.')],
      } },
    ]),
  },
];
