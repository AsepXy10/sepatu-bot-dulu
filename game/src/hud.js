// hud.js — everything that floats over the lake: the day's counted catch and
// worth, the logbook, the tension meter you read while reeling, the catch card,
// and Bu Warung's shop panel where the day turns into rupiah.

import { SPOTS, BAITS, UPGRADES, DAY_TARGET, rupiah } from './catalog.js';
import { dayValue, catchCount, tensionLimit, dayVerdict } from './state.js';
import { W, H, drawCatchShape } from './art.js';

function panel(ctx, x, y, w, h, fill = 'rgba(27,35,64,0.88)') {
  ctx.fillStyle = fill;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(255,209,102,0.55)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.stroke();
}

function text(ctx, str, x, y, size, color, align = 'left', bold = true) {
  ctx.fillStyle = color;
  ctx.font = `${bold ? 'bold ' : ''}${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.fillText(str, x, y);
}

export function drawTopBar(ctx, state) {
  panel(ctx, 16, 14, 856, 62);
  text(ctx, 'SEPATU BOT DULU', 34, 42, 25, '#ffd166');
  text(ctx, 'Mancing Es Demi Ikan Pohon Natal', 34, 66, 16, '#cfd8f3', 'left', false);
  text(ctx, `Tangkapan: ${catchCount(state)}`, 348, 42, 22, '#ffffff');
  text(ctx, `Nilai hari: ${rupiah(dayValue(state))}`, 348, 66, 16, '#8be0a4');
  text(ctx, `Sisa lempar: ${state.castsLeft}`, 560, 42, 22, '#ffffff');
  text(ctx, `Dompet: ${rupiah(state.money)}`, 560, 66, 17, '#ffd166');
  // dusk clock: sore -> senja
  text(ctx, state.clock < 0.5 ? 'Sore' : 'Senja!', 856, 42, 15, '#f7c873', 'right');
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.beginPath(); ctx.roundRect(748, 52, 108, 10, 5); ctx.fill();
  ctx.fillStyle = '#f7c873';
  ctx.beginPath(); ctx.roundRect(748, 52, 108 * state.clock, 10, 5); ctx.fill();
}

export function drawLogbook(ctx, state) {
  const x = 892, y = 14, w = 372, h = 62 + Math.min(8, Math.max(1, state.log.length)) * 27 + 40;
  panel(ctx, x, y, w, h, 'rgba(255,251,240,0.94)');
  text(ctx, 'BUKU CATATAN', x + 18, y + 30, 18, '#7a2d1d');
  text(ctx, `${catchCount(state)} terhitung`, x + w - 18, y + 30, 15, '#6b6f8a', 'right', false);
  const rows = state.log.slice(-8);
  if (rows.length === 0) {
    text(ctx, '(belum ada. Danau masih menyimpan rahasia)', x + 18, y + 60, 16, '#6b6f8a', 'left', false);
  }
  rows.forEach((c, i) => {
    const ry = y + 58 + i * 27;
    drawCatchShape(ctx, c, x + 30, ry - 6, 24, state.t);
    const label = c.kind === 'jackpot' ? 'IKAN POHON NATAL!' : c.name;
    text(ctx, label, x + 56, ry, 16.5, c.kind === 'zonk' ? '#8a7a63' : '#26304a');
    text(ctx, rupiah(c.price), x + w - 18, ry, 16.5, '#2e7d4f', 'right');
  });
  const totalY = y + h - 16;
  ctx.strokeStyle = '#d8cdb4'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x + 16, totalY - 22); ctx.lineTo(x + w - 16, totalY - 22); ctx.stroke();
  text(ctx, 'Total di ember:', x + 18, totalY, 17, '#26304a');
  text(ctx, rupiah(state.log.reduce((s, c) => s + c.price, 0)), x + w - 18, totalY, 19, '#2e7d4f', 'right');
}

export function drawTensionMeter(ctx, state) {
  const x = 316, y = 150, w = 520, h = 30;
  const limit = tensionLimit(state);
  const frac = Math.min(1, state.tension / limit);
  panel(ctx, x - 16, y - 44, w + 32, 92);
  const danger = frac > 0.78;
  const label = state.thrash > 0
    ? 'DIA MERONTA! LEPAS SPASI!'
    : 'Tahan SPASI — lepas saat ikan meronta';
  text(ctx, label, 576, y - 14, 20, danger || state.thrash > 0 ? '#ff8a8a' : '#ffffff', 'center');
  // zones: aman / hati-hati / PUTUS
  const zones = [[0, 0.55, '#3fae6a'], [0.55, 0.8, '#f4c542'], [0.8, 1, '#e63946']];
  for (const [a, b, color] of zones) {
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.roundRect(x + a * w, y, (b - a) * w, h, 6); ctx.fill();
  }
  ctx.fillStyle = 'rgba(27,35,64,0.55)';
  ctx.beginPath(); ctx.roundRect(x + frac * w, y, (1 - frac) * w, h, 6); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x + frac * w - 3, y - 6, 6, h + 12);
  text(ctx, `TENSION ${Math.round(state.tension)}/${limit}`, x + 8, y + 21, 16, '#1b2340');
  text(ctx, 'PUTUS!', x + w - 8, y + 21, 16, '#ffffff', 'right');
  // depth readout: how much line is left to win back
  text(ctx, `Kedalaman ikan: ${Math.round(state.depth * 100)}%`, 576, y + 56, 16, '#cfd8f3', 'center', false);
}

export function drawPowerMeter(ctx, state) {
  const x = 376, y = 150, w = 400, h = 26;
  panel(ctx, x - 16, y - 44, w + 32, 84);
  text(ctx, 'SPASI buat lempar — bar penuh = umpan lebih dalam', 576, y - 14, 19, '#ffffff', 'center');
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 6); ctx.fill();
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#4cc9f0'); grad.addColorStop(1, '#ffd166');
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.roundRect(x, y, w * state.power, h, 6); ctx.fill();
}

export function drawSpotBar(ctx, state) {
  const spot = SPOTS[state.spotIndex];
  const bait = BAITS[state.baitIndex];
  panel(ctx, 16, 612, 300, 92);
  text(ctx, `Lubang: ${spot.name}`, 32, 640, 18, '#ffd166');
  text(ctx, spot.blurb, 32, 663, 14.5, '#cfd8f3', 'left', false);
  text(ctx, `Umpan: ${bait.name}${bait.cost ? ' (' + rupiah(bait.cost) + ')' : ''}`, 32, 688, 16, '#ffffff');
  text(ctx, '←/→ pindah lubang · B ganti umpan · W warung', 640, 706, 15, 'rgba(255,255,255,0.75)', 'center', false);
}

export function drawCatchCard(ctx, state) {
  const x = 390, y = 132, w = 500, h = 372;
  panel(ctx, x, y, w, h, 'rgba(255,251,240,0.97)');
  if (state.snapped) {
    text(ctx, 'SENAR PUTUS!', W / 2, y + 74, 40, '#c0392b', 'center');
    text(ctx, 'Ikan kabur bawa umpan. Bang Mahkota tertawa.', W / 2, y + 116, 19, '#6b6f8a', 'center', false);
    text(ctx, '✂ - - - - - - - - - - - - - -', W / 2, y + 196, 34, '#9aa3ad', 'center');
  } else if (state.lastCatch) {
    const c = state.lastCatch;
    const head = c.kind === 'jackpot' ? 'JACKPOT!!!' : c.kind === 'zonk' ? 'ZONK LAGI...' : 'DAPAT IKAN!';
    text(ctx, head, W / 2, y + 56, 34, c.kind === 'jackpot' ? '#2e8b57' : c.kind === 'zonk' ? '#8a7a63' : '#1d6f8e', 'center');
    drawCatchShape(ctx, c, W / 2, y + 162, c.kind === 'jackpot' ? 150 : 126, state.t);
    text(ctx, c.name, W / 2, y + 272, 26, '#26304a', 'center');
    text(ctx, `${c.weightKg} kg · Bu Warung bayar ${rupiah(c.price)}`, W / 2, y + 300, 18, '#2e7d4f', 'center');
  }
  text(ctx, `Tangkapan terhitung: ${catchCount(state)} · Nilai hari: ${rupiah(dayValue(state))}`,
    W / 2, y + h - 44, 17, '#26304a', 'center');
  text(ctx, state.castsLeft > 0 ? 'SPASI / klik: lempar lagi' : 'SPASI / klik: ke warung, jual semua!',
    W / 2, y + h - 16, 16, '#6b6f8a', 'center', false);
}

export function drawShop(ctx, state) {
  const x = 300, y = 88, w = 680, h = 560;
  panel(ctx, x, y, w, h, 'rgba(255,251,240,0.97)');
  text(ctx, 'WARUNG KOPI BU WARUNG', W / 2, y + 48, 32, '#7a2d1d', 'center');
  text(ctx, '"Sini, sini. Embermu Bu lihat dulu."', W / 2, y + 78, 17, '#6b6f8a', 'center', false);
  const rows = state.log.slice(-6);
  rows.forEach((c, i) => {
    const ry = y + 116 + i * 30;
    drawCatchShape(ctx, c, x + 70, ry - 8, 32, state.t);
    text(ctx, c.name, x + 110, ry, 19, c.kind === 'zonk' ? '#8a7a63' : '#26304a');
    text(ctx, rupiah(c.price), x + w - 56, ry, 19, '#2e7d4f', 'right');
  });
  if (state.log.length > 6) {
    text(ctx, `...dan ${state.log.length - 6} tangkapan lain di ember`, x + 110, y + 116 + 6 * 30, 16, '#6b6f8a', 'left', false);
  }
  const bucket = state.log.reduce((s, c) => s + c.price, 0);
  const lineY = y + 322;
  ctx.strokeStyle = '#d8cdb4'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x + 40, lineY); ctx.lineTo(x + w - 40, lineY); ctx.stroke();
  text(ctx, `Ember hari ini (${catchCount(state)} tangkapan):`, x + 56, lineY + 34, 20, '#26304a');
  text(ctx, rupiah(bucket), x + w - 56, lineY + 34, 24, '#2e7d4f', 'right');
  text(ctx, `Sudah terjual: ${rupiah(state.soldValue)} · Dompet: ${rupiah(state.money)}`,
    x + 56, lineY + 66, 17, '#6b6f8a', 'left', false);
  // target progress
  const value = dayValue(state);
  text(ctx, `Target hari legendaris ${rupiah(DAY_TARGET)}`, x + 56, lineY + 98, 16, '#26304a');
  ctx.fillStyle = 'rgba(38,48,74,0.14)';
  ctx.beginPath(); ctx.roundRect(x + 56, lineY + 108, w - 112, 16, 8); ctx.fill();
  ctx.fillStyle = value >= DAY_TARGET ? '#2e8b57' : '#f4c542';
  ctx.beginPath(); ctx.roundRect(x + 56, lineY + 108, (w - 112) * Math.min(1, value / DAY_TARGET), 16, 8); ctx.fill();
  text(ctx, `Bang Mahkota hari ini: ${rupiah(state.rivalTotal)}`, x + 56, lineY + 138, 17, '#6c4ab0');
  // upgrade shelf
  UPGRADES.forEach((up, i) => {
    const ux = x + 56 + i * 300, uy = y + h - 66;
    const owned = state.upgrades[up.id];
    ctx.fillStyle = owned ? 'rgba(46,139,87,0.16)' : 'rgba(244,197,66,0.2)';
    ctx.beginPath(); ctx.roundRect(ux, uy - 26, 284, 52, 10); ctx.fill();
    text(ctx, `${i + 1}. ${up.name} — ${owned ? 'SUDAH PUNYA' : rupiah(up.cost)}`, ux + 14, uy - 2, 16.5, '#26304a');
    text(ctx, up.blurb, ux + 14, uy + 18, 13.5, '#6b6f8a', 'left', false);
  });
  text(ctx, 'J = jual semua · 1/2 = beli upgrade · SPASI = tutup hari', W / 2, y + h - 18, 17, '#7a2d1d', 'center');
}

export function drawTitle(ctx, state) {
  panel(ctx, 240, 120, 800, 300, 'rgba(27,35,64,0.82)');
  text(ctx, 'SEPATU BOT DULU', W / 2, 196, 58, '#ffd166', 'center');
  text(ctx, 'Mancing Es Demi Ikan Pohon Natal', W / 2, 240, 30, '#ffffff', 'center');
  text(ctx, 'Danau kopi Temanggung membeku. 10 lemparan sebelum warung tutup.', W / 2, 282, 19, '#cfd8f3', 'center', false);
  text(ctx, 'Zonk dulu, jackpot kemudian — kalau senarmu kuat.', W / 2, 310, 19, '#cfd8f3', 'center', false);
  text(ctx, `Target: ${rupiah(DAY_TARGET)} · Kalahkan Bang Mahkota`, W / 2, 348, 20, '#8be0a4', 'center');
  text(ctx, 'SPASI / klik buat mulai mancing', W / 2, 394, 22, '#ffd166', 'center');
}

export function drawDayEnd(ctx, state) {
  const verdict = dayVerdict(state);
  panel(ctx, 290, 140, 700, 400, 'rgba(255,251,240,0.97)');
  text(ctx, verdict.title, W / 2, 222, 44, verdict.win ? '#2e8b57' : '#c0392b', 'center');
  text(ctx, `Nilai harimu: ${rupiah(dayValue(state))}`, W / 2, 282, 28, '#26304a', 'center');
  text(ctx, `Bang Mahkota: ${rupiah(state.rivalTotal)}`, W / 2, 322, 22, '#6c4ab0', 'center');
  text(ctx, verdict.beatRival
    ? 'Mahkotanya miring. Dia pura-pura tidak lihat.'
    : 'Bang Mahkota pulang sambil bersiul. Besok balas!',
    W / 2, 364, 18, '#6b6f8a', 'center', false);
  text(ctx, dayValue(state) >= DAY_TARGET
    ? 'Ikan pohon Natal memang nyata. Tinggal colok lampu.'
    : 'Sepatu botnya bisa buat pot tanaman kopi.',
    W / 2, 396, 18, '#6b6f8a', 'center', false);
  text(ctx, 'SPASI / klik: mancing lagi besok', W / 2, 472, 20, '#7a2d1d', 'center');
}

export function drawHud(ctx, state) {
  drawTopBar(ctx, state);
  if (state.phase !== 'shop') drawLogbook(ctx, state);
  if (state.phase === 'reel') drawTensionMeter(ctx, state);
  if (state.phase === 'aim') drawPowerMeter(ctx, state);
  if (['aim', 'wait', 'bite'].includes(state.phase)) drawSpotBar(ctx, state);
  if (state.phase === 'card') drawCatchCard(ctx, state);
  if (state.phase === 'shop') drawShop(ctx, state);
  if (state.phase === 'title') drawTitle(ctx, state);
  if (state.phase === 'dayEnd') drawDayEnd(ctx, state);
  if (state.phase === 'wait') {
    text(ctx, 'Menunggu gigitan... jangan tekan dulu!', W / 2, 676, 20, '#ffffff', 'center');
  }
}
