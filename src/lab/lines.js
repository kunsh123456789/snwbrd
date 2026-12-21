/**
 * What Lily says. She is brilliant, knows it, and is bored of explaining it: dry, short, never impressed for long,
 * but every line still tells the player something true about the board.
 * Building help only: the story lines come once the story is settled.
 * A line is [text, expression, body]. Lists of lines play in order; repeated ones take turns.
 */
export const HELLO = [
  ['Oh. You\'re here. I\'m Lily. You\'ve probably heard I\'m a genius.', 'smug', 'Talk'],
  ['Parts, bench. Drag one to a glowing ring. Even you can manage that.', 'bored', 'Point'],
  ['If the stand tips, your weight\'s in the wrong place. Mine never tips.', 'smug', 'Talk'],
];

export const FIRST_SNAP = [['It clicked. Congratulations, you\'ve matched a toddler. Pull it off if you change your mind.', 'smug', 'Flip']];

export const ON_SNAP = {
  weight: {
    nose: ['Weight on the nose. Holds a line, dives off every jump. Bold.', 'bored', 'Think'],
    tail: ['Weight on the tail. Nose stays up in powder. Fine. That\'s actually right.', 'smug', 'Talk'],
    middle: ['In the middle, so it still spins quickly. I\'d have done that. Obviously.', 'smug', 'Talk'],
  },
  tank: {
    nose: ['A full tank on the nose. It\'ll steer like a wheelbarrow. Lovely.', 'eyeroll', 'Worry'],
    tail: ['Tank on the tail. The slosh turns up late, after you\'ve turned. Like most people.', 'bored', 'Think'],
    middle: ['Tank in the middle. You\'ll stop. The water won\'t. Do keep up.', 'bored', 'Talk'],
  },
  fin: {
    'under the nose': ['A fin at the front. So it fights you every turn. Was that the plan?', 'eyeroll', 'Worry'],
    'under the tail': ['Fin under the tail. Straight as an arrow, hates skidding. Acceptable.', 'smug', 'Talk'],
  },
  outrigger: ['Training wheels. That side can\'t tip now. It can\'t lean much either.', 'smug', 'Talk'],
  spoiler: {
    nose: ['Spoiler on the nose. More bite up front, if you ever get up to speed.', 'smug', 'Think'],
    tail: ['Spoiler on the tail. Grips harder the faster you go. It also looks good. I have taste.', 'smug', 'Flip'],
    middle: ['The air behind your legs is a mess. Put it on an end. I\'ll wait.', 'bored', 'Point'],
  },
  claw: {
    'under the nose': ['A claw under the nose. That\'s an anchor. You\'ve built a boat.', 'eyeroll', 'Worry'],
    'under the tail': ['Claw under the tail. It\'s a brake. You\'ll need it.', 'smug', 'Talk'],
    'right edge': ['Drop that claw and you whip round to the right. Try to look like you meant it.', 'smug', 'Point'],
    'left edge': ['Drop that claw and you whip round to the left. Try to look like you meant it.', 'smug', 'Point'],
  },
};
export const STACKED = ['A tower. The higher the weight, the sooner you fall over. I\'ll be watching.', 'smug', 'Think'];
export const PAIR = ['One on each side. Level, and it can\'t tip. Huh. I must be a good teacher.', 'smug', 'Flip'];

export const BALANCE = {
  nose: [['See it dip? Nose is too heavy. Put something on the tail. I shouldn\'t have to say it.', 'eyeroll', 'Worry'], ['Still nose-heavy. It\'ll dig in every time you land. Riveting.', 'bored', 'Point']],
  tail: [['It\'s sat back on its tail. Floats well, won\'t grip up front. Pick one.', 'bored', 'Point'], ['Tail-heavy. Great in powder, useless everywhere else. We all have flaws. Well, you do.', 'smug', 'Think']],
  side: [['It\'s leaning. It\'ll drift that way the whole run. Even it out, please.', 'eyeroll', 'Worry'], ['Still lopsided. There is another edge. It\'s on the other side.', 'bored', 'Point']],
  level: [['Dead level. I was about to look away, too.', 'smug', 'Flip'], ['Balanced. Don\'t look at me for applause.', 'bored', 'Talk']],
};

export const STRIPPED = ['All gone. Honestly, an improvement.', 'smug', 'Talk'];
export const MISSED = {
  top: ['That bolts onto the top. Top. The bit facing up.', 'bored', 'Point'],
  side: ['That clamps to an edge. The rings on the sides. They glow. I made them glow for you.', 'eyeroll', 'Point'],
  under: ['That goes underneath. Drag up or down to tilt the board and look.', 'bored', 'Point'],
};
export const QUIET = [
  ['Drag the empty space to turn the board. Or keep staring at me. Most people do.', 'smug', 'Flip'],
  ['Weights stack. So do mistakes.', 'bored', 'Talk'],
  ['Heavy ends spin slowly, and stop slowly. I worked that out when I was six.', 'smug', 'Think'],
  ['Every part costs you something. If you can\'t see what, that\'s a you problem.', 'bored', 'Talk'],
  ['Take your time. I\'ve only got a brilliant mind going to waste.', 'eyeroll', 'Talk'],
];
