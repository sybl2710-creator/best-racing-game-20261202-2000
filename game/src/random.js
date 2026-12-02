// Seeded random number generator and helpers for deterministic gameplay and shots

export function createSeededRandom(seed) {
  let s = Math.floor(seed) | 0;
  return function() {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createRandomHelpers(seed) {
  const next = createSeededRandom(seed);
  return {
    next,
    intRange(min, max) {
      return Math.floor(min + next() * (max - min + 1));
    },
    pick(arr) {
      if (!arr || arr.length === 0) return null;
      return arr[Math.floor(next() * arr.length)];
    },
    chance(prob) {
      return next() < prob;
    }
  };
}
