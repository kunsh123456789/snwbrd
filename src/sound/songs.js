/** What is in the jukebox: each a file beside the game, fetched only when it is played. `hers`: what Lily says when it comes on, once; or a list of such lines, a new one each time it comes on, until she has said them all. `level` evens out how loud they are; a long one is in `parts`, cut where it is quiet. Where they are from: files/CREDITS.md */
export const SONGS = [
  { id: 'canye', name: 'Can ye', by: 'your record', level: 0.98, url: new URL('../../assets/audio/jukebox/can-ye.mp3', import.meta.url).href, cover: new URL('../../assets/covers/canye.webp', import.meta.url).href, hers: [
    ['Can *ye*? Piggy, I can. All night. It\'s fifteen minutes long.', 'wink', 'Flip'],
    ['Can ye pass me the pliers? No? Then just sit there and look nice.', 'smug', 'Talk'],
    ['Whatever the question was, piggy, the answer\'s yes. Ask me again slower.', 'wink', 'Think'],
    ['Fifteen minutes. That\'s one board waxed, or one of you distracted.', 'smug', 'Flip'],
  ] },
  { id: 'release', name: 'Release My Friend', by: 'your record', level: 0.79, url: new URL('../../assets/audio/jukebox/release-my-friend.mp3', import.meta.url).href, cover: new URL('../../assets/covers/release.webp', import.meta.url).href, hers: [
    ['I let him out of the basement for lunch. Isn\'t that enough?', 'smug', 'Talk'],
    ['Release him? He\'s got a blanket, a bucket and my best conversation.', 'eyeroll', 'Talk'],
    ['It\'s a very moving song. He sings along, down there. You can hear him in the pipes.', 'content', 'Think'],
    ['If he goes, somebody has to take his place. ...Why have you stopped nodding?', 'smug', 'Point'],
  ] },
  { id: 'tree', name: 'Below a Tree', by: 'your record', level: 0.51, url: new URL('../../assets/audio/jukebox/below-a-tree.mp3', import.meta.url).href, cover: new URL('../../assets/covers/tree.webp', import.meta.url).href, hers: [
    ['Below a tree. Best place to be unwrapped.', 'wink', 'Flip'],
    ['Mind the needles. I\'ve found them in places I won\'t draw for you.', 'grimace', 'Worry'],
    ['You\'ve been below every tree on this mountain. Head first, mostly.', 'smug', 'Point'],
    ['Lie down under it and look up. It\'s nice. I\'ll shove over.', 'content', 'Think'],
  ] },
  { id: 'home', name: 'Bring me home 4 Christmas', by: 'your record', level: 0.54, url: new URL('../../assets/audio/jukebox/bring-me-home.mp3', import.meta.url).href, cover: new URL('../../assets/covers/home.jpg', import.meta.url).href, hers: [
    ['Bring me home for Christmas? I\'m house-trained. Mostly.', 'smug', 'Talk'],
    ['Whose home, though? You live here. I\'ve moved your toothbrush.', 'smug', 'Think'],
    ['I come with a toolbox and three warnings. Think it over.', 'wink', 'Talk'],
    ['Your mother would love me. I\'d fix her oven. It\'d fly.', 'joy', 'Flip'],
  ] },
  { id: 'coldman', name: 'Coldman', by: 'your record', level: 0.54, url: new URL('../../assets/audio/jukebox/coldman.mp3', import.meta.url).href, cover: new URL('../../assets/covers/coldman.webp', import.meta.url).href, hers: [
    ['Coldman. I could fix him. I\'ve got a fire and two hands.', 'wink', 'Think'],
    ['Cold hands, cold feet, no complaints. He\'s ahead of you already.', 'smug', 'Flip'],
    ['I built a cold man once. He melted on the rug. We don\'t discuss it.', 'grimace', 'Worry'],
    ['Warm him up slowly, from the outside in. I\'ve read the manual. I *wrote* the manual.', 'smug', 'Talk'],
  ] },
  { id: 'merry', name: 'I wish you a merry Christmas', by: 'your record', level: 0.55, url: new URL('../../assets/audio/jukebox/merry-christmas.mp3', import.meta.url).href, cover: new URL('../../assets/covers/merry.webp', import.meta.url).href, hers: [
    ['You wish me a merry Christmas? Then stay for it.', 'happy', 'Talk'],
    ['It\'s merry. I\'m merry. Look at my face. This is it.', 'eyeroll', 'Talk'],
    ['And a happy new year. I\'ve got plans for it. You\'re in most of them.', 'wink', 'Think'],
    ['Bring me some figgy pudding and I\'ll tell you what\'s under the coat.', 'wink', 'Flip'],
  ] },
  { id: 'wonderful', name: 'One of the most wonderful times of the year', by: 'your record', level: 0.78, url: new URL('../../assets/audio/jukebox/wonderful-times.mp3', import.meta.url).href, cover: new URL('../../assets/covers/wonderful.webp', import.meta.url).href, hers: [
    ['*One of*. The other one was you, on that sofa, last Tuesday.', 'wink', 'Talk'],
    ['I keep a list of the wonderful times. You\'re catching up with the soldering iron.', 'smug', 'Point'],
    ['Snow outside, fire inside, you in the middle, thawing. It *is* quite wonderful.', 'content', 'Think'],
    ['Top five, easily. Ask me about number three. Closer to the fire.', 'wink', 'Talk'],
  ] },
  { id: 'speak', name: 'Santa speak to me', by: 'your record', level: 0.51, url: new URL('../../assets/audio/jukebox/santa-speak.mp3', import.meta.url).href, cover: new URL('../../assets/covers/speak.webp', import.meta.url).href, hers: [
    ['Santa won\'t speak to me. Not since the list incident.', 'smug', 'Talk'],
    ['I left him a mince pie and a drawing. He sent the drawing back. Corrected.', 'eyeroll', 'Talk'],
    ['Talk to me, Santa. Piggy here only grunts before noon.', 'smug', 'Flip'],
    ['If he does speak, tell him the sleigh parts were *found*.', 'grimace', 'Worry'],
  ] },
  { id: 'hear', name: 'Santa, you should hear me', by: 'your record', level: 0.37, url: new URL('../../assets/audio/jukebox/santa-hear.mp3', import.meta.url).href, cover: new URL('../../assets/covers/hear.webp', import.meta.url).href, hers: [
    ['He *should* hear me. The neighbours have.', 'smug', 'Flip'],
    ['Turn it up. He\'s old, and I\'ve got a lot to ask for.', 'joy', 'Flip'],
    ['I\'ve been good. I\'ve been *very* good. There were witnesses.', 'wink', 'Flip'],
    ['Dear Santa: longer evenings, thinner walls. No. Thicker. Thicker walls.', 'wink', 'Think'],
  ] },
  { id: 'second', name: 'Second to Last Christmas', by: 'your record', level: 0.67, url: new URL('../../assets/audio/jukebox/second-to-last-christmas.mp3', import.meta.url).href, cover: new URL('../../assets/covers/second.webp', import.meta.url).href, hers: [
    ['Second to last? So there\'s one more after it. Clear your diary.', 'wink', 'Talk'],
    ['I counted. The last one was good. The one before it, I had you to unwrap.', 'wink', 'Flip'],
    ['Imagine coming *second to last*. I always let you go first.', 'smug', 'Talk'],
    ['It isn\'t about losing somebody. It\'s about bad counting. I respect that.', 'content', 'Think']
  ] },
  { id: 'breath', name: 'Every Breath I Take', by: 'your record', level: 0.86, url: new URL('../../assets/audio/jukebox/every-breath.mp3', import.meta.url).href, cover: new URL('../../assets/covers/breath.webp', import.meta.url).href, hers: [
    ['Every breath *I* take. Finally, one about me.', 'smug', 'Point'],
    ['You breathe in when I walk past. I\'ve got it on a graph.', 'wink', 'Think'],
    ['It\'s only creepy if somebody else is counting. I count my own.', 'smug', 'Think'],
    ['Cold air, short breaths. Must be the altitude. Must be.', 'wink', 'Talk']
  ] },
  { id: 'aluminum', name: 'Aluminum Man', by: 'your record', level: 0.89, url: new URL('../../assets/audio/jukebox/aluminum-man.mp3', import.meta.url).href, cover: new URL('../../assets/covers/aluminum.webp', import.meta.url).href, hers: [
    ['Aluminum Man. Light, shiny, and dents if I sit on him.', 'wink', 'Talk'],
    ['Two point seven grams per cubic centimetre. I\'ve had heavier men on this bench.', 'smug', 'Flip'],
    ['Couldn\'t afford iron. I like him already. He\'s got our budget.', 'happy', 'Talk'],
    ['He won\'t rust when he gets wet. That\'s the first thing I ask.', 'wink', 'Flip']
  ] },
  { id: 'stay', name: 'Should I stay or keep staying', by: 'your record', level: 1.03, url: new URL('../../assets/audio/jukebox/should-i-stay.mp3', import.meta.url).href, cover: new URL('../../assets/covers/stay.webp', import.meta.url).href, hers: [
    ['Stay, or keep staying. I wrote the question. There\'s no third box.', 'smug', 'Point'],
    ['The door\'s not even locked. I just like that you never check.', 'smug', 'Think'],
    ['Both answers end with you on that sofa. I ran it twice.', 'smug', 'Talk'],
    ['Keep staying. ...That was the song. I was only reading it out.', 'content', 'Think']
  ] },
  { id: 'weed', name: 'Pass the weed', by: 'your record', level: 1.49, url: new URL('../../assets/audio/jukebox/pass-the-weed.mp3', import.meta.url).href, cover: new URL('../../assets/covers/weed.webp', import.meta.url).href, hers: [
    ['Pass it? It\'s a *fern*, piggy. It\'s holding the shelf together.', 'eyeroll', 'Talk'],
    ['This one makes the crisps vanish. I\'ve got no other theory.', 'smug', 'Think'],
    ['Everything\'s slower. Either it\'s the song or time\'s broken again.', 'content', 'Think'],
    ['Not near the burner. Not after the last assistant\'s eyebrows.', 'grimace', 'Worry']
  ] },
  { id: 'baby', name: 'Baby please come home', by: 'your record', level: 0.52, url: new URL('../../assets/audio/jukebox/baby-come-home.mp3', import.meta.url).href, cover: new URL('../../assets/covers/baby.webp', import.meta.url).href, hers: [
    ['You come home every night. With snow in your boots, but you come.', 'happy', 'Talk'],
    ['He says please. *You* never say please. We\'ll work on it.', 'smug', 'Flip'],
    ['If you\'re not back by dark I put this on and open a window.', 'content', 'Think'],
    ['Come home, wipe your feet, take the rest off by the fire.', 'wink', 'Flip']
  ] },
  { id: 'white', name: 'Back in White', by: 'your record', level: 0.51, url: new URL('../../assets/audio/jukebox/back-in-white.mp3', import.meta.url).href, cover: new URL('../../assets/covers/white.webp', import.meta.url).href, hers: [
    ['Back in white. That\'s you after every single jump. Face first.', 'smug', 'Point'],
    ['I look good in white. The lab coat hides nothing I want hidden.', 'wink', 'Flip'],
    ['Turn it up! I want an avalanche to complain about us.', 'joy', 'Flip'],
    ['White\'s a brave colour round here. Ask the sofa.', 'smug', 'Talk']
  ] },
  { id: 'call', name: 'Call Me (Lily)', by: 'your record', level: 0.56, url: new URL('../../assets/audio/jukebox/call-me-lily.mp3', import.meta.url).href, cover: new URL('../../assets/covers/call.webp', import.meta.url).href, hers: [
    ['It\'s got my name in brackets. That\'s where I keep the good parts.', 'wink', 'Flip'],
    ['Call me. Shout, really. The phone\'s been a lamp since March.', 'happy', 'Talk'],
    ['You could call me anything. I\'d still know which one of us is in charge.', 'smug', 'Flip'],
    ['I\'d pick up on the first ring and pretend it was the fifth.', 'content', 'Think']
  ] },
  { id: 'comeon', name: 'Come On Lily', by: 'your record', level: 0.65, url: new URL('../../assets/audio/jukebox/come-on-lily.mp3', import.meta.url).href, cover: new URL('../../assets/covers/comeon.webp', import.meta.url).href, hers: [
    ['Come on, Lily? Ask nicely and give me a minute.', 'wink', 'Flip'],
    ['A whole song begging me. This is the best present you\'ve brought in.', 'joy', 'Flip'],
    ['I\'m *coming*. I was getting my boots on. What did you think?', 'smug', 'Flip'],
    ['Everybody\'s in such a hurry with me. Slow down. Do it properly.', 'wink', 'Talk']
  ] },
  { id: 'bemine', name: 'Be My Baby', by: 'your record', level: 0.52, url: new URL('../../assets/audio/jukebox/be-my-baby.mp3', import.meta.url).href, cover: new URL('../../assets/covers/bemine.webp', import.meta.url).href, hers: [
    ['Be yours? I\'ve already sewn my name in your coat. Catch up.', 'smug', 'Talk'],
    ['Nobody\'s asked me that nicely since the toaster.', 'happy', 'Talk'],
    ['I don\'t do *baby*. I do piggy, and you answer to it.', 'smug', 'Flip'],
    ['Yes. ...To the song. I was answering the song.', 'content', 'Think'],
  ] },
  { id: 'lilyano', name: 'LILYANO', by: 'your record', level: 0.47, url: new URL('../../assets/audio/jukebox/lilyano.mp3', import.meta.url).href, cover: new URL('../../assets/covers/lilyano.webp', import.meta.url).href, hers: [
    ['That\'s my name with a hat on. I\'ll allow it.', 'happy', 'Talk'],
    ['All capitals. Finally, somebody\'s writing it the way you shout it.', 'wink', 'Flip'],
    ['Lily, *ah, no*. That\'s what the last assistant said, too.', 'smug', 'Think'],
    ['I want this on when I walk in. Every room. Go on, practise.', 'smug', 'Point'],
  ] },
  { id: 'back', name: 'I Want You Back', by: 'your record', level: 1.17, url: new URL('../../assets/audio/jukebox/want-you-back.mp3', import.meta.url).href, cover: new URL('../../assets/covers/back.webp', import.meta.url).href, hers: [
    ['You were gone one run. I\'d only just started missing you. Rude.', 'eyeroll', 'Talk'],
    ['I want you back in one piece. I\'m not fussy about which way round.', 'smug', 'Talk'],
    ['I want your back, too. It\'s where I put my cold feet.', 'wink', 'Talk'],
    ['They always want you once you\'ve left. I\'m clever. I want you *now*.', 'wink', 'Think'],
  ] },
  { id: 'satellites', name: 'Satellites', by: 'your record', level: 0.40, url: new URL('../../assets/audio/jukebox/satellites.mp3', import.meta.url).href, cover: new URL('../../assets/covers/satellites.webp', import.meta.url).href, hers: [
    ['They fall the whole time and never land. You could learn from that.', 'smug', 'Point'],
    ['Going round and round something warm and never touching it. Who does that? ...Sit *down*, piggy.', 'wink', 'Flip'],
    ['One of them\'s mine. If a man from the government rings, you\'re Harold.', 'grimace', 'Worry'],
    ['Ninety minutes a lap. I could do you in ten.', 'smug', 'Flip'],
  ] },
  { id: 'iluvu', name: 'I LUV U', by: 'your record', level: 0.53, url: new URL('../../assets/audio/jukebox/i-luv-u.mp3', import.meta.url).href, cover: new URL('../../assets/covers/iluvu.webp', import.meta.url).href, hers: [
    ['Three words and they saved four letters. I love that. I mean I like it. I like the spelling.', 'grimace', 'Worry'],
    ['Say it properly or not at all. ...No, go on. Say it like that.', 'wink', 'Talk'],
    ['I luv u 2. That\'s chemistry. Don\'t look it up.', 'smug', 'Think'],
    ['You put this on to say it for you. I noticed. Play it again.', 'content', 'Think'],
  ] },
  { id: 'slope', name: 'Hell of a slope', by: 'your record', level: 0.53, url: new URL('../../assets/audio/jukebox/hell-of-a-slope.mp3', import.meta.url).href, cover: new URL('../../assets/covers/slope.webp', import.meta.url).href, hers: [
    ['Hell of a slope. That\'s what you said when I leaned over the bench.', 'wink', 'Flip'],
    ['It\'s steep, it\'s slippery and you\'re on it with no plan. They wrote this about *you*.', 'smug', 'Point'],
    ['Five and a half minutes. You\'ve never lasted that long on a slope in your life.', 'smug', 'Think'],
    ['Put this on at the top and scream at the bottom. That\'s how I\'d do it.', 'joy', 'Flip'],
  ] },
  { id: 'sentry', name: 'I want to know Sentry', by: 'your record', level: 0.55, url: new URL('../../assets/audio/jukebox/want-to-know-sentry.mp3', import.meta.url).href, cover: new URL('../../assets/covers/sentry.webp', import.meta.url).href, hers: [
    ['I want to know him too. Golden, enormous, slightly unstable. That\'s my type *and* my generator.', 'wink', 'Think'],
    ['The power of a million suns, and he\'d still leave the seat up.', 'eyeroll', 'Talk'],
    ['Good man, terrible shadow. I\'d date one and keep the other in the basement.', 'smug', 'Talk'],
    ['You *know* somebody once you\'ve seen what\'s in the dark half. I\'ve shown you my cupboard. Same thing.', 'content', 'Think'],
  ] },
  { id: 'larp', name: 'Larp St', by: 'your record', level: 0.42, url: new URL('../../assets/audio/jukebox/larp-st.mp3', import.meta.url).href, cover: new URL('../../assets/covers/larp.webp', import.meta.url).href, hers: [
    ['Larp Street. Everybody there\'s a wizard and nobody\'s got a job.', 'smug', 'Talk'],
    ['I\'ll be the scientist, you be the test subject. ...Oh. We already do this.', 'wink', 'Point'],
    ['I\'ve got a cape. I\'ve got a foam sword. Say the word and I\'ll knight you somewhere private.', 'wink', 'Flip'],
    ['Stay in character, piggy. You\'re the brave one. I know, it\'s a stretch.', 'smug', 'Talk'],
  ] },
  { id: 'mist', name: 'Mist', by: 'your record', level: 0.36, url: new URL('../../assets/audio/jukebox/mist.mp3', import.meta.url).href, cover: new URL('../../assets/covers/mist.webp', import.meta.url).href, hers: [
    ['You\'d be surprised what goes on in a good thick mist. Or who.', 'wink', 'Think'],
    ['Mist me? ...That\'s the joke. That\'s the whole joke. I\'m very proud.', 'joy', 'Talk'],
    ['It gets everything wet and you can\'t see a thing. I still found the zip.', 'wink', 'Flip'],
    ['The hill does this in the mornings. I pretend it\'s mine and I made it.', 'content', 'Think'],
  ] },
  { id: 'blooming', name: 'Night Blooming Lily', by: 'your record', level: 0.40, url: new URL('../../assets/audio/jukebox/night-blooming-lily.mp3', import.meta.url).href, cover: new URL('../../assets/covers/blooming.webp', import.meta.url).href, hers: [
    ['It only opens after dark. Finally, a song with proper research.', 'wink', 'Flip'],
    ['Blooming at night\'s just being awake with good lighting.', 'smug', 'Talk'],
    ['You\'ve got to be patient with a night bloomer. And bring snacks.', 'happy', 'Talk'],
    ['Smell it, look at it, don\'t pick it. ...You can pick it a *little*.', 'wink', 'Think'],
  ] },
  { id: 'stepup', name: 'Step On Up', by: 'your record', level: 0.46, url: new URL('../../assets/audio/jukebox/step-on-up.mp3', import.meta.url).href, cover: new URL('../../assets/covers/stepup.webp', import.meta.url).href, hers: [
    ['Step on up. Mind the cable. And the other cable. And the thing that isn\'t a cable.', 'grimace', 'Worry'],
    ['One at a time, no pushing, piggies in front.', 'smug', 'Point'],
    ['You step up, I\'ll hold the ladder. I like the view from down here.', 'wink', 'Talk'],
    ['That\'s what I shout when I need a volunteer. It\'s worked on you eleven times.', 'smug', 'Think'],
  ] },
  { id: 'mind', name: 'SuperBrilliant Mind', by: 'your record', level: 0.73, url: new URL('../../assets/audio/jukebox/superbrilliant-mind.mp3', import.meta.url).href, cover: new URL('../../assets/covers/mind.webp', import.meta.url).href, hers: [
    ['At last, one about my mind. The rest of me gets all the songs.', 'smug', 'Point'],
    ['Super *and* brilliant. I\'d have put genius too, but I\'m modest.', 'smug', 'Think'],
    ['You can want me for my brain. It comes attached to everything else.', 'wink', 'Flip'],
    ['This big mind once glued its own sleeve to the ceiling. Don\'t tell the song.', 'grimace', 'Worry'],
  ] },
  { id: 'today', name: 'Where are you today', by: 'your record', level: 0.64, url: new URL('../../assets/audio/jukebox/where-are-you-today.mp3', import.meta.url).href, cover: new URL('../../assets/covers/today.webp', import.meta.url).href, hers: [
    ['Where are you today? Upside down in a drift, if it\'s before lunch.', 'smug', 'Talk'],
    ['I don\'t wonder. There\'s a little light on the map. It\'s you. It\'s very slow.', 'smug', 'Point'],
    ['You\'re here. On my sofa. Where I left you. I like that about you.', 'content', 'Think'],
    ['If you ever get lost, stay put and shout. I\'ll come. I\'ll complain, but I\'ll come.', 'happy', 'Talk'],
  ] },
  { id: 'wings', name: 'Wings', by: 'your record', level: 0.36, url: new URL('../../assets/audio/jukebox/wings.mp3', import.meta.url).href, cover: new URL('../../assets/covers/wings.webp', import.meta.url).href, hers: [
    ['I built you wings once. We found most of them.', 'grimace', 'Worry'],
    ['You get about four seconds in the air. I count. I hold my breath, too. Don\'t make it weird.', 'content', 'Think'],
    ['Give a pig wings and nobody\'s got an excuse any more. Fly, piggy.', 'joy', 'Flip'],
    ['Spread them. ...The *wings*. I\'m looking at the drawing.', 'wink', 'Point'],
  ] },
  { id: 'hooked', name: 'Hooked on a ski lift', by: 'your record', level: 1.0, url: new URL('../../assets/audio/jukebox/hooked-on-a-ski-lift.mp3', import.meta.url).href, cover: new URL('../../assets/covers/hooked.webp', import.meta.url).href, hers: [
    ['Hooked on a ski lift. By the jacket, for twenty minutes, in front of everyone. I took photos.', 'joy', 'Talk'],
    ['Two seats, no exits, nowhere to look but me. I love that lift.', 'smug', 'Point'],
    ['It gets you high, it\'s over in five minutes, and there\'s always a queue. No, I\'m still talking about the lift.', 'wink', 'Flip'],
    ['Keep the bar down until I say so. That goes for the lift as well.', 'smug', 'Talk'],
  ] },
  { id: 'love', name: 'Come and get my love', by: 'your record', level: 0.61, url: new URL('../../assets/audio/jukebox/come-and-get-my-love.mp3', import.meta.url).href, cover: new URL('../../assets/covers/love.webp', import.meta.url).href, hers: [
    ['Come and get it, then. It\'s at the bottom of the hill. So am I.', 'wink', 'Point'],
    ['I\'m not bringing it to you. I\'ve got my boots off.', 'smug', 'Talk'],
    ['This one makes me want to walk across a dead planet kicking things. In headphones. Little ones.', 'joy', 'Flip'],
    ['Hey. ...Hey. No, I had something to say, and then you looked at me.', 'happy', 'Think'],
  ] },
  { id: 'notlove', name: 'I\'m not in love', by: 'your record', level: 0.88, url: new URL('../../assets/audio/jukebox/im-not-in-love.mp3', import.meta.url).href, cover: new URL('../../assets/covers/notlove.webp', import.meta.url).href, hers: [
    ['I\'m not in love either. I just know your boot size, your blood type and how you breathe when you\'re asleep.', 'eyeroll', 'Talk'],
    ['Your picture\'s only up to cover a crack in the wall. It\'s a very handsome crack.', 'smug', 'Think'],
    ['Six minutes of somebody lying. Badly. ...I relate to nothing in it.', 'content', 'Talk'],
    ['Big boys don\'t cry. You did, though. It was one tree.', 'wink', 'Point'],
  ] },
  { id: 'nana', name: 'Nanaiendo', by: 'your record', level: 1.30, parts: [{ url: new URL('../../assets/audio/jukebox/nanaiendo-1.mp3', import.meta.url).href, long: 1729.2 }, { url: new URL('../../assets/audio/jukebox/nanaiendo-2.mp3', import.meta.url).href, long: 1529.4 }, { url: new URL('../../assets/audio/jukebox/nanaiendo-3.mp3', import.meta.url).href, long: 1850.6 }], cover: new URL('../../assets/covers/nana.webp', import.meta.url).href, hers: [
    ['An hour and a half? Get comfortable. I\'m not moving, and nor are you.', 'content', 'Talk'],
    ['We could fix the whole machine in this. Or we could not move at all.', 'smug', 'Think'],
    ['I dozed off in the middle once. Woke up engaged to a lamp.', 'eyeroll', 'Talk'],
    ['Three parts. Like a good evening. Don\'t skip to the end.', 'wink', 'Flip'],
  ] },
  { id: 'c417', name: 'c417 Christmas', by: 'your record', level: 0.90, parts: [{ url: new URL('../../assets/audio/jukebox/c417-1.mp3', import.meta.url).href, long: 1779.0 }, { url: new URL('../../assets/audio/jukebox/c417-2.mp3', import.meta.url).href, long: 1985.4 }], cover: new URL('../../assets/covers/c417.webp', import.meta.url).href, hers: [
    ['An hour of this, a fire and you. I\'ve had worse Decembers.', 'happy', 'Talk'],
    ['c417. Sounds like one of my parts bins. That one\'s springs and regret.', 'content', 'Think'],
    ['It goes on so long the marshmallow gives up before you do.', 'happy', 'Talk'],
    ['Put your feet up. No, on *me*. Feet are heavy. It\'s science.', 'wink', 'Talk'],
  ] },
  { id: 'mountain', name: 'The mountain', by: 'what plays outside', url: new URL('../../assets/audio/music.mp3', import.meta.url).href, cover: new URL('../../assets/covers/mountain.webp', import.meta.url).href, hers: [
    ['You get this one all day out there. Fine. It\'s a good one.', 'happy', 'Talk'],
    ['I can hear you coming down by this. Then I hear the tree.', 'smug', 'Point'],
    ['I open the window for this one. It\'s how I know you\'re still going.', 'content', 'Think'],
    ['Hum it on the lift. It annoys everybody else beautifully.', 'smug', 'Flip'],
  ] },
  { id: 'winter', name: 'Sleigh it again', by: 'the village band', url: new URL('../../assets/audio/jukebox/winter.mp3', import.meta.url).href, cover: new URL('../../assets/covers/winter.webp', import.meta.url).href, hers: [
    ['Sleigh bells! I know what I want in my stocking. It has legs.', 'wink', 'Flip'],
    ['Sleigh it again. That\'s what I tell you when you do that thing with the board.', 'wink', 'Talk'],
    ['The band plays this in mittens. You can tell. I find it very brave.', 'happy', 'Talk'],
    ['Bells on a harness. I\'ve got one somewhere. It isn\'t for a reindeer.', 'smug', 'Think'],
  ] },
];

/** What she has to say about a song, a list of lines. */
export const about = (song) => !song.hers ? null : Array.isArray(song.hers[0]) ? song.hers : [song.hers];

/** How loud the record and the fire are, and how much of the top is heard, for where you are. Knows nothing about the page. */
/** Where it is heard from. `lab`: living, lab (any other part of it) or null, outside. `worn`: it goes along in the headphones. */
export function where({ lab, worn, paused, film }) { return film || (!lab && !worn) ? 'none' : paused ? 'paused' : lab === 'living' ? 'living' : worn ? 'headphones' : 'lab'; }
export function hear(place) {
  return { living: { gain: 1, tone: 18000 }, lab: { gain: 0.6, tone: 1500 }, headphones: { gain: 0.9, tone: 18000 }, paused: { gain: 0.5, tone: 800 }, none: { gain: 0, tone: 800 } }[place];
}
/** How loud the lab's fire is: all over it, music or not and headphones or not; the most beside it, the least while the game is paused. */
export function crackle({ lab, paused, film }) { return film || !lab ? 0 : paused ? 0.1 : lab === 'living' ? 0.34 : 0.2; }
