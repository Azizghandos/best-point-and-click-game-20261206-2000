// Emberlight: The Keeper's Last Night — shared constants and palette.
// A point-and-click story about Mara, apprentice keeper of a cliff lighthouse,
// on the last night before her master Bram retires.

export const VIEW = { w: 1280, h: 720 };

// Layout bands of the 1280x720 stage.
export const SCENE_H = 556; // painted scene
export const DIALOG_Y = 560; // dialogue bar
export const DIALOG_H = 84;
export const INV_Y = 648; // inventory strip
export const INV_H = 72;

// Sunset-to-dawn palette. Everything is painted procedurally; no image files.
export const PALETTE = {
  skyTopDusk: '#2b1e4e',
  skyMidDusk: '#7a3b63',
  skyLowDusk: '#e2703a',
  skyTopDawn: '#3d5a80',
  skyMidDawn: '#e9c46a',
  skyLowDawn: '#f4a261',
  seaDusk: '#1d2b4a',
  seaDawn: '#4a7a9e',
  woodDark: '#4a2f1d',
  wood: '#6b4423',
  woodLight: '#8a5a30',
  plaster: '#c9a06a',
  plasterDark: '#a67c52',
  stone: '#5d5a66',
  stoneLight: '#8a8694',
  gold: '#f2c14e',
  goldDim: '#b98a2e',
  ink: '#241a12',
  paper: '#f7ead0',
  teal: '#2a9d8f',
  tealDark: '#1d6f66',
  crimson: '#b23a48',
};

export const GAME_TITLE = "Emberlight: The Keeper's Last Night";

// Objective lines shown at the top of the screen, one per story beat.
export const OBJECTIVES = {
  start: 'Objective: Talk to Bram, the old keeper.',
  needOil: 'Objective: Find lamp oil for the great lamp.',
  needLamp: 'Objective: Pour the oil into the cottage lamp.',
  needKey: 'Objective: Find the brass key in the drawer.',
  needLens: 'Objective: Go outside and open the lens cabinet.',
  needLight: 'Objective: Light the lighthouse lamp.',
  done: 'Objective complete: dawn breaks — the ship is safe.',
};
