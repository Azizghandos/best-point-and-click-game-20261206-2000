// Deterministic screenshot states for Emberlight. Each ?shot= name sets the
// game to a complete, playable state so the maker's screenshots are real
// renders of the game's own code — never staged pictures. Every state shows
// the painted scene, a character, visible hotspots, a dialogue line and the
// inventory strip; the cover shows the fullest moment of the story.

import { bramLine, LINES } from './dialogue.js';
import { setDialog } from './world.js';
import { OBJECTIVES } from './config.js';

function base(g) {
  g.mara.x = 640;
  g.mara.tx = null;
  g.mara.walking = false;
  g.mara.pending = null;
  g.mara.face = -1;
  g.dawn = 0;
  g.highlight = null;
}

export function applyShot(g) {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (!shot) return; // plain play: a fresh night, nothing done yet
  base(g);
  const f = g.flags;
  if (shot === 'cover') {
    // The fullest beat: Mara has the oil and the key, Bram is mid-advice.
    g.scene = 'cottage';
    f.talkedBram = true;
    f.hasOil = true;
    f.hasKey = true;
    g.inventory.slots = ['oil', 'key'];
    g.mara.x = 700;
    g.mara.face = -1;
    g.highlight = 'bram';
    g.objective = OBJECTIVES.needLamp;
    setDialog(g, 'Bram', 'Bram: Oil in your pocket, key in your hand, Mara. Pour the oil slow — then the lens cabinet, then the light.');
  } else if (shot === 'talk') {
    // First conversation: Bram hands Mara the night.
    g.scene = 'cottage';
    f.talkedBram = true;
    g.mara.x = 520;
    g.mara.face = -1;
    g.highlight = 'bram';
    g.objective = OBJECTIVES.needOil;
    setDialog(g, 'Bram', bramLine(g));
  } else if (shot === 'puzzle') {
    // The lamp is full; the key waits in the drawer.
    g.scene = 'cottage';
    f.talkedBram = true;
    f.hasOil = true;
    f.oilInLamp = true;
    f.hasKey = true;
    g.inventory.slots = ['key'];
    g.mara.x = 640;
    g.mara.face = 1;
    g.highlight = 'lamp';
    g.objective = OBJECTIVES.needKey;
    setDialog(g, 'Mara', LINES.oilPoured);
  } else if (shot === 'ending') {
    // The lamp burns, dawn breaks, the freighter turns for home.
    g.scene = 'cliff';
    f.talkedBram = true;
    f.hasOil = true;
    f.oilInLamp = true;
    f.hasKey = true;
    f.lensOpen = true;
    f.lampLit = true;
    g.dawn = 1;
    g.inventory.slots = ['oil', 'key'];
    g.mara.x = 700;
    g.mara.face = 1;
    g.highlight = 'greatlamp';
    g.objective = OBJECTIVES.done;
    setDialog(g, 'Mara', LINES.ending);
  }
}
