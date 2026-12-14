// Deterministic seeded randomness (mulberry32): the same seed always deals
// the same day of fishing, which is what makes the screenshots reproducible
// and a lucky streak something you can actually go back and check.

export function createRandom(seed) {
  let state = (seed >>> 0) || 0x9e3779b9;
  function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  return {
    next,
    /** Uniform in [low, high). */
    range(low, high) { return low + next() * (high - low); },
    /** Integer in [low, high] inclusive. */
    int(low, high) { return low + Math.floor(next() * (high - low + 1)); },
    chance(p) { return next() < p; },
    pick(list) { return list[Math.floor(next() * list.length)]; },
    /** Weighted pick: items carry a numeric `weight` field (or weightOf). */
    weighted(list, weightOf = (item) => item.weight) {
      let total = 0;
      for (const item of list) total += Math.max(0, weightOf(item));
      let roll = next() * total;
      for (const item of list) {
        roll -= Math.max(0, weightOf(item));
        if (roll <= 0) return item;
      }
      return list[list.length - 1];
    },
  };
}
