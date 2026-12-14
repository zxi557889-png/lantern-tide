// Lantern Tide — every tuning number, spot and piece of tackle in one place.
// The playfield is a fixed 1280x800 logical scene; the renderer scales it to
// the window, so no rule below depends on the screen size.

export const VIEW = { width: 1280, height: 800, horizon: 330, waterTop: 330 };
export const STEP = 1 / 60;

/** One fishing day: first light to last lantern, in game-clock hours. */
export const DAY = {
  startHour: 6, // 06:00, pink sky, fish feeding
  endHour: 20, // 20:00, dusk gone, shop shutters down
  secondsPerHour: 26, // a full day plays in about six minutes
  goalCoins: 800, // sell this much by dusk — or land the Moon Koi — to win the day
  startCoins: 40,
};

/**
 * The three places you can stand. Spot choice is a real decision: the reeds
 * are fast and small, the pier is honest all day, the deep channel is slow,
 * heavy and where the legends live. `depth` tints the water, `cast` scales
 * how far a full-power cast lands.
 */
export const SPOTS = [
  {
    id: 'pier', key: '1', name: 'Lantern Pier',
    blurb: 'Honest water. Trout at dawn, koi at dusk.',
    depth: 0.45, cast: 1.0, biteRate: 1.0, sizeBonus: 1.0,
  },
  {
    id: 'reeds', key: '2', name: 'Reed Shallows',
    blurb: 'Quick bites, small fish, carp in the weeds.',
    depth: 0.2, cast: 0.8, biteRate: 1.45, sizeBonus: 0.85,
  },
  {
    id: 'deep', key: '3', name: 'Deep Channel',
    blurb: 'Slow, dark, heavy. Bring a strong line.',
    depth: 0.85, cast: 1.15, biteRate: 0.72, sizeBonus: 1.3,
  },
];

/**
 * Tackle, three ladders of three. Each rung changes how the cast, the bite
 * or the fight actually feels — nothing here is a cosmetic +1.
 *  rod:  reel speed and how long the strike window stays open
 *  line: how much tension abuse the line forgives before it snaps
 *  bait: how soon fish find you, and how choosy the big ones get
 */
export const GEAR = {
  rod: [
    { name: 'Bamboo Pole', price: 0, reel: 1.0, strikeWindow: 0.85, note: 'Grandad\u2019s. It bends, mostly.' },
    { name: 'Willow Rod', price: 90, reel: 1.35, strikeWindow: 1.05, note: 'Reels faster, strike window wider.' },
    { name: 'Lantern Rod', price: 260, reel: 1.75, strikeWindow: 1.3, note: 'Carbon and brass. A joy to hold.' },
  ],
  line: [
    { name: 'Cotton Line', price: 0, strength: 1.0, note: 'Snaps if you bully it.' },
    { name: 'Braided Line', price: 80, strength: 1.6, note: 'Forgives a surge or two.' },
    { name: 'Moonwire', price: 240, strength: 2.6, note: 'Nearly unbreakable. Nearly.' },
  ],
  bait: [
    { name: 'Garden Worms', price: 0, lure: 1.0, rarity: 1.0, note: 'Everything eats a worm.' },
    { name: 'Glow Shrimp', price: 70, lure: 1.4, rarity: 1.5, note: 'Bites sooner, better fish.' },
    { name: 'Star-Anise Dough', price: 210, lure: 1.8, rarity: 2.3, note: 'The koi cannot resist it.' },
  ],
};
export const GEAR_KINDS = ['rod', 'line', 'bait'];

/** Cast and fight tuning. Tension lives on a 0..100 scale. */
export const CAST = {
  chargeSeconds: 1.15, // hold this long for a full-power cast
  minDistance: 300, // logical px from the rod tip at zero power
  maxDistance: 880,
  flySeconds: 0.85,
};

export const FIGHT = {
  greenLow: 34, // keep the needle in the green: fastest, safest reeling
  greenHigh: 76,
  dangerHigh: 92, // above this the line is screaming
  slackLow: 12, // below this the hook is falling out
  reelRate: 12.5, // distance units per second at full green-zone reel
  runRate: 9, // how fast a fish takes line back when you rest it
  tensionRise: 46, // per second while holding
  tensionFall: 52, // per second while resting
  snapSeconds: 1.1, // time in the red before the line parts (x line strength)
  slackSeconds: 1.6, // time slack before the hook drops out
};

/** Feeding mood by hour: dawn and dusk are golden, midday is a siesta. */
export function feedingAt(hour) {
  if (hour < 8.5) return { label: 'Dawn feed', rate: 1.5 };
  if (hour < 11) return { label: 'Morning rise', rate: 1.1 };
  if (hour < 15.5) return { label: 'Midday siesta', rate: 0.62 };
  if (hour < 18) return { label: 'Afternoon stir', rate: 1.05 };
  return { label: 'Dusk frenzy', rate: 1.65 };
}

/** "18:42" from a fractional hour. */
export function clockText(hour) {
  const h = Math.floor(hour);
  const m = Math.floor((hour - h) * 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}
