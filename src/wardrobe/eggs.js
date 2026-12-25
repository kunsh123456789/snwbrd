/**
 * The hidden outfits, and what has to be done to find each. `each`: things in the lab to press, `need` different ones of them;
 * `press`: one thing, `need` times running; `deed`: something done often enough out there (lab/deeds.js), [what, how many, what to do]; `sold`: bought in the
 * sport shop (shop/goods.js); none of these: found somewhere else (main.js) by calling `find`. `hint` is what Lily says in
 * the closet until then, `found` what she says when it happens: [words, face, clip].
 */
export const EGGS = {
  nightsilk: { name: 'Spider-Gwen', quiz: 'spider', hint: ['White hood, pink thread. Ask the spider on my wall. She\'ll have a question for you.', 'wink'], found: ['Five for five! You *nerd*. Come here. No, first the closet. I\'ve got a hood, goggles and a secret.', 'joy', 'Flip'] },
  ember: { name: 'Magik', each: ['fire', 'candles', 'firewood'], need: 3, hint: ['She rules a place that\'s mostly on fire. Wake up everything in here that burns. There are three.', 'smug'], found: ['Fire, candles, firewood. You just called *Magik*, piggy. She\'s in my closet. Four horns. Mind your eyes.', 'smug', 'Flip'] },
  playertwo: { name: 'Gwenpool', press: 'qblock', need: 7, hint: ['Gwenpool hasn\'t joined the game yet. Try your luck seven times. Hit it, don\'t ask it.', 'wink'], found: ['Seven coins! *Gwenpool has entered the game.* ...So who\'s been holding the controls all this time? Hi.', 'joy', 'Flip'] },
  astronaut: { name: 'Ryland Grace', each: ['rocky', 'taumoeba', 'eridian', 'beetles'], need: 4, hint: ['She\'s very far from home. Say hello to all four things in here that came from space.', 'content'], found: ['That\'s all four of my space things. Dr. *Grace* is in the closet. Glasses, spacesuit colours, and a friend made of rock. One way, lots of snacks. Would you wait for me?', 'happy', 'Think'] },
  foxbow: { name: 'Kate Bishop', need: 5, hint: ['She never misses. Prove you don\'t either: knock over five traffic cones, down in the village.', 'smug'], found: ['Five cones, no mercy! That\'s an archer\'s eye. *Kate Bishop* is in my closet, piggy. Purple. With *arrows*.', 'joy', 'Celebrate'] },
  tidecaller: { name: 'Katara', each: ['tub', 'bottles', 'cocoa', 'kettle', 'dishes', 'loo', 'washer', 'steamy', 'taumoeba', 'noodles'], need: 5, hint: ['A waterbender wants to know you\'re serious. Touch five things in the lab with something wet in them.', 'wink'], found: ['Five liquids. *Hear that?* That\'s water, doing as it\'s told. *Katara* is in my closet, once for summer and once for up here. I look incredible in blue, by the way.', 'smug', 'Flip'] },
  raven: { name: 'Raven', each: ['candles', 'novel', 'kettle'], need: 3, hint: ['She likes it dark, quiet and nobody talking. Light some candles, find her a book, put the kettle on. Then *hush*.', 'content'], found: ['Candles, a book, a pot of tea... *Azarath, metrion, zinthos.* Raven\'s in my closet, piggy. Hood up. Don\'t touch her stuff.', 'smug', 'Think'] },
  starfire: { name: 'Starfire', press: 'titans', need: 5, hint: ['There are five of them on a poster in my kitchen. Say hello five times running. She does love a hello.', 'happy'], found: ['Hello, hello, hello, hello, *hello!* Friend piggy! *Starfire* is in my closet, and it is GLORIOUS. Mind the hands. They go off.', 'joy', 'Celebrate'] },
  campus: { name: 'College uniform', each: ['board', 'microscope', 'scales'], need: 3, hint: ['That one\'s for people who study. Read my blackboard, look down my microscope, weigh something. Then we\'ll see.', 'smug'], found: ['Blackboard, microscope, scales. Look at you, *learning*. My old *college uniform* is in the closet. It passed three degrees. I helped.', 'happy', 'Think'] },
  suit: { name: 'Business suit', each: ['desk', 'award', 'calendar'], need: 3, hint: ['Strictly business. My desk, my certificate, my calendar. Then we can talk terms.', 'smug'], found: ['Desk, diploma, diary. You have an appointment with the *boss*. She\'s hanging in the closet. Pinstripes.', 'smug', 'Talk'] },
  president: { name: 'President', each: ['duck', 'ducks', 'rules'], need: 3, hint: ['I\'d have to be elected. The voters are all in the bathroom, and they\'re all ducks.', 'smug'], found: ['The ducks have voted. All of them. For *me*. I\'d like to thank my piggy, and nobody else. Fetch my sash.', 'joy', 'Celebrate'] },
  bikini: { name: 'Summer bikini', need: 1, hint: ['For that one I\'d need a pool. There\'s one by the lodge. Don\'t brake.', 'wink'], found: ['*In* the pool! On a snowboard! Okay, summer things are in the closet now.', 'joy', 'Celebrate'] },
  retro: { name: 'Old Lily', each: ['photos', 'longmirror', 'mirror'], need: 3, hint: ['Everybody has a before picture. Go through my photographs, then try both my mirrors. And then never speak of it.', 'grimace'], found: ['Wait. Photographs, mirror, mirror... Oh no. You found my *old model*. It\'s in the closet. Whoever\'s holding the controls: don\'t.', 'grimace', 'Worry'] },
  dinosaur: { name: 'Dinosaur', press: 'boiler', need: 5, hint: ['It\'s flat. It needs air. The boiler makes pressure, if you give it five good pushes.', 'eyeroll'], found: ['Psssshhh... it\'s *inflating*! Piggy, there is a DINOSAUR in my closet. Rawr. That means "carry me".', 'joy', 'Flip'] },
  jinx: { name: 'Jinx', deed: ['smashed', 30, 'Break 30 things in the village'], hint: ['She likes it when things go *boom*. Break something in the village. Break a lot of things. I\'ll look the other way.', 'wink'], found: ['Thirty things in pieces, and you\'re *smiling*. *Jinx* is in my closet, piggy. She\'s so proud of you.', 'joy', 'Celebrate'] },
  harley: { name: 'Harley Quinn', deed: ['falls', 15, 'Land badly 15 times'], hint: ['You have to be a bit mad for that one. Keep landing on your face and we\'ll call it even.', 'smug'], found: ['Fifteen crashes and you keep getting *up*. That\'s not brave, that\'s *Harley Quinn*. She\'s in the closet. With a mallet.', 'joy', 'Flip'] },
  toph: { name: 'Toph', deed: ['rails', 25, 'Slide 25 rails'], hint: ['The greatest metalbender in the world wants to see you on some metal. Slide the rails.', 'smug'], found: ['Twenty-five rails! You\'re not sliding on metal any more, you\'re *bending* it. *Toph* is in my closet. The rocks float. Don\'t ask.', 'joy', 'Celebrate'] },
  yeti: { name: 'Yeti', deed: ['far', 3000, 'Ride 3 km out of the village', 'm'], hint: ['Nobody\'s ever seen her up close. She lives a long way out. Leave the village and keep going.', 'content'], found: ['Three kilometres out, and guess who lives here. *The yeti.* It\'s me. I\'m the yeti. She\'s in the closet. She\'s so *soft*.', 'joy', 'Celebrate'] },
  aviator: { name: 'Aviator', need: 1, hint: ['A pilot left her suitcase somewhere out there. Landmarks, piggy. Far from the village. Look *inside* things.', 'wink'], found: ['Flight 13\'s captain is back. *Aviator* is in my closet. Please return your seat, and me, to the upright position.', 'wink'] },
  champion: { name: 'Champion', deed: ['marked', 8, 'Finish every run on the map'], hint: ['That one\'s only for people who\'ve finished every run on the map. So, me. And whoever\'s steering.', 'smug'], found: ['Every. Single. Run. There\'s a cape, piggy. There\'s a *cup*. *Champion* is in the closet, and I\'m never taking it off.', 'joy', 'Celebrate'] },
  icequeen: { name: 'Ice Queen', need: 1, hint: ['Every queen needs a throne, piggy. There isn\'t one yet. *Somebody* would have to build me a palace.', 'smug'], found: ['A crown was lying on the seat. *My* size. *Ice Queen* is in the closet, and from now on you may only address my left knee.', 'joy', 'Celebrate'] },
  rescue: { name: 'Ski patrol', sold: 'costume.rescue', hint: ['There\'s a real patrol uniform in the sport shop on the square. I look *very* responsible in it.', 'smug'], found: ['Ski patrol. I have a radio *and* a rope. Get lost somewhere, quickly.', 'wink'] },
  neon: { name: 'Neon 1986', sold: 'costume.neon', hint: ['The sport shop has had that one since 1986. Nobody\'s been brave enough. Until me.', 'joy'], found: ['It\'s so *loud*. I love it. They\'ll see me from the moon.', 'joy'] },
  ramona: { name: 'Ramona Flowers', sold: 'costume.ramona', hint: ['Goggles, a star on her bag, hair in two colours. The sport shop has her. She\'s expensive. She\'s worth it.', 'content'], found: ['New hair, new bag. There\'s a door in it. If I go in, count to ten and follow me.', 'smug'] },
  felicia: { name: 'Black Cat', sold: 'costume.felicia', hint: ['The most expensive thing in the sport shop. I could just *steal* it. That would be in character.', 'smug'], found: ['Purrfect. ...I\'m sorry. I\'m not sorry. Look at my *tail*.', 'wink'] },
};
export const isEgg = (id) => id in EGGS;

/** Keeps count. `has(id)` and `give(id)` are the save's. */
export class Eggs {
  constructor({ has = () => false, give = () => {} } = {}) { Object.assign(this, { has, give, seen: {}, last: null }); }
  find(id) { if (this.has(id)) return null; this.give(id); return id; }
  /** Those that have been earned out there by now, and were not before: `count(what)` is how often it has been done. */
  earned(count) { return Object.entries(EGGS).filter(([id, e]) => e.deed && count(e.deed[0]) >= e.deed[1] && this.find(id)).map(([id]) => id); }
  /** One more towards one of them, `what` being which. Returns { id, n, need, found } if it counted for something. */
  count(id, what) { const e = EGGS[id]; if (this.has(id)) return null; const s = this.seen[id] ??= new Set(); if (s.has(what)) return null; s.add(what); const found = s.size >= e.need; if (found) this.find(id); return { id, n: s.size, need: e.need, found }; }
  /** Something in the lab was pressed. The furthest on of whatever it counted for. */
  press(item) {
    if (item !== this.last) for (const [id, e] of Object.entries(EGGS)) if (e.press && e.press !== item) delete this.seen[id]; // those have to be running
    this.last = item; let best = null;
    for (const [id, e] of Object.entries(EGGS)) { const got = e.press === item ? this.count(id, `${this.seen[id]?.size ?? 0}`) : e.each?.includes(item) ? this.count(id, item) : null; if (got && (!best || got.found || (!best.found && got.n > best.n))) best = got; }
    return best;
  }
}

/** The spider's question. Every row is one sort of spider-person, and what they go by. */
const SPIDERS = [
  ['miles', 'miles morales', 'kid arachnid'], ['peter', 'peter parker', 'peter b parker', 'peter b', 'spider man', 'spiderman'], ['gwen', 'gwen stacy', 'spider gwen', 'ghost spider', 'spider woman gwen'],
  ['noir', 'spider noir', 'spider man noir', 'spiderman noir'], ['peni', 'peni parker', 'sp dr', 'spdr'], ['ham', 'spider ham', 'peter porker', 'porker', 'spider pig'], ['miguel', 'miguel o hara', 'miguel ohara', '2099', 'spider man 2099', 'spiderman 2099'],
  ['jess', 'jessica', 'jess drew', 'jessica drew', 'spider woman'], ['pavitr', 'pavitr prabhakar', 'spider man india', 'spiderman india', 'india'], ['hobie', 'hobie brown', 'spider punk', 'punk'], ['ben', 'ben reilly', 'scarlet spider'],
  ['margo', 'margo kess', 'spider byte', 'spiderbyte'], ['spider cat', 'cat'], ['spider rex', 'rex', 't rex'], ['lego', 'lego spider man', 'lego spiderman'], ['sun spider', 'charlotte webber'], ['mayday', 'mayday parker', 'spider girl', 'may parker'], ['spider horse', 'widow', 'web slinger', 'patrick o hara'],
  ['cyborg', 'cyborg spider woman'], ['prowler', 'miles 42', 'miles g morales', 'earth 42 miles'], ['bag man', 'bombastic bag man'], ['peter parkedcar', 'spider car', 'spider mobile', 'spidermobile'], ['werewolf', 'spider wolf', 'man wolf', 'man spider'], ['silk', 'cindy moon'], ['superior', 'superior spider man', 'superior spiderman'], ['insomniac', 'insomniac spider man', 'ps4 spider man', 'ps5 spider man'],
];
const plain = (s) => s.toLowerCase().replace(/['’]/g, ' ').replace(/[^a-z0-9]+/g, ' ').replace(/^ *(the|a) /, '').replace(/spider (man|woman|gwen|punk|ham|byte|cat|rex|noir|girl|pig)\b/g, 'spider $1').trim();
const tight = (s) => plain(s).replace(/ /g, '');
/** Which of them that is, or -1. */
export const spiderOf = (text) => { const t = tight(text); return t ? SPIDERS.findIndex((names) => names.some((n) => tight(n) === t)) : -1; };
export class Quiz {
  constructor(need = 5) { this.need = need; this.got = new Map(); }
  /** 'new', 'again' or 'no'. Several can be given at once, with commas. */
  answer(text) { let how = 'no'; for (const part of text.split(/[,;&\n]+/)) { const i = spiderOf(part); if (i < 0) continue; if (this.got.has(i)) { if (how === 'no') how = 'again'; } else { this.got.set(i, part.trim()); how = 'new'; } } return how; }
  get done() { return this.got.size >= this.need; }
}
