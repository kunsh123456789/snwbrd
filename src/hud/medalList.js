/**
 * The achievements. What has been done is counted in the save (lab/deeds.js); `what` is one of those counts, or works it out from the save's progress.
 *   n     how many of it        tier  1 bronze, 2 silver, 3 gold: what it pays
 *   face  her face on it (render/RiderFace.js)     say  what she thinks of it, once, on the card
 *   dark  a secret until it is done
 */
const M = (id, name, what, n, tier, how, face, say, more = {}) => ({ id, name, what, n, tier, how, face, say, ...more });
const bought = (p) => Object.keys(p.bought ?? {}).length, eggs = (p) => Object.keys(p.eggs ?? {}).length;
export const PAYS = { 1: 500, 2: 1500, 3: 5000 }, METAL = { 1: 'Bronze', 2: 'Silver', 3: 'Gold' };
export const GROUPS = [
  ['On the board', [
    M('first', 'Baby\'s first run', 'runs', 1, 1, 'Finish a run', 'proud', 'He made it down. I\'ll alert the *papers*.'),
    M('all', 'King of the hill', 'marked', 8, 3, 'Finish every run on the map', 'sparkle', 'Every single run. Who *are* you? Do I know you?'),
    M('clean', 'Not a scratch', 'clean', 1, 1, 'Finish a run without crashing', 'happy', 'My knees send their regards.'),
    M('spotless', 'Spotless', 'clean', 10, 3, 'Finish 10 runs without crashing', 'proud', 'Ten. I\'ve run out of things to *tease* you about.'),
    M('fast', 'Need for tweed', 'fast', 80, 1, 'Reach 80 km/h on a run', 'whoa', 'My eyebrows are still up there somewhere.', { unit: 'km/h' }),
    M('faster', 'Please slow down', 'fast', 110, 3, 'Reach 110 km/h on a run', 'shock', 'I saw my *whole* life. I looked great in it.', { unit: 'km/h' }),
    M('powder', 'Fluffy', 'powder', 5000, 2, 'Ride 5 km through powder', 'happy', 'There\'s snow in places I can\'t name.', { unit: 'm' }),
    M('ghost', 'Boo to you too', 'ghosts', 1, 2, 'Beat your own ghost', 'tongue', 'You beat yourself. Someone had to.'),
    M('night', 'Night shift', 'moonlit', 1, 1, 'Finish a run at night', 'sleepy', 'It\'s past my bedtime. And yours, piggy.'),
    M('fog', 'Where even are we', 'misty', 1, 1, 'Finish a run in the fog', 'sideeye', 'I steered by smell. Don\'t ask what *smell*.'),
  ]],
  ['Tricks', [
    M('ten', 'Show-off', 'tricks', 10, 1, 'Land 10 tricks', 'smug', 'Yes, I noticed. No, I won\'t clap.'),
    M('hundred', 'Bigger show-off', 'tricks', 100, 2, 'Land 100 tricks', 'proud', 'A hundred. All *mine*, technically.'),
    M('thousand', 'Clinically showing off', 'tricks', 1000, 3, 'Land 1000 tricks', 'sparkle', 'A thousand tricks. Go outside. Oh. You are.'),
    M('spin', 'Dizzy yet?', 'spun', 1, 1, 'Land a 540', 'dizzy', 'Which one of you said that?'),
    M('perfect', 'Chef\'s kiss', 'perfect', 5, 1, 'Make 5 perfect landings', 'wink', 'Soft as butter. I\'m the *butter*.'),
    M('flawless', 'Butter fingers', 'perfect', 50, 3, 'Make 50 perfect landings', 'hearts', 'Fifty. I\'d marry those landings.'),
    M('rails', 'Off the rails', 'rails', 10, 1, 'Slide 10 rails', 'content', 'Technically *on* them. Let me have this.'),
    M('ironed', 'Metal head', 'rails', 75, 2, 'Slide 75 rails', 'fierce', 'I can taste metal. Is that normal?'),
    M('slides', 'Sideways is a way', 'slides', 10, 1, 'Hold 10 full powerslides', 'focus', 'Snow everywhere. *You\'re* shovelling.'),
    M('air', 'Frequent flyer', 'air', 2.5, 1, 'Stay in the air for 2.5 seconds', 'whoa', 'No snacks on this flight. One star.', { unit: 's' }),
    M('airer', 'Air traffic control', 'air', 4, 3, 'Stay in the air for 4 seconds', 'shock', 'A goose looked at me. We had a *moment*.', { unit: 's' }),
    M('best', 'Combo meal', (p) => p.best ?? 0, 10000, 2, 'Bank 10 000 points in one combo', 'squee', 'Would you like *fries* with that?', { unit: 'points' }),
  ]],
  ['Trouble', [
    M('fall', 'Gravity works', 'falls', 1, 1, 'Land badly', 'dizzy', 'Congratulations. The bar was on the *floor*, and so are we.'),
    M('falls', 'Snow angel', 'falls', 25, 2, 'Land badly 25 times', 'puff', 'Twenty-five. I\'m billing you for the *bruises*.'),
    M('near', 'Personal space', 'near', 25, 1, 'Brush past 25 things without touching them', 'shock', 'That tree owes me *dinner*.'),
    M('nearer', 'Tree hugger, almost', 'near', 200, 3, 'Brush past 200 things without touching them', 'tongue', 'You flirt with everything that has *bark*.'),
    M('smash', 'We\'ll pay for that', 'smashed', 10, 1, 'Break 10 things in the village', 'grimace', 'By *we* I mean you.'),
    M('snowmen', 'Carrot collector', 'snowmen', 25, 2, 'Knock over 25 snowmen', 'fierce', 'They were looking at me *funny*.'),
    M('rocks', 'Rock bottom', 'rocks', 5, 2, 'Smash 5 rocks', 'proud', 'Between a rock and a hard girl.'),
    M('ball', 'Bullseye', 'snowed', 10, 1, 'Hit 10 people with snowballs', 'tongue', 'Right in the pension.'),
    M('punch', 'Village menace', 'punched', 25, 2, 'Punch 25 people in the village', 'fierce', 'They\'ll *miss* me when I\'m gone. I won\'t miss.'),
    M('skittles', 'Strike', 'skittles', 3, 2, 'Knock over 3 people with one punch', 'joy', 'Line them up. I\'ll get my *other* hand.'),
    M('war', 'War hero', 'fights', 3, 2, 'Win 3 snowball fights', 'fierce', 'Tell the children what we did here.'),
    M('dunk', 'Cold plunge', 'dunks', 1, 1, 'Fall through the ice on a lake', 'cold', 'People *pay* for this. People are idiots.', { dark: true }),
    M('pig', 'This little piggy', 'pigs', 1, 1, 'Catch a golden pig', 'hearts', 'Look, piggy, it\'s your rich *cousin*.'),
    M('pigs', 'Bringing home the bacon', 'pigs', 10, 3, 'Catch 10 golden pigs', 'sparkle', 'Ten pigs. Eleven with you.'),
  ]],
  ['Out and about', [
    M('far', 'Out of bounds', 'far', 1000, 1, 'Ride 1 km out of the village', 'whoa', 'The rope was more of a *suggestion*.', { unit: 'm' }),
    M('farther', 'Send a postcard', 'far', 5000, 3, 'Ride 5 km out of the village', 'sleepy', 'Are we nearly there? Where\'s *there*?', { unit: 'm' }),
    M('sights', 'Tourist', 'landmarks', 4, 2, 'Visit 4 kinds of landmark out in the wild', 'happy', 'Take my picture. No, get the *mountain* out of the way.'),
    M('cave', 'Mind your head', 'caves', 1, 1, 'Ride all the way through an ice cave', 'focus', 'It echoes. I said something *rude* and it agreed.'),
    M('yeti', 'Tall, dark and hairy', 'yeti', 1, 2, 'See something big in the trees', 'shock', 'He\'s shy. He\'s huge. He\'s wearing *nothing*.', { dark: true }),
    M('roof', 'Santa practice', 'tops', 3, 1, 'Land on 3 roofs in the village', 'wink', 'Down the chimney next. You first.'),
    M('herd', 'One of the herd', 'stampedes', 1, 2, 'Ride in the middle of the reindeer stampede', 'squee', 'I\'ve never felt so *included*.', { dark: true }),
    M('wind', 'Hair ruined', 'flown', 1, 2, 'Ride one of the big winds', 'puff', 'An *hour* on this hair. An hour.'),
    M('warm', 'Toasty', 'warm', 60, 1, 'Sit by the village fire for a minute', 'content', 'Budge up. My turn on the warm side.', { unit: 's' }),
    M('jobs', 'Errand boy', 'missions', 3, 2, 'Finish 3 side missions', 'smug', 'And who asked so *nicely*? Me. That\'s who.'),
  ]],
  ['Lily and the lab', [
    M('worn', 'Playing dress-up', 'worn', 10, 1, 'Have her wear 10 things from the closet', 'sparkle', 'Ten outfits. I\'m the *best* doll you\'ve ever had.'),
    M('wardrobe', 'Walk-in wardrobe', 'worn', 75, 3, 'Have her wear 75 things from the closet', 'hearts', 'You know my closet better than *I* do. Cute. Worrying.'),
    M('eggs', 'Hidden talents', eggs, 5, 2, 'Find 5 hidden outfits', 'wink', 'You do like *finding* my clothes.'),
    M('shop', 'Retail therapy', bought, 3, 1, 'Buy 3 things in the village', 'squee', 'Spent it all on me? *Correct*.'),
    M('gears', 'Mad scientist', 'parts', 8, 2, 'Earn 8 parts for the board', 'fierce', 'It\'s alive! It\'s also *uninsured*.'),
    M('hoard', 'Parts department', 'parts', 40, 3, 'Earn 40 parts for the board', 'squee', 'There\'s more board on the board than *board*. I\'m so happy.'),
    M('sorter', 'Everything in its place', 'sorted', 50, 1, 'Sort 50 parts on the belt in the basement', 'content', 'My drawers have never been this *tidy*.'),
    M('arcade', 'Beginner\'s luck', 'arcade', 1, 1, 'Beat one of my high scores in the basement', 'puff', 'The machine\'s broken. *You\'re* broken.'),
    M('games', 'Medal of dishonour', 'parlour', 3, 2, 'Win a medal in 3 of the village\'s games', 'proud', 'Grandmas cried. *Beautiful* work.'),
    M('down', 'Bottoms up', (p) => (p.parlour?.down?.medal === 3 ? 1 : 0), 1, 3, 'Win gold in the drinking game in the cellar bar', 'tongue', 'Nine glasses. My liver wants a *word* with you.'),
    M('blackout', 'What happened last night?', 'blackout', 1, 1, 'Have one drink too many in the cellar bar', 'dizzy', 'I\'m not hungover. I\'m *vintage*.'),
    M('dj', 'Aux cord privileges', 'queued', 5, 1, 'Put 5 songs in the queue on my iPod', 'joy', 'Skip my song and I skip *you*.'),
    M('cookie', 'Bite me', 'iced', 1, 1, 'Decorate a gingerbread Lily', 'tongue', 'Don\'t start with the *legs*, you animal.'),
    M('mugs', 'Pull a face', 'mugs', 10, 1, 'Try 10 different faces on her', 'squee', 'It\'ll stay like that if the wind changes.'),
    M('tee', 'Fashion week', 'designed', 1, 1, 'Design her a T-shirt', 'hearts', 'I\'d *like* to thank my designer. He\'s a piggy.'),
  ]],
  ['Last of all', [M('every', 'Nothing left to do', null, 0, 3, 'Get every other achievement', 'teary', 'That\'s all of them. I\'m not crying. It\'s the *altitude*.')]],
];
export const MEDALS = GROUPS.flatMap(([, l]) => l);
MEDALS.at(-1).n = MEDALS.length - 1;
/** How much of it has been done: `deeds` is lab/deeds.js. */
export function done(m, deeds) { if (m.id === 'every') { const got = deeds.counts.medals ?? {}; return MEDALS.filter((o) => o.id !== m.id && got[o.id]).length; } return typeof m.what === 'function' ? m.what(deeds.save.progress) : deeds.count(m.what); }
