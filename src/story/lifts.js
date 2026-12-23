/**
 * What is said on the way up, word for word from docs/STORY.md. Steps as in scenes.js, and `laugh`: she does; `look`: his eyes go to 'her', 'boots' or 'ahead'. `halt`: the lift stops, or goes on;
 * `pray`: his hands together; `faint`, `drip` (on his nose), `bounce`; `speaker`: she has the lift's microphone; `who`: somebody else says it.
 * Five choices each. What she asks next depends on the one just made, so every answer brings the rest of the ride with it.
 */
const her = (text, face = 'smug', more = {}) => ({ say: [text, face], look: 'her', ...more }), laughs = (text, face = 'joy') => her(text, face, { laugh: true }), he = (reply) => ({ reply: reply.replace(/\*/g, '') });
/** `list`: for every choice what she opens it with after an A and after a B (or several steps), and his two answers: [his words, or { text, act } for something he does; what follows]. */
function ride(list, i = 0, last = 'a', made = new Map()) {
  if (i === list.length) return [];
  const key = i + last; if (made.has(key)) return made.get(key);
  const { ask, a, b } = list[i][last] ?? list[i].a, on = (o, way) => ({ ...(typeof o[0] === 'string' ? { text: o[0] } : o[0]), then: [...o.slice(1), ...ride(list, i + 1, way, made)] });
  const steps = [...[ask].flat(), { ask: [on(a, 'a'), on(b, 'b')] }]; made.set(key, steps); return steps;
}

export const LIFTS = [
  {
    id: 'lift1', name: 'The lift up Snowdrop', where: 'lift', run: 'green', from: 1,
    play: ride([
      { a: {
        ask: her('First time? I\'ll be gentle. That\'s a lie, but it relaxes people.'),
        a: ['I\'ve done this loads.', her('With *other people*, or just on your own?')],
        b: ['Please don\'t be gentle.', laughs('Oh, I *like* you. Nine seconds and you\'re already mine.')],
      } },
      { a: {
        ask: her('How long do you usually last?'),
        a: ['On a slope? Ages!', her('Your voice just cracked.', 'happy')],
        b: ['Two minutes.', her('And you *said* that. Out loud. To a woman.', 'eyeroll')],
      }, b: {
        ask: her('Do you beg everyone, or am I special?'),
        a: ['I wasn\'t begging!', her('Your hands are *clasped*.')],
        b: ['I also begged the bus driver.', her('Did it work?', 'happy'), he('No.'), her('No. It wouldn\'t.'),
          he('I\'d eat soup out of your boot.'), laughs('What *flavour*?'), { look: 'boots', cut: true, rest: 0.9 }, he('Boot.')],
      } },
      { a: {
        ask: her('Rule one. I\'m on top.'),
        a: ['What if I want to be on top?', her('You\'d get *vertigo*.')],
        b: ['Oh, thank God.', laughs('Most men argue for a week. Come here, your hat\'s crooked.', 'happy'), { pat: true, rest: 1 }],
      }, b: {
        ask: her('Rule one. You don\'t finish until I say.'),
        a: ['I\'ve got great control.', her('You cried at a yoghurt advert.', 'eyeroll')],
        b: ['What if I already have?', her('...The *slope*, piggy. Tell me you meant the slope.', 'whoa'),
          he('I\'d lick this lift clean if you sat on it once.'), her('I\'ve sat on *all* of them, piggy.'), he('...I\'ll need the week off.')],
      } },
      { a: {
        ask: her('Grip the bar. Not like that. Have you never held one?', 'eyeroll'),
        a: ['Mine\'s different.', her('Smaller?')],
        b: ['Only my own.', her('I walked into that. I\'m going to go and *lie down*.', 'grimace')],
      }, b: {
        ask: her('When did somebody last touch you?'),
        a: ['Recently!', her('The dentist doesn\'t count.', 'eyeroll')],
        b: ['The dentist.', her('And you *enjoyed* it, didn\'t you?', 'happy'), he('He was very thorough.'),
          he('If you spat in my coffee, I\'d ask for a large.'), laughs('*Large!* Oh, you\'re staying.')],
      } },
      { a: {
        ask: { ...her('Bend your knees, loosen your hips and stop thinking about your mother.'), look: 'ahead' },
        a: ['I wasn\'t!', her('You are now.')],
        b: ['How did you know?', her('It\'s written all over you.', 'happy')],
      }, b: {
        ask: her('You\'re shaking.', 'happy'),
        a: ['It\'s cold.', her('It\'s *sunny*.', 'eyeroll')],
        b: ['Your knee touched mine.', laughs('Through *four layers*, piggy.')],
      } },
    ]),
  },
  {
    id: 'lift2', name: 'The lift up Long Shadow', where: 'lift', run: 'blue', from: 2,
    play: ride([
      { a: {
        ask: her('Did you wax it like I showed you?'),
        a: ['Obviously. Like a pro.', her('A pro gets *paid*. You do it alone in the dark.')],
        b: ['Three times. I couldn\'t stop.', laughs('I know. I turned my music down to listen.', 'smug')],
      } },
      { a: {
        ask: her('Show me the motion.'),
        a: [{ text: 'Show her', act: true }, { look: 'ahead', shake: true, rest: 1.5 }, her('That\'s far too *practised*.', 'whoa')],
        b: ['I\'m shy.', her('You weren\'t shy at 2 a.m., when you were *humming*.')],
      }, b: {
        ask: her('Were you thinking about the board?'),
        a: ['Yes!', her('You said *my name*. To a plank.', 'eyeroll')],
        b: ['I was thinking about your boots.', her('Left or right?', 'happy'), { look: 'boots', cut: true, rest: 0.9 }, he('...Left.'), her('*Interesting*.'),
          he('I\'d brush my teeth with your toothbrush.'), her('I *wondered* why it was wet.', 'whoa')],
      } },
      { a: {
        ask: her('Stiff or soft today?'),
        a: ['Stiff.', her('Says who? Have you got a *witness*?')],
        b: ['Soft. It\'s the cold.', her('It\'s always the cold with you.', 'eyeroll')],
      }, b: {
        ask: her('What would you give for my old socks?'),
        a: ['That\'s disgusting.', her('You\'ve got your wallet out.')],
        b: ['How old?', her('I was *joking*.', 'whoa'), he('So was I.'), her('You weren\'t.'),
          he('I\'d chew your gum when you\'re done.'), her('I know. Open.', 'smug'), { look: 'her', rest: 3 }, her('Mouth stays open until I\'ve decided.'), { look: 'ahead', rest: 3.6 }, her('...There. No bubbles. You haven\'t earned bubbles.')],
      } },
      { a: {
        ask: her('Has anyone ever finished a run with you and said \'wow\'?'),
        a: ['Yes!', her('Was it \'wow, already\'?')],
        b: ['Someone said \'oh\'.', her('Oh, piggy. *Oh*.', 'grimace')],
      }, b: {
        ask: her('Compliment me. Make it filthy.'),
        a: ['You\'re... well shaped.', her('Like a *vase*?', 'eyeroll')],
        b: ['I\'d drink your bathwater.', her('It\'s four pounds a cup. Grandma\'s already on the list.'), he('I\'ve got a loyalty card.'), laughs('Your tenth one\'s free.')],
      } },
      { a: {
        ask: { ...her('It\'s long, it\'s slow and you\'ll have to work for it.'), look: 'ahead' },
        a: ['I\'m ready.', her('You\'ve started without me. Your helmet\'s on backwards.', 'eyeroll')],
        b: ['Will you talk me through it?', her('In *what* voice?')],
      }, b: {
        ask: her('If you behave, I\'ll step on you at the bottom.', 'happy'),
        a: ['I don\'t want that!', her('Then why are you leaning *forward*?')],
        b: ['With both feet?', laughs('Greedy. ...Fine. *Both*. You\'ve earned it.')],
      } },
    ]),
  },
  {
    id: 'lift3', name: 'The lift up The Icebox', where: 'lift', run: 'black', from: 3,
    play: ride([
      { a: {
        ask: [he('It looks really hard.'), her('That makes one of you.')],
        a: ['Hey!', her('Shh. It\'s not your *fault*. It\'s just your *body*.', 'happy')],
        b: ['That\'s fair.', laughs('No fight at all? God, you\'re *restful*.')],
      } },
      { a: {
        ask: her('Why do you think I hired you?'),
        a: ['My talent.', { laugh: true, look: 'her', rest: 1.2 }, { laugh: true, rest: 1.3 }, { laugh: true, rest: 1.2 }, { laugh: true, rest: 1.3 }, her('I nearly wet myself. *Nearly*. Don\'t look hopeful.', 'joy')],
        b: ['My body?', her('I hired you *despite* it.')],
      }, b: {
        ask: her('You thanked me for standing on your foot at the interview.'),
        a: ['I was being polite.', her('You *moaned*.')],
        b: ['Best day of my life.', her('...That\'s the saddest thing I\'ve ever heard. Do you want the other foot?', 'whoa'),
          he('I\'d wear your sweaty socks as a scarf.'), her('They\'re on the radiator. Go *mad*.')],
      } },
      { a: {
        ask: her('Who was your last girlfriend?'),
        a: ['You wouldn\'t know her.', her('Would *she*?')],
        b: ['She was a pillow.', her('And she still left?', 'whoa'), he('...I got a new duvet set.'), her('Oh, that\'s *bleak*.', 'grimace')],
      }, b: {
        ask: her('What did you do with that shoe?'),
        a: ['Nothing!', her('It\'s in a *frame*. I\'ve been in your room.')],
        b: ['I sleep with it.', her('\'With it\' or \'*with* it\'?', 'whoa'), he('What\'s the difference?'), her('Get *help*.', 'eyeroll'),
          he('I\'d warm up your toilet seat every morning.'), her('...Seven o\'clock. Don\'t be late.')],
      } },
      { a: {
        ask: her('If I gave you one night to impress me, what would you do?'),
        a: ['I\'d blow your mind.', her('You\'d blow the *fuse*.')],
        b: ['Cry, mostly.', her('Before or *during*?')],
      }, b: {
        ask: her('I could sell you, you know.'),
        a: ['You wouldn\'t get much.', her('I got *offered* a sandwich. I\'m thinking about it.')],
        b: ['Would you visit?', her('I\'d visit the *sandwich*.'), he('I\'d let you use my tongue as a doormat.'), laughs('Would it say *Welcome*?'), he('It\'d say *Please*.')],
      } },
      { a: {
        ask: { ...her('Go in hard, don\'t stop, and if you slip out, get straight back in.'), look: 'ahead' },
        a: ['I know how it works.', her('In *theory*.', 'eyeroll')],
        b: ['What if it\'s over too quickly?', her('Then I\'ll say what everyone says. \'It\'s *fine*.\'')],
      }, b: {
        ask: her('You\'ll end up on your back, sore and crying.', 'happy'),
        a: ['Not this time.', her('I meant *afterwards*, when I tell the village.')],
        b: ['Promise?', her('...I need a new assistant.', 'whoa')],
      } },
    ]),
  },
  {
    id: 'lift4', name: 'The lift up Harold\'s Leap', where: 'lift', run: 'harold', from: 4,
    play: ride([
      { a: {
        ask: [{ look: 'ahead', rest: 1.2 }, { halt: true, rest: 2.2 }, her('It starts when I hear it.')],
        a: ['I\'ve got some self-respect.', her('Where? Turn out your pockets.')],
        b: ['Yes, mommy.', laughs('And I hadn\'t even *asked*. Who\'s my good piggy?')],
      } },
      { a: {
        ask: her('I can wait. I\'ve left men hanging for *much* longer.'),
        a: ['I\'m not like them.', her('No. They had *stamina*.')],
        b: ['How much longer?', her('Why have you got a *notebook*?', 'whoa')],
      }, b: {
        ask: her('Again. Like you\'re in church.'),
        a: ['That\'s blasphemy!', her('So is your browser history.')],
        b: [{ text: 'Put your hands together', act: true }, { pray: true, look: 'ahead', rest: 0.9 }, he('Our mommy, who art in the lab...'), her('*Oh my God*.', 'whoa'), he('Hallowed be thy boots.'), laughs('Do NOT stop.'), { pray: false, rest: 0.4 }],
      } },
      { a: {
        ask: her('Whisper it, and nobody needs to know.', 'happy'),
        a: ['...mommy.', { speaker: true, rest: 0.8 }, her('Did everyone GET that?', 'joy')],
        b: ['Can I shout it?', her('Can you *what*?', 'whoa')],
      }, b: {
        ask: her('Say it to the people behind us.'),
        a: ['There\'s a priest!', her('He\'s heard worse. He\'s met *Harold*.')],
        b: ['SHE\'S MY MOMMY!', { look: 'ahead', rest: 2.4 }, { say: ['...Good for you, son.', null], who: 'The priest' },
          he('I\'d be your ashtray.'), her('I don\'t smoke.', 'eyeroll'), he('You could *start*.')],
      } },
      { a: {
        ask: her('What do good piggies get?'),
        a: ['Paid?', her('*Spanked* or *ignored*. Pick one.')],
        b: ['Whatever they\'re given.', her('I didn\'t even teach you that. You came with it *installed*.', 'happy')],
      }, b: {
        ask: her('Tell me what you are.'),
        a: ['A grown man.', her('Say it without your *lip* wobbling.')],
        b: ['Your worthless little piggy.', her('You\'ve got that on a *mug*, haven\'t you?', 'whoa'), he('...It\'s dishwasher safe.'),
          he('I\'d sell my kidney for your used napkin.'), her('You already *have* my napkin.', 'eyeroll'), he('I\'d sell the other one for a second.')],
      } },
      { a: {
        ask: { ...her('Right. Big jump, long way down, brace yourself.'), halt: false, look: 'ahead' },
        a: ['I\'ve had bigger.', her('You\'ve *had* bigger? Tell me everything.', 'whoa')],
        b: ['Will you catch me?', her('I\'ll *film* you.', 'happy')],
      }, b: {
        ask: { ...her('I\'m starting the lift. You can let go of my leg.'), halt: false },
        a: ['I wasn\'t holding it!', her('There\'s a *dent*.')],
        b: ['Five more minutes?', { pat: true, rest: 1 }, her('Three. And stop *sniffing* it.', 'happy'),
          he('I\'d let you ride me to work.'), laughs('Have you got the back for it?'), he('I\'ve been doing *exercises*.')],
      } },
    ]),
  },
  {
    id: 'lift5', name: 'The lift up The Washboard', where: 'lift', run: 'washboard', from: 5,
    play: ride([
      { a: {
        ask: her('Hold my drink. Hold my gloves. Hold your breath.'),
        a: ['And who holds *me*?', her('Statistically? *Nobody*.')],
        b: [{ text: 'Hold it until you faint', act: true }, { look: 'ahead', rest: 1.6 }, { faint: true, rest: 3.4 }, laughs('You went down *beautifully*. Didn\'t spill a drop.'),
          he('I\'d sniff your boots to guess where you\'d been.'), her('Go on, then.'), { look: 'boots', cut: true, rest: 1.3 }, he('...Bakery. Lift. Bakery *again*.'), her('That\'s *incredible*. And *awful*.', 'whoa')],
      } },
      { a: {
        ask: her('Would you like a cuddle?', 'happy'),
        a: ['No.', her('There\'s a *tear* on your goggles. On the *inside*.')],
        b: ['Yes, please.', her('Ask the goat.')],
      }, b: {
        ask: her('What would you do to be my chair?'),
        a: ['I\'d never!', her('You\'re already on all *fours*.')],
        b: ['I\'ve been practising.', her('With *whom*?', 'whoa'), he('Grandma.'), her('She said you were *wobbly*.', 'eyeroll'),
          he('I\'d be your bike seat.'), her('I haven\'t *got* a bike.', 'eyeroll'), he('I\'ll buy you a bike.')],
      } },
      { a: {
        ask: { ...her('It\'s bouncy and rough, and it goes on for ages. Everything you\'re not.'), look: 'ahead' },
        a: ['I can be rough!', her('You apologised to a *door*.', 'eyeroll')],
        b: ['I can be bouncy.', { ...her('Please don\'t show me. *Please* don\'t... he\'s showing me.', 'grimace'), bounce: true }],
      }, b: {
        ask: her('Rate me out of ten.'),
        a: ['Nine.', her('Walk home.', 'eyeroll')],
        b: ['Numbers aren\'t good enough for you.', her('You\'ve got a *tattoo* of me, haven\'t you?', 'whoa'), he('It\'s temporary.'), her('Is it?'), he('...It was meant to be.'),
          he('I\'d drink your sweat after a run.'), her('I know you would. *Earn* it.'), he('How?'), her('Carry my board up, my bag down, and me over the puddles. *Then* I wring out the headband.'), { drip: true, rest: 1.7 }, her('That one was free. The next one costs.', 'happy')],
      } },
      { a: {
        ask: her('Do you want to know what the porter said about you?'),
        a: ['I don\'t care.', her('He said your room is very *quiet*. Every night. *Tragically* quiet.')],
        b: ['Was it nice?', her('He thought you were a *monk*.', 'happy')],
      }, b: {
        ask: her('I might get a second piggy.'),
        a: ['Good!', her('You\'re hyperventilating.')],
        b: ['I can share.', her('You\'d be the one *watching*, piggy.'), he('...I can watch.'), { laugh: true, look: 'her', rest: 1.1 }, { laugh: true, rest: 1.3 }, { laugh: true, rest: 1.6 }, her('No second piggy. Nobody could follow *you*.', 'joy')],
      } },
      { a: {
        ask: { ...her('You\'ll be sore in places you didn\'t know you had.'), look: 'ahead' },
        a: ['I know all my places.', her('You *would*. You\'ve had the time.')],
        b: ['Will you rub them?', her('With my *boot*.')],
      }, b: {
        ask: her('If you fall, what do you save?'),
        a: ['Myself.', her('*Bad* piggy.', 'eyeroll'), he('...Your drink, sorry, your drink, I panicked.')],
        b: ['Your drink. Then your gloves. Then your other glove.', her('And you?'), he('Who?'), laughs('*Perfect*.')],
      } },
    ]),
  },
];
