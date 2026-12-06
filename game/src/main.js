// Emberlight: The Keeper's Last Night — bootstrap and game loop.
// The stage is a fixed 1280x720 canvas scaled by CSS, so the game looks the
// same in any desktop window and every screenshot is exactly 1280x720.

import { VIEW } from './config.js';
import { createGame, update } from './world.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.w;
canvas.height = VIEW.h;

const game = createGame();
window.__emberlight = game; // test hook: lets automated playthroughs read state
applyShot(game);
attachInput(canvas, game);

// First paint immediately, so a screenshot taken right after load already
// shows the full scene (headless Chrome screenshots on load).
render(ctx, game);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(game, dt);
  render(ctx, game);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
