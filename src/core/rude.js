import { rude } from './ruder.js';
import { IDLE, ANYTIME, STARE, AWAY } from './Chatter.js';
import { SKETCHY, GOOD, WILD_LANDED, SMASHED, SHAVED, FLOWN, GRINDING, ON_FIRE, LAST_SECOND } from '../tricks/lines.js';
import { OOF, COUNTER, TOUGH, PUNCH } from '../resort/Punch.js';
import { BAR } from '../resort/live/words.js';

/** What is only said with Sussy on (ruder.js). Swearing and double meanings, from grown-ups to grown-ups: none of the village's children is ever given one, or has one said to them. All of it is in docs/STORY.md. */
export const LILY = {
  idle: ['Are you taking a shit? Take the controls with you.', 'Move your ass, piggy, mine\'s freezing.', 'I\'ve had *hangovers* that were quicker than you.', 'If you\'re using both hands for something else, at least say so.', 'Hello? For fuck\'s sake. HELLO?', 'I got dressed for this. That was a waste of everybody\'s time.'],
  anytime: ['Nineteen years old and already carrying your sorry ass down a mountain.', 'I\'m not bossy. I\'m just right, and loud, and you\'re a dumbass.', 'Damn, I\'m good. You were also there.', 'Remind me to be a better person. Not today. Fuck today.', 'You steer like you flirt. Late, sideways and into a tree.', 'Whoever said "less is more" had a tiny board.', 'Hold on tight, piggy. Not *there*. ...I didn\'t say let go.'],
  stare: [['My eyes are up here. So\'s my middle finger.', 'smug'], ['Keep looking like that and I\'m charging by the minute.', 'wink'], ['Holy shit, blink.', 'eyeroll'], ['You\'re thinking something filthy. I can tell, because I thought it first.', 'smug'], ['Damn right. Take it in.', 'smug']],
  away: [['Oh, *now* you\'ve got manners? Bullshit.', 'eyeroll'], ['Finished? Do you need a tissue?', 'smug']],
  sketchy: [['Shit! ...Nobody saw that. *Nobody saw that.*', 'grimace'], ['Ow, my ass. My beautiful ass.', 'grimace'], ['That was a crime and you\'re a bastard for making me do it.', 'angry'], ['Fuck. Me. ...That\'s not an offer, piggy, that\'s my *spine*.', 'grimace'], ['I landed on something. I think it was my dignity. It\'s wet.', 'eyeroll']],
  good: [['Holy *shit*, piggy! Again!', 'joy'], ['Hell yes! Who\'s the best? Wrong. It\'s me.', 'joy'], ['Oh, that was *filthy*. Do it again, slower.', 'wink'], ['If that didn\'t do anything for you, see a doctor.', 'smug']],
  wild: [['Suck it, gravity!', 'joy'], ['That was so stupid. I *fucking* loved it.', 'joy'], ['My mother told me never to do that with a stranger. She meant something else.', 'wink']],
  smashed: [['Get out of the way, you wooden bastard!', 'angry'], ['I\'ve got splinters in places I\'ll need *help* with.', 'smug'], ['Who puts a tree in a *forest*? Dickheads.', 'eyeroll']],
  shaved: [['Shit, shit, shit... Ha! I had it the whole time.', 'whoa'], ['That\'s the closest I\'ve been to wood in weeks.', 'wink'], ['It nearly had my knickers off! That\'s *my* job.', 'whoa']],
  flown: [['I had time up there to regret all of it. I didn\'t. Fuck it.', 'smug'], ['I nearly pissed myself. In a *good* way.', 'joy']],
  grinding: [['Grind now, apologise later. My whole twenties, planned.', 'smug'], ['Ooh, the vibrations. ...What? They\'re *structural*.', 'wink'], ['Down the middle, no hands, and don\'t you dare tell my mother.', 'wink']],
  fire: [['I\'m on fire and I look fucking *incredible*.', 'joy'], ['Harder! Faster! ...The *turns*, piggy. God.', 'joy']],
  last: [['Pull out! PULL OUT! ...Good. Good piggy.', 'whoa'], ['Cutting it that fine is how people end up with a family.', 'smug']],
  first: [['That\'s for having a stupid-ass hat.', 'smug'], ['Oh, relax. It\'s foreplay where I come from.', 'wink']],
  big: [['Eat shit! ...Politely.', 'fierce'], ['Look at the bastard *go*!', 'joy'], ['And tell the moon I said fuck you!', 'fierce']],
  skittles: [['Three idiots, one fist. That\'s just *efficient*.', 'smug'], ['Oh, shit, there were more behind him. *Lovely*.', 'joy']],
  old: [['Grandma swears worse than me. I\'ve never been so proud.', 'joy'], ['Ninety years old and takes a punch like a damn *champion*.', 'whoa']],
  dance: [['Hands where I can see them. ...No, lower. ...That\'s the *floor*, piggy.', 'wink'], ['I\'m not drunk. The floor\'s just really *into* me. It keeps coming closer.', 'joy'], ['Shake it like the rent\'s due!', 'joy']],
  booth: [['You, me, one candle, and a sofa nobody\'s cleaned since the eighties. Fuck, it\'s romantic.', 'smug'], ['Truth or dare? ...Truth? Coward. Drink.', 'wink'], ['You smell of wax and bad decisions. I\'m *into* it.', 'wink'], ['I\'ve been thrown out of better bars. I own this one, so now I throw *myself* out.', 'smug']],
  into: [['Rule one: no crying. Rule two: no puking on the dance floor. Rule three: I forgot. Drink.', 'joy'], ['It stinks of beer and regret down here. *Home*.', 'happy']],
};
/** While there is a good deal in her. */
export const TIPSY = {
  any: ['You\'re my best friend, piggy. All *three* of you.', 'I could do that jump. I could do *that* one. I could do that *cow*.', 'Who the hell is moving the village?', 'I love snow. It\'s just... it\'s so *there*, you know?', 'I\'m walking in a straight line. The street\'s an asshole.', 'I need a wee, a kebab and a fight. In that order.', 'Shhh. Shhhhh. I\'m being *so* quiet.', 'Somebody hold my hair. Not yet. *Soon*.', 'I\'m gonna call my ex. I haven\'t got one. I\'m gonna *get* one, and call him.'],
  // by how many she has had
  rounds: [['One. That\'s medicine.', 'happy'], ['Two! Now I\'m funny. Now I\'m so fucking *funny*.', 'joy'], ['Three. Did you know you\'ve got a really nice... wall?', 'wink'], ['Four! Everybody! I\'m the mayor! You\'re all *pardoned*!', 'joy'], ['Five. Watch this. I\'m going to close *one* eye, and...', 'content']],
  sober: [['Milk. It\'s like a hug from a cow. My head\'s coming back.', 'content'], ['Boo. Fine. Sensible.', 'eyeroll']],
  wake: [['...Where the hell are my gloves? Why am I wearing *two* hats? I\'m not wearing any hats.', 'grimace'], ['Don\'t shout. Don\'t *blink* so loud. Shit.', 'grimace'], ['Something died in my mouth and it had a good life.', 'grimace'], ['I remember the tractor. Was there a tractor? Please say there was a tractor.', 'whoa'], ['Never again. ...What time does it open?', 'smug']],
  end: ['Aaand she\'s gone.', 'The next morning'],
};
/** Grown-ups in the village, to her: one more each, by who they are, once they have said something decent first. */
export const FOLK = {
  baker: ['Up at four, on my feet till six, and my buns still get more action than I do.', ['They\'re very *firm*, though.', 'wink'], 'Get out of my bakery.'],
  barista: ['Man asked for something "hot, strong and full-bodied". I gave him my number. He wanted *coffee*, the bastard.', ['His loss. Give it to me.', 'smug']],
  porter: ['Room twelve broke the bed again, miss.', ['Honeymoon?', 'wink'], 'He\'s on his *own*, miss.'],
  patrol: ['We pulled a man off the glacier with no trousers. He wouldn\'t say. I didn\'t fucking ask.'],
  instructor: ['Knees apart, lean into it, and stop when you\'re told!', ['I\'ve heard that one. Not about *skiing*.', 'smug']],
  liftie: ['Couple got stuck on chair nine for an hour. When it came down they were engaged. And short a sock.', ['Get in there, chair nine.', 'joy']],
  tech: ['You want it waxed, buffed, or hot and quick?', ['Say that again, but at my board.', 'wink']],
  pink: ['I swear to God, one more snowball in my cleavage and I\'m moving to the beach.', ['Whoever threw it had *great* aim.', 'smug']],
  racer: ['Second. Fucking *second*. By a nose! He\'s got a massive nose!', ['Big nose, big... trophies.', 'smug']],
  dad: ['The kids are asleep, the wife\'s asleep, and I\'m drinking gin out of a ski boot. Don\'t judge me.', ['*Judge* you? Budge up.', 'joy']],
  violet: ['My ex is here. With a *ski instructor*. In MY hat.', ['Point at him. I\'ve got a fist and a free afternoon.', 'fierce']],
  orange: ['I got a tattoo last night. I can\'t see it. People keep laughing.', ['...It says "THIS WAY UP".', 'joy'], 'Shit.'],
  mint: ['I told him I like it slow and gentle. He bought me a *beginner\'s lift pass*.', ['Marry him or bury him.', 'smug']],
  grandpa: ['In my day we skied drunk, naked and uphill.', ['*Why* uphill?', 'whoa'], 'The pub was at the top, girl!'],
  grandma: ['Sixty years I\'ve been married. You know the secret? He\'s deaf, and I\'m a filthy old cow.', ['I want to be you.', 'hearts']],
  photographer: ['I shoot nudes. ...*Mountains*. Bare ones. Why does everybody leave at that point?', ['Work on your opening line.', 'smug']],
  post: ['You\'ve got a parcel. It\'s buzzing. I didn\'t shake it. Much.', ['It\'s a *drill*. ...It\'s for the lab. Give me the damn drill.', 'whoa']],
  woodsman: ['Been handling wood all day. My hands are ruined.', ['I\'m not even going to *try* with that one. It\'s perfect.', 'joy']],
  painter: ['I asked the woodsman to pose for me. He brought his own axe and no trousers. It\'s my best work.', ['Is it for sale?', 'smug']],
  shoveller: ['Shovel, shovel, shovel. You know what I shovel in summer? Shit. This is the *good* job.'],
  mum: ['I said I\'d have one glass of wine. I didn\'t say how big the bloody glass was.', ['That\'s a *vase*.', 'joy']],
  duchess: ['One doesn\'t get *drunk*, darling. One gets shit-faced in a very old castle.', ['Adopt me.', 'joy']],
  chef: ['It\'s the best damn sausage in the valley, and I don\'t care who sniggers.', ['I didn\'t say a word. It\'s a *big* sausage, though.', 'wink']],
  innkeeper: ['Thin walls, cheap beds, no refunds. Tell your friends to keep it down.', ['That wasn\'t my friends.', 'smug']],
};
/** About the state she is in. */
export const SEEN_DRUNK = [['Bloody hell. How many have you had?', ['Yes.', 'joy']], ['You\'re leaning.', ['*You\'re* leaning. The church is leaning. We\'re all leaning.', 'wink']], ['Somebody get the mayor a chair.', ['I\'ll have it on the rocks.', 'joy']], ['I can smell you from here.', ['That\'s *perfume*. It\'s forty per cent.', 'smug']], ['Go home, Lily. You\'re pissed.', ['You\'re ugly. And I\'ll be sober tomorrow.', 'smug']]];
/** When she runs into one of them. */
export const BUMPS = [['Watch it, asshole!', ['Watch *what*? I wasn\'t even looking.', 'smug']], ['Are you fucking *blind*?', ['No, just gorgeous. It throws people off.', 'wink']], ['Bloody hell, woman!', ['You\'re welcome.', 'smug']], ['Shit! My beer!', ['It\'s nine in the morning. ...Respect.', 'joy']]];
/** The regulars in the bar, to nobody. */
export const REGULARS = ['One more and then I\'m going home. I said that on *Tuesday*.', 'I love you, man. Who are you?', 'I can still feel my face. *Barkeeper!*', 'She left me for a snowplough driver. It\'s the bloody *lights*.', 'Whose trousers are these? They\'re *nice*.', 'I\'m not crying, I\'m *leaking*.', 'Hold my drink. No, hold it. No, give it back.', 'I could take a yeti. I could take a yeti to *dinner*.', 'This song\'s about me, you know. All of them are.', 'Shots! Who said shots? *I* said shots!', 'Don\'t let me text anybody. ...Too late.', 'The room\'s going round. I didn\'t *pay* for that.'];
export const VILLAGE = {
  oof: ['Ow! You absolute *bastard*!', 'What the fuck, Lily?!', 'My balls! ...My *snowballs*. I was carrying snowballs.', 'I think I shat a mitten.', 'That\'s it. I\'m drinking early.', 'Same time tomorrow? Christ.', 'You hit like my ex-wife. I miss her.'],
  counter: ['Oi! Dickhead! There\'s a *queue*!', 'Do that again and I\'m spitting in it.', 'I don\'t get paid enough for this shit.'],
  tough: ['Is that it? I\'ve had rougher *haircuts*, you little shit.', 'Come here and I\'ll shove this stick up your lift pass!', 'Bloody marvellous! Do the other side!'],
};
rude(IDLE, LILY.idle, TIPSY.any); rude(ANYTIME, LILY.anytime, TIPSY.any); rude(STARE, LILY.stare); rude(AWAY, LILY.away);
rude(SKETCHY, LILY.sketchy); rude(GOOD, LILY.good); rude(WILD_LANDED, LILY.wild); rude(SMASHED, LILY.smashed); rude(SHAVED, LILY.shaved); rude(FLOWN, LILY.flown); rude(GRINDING, LILY.grinding); rude(ON_FIRE, LILY.fire); rude(LAST_SECOND, LILY.last);
rude(PUNCH.first, LILY.first); rude(PUNCH.big, LILY.big); rude(PUNCH.skittles, LILY.skittles); rude(PUNCH.old, LILY.old); rude(OOF, VILLAGE.oof); rude(COUNTER, VILLAGE.counter); rude(TOUGH, VILLAGE.tough);
rude(BAR.in, LILY.into); rude(BAR.dance, LILY.dance); rude(BAR.booth, LILY.booth);
