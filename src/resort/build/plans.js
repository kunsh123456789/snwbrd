import { GOODS } from '../../shop/goods.js';

/**
 * What the village can be given: Lily calls herself the mayor, and he pays. Each is ordered at the board in the square, takes one run to build,
 * and is opened by cutting a ribbon (Town.js). `at`: where it stands; `size`: how much scaffolding it needs, across, deep and high,
 * and `rot`: which way its front looks. The ribbon hangs before that. All in the village's axes. Lines are [words, face].
 */
export const PLANS = [
  { id: 'lights', name: 'More lights', price: 5000, about: 'Lanterns over every street. Best at night.', at: [9, 100], size: [1.6, 1.6, 4.6], rot: -Math.PI / 2,
    bought: [['More lights! Finally. People were starting to look at *each other*.', 'smug']], open: [['Look at it, piggy. It\'s like the whole street wants to be photographed with me.', 'joy']] },
  { id: 'rails', name: 'Street rails', price: 12000, about: 'Rails and ramps, from the square right down the street.', at: [6, 73], size: [12, 2.2, 2.4], rot: -Math.PI / 2,
    bought: [['Metal, down the middle of a shopping street. No permits. I *am* the permit.', 'smug']], open: [['One line, top to bottom. Don\'t touch the snow, and don\'t touch the grandmothers.', 'joy']] },
  { id: 'kennel', name: 'Dog kennel', price: 15000, about: 'Three huskies to pet. One goes wherever Lily goes.', at: [19.5, 0.5], size: [7, 6, 3.4], rot: -Math.PI / 2,
    bought: [['I\'m getting *dogs*. Plural. Best mayor this village has ever had.', 'joy']], open: [['The grey one\'s called Pavlov. When I ring a bell, *I* get hungry. We\'re still working on it.', 'joy']] },
  { id: 'market', name: 'Bigger market', price: 20000, about: 'New stalls, and a different special offer every day.', at: [10.9, 105.5], size: [4, 3.4, 3.2], rot: -Math.PI / 2,
    bought: [['More shops. This is purely for the economy. I will *personally* rescue the economy.', 'smug']], open: [['Something cheap every day! Not you, piggy. You\'re free.', 'joy']] },
  { id: 'stage', name: 'Stage', price: 22000, about: 'A band that plays your jukebox songs. People dance.', at: [-24, 5], size: [9.6, 5.6, 5], rot: 1,
    bought: [['A stage. For the *arts*. And for me, standing on it.', 'smug']], open: [['The band are snowmen. They were cheap, they never argue, and in spring the problem solves itself.', 'joy']] },
  { id: 'spring', name: 'Hot spring', price: 25000, about: 'A steaming pool under the stars. Grown-ups only.', at: [-94, 190], size: [9, 9, 2.6], rot: Math.PI / 2,
    bought: [['Hot water, cold snow, nobody under eighteen. I\'ve been planning this one in the bath.', 'wink']], open: [['There\'s a sign saying "quiet, please". You\'ll have to bite something.', 'wink']] },
  { id: 'slide', name: 'Ice slide', price: 30000, about: 'A twisting run of ice between the houses. Against the clock.', at: [-23.5, 141], size: [7, 7, 5], rot: Math.PI,
    bought: [['Solid ice, between people\'s *bedrooms*. What could possibly go wrong. Ten things. I made a list.', 'smug']], open: [['Head down, bottom tucked in, and whatever you do, wave at the hotel.', 'joy']] },
  { id: 'tower', name: 'Clock tower', price: 40000, about: 'Rings the hour. Climb it, then jump off onto your board.', at: [-28, 104], size: [6, 6, 14], rot: Math.PI / 2,
    bought: [['Something tall with a big round head. The *clock*, piggy. The clock.', 'wink']], open: [['The sensible way down is the stairs. I had them made one-way.', 'smug']] },
  { id: 'train', name: 'Little train', price: 45000, about: 'Goes right round the village. Hop on, or grind its roof.', at: [-14.5, 89.2], size: [6, 2.6, 3.2], rot: Math.PI,
    bought: [['A train! For *public transport*. And because I want to pull the whistle.', 'joy']], open: [['All aboard! Hands inside the train. Yours can go where they like, piggy. ...No. Inside.', 'wink']] },
  { id: 'cannon', name: 'Giant snowball cannon', price: 50000, about: 'Fires Lily right across the village. For science.', at: [5, -20], size: [4, 5, 3.4], rot: 0,
    bought: [['For *science*.', 'smug']], open: [['It\'s a snowball cannon. I\'m the snowball. Don\'t look so worried, I did the maths. Some of it.', 'joy']] },
  { id: 'statue', name: 'Statue of Lily', price: 60000, about: 'Bronze, and bigger than life. You choose the pose.', at: [12, 69.5], size: [3.6, 6, 6], rot: Math.PI,
    bought: [['At last, some *culture*. Tell them to be generous with the chest and honest with the bill.', 'smug']], open: [['...Who did the nose? No, *look* at it. That is not my nose. That\'s somebody\'s uncle.', 'grimace']] },
  { id: 'palace', name: 'Ice palace', price: 100000, about: 'The last one. It glows, and it has a throne.', last: true, at: [-78, -46], size: [16, 14, 9], rot: Math.PI / 2,
    bought: [['A palace. A mayor doesn\'t *need* a palace. A mayor *deserves* a palace.', 'joy']], open: [['It\'s cold, it\'s sparkly, it cost a fortune and everybody\'s staring. I finally have a house that looks like me.', 'joy']] },
];
/** Where she cuts it. */
export const ribbonAt = ({ at, rot, size }) => [at[0] + Math.sin(rot) * (size[1] / 2 + 1.5), at[1] + Math.cos(rot) * (size[1] / 2 + 1.5)];
export const plan = (id) => PLANS.find((p) => p.id === id);

/** What the place is called by then: how many have to stand, the name, what the sign over the entrance says, and what she says when it happens. */
export const STEPS = [
  { need: 0, name: 'Hamlet', sign: 'MOUNTAIN RESORT' },
  { need: 3, name: 'Village', sign: 'MOUNTAIN VILLAGE', says: ['They\'ve changed the sign, piggy. We\'re a proper *village* now. New people are moving in and everything.', 'joy'] },
  { need: 7, name: 'Town', sign: 'MOUNTAIN TOWN', says: ['We\'re a *town*. I run a town. I couldn\'t run a bath two years ago.', 'smug'] },
  { need: 12, name: 'Lilyville', sign: 'LILYVILLE', says: ['Read the sign over the entrance. Go on. Read it out loud. ...*Lilyville.* Slower.', 'joy'] },
];
export const stepOf = (n) => STEPS.findLastIndex((s) => n >= s.need);

/** What she says at the board: the first time, and afterwards. */
export const MAYOR = {
  first: [['This village needs a mayor. I had a vote. I won, one to nothing.', 'smug'], ['You pay, I point, somebody builds it while we\'re out riding. That\'s how towns work.', 'joy']],
  again: [['Mayor Lily is in. Wipe your feet.', 'smug'], ['What are we building, piggy? Say "anything you like, Madam Mayor".', 'wink'], ['The people need things. I know, because I decide what they need.', 'smug'], ['A good mayor listens. I\'ve heard that somewhere.', 'content']],
  short: ['You\'re short, piggy. Go and land something.', 'eyeroll'],
  busy: ['One hole in the ground at a time.', 'smug'],
  ready: ['It\'s finished! Bring me to the ribbon. I\'ve got the *big* scissors.', 'joy'],
  work: ['They\'re hammering already. One run, and it\'s done.', 'happy'],
};

/** What people have to say about a thing that stands: [who, her]; anybody may say those. Children only ever say CHILD's. */
export const NEWS = {
  lights: [['I can find my own front door again.', ['You\'re welcome. Vote for me.', 'smug']], ['It\'s like walking home under stars.', ['Closer than stars. And I paid. He paid.', 'joy']]],
  rails: [['Somebody\'s put a railing in the road.', ['It\'s not a railing. It\'s a *lifestyle*.', 'smug']], ['Three people jumped over my shopping today.', ['Were any of them me?', 'wink'], 'Two.']],
  kennel: [['Those dogs pulled me all the way to the bakery.', ['Good dogs. Good bakery.', 'joy']], ['One of your huskies ate my glove.', ['She said it was a gift.', 'smug']]],
  market: [['I went out for bread. I\'ve come back with a lamp.', ['That\'s the economy. I did that.', 'smug']], ['Different bargain every day! My wife\'s hidden my wallet.', ['Clever woman.', 'happy']]],
  stage: [['I danced last night. In public. At my age.', ['And did anybody die?', 'smug'], 'Only of envy.'], ['The drummer\'s got a carrot for a nose.', ['And he\'s still the best-looking one in the band.', 'joy']]],
  spring: [['I went in for five minutes. That was Tuesday.', ['Your fingers look like raisins.', 'joy'], 'Everything looks like raisins.'], ['It\'s very quiet up at the spring.', ['Not when I\'m in it.', 'wink']]],
  slide: [['Somebody went past my window at breakfast. Sideways.', ['Did they wave?', 'smug'], 'They screamed.'], ['I tried that slide. I\'m two centimetres shorter.', ['It suits you.', 'joy']]],
  tower: [['The clock\'s two minutes fast.', ['No. The rest of you are slow.', 'smug']], ['A woman jumped off the tower this morning!', ['Was she gorgeous?', 'wink'], 'She was *fast*.']],
  train: [['It goes in a circle. It doesn\'t get anywhere.', ['Neither do you, and you haven\'t got a whistle.', 'smug']], ['I fell asleep and went round four times.', ['Best sleep in town. Two points a night.', 'joy']]],
  cannon: [['Was that you, over my roof?', ['It\'s for science.', 'smug'], 'My chimney isn\'t.'], ['Every time it goes off I drop my coffee.', ['Buy a cup with a lid. That\'s science too.', 'smug']]],
  statue: [['Lovely statue. Something about the nose, though.', ['DON\'T.', 'grimace']], ['The pigeons like it very much.', ['They\'d better be *aiming around* me.', 'eyeroll']]],
  palace: [['Do we have to call you Your Majesty now?', ['Have to? No. But I\'d notice.', 'smug']], ['It must be freezing in there.', ['I run hot.', 'wink']]],
};
export const CHILD = {
  lights: ['It\'s like Christmas, but for ever!'], rails: ['I want to go on the rail! ...When I\'m seven.'], kennel: ['Can I say hello to the dogs? Can I say hello to ALL the dogs?'], market: ['There\'s a stall with nothing but buttons!'], stage: ['The snowmen are in a BAND!'], slide: ['Again! Again! Again!'], tower: ['It goes BONG. I counted.'], train: ['CHOO CHOO!'], cannon: ['Miss, can you shoot my homework into space?'], statue: ['She\'s so BIG!'], palace: ['Does a real queen live there?'],
};
/** Whoever has been waiting for just that one: what they say once it stands, with something small for him. */
export const GIFT = 1500;
export const WISHES = {
  photographer: ['lights', 'I\'ve sold eleven pictures of those lights. Here, that\'s your share.'], teal: ['rails', 'Okay, the rail down the street? Respect. This is yours.'], dogwalker: ['kennel', 'More dogs! I\'ve waited years. Take this, please, I\'m going to cry.'],
  grandma: ['market', 'At last, somewhere to buy decent wool. Here, dear. Get yourself something warm.'], teen: ['stage', 'The band\'s actually good. Don\'t tell anyone I said that. Here.'], mint: ['spring', 'That spring has fixed my back, my knee and my marriage. Take this.'],
  kid: ['slide', 'I went down it THIRTY TIMES! You can have my pocket money!'], porter: ['tower', 'Now I can tell our guests the time without looking at my wrist. With the hotel\'s thanks.'], post: ['train', 'My whole round, sitting down. I did the sums, and I owe you this.'],
  painter: ['statue', 'I hate how much I love it. For the artist. Not the nose. The *rest*.'], racer: ['cannon', 'Nought to a hundred in no seconds. That\'s the best thing anybody\'s ever built. Here.'], grandpa: ['palace', 'Eighty winters, and I never saw anything like it. Take this. I won\'t need it where I\'m going. The café.'],
};

/** Who moves in, and when: see people/cast.js. What they have to say. */
export const MOVED = {
  innkeeper: [['We came for the weekend. Then we bought the house.', ['That\'s how it gets you.', 'smug']], ['Is it true you\'re the mayor?', ['It\'s true I said so.', 'wink']]],
  fiddler: [['I heard there was a village with room for one more. I play a little.', ['Play a little louder.', 'joy']], ['Every house I\'ve lived in had a view. This one has *you* going past it.', ['Best view on the street.', 'smug']]],
  astronomer: [['I moved up here for the dark. Then somebody bought lanterns.', ['...Sorry. No, I\'m not.', 'smug']], ['On a clear night you can see the whole Milky Way.', ['And on the others you can see me.', 'wink']]],
  chef: [['I\'ve opened a kitchen here. Tonight it\'s cheese. Tomorrow it\'s cheese.', ['I respect a man with a plan.', 'joy']], ['A town this size needs a proper restaurant.', ['It needs a proper *table*. For one mayor.', 'smug']]],
  architect: [['Who drew these plans? None of the walls are straight.', ['I did. On a napkin. In a bath.', 'smug']], ['I came to look at the palace. I may never leave.', ['Nobody does. We\'ve taken the arrows down.', 'joy']]],
  duchess: [['One simply had to have a house in Lilyville.', ['Say the name again. Slowly.', 'joy']], ['I\'ve met four queens, my dear. You\'re the loudest.', ['Four? Amateurs.', 'smug']]],
};

/** What there is to do with each, and what she says then. */
export const DOING = {
  pet: [['Who\'s a good girl? *Me.* But you\'re a close second.', 'joy'], ['She\'s got your eyes, piggy. And your breath.', 'happy'], ['If I lie down here, just leave me. Tell the mountain I was happy.', 'content']],
  walk: [['Come on, Pavlov. Walkies. For *all* my pets.', 'wink'], ['She wants to come along. Try and keep up with her, piggy.', 'joy']], home: [['Go on, Pavlov. Bed. ...Not you.', 'smug']],
  soak: [['Yes, in my jacket. It\'s *fashion*. And you\'re all staring anyway.', 'smug'], ['Ohhh. That\'s good. Don\'t talk to me until spring.', 'content'], ['Plenty of room, piggy. You can hold the towel.', 'wink'], ['It\'s hot, it\'s wet and it\'s very, very relaxing. The *water*.', 'wink']],
  summer: [['Ha! *Now* I\'m dressed for it. Eyes up, piggy.', 'wink'], ['See? The bikini makes sense. I told you it would. I packed it for science.', 'smug']],
  up: [['Twelve metres up, and they still look at my behind.', 'smug'], ['You can see everything from here. My shops, my trains, my *people*.', 'joy']],
  jump: [['Hold on to something. Not *that*.', 'wink'], ['If anybody asks, the stairs were closed!', 'joy'], ['Bye, stairs!', 'joy']],
  bang: [['WEEEEE\u2014', 'joy'], ['For *SCIENCE!*', 'joy'], ['I can see my house from heeeere!', 'joy']],
  aboard: [['A window seat. There are no windows. *Every* seat\'s a window seat.', 'happy'], ['Wave at them, piggy. We\'re *important* now.', 'joy'], ['I like a man who takes me places. I like a train more.', 'smug']],
  band: [['Play the one I like. ...That\'s all of them.', 'joy'], ['Dance with me. No, your *feet*. Never mind, just stand there and nod.', 'wink']],
  throne: [['Kneel. ...You were already down there. Good piggy.', 'smug'], ['It\'s cold, it\'s hard and it\'s made for me. I like it.', 'wink'], ['As queen, I hereby declare you the footstool.', 'smug']],
  pose: [['Better. The nose is still *wrong*.', 'eyeroll'], ['That one\'s got my legs right. The nose is a crime.', 'smug'], ['Hm. If I squint, the nose goes away.', 'grimace']],
  slide: [['Go go go! It\'s only ice! It\'s only *walls*!', 'joy'], ['Whoever\'s slower buys dinner. It\'s always you, either way.', 'smug']], best: [['New record! The ice is still steaming.', 'joy'], ['*Fastest* bottom in the village!', 'wink']],
};

const HUES = [[2.6, 0.30, 0.16], [2.5, 1.45, 0.30], [0.22, 1.9, 0.42], [0.25, 0.95, 2.7], [2.4, 0.42, 1.5]], WARM = [2.4, 1.35, 0.48], ICE = [0.5, 1.5, 2.6], PINK = [2.6, 0.5, 1.5], WHITE = [2.1, 2.0, 1.8];
/** How it all looks is his to say, and costs nothing. `hues`: of the bulbs, or null for the way they have always been. */
export const STYLES = {
  lights: { name: 'Street lights', about: 'The lanterns over the streets.', needs: 'lights', list: [{ name: 'Warm', hues: [WARM] }, { name: 'Every colour', hues: HUES }, { name: 'Ice blue', hues: [ICE, WHITE] }, { name: 'Pink', hues: [PINK, WHITE] }] },
  roofs: { name: 'Roof lights', about: 'The strings along every roof.', list: [{ name: 'As they were', hues: null }, { name: 'All gold', hues: [WARM] }, { name: 'Every colour', hues: HUES }, { name: 'Ice blue', hues: [ICE, WHITE] }, { name: 'Red and white', hues: [HUES[0], WHITE] }] },
  flags: { name: 'Flags', about: 'The row of flags by the square.', list: [{ name: 'As they were', dyes: null }, { name: 'Red and cream', dyes: ['#a63d2f', '#f0e6cf'] }, { name: 'Blue and white', dyes: ['#2c6fc4', '#eef2f6'] }, { name: 'Pink and black', dyes: ['#e0508f', '#2b2430'] }, { name: 'Gold', dyes: ['#e9c04a', '#c9992e'] }] },
  pose: { name: 'Statue', about: 'How she stands up there.', needs: 'statue', list: [{ name: 'Triumphant' }, { name: 'Hands on hips' }, { name: 'Pointing uphill' }, { name: 'Blowing a kiss' }, { name: 'Flexing' }] },
};

/** The lists over the planning board, as at a shop's counter (shop/ShopBox.js). */
export const BOARDS = {
  plans: { name: 'Village plans', about: 'Mayor Lily decides, you pay. It is built while you ride one run.', goods: PLANS.map(({ id, name, price, about }) => ({ id, kind: 'plan', name, price, about })) },
  style: { name: 'Village plans', about: 'Costs nothing. Pick one again for the next look.', goods: Object.entries(STYLES).map(([id, { name, about }]) => ({ id, kind: 'style', name, about, price: 0 })) },
  market: { name: 'The market', about: 'A different special offer every day. Tomorrow it is gone.', goods: [] },
};
/** The market's offers on a given day: the first is the special. Only what he has not got yet. */
export function offers(day, has) {
  const all = GOODS.filter((g) => ['wear', 'outfit', 'part', 'toy'].includes(g.kind) && !has(g.id)), out = []; let n = (day * 7919 + 13) % 2147483647;
  while (out.length < 3 && all.length) { n = (n * 16807) % 2147483647; const [g] = all.splice(n % all.length, 1), less = out.length ? 0.85 : 0.6; out.push({ ...g, was: g.price, price: Math.round(g.price * less / 100) * 100, name: out.length ? g.name : `${g.name}, today only` }); }
  return out;
}
