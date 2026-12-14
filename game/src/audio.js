// Synthesised sound: no audio files, just a handful of WebAudio voices —
// the cast whoosh, the plip of the bobber, the bite bell, the reel's ratchet,
// the splash of a landed fish and the clink of coins at the shop. Everything
// is created lazily on the first user gesture, as browsers require.

let ctx = null;
let master = null;

function ensure() {
  if (typeof window === 'undefined') return false; // headless rule tests stay silent
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return true; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return false;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  return true;
}

function tone(freq, dur, type = 'sine', vol = 0.25, slideTo = null, delay = 0) {
  if (!ensure()) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(gain).connect(master);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}

function noise(dur, vol, filterFreq, delay = 0) {
  if (!ensure()) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass'; filter.frequency.value = filterFreq;
  const gain = ctx.createGain(); gain.gain.value = vol;
  src.connect(filter).connect(gain).connect(master);
  src.start(t0);
}

export const sound = {
  unlock() { ensure(); },
  cast() { noise(0.35, 0.16, 2400); tone(700, 0.3, 'sine', 0.05, 1400); },
  plip() { tone(520, 0.14, 'sine', 0.22, 180); noise(0.12, 0.1, 900); },
  nibble() { tone(880, 0.07, 'triangle', 0.1); },
  bite() { tone(1320, 0.16, 'triangle', 0.3); tone(1760, 0.22, 'triangle', 0.26, null, 0.09); },
  strike() { noise(0.2, 0.2, 3000); tone(300, 0.18, 'sawtooth', 0.08, 620); },
  reelTick() { tone(2100, 0.03, 'square', 0.045); },
  surge() { tone(160, 0.4, 'sawtooth', 0.1, 90); noise(0.35, 0.12, 700); },
  splash(big = false) { noise(big ? 0.55 : 0.3, big ? 0.34 : 0.2, 1100); tone(240, 0.25, 'sine', 0.12, 90); },
  snap() { tone(1800, 0.1, 'square', 0.16, 300); noise(0.18, 0.14, 3500); },
  escape() { tone(500, 0.4, 'sine', 0.16, 210); },
  catchFish(rarity = 1) {
    const base = 523 + rarity * 60;
    [0, 4, 7, 12].forEach((semi, i) =>
      tone(base * Math.pow(2, semi / 12), 0.34, 'triangle', 0.24, null, i * 0.1));
    noise(0.4, 0.16, 1300);
  },
  coin() { tone(1568, 0.09, 'square', 0.1); tone(2093, 0.18, 'square', 0.1, null, 0.07); },
  buy() { tone(784, 0.12, 'triangle', 0.2); tone(1047, 0.2, 'triangle', 0.2, null, 0.1); },
  denied() { tone(220, 0.16, 'square', 0.1, 185); },
  fanfare() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, 0.4, 'triangle', 0.24, null, i * 0.16)); },
};
