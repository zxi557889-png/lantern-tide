// Screenshot staging behind ?shot=cover|cast|catch|shop. Each scene is a
// real moment of the game — same state, same renderer — posed at the instant
// that tells its story: the dusk fight, the dawn plunge, the landed prize,
// and the shop ledger at day's end. Deterministic for a given seed.

import { PHASE, banner, say } from './fishing-day.js';
import { speciesById } from './species.js';

function fish(id, kg, price, sold = false) {
  return { sp: speciesById(id), kg, price, hour: 12, spot: 'Lantern Pier', sold };
}

function stockCreel(s) {
  s.log = [
    fish('perch', 0.6, 9, true), fish('trout', 1.8, 64, true),
    fish('carp', 2.4, 41, true), fish('bream', 1.9, 39),
    fish('eel', 0.8, 42), fish('emberkoi', 2.9, 188),
  ];
  s.creel = s.log.filter((f) => !f.sold);
  s.stats.landed = 6;
}

export function stageShot(s, name) {
  s.t = 14.37; // a fixed instant: waves, gulls and lanterns pose the same way
  if (name === 'cover') {
    // Dusk in the deep channel, mid-fight with the legend itself.
    s.hour = 18.62; s.spotIdx = 2;
    s.coins = 128; s.earned = 342;
    s.gear = { rod: 1, line: 1, bait: 1 };
    stockCreel(s);
    s.phase = PHASE.FIGHT;
    s.power = 0.88;
    s.hooked = fish('moonkoi', 4.6, 736);
    s.fight = {
      distance: 38, maxDistance: 86, tension: 58, stamina: 0.8,
      surgeState: 'surge', surgeT: 0.62, snapMeter: 0, slackMeter: 0,
      age: 6, fishX: 700, fishY: 404, leap: 0.88,
    };
    s.holding = true;
    banner(s, 'THE MOON KOI!', 99);
    say(s, 'Hold to reel, release to rest. Keep the needle in the green!', 99);
    for (let i = 0; i < 34; i++) {
      s.particles.push({
        x: 700 + s.rng.range(-150, 150), y: 452 + s.rng.range(-16, 8),
        vx: s.rng.range(-90, 90), vy: s.rng.range(-240, -70),
        life: s.rng.range(0.3, 0.75), size: s.rng.range(2.4, 5.4),
      });
    }
    s.ripples.push({ x: 700, y: 458, r: 120, life: 0.9 }, { x: 700, y: 458, r: 70, life: 1 });
  } else if (name === 'cast') {
    // First light, a far cast, and the bobber has just plunged.
    s.hour = 7.08; s.spotIdx = 0;
    s.coins = 64; s.earned = 0;
    s.log = [fish('perch', 0.5, 8), fish('dace', 0.3, 7)];
    s.creel = [...s.log];
    s.stats.landed = 2; s.stats.casts = 5;
    s.phase = PHASE.BITE;
    s.power = 0.86;
    s.cast = { zone: 'far', power: 0.86 };
    s.bobber = { x: 1052, y: 428, dip: 17 };
    s.biteLeft = 0.62;
    say(s, 'Far cast (86%) — and the bobber plunges! Strike NOW, not at nibbles!', 99);
    s.ripples.push({ x: 1052, y: 432, r: 44, life: 0.95 }, { x: 1052, y: 432, r: 22, life: 1 });
    for (let i = 0; i < 16; i++) {
      s.particles.push({
        x: 1052 + s.rng.range(-34, 34), y: 428,
        vx: s.rng.range(-70, 70), vy: s.rng.range(-190, -60),
        life: s.rng.range(0.3, 0.7), size: s.rng.range(2, 4.6),
      });
    }
  } else if (name === 'catch') {
    // Midday in the reeds, an Ember Koi just landed, log filling up.
    s.hour = 12.42; s.spotIdx = 1;
    s.coins = 96; s.earned = 114;
    s.gear = { rod: 0, line: 1, bait: 1 };
    stockCreel(s);
    s.lastCatch = s.creel[s.creel.length - 1];
    s.phase = PHASE.CATCH;
  } else if (name === 'shop') {
    // Lanterns lit, creel heavy, one upgrade away from the good rod.
    s.hour = 19.18; s.spotIdx = 0;
    s.coins = 214; s.earned = 386;
    s.gear = { rod: 1, line: 1, bait: 0 };
    s.log = [
      fish('trout', 2.1, 74, true), fish('catfish', 4.8, 108, true),
      fish('sturgeon', 9.4, 357, true), fish('bream', 2.2, 45),
      fish('eel', 0.9, 46), fish('emberkoi', 3.1, 202),
    ];
    s.creel = s.log.filter((f) => !f.sold);
    s.stats = { casts: 23, bites: 14, landed: 11, escaped: 2, snapped: 1, spooked: 2 };
    s.phase = PHASE.SHOP;
    s.returnPhase = PHASE.IDLE;
  }
  return s;
}
