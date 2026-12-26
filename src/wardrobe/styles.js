import { EGGS } from './eggs.js';
import { LEGS, LEG_ROWS } from './legs.js';
import { DENIM } from './casual.js';
import { TEE_ROWS, tidyShirt } from './shirt.js';
import { ARM_ROWS, TRINKETS, WREATH_ROWS } from './trinkets.js';
import { BEACH_ROWS, NAIL_ROWS, SET_ROW, SETS, SWIM_KEYS, SWIM_ROWS } from './swimsets.js';

/** What is in Lily's closet. The first of every list is what she always wears. Colours are [id, name, colour]; null leaves hers as it is. */
export const DYES = [['black', 'Black', null], ['white', 'White', '#e8e6e2'], ['cherry', 'Cherry', '#b3202c'], ['orange', 'Orange', '#d9651d'], ['butter', 'Butter', '#e6bf4b'], ['forest', 'Forest', '#2c6242'], ['ice', 'Ice', '#7fb9dc'], ['cobalt', 'Cobalt', '#2a4bb0'], ['lilac', 'Lilac', '#a585d6'], ['pink', 'Pink', '#e2648f']];
/** Those that are found together with another: [that one, name]. */
export const WITH = { swim: ['bikini', 'Swimwear maker'], tidewinter: ['tidecaller', 'Katara (winter)'], gwensummer: ['nightsilk', 'Spider-Gwen (summer)'], catsummer: ['felicia', 'Black Cat (summer)'], magiksummer: ['ember', 'Magik (summer)'], beachday: ['bikini', 'Beach day'], polka: ['bikini', 'Polka dot bikini'], nightswim: ['bikini', 'Black bikini'], denim: ['bikini', 'Denim shorts'], santalily: ['gingerbread', 'Santa Lily'] };
const named = (list, first) => [[list[0][0], first, list[0][2]], ...list.slice(1)];

/** Each tab of the closet: the keys it sets, and what can be chosen for them. `view` is what the camera shows meanwhile. */
export const TABS = [
  { name: 'Tops', view: 'all', rows: [
    { key: 'top', name: 'What she wears', options: [['jacket', 'Jacket'], ['tee', 'Baggy T-shirt']] }, ...TEE_ROWS,
    { key: 'jacket', name: 'Colour', dyes: DYES, when: (l) => l.top !== 'tee' },
    { key: 'pattern', name: 'Pattern', options: [['plain', 'Plain'], ['blocks', 'Two-tone'], ['fade', 'Sunset fade'], ['stripe', 'Chest stripe'], ['checks', 'Checks'], ['stars', 'Stars'], ['leopard', 'Leopard']], when: (l) => l.top !== 'tee' },
    { key: 'second', name: 'Second colour', dyes: [['cream', 'Cream', '#e9dfc8'], ...DYES.slice(1), ['ink', 'Ink', '#17171c']], when: (l) => l.top !== 'tee' && l.pattern !== 'plain' }] },
  { name: 'Trousers', view: 'legs', rows: [
    { key: 'legs', name: 'Style', options: [['cargo', 'Cargo'], ['baggy', 'Baggy'], ['snow', 'Snow pants'], ['puffer', 'Puffer'], ['jogger', 'Joggers'], ['jeans', 'Rolled jeans'], ['check', 'Checked'], ['denim', 'Jean shorts']] },
    { key: 'denimdye', name: 'Denim', dyes: DENIM.map((d) => d.slice(0, 3)), when: (l) => l.legs === 'denim' },
    { key: 'pants', name: 'Colour', dyes: DYES, when: (l) => l.legs !== 'denim' }] },
  { name: 'Hat', view: 'head', rows: [
    { key: 'hat', name: 'Style', options: [['none', 'No hat'], ['beanie', 'Beanie'], ['pom', 'Bobble hat'], ['cat', 'Cat ears'], ['goggles', 'Goggles'], ['headband', 'Ear warmer'], ['headphones', 'Headphones'], ['cap', 'Cap'], ['beret', 'Beret'], ['flaps', 'Hat with flaps'], ['longcap', 'Sleeping cap'], ['pig', 'Pig hat'], ['bunny', 'Bunny ears'], ['santa', 'Christmas hat']] },
    { key: 'hatdye', name: 'Colour', dyes: DYES, when: (l) => l.hat !== 'none' }, ...WREATH_ROWS] },
  { name: 'Arms', view: 'arms', rows: ARM_ROWS },
  { name: 'Legs', view: 'legs', rows: LEG_ROWS },
  { name: 'Extras', view: 'head', rows: [
    { key: 'extra', name: 'Wear', options: [['none', 'Nothing'], ['scarf', 'Scarf'], ['shades', 'Sunglasses'], ['both', 'Both'], ['stripes', 'Striped scarf'], ['cowl', 'Chunky cowl'], ['hearts', 'Heart sunglasses']] },
    { key: 'extradye', name: 'Scarf colour', dyes: DYES, when: (l) => !['none', 'shades', 'hearts'].includes(l.extra) },
    { key: 'gloves', name: 'Gloves', options: [['none', 'Her own'], ['fingers', 'Two-tone gloves'], ['fluffy', 'Fluffy gloves']], when: (l) => l.top !== 'tee' },
    { key: 'glovedye', name: 'Glove colour', dyes: DYES, when: (l) => l.top !== 'tee' && l.gloves !== 'none' }] },
  { name: 'Wings', view: 'wings', rows: [
    { key: 'wings', name: 'On her back', options: [['none', 'No wings'], ['cardboard', 'Cardboard wings'], ['butterfly', 'Butterfly wings'], ['devil', 'Devil wings'], ['fairy', 'Fairy wings'], ['angel', 'Angel wings']] }] },
  { name: 'Ears & tail', view: 'head', rows: [
    { key: 'ears', name: 'Ears', view: 'head', options: [['none', 'Just hers'], ['cat', 'Cat ears'], ['bunny', 'Bunny ears'], ['lop', 'Bunny ears, one folded']] },
    { key: 'horn', name: 'Horn', view: 'head', options: [['none', 'No horn'], ['unicorn', 'Unicorn horn']] },
    { key: 'horndye', name: 'Horn colour', dyes: [['pearl', 'Pearl', '#f4ecdf'], ['gold', 'Gold', '#eebf52'], ['rainbow', 'Rainbow', 'linear-gradient(90deg,#f26d8d,#f7c95a,#7fd39a,#6cb8ee,#a884e0)'], ['pink', 'Pink', '#f29ac0'], ['ice', 'Ice blue', '#a6d8f2'], ['black', 'Black', '#2a2830']], when: (l) => l.horn !== 'none' },
    { key: 'tail', name: 'Tail', view: 'tail', options: [['none', 'No tail'], ['cat', 'Cat tail'], ['bunny', 'Bunny tail'], ['fox', 'Fox tail']] },
    { key: 'furdye', name: 'Fur', dyes: [['match', 'Like her hair', null], ['black', 'Black', '#1b1a20'], ...DYES.slice(1), ['ginger', 'Ginger', '#c46a2a'], ['grey', 'Grey', '#85848c']], when: (l) => l.ears !== 'none' || l.tail !== 'none' }] },
  { name: 'Hair', view: 'head', rows: [
    { key: 'hair', name: 'Colour', dyes: [['brown', 'Brown', null], ['black', 'Black', '#17141a'], ['blonde', 'Blonde', '#b88a48'], ['copper', 'Copper', '#7f3514'], ['silver', 'Silver', '#8c909c'], ['pink', 'Pink', '#c4557f'], ['blue', 'Blue', '#3a68c4'], ['mint', 'Mint', '#62b79c'], ['violet', 'Violet', '#7647b0']] }] },
  { name: 'Board', view: 'board', rows: [
    { key: 'board', name: 'Design', options: [['peaks', 'Peaks'], ['sunset', 'Sunset'], ['checker', 'Checkerboard'], ['flames', 'Flames'], ['berry', 'Strawberry'], ['aurora', 'Northern lights'], ['piggy', 'Piggy'], ['pizza', 'Pizza'], ['koi', 'Koi pond'], ['mixtape', 'Mixtape'], ['sushi', 'Sushi'], ['circuit', 'Circuit board'], ['shark', 'Shark'], ['wave', 'The big wave'], ['galaxy', 'Galaxy'], ['tarot', 'The Moon'], ['star_pig', 'Star pig'], ['star_fox', 'Star fox'], ['star_skier', 'Star skier'], ['star_wheel', 'Star wheel'], ['star_heart', 'Star heart'], ['star_crown', 'Star crown'], ['gold', 'Pure gold']] },
    { key: 'ride', name: 'In the village', options: [['board', 'Her board'], ['sledge', 'Wooden sledge']] }] },
  { name: 'Costumes', view: 'all', rows: [
    { key: 'costume', name: 'The whole thing', options: [['none', 'No costume'], ['labday', 'Lab coat'], ['magik', 'Magik (winter)'], ['gwenpool', 'Gwenpool (winter)'], ['goddess', 'Greek goddess'], ...Object.entries(EGGS).flatMap(([id, e]) => [[id, e.name], ...Object.entries(WITH).filter(([, w]) => w[0] === id).map(([k, w]) => [k, w[1]])])] },
    { key: 'mask', name: 'Goggles', options: [['on', 'Goggles down'], ['off', 'Goggles up']], when: (l) => l.costume === 'nightsilk' }] },
  { name: 'Swimwear', view: 'all', swim: true, rows: [SET_ROW, ...SWIM_ROWS] },
  { name: 'Beach', view: 'all', swim: true, rows: [...BEACH_ROWS, ...NAIL_ROWS] },
  { name: 'Poses', view: 'all', rows: [], poses: true }, // filled from poses.js; not part of the look, and not saved
];
/** What has to be found first, and what a costume leaves alone: picking anything else takes it off. */
export const SECRET = 'gwenpool', LOCKED = new Set([SECRET, ...Object.keys(EGGS), ...Object.keys(WITH)]), UNDER = new Set(['costume', 'board', 'mask', 'ride', 'wings', 'ears', 'tail', 'furdye', 'horn', 'horndye', 'toenails', ...TRINKETS, ...LEGS]);
/** What the shops in the village sell for her (shop/goods.js): `key.id` of it. */
export const WOOLLENS = new Set(['hat.flaps', 'hat.longcap', 'hat.pig', 'extra.stripes', 'extra.cowl', 'gloves.fingers', 'gloves.fluffy', 'ride.sledge', 'pattern.stars', 'pattern.leopard', 'hat.bunny', 'extra.hearts', 'board.pizza', 'board.koi', 'board.mixtape', 'board.sushi', 'board.circuit', 'board.shark', 'board.wave', 'board.galaxy', 'board.tarot', 'wings.cardboard', 'wings.butterfly', 'wings.devil', 'wings.fairy', 'wings.angel']);
/** Boards nobody sells: under the stars, and under the ground (resort/live). */
export const HIDDEN = new Set(['pig', 'fox', 'skier', 'wheel', 'heart', 'crown'].map((k) => `board.star_${k}`).concat('board.gold'));
const owned = (it) => WOOLLENS.has(it) || HIDDEN.has(it);
const ROWS = TABS.flatMap((t) => t.rows), listOf = (r) => r.options ?? r.dyes;
export const USUAL = Object.fromEntries(ROWS.map((r) => [r.key, listOf(r)[0][0]]));
Object.assign(USUAL, { hatdye: 'cherry', extradye: 'cherry', glovedye: 'cherry', ...SETS.sunset.look, swimset: 'own', swimtop: 'triangle', swimprint: 'plain', swimmain: 'teal', swimtrim: 'white' });
/** Whatever was saved, made into something she can wear. */
export const tidyLook = (look) => { const shirt = tidyShirt(look?.shirt); return { ...Object.fromEntries(ROWS.map((r) => [r.key, listOf(r).some(([id]) => id === look?.[r.key]) ? look[r.key] : USUAL[r.key]])), ...(shirt ? { shirt } : {}) }; }; // `shirt`: what he has drawn on her T-shirt (shirt.js)
export const colorOf = (key, look) => ROWS.find((r) => r.key === key).dyes.find(([id]) => id === look[key])[2];
export const anyLook = (random = Math.random, has = () => false) => Object.fromEntries(ROWS.map((r) => { if (SWIM_KEYS.has(r.key)) return [r.key, USUAL[r.key]]; if (r.key === 'ride') return ['ride', 'board']; const l = listOf(r).filter(([id]) => !owned(`${r.key}.${id}`) || has(`${r.key}.${id}`)); return [r.key, r.key === 'costume' ? 'none' : l[Math.floor(random() * l.length)][0]]; }));

/** What she says about it, now and then: [words, face]. */
export const SAYS = {
  tee: [['It\'s baggy. It\'s *mine*. I\'m sleeping in it tonight.', 'happy'], ['A plain T-shirt is just a canvas with armholes. Get your crayons, piggy.', 'wink']],
  denim: [['Jean shorts. In the snow. My knees have filed a *complaint*.', 'smug'], ['Pockets! Real ones! Quick, give me things to put in them.', 'joy']],
  shirt: [['You made me a *shirt*? I\'m never washing it. Sorry in advance.', 'hearts'], ['I\'m wearing your art. In public. That\'s basically a proposal.', 'smug'], ['Ten out of ten. Would wax my board in it.', 'proud']],
  Tops: [['Ooh. Okay, piggy has taste.', 'happy'], ['I make that look expensive.', 'smug'], ['Brave. On anybody else I\'d say no.', 'smug']],
  Trousers: [['Do they come with a runway?', 'smug'], ['Comfy AND cute? Rude to everyone else, really.', 'happy'], ['Can I ride in these? I can ride in anything.', 'wink']],
  Hat: [['If this ruins my hair, we\'re having words.', 'eyeroll'], ['Cute. I hate how cute.', 'happy'], ['My ears say thank you. I don\'t.', 'smug']],
  Extras: [['A little something extra. Like me.', 'wink'], ['Subtle. I don\'t do subtle, but fine.', 'eyeroll']],
  Legs: [['Longest things I own. After my *lists*.', 'smug'], ['One sock always vanishes. It\'s living a better life.', 'eyeroll'], ['Warm knees, warm heart. It\'s science.', 'content']],
  Arms: [['Three hair ties. Zero hair ties by lunch. It\'s a *law*.', 'eyeroll'], ['Gold on my arm. Wax under my nails. Balance.', 'smug'], ['It jingles when I\'m right. Hear that?', 'wink']],
  Wings: [['Fell from heaven? No. I *rode*.', 'smug'], ['They don\'t lift anything. Apart from your mood.', 'wink'], ['Stroke them the right way. *With* the grain.', 'smug']],
  'Ears & tail': [['Say "here, kitty" and I *will* scratch.', 'smug'], ['It\'s not a costume. It\'s a *personality*.', 'wink'], ['Touch the fur and lose the hand.', 'smug'], ['I\'m still top of the food chain. I just have better ears.', 'content']],
  Hair: [['Careful with the hair. That\'s a national treasure.', 'smug'], ['...Okay, wow. Good job[, @]!', 'joy'], ['New hair, same perfect.', 'smug']],
  Board: [['Now THAT is a board.', 'joy'], ['It matches my personality. Fast.', 'smug']],
  Costumes: [['This isn\'t dress-up. It\'s *field research*.', 'smug'], ['Don\'t get ideas. ...What ideas did you get?', 'wink']],
  pig: [['Now we match. Except I look good.', 'smug']],
  magik: [['Queen of Limbo. The horns stay on. Everything else is a conversation.', 'wink'], ['Big sword. I know how to use it. Do you?', 'smug']],
  gwenpool: [['Wait. Who\'s been moving me with the arrow keys?', 'joy'], ['I can see the edge of the panel from here. Hi, piggy.', 'wink']],
  locked: [['That one\'s a secret. There\'s an empty page on the wall behind you. Start there.', 'wink'], ['Patience. Ask the spider, the moon, the clock and the heart.', 'smug']],
  nightsilk: [['Hood up, goggles down. Nobody knows it\'s me. Apart from the hips.', 'wink'], ['Big white eyes, and you can\'t tell where I\'m looking. It\'s you.', 'smug']],
  ember: [['Four horns. One for every time you were late.', 'smug'], ['The spikes are on one side. Hug me from the other one.', 'wink']],
  playertwo: [['Four pouches. Three are snacks. The fourth\'s a secret. ...It\'s snacks.', 'wink'], ['There\'s a shark on my head. He says hi. He says it with his *teeth*.', 'joy'], ['I know I\'m in a game. You know I\'m in a game. Let\'s not make it weird.', 'smug']],
  astronaut: [['Glasses, woolly hat, a rock on my shoulder. Class is in session, piggy.', 'happy'], ['In space nobody can hear you scream. Up here everybody can. Ask the skiers.', 'wink']],
  foxbow: [['It\'s not a phase. It\'s *purple*.', 'smug'], ['I never miss. I miss *people*, sometimes. Don\'t tell anyone.', 'content']],
  tidewinter: [['Fur on every edge. I\'m basically a very pretty snowball.', 'happy'], ['The water\'s mine. It follows me about. Like somebody else I know.', 'wink']],
  tidecaller: [['Snow\'s only water having a lie-down. Up you get, water.', 'smug'], ['I could freeze your boots to the floor. I won\'t. Today.', 'wink']],
  raven: [['I\'m not grumpy. I\'m *atmospheric*.', 'eyeroll'], ['Hood up means no talking. ...Okay, you can talk. Quietly. About me.', 'smug']],
  starfire: [['Please, do the hugging of me! ...Yes, I\'m doing the voice all day.', 'joy'], ['My hands glow green and my hair\'s down to here. Tell me you\'re not a *bit* scared.', 'wink']],
  jinx: [['I made him myself. The little one. Don\'t press the nose.', 'wink'], ['Two plaits, one bomb, no plan. My best work.', 'joy']],
  harley: [['Hiya, puddin\'! ...I\'ve been waiting all week to say that.', 'joy'], ['It\'s a croquet mallet. I don\'t play croquet.', 'smug']],
  toph: [['I don\'t need to see you to know you\'re staring. I can feel it in my feet.', 'smug'], ['Rails are metal. I bend metal. You do the maths, piggy.', 'wink']],
  yeti: [['Rawr. No photos. ...Okay, one. My left side.', 'wink'], ['It\'s warm in here. There\'s room for two. Barely.', 'content']],
  icequeen: [['Cold hands, cold crown, *very* warm underneath.', 'wink'], ['I decree that you look at me. ...You were ahead of the law. Good piggy.', 'smug']],
  champion: [['Every run on this mountain. Mine. I had it embroidered.', 'smug'], ['You may kiss the cup. *Only* the cup. For now.', 'wink']],
  aviator: [['This is your captain speaking. Hands inside the vehicle. For *now*.', 'wink'], ['Fur collar, warm leather. I\'ve never landed gently and I won\'t start today.', 'smug']],
  neon: [['I can\'t see a thing in this visor and I have never looked better.', 'joy'], ['It\'s called a bum bag. No, you may not check.', 'smug']],
  rescue: [['Sir, are you hurt? No? Would you like to be?', 'wink'], ['Rule one of ski patrol: whoever I save, I keep.', 'smug']],
  felicia: [['Nine lives. I\'ve used six. Five were your steering.', 'smug'], ['Purr. ...If you tell anybody, I have claws.', 'wink']],
  ramona: [['To date me you have to beat my seven evil snowmen.', 'smug'], ['New hair every week and a half. Keep up, piggy.', 'wink']],
  makima: [['White shirt, black tie, a *lot* of authority. Sit. ...Good.', 'smug'], ['If you beat a tree, you get anything you want. Bang.', 'wink']],
  yorha: [['I can\'t see a thing. Ten out of ten, would ride blind again.', 'smug'], ['The robot follows me everywhere and never says a word. Take notes.', 'wink']],
  miku: [['They bop when the music\'s on. I\'m not doing it. *They\'re* doing it.', 'joy'], ['Mind the pigtails. One of them took out a snowman.', 'happy']],
  zerotwo: [['They call me Darling. No. I call *you* darling. I read it wrong.', 'eyeroll'], ['Red suit, pink hair, honey on everything. Including the board. Sorry.', 'joy']],
  lara: [['It belongs in a museum. So do *you*, with that landing.', 'smug'], ['Two holsters. One\'s cocoa, one\'s marshmallows. Hands up.', 'wink']],
  chunli: [['Eyes on the slope. I know. It\'s hard.', 'smug'], ['A thousand kicks a minute. Nine hundred are at your steering.', 'wink']],
  peach: [['I float down when I jump. It\'s the skirt. It\'s *science*.', 'smug'], ['Thank you, piggy! But your cocoa is in another castle.', 'joy']],
  tracer: [['Cheers, love! The cavalry\'s got *edges*.', 'joy'], ['I\'ve already been to the bottom. You were slow in that one too.', 'wink']],
  dva: [['I play to win. You play to look at me. We\'re both doing great.', 'smug'], ['Nerf this. *This.* All of this. You can\'t.', 'wink']],
  widow: [['Love is for children. Snacks are for *me*.', 'smug'], ['Land it clean and my wrists go off. That\'s not a metaphor. ...It\'s a bit of a metaphor.', 'wink']],
  mantis: [['You feel... nervous. And you feel my *sleeve*. Let go of my sleeve.', 'smug'], ['They light up when we jump. I can\'t hide *anything* in this.', 'joy']],
  catwoman: [['The whip\'s for balance. *Mostly* for balance.', 'wink'], ['I landed on my feet, on their roof, with their silverware. Purr.', 'smug']],
  wonder: [['Tell me the truth, piggy. Do you like it when I tie things?', 'wink'], ['Hold the golden rope and you can\'t lie. So. Was that crash *really* the tree\'s fault?', 'smug']],
  bride: [['Yellow, so they see me coming. Not that it helps.', 'smug'], ['My list says: milk, bread, *that tree*.', 'eyeroll']],
  sailor: [['In the name of the moon: whoever moved my cocoa is getting *punished*.', 'joy'], ['It sparkles when I put it on. Every time. I\'ve checked. Nine times.', 'happy']],
  nami: [['The needle says snow. The needle\'s *very* good at this.', 'smug'], ['I can read any map. I can also read your wallet.', 'wink']],
  kim: [['What\'s the sitch?', 'happy'], ['Eight pockets, four gadgets, no plan. Works every time.', 'smug']],
  mononoke: [['I was raised by wolves. It explains the breakfast.', 'smug'], ['Shh. The little white ones in the trees are looking at you.', 'content']],
  goddess: [['Kneel. ...Or sit. Or bring snacks. Goddesses are *flexible*.', 'smug'], ['Goddess of Snow, Wax and Being Right. The temple shuts at six.', 'joy']],
  labday: [['My work clothes. Outdoors. On a *board*. The coat has never been this happy.', 'joy'], ['If anybody asks, this is a field study.', 'smug']],
  campus: [['Three degrees, one blazer. It\'s seen every library on this mountain. There\'s one.', 'smug'], ['There will be a test. It\'s on *me*. You\'ve had ages to revise.', 'content']],
  suit: [['Let\'s circle back to how good I look.', 'smug'], ['You\'re hired. The hours are terrible. The boss is gorgeous.', 'wink']],
  president: [['My first law: longer lifts. With you in them.', 'smug'], ['No comment. ...Fine, one comment. I look *electable*.', 'wink']],
  bikini: [['It\'s minus eight, and I regret nothing. Hurry up, though.', 'grimace'], ['Sandals, on a snowboard. Don\'t tell my professors.', 'smug']],
  beachday: [['Sunglasses up, towel down. The snow is just *very* cold sand.', 'smug'], ['Nobody talks to me until I\'ve found my parasol.', 'wink']],
  polka: [['Count the dots. Go on. I\'ll *wait*.', 'wink'], ['Two bows, double knots. I\'m a professional.', 'smug']],
  nightswim: [['It\'s black, so it\'s *formal*.', 'smug'], ['Midnight swim. Bring a towel. Bring *two*. One\'s for the board.', 'content']],
  swim: [['I designed it. *You* helped. A bit. With the clicking.', 'smug'], ['One of a kind. The swimsuit, too.', 'wink']],
  earn: [['Not yet, piggy. Read the label.', 'smug'], ['You have to *earn* that one. I don\'t make the rules. I do, actually.', 'smug']],
  Swimwear: [['Ooh, a *designer*. Dress me, piggy.', 'joy'], ['That top with *those* bottoms? ...Okay, it works. On me.', 'smug'], ['The snow\'s jealous. I can tell.', 'wink']],
  Beach: [['Details, piggy. Details are *everything*.', 'smug'], ['If it jingles when I land, that\'s music.', 'happy']],
  sunset: [['I am wearing the best part of the day.', 'smug'], ['Orange, pink, purple. The sky copied *me*.', 'joy']], hibiscus: [['Flowers. In the snow. Botany has *questions*.', 'happy'], ['If a bee lands on me, you\'re dealing with it.', 'eyeroll']], cherry: [['I\'m a picnic. A very fast picnic.', 'joy'], ['Ruffles *and* checks. Yes, I\'m being generous.', 'smug']], checker: [['Your move, piggy.', 'smug'], ['Black, white, and winning.', 'wink']], tiedye: [['I made a mess on purpose. That\'s called *art*.', 'joy'], ['Don\'t stare at the middle. You\'ll fall over.', 'happy']], lemonade: [['When life gives you lemons, *wear* them.', 'wink'], ['Sour? Me? ...Fine. A *little*.', 'smug']], team: [['Team of one. Undefeated.', 'smug'], ['The stripes make me faster. That\'s physics.', 'happy']], berry: [['Don\'t bite. ...I\'m serious, piggy.', 'wink'], ['Sweet. With seeds. Like me.', 'happy']], neon: [['You can see me from the *summit*. You\'re welcome.', 'joy'], ['I found it in a decade. It wanted me.', 'smug']], bunny: [['Fluffy edges. It\'s practically a coat.', 'smug'], ['Snow on the snow. On *me*. Very clever.', 'happy']],
  denim: [['Four pockets and not one of them holds a phone.', 'eyeroll'], ['I cut these myself. You can tell. It\'s called *fashion*.', 'joy']],
  phoenix: [['I died twice and came back with better hair.', 'smug'], ['Land it clean and I catch fire a bit. It\'s fine. It\'s *fine*.', 'joy']],
  psylocke: [['I can read your mind, piggy. It\'s mostly soup.', 'smug'], ['See a pink butterfly? Then we nearly hit something.', 'wink']],
  rogue: [['No touching. ...The *gloves*, piggy. They stay on for a reason.', 'smug'], ['That\'s two trees, sugar. I only hugged them.', 'wink']],
  sue: [['I could be invisible right now. But then who would you look at?', 'smug'], ['Force field, no trousers. I packed for *half* the emergencies.', 'grimace']],
  gwensummer: [['Even spiders get a day off. This one has *ice cream*.', 'happy'], ['Trainers with a swimsuit. It\'s a look. It\'s *my* look.', 'smug']],
  catsummer: [['Cats hate water. So I\'m only here for the towels. All of them.', 'smug'], ['Fur trim, in July. I suffer for my art.', 'eyeroll']],
  magiksummer: [['Limbo is hot all year round. I dressed for *work*.', 'smug'], ['Mind the horns. And the shoulders. And me, really.', 'wink']],
  gingerbread: [['Sugar, spice, and a *very* sharp board. That\'s the recipe.', 'smug'], ['Watch the curls. They come round corners after I do.', 'joy']],
  santalily: [['I came down your chimney. You\'re *welcome*.', 'wink'], ['Everybody gets snow this year. I\'ve wrapped the whole mountain.', 'joy']],
  homexmas: [['This is my album face. I\'m thinking about *nothing*. It took forty shots.', 'smug'], ['Leather says bad girl. Dots say Christmas. I contain a lot, piggy.', 'wink']],
  retro: [['Ew. I needed that glow up.', 'grimace'], ['Ew. I needed that glow up. You used to do this to me with one *button*.', 'eyeroll']],
  santa: [['Ho ho ho. That\'s three things you can call me.', 'wink'], ['You can sit on *my* lap this year. Tell me what you want.', 'smug'], ['I checked the list. You\'re naughty. Good.', 'wink']],
  dinosaur: [['Rawr. ...That\'s all I\'ve got. Rawr.', 'joy'], ['I\'ve got a *tail*. Mind your cocoa. Ten out of ten.', 'happy']],
  mask: [['Goggles down, goggles up. Which do you like better? Wrong. Both.', 'smug'], ['Hi. Yes. It was me all along. Gasp.', 'wink']],
  piggy: [['Is that a pig? Is that... you?', 'joy'], ['You put yourself on my board. Bold.', 'smug']],
  random: [['What did you DO? ...Leave it. I love it.', 'joy'], ['Eyes closed, were they?', 'eyeroll'], ['I can still pull it off. Obviously.', 'smug']],
  usual: [['Black. You can\'t improve on a classic.', 'smug']],
  done: [['Perfect. Not the clothes. Me.', 'smug'], ['Right, everyone may look now.', 'wink'], ['Not bad[, @]. You can be my stylist.', 'happy']],
};
