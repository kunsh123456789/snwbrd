/**
 * What can be found lying about, to show to Lily or to hide in the bag. Only things that docs/STORY.md has already: the tiny
 * logo on the crates and the smudge in the photograph. `at`: in the village, in its own metres. `says`: she, shown it.
 */
export const FINDS = [
  { id: 'label', name: 'A torn label with a tiny logo', at: [35.6, -43.2], turn: 0.5, says: ['It\'s a *label*, piggy. It says this way up. So does my boot.', 'smug'] },
  { id: 'photo', name: 'A photo with a smudge at the back', at: [-6.5, 34], turn: -0.7, says: ['That\'s a thumb. Probably yours. It looks needy.', 'smug'] },
];
export const WHAT = [{ text: 'Show Lily', act: true }, { text: 'Hide it in the bag', act: true }];
