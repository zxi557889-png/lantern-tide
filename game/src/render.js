// Painting Lantern Tide: a dawn-to-dusk sky, living water, the pier and its
// angler, the rod and line, and every panel (HUD, catch card, creel log,
// tackle shop, day's end). The renderer only reads state — all rules live in
// fishing-day.js. UI hugs the top and bottom edges so the water stays water.

import { DAY, FIGHT, GEAR, GEAR_KINDS, SPOTS, VIEW, clockText, feedingAt } from './config.js';
import { RARITY_LABEL, drawFish } from './species.js';
import { PHASE, creelValue, gearOf, goalMet, spotOf } from './fishing-day.js';

const W = VIEW.width, H = VIEW.height;
const SERIF = 'Georgia, "Times New Roman", serif';
const SANS = 'system-ui, "Segoe UI", Helvetica, Arial, sans-serif';

// Clickable regions, shared with input.js so mouse and keys agree.
export const SPOT_TABS = SPOTS.map((_, i) => ({ x: 872 + i * 134, y: 66, w: 126, h: 40 }));
export const SHOP_ROWS = GEAR_KINDS.map((kind, i) => ({ kind, x: 250, y: 300 + i * 104, w: 560, h: 92 }));
export const SELL_BUTTON = { x: 250, y: 196, w: 560, h: 64 };
export const CLOSE_BUTTON = { x: 946, y: 128, w: 84, h: 40 };

const SKY_KEYS = [ // hour, sky top, sky low, water top, water deep, sun colour
  [6, '#3d4a7a', '#f2a56b', '#2e5f74', '#16324a', '#ffd9a0'],
  [8.5, '#5d8fc4', '#cfe4ee', '#2f7d96', '#17455e', '#fff3c4'],
  [13, '#4a90d9', '#d8eef7', '#2b8aa8', '#14506e', '#fffbe8'],
  [17, '#5d7fb8', '#f7c98a', '#2a6d8a', '#143c58', '#ffe3a3'],
  [19, '#3a3a6e', '#f28a5c', '#274b6e', '#10273f', '#ffb37a'],
  [20, '#1c2347', '#7a4a6e', '#1a3552', '#0b1c30', '#e8e4f5'],
];

function hexLerp(a, b, k) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * k)).join(',')})`;
}
function paletteAt(hour) {
  let i = 0;
  while (i < SKY_KEYS.length - 2 && hour > SKY_KEYS[i + 1][0]) i++;
  const a = SKY_KEYS[i], b = SKY_KEYS[i + 1];
  const k = Math.max(0, Math.min(1, (hour - a[0]) / (b[0] - a[0])));
  return {
    skyTop: hexLerp(a[1], b[1], k), skyLow: hexLerp(a[2], b[2], k),
    waterTop: hexLerp(a[3], b[3], k), waterDeep: hexLerp(a[4], b[4], k),
    sun: hexLerp(a[5], b[5], k), dusk: Math.max(0, (hour - 17.5) / 2.5),
    dawn: Math.max(0, 1 - (hour - 6) / 2.5),
  };
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function text(ctx, str, x, y, size, color = '#fff', align = 'left', weight = 700, font = SANS) {
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}
function panel(ctx, x, y, w, h, fill = 'rgba(10,22,38,0.88)') {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8;
  rr(ctx, x, y, w, h, 18); ctx.fillStyle = fill; ctx.fill();
  ctx.restore();
  rr(ctx, x, y, w, h, 18);
  ctx.strokeStyle = 'rgba(255,214,150,0.55)'; ctx.lineWidth = 2; ctx.stroke();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(window.innerWidth * dpr);
    canvas.height = Math.round(window.innerHeight * dpr);
  }
  window.addEventListener('resize', resize);
  resize();

  function draw(s) {
    const scale = Math.min(canvas.width / W, canvas.height / H);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#0b1626';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(scale, 0, 0, scale, (canvas.width - W * scale) / 2, (canvas.height - H * scale) / 2);
    const pal = paletteAt(s.hour);
    drawSky(ctx, s, pal);
    drawWater(ctx, s, pal);
    drawShore(ctx, s, pal);
    drawLineAndFish(ctx, s, pal);
    drawAngler(ctx, s, pal);
    drawParticles(ctx, s);
    drawHud(ctx, s, pal);
    drawContextUi(ctx, s, pal);
    if (s.phase === PHASE.TITLE) drawTitle(ctx, s);
    if (s.phase === PHASE.CATCH) drawCatchCard(ctx, s);
    if (s.phase === PHASE.SHOP) drawShop(ctx, s);
    if (s.phase === PHASE.LOG) drawLog(ctx, s);
    if (s.phase === PHASE.END) drawEnd(ctx, s);
  }
  return { draw };
}

// ---- scenery ----------------------------------------------------------------

function drawSky(ctx, s, pal) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW.horizon + 40);
  grad.addColorStop(0, pal.skyTop); grad.addColorStop(1, pal.skyLow);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, VIEW.horizon + 40);

  const dayK = (s.hour - DAY.startHour) / (DAY.endHour - DAY.startHour);
  const sunX = 300 + dayK * 790;
  const sunY = 300 - Math.sin(Math.min(1, dayK * 1.08) * Math.PI) * 205;
  const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 190);
  glow.addColorStop(0, 'rgba(255,230,170,0.85)');
  glow.addColorStop(0.25, 'rgba(255,205,130,0.35)');
  glow.addColorStop(1, 'rgba(255,205,130,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 200, sunY - 200, 400, 400);
  ctx.fillStyle = pal.sun;
  ctx.beginPath(); ctx.arc(sunX, sunY, 34, 0, Math.PI * 2); ctx.fill();
  s._sunX = sunX;

  if (pal.dusk > 0.25) { // early stars and a rising moon
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 70; i++) {
      const sx = (i * 173) % W, sy = (i * 97) % 210 + 14;
      ctx.globalAlpha = pal.dusk * (0.35 + 0.65 * Math.abs(Math.sin(s.t * 0.7 + i)));
      ctx.fillRect(sx, sy, 2.2, 2.2);
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#f2ecd8';
    ctx.beginPath(); ctx.arc(1130, 96, 25, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = pal.skyTop;
    ctx.beginPath(); ctx.arc(1142, 88, 21, 0, Math.PI * 2); ctx.fill();
  }

  // Clouds drifting on the day's slow wind.
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 263 + s.t * (5 + i * 1.7)) % (W + 320)) - 160;
    const cy = 58 + (i % 3) * 52;
    for (const [ox, oy, r] of [[0, 0, 34], [36, 6, 26], [-38, 8, 24], [8, -14, 24]]) {
      ctx.beginPath(); ctx.ellipse(cx + ox, cy + oy, r * 1.5, r * 0.52, 0, 0, Math.PI * 2); ctx.fill();
    }
  }

  // Far headlands and a lighthouse keeping the channel.
  ctx.fillStyle = 'rgba(38,58,84,0.75)';
  ctx.beginPath();
  ctx.moveTo(0, VIEW.horizon); ctx.quadraticCurveTo(180, 238, 420, 306);
  ctx.quadraticCurveTo(640, 348, 900, 300); ctx.quadraticCurveTo(1120, 258, W, 318);
  ctx.lineTo(W, VIEW.horizon); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(24,40,62,0.9)';
  ctx.beginPath();
  ctx.moveTo(980, VIEW.horizon); ctx.quadraticCurveTo(1120, 272, W, 306);
  ctx.lineTo(W, VIEW.horizon); ctx.closePath(); ctx.fill();
  // lighthouse
  ctx.fillStyle = '#e8e0d0'; ctx.fillRect(1176, 222, 20, 74);
  ctx.fillStyle = '#c94f2e'; ctx.fillRect(1176, 240, 20, 13); ctx.fillRect(1176, 264, 20, 13);
  ctx.fillStyle = '#22314a'; ctx.fillRect(1172, 208, 28, 15);
  const lampGlow = 0.35 + pal.dusk * 0.65;
  ctx.fillStyle = `rgba(255,224,150,${lampGlow})`;
  ctx.beginPath(); ctx.arc(1186, 215, 7 + pal.dusk * 5, 0, Math.PI * 2); ctx.fill();
  if (pal.dusk > 0.3) {
    const beam = ctx.createLinearGradient(1186, 215, 760, 330);
    beam.addColorStop(0, `rgba(255,230,160,${0.28 * pal.dusk})`);
    beam.addColorStop(1, 'rgba(255,230,160,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(1186, 208); ctx.lineTo(730, 300); ctx.lineTo(790, 368); ctx.lineTo(1186, 224);
    ctx.closePath(); ctx.fill();
  }
  // Gulls.
  ctx.strokeStyle = 'rgba(20,34,52,0.8)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const gx = ((i * 311 + s.t * 17) % (W + 120)) - 60;
    const gy = 96 + (i % 3) * 38 + Math.sin(s.t * 1.3 + i * 2) * 7;
    const flap = Math.sin(s.t * 6 + i * 1.7) * 6;
    ctx.beginPath();
    ctx.moveTo(gx - 13, gy + flap); ctx.quadraticCurveTo(gx - 4, gy - 5, gx, gy);
    ctx.quadraticCurveTo(gx + 4, gy - 5, gx + 13, gy + flap);
    ctx.stroke();
  }
}

function drawWater(ctx, s, pal) {
  const spot = spotOf(s);
  const grad = ctx.createLinearGradient(0, VIEW.waterTop, 0, H);
  grad.addColorStop(0, pal.waterTop); grad.addColorStop(1, pal.waterDeep);
  ctx.fillStyle = grad;
  ctx.fillRect(0, VIEW.waterTop, W, H - VIEW.waterTop);
  if (spot.id === 'deep') { // the dark heart of the channel
    const dark = ctx.createRadialGradient(920, 520, 60, 920, 520, 460);
    dark.addColorStop(0, 'rgba(4,18,36,0.55)'); dark.addColorStop(1, 'rgba(4,18,36,0)');
    ctx.fillStyle = dark; ctx.fillRect(380, VIEW.waterTop, W - 380, H - VIEW.waterTop);
  }
  if (spot.id === 'reeds') { // sunlit shallows
    const lite = ctx.createRadialGradient(880, 560, 40, 880, 560, 520);
    lite.addColorStop(0, 'rgba(190,230,190,0.20)'); lite.addColorStop(1, 'rgba(190,230,190,0)');
    ctx.fillStyle = lite; ctx.fillRect(320, VIEW.waterTop, W - 320, H - VIEW.waterTop);
  }

  // Sun glitter path.
  const sunX = s._sunX ?? 700;
  for (let i = 0; i < 46; i++) {
    const gy = VIEW.waterTop + 14 + i * 10;
    const spread = 26 + i * 3.4;
    const gx = sunX + Math.sin(i * 12.9898) * spread + Math.sin(s.t * 1.6 + i) * 7;
    ctx.globalAlpha = 0.16 + 0.3 * Math.abs(Math.sin(s.t * 2.2 + i * 1.7));
    ctx.fillStyle = pal.sun;
    ctx.fillRect(gx, gy, 16 + (i % 5) * 7, 2.6);
  }
  ctx.globalAlpha = 1;

  // Ambient fish shadows cruising under the surface.
  for (const sh of s.shadows) {
    const flip = sh.speed > 0 ? 1 : -1;
    drawFish(ctx, sh.sp, sh.x, sh.y, sh.len, flip, Math.sin(s.t * 3 + sh.phase) * 0.8, 0.16);
  }

  // Wave strokes, nearer rows longer and slower.
  ctx.lineCap = 'round';
  for (let row = 0; row < 9; row++) {
    const wy = VIEW.waterTop + 26 + row * 52;
    ctx.strokeStyle = `rgba(255,255,255,${0.10 + row * 0.016})`;
    ctx.lineWidth = 2 + row * 0.35;
    for (let i = 0; i < 7; i++) {
      const wx = ((i * 211 + row * 67 + s.t * (9 + row * 2.4)) % (W + 180)) - 90;
      const len = 42 + row * 9;
      ctx.beginPath();
      ctx.moveTo(wx, wy + Math.sin(s.t * 1.4 + i + row) * 2.5);
      ctx.quadraticCurveTo(wx + len / 2, wy - 5, wx + len, wy);
      ctx.stroke();
    }
  }

  // Ripples.
  for (const r of s.ripples) {
    ctx.globalAlpha = Math.max(0, r.life) * 0.55;
    ctx.strokeStyle = '#dff4ff'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r, r.r * 0.32, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.globalAlpha = 1;

  if (spot.id === 'deep') drawBuoy(ctx, s, 1010, 428, '#e25822');
  if (spot.id === 'pier') drawBuoy(ctx, s, 1212, 478, '#f2c14e');
  if (spot.id === 'reeds') drawReeds(ctx, s, pal);
}

function drawBuoy(ctx, s, x, y, color) {
  const bob = Math.sin(s.t * 1.8 + x) * 4;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x - 17, y + bob); ctx.lineTo(x + 17, y + bob); ctx.lineTo(x + 9, y - 26 + bob);
  ctx.lineTo(x - 9, y - 26 + bob); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.fillRect(x - 13, y - 13 + bob, 26, 7);
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(x, y + 5 + bob, 30, 8, 0, 0, Math.PI * 2); ctx.stroke();
}

function drawReeds(ctx, s, pal) {
  for (let clump = 0; clump < 4; clump++) {
    const baseX = 560 + clump * 190 + (clump % 2) * 40;
    const baseY = 640 + (clump % 2) * 66;
    for (let i = 0; i < 9; i++) {
      const x = baseX + (i - 4) * 13;
      const hgt = 120 + ((i * 37 + clump * 53) % 80);
      const sway = Math.sin(s.t * 1.1 + i * 0.8 + clump) * 9;
      ctx.strokeStyle = i % 3 ? '#3d7d4a' : '#57985c';
      ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x, baseY);
      ctx.quadraticCurveTo(x + sway * 0.4, baseY - hgt * 0.6, x + sway, baseY - hgt);
      ctx.stroke();
      if (i % 3 === 0) { // cattail head
        ctx.fillStyle = '#6d4a26';
        rr(ctx, x + sway - 5, baseY - hgt - 26, 10, 34, 5); ctx.fill();
      }
    }
  }
}

function drawShore(ctx, s, pal) {
  const spot = spotOf(s);
  const deckY = 512;
  // Support posts into the water.
  ctx.fillStyle = '#4a3626';
  for (const px of [36, 150, 264, 348]) ctx.fillRect(px, deckY, 17, 190);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  for (const px of [36, 150, 264, 348]) ctx.fillRect(px, deckY + 120, 17, 70);
  // Deck planks.
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 ? '#7d5a38' : '#8a653f';
    ctx.fillRect(0, deckY + i * 13, 392 - i * 4, 12);
  }
  ctx.fillStyle = '#5d422a';
  ctx.fillRect(0, deckY + 76, 372, 12);
  ctx.strokeStyle = 'rgba(40,26,14,0.5)'; ctx.lineWidth = 2;
  for (let x = 44; x < 390; x += 46) {
    ctx.beginPath(); ctx.moveTo(x, deckY); ctx.lineTo(x - 3, deckY + 78); ctx.stroke();
  }
  if (spot.id === 'deep') { // stone jetty blocks over the deck edge
    ctx.fillStyle = '#5d6d7a';
    for (let i = 0; i < 4; i++) { rr(ctx, 300 + i * 6, deckY - 6 - i * 2, 96, 20, 6); ctx.fill(); }
    ctx.fillStyle = '#42525e'; ctx.fillRect(316, deckY + 8, 70, 8);
  }
  if (spot.id === 'reeds') { // grassy bank creeping over the boards
    ctx.fillStyle = '#4a8a52';
    ctx.beginPath(); ctx.ellipse(120, deckY + 4, 210, 22, 0, Math.PI, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#57985c'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    for (let i = 0; i < 26; i++) {
      const gx = 12 + i * 15, sway = Math.sin(s.t * 1.4 + i) * 5;
      ctx.beginPath(); ctx.moveTo(gx, deckY);
      ctx.quadraticCurveTo(gx + sway, deckY - 22, gx + sway * 1.6, deckY - 34 - (i % 4) * 7);
      ctx.stroke();
    }
  }
  // Lantern posts: the pier's namesake, lit as the light goes.
  for (const lx of [66, 356]) {
    ctx.fillStyle = '#3d2c1e';
    ctx.fillRect(lx - 4, deckY - 148, 8, 148);
    ctx.fillRect(lx - 4, deckY - 152, 34, 7);
    const hx = lx + 26, hy = deckY - 128;
    const lit = 0.25 + pal.dusk * 0.75 + pal.dawn * 0.4;
    const glow = ctx.createRadialGradient(hx, hy, 4, hx, hy, 96);
    glow.addColorStop(0, `rgba(255,196,96,${0.75 * lit})`);
    glow.addColorStop(1, 'rgba(255,196,96,0)');
    ctx.fillStyle = glow; ctx.fillRect(hx - 100, hy - 100, 200, 200);
    ctx.fillStyle = '#2c2118'; rr(ctx, hx - 13, hy - 18, 26, 36, 5); ctx.fill();
    ctx.fillStyle = `rgba(255,214,140,${0.55 + 0.45 * lit})`;
    rr(ctx, hx - 9, hy - 13, 18, 26, 4); ctx.fill();
    ctx.fillStyle = '#2c2118';
    ctx.beginPath(); ctx.moveTo(hx - 16, hy - 18); ctx.lineTo(hx, hy - 30); ctx.lineTo(hx + 16, hy - 18);
    ctx.closePath(); ctx.fill();
  }
  // Creel basket beside the angler, fuller as the day goes.
  const bx = 118, by = deckY - 6;
  ctx.fillStyle = '#a67c44';
  ctx.beginPath();
  ctx.moveTo(bx - 34, by - 40); ctx.lineTo(bx + 34, by - 40);
  ctx.lineTo(bx + 26, by); ctx.lineTo(bx - 26, by); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#7d5a30'; ctx.lineWidth = 3;
  for (const off of [-28, -14, 0, 14, 28]) {
    ctx.beginPath(); ctx.moveTo(bx + off, by - 40); ctx.lineTo(bx + off * 0.8, by); ctx.stroke();
  }
  ctx.beginPath(); ctx.arc(bx, by - 40, 30, Math.PI, Math.PI * 2); ctx.stroke();
  if (s.creel.length) {
    const top = s.creel[s.creel.length - 1];
    drawFish(ctx, top.sp, bx + 6, by - 46, 74, 1, 0.4);
    text(ctx, `×${s.creel.length}`, bx + 40, by - 52, 21, '#ffe9bd', 'left', 800);
  }
  // Tackle crate.
  ctx.fillStyle = '#6d4a26'; rr(ctx, 16, deckY - 44, 62, 44, 5); ctx.fill();
  ctx.fillStyle = '#8a653f'; rr(ctx, 16, deckY - 52, 62, 14, 5); ctx.fill();
  text(ctx, 'TACKLE', 47, deckY - 22, 13, '#f2dcb4', 'center', 800);
}

// ---- rod, line, fish --------------------------------------------------------

export function rodTip(s) {
  const base = { x: 408, y: 318 };
  if (s.phase === PHASE.CHARGING) return { x: base.x - s.power * 86, y: base.y - s.power * 44 };
  if (s.phase === PHASE.FIGHT && s.fight) {
    const bend = s.fight.tension / 100;
    return { x: base.x + bend * 58, y: base.y + bend * 96 };
  }
  if (s.phase === PHASE.BITE) return { x: base.x + 16, y: base.y + 30 };
  return base;
}

function drawLineAndFish(ctx, s, pal) {
  const tip = rodTip(s);
  ctx.lineCap = 'round';

  if (s.phase === PHASE.FLYING && s.cast) {
    // Dotted flight arc, then the lure itself.
    ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 2.4;
    ctx.setLineDash([3, 9]);
    ctx.beginPath();
    for (let i = 0; i <= 20; i++) {
      const k = i / 20;
      const x = s.cast.fromX + (s.cast.toX - s.cast.fromX) * k;
      const y = s.cast.fromY + (s.cast.toY - s.cast.fromY) * k - Math.sin(k * Math.PI) * 190;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle = 'rgba(240,248,255,0.85)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + s.cast.x) / 2, Math.min(tip.y, s.cast.y) - 40, s.cast.x, s.cast.y);
    ctx.stroke();
    drawBobber(ctx, s.cast.x, s.cast.y, 0);
  }

  if ((s.phase === PHASE.WAITING || s.phase === PHASE.BITE) && s.bobber) {
    const b = s.bobber;
    ctx.strokeStyle = 'rgba(240,248,255,0.8)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + b.x) / 2, Math.min(tip.y, b.y) + 26, b.x, b.y - 8 + b.dip);
    ctx.stroke();
    drawBobber(ctx, b.x, b.y, b.dip);
    if (s.phase === PHASE.WAITING && s.wait && s.wait.nibbling > 0) {
      // A nibble: small rings and a thoughtful ellipsis. Not yet.
      ctx.fillStyle = 'rgba(10,22,38,0.82)';
      rr(ctx, b.x - 30, b.y - 78, 60, 38, 19); ctx.fill();
      text(ctx, '· · ·', b.x, b.y - 60, 26, '#ffe9bd', 'center', 800);
    }
    if (s.phase === PHASE.BITE) {
      const window_ = gearOf(s, 'rod').strikeWindow;
      const k = Math.max(0, s.biteLeft / window_);
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(b.x, b.y - 66, 30, -Math.PI / 2, -Math.PI / 2 + k * Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#e25822';
      ctx.beginPath(); ctx.arc(b.x, b.y - 66, 26, 0, Math.PI * 2); ctx.fill();
      text(ctx, '!', b.x, b.y - 64, 40, '#ffffff', 'center', 900);
    }
  }

  if (s.phase === PHASE.FIGHT && s.fight && s.hooked) {
    const f = s.fight;
    const len = Math.min(300, 120 + s.hooked.kg * 26 + s.hooked.sp.rarity * 14);
    const wiggle = Math.sin(s.t * (f.surgeState === 'surge' ? 16 : 8)) * 0.9;
    // Underwater body first, breaking the surface on a surge.
    if (f.leap < 0.55) drawFish(ctx, s.hooked.sp, f.fishX, f.fishY + 44, len, -1, wiggle, 0.5);
    drawFish(ctx, s.hooked.sp, f.fishX, f.fishY, len, -1, wiggle);
    // Splash crown where it fights.
    ctx.strokeStyle = 'rgba(230,248,255,0.85)'; ctx.lineWidth = 3.4;
    for (let i = 0; i < 7; i++) {
      const a = Math.PI * (0.12 + i * 0.13);
      const r = 34 + Math.sin(s.t * 9 + i * 2.1) * 12 + f.leap * 26;
      ctx.beginPath();
      ctx.moveTo(f.fishX + Math.cos(a) * len * 0.3, f.fishY + 34);
      ctx.lineTo(f.fishX + Math.cos(a) * (len * 0.3 + r * 0.5), f.fishY + 34 - Math.sin(a) * r);
      ctx.stroke();
    }
    ctx.beginPath(); ctx.ellipse(f.fishX, f.fishY + 40, len * 0.52, 13, 0, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(230,248,255,0.55)'; ctx.stroke();
    // The line: bar-taut and humming at high tension, sagging when slack.
    const mouthX = f.fishX - len * 0.48, mouthY = f.fishY;
    const sag = Math.max(0, 60 - f.tension * 0.62);
    ctx.strokeStyle = f.tension > FIGHT.dangerHigh ? '#ffb3a0' : 'rgba(245,250,255,0.95)';
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + mouthX) / 2, (tip.y + mouthY) / 2 + sag, mouthX, mouthY);
    ctx.stroke();
    if (f.surgeState === 'tell') {
      ctx.fillStyle = 'rgba(10,22,38,0.85)';
      rr(ctx, f.fishX - 92, f.fishY - 118, 184, 40, 20); ctx.fill();
      text(ctx, '⚠ ABOUT TO SURGE', f.fishX, f.fishY - 97, 19, '#ffd166', 'center', 800);
    }
  }
}

function drawBobber(ctx, x, y, dip) {
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.beginPath(); ctx.ellipse(x, y + 4, 24, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e25822';
  ctx.beginPath(); ctx.arc(x, y - 4 + dip, 11, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f7f2e4';
  ctx.beginPath(); ctx.arc(x, y - 4 + dip, 11, 0, Math.PI); ctx.fill();
  ctx.strokeStyle = '#7a2d12'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x, y - 15 + dip); ctx.lineTo(x, y - 26 + dip); ctx.stroke();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(x, y - 28 + dip, 4.5, 0, Math.PI * 2); ctx.fill();
}

function drawAngler(ctx, s, pal) {
  const deckY = 512;
  const lean = s.phase === PHASE.FIGHT && s.fight ? s.fight.tension / 100 * 10 - 4
    : s.phase === PHASE.CHARGING ? -s.power * 12 : 0;
  const hipX = 238 + lean, hipY = deckY - 92;
  const shoulderX = 252 + lean * 1.5, shoulderY = deckY - 168;
  // Legs and boots.
  ctx.strokeStyle = '#33414c'; ctx.lineWidth = 17; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(hipX, hipY); ctx.lineTo(hipX - 24, deckY - 8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(hipX, hipY); ctx.lineTo(hipX + 30, deckY - 8); ctx.stroke();
  ctx.fillStyle = '#22303c';
  rr(ctx, hipX - 42, deckY - 14, 34, 13, 5); ctx.fill();
  rr(ctx, hipX + 16, deckY - 14, 36, 13, 5); ctx.fill();
  // Coat.
  ctx.fillStyle = '#1f6f6b';
  ctx.beginPath();
  ctx.moveTo(shoulderX - 26, shoulderY);
  ctx.quadraticCurveTo(shoulderX + 30, shoulderY - 6, shoulderX + 26, shoulderY + 52);
  ctx.lineTo(hipX + 30, hipY + 26);
  ctx.quadraticCurveTo(hipX, hipY + 38, hipX - 30, hipY + 26);
  ctx.lineTo(shoulderX - 28, shoulderY + 46);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#185652';
  ctx.fillRect(shoulderX - 4, shoulderY + 6, 7, 96);
  // Scarf, fluttering.
  const flutter = Math.sin(s.t * 3.2) * 7;
  ctx.fillStyle = '#e25822';
  rr(ctx, shoulderX - 24, shoulderY - 16, 50, 17, 8); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(shoulderX - 20, shoulderY - 4);
  ctx.quadraticCurveTo(shoulderX - 58, shoulderY + 16 + flutter, shoulderX - 66, shoulderY + 44 + flutter);
  ctx.lineTo(shoulderX - 40, shoulderY + 40);
  ctx.quadraticCurveTo(shoulderX - 34, shoulderY + 16, shoulderX - 8, shoulderY + 2);
  ctx.closePath(); ctx.fill();
  // Head and sou'wester hat.
  ctx.fillStyle = '#f0c297';
  ctx.beginPath(); ctx.arc(shoulderX + 4, shoulderY - 42, 24, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5a3a22';
  ctx.beginPath(); ctx.arc(shoulderX - 8, shoulderY - 40, 19, Math.PI * 0.7, Math.PI * 1.65); ctx.fill();
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath(); ctx.ellipse(shoulderX + 2, shoulderY - 58, 40, 10, -0.06, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(shoulderX + 2, shoulderY - 60, 23, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#10151c';
  ctx.beginPath(); ctx.arc(shoulderX + 17, shoulderY - 42, 3, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#a96a42'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.arc(shoulderX + 13, shoulderY - 30, 8, 0.3, 1.9); ctx.stroke();
  // Arms to the rod handle, then the rod itself, bending with the fight.
  const handX = 300 + lean, handY = deckY - 104;
  ctx.strokeStyle = '#1f6f6b'; ctx.lineWidth = 15;
  ctx.beginPath(); ctx.moveTo(shoulderX + 14, shoulderY + 22);
  ctx.quadraticCurveTo(shoulderX + 52, shoulderY + 52, handX, handY); ctx.stroke();
  ctx.strokeStyle = '#185652'; ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(shoulderX + 8, shoulderY + 34);
  ctx.quadraticCurveTo(shoulderX + 40, shoulderY + 74, handX - 16, handY + 16); ctx.stroke();
  ctx.fillStyle = '#f0c297';
  ctx.beginPath(); ctx.arc(handX, handY, 9, 0, Math.PI * 2); ctx.fill();
  const tip = rodTip(s);
  const rodTier = s.gear.rod;
  ctx.strokeStyle = ['#a67c44', '#7d5a38', '#2c3444'][rodTier];
  ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(handX - 34, handY + 30); ctx.lineTo(handX, handY); ctx.stroke();
  ctx.lineWidth = 4.6;
  const bend = s.phase === PHASE.FIGHT && s.fight ? s.fight.tension / 100 : 0;
  ctx.beginPath();
  ctx.moveTo(handX, handY);
  ctx.quadraticCurveTo(
    handX + (tip.x - handX) * 0.55, handY + (tip.y - handY) * 0.55 - bend * 26,
    tip.x, tip.y);
  ctx.stroke();
  if (rodTier === 2) { // the Lantern Rod's little lamp at the tip
    const g = ctx.createRadialGradient(tip.x, tip.y, 2, tip.x, tip.y, 34);
    g.addColorStop(0, 'rgba(255,214,140,0.9)'); g.addColorStop(1, 'rgba(255,214,140,0)');
    ctx.fillStyle = g; ctx.fillRect(tip.x - 36, tip.y - 36, 72, 72);
  }
  // Reel.
  ctx.fillStyle = '#c9a44a';
  ctx.beginPath(); ctx.arc(handX - 6, handY + 18, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7d6428';
  ctx.beginPath(); ctx.arc(handX - 6, handY + 18, 5, 0, Math.PI * 2); ctx.fill();
}

function drawParticles(ctx, s) {
  ctx.fillStyle = 'rgba(235,250,255,0.92)';
  for (const p of s.particles) {
    ctx.globalAlpha = Math.min(1, p.life * 1.8);
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// ---- HUD and contextual UI ----------------------------------------------------

function drawHud(ctx, s, pal) {
  ctx.fillStyle = 'rgba(8,18,32,0.78)';
  ctx.fillRect(0, 0, W, 58);
  ctx.fillStyle = 'rgba(255,214,150,0.65)';
  ctx.fillRect(0, 58, W, 2);
  text(ctx, '🏮 LANTERN TIDE', 20, 30, 27, '#ffe9bd', 'left', 900, SERIF);
  // Clock with a little day-arc.
  text(ctx, `🕐 ${clockText(s.hour)}`, 318, 30, 30, '#ffffff', 'left', 800);
  const feed = feedingAt(s.hour);
  text(ctx, feed.label, 452, 30, 19, feed.rate > 1.3 ? '#ffd166' : '#bcd6e8', 'left', 700);
  text(ctx, `🪙 ${s.coins}`, 640, 30, 29, '#ffd166', 'left', 800);
  text(ctx, `🧺 ${s.creel.length} fish · ${creelValue(s)}c`, 756, 30, 22, '#dff2ff', 'left', 700);
  // Goal progress, top right.
  const gx = 1012, gw = 248;
  text(ctx, `GOAL ${Math.min(s.earned, DAY.goalCoins)}/${DAY.goalCoins}c sold`, gx, 17, 16, '#bcd6e8', 'left', 800);
  rr(ctx, gx, 30, gw, 15, 8); ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fill();
  const k = Math.min(1, s.earned / DAY.goalCoins);
  if (k > 0) { rr(ctx, gx, 30, Math.max(15, gw * k), 15, 8); ctx.fillStyle = goalMet(s) ? '#7ee08a' : '#ffd166'; ctx.fill(); }
  if (s.landedLegend) text(ctx, '🌙 MOON KOI LANDED!', gx, 52, 15, '#e9e4f5', 'left', 800);

  // Spot tabs (only meaningful between casts, but always showing where you are).
  SPOT_TABS.forEach((tab, i) => {
    const active = i === s.spotIdx;
    rr(ctx, tab.x, tab.y, tab.w, tab.h, 12);
    ctx.fillStyle = active ? 'rgba(226,88,34,0.92)' : 'rgba(8,18,32,0.66)';
    ctx.fill();
    ctx.strokeStyle = active ? '#ffd166' : 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, `${SPOTS[i].key} ${SPOTS[i].name.replace('Lantern ', '').replace(' Shallows', '').replace(' Channel', '')}`,
      tab.x + tab.w / 2, tab.y + 21, 18, '#ffffff', 'center', 800);
  });
  text(ctx, spotOf(s).name, 20, 84, 24, '#ffffff', 'left', 800, SERIF);
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 6;
  text(ctx, spotOf(s).blurb, 20, 112, 17, '#eaf4fb', 'left', 600);
  ctx.restore();

  // Bottom bar: prompt + controls, out of the water's way as much as possible.
  ctx.fillStyle = 'rgba(8,18,32,0.78)';
  ctx.fillRect(0, H - 54, W, 54);
  ctx.fillStyle = 'rgba(255,214,150,0.65)';
  ctx.fillRect(0, H - 54, W, 2);
  text(ctx, promptFor(s), W / 2, H - 36, 23, '#ffe9bd', 'center', 800);
  text(ctx, 'SPACE / CLICK hold-release: cast · strike · reel    1/2/3 spot    B shop    L log    R new day',
    W / 2, H - 13, 15.5, '#9fb8cc', 'center', 600);

  if (s.message && s.t < s.messageUntil && ![PHASE.SHOP, PHASE.LOG, PHASE.FIGHT, PHASE.CHARGING].includes(s.phase)) {
    ctx.font = `700 20px ${SANS}`;
    const w = Math.min(920, ctx.measureText(s.message).width + 44);
    rr(ctx, (W - w) / 2, H - 108, w, 42, 21);
    ctx.fillStyle = 'rgba(8,18,32,0.85)'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,214,150,0.5)'; ctx.lineWidth = 1.6; ctx.stroke();
    text(ctx, s.message, W / 2, H - 86, 20, '#ffffff', 'center', 700);
  }
  if (s.banner && s.t < s.bannerUntil) {
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.65)'; ctx.shadowBlur = 14;
    text(ctx, s.banner, W / 2, 168, 58, '#ffd166', 'center', 900, SERIF);
    ctx.restore();
  }
}

function promptFor(s) {
  switch (s.phase) {
    case PHASE.TITLE: return 'Press SPACE to start the day';
    case PHASE.IDLE: return 'Hold SPACE to charge your cast — release to let it fly';
    case PHASE.CHARGING: return 'Release to cast! Far water holds shy, valuable fish';
    case PHASE.FLYING: return 'Away it goes…';
    case PHASE.WAITING: return 'Watch the bobber. Nibbles are lies — strike only on the plunge!';
    case PHASE.BITE: return 'STRIKE! Press SPACE now!';
    case PHASE.FIGHT: return s.holding ? 'Reeling… watch the needle!' : 'Resting… hold SPACE to reel, ease off on surges';
    case PHASE.CATCH: return 'SPACE to keep fishing · B to sell & shop · L for the log';
    case PHASE.SHOP: return 'S sell creel · 1/2/3 buy rod / line / bait · B or ESC to leave';
    case PHASE.LOG: return 'L or ESC to close the log';
    case PHASE.END: return 'Press R for a new day';
    default: return '';
  }
}

function drawContextUi(ctx, s, pal) {
  if (s.phase === PHASE.CHARGING) {
    // Power meter with the three water zones marked.
    const x = 452, y = 640, w = 520, h = 30;
    panel(ctx, x - 18, y - 52, w + 36, 108, 'rgba(8,18,32,0.82)');
    text(ctx, 'CAST POWER', x, y - 30, 19, '#ffe9bd', 'left', 800);
    const zones = [[0, 0.38, '#57b6c9', 'NEAR · quick & small'], [0.38, 0.72, '#3d8ab5', 'MID'], [0.72, 1, '#7a5fc0', 'FAR · shy & valuable']];
    for (const [a, b, col, label] of zones) {
      ctx.fillStyle = col;
      ctx.fillRect(x + a * w, y, (b - a) * w, h);
      text(ctx, label, x + (a + b) / 2 * w, y + h + 17, 15, '#dff2ff', 'center', 700);
    }
    const nx = x + s.power * w;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.moveTo(nx - 11, y - 8); ctx.lineTo(nx + 11, y - 8); ctx.lineTo(nx, y + 4);
    ctx.closePath(); ctx.fill();
    ctx.fillRect(nx - 3, y, 6, h);
    text(ctx, `${Math.round(s.power * 100)}%`, nx, y - 26, 22, '#ffffff', 'center', 900);
  }

  if (s.phase === PHASE.FIGHT && s.fight) {
    const f = s.fight;
    const x = 360, y = 648, w = 640, h = 34;
    panel(ctx, x - 20, y - 58, w + 40, 142, 'rgba(8,18,32,0.84)');
    text(ctx, `LINE TENSION — ${s.hooked.sp.name} · ${s.hooked.kg} kg`, x, y - 34, 20, '#ffe9bd', 'left', 800);
    text(ctx, `${Math.max(0, Math.ceil(f.distance))} m out`, x + w, y - 34, 20, '#dff2ff', 'right', 800);
    const bands = [
      [0, FIGHT.slackLow, '#e25822', 'SLACK'], [FIGHT.slackLow, FIGHT.greenLow, '#f2c14e', ''],
      [FIGHT.greenLow, FIGHT.greenHigh, '#43c465', 'GREEN — REEL!'],
      [FIGHT.greenHigh, FIGHT.dangerHigh, '#f2c14e', ''], [FIGHT.dangerHigh, 100, '#e23b2e', 'SNAP!'],
    ];
    for (const [a, b, col, label] of bands) {
      ctx.fillStyle = col;
      ctx.fillRect(x + a / 100 * w, y, (b - a) / 100 * w, h);
      if (label) text(ctx, label, x + (a + b) / 200 * w, y + h / 2 + 1, 16,
        col === '#43c465' ? '#0c2b16' : '#2b1408', 'center', 900);
    }
    const nx = x + f.tension / 100 * w;
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#10151c'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(nx - 12, y - 10); ctx.lineTo(nx + 12, y - 10); ctx.lineTo(nx, y + 3);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillRect(nx - 3.5, y, 7, h);
    // Distance home.
    const dk = 1 - Math.max(0, f.distance) / 110;
    rr(ctx, x, y + h + 12, w, 13, 7); ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fill();
    rr(ctx, x, y + h + 12, Math.max(13, w * dk), 13, 7); ctx.fillStyle = '#57b6c9'; ctx.fill();
    text(ctx, '🎣 shore', x, y + h + 38, 15, '#9fb8cc', 'left', 700);
    if (f.snapMeter > 0.04) {
      text(ctx, '⚠ LINE SCREAMING — RELEASE!', W / 2, y - 84, 26,
        Math.sin(s.t * 14) > 0 ? '#ff8a70' : '#ffd166', 'center', 900);
    } else if (f.slackMeter > 0.04) {
      text(ctx, '⚠ SLACK — REEL TO KEEP THE HOOK IN!', W / 2, y - 84, 26,
        Math.sin(s.t * 14) > 0 ? '#ffd166' : '#ffffff', 'center', 900);
    }
  }
}

// ---- panels -------------------------------------------------------------------

function stars(rarity) { return '★'.repeat(rarity) + '☆'.repeat(5 - rarity); }

function logLines(ctx, s, x, y, maxRows, rowH = 30) {
  const rows = s.log.slice(-maxRows).reverse();
  if (!rows.length) {
    text(ctx, 'Nothing yet. The water is waiting.', x, y, 19, '#9fb8cc', 'left', 600);
    return;
  }
  rows.forEach((f, i) => {
    const ry = y + i * rowH;
    drawFish(ctx, f.sp, x + 30, ry, 58, 1, 0);
    text(ctx, f.sp.name, x + 68, ry, 19, '#ffffff', 'left', 700);
    text(ctx, `${f.kg} kg`, x + 268, ry, 18, '#bcd6e8', 'right', 600);
    text(ctx, `${f.price}c${f.sold ? ' ✓' : ''}`, x + 330, ry, 19, f.sold ? '#7ee08a' : '#ffd166', 'right', 800);
  });
}

function drawTitle(ctx, s) {
  ctx.fillStyle = 'rgba(6,14,26,0.42)';
  ctx.fillRect(0, 0, W, H);
  panel(ctx, 290, 118, 700, 500, 'rgba(8,20,36,0.9)');
  text(ctx, '🏮', W / 2, 178, 44, '#ffd166', 'center', 400);
  text(ctx, 'LANTERN TIDE', W / 2, 238, 74, '#ffe9bd', 'center', 900, SERIF);
  text(ctx, 'One Day on the Pier', W / 2, 292, 30, '#bcd6e8', 'center', 600, SERIF);
  const lines = [
    '🎣  Hold & release SPACE to cast. Far water: shy, valuable fish.',
    '👀  Read the bobber — nibbles are lies. Strike on the plunge!',
    '🧵  Fight on the tension needle: green to reel, ease off on surges.',
    '🧺  Sell the creel, buy better tackle, chase the Moon Koi at dusk.',
  ];
  lines.forEach((line, i) => text(ctx, line, 338, 356 + i * 44, 20, '#eaf4fb', 'left', 600));
  text(ctx, `Goal: sell ${DAY.goalCoins} coins by 20:00 — or land the Moon Koi.`,
    W / 2, 552, 20.5, '#ffd166', 'center', 800);
  const pulse = 0.72 + Math.sin(s.t * 3.4) * 0.28;
  ctx.globalAlpha = pulse;
  text(ctx, 'Press SPACE to cast off', W / 2, 594, 26, '#ffffff', 'center', 900);
  ctx.globalAlpha = 1;
}

function drawCatchCard(ctx, s) {
  const f = s.lastCatch;
  if (!f) return;
  ctx.fillStyle = 'rgba(6,14,26,0.38)';
  ctx.fillRect(0, 0, W, H);
  panel(ctx, 196, 128, 888, 500);
  text(ctx, f.sp.rarity >= 5 ? '🌙 LEGENDARY CATCH!' : f.sp.rarity >= 4 ? '✨ PRIZE CATCH!' : '🎣 LANDED!',
    W / 2, 172, 30, '#ffd166', 'center', 900, SERIF);
  // The fish, big, over a splash of its home water.
  const wg = ctx.createRadialGradient(470, 330, 30, 470, 330, 240);
  wg.addColorStop(0, 'rgba(87,182,201,0.5)'); wg.addColorStop(1, 'rgba(87,182,201,0)');
  ctx.fillStyle = wg; ctx.fillRect(220, 180, 500, 300);
  drawFish(ctx, f.sp, 470, 330, Math.min(400, 210 + f.kg * 34), 1, Math.sin(s.t * 5) * 0.5);
  ctx.strokeStyle = 'rgba(230,248,255,0.7)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(470, 404, 190, 20, 0, 0, Math.PI * 2); ctx.stroke();
  text(ctx, f.sp.name, 470, 452, 46, '#ffffff', 'center', 900, SERIF);
  text(ctx, `${stars(f.sp.rarity)}  ${RARITY_LABEL[f.sp.rarity]}`, 470, 492, 23, '#ffd166', 'center', 800);
  text(ctx, `${f.kg} kg   ·   worth ${f.price} coins`, 470, 530, 27, '#dff2ff', 'center', 800);
  text(ctx, f.sp.blurb, 470, 568, 18.5, '#bcd6e8', 'center', 600, SERIF);
  // Today's log beside it: what the day is worth so far.
  ctx.strokeStyle = 'rgba(255,214,150,0.35)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(724, 196); ctx.lineTo(724, 596); ctx.stroke();
  text(ctx, '📖 TODAY\u2019S LOG', 756, 214, 22, '#ffe9bd', 'left', 900);
  logLines(ctx, s, 736, 256, 7, 40);
  text(ctx, `Creel: ${s.creel.length} fish · ${creelValue(s)}c unsold`, 756, 552, 20, '#ffd166', 'left', 800);
  text(ctx, `Sold so far: ${s.earned} / ${DAY.goalCoins}c`, 756, 584, 20, '#bcd6e8', 'left', 700);
}

function drawShop(ctx, s) {
  ctx.fillStyle = 'rgba(6,14,26,0.45)';
  ctx.fillRect(0, 0, W, H);
  panel(ctx, 216, 104, 848, 556);
  text(ctx, '🛒 TACKLE SHOP', 250, 146, 38, '#ffe9bd', 'left', 900, SERIF);
  text(ctx, `🪙 ${s.coins} coins`, 1030, 146, 30, '#ffd166', 'right', 900);
  text(ctx, 'The clock politely pauses while you browse.', 250, 178, 17, '#9fb8cc', 'left', 600);
  // Sell row.
  const sb = SELL_BUTTON;
  rr(ctx, sb.x, sb.y, sb.w, sb.h, 14);
  ctx.fillStyle = s.creel.length ? 'rgba(67,196,101,0.28)' : 'rgba(255,255,255,0.07)'; ctx.fill();
  ctx.strokeStyle = s.creel.length ? '#43c465' : 'rgba(255,255,255,0.25)'; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, `🧺 Sell creel — ${s.creel.length} fish`, sb.x + 22, sb.y + 24, 24, '#ffffff', 'left', 800);
  text(ctx, s.creel.length ? `+${creelValue(s)} coins  [S]` : 'empty — go catch something', sb.x + 22, sb.y + 48, 18, '#bcd6e8', 'left', 600);
  // Gear ladders.
  const icons = { rod: '🎣 ROD', line: '🧵 LINE', bait: '🪱 BAIT' };
  SHOP_ROWS.forEach((row, i) => {
    const kind = row.kind;
    const current = gearOf(s, kind);
    const next = GEAR[kind][s.gear[kind] + 1];
    rr(ctx, row.x, row.y, row.w, row.h, 14);
    ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,214,150,0.3)'; ctx.lineWidth = 1.6; ctx.stroke();
    text(ctx, icons[kind], row.x + 22, row.y + 26, 18, '#9fb8cc', 'left', 900);
    text(ctx, current.name, row.x + 140, row.y + 26, 24, '#ffffff', 'left', 800);
    text(ctx, '●'.repeat(s.gear[kind] + 1) + '○'.repeat(2 - s.gear[kind]), row.x + row.w - 22, row.y + 26, 20, '#ffd166', 'right', 800);
    if (next) {
      const afford = s.coins >= next.price;
      text(ctx, `→ ${next.name}`, row.x + 22, row.y + 58, 22, afford ? '#7ee08a' : '#8fa6b8', 'left', 800);
      text(ctx, next.note, row.x + 24, row.y + 81, 15, '#8fa6b8', 'left', 600);
      rr(ctx, row.x + row.w - 148, row.y + 44, 126, 38, 10);
      ctx.fillStyle = afford ? '#e25822' : 'rgba(255,255,255,0.14)'; ctx.fill();
      text(ctx, `${next.price}c  [${i + 1}]`, row.x + row.w - 85, row.y + 64, 20, '#ffffff', 'center', 900);
    } else {
      text(ctx, 'Best in the shop — already yours. ✨', row.x + 22, row.y + 62, 20, '#ffd166', 'left', 700);
    }
  });
  // Day summary column.
  const dx = 848;
  ctx.strokeStyle = 'rgba(255,214,150,0.35)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(832, 196); ctx.lineTo(832, 616); ctx.stroke();
  text(ctx, '📖 THE DAY SO FAR', dx, 216, 20, '#ffe9bd', 'left', 900);
  const biggest = s.log.reduce((best, f) => (!best || f.kg > best.kg ? f : best), null);
  const rows = [
    ['Clock', clockText(s.hour)],
    ['Sold', `${s.earned} / ${DAY.goalCoins}c`],
    ['In creel', `${creelValue(s)}c`],
    ['Landed', `${s.stats.landed} fish`],
    ['Got away', `${s.stats.escaped + s.stats.snapped}`],
    ['Biggest', biggest ? `${biggest.sp.name.replace('Deep ', '')} ${biggest.kg}kg` : '—'],
    ['Moon Koi', s.landedLegend ? 'LANDED 🌙' : 'out there…'],
  ];
  rows.forEach(([k, v], i) => {
    text(ctx, k, dx, 258 + i * 42, 19, '#9fb8cc', 'left', 600);
    text(ctx, v, dx + 196, 258 + i * 42, 17.5, '#ffffff', 'right', 800);
  });
  text(ctx, 'B / ESC — back', dx, 584, 17, '#9fb8cc', 'left', 600);
}

function drawLog(ctx, s) {
  ctx.fillStyle = 'rgba(6,14,26,0.45)';
  ctx.fillRect(0, 0, W, H);
  panel(ctx, 316, 104, 648, 556);
  text(ctx, '📖 CREEL LOG', 356, 150, 36, '#ffe9bd', 'left', 900, SERIF);
  text(ctx, `${s.log.length} landed · ${s.earned}c sold · ${creelValue(s)}c in creel`,
    356, 190, 20, '#bcd6e8', 'left', 700);
  logLines(ctx, s, 356, 238, 10, 38);
  text(ctx, '✓ = sold at the shop.  L / ESC to close.', 356, 624, 17, '#9fb8cc', 'left', 600);
}

function drawEnd(ctx, s) {
  ctx.fillStyle = 'rgba(6,10,24,0.5)';
  ctx.fillRect(0, 0, W, H);
  panel(ctx, 306, 96, 668, 560);
  const won = goalMet(s);
  text(ctx, won ? '🏮 A DAY WELL FISHED!' : '🌙 DUSK SETTLES…', W / 2, 158, 42, '#ffe9bd', 'center', 900, SERIF);
  text(ctx, s.landedLegend
    ? 'You landed the Moon Koi. The pier will talk about this for years.'
    : won ? `You sold ${s.earned} coins of fish — goal met, lanterns lit, supper earned.`
      : `You sold ${s.earned} of ${DAY.goalCoins} coins. The fish keep their secrets tonight.`,
    W / 2, 206, 20.5, '#dff2ff', 'center', 600);
  const biggest = s.log.reduce((best, f) => (!best || f.kg > best.kg ? f : best), null);
  if (biggest) drawFish(ctx, biggest.sp, W / 2, 300, Math.min(360, 200 + biggest.kg * 30), 1, 0.3);
  const rows = [
    ['Fish landed', `${s.stats.landed}`],
    ['Coins sold', `${s.earned}c  (goal ${DAY.goalCoins}c)`],
    ['Still in creel', `${s.creel.length} fish · ${creelValue(s)}c`],
    ['Biggest catch', biggest ? `${biggest.sp.name} — ${biggest.kg} kg · ${biggest.price}c` : 'none'],
    ['Escaped / snapped', `${s.stats.escaped} / ${s.stats.snapped}`],
    ['Casts made', `${s.stats.casts}`],
  ];
  rows.forEach(([k, v], i) => {
    text(ctx, k, 430, 404 + i * 38, 21, '#9fb8cc', 'left', 600);
    text(ctx, v, 850, 404 + i * 38, 21, '#ffffff', 'right', 800);
  });
  text(ctx, 'Press R for a new day', W / 2, 624, 24, '#ffd166', 'center', 900);
}
