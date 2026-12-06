// World state for Emberlight: two scenes (the cottage interior and the cliff
// with the lighthouse), Mara's walk, the hotspot puzzle, and the story flags.
// Clicking a hotspot makes Mara walk to it first, then the action happens —
// walking and using answer at once, the way a point-and-click should feel.

import { OBJECTIVES } from './config.js';
import { bramLine, LINES } from './dialogue.js';
import { addItem, hasItem, removeItem, createInventory } from './inventory.js';
import { createAudio } from './audio.js';

export function createGame() {
  const g = {
    scene: 'cottage',
    time: 0,
    dawn: 0, // 0 = deep night, 1 = full dawn (animates when the lamp lights)
    flags: {
      talkedBram: false,
      hasOil: false,
      oilInLamp: false,
      hasKey: false,
      lensOpen: false,
      lampLit: false,
    },
    inventory: createInventory(),
    mara: { x: 640, y: 470, tx: null, walking: false, face: 1, bob: 0, stepAt: 0 },
    bram: { x: 268, y: 452 },
    dialog: { speaker: 'Mara', text: 'The wind is up tonight. Bram is waiting by the fire — I should talk to him.' },
    objective: OBJECTIVES.start,
    hover: null,
    highlight: null, // hotspot id to ring extra-bright (screenshot states)
    audio: createAudio(),
    message: '',
  };
  return g;
}

export function setDialog(g, speaker, text) {
  g.dialog = { speaker, text };
}

function refreshObjective(g) {
  const f = g.flags;
  if (f.lampLit) g.objective = OBJECTIVES.done;
  else if (f.lensOpen && f.oilInLamp) g.objective = OBJECTIVES.needLight;
  else if (f.oilInLamp && f.hasKey) g.objective = OBJECTIVES.needLens;
  else if (f.oilInLamp) g.objective = OBJECTIVES.needKey;
  else if (f.hasOil) g.objective = OBJECTIVES.needLamp;
  else if (f.talkedBram) g.objective = OBJECTIVES.needOil;
  else g.objective = OBJECTIVES.start;
}

// ---- Hotspots -------------------------------------------------------------

function hs(id, x, y, r, label, verb, below) {
  return { id, x, y, r, label, verb, below: !!below };
}

// Hotspots for the current scene. Labels are always drawn, so a screenshot
// shows at a glance what can be used.
export function hotspots(g) {
  if (g.scene === 'cottage') {
    const list = [
      hs('bram', 268, 400, 74, 'Bram, the old keeper', 'Talk'),
      hs('oil', 952, 296, 46, 'Oil can on the shelf', g.flags.hasOil ? 'Look' : 'Take'),
      hs('drawer', 1108, 448, 52, 'Bram’s drawer', g.flags.hasKey ? 'Look' : 'Open', true),
      hs('lamp', 640, 396, 56, 'Cottage lamp', g.flags.oilInLamp ? 'Look' : 'Use'),
      hs('door', 1216, 430, 54, 'Door to the cliff', 'Go'),
    ];
    return list.filter((h) => !(h.id === 'oil' && g.flags.hasOil));
  }
  // cliff scene
  const list = [
    hs('lens', 806, 452, 60, 'Lens cabinet', g.flags.lensOpen ? 'Look' : 'Unlock'),
    hs('greatlamp', 806, 236, 62, 'The great lamp', g.flags.lampLit ? 'Look' : 'Light'),
    hs('ship', 420, 448, 62, 'Freighter on the bay', 'Look'),
    hs('doorback', 1120, 470, 54, 'Door to the cottage', 'Go'),
  ];
  return list;
}

export function hotspotAt(g, x, y) {
  for (const h of hotspots(g)) {
    const dx = x - h.x;
    const dy = y - h.y;
    if (dx * dx + dy * dy <= h.r * h.r) return h;
  }
  return null;
}

// ---- Actions ---------------------------------------------------------------

// What happens when Mara arrives at a hotspot.
export function doAction(g, h) {
  const f = g.flags;
  const A = g.audio;
  switch (h.id) {
    case 'bram': {
      f.talkedBram = true;
      setDialog(g, 'Bram', bramLine(g));
      refreshObjective(g);
      A.blip(440, 0.12, 0.1);
      break;
    }
    case 'oil': {
      if (!f.hasOil) {
        f.hasOil = true;
        addItem(g.inventory, 'oil');
        setDialog(g, 'Mara', LINES.oilTaken);
        refreshObjective(g);
        A.chime();
      }
      break;
    }
    case 'drawer': {
      if (!f.hasKey) {
        f.hasKey = true;
        addItem(g.inventory, 'key');
        setDialog(g, 'Mara', LINES.keyTaken);
        refreshObjective(g);
        A.chime();
      } else {
        setDialog(g, 'Mara', LINES.drawerEmpty);
        A.blip(300, 0.08, 0.08);
      }
      break;
    }
    case 'lamp': {
      if (!f.oilInLamp) {
        if (hasItem(g.inventory, 'oil')) {
          f.oilInLamp = true;
          removeItem(g.inventory, 'oil');
          setDialog(g, 'Mara', LINES.oilPoured);
          refreshObjective(g);
          A.chime();
        } else {
          setDialog(g, 'Mara', LINES.lampDry);
          A.blip(300, 0.08, 0.08);
        }
      } else {
        setDialog(g, 'Mara', LINES.lampFull);
      }
      break;
    }
    case 'door': {
      g.scene = 'cliff';
      g.mara.x = 1080;
      g.mara.tx = null;
      setDialog(g, 'Mara', LINES.goOutside);
      A.thunk();
      break;
    }
    case 'lens': {
      if (!f.lensOpen) {
        if (hasItem(g.inventory, 'key')) {
          f.lensOpen = true;
          setDialog(g, 'Mara', LINES.lensOpened);
          refreshObjective(g);
          A.chime();
        } else {
          setDialog(g, 'Mara', LINES.lensLocked);
          A.blip(300, 0.08, 0.08);
        }
      } else {
        setDialog(g, 'Mara', 'Mara: Glass and brass, polished by Bram every Sunday for fifty years.');
      }
      break;
    }
    case 'greatlamp': {
      if (f.lampLit) {
        setDialog(g, 'Mara', LINES.alreadyLit);
      } else if (!f.oilInLamp) {
        setDialog(g, 'Mara', LINES.lampNoOil);
        A.blip(300, 0.08, 0.08);
      } else if (!f.lensOpen) {
        setDialog(g, 'Mara', LINES.lampNoLens);
        A.blip(300, 0.08, 0.08);
      } else {
        f.lampLit = true;
        setDialog(g, 'Mara', LINES.lampLit);
        refreshObjective(g);
        A.chime();
        A.startLampHum();
        setTimeout(() => setDialog(g, 'Mara', LINES.ending), 2600);
      }
      break;
    }
    case 'ship': {
      if (f.lampLit) setDialog(g, 'Mara', 'Mara: There she goes — turning for home, safe in our light.');
      else setDialog(g, 'Mara', 'Mara: The freighter, out in the dark. She is counting on our light tonight.');
      break;
    }
    case 'doorback': {
      g.scene = 'cottage';
      g.mara.x = 1150;
      g.mara.tx = null;
      setDialog(g, 'Mara', LINES.goInside);
      A.thunk();
      break;
    }
    default:
      break;
  }
}

// Click a hotspot: Mara walks to it, then the action fires on arrival.
export function clickHotspot(g, h) {
  g.audio.ensure();
  if (h.id === 'door' || h.id === 'doorback') {
    // Doors are at the room's edge: walk close, then step through.
    g.mara.tx = h.x - 70 * (h.id === 'door' ? 1 : -1);
  } else {
    g.mara.tx = h.x + (h.x < g.mara.x ? 56 : -56);
  }
  g.mara.pending = h;
  g.mara.walking = true;
}

// Click empty ground: just walk there.
export function clickGround(g, x) {
  g.audio.ensure();
  g.mara.tx = Math.max(80, Math.min(1200, x));
  g.mara.pending = null;
  g.mara.walking = true;
}

// ---- Update -----------------------------------------------------------------

export function update(g, dt) {
  g.time += dt;
  const m = g.mara;
  if (m.walking && m.tx !== null) {
    const speed = 260;
    const dx = m.tx - m.x;
    const step = speed * dt;
    if (Math.abs(dx) <= step) {
      m.x = m.tx;
      m.walking = false;
      m.tx = null;
      if (m.pending) {
        const h = m.pending;
        m.pending = null;
        doAction(g, h);
      }
    } else {
      m.x += Math.sign(dx) * step;
      m.face = Math.sign(dx);
      m.bob += dt * 10;
      if (g.time - m.stepAt > 0.28) {
        m.stepAt = g.time;
        g.audio.step();
      }
    }
  }
  if (g.flags.lampLit && g.dawn < 1) {
    g.dawn = Math.min(1, g.dawn + dt * 0.25);
  }
}
