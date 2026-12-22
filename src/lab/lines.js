/**
 * What Lily says. She is brilliant, knows it, and acts put-upon about having to teach: but she likes the player, smiles a
 * lot, and says so when they do well. The teasing is about herself or the board, hardly ever about them.
 * Every building line tells the player something true about the board.
 * The player is the latest in a run of assistants. Unfortunate things happened to the others; she'd rather keep this one.
 * The story so far: her snow machine blew up, its pieces are scattered over the mountain, and it left the snow strange.
 * She calls the player piggy, or by name: see core/naming.js, also for the [square brackets].
 * A line is [text, expression, body]. Lists of lines play in order; repeated ones take turns.
 */
export const HELLO = [
  ['Finally, my new assistant! [@, right? ]I\'m Lily. Yes, the genius. You can be impressed, I\'ll wait.', 'happy', 'Talk'],
  ['So. My snow machine blew up. The pieces are all over the mountain, and the snow\'s been strange ever since.', 'eyeroll', 'Talk'],
  ['My last assistant was standing next to it. We don\'t talk about the rug. You, I\'d like to keep.', 'smug', 'Think'],
  ['Let\'s build a board that can get my pieces back. Drag a part to a glowing ring. You\'ll be fine, you\'ve got me.', 'happy', 'Point'],
  ['If the stand tips, the weight\'s in the wrong place. Mine tipped too, once. Tell no one.', 'wink', 'Talk'],
];

export const FIRST_SNAP = [['Yes! Good job[, @]! See, I knew I picked a good one. Pull it off again if you change your mind.', 'joy', 'Flip']];

export const ON_SNAP = {
  weight: {
    nose: ['Weight on the nose. Holds a line beautifully, but it\'ll dive off jumps. Lean back for me, okay?', 'content', 'Think'],
    tail: ['Weight on the tail, so the nose floats in powder. Yes! That\'s exactly what I\'d do.', 'happy', 'Talk'],
    middle: ['In the middle, so it still spins quickly. Ooh, clever. Almost me-clever.', 'smug', 'Talk'],
  },
  tank: {
    nose: ['A full tank on the nose? It\'ll steer like a wheelbarrow. Brave, though. I like brave.', 'eyeroll', 'Worry'],
    tail: ['Tank on the tail. The slosh turns up late, after you\'ve turned. Get ready for it and you\'ll look amazing.', 'content', 'Think'],
    middle: ['Tank in the middle, good spot. Just remember: you\'ll stop, and the water won\'t.', 'happy', 'Talk'],
  },
  fin: {
    'under the nose': ['A fin at the front will fight you every turn. Ugh, I did the same thing once. Try the tail.', 'eyeroll', 'Point'],
    'under the tail': ['Fin under the tail! Straight as an arrow, and it hates skidding. Good job, really.', 'happy', 'Talk'],
  },
  outrigger: ['That side can\'t tip now. It can\'t lean as much either, but hey, you\'ll stay in one piece.', 'content', 'Talk'],
  spoiler: {
    nose: ['Spoiler on the nose. More bite up front once you\'re going fast. And you will be.', 'smug', 'Think'],
    tail: ['Spoiler on the tail! Grips harder the faster you go, and it looks fantastic. You\'ve got taste. Like me.', 'happy', 'Flip'],
    middle: ['Close! The air behind your legs is a mess, though. Try it on an end.', 'content', 'Point'],
  },
  claw: {
    'under the nose': ['A claw under the nose is... an anchor. Okay, that one made me laugh. Try the tail?', 'joy', 'Point'],
    'under the tail': ['Claw under the tail, so you\'ve got a brake. Thank you. I worry. Slightly. Don\'t make it a thing.', 'smug', 'Talk'],
    'right edge': ['Drop that claw and you whip round to the right. It looks so cool. You\'re welcome.', 'happy', 'Point'],
    'left edge': ['Drop that claw and you whip round to the left. It looks so cool. You\'re welcome.', 'happy', 'Point'],
  },
};
export const STACKED = ['Ooh, a tower. The higher the weight, the sooner you fall over, so be careful with it. And you.', 'smug', 'Think'];
export const PAIR = ['One on each side! Level, and it can\'t tip. Good job! I\'m a wonderful teacher.', 'joy', 'Flip'];

export const BALANCE = {
  nose: [['See it dip? The nose is too heavy. Pop something on the tail. Easy fix.', 'content', 'Point'], ['Still a bit nose-heavy, so it\'ll dig in when you land. You\'re close, keep going.', 'content', 'Think']],
  tail: [['It\'s sat back on its tail. Floats well, but it won\'t grip up front. Your call, boss. Kidding. I\'m the boss.', 'smug', 'Point'], ['Tail-heavy. Gorgeous in powder, slippery everywhere else. We all have our moods.', 'content', 'Think']],
  side: [['It\'s leaning, so it\'ll drift that way the whole run. Even it out? For me?', 'content', 'Point'], ['Still a little lopsided. Try the other edge. You\'ve nearly got it.', 'content', 'Point']],
  level: [['Yes! Dead level! Look at that! ...I mean. Yes. Good.', 'joy', 'Flip'], ['Balanced. Good job[, @]! Don\'t tell anyone I smiled.', 'happy', 'Flip'], ['Perfect again? Fine, I\'m impressed. Enjoy it, it\'s rare.', 'happy', 'Talk']],
};

export const STRIPPED = ['Fresh start! I do that too. Usually after an explosion.', 'happy', 'Talk'];
export const MISSED = {
  top: ['So close! That one bolts onto the top.', 'content', 'Point'],
  side: ['That clamps to an edge. Look for the rings on the sides. I made them glow for you.', 'content', 'Point'],
  under: ['That goes underneath. Drag up or down to tilt the board and have a look.', 'content', 'Point'],
};
/** A secret: when the player rests the pointer on her face. In order, the first two first. */
export const STARED = [
  ['I know I\'m pretty. You can stare more.', 'smug', 'Idle'],
  ['In a trance, piggy?', 'smug', 'Idle'],
  ['The board\'s over there. ...No, no, take your time.', 'smug', 'Point'],
  ['Yes, the goggles are always up there. Yes, they look amazing.', 'happy', 'Flip'],
  ['Genius *and* gorgeous. It\'s a lot, I know.', 'smug', 'Talk'],
  ['You\'re meant to be studying the board, piggy. Not me.', 'eyeroll', 'Talk'],
  ['Are you taking notes? Good. Write down "stunning".', 'wink', 'Think'],
  ['This stool has the best view in the lab. Well, you do. You\'re facing it.', 'smug', 'Idle'],
  ['If you put half this much focus into the fins, we\'d be done by now.', 'eyeroll', 'Worry'],
  ['Go on then, one more minute. For science.', 'happy', 'Idle'],
  ['You\'ve gone all quiet. I have that effect.', 'smug', 'Flip'],
  ['Okay, stop, you\'re making me smile. ...I didn\'t mean stop stop.', 'joy', 'Talk'],
];
export const LOOKED_AWAY = [
  ['Hey! I was being looked at.', 'eyeroll', 'Talk'],
  ['Back to work already? Good piggy.', 'happy', 'Talk'],
  ['Fine. The board can have a turn.', 'smug', 'Point'],
];

/** Clicked on. In order; left alone for a while, she starts again with the next one. */
export const POKED = [
  ['What? What do you want?', 'eyeroll', 'Talk'],
  ['Excuse me. Did you just poke me?', 'whoa', 'Talk'],
  ['Hands on the board, piggy. Not on me.', 'eyeroll', 'Point'],
  ['Yes? ...Nothing? You just felt like it?', 'bored', 'Think'],
  ['I\'m thinking. This is my thinking face. Shoo.', 'bored', 'Think'],
  ['This coat is clean. Was clean.', 'eyeroll', 'Worry'],
  ['If it\'s a question, use words, piggy.', 'smug', 'Talk'],
  ['I\'m not a button.', 'bored', 'Idle'],
  ['Ugh, what now? ...Go on, I\'m listening.', 'eyeroll', 'Talk'],
  ['Do I come over there and poke you? No. Because I\'m a professional.', 'smug', 'Flip'],
];
/** Clicked on again and again: it gets worse, and then she gives in. */
export const POKED_LOTS = [
  ['Okay. Stop that.', 'eyeroll', 'Talk'],
  ['Piggy. I am warning you.', 'angry', 'Point'],
  ['STOP. POKING. ME.', 'grimace', 'Worry'],
  ['I will put you on that stand and measure your swing weight.', 'focus', 'Point'],
  ['...You\'re not going to stop, are you?', 'bored', 'Worry'],
  ['Fine! Fine. You\'re funny. There, I said it. Now build my board.', 'joy', 'Flip'],
];

/** From the tenth poke on she counts. At the last number she gets up (Slap.js). */
export const ENOUGH = 40;
export const POKED_COUNT = {
  10: ['Ten. That\'s ten. I\'m counting now, piggy.', 'smug', 'Point'],
  15: ['Fifteen. Do you even know what happens at forty?', 'smug', 'Talk'],
  20: ['Twenty. You have no survival instinct at all.', 'eyeroll', 'Worry'],
  25: ['Twenty-five. My hand is getting itchy.', 'bored', 'Think'],
  30: ['Thirty. I\'m being so patient. Look how patient I am.', 'focus', 'Talk'],
  35: ['Thirty-five. Walk away, piggy.', 'angry', 'Point'],
  36: ['Four more. I dare you.', 'smug', 'Point'], 37: ['Three.', 'angry', 'Point'], 38: ['Two...', 'angry', 'Point'], 39: ['One. Last chance.', 'smug', 'Point'],
  40: ['FORTY. That is IT.', 'angry', 'Up'],
};
/** In between the numbers. */
export const POKED_SHORT = [['Stop.', 'eyeroll', 'Talk'], ['Piggy.', 'bored', 'Talk'], ['Quit it!', 'grimace', 'Worry'], ['No.', 'bored', 'Talk'], ['HEY.', 'angry', 'Point'], ['Hands. Off.', 'angry', 'Point']];
export const SLAPPED = [
  ['There. Now we\'re even.', 'smug', 'Flip'],
  ['Oh, stop it, that was a *gentle* one. Are you okay[, @]? ...Good.', 'happy', 'Talk'],
  ['The handprint suits you, piggy. Now build my board.', 'wink', 'Point'],
];

/** Poked on the title screen, out on the snow. In this order. */
export const POKED_TITLE = [
  ['What? What do you want?', 'eyeroll'],
  ['The button says Play, piggy. I am not the button.', 'smug'],
  ['Excuse me. Did you just poke me?', 'whoa'],
  ['Ugh, what now? ...Go on, I\'m listening.', 'eyeroll'],
  ['I was having a nice quiet moment with that mountain.', 'bored'],
  ['Okay. Stop that.', 'grimace'],
  ['Piggy. I am warning you.', 'angry'],
  ['Fine! Fine. You\'re funny. There, I said it. Now press Play.', 'joy'],
];

export const QUIET = [
  ['Drag the empty space to turn the board. Or keep looking at me. I get it.', 'wink', 'Flip'],
  ['Weights stack, by the way. Try it. I\'m curious what you\'ll do.', 'happy', 'Talk'],
  ['Heavy ends spin slowly, and stop slowly. My second assistant found that out. He\'s probably still spinning.', 'smug', 'Think'],
  ['You\'re already my favourite assistant[, @]. The bar was low, but still.', 'happy', 'Talk'],
  ['Every part gives you something and costs you something. Work out both and you\'re basically me.', 'smug', 'Talk'],
  ['I had one who licked the ice to test it. Sweet boy. We don\'t use that door now.', 'eyeroll', 'Think'],
  ['If it goes wrong out there, save yourself, not the board. I can build another board.', 'content', 'Talk'],
  ['Powder, ice, all of it: my machine did that. Even my accidents are impressive.', 'smug', 'Flip'],
  ['Someone went out for a piece and never came back. So wear a hat. And come back.', 'content', 'Worry'],
  ['Chop chop, piggy! That board won\'t build itself.', 'smug', 'Flip'],
  ['Take your time. I\'m not bored. This is just my face.', 'smug', 'Talk'],
];
