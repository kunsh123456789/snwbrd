/**
 * What Lily says. She is brilliant, knows it, and is bored of explaining it: dry, short, never impressed for long,
 * but every line still tells the player something true about the board.
 * She looks down on the player, who is the latest in a run of assistants. Terrible things happened to the others, and
 * she only minds the parts that inconvenienced her.
 * The story so far: her snow machine blew up, its pieces are scattered over the mountain, and it left the snow strange.
 * A line is [text, expression, body]. Lists of lines play in order; repeated ones take turns.
 */
export const HELLO = [
  ['Oh. The new assistant. I\'m Lily, the genius. You\'re the help.', 'smug', 'Talk'],
  ['My snow machine blew up. The pieces are all over the mountain, and the snow\'s been strange ever since.', 'bored', 'Talk'],
  ['The last assistant was standing next to it. Terrible. I had to replace the rug.', 'eyeroll', 'Think'],
  ['So you\'ll build a board that can get my pieces back. Drag a part to a glowing ring. Even you can manage that.', 'bored', 'Point'],
  ['If the stand tips, your weight\'s in the wrong place. Mine never tips.', 'smug', 'Talk'],
];

export const FIRST_SNAP = [['It clicked. Congratulations, you\'ve matched a toddler. Pull it off if you change your mind.', 'smug', 'Flip']];

export const ON_SNAP = {
  weight: {
    nose: ['Weight on the nose. Holds a line, dives off every jump. The last one dived too. Once.', 'bored', 'Think'],
    tail: ['Weight on the tail. Nose stays up in powder. Fine. That\'s actually right.', 'smug', 'Talk'],
    middle: ['In the middle, so it still spins quickly. I\'d have done that. Obviously.', 'smug', 'Talk'],
  },
  tank: {
    nose: ['A full tank on the nose. It\'ll steer like a wheelbarrow. Lovely.', 'eyeroll', 'Worry'],
    tail: ['Tank on the tail. The slosh turns up late, after you\'ve turned. Like most people.', 'bored', 'Think'],
    middle: ['Tank in the middle. You\'ll stop. The water won\'t. Do keep up.', 'bored', 'Talk'],
  },
  fin: {
    'under the nose': ['A fin at the front. So it fights you every turn. Did you think, or did your hands just do that?', 'eyeroll', 'Worry'],
    'under the tail': ['Fin under the tail. Straight as an arrow, hates skidding. Right. By accident, I assume.', 'smug', 'Talk'],
  },
  outrigger: ['Training wheels. That side can\'t tip now. It can\'t lean much either.', 'smug', 'Talk'],
  spoiler: {
    nose: ['Spoiler on the nose. More bite up front, if you ever get up to speed.', 'smug', 'Think'],
    tail: ['Spoiler on the tail. Grips harder the faster you go. It also looks good. I have taste.', 'smug', 'Flip'],
    middle: ['The air behind your legs is a mess. Put it on an end. I\'ll wait.', 'bored', 'Point'],
  },
  claw: {
    'under the nose': ['A claw under the nose. That\'s an anchor. You\'ve built a boat.', 'eyeroll', 'Worry'],
    'under the tail': ['Claw under the tail. It\'s a brake. An assistant of mine skipped the brake. Lovely funeral, I hear.', 'smug', 'Talk'],
    'right edge': ['Drop that claw and you whip round to the right. Try to look like you meant it.', 'smug', 'Point'],
    'left edge': ['Drop that claw and you whip round to the left. Try to look like you meant it.', 'smug', 'Point'],
  },
};
export const STACKED = ['A tower. The higher the weight, the sooner you fall over. Do it outside. I just mopped.', 'smug', 'Think'];
export const PAIR = ['One on each side. Level, and it can\'t tip. Huh. I must be a good teacher.', 'smug', 'Flip'];

export const BALANCE = {
  nose: [['See it dip? Nose is too heavy. Put something on the tail. I shouldn\'t have to say it.', 'eyeroll', 'Worry'], ['Still nose-heavy. It\'ll dig in when you land, and you won\'t stop when it does. Your problem.', 'bored', 'Point']],
  tail: [['It\'s sat back on its tail. Floats well, won\'t grip up front. Pick one.', 'bored', 'Point'], ['Tail-heavy. Great in powder, useless everywhere else. We all have flaws. Well, you do.', 'smug', 'Think']],
  side: [['It\'s leaning. It\'ll drift that way the whole run. Even it out, please.', 'eyeroll', 'Worry'], ['Still lopsided. There is another edge. It\'s on the other side.', 'bored', 'Point']],
  level: [['Dead level. I was about to look away, too.', 'smug', 'Flip'], ['Balanced. You might outlive the last one. Don\'t let it go to your head.', 'bored', 'Talk']],
};

export const STRIPPED = ['All gone. Honestly, an improvement.', 'smug', 'Talk'];
export const MISSED = {
  top: ['That bolts onto the top. Top. The bit facing up.', 'bored', 'Point'],
  side: ['That clamps to an edge. The rings on the sides. They glow. I made them glow for you.', 'eyeroll', 'Point'],
  under: ['That goes underneath. Drag up or down to tilt the board and look.', 'bored', 'Point'],
};
export const QUIET = [
  ['Drag the empty space to turn the board. Or keep staring at me. The last one did, right up until the cliff.', 'smug', 'Flip'],
  ['Weights stack. So do mistakes. So did my assistants, briefly.', 'bored', 'Talk'],
  ['Heavy ends spin slowly, and stop slowly. One assistant is technically still spinning.', 'smug', 'Think'],
  ['I had an assistant who tested the ice with his tongue. That was in March. We don\'t use that door now.', 'bored', 'Talk'],
  ['Every part costs you something. If you can\'t see what, that\'s a you problem.', 'bored', 'Talk'],
  ['Do I miss them? One of them made excellent coffee. So, a little.', 'smug', 'Think'],
  ['If something goes wrong out there, try to land the board softly. It\'s expensive. You\'re not.', 'bored', 'Point'],
  ['Powder, ice, all of it. My machine did that. Even my accidents are impressive.', 'smug', 'Flip'],
  ['One went out for a piece of the machine and never came back. Neither did my good gloves.', 'eyeroll', 'Worry'],
  ['Take your time. I\'ve only got a brilliant mind going to waste.', 'eyeroll', 'Talk'],
];
