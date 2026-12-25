# Building up the village

A planning board stands in the square. Lily is the mayor (nobody else voted). What is ordered there is paid for with riding points, is built while one run is ridden, and is opened by cutting a ribbon.

- `src/resort/build/plans.js`: what can be built, where, for how much, and everything that is said about it. The styles, the steps from hamlet to Lilyville, the wishes, the market's daily offers.
- `src/resort/build/kits.js`: how it all looks. `line.js`: the way the little train goes.
- `src/resort/build/works.js`: what each of them is once it stands: walls, things to do, what moves.
- `src/resort/build/Sites.js`: puts a thing up and takes every bit of it away again: walls (for walking, riding, dodging and finding the way), solid bodies, rails, ramps, roofs, seats, spots.
- `src/resort/build/Town.js`: what has been ordered and what stands. `look()` makes the village fit the save, whatever has happened to it.

In the save: `town: { built, work: { id, ready }, style, gifts, best, met }`. Two computers are put together so that what stands on either stands on both (`core/merge.js`).

To add something: a line in `PLANS` (with its `NEWS`), an entry of the same name in `WORKS`. `node tests/build.test.js` then checks that it stands in nothing else, that everything can still be reached on foot, that the train gets by, and that it goes away again without a trace.

The six people who move in are `hidden` in `people/crowd.js`; `Town.move()` lets them out. The Ice Queen outfit is found by sitting on the throne.
