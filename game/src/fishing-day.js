// The day itself: one state object and every rule that moves it. Casts are
// charged and released, bites must be read (a nibble is not a bite, and
// striking at one spooks the fish), and the fight is a tension needle you
// nurse in the green while the fish surges. The renderer only reads this
// state; input only calls press / release / chooseSpot / shop verbs.

import { CAST, DAY, FIGHT, GEAR, GEAR_KINDS, SPOTS, feedingAt } from './config.js';
import { SPECIES, biteWeight } from './species.js';
import { sound } from './audio.js';

export const PHASE = {
  TITLE: 'title', IDLE: 'idle', CHARGING: 'charging', FLYING: 'flying',
  WAITING: 'waiting', BITE: 'bite', FIGHT: 'fight', CATCH: 'catch',
  SHOP: 'shop', LOG: 'log', END: 'end',
};

export const spotOf = (s) => SPOTS[s.spotIdx];
export const gearOf = (s, kind) => GEAR[kind][s.gear[kind]];
export const creelValue = (s) => s.creel.reduce((sum, f) => sum + f.price, 0);
export const goalMet = (s) => s.earned >= DAY.goalCoins || s.landedLegend;

export function createDay(rng) {
  const shadows = [];
  for (let i = 0; i < 8; i++) {
    shadows.push({
      x: rng.range(380, 1240), y: rng.range(400, 720),
      speed: rng.range(14, 42) * (rng.chance(0.5) ? 1 : -1),
      len: rng.range(46, 110), sp: rng.pick(SPECIES), phase: rng.range(0, 6.28),
    });
  }
  return {
    rng, phase: PHASE.TITLE, returnPhase: PHASE.IDLE,
    t: 0, hour: DAY.startHour, pendingEnd: false,
    coins: DAY.startCoins, earned: 0, spent: 0,
    creel: [], log: [], gear: { rod: 0, line: 0, bait: 0 }, spotIdx: 0,
    holding: false, chargeT: 0, power: 0,
    cast: null, bobber: null, wait: null, biteLeft: 0,
    hooked: null, fight: null, lastCatch: null, landedLegend: false,
    message: '', messageUntil: 0, banner: '', bannerUntil: 0,
    particles: [], ripples: [], shadows,
    stats: { casts: 0, bites: 0, landed: 0, escaped: 0, snapped: 0, spooked: 0 },
    reelTickT: 0,
  };
}

export function say(s, text, seconds = 2.6) {
  s.message = text; s.messageUntil = s.t + seconds;
}
export function banner(s, text, seconds = 1.6) {
  s.banner = text; s.bannerUntil = s.t + seconds;
}

export function startDay(s) {
  s.phase = PHASE.IDLE;
  say(s, 'Dawn on the pier. Hold SPACE to charge a cast — sell 800 coins of fish by dusk!', 4.5);
}

/** Where a cast of this power lands, and what water that puts you in. */
export function castLanding(s, power) {
  const spot = spotOf(s);
  const reach = Math.min(1, power * spot.cast);
  return {
    x: 500 + reach * 660,
    y: 600 - reach * 205,
    zone: power < 0.38 ? 'near' : power < 0.72 ? 'mid' : 'far',
  };
}

export function chooseSpot(s, idx) {
  if (s.phase !== PHASE.IDLE && s.phase !== PHASE.TITLE) return;
  if (idx === s.spotIdx) return;
  s.spotIdx = idx;
  const spot = spotOf(s);
  say(s, `${spot.name} — ${spot.blurb}`, 3.2);
  sound.plip();
}

// ---- the one-button verbs -------------------------------------------------

export function press(s) {
  sound.unlock();
  s.holding = true;
  switch (s.phase) {
    case PHASE.TITLE: startDay(s); s.holding = false; break;
    case PHASE.IDLE:
      s.phase = PHASE.CHARGING; s.chargeT = 0; s.power = 0;
      break;
    case PHASE.WAITING:
      if (s.wait && s.wait.nibbling > 0) {
        // Struck at a nibble: the fish was only tasting. It is gone now.
        s.stats.spooked++;
        say(s, 'Too soon — that was only a nibble. You spooked it!', 3);
        sound.escape();
        beginWait(s, 1.8);
      } else {
        say(s, 'Reeled in empty. Watch the bobber: strike only when it plunges.', 3);
        s.phase = PHASE.IDLE; s.bobber = null; s.wait = null;
      }
      s.holding = false;
      break;
    case PHASE.BITE: hookFish(s); break;
    case PHASE.CATCH: dismissCatch(s); s.holding = false; break;
    default: break; // fight: holding is the verb, handled in update
  }
}

export function release(s) {
  const wasHolding = s.holding;
  s.holding = false;
  if (s.phase === PHASE.CHARGING && wasHolding) launchCast(s);
}

function launchCast(s) {
  const land = castLanding(s, s.power);
  s.cast = {
    t: 0, power: s.power, zone: land.zone,
    fromX: 408, fromY: 318, toX: land.x, toY: land.y, x: 408, y: 318,
  };
  s.phase = PHASE.FLYING;
  s.stats.casts++;
  sound.cast();
}

function beginWait(s, extraSeconds = 0) {
  const spot = spotOf(s);
  const rate = spot.biteRate * feedingAt(s.hour).rate * gearOf(s, 'bait').lure;
  const total = Math.max(1.4, s.rng.range(3.2, 9.0) / rate) + extraSeconds;
  const nibbleCount = s.rng.int(1, 3);
  const nibbles = [];
  for (let i = 0; i < nibbleCount; i++) nibbles.push(total * (0.25 + 0.6 * (i + s.rng.next()) / nibbleCount));
  s.wait = { left: total, total, nibbles, nibbling: 0 };
  s.phase = PHASE.WAITING;
}

function rollFish(s) {
  const spot = spotOf(s);
  const zone = s.cast ? s.cast.zone : 'mid';
  const bait = gearOf(s, 'bait');
  const sp = s.rng.weighted(SPECIES, (f) => biteWeight(f, spot.id, s.hour, zone, bait.rarity));
  const sizeRoll = Math.pow(s.rng.next(), 0.72); // big ones are rarer than small
  const kg = (sp.kg[0] + (sp.kg[1] - sp.kg[0]) * sizeRoll) * spot.sizeBonus;
  const price = Math.max(1, Math.round(kg * sp.pricePerKg * s.rng.range(0.9, 1.15)));
  return { sp, kg: Math.round(kg * 10) / 10, price, hour: s.hour, spot: spot.name, sold: false };
}

function hookFish(s) {
  s.hooked = rollFish(s);
  const dist = 46 + s.power * 54; // a far cast is a longer fight home
  s.fight = {
    distance: dist, maxDistance: dist + 26, tension: 42,
    stamina: s.hooked.sp.stamina, surgeState: 'calm',
    surgeT: s.rng.range(1.4, 2.6), snapMeter: 0, slackMeter: 0,
    age: 0, fishX: s.bobber.x, fishY: s.bobber.y, leap: 0,
  };
  s.phase = PHASE.FIGHT;
  s.stats.bites++;
  banner(s, 'HOOKED!', 1.1);
  say(s, 'Hold to reel, release to rest. Keep the needle in the green!', 3.4);
  sound.strike();
  splash(s, s.bobber.x, s.bobber.y, 26);
}

function landFish(s) {
  const fish = s.hooked;
  s.creel.push(fish);
  s.log.push(fish);
  s.lastCatch = fish;
  s.stats.landed++;
  if (fish.sp.id === 'moonkoi') s.landedLegend = true;
  s.phase = PHASE.CATCH;
  s.hooked = null; s.fight = null; s.bobber = null;
  sound.catchFish(fish.sp.rarity);
  splash(s, 430, 520, 40);
}

export function dismissCatch(s) {
  if (s.phase !== PHASE.CATCH) return;
  s.phase = PHASE.IDLE;
  if (s.pendingEnd) endDay(s);
  else if (goalMet(s)) say(s, 'Goal met! Keep fishing for glory, or sell up at the shop (B).', 3.4);
}

function loseFish(s, how) {
  if (how === 'snap') { s.stats.snapped++; banner(s, 'LINE SNAPPED!', 1.6); sound.snap(); }
  else { s.stats.escaped++; banner(s, 'IT GOT AWAY…', 1.6); sound.escape(); }
  say(s, how === 'snap'
    ? 'Too much tension for too long. Ease off when it surges — or buy stronger line.'
    : 'Slack line, dropped hook. Keep some bend in the rod.', 3.6);
  s.hooked = null; s.fight = null; s.bobber = null;
  s.phase = PHASE.IDLE;
  if (s.pendingEnd) endDay(s);
}

// ---- shop and log -----------------------------------------------------------

export function toggleShop(s) {
  if (s.phase === PHASE.SHOP) { s.phase = s.returnPhase; return; }
  if (s.phase !== PHASE.IDLE && s.phase !== PHASE.CATCH) return;
  s.returnPhase = s.phase === PHASE.CATCH ? PHASE.IDLE : s.phase;
  s.phase = PHASE.SHOP;
}
export function toggleLog(s) {
  if (s.phase === PHASE.LOG) { s.phase = s.returnPhase; return; }
  if (s.phase !== PHASE.IDLE && s.phase !== PHASE.CATCH) return;
  s.returnPhase = s.phase === PHASE.CATCH ? PHASE.IDLE : s.phase;
  s.phase = PHASE.LOG;
}

export function sellCreel(s) {
  if (s.creel.length === 0) { say(s, 'Creel is empty — nothing to sell yet.', 2.4); sound.denied(); return 0; }
  const total = creelValue(s);
  for (const f of s.creel) f.sold = true;
  s.creel = [];
  s.coins += total;
  s.earned += total;
  say(s, `Sold the creel for ${total} coins. ${s.earned} / ${DAY.goalCoins} toward the goal.`, 3.4);
  sound.coin();
  return total;
}

export function buyGear(s, kind) {
  const tier = s.gear[kind];
  const next = GEAR[kind][tier + 1];
  if (!next) { say(s, `Best ${kind} money can buy, already yours.`, 2.4); return false; }
  if (s.coins < next.price) {
    say(s, `${next.name} costs ${next.price} — you have ${s.coins}. Sell some fish first (S).`, 3);
    sound.denied();
    return false;
  }
  s.coins -= next.price;
  s.spent += next.price;
  s.gear[kind]++;
  say(s, `${next.name} is yours. ${next.note}`, 3.2);
  sound.buy();
  return true;
}
export { GEAR_KINDS };

function endDay(s) {
  s.phase = PHASE.END;
  s.pendingEnd = false;
  if (goalMet(s)) sound.fanfare();
}

// ---- per-frame update -------------------------------------------------------

export function splash(s, x, y, count) {
  for (let i = 0; i < count; i++) {
    s.particles.push({
      x, y, vx: s.rng.range(-130, 130), vy: s.rng.range(-260, -60),
      life: s.rng.range(0.35, 0.8), size: s.rng.range(2, 5),
    });
  }
  s.ripples.push({ x, y, r: 6, life: 1 });
}

export function updateDay(s, dt) {
  s.t += dt;
  for (const sh of s.shadows) {
    sh.x += sh.speed * dt;
    if (sh.x > 1330) sh.x = 350;
    if (sh.x < 330) sh.x = 1300;
  }
  s.particles = s.particles.filter((p) => {
    p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 640 * dt;
    return p.life > 0;
  });
  s.ripples = s.ripples.filter((r) => { r.life -= dt * 0.7; r.r += 46 * dt; return r.life > 0; });

  const clockRuns = ![PHASE.TITLE, PHASE.SHOP, PHASE.LOG, PHASE.CATCH, PHASE.END].includes(s.phase);
  if (clockRuns) {
    s.hour += dt / DAY.secondsPerHour;
    if (s.hour >= DAY.endHour) {
      s.hour = DAY.endHour;
      if (s.phase === PHASE.IDLE || s.phase === PHASE.CHARGING) endDay(s);
      else s.pendingEnd = true;
    }
  }

  switch (s.phase) {
    case PHASE.CHARGING: {
      s.chargeT += dt;
      const cycle = (s.chargeT / CAST.chargeSeconds) % 2;
      s.power = cycle < 1 ? cycle : 2 - cycle; // ping-pong: timing is the skill
      break;
    }
    case PHASE.FLYING: {
      const c = s.cast;
      c.t += dt / CAST.flySeconds;
      const k = Math.min(1, c.t);
      c.x = c.fromX + (c.toX - c.fromX) * k;
      c.y = c.fromY + (c.toY - c.fromY) * k - Math.sin(k * Math.PI) * 190;
      if (c.t >= 1) {
        s.bobber = { x: c.toX, y: c.toY, dip: 0 };
        splash(s, c.toX, c.toY, 14);
        sound.plip();
        say(s, c.zone === 'far' ? 'Far cast — shy, valuable water out there.'
          : c.zone === 'near' ? 'Short cast, quick bites, small fish.'
            : 'A comfortable mid cast. Now… patience.', 2.6);
        beginWait(s);
      }
      break;
    }
    case PHASE.WAITING: {
      const w = s.wait;
      w.left -= dt;
      w.nibbling = Math.max(0, w.nibbling - dt);
      const elapsed = w.total - w.left;
      while (w.nibbles.length && elapsed >= w.nibbles[0]) {
        w.nibbles.shift();
        w.nibbling = 0.55;
        sound.nibble();
        s.ripples.push({ x: s.bobber.x, y: s.bobber.y, r: 4, life: 0.8 });
      }
      s.bobber.dip = w.nibbling > 0 ? Math.sin((0.55 - w.nibbling) / 0.55 * Math.PI) * 7 : 0;
      if (w.left <= 0) {
        s.phase = PHASE.BITE;
        s.biteLeft = gearOf(s, 'rod').strikeWindow;
        banner(s, 'STRIKE!', gearOf(s, 'rod').strikeWindow);
        sound.bite();
        splash(s, s.bobber.x, s.bobber.y, 18);
      }
      break;
    }
    case PHASE.BITE: {
      s.biteLeft -= dt;
      s.bobber.dip = 16 + Math.sin(s.t * 30) * 3;
      if (s.biteLeft <= 0) {
        s.stats.escaped++;
        say(s, 'Gone. The plunge is the moment — strike then, not before.', 3.2);
        sound.escape();
        s.bobber = null; s.wait = null; s.phase = PHASE.IDLE;
        if (s.pendingEnd) endDay(s);
      }
      break;
    }
    case PHASE.FIGHT: updateFight(s, dt); break;
    default: break;
  }
}

function updateFight(s, dt) {
  const f = s.fight;
  const sp = s.hooked.sp;
  f.age += dt;

  // Surge cycle: calm, a visible tell, then the run.
  f.surgeT -= dt;
  if (f.surgeT <= 0) {
    if (f.surgeState === 'calm') { f.surgeState = 'tell'; f.surgeT = 0.55; }
    else if (f.surgeState === 'tell') {
      f.surgeState = 'surge'; f.surgeT = s.rng.range(0.85, 1.35);
      banner(s, 'IT SURGES — EASE OFF!', 1.0);
      sound.surge();
      splash(s, f.fishX, f.fishY, 30);
    } else { f.surgeState = 'calm'; f.surgeT = s.rng.range(1.5, 3.0) / Math.max(0.4, f.stamina); }
  }
  const surging = f.surgeState === 'surge';
  const tired = Math.max(0.35, Math.min(1, f.stamina)); // a tired fish pulls less
  const pull = sp.fight * tired;

  if (s.holding) {
    f.tension += FIGHT.tensionRise * (0.65 + pull * 0.4) * (surging ? 1.75 : 1) * dt;
    const inGreen = f.tension >= FIGHT.greenLow && f.tension <= FIGHT.greenHigh;
    const rate = FIGHT.reelRate * gearOf(s, 'rod').reel * (inGreen ? 1 : f.tension < FIGHT.greenLow ? 0.45 : 0.6);
    f.distance -= rate * dt;
    if (inGreen) f.stamina -= dt * 0.14; // green-zone pressure wears it out
    s.reelTickT -= dt;
    if (s.reelTickT <= 0) { s.reelTickT = 0.09; sound.reelTick(); }
  } else {
    f.tension -= FIGHT.tensionFall * dt;
    f.distance += FIGHT.runRate * pull * (surging ? 1.9 : 0.65) * dt;
  }
  if (surging) f.stamina -= dt * 0.1;
  f.tension = Math.max(0, Math.min(100, f.tension));
  f.distance = Math.min(f.maxDistance + 18, f.distance);

  // The two ways to lose it, both telegraphed by meters before they bite.
  if (f.tension > FIGHT.dangerHigh) f.snapMeter += dt / (FIGHT.snapSeconds * gearOf(s, 'line').strength);
  else f.snapMeter = Math.max(0, f.snapMeter - dt * 1.6);
  if (f.tension < FIGHT.slackLow && f.age > 1.2) f.slackMeter += dt / FIGHT.slackSeconds;
  else f.slackMeter = Math.max(0, f.slackMeter - dt * 1.6);

  // Where the fish is drawn: distance maps onto the water, surges leap.
  const k = Math.max(0, f.distance) / 100;
  f.fishX = 420 + k * 700;
  f.leap = surging ? Math.sin(Math.min(1, 1 - f.surgeT / 1.1) * Math.PI) : 0;
  f.fishY = 545 - k * 150 - f.leap * 95;
  if (surging && s.rng.chance(dt * 22)) splash(s, f.fishX, f.fishY + 60, 5);

  if (f.snapMeter >= 1) return loseFish(s, 'snap');
  if (f.slackMeter >= 1 || f.distance >= f.maxDistance + 17) return loseFish(s, 'slack');
  if (f.distance <= 2) return landFish(s);
}
