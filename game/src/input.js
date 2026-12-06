// Pointer and keyboard input for Emberlight. Mouse first: hovering a hotspot
// changes the cursor and shows its verb, clicking sends Mara walking there.
// Keyboard: number keys pick a hotspot, Tab cycles, Enter activates, M mutes.

import { VIEW } from './config.js';
import { hotspotAt, hotspots, clickHotspot, clickGround } from './world.js';

function toGameCoords(canvas, ev) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((ev.clientX - rect.left) / rect.width) * VIEW.w,
    y: ((ev.clientY - rect.top) / rect.height) * VIEW.h,
  };
}

export function attachInput(canvas, g) {
  canvas.addEventListener('pointermove', (ev) => {
    const p = toGameCoords(canvas, ev);
    if (p.y > 556) {
      g.hover = null;
      canvas.style.cursor = 'default';
      return;
    }
    g.hover = hotspotAt(g, p.x, p.y);
    canvas.style.cursor = g.hover ? 'pointer' : 'default';
  });

  canvas.addEventListener('pointerleave', () => {
    g.hover = null;
    canvas.style.cursor = 'default';
  });

  canvas.addEventListener('pointerdown', (ev) => {
    const p = toGameCoords(canvas, ev);
    if (p.y > 556) return; // dialogue bar and inventory are not clickable
    const h = hotspotAt(g, p.x, p.y);
    if (h) clickHotspot(g, h);
    else clickGround(g, p.x);
  });

  window.addEventListener('keydown', (ev) => {
    if (ev.key === 'm' || ev.key === 'M') {
      g.audio.ensure();
      g.audio.toggleMute();
      return;
    }
    const list = hotspots(g);
    if (ev.key >= '1' && ev.key <= '9') {
      const h = list[Number(ev.key) - 1];
      if (h) clickHotspot(g, h);
      return;
    }
    if (ev.key === 'Tab') {
      ev.preventDefault();
      const idx = g.hover ? list.findIndex((h) => h.id === g.hover.id) : -1;
      g.hover = list[(idx + 1) % list.length];
      return;
    }
    if (ev.key === 'Enter' && g.hover) {
      clickHotspot(g, g.hover);
    }
  });
}
