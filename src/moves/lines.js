/** What Lily says with the new moves, and what the rivals say to her. The words are docs/STORY.md's. */
export const TEACH = {
  switch: [['Turn round. No, not you. *Me*. ...Now I\'m going down backwards. Don\'t stare.', 'smug'], ['See? I go both ways. ...On a *board*, piggy.', 'wink']],
  flow: [['See that line under your points? You\'ve been getting me all worked up. Let it out.', 'smug'], ['Mm. That\'s better out than in.', 'joy']],
  bank: [['Knowing when to stop, piggy. It\'s a skill. You wouldn\'t know.', 'smug'], ['Oh, you *can* pull out in time. From now on it matters.', 'wink']],
  bounce: [['That treetop looks soft. Jump on it. Trust me.', 'happy'], ['Told you. Everything\'s a trampoline if you\'re rude enough.', 'joy']],
  toss: [['Snowballs. While riding. Two of those boards, please, in the middle.', 'happy'], ['Balls on target. There\'s hope for you.', 'wink']],
  hands: [['Lean me over. Further. Until I can touch the snow.', 'smug'], ['One hand on the ground and I\'m still better than you.', 'smug']],
  dare: [['New game. I say it, you do it. Quickly.', 'smug'], ['You do as you\'re told *so* nicely.', 'happy']],
  slam: [['Go up high. Then drop me. *Hard*.', 'smug'], ['The whole hill felt that one. You\'re welcome, hill.', 'joy']],
  wall: [['See that wall with the red stripes? Up against it. Now.', 'smug'], ['Up against the wall on the first try. *Well*.', 'wink']],
  beat: [['Hear that? The gates do as well. In on the beat, piggy.', 'happy'], ['Good rhythm. I\'ll remember that.', 'wink']],
  hook: [['I made a hook. Don\'t ask what it was for. Throw it at a tree.', 'smug'], ['Hooked. And you didn\'t even buy me a drink.', 'smug']],
  plant: [['Up that jump, and stop at the top. On one hand. Because I *can*.', 'smug'], ['Upside down and my hair is still perfect. Say it.', 'smug']],
  rival: [['Somebody\'s behind us. I don\'t *like* people behind us.', 'whoa'], ['Bye! ...Did you see their *face*?', 'joy']],
  lily: [['Fill that line right up. Then press the button and hold on to something.', 'smug'], ['That was *me*, piggy. All of me. For ten whole seconds.', 'joy']],
};
export const DARED = [['I dare you.', 'smug'], ['Go on, then. Impress me.', 'smug'], ['*Now*, piggy.', 'smug'], ['You won\'t. You *won\'t*.', 'wink'], ['Quick, while nobody\'s looking.', 'wink'], ['Do it and I\'ll be nice to you. For a *minute*.', 'smug']];
export const DID = [['Good piggy. *Very* good piggy.', 'happy'], ['Ooh. You actually did it.', 'whoa'], ['Again! ...Not now. Later. When I say.', 'joy'], ['Fine. I\'m a little bit impressed. A *little*.', 'eyeroll']];
export const MISSED = [['Too slow. I\'ve gone off it now.', 'eyeroll'], ['That\'s what I get for asking nicely.', 'bored'], ['We\'ll tell people you tried.', 'smug'], ['Forgot how? Happens to a lot of players, I hear.', 'smug']];
/** Lily to whoever turned up: when they do, when she shoves them, when she wins and when she does not. */
export const RIVAL = {
  in: { race: [['A race? Aw. I\'ll wave when I\'m done.', 'smug'], ['First one down gets to be on top. ...Of the *list*.', 'wink'], ['Hope you like the view. It\'s my back.', 'smug']], battle: [['Show me yours. Then I\'ll make you sorry you did.', 'smug'], ['Tricks? With *me*? In *those* trousers?', 'eyeroll']] },
  shove: [['Oops. Was that your *whole* side?', 'smug'], ['Mind your elbows. I don\'t mind mine.', 'joy'], ['Personal space, sweetie. It\'s *mine*.', 'smug']],
  won: [['And *that\'s* what second place looks like. Wave, piggy.', 'joy'], ['Don\'t cry. It freezes.', 'smug'], ['I finished first and I\'m not even *sorry*.', 'wink']],
  lost: [['I let them win. It\'s charity.', 'eyeroll'], ['We don\'t talk about this. *Ever*.', 'angry'], ['My board was cold. And you steer like soup.', 'grimace']],
};
/** And they to her, over their heads as it were: { id: { in, shoved, won, lost } }, short, on the card. */
export const THEY = {
  teal: { race: 'Bottom of the hill. Loser buys cocoa.', battle: 'Bet I\'ve got more tricks than you.', shoved: 'Hey! ...Do that again.', won: 'You\'re buying.', lost: 'Worth it. For the view.' },
  violet: { race: 'Race you. Try to keep up, princess.', battle: 'My tricks are longer than your legs.', shoved: 'Oh, it\'s *that* kind of race.', won: 'Bye, princess.', lost: 'Again. Tomorrow. Without the elbows.' },
  racer: { race: 'I shaved my skis for this. And I came on a board.', battle: 'Tricks aren\'t timed. How do I lose?', shoved: 'That\'s two hundredths!', won: 'New record. Obviously.', lost: 'I had wind. I always have wind.' },
};
export const NAMED = { teal: 'The man in teal', violet: 'The woman in violet', racer: 'The racer' };
export const MOVES_SAY = {
  lily: [['Lily Mode. That\'s *me*, but more.', 'joy'], ['Hold on to something. Not *that*.', 'wink'], ['Everybody out of the way, I\'m having a *moment*.', 'angry']], over: [['...I need a minute.', 'content'], ['Again. In a bit. Water first.', 'drawl']],
  bounce: [['Boing. Again.', 'joy'], ['That tree had it coming.', 'smug']], wall: [['Banging the walls already? It\'s not even dark.', 'smug'], ['Don\'t mind me, I\'m just going up the wall.', 'joy']], slam: [['I like it when the ground shakes.', 'smug'], ['Down *hard*. Just how I taught you.', 'wink']],
  hook: [['Swinging. At *my* age.', 'joy']], plant: [['One hand. No spotter. No *underthings* showing. Pro.', 'smug']], whole: [['Every single beat. You *do* have rhythm.', 'joy']], lost: [['All of it. *Gone*. You should\'ve stopped, piggy.', 'angry'], ['Greedy. I like greedy. I don\'t like *that*.', 'eyeroll']],
};
