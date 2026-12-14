// state.js — the whole day as a pure state machine: no canvas, no DOM, so the
// logic can be play-tested headless. main.js feeds it input and seconds;
// art.js and hud.js only read it.
//
// Phases: title -> aim -> wait -> bite -> reel -> card -> aim ... -> shop -> dayEnd
// The one way to lose a catch: reel while the fish thrashes and let the tension
// meter pass the line's limit. The line snaps, the bait is gone, Bang Mahkota laughs.
// Winning the day is economic, not just lucky: spot choice, bait, dusk timing and
// selling early for upgrades all move the rupiah total more than any single cast.

import { makeRng, pickWeighted } from './rng.js';
import { CATCHES, SPOTS, BAITS, UPGRADES, DAY_CASTS, DAY_TARGET } from './catalog.js';

export function newDay(seed) {
  return {
    phase: 'title',
    rng: makeRng(seed),
    seed,
    spotIndex: 1,
    baitIndex: 0,
    castsLeft: DAY_CASTS,
    clock: 0,               // 0 = sore, 1 = senja gelap; dusk lifts rare odds
    money: 5000,            // modal awal buat umpan
    log: [],                // every counted catch, in order
    soldValue: 0,
    upgrades: { senar: false, bor: false },
    rivalTotal: 0,
    rivalBubble: '',
    bubble: '',
    // per-cast working state
    power: 0, powerDir: 1,
    waitLeft: 0, biteWindow: 0, nibbles: 0,
    hooked: null,           // catch def on the line
    depth: 0,               // 0 = at the hole, 1 = deep
    tension: 0, thrash: 0, thrashTimer: 0,
    lastCatch: null, snapped: false,
    message: '',
    t: 0,
  };
}

export function tensionLimit(state) {
  return state.upgrades.senar ? 140 : 100;
}

export function dayValue(state) {
  return state.soldValue + state.log.reduce((sum, c) => sum + c.price, 0);
}

export function catchCount(state) {
  return state.log.length;
}

function rollCatch(state) {
  const spot = SPOTS[state.spotIndex];
  const bait = BAITS[state.baitIndex];
  const duskBoost = 1 + state.clock * 0.8;
  const table = spot.table.map((row) => {
    const def = CATCHES[row.id];
    const rare = def.kind !== 'zonk';
    return { id: row.id, weight: row.weight * (rare ? bait.rareBoost * duskBoost : 1) };
  });
  return CATCHES[pickWeighted(state.rng, table).id];
}

function rivalTurn(state) {
  // Bang Mahkota fishes the next hole and mostly catches bragging rights.
  const roll = state.rng();
  if (roll < 0.45) {
    const gain = [500, 1500, 4000][Math.floor(state.rng() * 3)];
    state.rivalTotal += gain;
    state.rivalBubble = 'Hah! Zonk pun tetap zonk berkelas.';
  } else if (roll < 0.8) {
    const gain = 14000 + Math.floor(state.rng() * 3) * 5000;
    state.rivalTotal += gain;
    state.rivalBubble = 'Lihat mahkotaku? Ikan saja hormat.';
  } else {
    state.rivalBubble = 'Senarku putus?! Ini sabotase!';
  }
}

export function startCast(state) {
  if (state.castsLeft <= 0) { state.phase = 'shop'; return; }
  const bait = BAITS[state.baitIndex];
  if (state.money < bait.cost) state.baitIndex = 0;
  state.money -= BAITS[state.baitIndex].cost;
  state.castsLeft -= 1;
  state.clock = 1 - state.castsLeft / DAY_CASTS;
  state.phase = 'aim';
  state.power = 0; state.powerDir = 1;
  state.snapped = false;
  state.bubble = '';
}

export function lockPower(state) {
  // A fuller power bar drops the bait deeper: deep water, better fish, longer fight.
  state.depth = 0.35 + state.power * 0.65;
  const base = 1.6 + state.rng() * 2.6;
  state.waitLeft = state.upgrades.bor ? base * 0.6 : base;
  state.nibbles = 0;
  state.phase = 'wait';
}

export function hookFish(state) {
  state.hooked = rollCatch(state);
  state.tension = 18;
  state.thrash = 0;
  state.thrashTimer = 0.9 + state.rng() * 0.8;
  state.phase = 'reel';
}

export function landCatch(state) {
  const def = state.hooked;
  const entry = { ...def, atCast: DAY_CASTS - state.castsLeft };
  state.log.push(entry);
  state.lastCatch = entry;
  state.hooked = null;
  state.bubble = def.quip;
  rivalTurn(state);
  state.phase = 'card';
}

export function snapLine(state) {
  state.snapped = true;
  state.lastCatch = null;
  state.hooked = null;
  state.bubble = 'PUTUS! Senarku menyerah pada takdir.';
  state.rivalBubble = 'Hahaha! Mahkota tidak pernah putus senar.';
  rivalTurn(state);
  state.phase = 'card';
}

export function sellAll(state) {
  const total = state.log.reduce((sum, c) => sum + c.price, 0);
  state.soldValue += total;
  state.money += total;
  state.log = [];
  return total;
}

export function buyUpgrade(state, id) {
  const up = UPGRADES.find((u) => u.id === id);
  if (!up || state.upgrades[id] || state.money < up.cost) return false;
  state.money -= up.cost;
  state.upgrades[id] = true;
  return true;
}

export function dayVerdict(state) {
  const value = dayValue(state);
  const beatRival = value > state.rivalTotal;
  if (value >= DAY_TARGET) return { win: true, title: 'HARI LEGENDARIS!', beatRival };
  if (beatRival) return { win: true, title: 'Menang dari Bang Mahkota!', beatRival };
  return { win: false, title: 'Pulang bawa zonk...', beatRival };
}

// Advance the simulation. input = { press, hold } edge/level for SPACE or mouse.
export function tick(state, dt, input) {
  state.t += dt;
  switch (state.phase) {
    case 'title':
      if (input.press) startCast(state);
      break;
    case 'aim':
      state.power += state.powerDir * dt * 1.15;
      if (state.power > 1) { state.power = 1; state.powerDir = -1; }
      if (state.power < 0) { state.power = 0; state.powerDir = 1; }
      if (input.press) lockPower(state);
      break;
    case 'wait':
      state.waitLeft -= dt;
      if (state.waitLeft < 0.7 && state.nibbles === 0) state.nibbles = 1; // a teasing nibble
      if (input.press) {
        // Struck at shadows: the fish spooks and the wait restarts longer.
        state.waitLeft += 1.4;
        state.bubble = 'Kaget! Ikannya kabur...';
      }
      if (state.waitLeft <= 0) {
        state.phase = 'bite';
        state.biteWindow = 0.85;
        state.bubble = 'GIGIT! Tekan SPASI!';
      }
      break;
    case 'bite':
      state.biteWindow -= dt;
      if (input.press) hookFish(state);
      else if (state.biteWindow <= 0) {
        state.bubble = 'Lepas... umpan dimakan gratis.';
        state.phase = 'wait';
        state.waitLeft = 1.2 + state.rng() * 1.8;
        state.nibbles = 0;
      }
      break;
    case 'reel': {
      const fight = state.hooked.fight;
      state.thrashTimer -= dt;
      if (state.thrashTimer <= 0) {
        state.thrash = state.thrash > 0 ? 0 : 0.55 + state.rng() * 0.5;
        state.thrashTimer = state.thrash > 0 ? state.thrash : 0.8 + state.rng() * 1.1;
      }
      const thrashing = state.thrash > 0;
      if (input.hold) {
        // Reeling gains line; reeling through a thrash is how lines die.
        state.depth -= dt * (thrashing ? 0.05 : 0.16) / fight;
        state.tension += dt * (thrashing ? 50 : 14) * fight;
      } else {
        state.tension -= dt * 30;
        state.depth += dt * 0.02 * fight; // it runs while you rest
      }
      if (thrashing) state.tension += dt * 7 * fight;
      state.tension = Math.max(0, state.tension);
      state.depth = Math.min(1, state.depth);
      if (state.tension >= tensionLimit(state)) snapLine(state);
      else if (state.depth <= 0) landCatch(state);
      break;
    }
    case 'card':
      if (input.press) {
        if (state.castsLeft > 0) startCast(state);
        else state.phase = 'shop';
      }
      break;
    case 'shop':
      if (input.press) state.phase = 'dayEnd';
      break;
    case 'dayEnd':
      if (input.press) Object.assign(state, newDay(state.seed + 1), { phase: 'title' });
      break;
  }
  return state;
}

// Deterministic scenes for screenshots: ?shot=start|play|catch|shop&seed=1
export function shotScene(name, seed) {
  const s = newDay(seed);
  const seedLog = ['sepatuBot', 'kantongKopi', 'nila', 'sepatuBot', 'lele', 'ketel', 'mas'];
  s.log = seedLog.map((id, i) => ({ ...CATCHES[id], atCast: i + 1 }));
  s.castsLeft = 3;
  s.clock = 0.7;
  s.money = 23500;
  s.rivalTotal = 38000;
  s.rivalBubble = 'Mahkotaku lebih berkilau dari ikanmu.';
  if (name === 'start') {
    s.phase = 'reel';
    s.hooked = CATCHES.pohonNatal;
    s.depth = 0.32; s.tension = 62; s.thrash = 0;
    s.bubble = 'ITU DIA! Ikan pohon Natal!';
    s.rivalBubble = '';
    s.spotIndex = 2;
  } else if (name === 'play') {
    s.phase = 'reel';
    s.hooked = CATCHES.mas;
    s.depth = 0.55; s.tension = 84; s.thrash = 0.6;
    s.bubble = 'Dia meronta! LEPAS SPASI!';
    s.spotIndex = 1;
  } else if (name === 'catch') {
    s.phase = 'card';
    s.lastCatch = { ...CATCHES.sepatuBot, atCast: 8 };
    s.log.push(s.lastCatch);
    s.castsLeft = 2;
    s.bubble = CATCHES.sepatuBot.quip;
    s.spotIndex = 0;
  } else if (name === 'shop') {
    s.log.push({ ...CATCHES.pohonNatal, atCast: 9 }, { ...CATCHES.mas, atCast: 10 });
    s.phase = 'shop';
    s.rivalBubble = '';
    s.castsLeft = 0;
    s.clock = 1;
    s.bubble = 'Bu Warung, ini hasil hari ini!';
  }
  return s;
}
