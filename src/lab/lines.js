/**
 * What Lily says. Building help only: the story lines come once the story is settled.
 * A line is [text, expression, body]. Lists of lines play in order; `pick` lists take one at a time in turn.
 */
export const HELLO = [
  ['Hi, I\'m Lily! Ready to build a board?', 'happy', 'Talk'],
  ['Pick up a part from the bench and drag it to a glowing ring.', 'neutral', 'Point'],
  ['And watch the stand. If the board tips, that\'s where your weight is.', 'wink', 'Talk'],
];

export const FIRST_SNAP = [['Click! There you go. You can pull it off again and try it anywhere else.', 'happy', 'Cheer']];

export const ON_SNAP = {
  weight: {
    nose: ['Weight up front. She\'ll hold her line, and dive the moment you leave a jump.', 'focus', 'Think'],
    tail: ['Weight at the back keeps the nose up. Lovely in powder.', 'happy', 'Talk'],
    middle: ['Right in the middle, so it barely slows your spins. Clever.', 'wink', 'Talk'],
  },
  tank: {
    nose: ['A full tank on the nose? You\'ll steer like a wheelbarrow.', 'grimace', 'Worry'],
    tail: ['The tank at the back. Mind the slosh: it arrives after you\'ve already turned.', 'focus', 'Think'],
    middle: ['Tank in the middle. When you stop, the water won\'t. Not straight away.', 'happy', 'Talk'],
  },
  fin: {
    'under the nose': ['A fin at the front? It\'ll fight you every time you turn.', 'whoa', 'Worry'],
    'under the tail': ['A fin under the tail. Straight as an arrow now, and stubborn about skidding.', 'happy', 'Talk'],
  },
  outrigger: ['That side won\'t tip over any more. It won\'t lean much either.', 'neutral', 'Talk'],
  spoiler: {
    nose: ['Air pushing down on the nose. More bite up front the faster you go.', 'focus', 'Think'],
    tail: ['Spoiler on the tail: the faster you go, the harder it grips.', 'happy', 'Talk'],
    middle: ['It\'ll work there, but the air behind your legs is a mess. Try an end.', 'focus', 'Think'],
  },
  claw: {
    'under the nose': ['A claw under the nose. So, an anchor. On purpose?', 'whoa', 'Worry'],
    'under the tail': ['A claw under the tail is a decent brake.', 'neutral', 'Talk'],
    'right edge': ['Drop that claw and you\'ll whip round to the right.', 'happy', 'Point'],
    'left edge': ['Drop that claw and you\'ll whip round to the left.', 'happy', 'Point'],
  },
};
export const STACKED = ['Stacking them? The higher the weight, the easier you topple.', 'whoa', 'Think'];
export const PAIR = ['One on each side. Now it\'s balanced *and* it can\'t fall over.', 'joy', 'Cheer'];

export const BALANCE = {
  nose: [['See it dip? The nose is too heavy. Put something on the tail, or move that back.', 'grimace', 'Worry'], ['Still nose-heavy. It\'ll dig in on every landing.', 'focus', 'Point']],
  tail: [['It\'s sitting back on its tail. Good float, but the front won\'t want to grip.', 'focus', 'Point'], ['Tail-heavy. Fine for powder, slippery everywhere else.', 'neutral', 'Think']],
  side: [['It\'s leaning to one side. It\'ll drift that way the whole run unless you even it out.', 'grimace', 'Worry'], ['Still lopsided. What could go on the other edge?', 'focus', 'Point']],
  level: [['Look at that, dead level! That\'s a proper board.', 'joy', 'Cheer'], ['Balanced again. Nicely done.', 'happy', 'Talk']],
};

export const STRIPPED = ['Clean slate! That\'s my favourite part.', 'happy', 'Talk'];
export const MISSED = {
  top: ['That one bolts onto the top of the board.', 'neutral', 'Point'],
  side: ['That one clamps onto an edge. Look for the rings on the sides.', 'neutral', 'Point'],
  under: ['That one goes underneath. Drag up or down to tilt the board if you need to see.', 'neutral', 'Point'],
};
export const QUIET = [
  ['Drag the empty space to turn the board. Up and down tilts it.', 'neutral', 'Talk'],
  ['Weights can stack. So can bad ideas. Try it and see.', 'wink', 'Talk'],
  ['Heavy things at the ends make you slow to spin, and slow to stop spinning.', 'neutral', 'Think'],
  ['Every part\'s a trade. If it looks like it has no downside, you haven\'t crashed it yet.', 'wink', 'Talk'],
];
