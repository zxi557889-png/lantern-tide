// Keyboard and mouse, translated into the game's few verbs. Space (or a
// mouse hold) is the one-button heart of it — charge, strike, reel — while
// number keys pick a spot or buy tackle, B opens the shop, L the log.
// Clickable panels report their regions from render.js so both agree.

import { VIEW } from './config.js';
import { CLOSE_BUTTON, SELL_BUTTON, SHOP_ROWS, SPOT_TABS } from './render.js';

const inside = (r, x, y) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;

export function createInput(canvas, handlers) {
  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / VIEW.width, rect.height / VIEW.height);
    return {
      x: (event.clientX - rect.left - (rect.width - VIEW.width * scale) / 2) / scale,
      y: (event.clientY - rect.top - (rect.height - VIEW.height * scale) / 2) / scale,
    };
  }

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    if (key === ' ' || key === 'enter') { event.preventDefault(); handlers.press(); }
    else if (key === '1' || key === '2' || key === '3') handlers.numberKey(Number(key) - 1);
    else if (key === 'b') handlers.shop();
    else if (key === 'l') handlers.log();
    else if (key === 's') handlers.sell();
    else if (key === 'r') handlers.restart();
    else if (key === 'escape') handlers.close();
  });
  window.addEventListener('keyup', (event) => {
    if (event.key === ' ' || event.key === 'Enter') handlers.release();
  });

  canvas.addEventListener('pointerdown', (event) => {
    const { x, y } = toLogical(event);
    const spotIdx = SPOT_TABS.findIndex((tab) => inside(tab, x, y));
    if (spotIdx >= 0 && handlers.spotTab(spotIdx)) return;
    if (handlers.panelOpen()) {
      if (inside(SELL_BUTTON, x, y)) { handlers.sell(); return; }
      const row = SHOP_ROWS.findIndex((r) => inside(r, x, y));
      if (row >= 0) { handlers.numberKey(row); return; }
      if (inside(CLOSE_BUTTON, x, y)) { handlers.close(); return; }
      return; // clicks inside a panel never cast a line by accident
    }
    handlers.press();
  });
  window.addEventListener('pointerup', () => handlers.release());
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());
}
