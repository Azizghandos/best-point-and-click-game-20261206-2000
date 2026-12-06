// Dialogue for Emberlight. Bram is the one NPC, and he remembers what Mara
// has already done: his line changes with the story flags, so talking to him
// twice is never the same conversation. Every line is written for this game.

export function bramLine(g) {
  if (g.flags.lampLit) {
    return 'Bram: Look at her burn, Mara. Fifty years, and the light never once went out on my watch — nor on yours.';
  }
  if (g.flags.lensOpen && g.flags.oilInLamp) {
    return 'Bram: The lens is open and the lamp is full. Climb up, girl — strike the match and let the bay see us.';
  }
  if (g.flags.lensOpen) {
    return 'Bram: Lens cabinet open, good. But a lamp with no oil is just a cold glass box, Mara.';
  }
  if (g.flags.oilInLamp && g.flags.hasKey) {
    return 'Bram: Oil in the lamp, key in your pocket. The lens cabinet waits outside — open it, then light her.';
  }
  if (g.flags.oilInLamp) {
    return 'Bram: The lamp drinks well. Now — the brass key, in my drawer. The lens cabinet outside is locked tight.';
  }
  if (g.flags.hasOil) {
    return 'Bram: That is the last of the good oil. Pour it slow into the cottage lamp, Mara. Slow, like I taught you.';
  }
  if (g.flags.hasKey) {
    return 'Bram: You found my key, eh? Keep it. The lens cabinet outside needs it — and the lamp still needs oil.';
  }
  if (g.flags.talkedBram) {
    return 'Bram: The freighter comes in before dawn, Mara. Oil first — the can is on the shelf by the window.';
  }
  return 'Bram: Ah, Mara. My knees have given up, so tonight the light is yours. The great lamp is dry — fetch the oil can from the shelf, and mind the drawer. My old brass key sleeps in it.';
}

export const LINES = {
  oilTaken: 'Mara: Got it — the last can of lamp oil. Heavy, and it smells of kerosene and rain.',
  oilAlready: 'Mara: The shelf is empty now. Just dust and one very smug spider.',
  oilPoured: 'Mara: Slow… slow… there. The lamp is full. It smells like every winter of my childhood.',
  lampDry: 'Mara: The lamp is dry as a bone. Bram said the oil can is on the shelf by the window.',
  lampFull: 'Mara: The lamp is full and waiting — but the great lens is outside, behind a locked cabinet.',
  keyTaken: 'Mara: The brass key! Cold, heavy, and worn smooth by fifty years of Bram’s hands.',
  drawerEmpty: 'Mara: Nothing left in the drawer but a pencil stub and a pressed sea-rose.',
  drawerLockedHint: 'Mara: The drawer sticks a little… there. Something brass glints inside.',
  lensLocked: 'Mara: Locked tight. The brass key from Bram’s drawer should fit this.',
  lensOpened: 'Mara: The key turns! The lens cabinet swings open — glass and brass, waiting for light.',
  lampNoOil: 'Mara: The great lamp is dry. I need oil in it before it will burn.',
  lampNoLens: 'Mara: The lens cabinet is shut. The light would scatter nowhere without the lens.',
  lampLit: 'Mara: Strike… catch… YES! The lamp roars to life — and dawn breaks over the bay!',
  goOutside: 'Mara: Out to the cliff. The wind smells of salt and coming morning.',
  goInside: 'Mara: Back inside, where it is warm. Bram will want to hear how the lamp burns.',
  alreadyLit: 'Mara: She burns bright. The freighter will see us from miles out.',
  walkTo: 'Mara: On my way.',
  ending: 'Mara: Dawn breaks. The freighter turns for home — safe. Keeper Mara, first night, first light.',
};
