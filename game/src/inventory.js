// The inventory strip: Mara carries at most two objects, and the strip at the
// bottom of the screen always shows them — an oil can and a brass key. Items
// are drawn as small painted icons, never as text alone.

export const ITEMS = {
  oil: { id: 'oil', name: 'Oil Can', blurb: 'Lamp oil, the last can.' },
  key: { id: 'key', name: 'Brass Key', blurb: 'Bram’s key to the lens cabinet.' },
};

export function createInventory() {
  return { slots: [] };
}

export function addItem(inv, id) {
  if (!inv.slots.includes(id)) inv.slots.push(id);
}

export function removeItem(inv, id) {
  inv.slots = inv.slots.filter((s) => s !== id);
}

export function hasItem(inv, id) {
  return inv.slots.includes(id);
}

// Draw one inventory icon inside a slot box.
export function drawItemIcon(ctx, id, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  if (id === 'oil') {
    // Squat oil can with a spout and handle.
    ctx.fillStyle = '#3f6d4e';
    ctx.beginPath();
    ctx.roundRect(-s * 0.32, -s * 0.18, s * 0.64, s * 0.42, s * 0.08);
    ctx.fill();
    ctx.fillStyle = '#2c4f38';
    ctx.beginPath();
    ctx.moveTo(s * 0.28, -s * 0.12);
    ctx.lineTo(s * 0.48, -s * 0.34);
    ctx.lineTo(s * 0.52, -s * 0.24);
    ctx.lineTo(s * 0.34, -s * 0.02);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#2c4f38';
    ctx.lineWidth = s * 0.06;
    ctx.beginPath();
    ctx.arc(-s * 0.34, -s * 0.05, s * 0.16, Math.PI * 0.5, Math.PI * 1.5);
    ctx.stroke();
    ctx.fillStyle = '#f2c14e';
    ctx.fillRect(-s * 0.1, -s * 0.3, s * 0.2, s * 0.12);
  } else if (id === 'key') {
    // Old brass key: ring bow, shaft, two teeth.
    ctx.strokeStyle = '#f2c14e';
    ctx.lineWidth = s * 0.09;
    ctx.beginPath();
    ctx.arc(-s * 0.22, 0, s * 0.16, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-s * 0.06, 0);
    ctx.lineTo(s * 0.42, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(s * 0.3, 0);
    ctx.lineTo(s * 0.3, s * 0.16);
    ctx.moveTo(s * 0.42, 0);
    ctx.lineTo(s * 0.42, s * 0.2);
    ctx.stroke();
  }
  ctx.restore();
}
