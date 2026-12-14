// main.js — wires keyboard/mouse into the state machine, plays the synthesized
// sounds on phase changes, and renders scene + HUD each frame.
// ?shot=start|play|catch|shop&seed=1 freezes a deterministic scene for screenshots.

import { newDay, tick, shotScene, sellAll, buyUpgrade } from './state.js';
import { SPOTS, BAITS } from './catalog.js';
import { drawScene, W, H } from './art.js';
import { drawHud } from './hud.js';
import { unlockAudio, sfx } from './audio.js';

const canvas = document.getElementById('lake');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 20261214);
const shot = params.get('shot');

const state = shot ? shotScene(shot, seed) : newDay(seed);
if (shot) state.t = 4.2; // a fixed pretty moment: lights twinkle, fish mid-splash

const input = { press: false, hold: false };
let lastPhase = state.phase;
let reelClickTimer = 0;

function pressEdge() {
  unlockAudio();
  input.press = true;
  input.hold = true;
}

addEventListener('keydown', (e) => {
  if (e.repeat) return;
  if (e.code === 'Space') { e.preventDefault(); pressEdge(); }
  if (shot) return;
  if (e.code === 'ArrowLeft' && ['aim', 'wait'].includes(state.phase)) {
    state.spotIndex = (state.spotIndex + SPOTS.length - 1) % SPOTS.length;
  }
  if (e.code === 'ArrowRight' && ['aim', 'wait'].includes(state.phase)) {
    state.spotIndex = (state.spotIndex + 1) % SPOTS.length;
  }
  if (e.code === 'KeyB' && state.phase === 'aim') {
    state.baitIndex = (state.baitIndex + 1) % BAITS.length;
  }
  if (e.code === 'KeyW' && ['aim', 'card'].includes(state.phase)) state.phase = 'shop';
  if (state.phase === 'shop') {
    if (e.code === 'KeyJ') { if (sellAll(state) > 0) sfx.coin(); }
    if (e.code === 'Digit1' && buyUpgrade(state, 'senar')) sfx.buy();
    if (e.code === 'Digit2' && buyUpgrade(state, 'bor')) sfx.buy();
  }
});
addEventListener('keyup', (e) => {
  if (e.code === 'Space') input.hold = false;
});
canvas.addEventListener('pointerdown', pressEdge);
addEventListener('pointerup', () => { input.hold = false; });

function phaseSounds(prev, now) {
  if (prev === now) return;
  if (now === 'wait') { sfx.cast(); setTimeout(() => sfx.plop(), 260); }
  if (now === 'bite') sfx.bite();
  if (now === 'reel') sfx.hook();
  if (now === 'card') {
    if (state.snapped) { sfx.snap(); setTimeout(() => sfx.laugh(), 350); }
    else if (state.lastCatch?.kind === 'jackpot') { sfx.splash(); sfx.jackpot(); }
    else if (state.lastCatch?.kind === 'zonk') { sfx.splash(); sfx.zonk(); }
    else { sfx.splash(); sfx.fish(); }
  }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) {
    tick(state, dt, input);
    phaseSounds(lastPhase, state.phase);
    lastPhase = state.phase;
    if (state.phase === 'reel' && input.hold) {
      reelClickTimer -= dt;
      if (reelClickTimer <= 0) { sfx.reelClick(); sfx.creak(state.tension); reelClickTimer = 0.11; }
    }
    input.press = false;
  }
  ctx.clearRect(0, 0, W, H);
  drawScene(ctx, state);
  drawHud(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
