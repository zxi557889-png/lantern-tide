// The ten things that can be on the end of your line, and how each one is
// drawn. Every species has its own silhouette, markings, home water, favourite
// hour, temper in a fight and price at the dock — a Moon Koi is not a big
// perch with a new name. All art is canvas paths; there are no image files.
//
// spots: relative likelihood at pier / reeds / deep channel
// hours: 'dawn' | 'day' | 'dusk' | 'any' — when it feeds hardest
// fight: how hard it pulls; stamina: how long it keeps pulling

export const SPECIES = [
  {
    id: 'perch', name: 'Sun Perch', rarity: 1, shape: 'perch', pattern: 'bars',
    spots: { pier: 30, reeds: 34, deep: 8 }, hours: 'day',
    kg: [0.2, 0.9], pricePerKg: 14, fight: 0.55, stamina: 0.7,
    colors: { body: '#e8a33d', belly: '#f7dc9a', fin: '#c94f2e', mark: '#7a4a16' },
    blurb: 'Striped, cheerful, everywhere. The pier\u2019s small change.',
  },
  {
    id: 'dace', name: 'Silver Dace', rarity: 1, shape: 'dace', pattern: 'shine',
    spots: { pier: 26, reeds: 30, deep: 10 }, hours: 'any',
    kg: [0.1, 0.5], pricePerKg: 18, fight: 0.45, stamina: 0.55,
    colors: { body: '#b9cdd6', belly: '#eef6f8', fin: '#7fa3b3', mark: '#5d7f8f' },
    blurb: 'A flash of tin foil that fights above its weight.',
  },
  {
    id: 'carp', name: 'Reed Carp', rarity: 2, shape: 'carp', pattern: 'scales',
    spots: { pier: 14, reeds: 34, deep: 6 }, hours: 'day',
    kg: [0.8, 3.4], pricePerKg: 16, fight: 0.95, stamina: 1.15,
    colors: { body: '#8a7a3a', belly: '#d9c98a', fin: '#6d5c26', mark: '#5c4d1e' },
    blurb: 'Slow, broad and stubborn in the weeds.',
  },
  {
    id: 'trout', name: 'Lantern Trout', rarity: 3, shape: 'trout', pattern: 'spots',
    spots: { pier: 22, reeds: 6, deep: 16 }, hours: 'dawn',
    kg: [0.6, 2.6], pricePerKg: 34, fight: 1.15, stamina: 1.0,
    colors: { body: '#3e7d6b', belly: '#f2c14e', fin: '#2c5a4d', mark: '#173f34' },
    blurb: 'Amber-bellied, dawn-loving, leaps like it means it.',
  },
  {
    id: 'catfish', name: 'Mud Catfish', rarity: 3, shape: 'catfish', pattern: 'plain',
    spots: { pier: 8, reeds: 14, deep: 24 }, hours: 'dusk',
    kg: [1.5, 6.5], pricePerKg: 22, fight: 1.3, stamina: 1.45,
    colors: { body: '#4d4a63', belly: '#9a94b5', fin: '#37344a', mark: '#2c2a3d' },
    blurb: 'Whiskers, mud and a pull like a sunken log.',
  },
  {
    id: 'eel', name: 'Glass Eel', rarity: 3, shape: 'eel', pattern: 'shine',
    spots: { pier: 10, reeds: 16, deep: 14 }, hours: 'dusk',
    kg: [0.3, 1.2], pricePerKg: 48, fight: 0.9, stamina: 0.85,
    colors: { body: '#9fd8c9', belly: '#e6fff6', fin: '#5da894', mark: '#3d7d6b' },
    blurb: 'Half ghost, half ribbon. Chefs pay silly money.',
  },
  {
    id: 'bream', name: 'Copper Bream', rarity: 2, shape: 'bream', pattern: 'scales',
    spots: { pier: 20, reeds: 12, deep: 18 }, hours: 'day',
    kg: [0.7, 2.8], pricePerKg: 20, fight: 0.85, stamina: 1.05,
    colors: { body: '#b06a35', belly: '#eec27f', fin: '#7d4520', mark: '#63350f' },
    blurb: 'A copper dinner plate with opinions.',
  },
  {
    id: 'emberkoi', name: 'Ember Koi', rarity: 4, shape: 'koi', pattern: 'patches',
    spots: { pier: 7, reeds: 3, deep: 9 }, hours: 'dusk',
    kg: [1.2, 4.2], pricePerKg: 65, fight: 1.45, stamina: 1.3,
    colors: { body: '#f3ead8', belly: '#fffaf0', fin: '#e25822', mark: '#c73e14' },
    blurb: 'White and ember-red. The dock crowd gathers for these.',
  },
  {
    id: 'sturgeon', name: 'Deep Sturgeon', rarity: 4, shape: 'sturgeon', pattern: 'plates',
    spots: { pier: 2, reeds: 0, deep: 16 }, hours: 'any',
    kg: [4, 14], pricePerKg: 38, fight: 1.8, stamina: 1.9,
    colors: { body: '#5d6d7a', belly: '#c3ced4', fin: '#42525e', mark: '#33414c' },
    blurb: 'Armoured, ancient, and entirely unbothered by you.',
  },
  {
    id: 'moonkoi', name: 'Moon Koi', rarity: 5, shape: 'koi', pattern: 'moon',
    spots: { pier: 0.6, reeds: 0.2, deep: 1.6 }, hours: 'dusk',
    kg: [2.5, 6], pricePerKg: 160, fight: 1.65, stamina: 1.6,
    colors: { body: '#e9e4f5', belly: '#ffffff', fin: '#8f7fd4', mark: '#5b4a9e' },
    blurb: 'The legend of the pier. Land one and the day is yours.',
  },
  {
    id: 'boot', name: 'Old Boot', rarity: 1, shape: 'boot', pattern: 'plain',
    spots: { pier: 4, reeds: 5, deep: 3 }, hours: 'any',
    kg: [0.4, 0.9], pricePerKg: 2, fight: 0.3, stamina: 0.4,
    colors: { body: '#5a4632', belly: '#77603f', fin: '#3f3122', mark: '#2e2318' },
    blurb: 'Left foot. Size nine. Someone\u2019s bad day, long ago.',
  },
];

export const RARITY_LABEL = ['', 'Common', 'Uncommon', 'Rare', 'Prize', 'LEGENDARY'];
export const speciesById = (id) => SPECIES.find((s) => s.id === id);

/** How much this species wants to bite right now, given spot, hour and cast. */
export function biteWeight(sp, spotId, hour, castZone, baitRarity) {
  let w = sp.spots[spotId] ?? 0;
  if (w <= 0) return 0;
  const dawn = hour < 9, dusk = hour > 17;
  if (sp.hours === 'dawn') w *= dawn ? 2.4 : 0.45;
  if (sp.hours === 'dusk') w *= dusk ? 2.6 : 0.4;
  if (sp.hours === 'day') w *= (!dawn && !dusk) ? 1.5 : 0.8;
  // A long cast reaches the shy, valuable water; a short one the tiddlers.
  if (castZone === 'far') w *= 0.55 + sp.rarity * 0.42;
  if (castZone === 'near') w *= 1.35 - sp.rarity * 0.16;
  // Fancy bait talks the choosy ones round.
  if (sp.rarity >= 3) w *= baitRarity;
  return w;
}

/**
 * Draw one fish centred on (x, y), `len` px nose-to-tail, facing right when
 * flip=1. `wiggle` (-1..1) bends the tail for swimming / fighting motion.
 */
export function drawFish(ctx, sp, x, y, len, flip = 1, wiggle = 0, alpha = 1) {
  const c = sp.colors;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip, 1);
  ctx.globalAlpha = alpha;
  const L = len, H = len * (sp.shape === 'eel' ? 0.16 : sp.shape === 'bream' ? 0.52 : 0.36);
  const bend = wiggle * len * 0.06;

  if (sp.shape === 'boot') { drawBoot(ctx, c, L); ctx.restore(); return; }
  if (sp.shape === 'eel') { drawEel(ctx, sp, L, wiggle); ctx.restore(); return; }

  // Tail fin, swept by the wiggle.
  ctx.fillStyle = c.fin;
  ctx.beginPath();
  ctx.moveTo(-L * 0.34, bend * 0.4);
  ctx.quadraticCurveTo(-L * 0.58, -H * 0.85 + bend, -L * 0.62, -H * 0.95 + bend);
  ctx.quadraticCurveTo(-L * 0.5, bend, -L * 0.62, H * 0.95 + bend);
  ctx.quadraticCurveTo(-L * 0.58, H * 0.85 + bend, -L * 0.34, bend * 0.4);
  ctx.fill();

  // Body: a plump teardrop, nose to the right.
  const body = new Path2D();
  body.moveTo(L * 0.5, 0);
  body.quadraticCurveTo(L * 0.28, -H * 0.62, -L * 0.05, -H * 0.55);
  body.quadraticCurveTo(-L * 0.34, -H * 0.42, -L * 0.4, bend * 0.4);
  body.quadraticCurveTo(-L * 0.34, H * 0.42, -L * 0.05, H * 0.55);
  body.quadraticCurveTo(L * 0.28, H * 0.62, L * 0.5, 0);
  const grad = ctx.createLinearGradient(0, -H / 2, 0, H / 2);
  grad.addColorStop(0, c.body); grad.addColorStop(0.72, c.body); grad.addColorStop(1, c.belly);
  ctx.fillStyle = grad;
  ctx.fill(body);

  ctx.save();
  ctx.clip(body);
  drawPattern(ctx, sp, L, H);
  ctx.restore();

  // Dorsal fin (perch get a spiky crest, koi a flowing veil).
  ctx.fillStyle = c.fin;
  ctx.beginPath();
  if (sp.shape === 'perch') {
    for (let i = 0; i < 6; i++) {
      const fx = L * 0.22 - i * L * 0.09;
      ctx.moveTo(fx, -H * 0.5); ctx.lineTo(fx - L * 0.03, -H * 0.92); ctx.lineTo(fx - L * 0.07, -H * 0.5);
    }
  } else if (sp.shape === 'koi') {
    ctx.moveTo(L * 0.18, -H * 0.5);
    ctx.quadraticCurveTo(-L * 0.1, -H * 0.88, -L * 0.38, -H * 0.55 + bend);
    ctx.quadraticCurveTo(-L * 0.1, -H * 0.62, L * 0.18, -H * 0.5);
  } else {
    ctx.moveTo(L * 0.16, -H * 0.52);
    ctx.quadraticCurveTo(-L * 0.08, -H * 0.95, -L * 0.3, -H * 0.5 + bend * 0.5);
    ctx.quadraticCurveTo(-L * 0.05, -H * 0.6, L * 0.16, -H * 0.52);
  }
  ctx.fill();

  // Pectoral fin.
  ctx.globalAlpha = alpha * 0.85;
  ctx.beginPath();
  ctx.moveTo(L * 0.16, H * 0.12);
  ctx.quadraticCurveTo(L * 0.02, H * 0.55, -L * 0.1, H * 0.62);
  ctx.quadraticCurveTo(L * 0.02, H * 0.2, L * 0.16, H * 0.12);
  ctx.fill();
  ctx.globalAlpha = alpha;

  // Gill curve, eye, mouth.
  ctx.strokeStyle = c.mark; ctx.lineWidth = Math.max(1.5, L * 0.012); ctx.globalAlpha = alpha * 0.55;
  ctx.beginPath(); ctx.arc(L * 0.2, 0, H * 0.42, -1.1, 1.1); ctx.stroke();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#10151c';
  ctx.beginPath(); ctx.arc(L * 0.36, -H * 0.14, Math.max(2, L * 0.028), 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(L * 0.37, -H * 0.17, Math.max(0.8, L * 0.01), 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = c.mark; ctx.lineWidth = Math.max(1.5, L * 0.014);
  ctx.beginPath(); ctx.arc(L * 0.47, H * 0.05, L * 0.045, 0.4, 2.2); ctx.stroke();

  if (sp.shape === 'catfish') { // whiskers
    ctx.strokeStyle = c.belly; ctx.lineWidth = Math.max(1.5, L * 0.012);
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(L * 0.46, s * H * 0.08);
      ctx.quadraticCurveTo(L * 0.62, s * H * 0.3, L * 0.58, s * H * 0.62);
      ctx.stroke();
    }
  }
  if (sp.shape === 'sturgeon') { // pointed snout
    ctx.fillStyle = c.body;
    ctx.beginPath();
    ctx.moveTo(L * 0.44, -H * 0.16); ctx.lineTo(L * 0.66, 0); ctx.lineTo(L * 0.44, H * 0.16);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

function drawPattern(ctx, sp, L, H) {
  const c = sp.colors;
  ctx.fillStyle = c.mark;
  if (sp.pattern === 'bars') {
    ctx.globalAlpha *= 0.5;
    for (let i = 0; i < 5; i++) ctx.fillRect(L * 0.24 - i * L * 0.13, -H * 0.6, L * 0.05, H * 1.2);
  } else if (sp.pattern === 'spots') {
    ctx.globalAlpha *= 0.75;
    const pts = [[0.3, -0.2], [0.12, 0.05], [-0.05, -0.28], [-0.2, 0.1], [0.22, 0.22], [-0.3, -0.15], [0.02, -0.05]];
    for (const [px, py] of pts) { ctx.beginPath(); ctx.arc(px * L, py * H, L * 0.028, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#e25822'; // the lantern glow along the flank
    ctx.globalAlpha *= 0.8;
    ctx.fillRect(-L * 0.38, -H * 0.05, L * 0.8, H * 0.1);
  } else if (sp.pattern === 'scales') {
    ctx.globalAlpha *= 0.35; ctx.strokeStyle = c.mark; ctx.lineWidth = Math.max(1, L * 0.008);
    for (let r = 0; r < 4; r++) for (let i = 0; i < 7; i++) {
      ctx.beginPath();
      ctx.arc(L * 0.3 - i * L * 0.1, -H * 0.3 + r * H * 0.2, L * 0.055, 0.2, Math.PI - 0.2);
      ctx.stroke();
    }
  } else if (sp.pattern === 'patches' || sp.pattern === 'moon') {
    ctx.fillStyle = sp.pattern === 'moon' ? c.mark : c.fin;
    const blobs = [[0.28, -0.18, 0.13], [0.02, 0.12, 0.16], [-0.26, -0.1, 0.12], [0.38, 0.14, 0.07]];
    for (const [px, py, r] of blobs) {
      ctx.beginPath(); ctx.ellipse(px * L, py * H, r * L, r * L * 0.62, 0.4, 0, Math.PI * 2); ctx.fill();
    }
    if (sp.pattern === 'moon') { // a pale crescent on the flank
      ctx.fillStyle = '#f7e8a0';
      ctx.beginPath(); ctx.arc(-L * 0.05, -H * 0.05, L * 0.075, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = c.body;
      ctx.beginPath(); ctx.arc(-L * 0.02, -H * 0.09, L * 0.065, 0, Math.PI * 2); ctx.fill();
    }
  } else if (sp.pattern === 'plates') {
    ctx.globalAlpha *= 0.8;
    for (let i = 0; i < 6; i++) {
      const px = L * 0.3 - i * L * 0.12;
      ctx.beginPath();
      ctx.moveTo(px, -H * 0.42); ctx.lineTo(px - L * 0.05, -H * 0.2); ctx.lineTo(px - L * 0.1, -H * 0.42);
      ctx.closePath(); ctx.fill();
    }
  } else if (sp.pattern === 'shine') {
    ctx.fillStyle = '#ffffff'; ctx.globalAlpha *= 0.45;
    ctx.fillRect(-L * 0.4, -H * 0.34, L * 0.85, H * 0.16);
  }
}

function drawEel(ctx, sp, L, wiggle) {
  const c = sp.colors;
  ctx.strokeStyle = c.body;
  ctx.lineCap = 'round';
  for (const [w, col] of [[0.11, c.body], [0.055, c.belly]]) {
    ctx.strokeStyle = col; ctx.lineWidth = L * w;
    ctx.beginPath();
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      const px = L * 0.5 - t * L;
      const py = Math.sin(t * 5.2 + wiggle * 2) * L * 0.07 * t;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
  ctx.fillStyle = '#10151c';
  ctx.beginPath(); ctx.arc(L * 0.44, -L * 0.02, Math.max(2, L * 0.02), 0, Math.PI * 2); ctx.fill();
}

function drawBoot(ctx, c, L) {
  ctx.fillStyle = c.body;
  ctx.beginPath(); // a soggy left boot, toe to the right
  ctx.moveTo(-L * 0.18, -L * 0.42);
  ctx.lineTo(L * 0.08, -L * 0.42);
  ctx.lineTo(L * 0.08, L * 0.05);
  ctx.quadraticCurveTo(L * 0.42, L * 0.08, L * 0.46, L * 0.3);
  ctx.lineTo(L * 0.46, L * 0.42);
  ctx.lineTo(-L * 0.2, L * 0.42);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = c.fin;
  ctx.fillRect(-L * 0.2, L * 0.34, L * 0.66, L * 0.1); // sole
  ctx.fillRect(-L * 0.2, -L * 0.48, L * 0.3, L * 0.09); // cuff
  ctx.strokeStyle = c.belly; ctx.lineWidth = Math.max(1.5, L * 0.015);
  for (let i = 0; i < 3; i++) { // laces
    ctx.beginPath();
    ctx.moveTo(-L * 0.1, -L * 0.3 + i * L * 0.14);
    ctx.lineTo(L * 0.02, -L * 0.22 + i * L * 0.14);
    ctx.stroke();
  }
}
