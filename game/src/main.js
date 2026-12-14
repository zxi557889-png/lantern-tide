// Boot and the one loop: Lantern Tide advances in fixed 1/60 s steps
// whatever the display's rate, and the renderer paints what is there.
// ?seed=N deals the same day again. ?shot=cover|cast|catch|shop stages that
// scene instead of running the loop, paints it and sets window.__shotReady.

import { GEAR_KINDS, STEP } from './config.js';
import { createRandom } from './random.js';
import {
  PHASE, buyGear, chooseSpot, createDay, press, release, sellCreel,
  startDay, toggleLog, toggleShop, updateDay,
} from './fishing-day.js';
import { createRenderer } from './render.js';
import { createInput } from './input.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25; // a hidden tab's long stall is dropped, not replayed
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
let seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const renderer = createRenderer(canvas);
let day = createDay(createRandom(seed));

if (shot) {
  stageShot(day, shot);
  renderer.draw(day);
  requestAnimationFrame(() => {
    renderer.draw(day);
    window.__shotReady = true;
  });
} else {
  createInput(canvas, {
    press: () => { if (![PHASE.SHOP, PHASE.LOG, PHASE.END].includes(day.phase)) press(day); },
    release: () => release(day),
    numberKey: (i) => {
      if (day.phase === PHASE.SHOP) buyGear(day, GEAR_KINDS[i]);
      else chooseSpot(day, i);
    },
    spotTab: (i) => {
      if (day.phase !== PHASE.IDLE && day.phase !== PHASE.TITLE) return false;
      chooseSpot(day, i);
      return true;
    },
    panelOpen: () => day.phase === PHASE.SHOP || day.phase === PHASE.LOG,
    shop: () => toggleShop(day),
    log: () => toggleLog(day),
    sell: () => { if (day.phase === PHASE.SHOP) sellCreel(day); },
    close: () => {
      if (day.phase === PHASE.SHOP) toggleShop(day);
      else if (day.phase === PHASE.LOG) toggleLog(day);
    },
    restart: () => {
      seed = (seed + 1) >>> 0;
      day = createDay(createRandom(seed));
      startDay(day);
    },
  });

  let last = performance.now();
  let accumulator = 0;
  let statusText = '';
  function frame(now) {
    accumulator += Math.min(MAX_FRAME, (now - last) / 1000);
    last = now;
    while (accumulator >= STEP) {
      updateDay(day, STEP);
      accumulator -= STEP;
    }
    renderer.draw(day);
    const spoken = day.message && day.t < day.messageUntil ? day.message : day.phase;
    if (spoken !== statusText) { statusText = spoken; status.textContent = spoken; }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
