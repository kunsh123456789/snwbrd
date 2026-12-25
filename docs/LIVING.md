# What goes on in the village

Ten things that happen there, all in `src/resort/live/`.

- `Living.js` holds it together: what stands where, what can be done at it, what is saved. One event at a time (`begin`, `done`, `quit`).
- `events.js`: lantern parade, torches down the hill, the ice sculpture, the avalanche siren, the trick contest, the race against the mayor of Upper Puffington.
- `homes.js`: Lily's house and what can be put in it, the bar under the lodge, the tunnel, the vault, and the two hidden doors.
- `ride.js`: the mine cart and its crystals. `stars.js`: the pictures in the sky; each found one is a board in the closet.
- `boxes.js`, `live.css`: the four pages over the picture (sculpture, telescope, letter, newspaper).
- `sites.js`: what stands outdoors. `words.js`: everything that is said or written.

In the save: `live`, put together from two computers by `core/merge.js`.

An event is a class with `begin`, `update`, `stop`; `stop` takes away all it put there. To add a festival night, add it to `NIGHTS` and `festival()`.

`node tests/live.test.js` plays all of it without a picture. Children never go to the bar and never lose their heads at the siren (`CHILDREN` in `people/lines.js`).
