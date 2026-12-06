// Painting for Emberlight. Every pixel is drawn procedurally on the canvas:
// a dusk sky that warms into dawn, the bay, the cottage interior, the cliff
// and its lighthouse, Mara and Bram as readable silhouettes, the hotspot
// rings and labels, the dialogue bar and the inventory strip.

import { VIEW, SCENE_H, DIALOG_Y, DIALOG_H, INV_Y, INV_H, PALETTE, GAME_TITLE } from './config.js';
import { makeStars, lerp, smooth } from './random.js';
import { hotspots } from './world.js';
import { drawItemIcon, ITEMS } from './inventory.js';

const STARS = makeStars(20261207, 90, VIEW.w, 400);

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function skyGradient(ctx, dawn) {
  const gr = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  const mix = (a, b) => {
    const pa = parseInt(a.slice(1), 16);
    const pb = parseInt(b.slice(1), 16);
    const r = Math.round(lerp((pa >> 16) & 255, (pb >> 16) & 255, dawn));
    const g = Math.round(lerp((pa >> 8) & 255, (pb >> 8) & 255, dawn));
    const b2 = Math.round(lerp(pa & 255, pb & 255, dawn));
    return `rgb(${r},${g},${b2})`;
  };
  gr.addColorStop(0, mix(PALETTE.skyTopDusk, PALETTE.skyTopDawn));
  gr.addColorStop(0.55, mix(PALETTE.skyMidDusk, PALETTE.skyMidDawn));
  gr.addColorStop(1, mix(PALETTE.skyLowDusk, PALETTE.skyLowDawn));
  return gr;
}

function drawSky(ctx, g) {
  ctx.fillStyle = skyGradient(ctx, g.dawn);
  ctx.fillRect(0, 0, VIEW.w, SCENE_H);
  // Stars fade as dawn comes.
  ctx.save();
  ctx.globalAlpha = (1 - g.dawn) * 0.9;
  for (const s of STARS) {
    const tw = 0.5 + 0.5 * Math.sin(g.time * 1.4 + s.tw);
    ctx.globalAlpha = (1 - g.dawn) * (0.35 + 0.55 * tw);
    ctx.fillStyle = '#fff6d8';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  // Low sun sinking at dusk, rising sun at dawn — one warm disc on the horizon.
  const sunY = lerp(430, 300, g.dawn);
  const sunX = lerp(1020, 300, g.dawn);
  const glow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 150);
  glow.addColorStop(0, 'rgba(255, 214, 130, 0.95)');
  glow.addColorStop(0.35, 'rgba(255, 170, 90, 0.45)');
  glow.addColorStop(1, 'rgba(255, 150, 80, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 160, sunY - 160, 320, 320);
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 34, 0, Math.PI * 2);
  ctx.fill();
}

function drawSea(ctx, g, top) {
  const sea = ctx.createLinearGradient(0, top, 0, SCENE_H);
  sea.addColorStop(0, g.dawn > 0.5 ? PALETTE.seaDawn : PALETTE.seaDusk);
  sea.addColorStop(1, '#101a30');
  ctx.fillStyle = sea;
  ctx.fillRect(0, top, VIEW.w, SCENE_H - top);
  // Slow wave lines.
  ctx.strokeStyle = 'rgba(255, 220, 160, 0.25)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const y = top + 24 + i * 18;
    ctx.beginPath();
    for (let x = 0; x <= VIEW.w; x += 16) {
      const yy = y + Math.sin(x * 0.012 + g.time * 0.9 + i * 1.7) * 4;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // The freighter, small on the bay, turning home at dawn.
  const shipX = lerp(420, 470, g.dawn);
  const shipY = top + 26;
  ctx.save();
  ctx.translate(shipX, shipY);
  ctx.fillStyle = '#20242e';
  ctx.beginPath();
  ctx.moveTo(-52, 0);
  ctx.lineTo(52, 0);
  ctx.lineTo(40, 14);
  ctx.lineTo(-40, 14);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#39415a';
  ctx.fillRect(-28, -22, 44, 22);
  ctx.fillStyle = g.dawn > 0.3 ? '#ffe9a8' : '#8a93a8';
  for (let i = 0; i < 4; i++) ctx.fillRect(-22 + i * 11, -16, 6, 7);
  ctx.fillStyle = '#20242e';
  ctx.fillRect(14, -38, 4, 18);
  ctx.restore();
}

// ---- Characters ---------------------------------------------------------------

function drawMara(ctx, g) {
  const m = g.mara;
  const bob = m.walking ? Math.abs(Math.sin(m.bob)) * 4 : Math.sin(g.time * 2) * 1.2;
  const x = m.x;
  const y = m.y - bob;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(m.face, 1);
  // Cloak: a teal bell shape, readable by silhouette.
  ctx.fillStyle = PALETTE.teal;
  ctx.beginPath();
  ctx.moveTo(0, -78);
  ctx.quadraticCurveTo(20, -70, 22, -34);
  ctx.lineTo(26, 0);
  ctx.lineTo(-26, 0);
  ctx.lineTo(-22, -34);
  ctx.quadraticCurveTo(-20, -70, 0, -78);
  ctx.fill();
  // Hood and face.
  ctx.fillStyle = PALETTE.tealDark;
  ctx.beginPath();
  ctx.arc(0, -72, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(4, -70, 10, 0, Math.PI * 2);
  ctx.fill();
  // Hair strand and a small brass lantern at her belt.
  ctx.fillStyle = '#7a4a21';
  ctx.fillRect(-8, -78, 5, 14);
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.arc(14, -30, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a6a1e';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // Boots stepping.
  const step = m.walking ? Math.sin(m.bob) * 8 : 0;
  ctx.fillStyle = '#3a2415';
  ctx.fillRect(-14, -4 + Math.max(0, step) * 0.4, 12, 5);
  ctx.fillRect(4, -4 + Math.max(0, -step) * 0.4, 12, 5);
  ctx.restore();
}

function drawBram(ctx, g) {
  const b = g.bram;
  const x = b.x;
  const y = b.y + Math.sin(g.time * 1.6) * 1;
  ctx.save();
  ctx.translate(x, y);
  // Brown coat, shorter and rounder than Mara.
  ctx.fillStyle = '#6b4a2f';
  ctx.beginPath();
  ctx.moveTo(0, -66);
  ctx.quadraticCurveTo(18, -60, 20, -28);
  ctx.lineTo(23, 0);
  ctx.lineTo(-23, 0);
  ctx.lineTo(-20, -28);
  ctx.quadraticCurveTo(-18, -60, 0, -66);
  ctx.fill();
  // White beard and face.
  ctx.fillStyle = '#f2ede2';
  ctx.beginPath();
  ctx.moveTo(-11, -58);
  ctx.quadraticCurveTo(0, -34, 11, -58);
  ctx.quadraticCurveTo(8, -44, 0, -42);
  ctx.quadraticCurveTo(-8, -44, -11, -58);
  ctx.fill();
  ctx.fillStyle = '#e8b98d';
  ctx.beginPath();
  ctx.arc(0, -62, 11, 0, Math.PI * 2);
  ctx.fill();
  // Keeper's cap.
  ctx.fillStyle = '#2f3a4a';
  ctx.beginPath();
  ctx.arc(0, -70, 12, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-13, -72, 26, 4);
  // Cane.
  ctx.strokeStyle = '#8a5a30';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(26, -46);
  ctx.lineTo(30, 2);
  ctx.stroke();
  ctx.restore();
}

// ---- Cottage interior ----------------------------------------------------------

function drawCottage(ctx, g) {
  // Plaster wall and wooden floor.
  ctx.fillStyle = PALETTE.plaster;
  ctx.fillRect(0, 0, VIEW.w, 470);
  ctx.fillStyle = PALETTE.plasterDark;
  ctx.fillRect(0, 0, VIEW.w, 10);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(0, 470, VIEW.w, SCENE_H - 470);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (let i = 0; i < 6; i++) ctx.fillRect(0, 486 + i * 12, VIEW.w, 2);
  // Rug under the table.
  ctx.fillStyle = '#7a2e35';
  rr(ctx, 520, 486, 260, 44, 22);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 3;
  rr(ctx, 532, 494, 236, 28, 14);
  ctx.stroke();

  // Window on the left: dusk sky, sea and the lighthouse silhouette outside.
  ctx.save();
  ctx.beginPath();
  rr(ctx, 90, 90, 240, 210, 10);
  ctx.clip();
  ctx.fillStyle = skyGradient(ctx, g.dawn);
  ctx.fillRect(90, 90, 240, 210);
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.arc(250, 250, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.seaDusk;
  ctx.fillRect(90, 250, 240, 50);
  ctx.fillStyle = '#2a2f3a';
  ctx.fillRect(150, 150, 14, 150);
  ctx.fillRect(138, 150, 38, 26);
  ctx.fillStyle = g.flags.lampLit ? '#ffe9a8' : '#5a5140';
  ctx.fillRect(146, 156, 22, 14);
  ctx.restore();
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 10;
  rr(ctx, 90, 90, 240, 210, 10);
  ctx.stroke();
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(210, 90);
  ctx.lineTo(210, 300);
  ctx.moveTo(90, 195);
  ctx.lineTo(330, 195);
  ctx.stroke();

  // Fireplace, left of Bram, with a live glow.
  ctx.fillStyle = PALETTE.stone;
  rr(ctx, 330, 300, 130, 170, 8);
  ctx.fill();
  ctx.fillStyle = '#1a1210';
  rr(ctx, 355, 360, 80, 110, 6);
  ctx.fill();
  const flick = 0.75 + 0.25 * Math.sin(g.time * 7) * Math.sin(g.time * 3.1);
  const fire = ctx.createRadialGradient(395, 420, 4, 395, 420, 60);
  fire.addColorStop(0, `rgba(255, 190, 80, ${0.9 * flick})`);
  fire.addColorStop(1, 'rgba(255, 90, 20, 0)');
  ctx.fillStyle = fire;
  ctx.fillRect(330, 350, 130, 120);
  ctx.fillStyle = '#ff9a2e';
  ctx.beginPath();
  ctx.moveTo(395, 452);
  ctx.quadraticCurveTo(378, 420, 395, 392 - flick * 8);
  ctx.quadraticCurveTo(412, 420, 395, 452);
  ctx.fill();
  ctx.fillStyle = PALETTE.stoneLight;
  ctx.fillRect(322, 288, 146, 16);

  // Shelf on the right wall, holding the oil can until Mara takes it.
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(880, 320, 170, 12);
  ctx.fillRect(892, 332, 10, 26);
  ctx.fillRect(1028, 332, 10, 26);
  if (!g.flags.hasOil) {
    ctx.fillStyle = '#3f6d4e';
    rr(ctx, 928, 282, 44, 38, 6);
    ctx.fill();
    ctx.fillStyle = '#2c4f38';
    ctx.beginPath();
    ctx.moveTo(968, 290);
    ctx.lineTo(986, 272);
    ctx.lineTo(990, 280);
    ctx.lineTo(972, 296);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.gold;
    ctx.fillRect(942, 274, 14, 8);
  }
  // Framed chart of the bay above the shelf.
  ctx.fillStyle = '#e8d9b0';
  ctx.fillRect(1080, 130, 110, 80);
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 6;
  ctx.strokeRect(1080, 130, 110, 80);
  ctx.strokeStyle = '#2a4a6a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(1090, 195);
  ctx.quadraticCurveTo(1135, 165, 1180, 185);
  ctx.stroke();
  ctx.fillStyle = '#2a2f3a';
  ctx.fillRect(1128, 150, 8, 20);

  // Table in the middle with the cottage lamp.
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(560, 420, 170, 14);
  ctx.fillRect(580, 434, 12, 40);
  ctx.fillRect(700, 434, 12, 40);
  const lampGlow = g.flags.oilInLamp || g.flags.lampLit;
  if (lampGlow) {
    const lg = ctx.createRadialGradient(645, 396, 4, 645, 396, 90);
    lg.addColorStop(0, 'rgba(255, 210, 110, 0.55)');
    lg.addColorStop(1, 'rgba(255, 210, 110, 0)');
    ctx.fillStyle = lg;
    ctx.fillRect(545, 296, 200, 200);
  }
  ctx.fillStyle = '#3a2c1e';
  ctx.fillRect(638, 388, 14, 34);
  ctx.fillStyle = lampGlow ? '#ffe9a8' : '#c9b48a';
  ctx.beginPath();
  ctx.moveTo(630, 388);
  ctx.lineTo(660, 388);
  ctx.lineTo(654, 360);
  ctx.lineTo(636, 360);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2c4f38';
  ctx.beginPath();
  ctx.ellipse(645, 426, 16, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Bram's drawer (small chest) near the door.
  ctx.fillStyle = PALETTE.wood;
  rr(ctx, 1060, 420, 96, 58, 6);
  ctx.fill();
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 3;
  ctx.strokeRect(1072, 432, 72, 20);
  ctx.fillStyle = g.flags.hasKey ? PALETTE.gold : '#c9a86a';
  ctx.beginPath();
  ctx.arc(1108, 442, 5, 0, Math.PI * 2);
  ctx.fill();

  // Door to the cliff, far right, with a round window.
  ctx.fillStyle = PALETTE.woodDark;
  rr(ctx, 1180, 300, 84, 170, 10);
  ctx.fill();
  ctx.fillStyle = '#2c1e12';
  ctx.beginPath();
  ctx.arc(1222, 350, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = skyGradient(ctx, g.dawn);
  ctx.beginPath();
  ctx.arc(1222, 350, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.arc(1196, 400, 5, 0, Math.PI * 2);
  ctx.fill();

  drawBram(ctx, g);
  drawMara(ctx, g);
}

// ---- Cliff and lighthouse -------------------------------------------------------

function drawCliff(ctx, g) {
  drawSky(ctx, g);
  drawSea(ctx, g, 420);
  // Rocky shore band along the bottom: solid ground for Mara to stand on
  // anywhere in the scene, and a base for the cottage door.
  ctx.fillStyle = '#2e2b33';
  ctx.fillRect(0, 482, VIEW.w, SCENE_H - 482);
  ctx.fillStyle = '#3d3947';
  ctx.fillRect(0, 482, VIEW.w, 6);
  ctx.fillStyle = '#454052';
  for (const [rx, rw, rh] of [[120, 90, 14], [420, 70, 10], [1020, 110, 16], [1180, 80, 12]]) {
    ctx.beginPath();
    ctx.ellipse(rx, 486, rw / 2, rh / 2, 0, Math.PI, 0);
    ctx.fill();
  }
  // Rocky cliff the lighthouse stands on.
  ctx.fillStyle = '#3d3a44';
  ctx.beginPath();
  ctx.moveTo(640, 556);
  ctx.lineTo(700, 420);
  ctx.lineTo(960, 380);
  ctx.lineTo(1020, 556);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#4d4a56';
  ctx.beginPath();
  ctx.moveTo(700, 420);
  ctx.lineTo(760, 396);
  ctx.lineTo(900, 390);
  ctx.lineTo(960, 380);
  ctx.lineTo(940, 420);
  ctx.lineTo(720, 440);
  ctx.closePath();
  ctx.fill();
  // Grass tufts on the cliff edge.
  ctx.strokeStyle = '#5a7a4a';
  ctx.lineWidth = 3;
  for (const [x, y] of [[700, 428], [940, 420], [820, 396], [680, 470], [980, 470]]) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 6, y - 14);
    ctx.moveTo(x, y);
    ctx.lineTo(x + 2, y - 16);
    ctx.moveTo(x, y);
    ctx.lineTo(x + 8, y - 12);
    ctx.stroke();
  }

  // The lighthouse: white tower with red bands, gallery and lamp room.
  const lx = 830;
  ctx.fillStyle = '#e8e2d4';
  ctx.beginPath();
  ctx.moveTo(lx - 34, 396);
  ctx.lineTo(lx - 22, 180);
  ctx.lineTo(lx + 22, 180);
  ctx.lineTo(lx + 34, 396);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#b23a48';
  ctx.beginPath();
  ctx.moveTo(lx - 30, 330);
  ctx.lineTo(lx - 26, 286);
  ctx.lineTo(lx + 26, 286);
  ctx.lineTo(lx + 30, 330);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(lx - 25, 236);
  ctx.lineTo(lx - 22, 198);
  ctx.lineTo(lx + 22, 198);
  ctx.lineTo(lx + 25, 236);
  ctx.closePath();
  ctx.fill();
  // Gallery rail and lamp room.
  ctx.fillStyle = '#2f3a4a';
  ctx.fillRect(lx - 34, 168, 68, 12);
  ctx.fillStyle = g.flags.lampLit ? '#ffe9a8' : '#5a5140';
  ctx.fillRect(lx - 24, 128, 48, 40);
  ctx.strokeStyle = '#2f3a4a';
  ctx.lineWidth = 4;
  ctx.strokeRect(lx - 24, 128, 48, 40);
  ctx.beginPath();
  ctx.moveTo(lx - 30, 128);
  ctx.lineTo(lx, 104);
  ctx.lineTo(lx + 30, 128);
  ctx.closePath();
  ctx.fillStyle = '#b23a48';
  ctx.fill();
  // The beam, sweeping when the lamp burns.
  if (g.flags.lampLit) {
    const ang = -0.5 + 0.5 * Math.sin(g.time * 0.7);
    ctx.save();
    ctx.translate(lx, 148);
    ctx.rotate(ang);
    const beam = ctx.createLinearGradient(0, 0, 900, 0);
    beam.addColorStop(0, 'rgba(255, 233, 168, 0.85)');
    beam.addColorStop(1, 'rgba(255, 233, 168, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.lineTo(900, -70);
    ctx.lineTo(900, 70);
    ctx.lineTo(0, 8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    const halo = ctx.createRadialGradient(lx, 148, 4, lx, 148, 90);
    halo.addColorStop(0, 'rgba(255, 233, 168, 0.8)');
    halo.addColorStop(1, 'rgba(255, 233, 168, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(lx - 100, 48, 200, 200);
  }

  // Lens cabinet at the tower's foot, with a brass-framed glass door.
  ctx.fillStyle = PALETTE.wood;
  rr(ctx, 756, 420, 100, 66, 6);
  ctx.fill();
  ctx.fillStyle = g.flags.lensOpen ? '#ffe9a8' : '#1d2b4a';
  ctx.fillRect(768, 432, 76, 42);
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 3;
  ctx.strokeRect(768, 432, 76, 42);
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.arc(836, 453, 4, 0, Math.PI * 2);
  ctx.fill();

  // Door back to the cottage, a small wooden hut door on the left.
  ctx.fillStyle = PALETTE.woodDark;
  rr(ctx, 1080, 380, 84, 120, 10);
  ctx.fill();
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.arc(1096, 440, 5, 0, Math.PI * 2);
  ctx.fill();

  // A few gulls.
  ctx.strokeStyle = 'rgba(30,30,40,0.8)';
  ctx.lineWidth = 2;
  for (const [gx, gy, ph] of [[300, 120, 0], [380, 90, 2], [520, 150, 4]]) {
    const flap = Math.sin(g.time * 3 + ph) * 4;
    ctx.beginPath();
    ctx.moveTo(gx - 10, gy);
    ctx.quadraticCurveTo(gx - 3, gy - 6 - flap, gx, gy);
    ctx.quadraticCurveTo(gx + 3, gy - 6 - flap, gx + 10, gy);
    ctx.stroke();
  }

  drawMara(ctx, g);
}

// ---- Hotspots, dialogue, inventory --------------------------------------------

function drawHotspots(ctx, g) {
  const pulse = 0.6 + 0.4 * Math.sin(g.time * 3);
  for (const h of hotspots(g)) {
    const isHover = g.hover && g.hover.id === h.id;
    const isHi = g.highlight === h.id;
    const alpha = isHover || isHi ? 1 : 0.55 + 0.3 * pulse;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = isHover ? '#ffe9a8' : PALETTE.gold;
    ctx.lineWidth = isHover ? 4 : 3;
    ctx.setLineDash([10, 6]);
    ctx.beginPath();
    ctx.arc(h.x, h.y, h.r * (isHover ? 1.06 : 1), 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    // Small diamond marker at the hotspot's centre.
    ctx.fillStyle = isHover ? '#ffe9a8' : PALETTE.gold;
    ctx.beginPath();
    ctx.moveTo(h.x, h.y - 8);
    ctx.lineTo(h.x + 8, h.y);
    ctx.lineTo(h.x, h.y + 8);
    ctx.lineTo(h.x - 8, h.y);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Label chip: above the hotspot, or below it when the hotspot sits high
    // (the drawer, whose label would collide with the door's).
    const text = `${h.verb} · ${h.label}`;
    ctx.font = 'bold 17px Georgia, serif';
    const w = ctx.measureText(text).width + 22;
    const lx = Math.max(8, Math.min(VIEW.w - w - 8, h.x - w / 2));
    const ly = h.below ? h.y + h.r + 8 : Math.max(44, h.y - h.r - 34);
    ctx.save();
    ctx.globalAlpha = 0.92;
    ctx.fillStyle = 'rgba(20, 14, 10, 0.88)';
    rr(ctx, lx, ly, w, 28, 14);
    ctx.fill();
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 1.5;
    rr(ctx, lx, ly, w, 28, 14);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#ffe9a8';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, lx + w / 2, ly + 15);
    ctx.restore();
  }
}

function drawObjective(ctx, g) {
  ctx.font = 'bold 19px Georgia, serif';
  const w = ctx.measureText(g.objective).width + 28;
  ctx.fillStyle = 'rgba(20, 14, 10, 0.82)';
  rr(ctx, 12, 10, w, 32, 16);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 1.5;
  rr(ctx, 12, 10, w, 32, 16);
  ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(g.objective, 26, 27);
}

function drawDialogBar(ctx, g) {
  ctx.fillStyle = '#171008';
  ctx.fillRect(0, DIALOG_Y, VIEW.w, DIALOG_H);
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(0, DIALOG_Y, VIEW.w, 3);
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillStyle = PALETTE.gold;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(g.dialog.speaker, 28, DIALOG_Y + 28);
  ctx.font = '21px Georgia, serif';
  ctx.fillStyle = PALETTE.paper;
  // One dialogue line, wrapped to fit the bar.
  const words = g.dialog.text.split(' ');
  let line = '';
  const lines = [];
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > VIEW.w - 56 && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  lines.slice(0, 2).forEach((ln, i) => {
    ctx.fillText(ln, 28, DIALOG_Y + 56 + i * 24);
  });
}

function drawInventory(ctx, g) {
  ctx.fillStyle = '#241a12';
  ctx.fillRect(0, INV_Y, VIEW.w, INV_H);
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(0, INV_Y, VIEW.w, 2);
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillStyle = '#c9a86a';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('INVENTORY', 28, INV_Y + INV_H / 2);
  // Two slots, always drawn — filled or empty.
  for (let i = 0; i < 2; i++) {
    const sx = 180 + i * 190;
    const sy = INV_Y + 10;
    ctx.fillStyle = '#171008';
    rr(ctx, sx, sy, 170, 52, 10);
    ctx.fill();
    ctx.strokeStyle = PALETTE.goldDim;
    ctx.lineWidth = 1.5;
    rr(ctx, sx, sy, 170, 52, 10);
    ctx.stroke();
    const id = g.inventory.slots[i];
    if (id) {
      drawItemIcon(ctx, id, sx + 34, sy + 26, 52);
      ctx.font = 'bold 17px Georgia, serif';
      ctx.fillStyle = PALETTE.paper;
      ctx.fillText(ITEMS[id].name, sx + 66, sy + 27);
    } else {
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = 'rgba(201, 168, 106, 0.5)';
      rr(ctx, sx + 8, sy + 8, 154, 36, 8);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = 'italic 15px Georgia, serif';
      ctx.fillStyle = 'rgba(201, 168, 106, 0.6)';
      ctx.fillText('empty', sx + 66, sy + 27);
    }
  }
  // Title and hint, right side.
  ctx.font = 'italic 16px Georgia, serif';
  ctx.fillStyle = '#c9a86a';
  ctx.textAlign = 'right';
  ctx.fillText(GAME_TITLE, VIEW.w - 28, INV_Y + 26);
  ctx.fillText('Click a glowing hotspot — Mara walks there, then acts.  [M] sound', VIEW.w - 28, INV_Y + 50);
  ctx.textAlign = 'left';
}

// ---- Main render ----------------------------------------------------------------

export function render(ctx, g) {
  ctx.clearRect(0, 0, VIEW.w, VIEW.h);
  if (g.scene === 'cottage') drawCottage(ctx, g);
  else drawCliff(ctx, g);
  drawHotspots(ctx, g);
  drawObjective(ctx, g);
  drawDialogBar(ctx, g);
  drawInventory(ctx, g);
}
