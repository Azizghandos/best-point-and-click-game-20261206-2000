// Deterministic randomness for Emberlight. One seeded generator drives the
// stars, the sea shimmer and the fireflies, so every screenshot state renders
// the same way every time it is opened with the same seed.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A fixed table of star positions, built once from a seed, so the night sky
// never twinkles differently between two renders of the same shot.
export function makeStars(seed, count, w, h) {
  const rnd = mulberry32(seed);
  const stars = [];
  for (let i = 0; i < count; i++) {
    stars.push({
      x: rnd() * w,
      y: rnd() * h * 0.55,
      r: 0.6 + rnd() * 1.6,
      tw: rnd() * Math.PI * 2,
    });
  }
  return stars;
}

// Gentle ease for Mara's walk and for the dawn transition.
export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function smooth(t) {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
}
