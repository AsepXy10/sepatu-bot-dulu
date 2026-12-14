// audio.js — every sound is synthesized live with WebAudio: ice cracks, splashes,
// the reel's ratchet, a sad trombone for zonk, and a little carol arpeggio for
// the jackpot. No audio files, nothing borrowed.

let ctx = null;
let master = null;

export function unlockAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
}

function tone(freq, dur, type = 'sine', gain = 0.2, slideTo = null, delay = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(g).connect(master);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}

function noiseBurst(dur, gain = 0.15, lowpass = 1200, delay = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass'; filter.frequency.value = lowpass;
  const g = ctx.createGain(); g.gain.value = gain;
  src.connect(filter).connect(g).connect(master);
  src.start(t0);
}

export const sfx = {
  cast() { noiseBurst(0.25, 0.08, 2400); tone(700, 0.18, 'sine', 0.05, 300); },
  plop() { tone(320, 0.16, 'sine', 0.22, 90); noiseBurst(0.12, 0.1, 900); },
  nibble() { tone(880, 0.07, 'triangle', 0.1); },
  bite() { tone(1180, 0.1, 'square', 0.08); tone(1560, 0.14, 'square', 0.08, null, 0.09); },
  hook() { noiseBurst(0.15, 0.16, 1800); tone(500, 0.12, 'triangle', 0.14, 900); },
  reelClick() { noiseBurst(0.03, 0.05, 3200); },
  creak(tension) { tone(90 + tension * 1.6, 0.09, 'sawtooth', 0.035); },
  snap() { noiseBurst(0.2, 0.25, 4000); tone(1400, 0.3, 'sawtooth', 0.1, 120); },
  splash() { noiseBurst(0.4, 0.2, 700); },
  zonk() { // sad trombone, four descending slides
    [233, 220, 208, 196].forEach((f, i) => tone(f, 0.34, 'sawtooth', 0.09, f * 0.94, i * 0.3));
  },
  fish() { [523, 659, 784].forEach((f, i) => tone(f, 0.16, 'triangle', 0.14, null, i * 0.1)); },
  jackpot() { // a carol-ish arpeggio with bells on top
    [659, 784, 988, 1319, 988, 1319, 1568].forEach((f, i) => {
      tone(f, 0.3, 'triangle', 0.16, null, i * 0.13);
      tone(f * 2, 0.18, 'sine', 0.05, null, i * 0.13);
    });
  },
  coin() { tone(988, 0.09, 'square', 0.07); tone(1319, 0.22, 'square', 0.07, null, 0.08); },
  buy() { sfx.coin(); tone(784, 0.2, 'triangle', 0.12, null, 0.16); },
  laugh() { [0, 1, 2].forEach((i) => tone(392 - i * 40, 0.11, 'square', 0.05, 330 - i * 40, i * 0.13)); },
};
