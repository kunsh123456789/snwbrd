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
  under: ['That goes underneath. Drag the board up or down to tilt it and have a look.', 'content', 'Point'],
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
  ['Drag the board to turn it. Or keep looking at me. I get it.', 'wink', 'Flip'],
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

/** The first time you go to look at another part of the lab. She stays on her stool and talks across the room. */
export const VISIT = {
  bath: ['The bathroom. You could have knocked. I\'d have said come in, but still.', 'wink', 'Talk'],
  closet: ['My closet. Hands where I can see them. ...No, lower. Kidding.', 'wink', 'Flip'],
  den: ['Straight to my bedroom? Buy me noodles first, piggy.', 'smug', 'Talk'],
  kitchen: ['Kitchen! Help yourself. Not to the blue jar.', 'happy', 'Talk'],
  study: ['Ooh, the clever end. Look at everything. Touch... some of it.', 'smug', 'Point'],
};
/** Things in the lab you can press. They take turns. */
export const THINGS = {
  // the bathroom
  duck: [['He\'s head of research. Salute.', 'smug', 'Talk'], ['Don\'t squeeze him like that. He\'ll get ideas.', 'wink', 'Talk'], ['He\'s watched every bath I\'ve ever had. Never said a word. A gentleman.', 'smug', 'Think']],
  tub: [['It fits two. I\'ve done the maths. Twice.', 'wink', 'Think'], ['Yes, I think best with nothing on. Science is about removing distractions.', 'smug', 'Talk'], ['You bring the towel, I\'ll bring the bubbles. ...To *you*. On a tray. What did you think?', 'wink', 'Flip']],
  ducks: [['Sorted by size. Size *isn\'t* everything, but it does look tidy.', 'smug', 'Point'], ['They float at different heights. That\'s density, piggy. See? Educational bath.', 'happy', 'Talk']],
  rules: [['Two people, maximum. The ducks voted.', 'smug', 'Talk'], ['Read it out loud. Slower.', 'wink', 'Flip']],
  steamy: [['I wrote that with my finger. You\'re welcome.', 'wink', 'Flip'], ['Things get steamy in here. It\'s the *ventilation*.', 'smug', 'Talk']],
  bottles: [['Seven bottles. This hair doesn\'t happen by accident.', 'smug', 'Flip'], ['One of those is glue. Smell first.', 'grimace', 'Worry']],
  loo: [['Up, down, up, down. Decide, piggy.', 'eyeroll', 'Talk'], ['Best reading room in the building.', 'content', 'Think']],
  towels: [['One towel. If there\'s two of us, somebody drips.', 'wink', 'Talk']],
  robe: [['Silk. Mostly. It falls open at the *worst* moments.', 'smug', 'Flip'], ['You keep looking at that hook like it owes you something.', 'smug', 'Point']],
  scales: [['Those are for board parts. Ask what I weigh and you go in the tub. Head first.', 'angry', 'Point']],
  candles: [['Mood lighting. The mood is usually physics.', 'wink', 'Think'], ['Blow it out gently. ...Look at you, you\'re a natural.', 'smug', 'Talk']],
  // the closet
  curtain: [['Dress me up, piggy. No pressure. ...Some pressure.', 'smug', 'Flip'], ['Close your eyes. Okay, open. Okay, *wider*.', 'wink', 'Flip'], ['You get to pick what goes on. I decide what comes off.', 'wink', 'Talk']],
  rail: [['Clean hands only. I mean it.', 'smug', 'Point'], ['Everything in here looks good. Because I do.', 'wink', 'Flip']],
  hats: [['One head, six hats. I know. I need more hats.', 'smug', 'Talk']],
  shoes: [['There were pairs once. We grew apart.', 'content', 'Think'], ['The boots stay on. Ask anyone.', 'wink', 'Flip']],
  boards: [['Old boards. I never forget a good ride.', 'wink', 'Think']],
  reject: [['Tried it on. Took it off. That was my whole Tuesday.', 'bored', 'Talk']],
  longmirror: [['Full length. For the full effect.', 'smug', 'Flip']],
  // what her friends left behind, all over the place
  notmine: [['My friends come to stay, and they leave with fewer clothes than they came with. I don\'t ask.', 'smug', 'Talk'], ['One glove. Who goes home with *one glove*?', 'eyeroll', 'Think'], ['The trousers are from card night. Somebody was very bad at cards.', 'wink', 'Flip']],
  thanks: [['I do NOT snore. I breathe with confidence.', 'angry', 'Talk']],
  brushes: [['Mine\'s the black one. The rest are friends. I\'m a popular place to wake up.', 'wink', 'Talk'], ['They keep leaving them. It\'s like being haunted by dentists.', 'eyeroll', 'Think']],
  trunks: [['Those aren\'t mine. They walked in on somebody, and they didn\'t walk out.', 'smug', 'Think'], ['We don\'t even *have* a pool.', 'eyeroll', 'Talk']],
  guitar: [['A friend\'s. Knows three chords and thinks it\'s four.', 'eyeroll', 'Talk'], ['It\'s missing a string. Good with their fingers, mind you.', 'wink', 'Flip']],
  cards: [['Don\'t touch that, I was winning. Everyone else was getting chilly.', 'wink', 'Talk'], ['House rules: lose a hand, lose a sock. I\'ve still got both socks.', 'smug', 'Flip']],
  photos: [['My idiots. Best people on any mountain. After me.', 'happy', 'Talk'], ['"Never again." We went again an hour later.', 'joy', 'Flip']],
  sleepingbag: [['Somebody\'s sleeping bag. It says one person on the label. It\'s an optimist\'s one person.', 'wink', 'Think']],
  cheek: [['Hilarious. Whoever wrote that is not getting cocoa.', 'eyeroll', 'Talk'], ['...I did check. After they left.', 'content', 'Think']],
  // her corner
  pig: [['Put him down. He\'s sleeping.', 'whoa', 'Point'], ['He was here before you. The name is a coincidence.', 'smug', 'Talk'], ['Did you just squeak him? ...Do it again.', 'happy', 'Talk'], ['He\'s seen things. He\'s very discreet.', 'wink', 'Talk']],
  bedlamp: [['I was using that. In a minute. When I went over there.', 'eyeroll', 'Talk'], ['On, off, on, off. Having fun, piggy?', 'bored', 'Think'], ['Lights off? Bold. I like to see what I\'m working with.', 'smug', 'Think']],
  clock: [['It\'s wrong. Probably. Don\'t look at me like that.', 'eyeroll', 'Talk'], ['Sleep is for people with fewer ideas.', 'smug', 'Flip'], ['Up all night again. Working. Mostly working.', 'wink', 'Talk']],
  bed: [['If I make it, I only have to unmake it later. That\'s efficiency.', 'smug', 'Talk'], ['No, you may not have a nap. ...I might, though.', 'wink', 'Think'], ['It creaks. That\'s all I\'m saying about it.', 'wink', 'Flip'], ['Room for two, if one of them behaves. So, no.', 'smug', 'Talk']],
  chair: [['Not dirty, not clean. They\'re in between. It\'s a system.', 'smug', 'Talk'], ['There\'s a chair under there. I\'m fairly sure.', 'content', 'Think'], ['Most of my clothes end up there. Usually in a hurry.', 'wink', 'Flip']],
  award: [['Very exclusive award. The judge is brilliant.', 'smug', 'Flip'], ['There was one nominee. She was thrilled.', 'joy', 'Flip']],
  mirror: [['It writes itself. No it doesn\'t. I wrote it.', 'wink', 'Flip'], ['Best view in the room, when I\'m in it.', 'smug', 'Talk'], ['I checked the back view too. Flawless. You\'d noticed.', 'smug', 'Flip']],
  socks: [['There\'s a matching one somewhere. I believe in it.', 'content', 'Talk'], ['Hands off the laundry, piggy.', 'eyeroll', 'Point'], ['Going through my laundry already? We\'ve only just met.', 'whoa', 'Talk'], ['The long ones stay on. House rule.', 'wink', 'Flip']],
  hooks: [['Black. Goes with everything. Mostly with me.', 'smug', 'Flip'], ['Wear a hat out there. I mean it.', 'content', 'Point'], ['You\'d like to see me take it off? The *jacket*, piggy.', 'smug', 'Point']],
  sketches: [['Ideas from bed. The good ones, I can even read.', 'happy', 'Talk'], ['That one\'s got nine fins. I was very tired.', 'eyeroll', 'Think']],
  novel: [['That\'s research. Chapter nine is *very* thorough research.', 'whoa', 'Talk'], ['It\'s about a ski instructor and a lot of wax. I read it for the wax.', 'wink', 'Think'], ['Don\'t lose my page. It\'s a good page.', 'smug', 'Point']],
  knock: [['You read it, and you came in anyway. Noted.', 'smug', 'Talk'], ['I also accept begging.', 'wink', 'Flip']],
  // the kitchen
  apron: [['It gets results. Mostly burnt ones.', 'wink', 'Flip'], ['Read it again, slowly. Now go and wash up.', 'smug', 'Point']],
  cocoa: [['Cocoa in a flask is still cocoa. I washed it. I think I washed it.', 'smug', 'Think'], ['Exactly eighty degrees. I\'m not an animal.', 'happy', 'Talk'], ['Hot, sweet, and a bit too much for you. The cocoa\'s nice as well.', 'smug', 'Flip']],
  kettle: [['Put some hot water in anything and it\'s dinner.', 'content', 'Talk'], ['Give her a minute. She likes to be warmed up first.', 'wink', 'Talk']],
  dishes: [['They\'re soaking. It\'s a long experiment.', 'smug', 'Think'], ['You wash, I\'ll supervise. I\'m a wonderful supervisor.', 'wink', 'Point'], ['Get those wet and soapy and I might just watch.', 'smug', 'Think']],
  noodles: [['Three flavours. That\'s a balanced diet. Balance, piggy. We\'ve covered this.', 'smug', 'Point']],
  mugs: [['Two are missing. Check every flat surface in the building.', 'eyeroll', 'Talk'], ['Yes, I have a favourite. No, you can\'t use it.', 'smug', 'Talk']],
  fridge: [['Top shelf, food. Bottom shelf, not food. Don\'t mix them up. I did.', 'grimace', 'Worry'], ['Look, I ticked off two whole things.', 'happy', 'Flip']],
  calendar: [['It says snow. It always says snow. I\'m very accurate.', 'smug', 'Talk']],
  yourchair: [['That one\'s yours. I made a sign and everything. Don\'t get emotional.', 'happy', 'Talk'], ['Go on, sit. I won\'t tell the board.', 'wink', 'Talk'], ['Or there\'s my lap. Kidding. ...You looked, though.', 'wink', 'Flip']],
  dinner: [['I\'m still eating that. ...Since when? Doesn\'t matter.', 'eyeroll', 'Talk']],
  sofa: [['I don\'t sleep there. I lie there and think, with my eyes shut.', 'smug', 'Think'], ['It pulls out. Which is more than I can say for my schedule.', 'wink', 'Talk']],
  // the snow study
  microscope: [['Have a look. Every flake\'s different. Lately some of them are *too* different.', 'content', 'Think'], ['Don\'t breathe on it. It melts. Ask me how I know.', 'eyeroll', 'Worry']],
  map: [['My machine is up there, in bits. Six good guesses. We\'ll find it, piggy.', 'content', 'Point'], ['The string helps me think. It also looks fantastic.', 'smug', 'Flip']],
  plan: [['Beautiful, isn\'t it? It worked perfectly, right up until it didn\'t.', 'smug', 'Think'], ['Version two. Less boom. That\'s the whole plan so far.', 'wink', 'Talk'], ['Forty-five metres. Yes, size matters. Ask any engineer.', 'smug', 'Point']],
  model: [['Isn\'t she lovely? That one has never exploded.', 'happy', 'Flip'], ['Make it spin again. ...I like it when it spins.', 'joy', 'Talk'], ['Everyone says the small one\'s cute. Nobody asks for the small one.', 'eyeroll', 'Think']],
  samples: [['Powder, ice, slush, crust. We don\'t open the yellow one.', 'eyeroll', 'Point'], ['The one at the top? No idea. I love having no idea.', 'joy', 'Talk']],
  crate: [['That\'s for my machine, once you bring me some. No pressure. Some pressure.', 'smug', 'Point']],
  paper: [['Bad ideas. I have them too. Rarely.', 'smug', 'Talk'], ['I was aiming for the bin. The bin moved.', 'eyeroll', 'Talk']],
  coat: [['My spare. For when the first one\'s had an accident.', 'content', 'Talk'], ['No, you don\'t get a coat yet. ...Yet, I said.', 'wink', 'Talk'], ['Yes, I\'ve worn it with nothing under it. Laundry day. Eyes on the board.', 'wink', 'Talk']],
  desk: [['I know where everything is. Don\'t move the third pile.', 'smug', 'Point'], ['There\'s a desk under it. And a mug. Four mugs.', 'eyeroll', 'Think'], ['I do my best work bent over that desk. *Reading*, piggy.', 'smug', 'Point']],
  // round the bench
  boiler: [['She rattles when it\'s cold. We understand each other.', 'happy', 'Talk'], ['Hot, loud, and needs a good bang now and then. The boiler, I mean.', 'wink', 'Talk']],
  window: [['Snowed in again. Good. Nobody can make me go to a meeting.', 'smug', 'Talk'], ['Say hello to the plant. It likes that.', 'happy', 'Talk']],
  board: [['Read it twice. It\'s everything I know. ...It\'s a tenth of everything I know.', 'smug', 'Point']],
};
