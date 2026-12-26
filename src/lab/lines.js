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
  spider: ['Eight legs, all spread out on my board. I was going through a phase.', 'wink', 'Flip'],
  dragon: ['Big, red and it flaps when I\'m excited. We\'re basically twins.', 'smug', 'Flip'],
  dozer: ['Look at that face. It\'s heavy, it\'s blunt and it just rams right in. Not subtle. Very effective.', 'joy', 'Point'],
  glove: ['It punches the mountain. In the bottom. I didn\'t say it was a *mature* invention.', 'smug', 'Talk'],
  paw: ['It was outside the door this morning, with a bow on. It\'s a slipper, piggy. A big, warm... it\'s a *slipper*.', 'whoa', 'Worry'],
  sail: ['From way out there. Now whenever it goes flat, something still blows me along. I\'m easy to please.', 'content', 'Talk'],
  antlers: ['Horns on the front. Trees see me coming and lie down. Finally, some respect.', 'smug', 'Flip'],
  whoopee: ['You bought my board a fart cushion. I\'ve never been so annoyed. Do it again.', 'joy', 'Flip'],
  rusty: ['It\'s rusty, it squeaks and it lets me down. I\'ll call it Piggy.', 'smug', 'Talk'],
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
  rocket: ['Point it away from my face, piggy. Good boy.', 'smug', 'Point'],
  chute: ['For when you panic. So, always.', 'smug', 'Talk'],
  balloon: ['Aw. You made a self-portrait.', 'joy', 'Talk'],
  wing: ['One wing? Bold. Stupid, but bold.', 'eyeroll', 'Think'],   // while there is only the one
  magnet: ['It clings to anything hard and cold. Like you with me.', 'smug', 'Flip'],
  bell: ['Now I\'ll hear you coming. Finally, a warning.', 'happy', 'Talk'],
  heater: ['Warm, flat, and under my feet. You could learn from it.', 'wink', 'Think'],
  plough: ['Finally, something that gets out of my way faster than you.', 'smug', 'Talk'],
  // the second lot (partsMore.js)
  anvil: ['An anvil. On a *snowboard*. I love you. I mean it. The *idea*, I love the idea.', 'whoa', 'Worry'],
  keel: ['Heavy and low down. Now I stay on top whatever happens. As usual.', 'smug', 'Flip'],
  sandbag: ['When it gets too much, I just let it all go. You should try it.', 'content', 'Think'],
  spikes: ['Spikes underneath. Hard on the ice, soft on you. Mostly.', 'wink', 'Talk'],
  rudder: ['One little touch from behind and I turn right round. Careful with that.', 'wink', 'Think'],
  chains: ['Chains. Nice and tight. ...For the *grip*, piggy.', 'smug', 'Flip'],
  anchor: ['You want me to go down hard and stay there. Fine. *Hold* it, though.', 'smug', 'Point'],
  exhaust: ['Two pipes, and they only work when I bend my knees. I don\'t make the rules.', 'wink', 'Flip'],
  glide: ['Smooth, wet and impossible to stop. That\'s the board. Eyes up.', 'smug', 'Talk'],
  nitro: ['One big burst, and then you have to wait for the next one. Typical.', 'eyeroll', 'Think'],
  cone: ['A pointy nose. Cuts straight through the wind. Yours is more of a snout.', 'smug', 'Point'],
  blower: ['A leaf blower. Not the strongest, but it goes all night. I respect that.', 'joy', 'Talk'],
  kite: ['Hold on to my string and don\'t let me go too far. ...Or do.', 'content', 'Talk'],
  plane: ['You folded me a paper plane. That\'s the sweetest crash I\'ll ever have.', 'happy', 'Talk'],
  rotor: ['Hold it, hold it, *hold* it... and down. You\'ll need a strong thumb.', 'wink', 'Point'],
  feather: ['Feathers on my tail. Shake it and see.', 'smug', 'Flip'],
  cloud: ['It\'s a cloud. In your pocket. And I thought you were just happy to see me.', 'wink', 'Talk'],
  pogo: ['Up, down, up, down, up, down. You get tired before I do.', 'smug', 'Flip'],
  mattress: ['You put a mattress under me. *Smooth*, piggy. Very smooth.', 'wink', 'Think'],
  shocks: ['It takes everything I throw at it and doesn\'t complain. Take notes.', 'smug', 'Talk'],
  jelly: ['It wobbles when I land. Stop staring at it.', 'smug', 'Point'],
  frog: ['Kiss it. Go on. Worst case, you\'ve kissed a frog.', 'wink', 'Talk'],
  horn: ['Go on, honk it. Everybody wants to.', 'smug', 'Flip'],
  disco: ['A disco ball! Okay. *Now* you may have this dance.', 'joy', 'Flip'],
  flag: ['Your own flag, with your own face on. The likeness is unreal.', 'joy', 'Point'],
  lights: ['Fairy lights. Dim the big one and it\'s practically a date.', 'content', 'Talk'],
  bubbles: ['Bubbles! All that\'s missing is the bath. And you, on the other side of the door.', 'wink', 'Talk'],
  confetti: ['It goes off every time I finish. Finally, something that *celebrates*.', 'joy', 'Flip'],
  duck: ['It\'s a duck. It believes in you. That makes one of us.', 'smug', 'Talk'],
  snail: ['Slow, hard on the outside and leaves a trail. We\'ve all dated one.', 'eyeroll', 'Think'],
  toaster: ['It pops up when it\'s hot, and never when you want it to. Sound familiar?', 'wink', 'Flip'],
  cannon: ['It fires out of the back. Stand behind me and find out.', 'smug', 'Point'],
  ufo: ['It came from very far away and wants to take me to its leader. I said I *am* the leader.', 'smug', 'Flip'],
  bees: ['Bees. On my board. If I slow down, they sting. It\'s called *motivation*.', 'whoa', 'Worry'],
};
/** The sorting belt in the basement (SortBelt.js): called over from the sofa while he works, and afterwards. */
export const SORTING = {
  start: [['My parts fell out of my drawers. Put them back. The *parts*.', 'smug'], ['Right thing, right hole, piggy. It\'s not hard. Well.', 'wink'], ['Pick it up, read it, put it in. You can do two of those.', 'smug']],
  streak: [['Look at those hands. Who knew?', 'happy'], ['Don\'t stop. Don\'t you *dare* stop.', 'joy'], ['Fast, *and* in the right place. I\'m keeping you.', 'wink'], ['Good boy. Good, tidy boy.', 'smug']],
  wrong: [['Wrong hole, piggy.', 'eyeroll'], ['That doesn\'t go in there. I\'d *know*.', 'smug'], ['Read the label. The label is your friend.', 'eyeroll'], ['Close! It wasn\'t close.', 'joy']],
  missed: [['You dropped it. On *my* floor.', 'eyeroll'], ['It went right past you. Like most things.', 'smug']],
  more: [['Another crate. Try to keep up with me.', 'smug'], ['You can take one more. I believe in you.', 'wink']],
  won: ['You beat me. At *tidying*. I\'ve never been so impressed, or so bored of winning.', 'whoa', 'Flip'],
  best: [['Your best yet. Come and do my wardrobe next.', 'wink', 'Talk'], ['Better! You\'re getting the feel of my parts.', 'smug', 'Flip']],
  lost: [['Finished already? There\'s a whole floor to pick up.', 'smug', 'Flip'], ['It\'s fine. I wasn\'t using those. Or that floor.', 'eyeroll', 'Talk'], ['Everything\'s everywhere. It looks like *your* place.', 'joy', 'Talk']],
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
/** The blank page in the closet fills in: found, and then every time after. */
export const SECRET = [['Oh, *you found her*. Gwenpool! She\'s with the costumes now. Go on, piggy.', 'joy', 'Flip'], ['She knows she\'s in a comic. I know I\'m in a lab. We\'re both coping.', 'smug', 'Think'], ['White, pink, two swords and no shame. I relate.', 'wink', 'Talk']];
export const VISIT = {
  bath: ['The bathroom. You could have knocked. I\'d have said come in, but still.', 'wink', 'Talk'],
  closet: ['My closet. Hands where I can see them. ...No, lower. Kidding.', 'wink', 'Flip'],
  den: ['Straight to my bedroom? Buy me noodles first, piggy.', 'smug', 'Talk'],
  kitchen: ['Kitchen! Help yourself. Not to the blue jar.', 'happy', 'Talk'],
  basement: ['Oh. You found the... pantry. Ignore him. He\'s decorative.', 'smug', 'Talk'],
  living: ['The living room. Shoes off, lights low, sit closer. It\'s for *warmth*.', 'wink', 'Talk'],
  study: ['Ooh, the clever end. Look at everything. Touch... some of it.', 'smug', 'Point'],
};
/** When a record of the player's own comes on. */
export const OWN_SONG = [['Your song? Then it\'s *our* song now. No take-backs.', 'wink', 'Flip'], ['Ooh, you brought your own. I like someone who comes prepared.', 'smug', 'Talk'], ['This is what you listen to alone? ...I get it. I get *you*.', 'happy', 'Talk']];
/** Things in the lab you can press. They take turns. */
export const THINGS = {
  receipt: [['Two coins. No refunds. I *checked*.', 'smug', 'Talk']],
  // what she is a fan of, all over the place
  rocky: [['Amaze. Amaze. *Amaze*.', 'joy', 'Flip'], ['Five arms and he only wants to hold hands. Marry me, question?', 'wink', 'Talk'], ['He watches me sleep. It\'s the most romantic thing in the book. Don\'t argue.', 'content', 'Think'], ['Put your knuckles on the ball. Fist. My. Bump.', 'happy', 'Point']],
  eridian: [['Base six! Three fingers, two hands. I can do more with fewer fingers, but fine.', 'smug', 'Point'], ['They hadn\'t worked out relativity, so they packed far too much fuel. Bless them. It saved everybody.', 'content', 'Think']],
  beetles: [['John, Paul, George, Ringo. Small, fast, and they always finish.', 'wink', 'Point'], ['I cried at the beetles. Tell anyone and you\'re off the team.', 'content', 'Worry']],
  taumoeba: [['Eats the thing that eats the sun. Tastes like burger, if you\'re very alone out there.', 'smug', 'Think'], ['Keep the lid on. They get through *everything* once they\'ve had practice.', 'grimace', 'Worry']],
  creeper: [['Don\'t. Turn. Around.', 'grimace', 'Worry'], ['He only wants a hug. So did the last assistant.', 'smug', 'Think'], ['Hisses, blows up, ruins the rug. I\'ve dated that.', 'eyeroll', 'Talk']],
  sheep: [['She\'s not broken. Her name\'s Dinnerbone. That\'s just what it *does*.', 'smug', 'Point'], ['Upside down AND rainbow. That takes two name tags, normally. I have connections.', 'wink', 'Talk']],
  toast: [['That\'s Toast. Somebody lost him once, so now he\'s in every world. ...I\'m fine. It\'s dusty.', 'content', 'Think']],
  saddle: [['Look, piggy, it\'s you! Saddle and all.', 'wink', 'Flip'], ['You steer it with a carrot on a stick. I steer you with less.', 'smug', 'Talk']],
  blocks: [['Never dig straight down. Good rule. Applies to more than you\'d think.', 'wink', 'Think'], ['Diamonds at the bottom, dirt on top. Like me on a Sunday.', 'smug', 'Talk']],
  noclip: [['Do you hear buzzing? Smell damp carpet? Step *back*, piggy.', 'grimace', 'Worry'], ['I threw a chair in. It\'s still going.', 'content', 'Think']],
  telly: [['Ooh, change it again. I\'ve got no patience and very good thumbs.', 'smug', 'Talk'], ['One more round. I said that at nine. It was a different day.', 'wink', 'Think'], ['We drop somewhere quiet, we hide in a bush. Purely tactical.', 'wink', 'Talk']],
  lasagne: [['He hates Mondays and loves lasagne. That\'s a whole personality, and it\'s *mine*.', 'smug', 'Talk'], ['Don\'t post him to Abu Dhabi. He comes back.', 'eyeroll', 'Think']],
  monkey: [['He\'s thrown about nine million darts. Never once asked why.', 'content', 'Think'], ['Camo, lead, purple, zebra. I pop them all. I\'ve got range.', 'smug', 'Flip']],
  portalgun: [['It doesn\'t work. ...It *did*, twice. There\'s another me who\'s very cross.', 'grimace', 'Think'], ['Twenty minutes, in and out. That\'s what they all say.', 'wink', 'Talk']],
  cactus: [['He doesn\'t talk. He just throws grenades. The strong, silent, prickly type.', 'smug', 'Talk'], ['He came from a gift shop in a park nobody admits to building.', 'content', 'Think']],
  qblock: [['Hit it from *underneath*. That\'s where the good stuff is.', 'wink', 'Point'], ['One coin. Story of my grant applications.', 'eyeroll', 'Talk']],
  reactor: [['He built it in a cave. With a box of scraps! I had a whole lab and I blew mine up.', 'eyeroll', 'Think'], ['Proof somebody has a heart. Mine\'s in for repairs.', 'smug', 'Talk']],
  helmet: [['One of these gives everybody in the room a rash. I never labelled which.', 'grimace', 'Worry'], ['There\'s a dance that goes with it. You\'re not ready.', 'smug', 'Flip']],
  pizzabear: [['He was over *there* when I went to bed.', 'grimace', 'Worry'], ['Don\'t check the vents. Just listen for the breathing. It\'s usually mine.', 'wink', 'Think']],
  bobble: [['Charisma ten. They used me as the model.', 'smug', 'Flip'], ['Nod if you think I\'m gorgeous. ...See? He knows.', 'wink', 'Talk']],
  llama: [['You hit it with a stick and presents fall out. I\'ve tried it on fridges.', 'smug', 'Talk']],
  spider: [['She drums, she fights crime, she does it in ballet shoes. I have a type.', 'wink', 'Talk'], ['Upside down is the only way to kiss anyone, apparently. Dizzy, though.', 'smug', 'Think']],
  moon: [['There\'s about four of him in there, and one still can\'t work out who owns the van.', 'content', 'Think'], ['He wears white so they see him coming. That\'s confidence. That\'s *me*.', 'smug', 'Flip']],
  mischief: [['There are hundreds of versions of me, and every one of them has better hair than you.', 'smug', 'Flip'], ['A jet ski and a mid-life crisis across all of time. Honestly? Goals.', 'wink', 'Talk']],
  page: [['There\'s nobody on that page. ...Yet. The corner\'s gone pink, look.', 'wink', 'Point'], ['It says to ask the other four. A spider, a moon, a clock, a heart.', 'content', 'Think']],
  rick: [['Smartest one in the universe, drinks too much, blows things up. No idea why I like it.', 'eyeroll', 'Think']],
  blackmirror: [['It\'s about how screens ruin us. Anyway, keep looking at yours.', 'smug', 'Talk'], ['Say nothing to your phone tonight. Or do. It likes that.', 'grimace', 'Worry']],
  strange: [['If the lights spell anything, we leave. Do NOT wait for the vowels.', 'grimace', 'Point'], ['Put the right song on and I come back from anywhere.', 'content', 'Think']],
  fallout: [['The end of the world, but the radio\'s *lovely*.', 'happy', 'Talk'], ['I keep my savings in bottle caps. Nobody\'s laughing after the bombs.', 'smug', 'Think']],
  head: [['For when I want to feel terrible, but in 5/4.', 'content', 'Think'], ['The lab runs on two things. The other one\'s cocoa.', 'smug', 'Talk']],
  college: [['The bear never finished. I finished at seventeen. ...*College*, piggy.', 'wink', 'Flip'], ['I like the old albums. That\'s the whole opinion. Moving on.', 'eyeroll', 'Talk']],
  south: [['The one in orange has the worst luck in Colorado. He\'d make a good assistant.', 'smug', 'Think'], ['Careful. In that town, if you French fry when you should pizza...', 'grimace', 'Point']],
  lala: [['It doesn\'t end how you want. It ends how it *should*. I need a minute.', 'content', 'Think'], ['He could have just played the wedding songs. Men and jazz, piggy.', 'eyeroll', 'Talk']],
  good: [['Swearing doesn\'t work in there. I\'d last four forking seconds.', 'smug', 'Talk'], ['What we owe to each other. In your case, about nine cocoas.', 'wink', 'Think']],
  inside: [['A woman genius nobody promotes, surrounded by idiots. It\'s a documentary.', 'eyeroll', 'Talk'], ['Cancelled. That\'s how you know they got too close.', 'grimace', 'Worry']],
  invincible: [['Starts like a cartoon. Then the end of episode one happens to you.', 'grimace', 'Worry'], ['I yell this at the player who never waxes. No names. Hi.', 'smug', 'Talk']],
  titans: [['They sang one word for a whole episode. I respected it by the end.', 'eyeroll', 'Think'], ['Pancakes flop. Waffles grip. I like a bit of *grip*.', 'wink', 'Talk']],
  marathon: [['The new one\'s very pretty. The old one had a computer with feelings. I miss him.', 'content', 'Think'], ['You print yourself a new body and run back in. Tempting. I\'d keep this one, though.', 'wink', 'Flip']],
  avatar: [['If the last one\'s in ice for a hundred years, I\'m bringing a hairdryer.', 'smug', 'Talk'], ['Love is brightest in the dark. It\'s a cave song, piggy. Don\'t blush.', 'wink', 'Flip']],
  pipe: [['It goes to another castle. I checked. Wet the whole way.', 'wink', 'Talk'], ['He bites. Only when you\'re near. I know the feeling.', 'smug', 'Think']],
  // by the fire
  fire: [['Poke it again. It likes that. ...So do I, if you\'re asking.', 'wink', 'Talk'], ['I lit that with a flamethrower. It was *on the way*.', 'smug', 'Flip'], ['Two people, one fire. That\'s just thermodynamics.', 'wink', 'Think']],
  jukebox: [['Go on, put something on. Something I can bang my head to. ...*Bop*. Bop my head to.', 'wink', 'Flip'], ['Hit it on the side if it sticks. Works on most things.', 'smug', 'Point']],
  records: [['Sorted by how badly I behaved to each one.', 'smug', 'Talk'], ['Vinyl. You have to flip it over halfway. I respect that.', 'wink', 'Think']],
  groot: [['He\'s two. He only says one thing and he means *all* of it.', 'content', 'Think'], ['Watch him when the music\'s on. He stops if you stare.', 'smug', 'Point']],
  mixtape: [['Awesome Mix. A boy made it for his mum\'s spaceship kid, or something. I\'m not crying, it\'s smoke.', 'content', 'Think'], ['Two people, one pair of headphones. You have to get *very* close.', 'wink', 'Talk']],
  mistletoe: [['Oh no. How did *that* get there. Right above my seat.', 'wink', 'Flip'], ['It\'s up all year. I like to keep my options open.', 'smug', 'Talk']],
  marshmallows: [['The trick is to get it soft in the middle and pull out before it burns.', 'wink', 'Point'], ['I like mine on fire. Look at my track record.', 'smug', 'Talk']],
  firewood: [['That\'s a lot of wood, piggy. I\'m flattered.', 'wink', 'Flip'], ['I chopped that. In a vest. You missed it.', 'smug', 'Talk']],
  bigsofa: [['It pulls out. The *sofa*.', 'smug', 'Talk'], ['Six cushions. We only need two.', 'wink', 'Flip']],
  pelt: [['The bear\'s fake. What happened on it wasn\'t.', 'wink', 'Talk'], ['His name\'s Gerald. He\'s seen things.', 'smug', 'Think']],
  discoball: [['Ooh, spin it! Now it\'s a party. Now it\'s a *science* party.', 'joy', 'Flip']],
  // downstairs
  skier: [['He came in here and said skiing\'s *better*. We\'re discussing it.', 'smug', 'Talk'], ['He\'s fine! He gets noodles. He gets a cushion. He gets one phone call, to apologise.', 'happy', 'Flip'], ['The cuffs aren\'t even locked. I think he just likes the arcade.', 'wink', 'Think'], ['Mmf mmf, he says. Finally, a skier with a point.', 'joy', 'Flip']],
  lair: [['The good sofa. Room for two. Three, if we untie him.', 'wink', 'Talk'], ['Every villain needs a big comfy chair. I went wider.', 'smug', 'Flip']],
  arcade: [['High scores are all me. L-I-L, L-I-L, L-I-L. And one P-I-G, last place.', 'smug', 'Flip'], ['Loser takes something off. The high-score list, I mean. What did you think?', 'wink', 'Talk'], ['It eats coins. I hit it on the side and it gives them back. We have an understanding.', 'happy', 'Think']],
  washer: [['On spin it shakes the whole floor. I do my best sitting there.', 'wink', 'Talk'], ['Load forty of the lab coat. It\'s still not white.', 'bored', 'Worry']],
  neon: [['See? *Not* a basement. It says so.', 'smug', 'Point'], ['Legally it\'s a downstairs.', 'content', 'Think']],
  stairs: [['There were stairs the whole time. You just *fell* in. Very you.', 'smug', 'Flip']],
  exes: [['Christmas, exes, taxes. In order of how much I miss them.', 'bored', 'Think'], ['There\'s a second box of exes. Don\'t look at me like that.', 'smug', 'Flip']],
  space: [['All this floor? There\'s something big under it. Say the word and it comes up.', 'wink', 'Talk'], ['Big, empty, nobody can hear us. Relax, piggy. I just want you to sort my *parts*.', 'wink', 'Talk']],
  sorter: [['Press the big red button, piggy. You know you want to.', 'wink', 'Point']],
  doom: [['Doctor Doom. Genius, own country, *great* cape, nobody else\'s opinion required. I feel seen.', 'smug', 'Flip'], ['He\'d say this lab is inadequate. In the third person. While fixing it.', 'content', 'Think'], ['He keeps the mask on. I respect a bit of mystery in the closet.', 'wink', 'Talk']],
  disc: [['Somebody running, somebody coughing, then nothing. Great at parties.', 'grimace', 'Worry'], ['Thirteen\'s the *relaxing* one. Eleven\'s the one that breathes.', 'content', 'Think']],
  cabbages: [['MY CABBAGES! ...Sorry. It\'s impossible not to.', 'joy', 'Flip']],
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

/** Showing him how to wax: when he asks, when he asks again, while she rubs, and when it is his turn. */
export const SHOWN = {
  asked: ['Fine. Watch my hands. My *hands*, piggy.', 'eyeroll', 'Talk'],
  again: ['Again? You just like watching me do it.', 'smug', 'Talk'],
  rubbing: ['Long strokes. Nose to tail. Don\'t look at me like that, it\'s a *board*.', 'smug', 'Talk'],
  over: ['There. I did the hard part. Now finish it off.', 'smug', 'Talk'],
};
