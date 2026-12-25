import { BAR } from '../live/words.js';
import { MOVED } from '../build/plans.js';
import { MORE } from './chatter.js';

/**
 * What the people in the village say to Lily, and what she says back. Each talk is a list that takes turns, them first.
 * Hers are [words, face]. "piggy" and square brackets work as in core/naming.js. The keys are the ids in cast.js.
 */
const FIRST = {
  // --- the shops
  dealer: [['Fell off a lift. Don\'t ask who was on it.'], ['No refunds. No receipts. No witnesses.']],
  wool: [['All hand-knitted. Mostly by my husband. He\'s not allowed out.']],
  toymaker: [['Wind it gently. The last fellow lost a thumb. We never found it. Check your stocking.'], ['The yeti\'s my best seller. Doesn\'t steer, doesn\'t stop. Reminds me of my wife.']],
  ginger: [['She\'s still warm. Don\'t make it weird.'], ['People always bite the head first. You look like a feet man.']],
  patrol: [['Helmet? No? Of course not.', ['And hide this hair? Be serious.', 'smug']]],
  patrol2: [['Slow zone. That means you.', ['I am slow. This is me being slow.', 'eyeroll']]],
  instructor: [['Want a lesson? First one\'s free.', ['Want one from me? They\'re not free. They\'re worth it.', 'smug']]],
  liftie: [['Mind the chair. It doesn\'t mind you.', ['Story of my life.', 'eyeroll']]],
  baker: [['Fresh out of the oven! Don\'t touch. Hot. I said hot.', ['So am I, and people manage to keep their hands off.', 'smug']]],
  barista: [['The usual? Extra marshmallows, no small talk?', ['See, piggy? This is what good service looks like.', 'happy']]],
  porter: [['Welcome back, miss. Shall I take the board? No? As usual.', ['Nobody touches the board. But nice hat.', 'smug']]],
  tech: [['What did you do to that edge? I only fixed it Tuesday.', ['I used it. Radical, I know.', 'eyeroll'], 'You used it on a ROCK.', ['The rock started it.', 'smug']]],
  pink: [['I came for the skiing. I\'ve had four hot chocolates.', ['Finally, somebody with priorities.', 'happy']]],
  racer: [['Race you to the bottom. Not now. My legs are gone.', ['That\'s fine. I\'d only have waited for you down there.', 'smug']]],
  dad: [['We\'re here. No. We\'re... here.', ['It\'s upside down.', 'eyeroll'], '...That explains the lake.']],
  kid: [['I went down the WHOLE thing! Mostly on my face!', ['Mostly? Respect. Next time, all of it.', 'joy']]],
  violet: [['Is that board custom?', ['Everything about me is custom.', 'wink']]],
  orange: [['I can\'t see a thing in these goggles.', ['Then you\'re missing the best part of the village. Me.', 'smug']]],
  mint: [['My trousers are basically a duvet.', ['I hate that I\'m jealous.', 'eyeroll']]],
  grandpa: [['In my day we walked up. Both ways.', ['And you still got here before my piggy did.', 'smug']]],
  grandma: [['You\'re too thin, dear. Eat something.', ['...Do you have something?', 'happy'], 'I always have something.', ['I like her, piggy. She can stay.', 'joy']]],
  photographer: [['Could you step left? You\'re in my shot.', ['I AM your shot.', 'smug']]],
  post: [['No letters for you today.', ['My fans must be shy.', 'smug']]],
  woodsman: [['Cold enough for you?', ['It\'s snow. It\'s sort of the point.', 'eyeroll']]],
  teen: [['...what? Oh. Hey.', ['Wow. Don\'t strain yourself.', 'eyeroll']]],
  girl: [['Are you famous?', ['Obviously.', 'smug'], 'I KNEW it!', ['Good taste, that one.', 'joy']]],
  painter: [['Hold still. The light\'s perfect.', ['It\'s me. I\'m perfect.', 'smug']]],
  guard: [['I saw that. I see everything. Mostly I see you falling.']],
  watchman: [['All\'s well. Except your landing.']],
  chestnut: [['Hot nuts! ...I\'ve heard all the jokes.']],
  santa: [['You\'re on a list. Not the good one.']],
};

/** What each of them says, one after the other: these, then what stands in chatter.js. */
export const TALK = { ...Object.fromEntries([...new Set([...Object.keys(FIRST), ...Object.keys(MORE)])].map((id) => [id, [...(FIRST[id] ?? []), ...(MORE[id] ?? [])]])), ...MOVED };

/** Something is not right up there. Rare, and not at first. */
export const HINTS = {
  woodsman: ['Birds went quiet up top. Don\'t like it.', ['Maybe they\'re just rude.', 'eyeroll']],
  liftie: ['They\'ve shut the upper lift. Nobody\'s told me why.', ['Nobody tells you anything. It\'s the hat.', 'smug']],
  grandpa: ['That noise last night... wasn\'t thunder.', ['...Go and sit by the fire, old man.', 'grimace']],
  photographer: ['Something\'s in the back of this photo. Probably a smudge.', ['Then clean your lens. ...Clean it twice.', 'grimace']],
};

/** He has a board on his back and no idea. One try each time she lets him near, in this order; after the last he leaves her be. */
export const CHARMER = 'teal';
export const TRIES = [
  ['Hey. So, do you come here often?', ['Every day. I\'m starting to regret it.', 'eyeroll'], '...So that\'s a maybe?', ['Don\'t laugh, piggy.', 'eyeroll']],
  ['Is it hot out here, or is it just you?', ['It\'s minus ten. Zip your coat up.', 'smug'], 'Yes, ma\'am.'],
  ['If you were a slope, you\'d be a black run.', ['And you\'d be in a cast.', 'smug'], 'Worth it.'],
  ['I must be a snowflake, because I\'ve fallen for you.', ['Snowflakes are all different. That line isn\'t.', 'eyeroll'], 'I practised that one.', ['I\'m so sorry to hear it.', 'smug']],
  ['Can I buy you a hot chocolate?', ['Yes.', 'happy'], 'Wait, really?!', ['You buy it. I drink it. You stand over there.', 'wink']],
  ['Did you see that jump I did earlier?', ['I saw the landing. Everybody saw the landing.', 'smug'], '...My back still hurts.'],
  ['Okay. I\'m going to go and ask the snowman out.', ['Good luck. He\'s out of your league too.', 'smug'], 'He\'s made of SNOW!', ['And he still warmed up to you faster than I did.', 'wink']],
];
/** And if she starts it, after all that. */
export const GIVEN_UP = [['Just friends?', ['Just strangers.', 'smug'], 'I\'ll take it!'], ['The snowman said no.', ['Good for him.', 'joy']]];

export const REACT = {
  sprint: [['Slow down!'], ['Whoa!'], ['Slow down!', ['Speed up!', 'smug']]],
  bump: [['Oi!', ['You were in my way. ...Sorry.', 'eyeroll']], ['Oi!', ['Careful! You nearly touched the hair.', 'smug']], ['Hey!', ['I\'m walking here. Beautifully.', 'smug']], ['Oi!', ['Piggy, steer me better.', 'eyeroll']]],
  jump: [['Show-off.', ['Yes. And?', 'smug']], ['Show-off.']],
  leap: [['Okay, that was cool.', ['I know.', 'smug']], ['Okay, that was cool.']],
};

/** She broke something. What anybody grown-up says about it, by what it was (props.js), her answer after it if she has one. */
export const WRECKED = {
  sit: ['I was about to sit there!'],
  bench: ['That bench was older than you!', ['Then it was time.', 'smug']],
  table: ['My cocoa was on that!', ['Was.', 'smug']],
  sign: ['Now how will anyone find the lodge?', ['Follow the screaming.', 'smug']],
  slow: ['It said SLOW!', ['It\'s quieter now.', 'smug']],
  gifts: ['Those were PRESENTS!', ['Surprise.', 'joy']],
  rack: ['Those were all sorted by size!'],
  mess: ['Somebody has to clean that up!', ['Somebody will. Not me.', 'eyeroll']],
  gate: ['You go AROUND it!'],
};
const SEATS = ['chair', 'seat', 'stool', 'lounger'], WOOD = ['chair', 'stool', 'bench', 'sign', 'crate', 'barrel', 'rack'], FURNITURE = [...SEATS, 'bench', 'table', 'parasol'];
/** Which of those goes with which prop. */
export const ABOUT = { ...Object.fromEntries(SEATS.map((k) => [k, 'sit'])), bench: 'bench', table: 'table', sign: 'sign', slow: 'slow', gifts: 'gifts', rack: 'rack', barrel: 'mess', crate: 'mess', gate: 'gate', gateBlue: 'gate' };
/** What one person says about it, and about which things if not about all of them. `calm`: not angry at all. */
export const MINE = {
  kid: { of: ['snowman'], lines: ['You killed Gerald!', ['...He had a good life. We\'ll build you a better one.', 'grimace']] },
  girl: { of: ['snowman'], lines: ['He had a FAMILY!', ['Piggy. Apologise to the child.', 'grimace']] },
  patrol: { lines: ['That\'s coming out of your lift pass!', ['Send the bill to piggy.', 'smug']] },
  patrol2: { lines: ['That\'s coming out of your lift pass!', ['Send the bill to piggy.', 'smug']] },
  barista: { lines: ['No marshmallows for a week!', ['...Okay, that one hurt.', 'grimace']] },
  porter: { of: FURNITURE, lines: ['Miss. The furniture. Please.', ['It started it.', 'eyeroll']] },
  tech: { of: [...FURNITURE, 'rack', 'sign', 'slow'], lines: ['I JUST fixed that!', ['And you\'ll do it so well again.', 'wink']] },
  grandpa: { of: WOOD, lines: ['I built that with my own two hands!', ['...Sorry. It was a very nice one.', 'grimace']] },
  grandma: { lines: ['Are you hurt, dear? No? Then I\'m FURIOUS.', ['Yes, ma\'am.', 'grimace']] },
  woodsman: { of: WOOD, lines: ['That was good timber.', ['Now it\'s good firewood.', 'smug']] },
  teen: { calm: true, lines: ['...sick.', ['Finally, a fan.', 'joy']] },
  teal: { calm: true, lines: ['You can break my stuff anytime.', ['Tempting. Stand still.', 'smug']] },
};
export const CHILDREN = ['kid', 'girl', 'tot', 'pip', 'imp'];
/** When she does not stop: after this many, one straight after another. */
export const RAMPAGE = [
  [3, ['She\'s doing it on PURPOSE!', ['I\'m being steered, actually. Piggy?', 'smug']]],
  [6, ['Somebody take that board off her!', ['Somebody try.', 'smug']]],
  [10, ['HIDE THE CHAIRS!', ['Okay, piggy. That\'s enough. ...One more.', 'wink']]],
];

/** Grandma, when he has the print of a boot on his face. */
export const NICE_ONE = ['Oh, that\'s a nice one, dear. Size six?'];

/** What a seller says to him when he buys something: for `good.id`. */
export const SOLD_WITH = { party: 'Point it away from your face. Either end.', 'hat.pig': 'For the lady? Or for you, love?',
  'costume.felicia': 'I\'ve waited four winters for somebody to buy that.', 'costume.neon': 'My mum wore that. In that size. I\'ve seen the photos.', 'costume.rescue': 'If anybody asks you for help, just point uphill.', 'costume.ramona': 'Don\'t open the bag in here, okay?', 'hat.bunny': 'The left ear does that. It\'s not broken. It\'s shy.',
  'board.pizza': 'People will ask for a slice. Be strong.', 'board.sushi': 'Don\'t leave it in the sun.', 'board.circuit': 'I checked. It doesn\'t do anything. I checked twice.', 'board.shark': 'The kids in the ski school are going to scream.',
  'board.wave': 'That\'s the one I wanted for myself.', 'board.galaxy': 'It\'s darker than it looks. Like me.', 'wings.angel': 'I sewed every feather on. *Every* one. Please don\'t sit down in them.', 'wings.devil': 'Watch the door frame.', 'wings.cardboard': 'She made those herself and sold them to me. Now you\'re buying them back.', 'wings.fairy': 'They glow. I don\'t know why. I don\'t ask.', 'wings.butterfly': 'Oh, they\'re *so* you.',
  'board.tarot': 'It turned round on the wall by itself last night. Take it.' };
/** What the two behind the counters indoors say when Lily walks up. */
export const WELCOME = { bar: BAR.keep, sport: ['Try on anything you like. The mirror\'s honest, I\'m not.', 'Oh, you\'d look good in the neon. Trust me.', 'No rush. Well, I close in March.'], boards: ['They\'re all one of a kind. I only had the paint for one.', 'Scratches are part of the art. That\'s what I tell people.', 'Boards on the left. Regrets on the right.'] };
/** What Lily says about it. Him: `who` 'You'. */
export const BOUGHT = {
  ...Object.fromEntries(Object.entries(BAR.drinks).map(([k, l]) => [`bar.${k}`, l.length && Array.isArray(l[0][0]) ? l : [l]])),
  snack: [[['Half is mine. The other half is also mine, I\'m just being nice.', 'smug']], [['Open. Good piggy. That one fell on the floor.', 'wink']]],
  punch: [[['You warm the cup, I drink it. Teamwork!', 'joy']]],
  bags: [[['Carry them higher. They cost more than you.', 'smug']], [['Look at you, all loaded up. My little donkey piggy.', 'happy']], [['My arms have gone numb.', null, 'You'], ['Good. Then they don\'t hurt.', 'smug']]],
  won: [[['You beat three toys. I\'m almost aroused. Good job, piggy.', 'joy']]], // the toy race, first and last
  last: [[['You lost to a tin pig. It\'s not even the best pig I own.', 'smug']]],
  sledge: [[['I sit, it goes, I do nothing. Finally, something built like you.', 'smug']]],
  ate: [[['You started with the boots. Of course you did.', 'smug']]],
  print: [[['Hang it lower. You\'ll be on the floor anyway.', 'smug']], [['Can I keep one under my pillow?', null, 'You'], ['You already do. I counted. Wash it.', 'eyeroll']]],
  board: [[['New art on the board. Everybody behind me gets a treat. Everybody\'s behind me.', 'smug']], [['Okay, that\'s gorgeous. I\'d stare at my back too.', 'joy']]],
  'wings.angel': [[['An angel. On *me*. God\'s got a sense of humour.', 'smug']]], 'wings.devil': [[['Finally. Something that matches my personality.', 'wink']]], 'wings.cardboard': [[['My finest engineering. Mostly tape.', 'joy']]], 'wings.fairy': [[['Make a wish. ...No. Not that one. Not in *public*.', 'wink']]], 'wings.butterfly': [[['I used to be a caterpillar. I was a very hot caterpillar.', 'smug']]],
  'board.sushi': [[['Now I\'m hungry *and* fast.', 'joy']]], 'board.circuit': [[['A circuit board. On a board. I need a minute.', 'joy']]], 'board.shark': [[['Teeth first. That\'s how I say hello.', 'wink']]],
  'board.galaxy': [[['All of space, and it still ends at my feet.', 'smug']]], 'board.tarot': [[['The Moon means secrets and bad decisions. So, us.', 'wink']]],
  'hat.pig': [[['You bought me your own face to wear? ...I love it.', 'joy']]],
};
/** What she says about herself in gingerbread: from this many points out of ten on. */
export const COOKIE = [[9, ['She\'s gorgeous. Obviously. You may lick the spoon.', 'joy']], [5, ['Close. My chest is better. You\'d know, you never look anywhere else.', 'smug']], [0, ['Is that me or a crime scene? Eat it. On your knees. No hands.', 'grimace']]];
