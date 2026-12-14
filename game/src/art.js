// art.js — the frozen Temanggung coffee-lake at dusk, drawn with plain canvas
// shapes: gradient sky, volcano silhouettes, cracked ice, the warung stall with
// string lights, two fishers, and every catch as its own little drawing.

import { SPOTS } from './catalog.js';

export const W = 1280;
export const H = 720;
export const ICE_Y = 438;      // where sky ends and ice begins
export const HOLE_Y = 612;     // the fishing holes sit on this line
export const RIVAL_X = 1135;

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function poly(ctx, points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fill();
}

export function drawSky(ctx, clock) {
  const g = ctx.createLinearGradient(0, 0, 0, ICE_Y);
  g.addColorStop(0, clock > 0.6 ? '#232c52' : '#33406e');
  g.addColorStop(0.55, '#8a5a7d');
  g.addColorStop(0.85, '#e8836b');
  g.addColorStop(1, '#f7c873');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, ICE_Y);
  // low sun, sinking as the day clock runs
  const sunY = 330 + clock * 70;
  ellipse(ctx, 905, sunY, 74, 74, 'rgba(255,214,140,0.35)');
  ellipse(ctx, 905, sunY, 46, 46, '#ffd98c');
  // early stars up top
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  const stars = [[90, 60], [240, 38], [420, 74], [610, 44], [760, 88], [1080, 52], [1200, 96], [520, 120]];
  for (const [x, y] of stars) ctx.fillRect(x, y, 3, 3);
}

export function drawMountains(ctx) {
  poly(ctx, [[0, ICE_Y], [0, 330], [170, 238], [330, 330], [470, ICE_Y]], '#4a4470');
  poly(ctx, [[380, ICE_Y], [560, 262], [700, 348], [850, ICE_Y]], '#3d3863');
  poly(ctx, [[760, ICE_Y], [980, 286], [1130, 360], [1280, 318], [1280, ICE_Y]], '#463f6b');
  // snow caps
  poly(ctx, [[140, 262], [170, 238], [202, 264], [186, 258], [170, 270], [154, 258]], '#e8ecf7');
  poly(ctx, [[534, 284], [560, 262], [588, 286], [572, 280], [558, 292], [546, 280]], '#dfe6f5');
  // pine + coffee-tree silhouettes along the shore
  for (let i = 0; i < 26; i++) {
    const x = 18 + i * 50 + ((i * 37) % 23);
    const h = 34 + ((i * 53) % 30);
    poly(ctx, [[x, ICE_Y], [x + 11, ICE_Y - h], [x + 22, ICE_Y]], '#2c3358');
  }
}

export function drawIce(ctx, t) {
  const g = ctx.createLinearGradient(0, ICE_Y, 0, H);
  g.addColorStop(0, '#dceef8');
  g.addColorStop(0.5, '#b9dcee');
  g.addColorStop(1, '#93c4de');
  ctx.fillStyle = g;
  ctx.fillRect(0, ICE_Y, W, H - ICE_Y);
  // sunset sheen path
  ctx.fillStyle = 'rgba(247,200,115,0.28)';
  ctx.beginPath();
  ctx.moveTo(858, ICE_Y); ctx.lineTo(952, ICE_Y); ctx.lineTo(1030, H); ctx.lineTo(790, H);
  ctx.closePath(); ctx.fill();
  // cracks
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 2;
  const cracks = [
    [[120, 520], [210, 545], [300, 538]], [[480, 560], [560, 585], [660, 578]],
    [[820, 520], [900, 548], [990, 540]], [[240, 660], [350, 682], [470, 674]],
    [[700, 668], [800, 690], [920, 682]],
  ];
  for (const line of cracks) {
    ctx.beginPath();
    ctx.moveTo(line[0][0], line[0][1]);
    for (const [x, y] of line.slice(1)) ctx.lineTo(x, y);
    ctx.stroke();
  }
  // drifting snow sparkles
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  for (let i = 0; i < 40; i++) {
    const x = (i * 173 + Math.floor(t * 22)) % W;
    const y = 60 + ((i * 97 + Math.floor(t * 34)) % 600);
    ctx.fillRect(x, y, 3, 3);
  }
}

export function drawWarung(ctx, t) {
  const x = 34, y = 452;
  // stall body + counter
  ctx.fillStyle = '#7a4a2b'; ctx.fillRect(x, y + 58, 196, 108);
  ctx.fillStyle = '#96603a'; ctx.fillRect(x - 6, y + 96, 208, 16);
  ctx.fillStyle = '#5d3820'; ctx.fillRect(x + 14, y + 122, 168, 44);
  // striped awning
  for (let i = 0; i < 7; i++) {
    ctx.fillStyle = i % 2 ? '#f2e3c9' : '#c0392b';
    poly(ctx, [[x - 14 + i * 32, y + 58], [x + 2 + i * 32, y + 14], [x + 34 + i * 32, y + 14], [x + 18 + i * 32, y + 58]], ctx.fillStyle);
  }
  // sign
  ctx.fillStyle = '#fff7e0';
  ctx.beginPath(); ctx.roundRect(x + 20, y + 120, 156, 28, 6); ctx.fill();
  ctx.fillStyle = '#7a2d1d';
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('WARUNG KOPI', x + 98, y + 140);
  // Bu Warung behind the counter
  ellipse(ctx, x + 150, y + 78, 17, 19, '#f0c297');
  poly(ctx, [[x + 130, y + 70], [x + 150, y + 44], [x + 170, y + 70]], '#2e7d6b');
  ctx.fillStyle = '#333'; ctx.fillRect(x + 141, y + 76, 4, 4); ctx.fillRect(x + 154, y + 76, 4, 4);
  // coffee sacks + kettle on the counter
  ellipse(ctx, x + 40, y + 96, 22, 12, '#a9764f');
  ellipse(ctx, x + 82, y + 97, 18, 11, '#96603a');
  ellipse(ctx, x + 118, y + 88, 11, 10, '#9aa3ad');
  // string lights, twinkling
  const bulbs = ['#ffd166', '#ef476f', '#06d6a0', '#4cc9f0'];
  for (let i = 0; i < 8; i++) {
    const bx = x - 6 + i * 29;
    const by = y + 62 + Math.sin(i * 1.4) * 5;
    const on = Math.sin(t * 3 + i * 1.7) > -0.4;
    ellipse(ctx, bx, by, on ? 6 : 4, on ? 6 : 4, on ? bulbs[i % 4] : '#8a8f9e');
  }
}

export function drawHole(ctx, x, active, t) {
  ellipse(ctx, x, HOLE_Y, 74, 20, '#eaf6fd');
  ellipse(ctx, x, HOLE_Y, 62, 16, '#14424f');
  ellipse(ctx, x - 14, HOLE_Y - 3, 26, 6, 'rgba(140,220,240,0.5)');
  if (active) {
    ctx.strokeStyle = 'rgba(255,209,102,0.9)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(x, HOLE_Y, 80 + Math.sin(t * 4) * 3, 23, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // drilled ice chunks beside the hole
  poly(ctx, [[x - 92, HOLE_Y + 8], [x - 76, HOLE_Y - 8], [x - 62, HOLE_Y + 8]], '#eaf6fd');
  poly(ctx, [[x + 66, HOLE_Y + 10], [x + 80, HOLE_Y - 4], [x + 94, HOLE_Y + 10]], '#dceef8');
}

// One seated fisher. opts: jacket, hat ('beanie'|'crown'), lean (rod bend 0..1), smug.
export function drawFisher(ctx, x, opts) {
  const seatY = HOLE_Y - 6;
  // crate seat
  ctx.fillStyle = '#8a5a33'; ctx.fillRect(x - 30, seatY - 26, 58, 28);
  ctx.fillStyle = '#75502e'; ctx.fillRect(x - 30, seatY - 16, 58, 4);
  // legs stretched toward the hole
  ctx.strokeStyle = '#33415e'; ctx.lineWidth = 15; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 4, seatY - 22); ctx.lineTo(x + 52, seatY - 8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 10, seatY - 16); ctx.lineTo(x + 40, seatY + 2); ctx.stroke();
  // boots
  ctx.fillStyle = '#26304a';
  ctx.fillRect(x + 46, seatY - 16, 22, 11);
  ctx.fillRect(x + 34, seatY - 4, 22, 11);
  // torso, leaning back against the fish
  const lean = (opts.lean || 0) * 12;
  ctx.fillStyle = opts.jacket;
  ctx.beginPath();
  ctx.roundRect(x - 34 - lean, seatY - 104, 56, 84, 18);
  ctx.fill();
  // scarf
  ctx.fillStyle = opts.scarf;
  ctx.beginPath(); ctx.roundRect(x - 30 - lean, seatY - 108, 50, 15, 7); ctx.fill();
  ctx.fillRect(x + 6 - lean, seatY - 96, 13, 34);
  // head
  ellipse(ctx, x - 6 - lean, seatY - 128, 24, 26, '#f0c297');
  ctx.fillStyle = '#333';
  ctx.fillRect(x + 4 - lean, seatY - 132, 5, 5);
  if (opts.smug) { // raised brow + grin
    ctx.strokeStyle = '#333'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x - 2 - lean, seatY - 142); ctx.lineTo(x + 12 - lean, seatY - 146); ctx.stroke();
    ctx.beginPath(); ctx.arc(x + 6 - lean, seatY - 116, 8, 0.15 * Math.PI, 0.75 * Math.PI); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.arc(x + 4 - lean, seatY - 114, 6, 0.1 * Math.PI, 0.8 * Math.PI);
    ctx.strokeStyle = '#333'; ctx.lineWidth = 3; ctx.stroke();
  }
  if (opts.hat === 'crown') {
    poly(ctx, [
      [x - 30 - lean, seatY - 146], [x - 28 - lean, seatY - 172], [x - 14 - lean, seatY - 154],
      [x - 4 - lean, seatY - 178], [x + 6 - lean, seatY - 154], [x + 18 - lean, seatY - 170],
      [x + 18 - lean, seatY - 146],
    ], '#f4c542');
    ellipse(ctx, x - 6 - lean, seatY - 156, 5, 5, '#ef476f');
  } else {
    ctx.fillStyle = '#c0392b';
    ctx.beginPath(); ctx.arc(x - 6 - lean, seatY - 140, 25, Math.PI, 0); ctx.fill();
    ctx.fillRect(x - 31 - lean, seatY - 144, 50, 9);
    ellipse(ctx, x - 6 - lean, seatY - 166, 8, 8, '#fff7e0');
  }
  // arms to the rod handle
  ctx.strokeStyle = opts.jacket; ctx.lineWidth = 14;
  ctx.beginPath(); ctx.moveTo(x + 12 - lean, seatY - 84); ctx.lineTo(x + 58, seatY - 64); ctx.stroke();
  return { handX: x + 58, handY: seatY - 64 };
}

// The rod bends with tension; the line runs from its tip to the water or the catch.
export function drawRodAndLine(ctx, hand, holeX, catchPos, tension, t) {
  const bend = Math.min(1, tension / 110);
  const tipX = hand.x + 118 - bend * 34;
  const tipY = hand.y - 118 + bend * 46;
  ctx.strokeStyle = '#5d4037'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(hand.x - 26, hand.y + 16);
  ctx.quadraticCurveTo(hand.x + 66, hand.y - 88, tipX, tipY);
  ctx.stroke();
  // reel
  ellipse(ctx, hand.x + 16, hand.y - 26, 11, 11, '#9aa3ad');
  ellipse(ctx, hand.x + 16, hand.y - 26, 5, 5, '#5d6b7a');
  // line: taut straight when fighting, gentle sag when waiting
  const end = catchPos || { x: holeX, y: HOLE_Y - 2 };
  ctx.strokeStyle = tension > 78 ? '#ff5d5d' : 'rgba(255,255,255,0.92)';
  ctx.lineWidth = tension > 78 ? 3 : 2;
  ctx.beginPath();
  ctx.moveTo(tipX, tipY);
  if (tension > 4) ctx.lineTo(end.x, end.y);
  else ctx.quadraticCurveTo((tipX + end.x) / 2, (tipY + end.y) / 2 + 26, end.x, end.y);
  ctx.stroke();
  return { tipX, tipY };
}

export function drawBobber(ctx, x, y, bite, t) {
  const bob = bite ? Math.sin(t * 26) * 5 : Math.sin(t * 2.4) * 2.5;
  ellipse(ctx, x, y + bob, 10, 10, '#e63946');
  ctx.fillStyle = '#fff7e0'; ctx.fillRect(x - 10, y + bob - 3, 20, 6);
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(x, y + 6, 22 + Math.sin(t * 3) * 4, 6, 0, 0, Math.PI * 2); ctx.stroke();
}

export function drawSplash(ctx, x, y, t, big) {
  ctx.fillStyle = 'rgba(220,245,255,0.95)';
  const n = big ? 16 : 9;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI - Math.PI;
    const r = (big ? 46 : 28) + Math.sin(t * 9 + i * 2.1) * 8;
    ellipse(ctx, x + Math.cos(a) * r, y + Math.sin(a) * r * 0.55 - 8, 4.5, 6, 'rgba(220,245,255,0.95)');
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(x, y + 8, big ? 62 : 40, 13, 0, 0, Math.PI * 2); ctx.stroke();
}

// Every catch drawn as itself. s = overall size in px (width-ish).
export function drawCatchShape(ctx, def, x, y, s, t, flip = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip, 1);
  if (def.id === 'sepatuBot') {
    poly(ctx, [[-0.16 * s, -0.5 * s], [0.14 * s, -0.5 * s], [0.14 * s, 0.18 * s],
      [0.52 * s, 0.34 * s], [0.52 * s, 0.5 * s], [-0.16 * s, 0.5 * s]], def.color);
    ctx.fillStyle = '#2e5c3a'; ctx.fillRect(-0.16 * s, 0.38 * s, 0.68 * s, 0.12 * s);
    // the sock, flopping out of the boot
    poly(ctx, [[-0.1 * s, -0.5 * s], [0.08 * s, -0.5 * s], [0.2 * s, -0.86 * s],
      [0.34 * s, -0.78 * s], [0.14 * s, -0.44 * s]], '#e8e3d8');
    ctx.fillStyle = '#c0392b'; ctx.fillRect(0.1 * s, -0.72 * s, 0.16 * s, 0.07 * s);
    ellipse(ctx, 0.3 * s, 0.05 * s, 0.07 * s, 0.07 * s, '#fff');
    ellipse(ctx, 0.31 * s, 0.05 * s, 0.035 * s, 0.035 * s, '#222');
  } else if (def.id === 'kantongKopi') {
    ctx.fillStyle = def.color;
    ctx.beginPath(); ctx.roundRect(-0.34 * s, -0.42 * s, 0.68 * s, 0.86 * s, 0.16 * s); ctx.fill();
    ctx.fillStyle = '#6e4525'; ctx.fillRect(-0.34 * s, -0.42 * s, 0.68 * s, 0.16 * s);
    ellipse(ctx, 0, 0.08 * s, 0.17 * s, 0.22 * s, '#5d3820');
    ctx.strokeStyle = '#3d2413'; ctx.lineWidth = Math.max(2, s * 0.03);
    ctx.beginPath(); ctx.moveTo(0, -0.12 * s); ctx.quadraticCurveTo(0.08 * s, 0.08 * s, 0, 0.28 * s); ctx.stroke();
    ctx.fillStyle = '#f2e3c9'; ctx.font = `bold ${Math.round(s * 0.17)}px system-ui, sans-serif`;
    ctx.textAlign = 'center'; ctx.fillText('KOPI', 0, -0.08 * s);
  } else if (def.id === 'ketel') {
    ellipse(ctx, 0, 0.08 * s, 0.4 * s, 0.34 * s, def.color);
    poly(ctx, [[0.3 * s, -0.05 * s], [0.62 * s, -0.34 * s], [0.66 * s, -0.22 * s], [0.38 * s, 0.12 * s]], '#7d8791');
    ctx.strokeStyle = '#5d6b7a'; ctx.lineWidth = Math.max(3, s * 0.05);
    ctx.beginPath(); ctx.arc(-0.05 * s, -0.18 * s, 0.3 * s, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
    ellipse(ctx, 0, -0.26 * s, 0.09 * s, 0.07 * s, '#5d6b7a');
    ellipse(ctx, -0.12 * s, 0.02 * s, 0.06 * s, 0.06 * s, '#fff');
    ellipse(ctx, -0.11 * s, 0.02 * s, 0.03 * s, 0.03 * s, '#222');
  } else if (def.id === 'pohonNatal') {
    // a fish that is also a decorated Christmas tree: layered green tiers,
    // ornaments, a star, and a tail fin doing its best.
    poly(ctx, [[-0.52 * s, 0.3 * s], [-0.78 * s, 0.02 * s], [-0.78 * s, 0.52 * s]], '#1f6b45');
    const tiers = [[0.62, 0.42], [0.48, 0.12], [0.34, -0.18], [0.2, -0.46]];
    for (const [half, ty] of tiers) {
      poly(ctx, [[-half * s, ty * s + 0.22 * s], [0.08 * s, ty * s - 0.3 * s], [half * s + 0.14 * s, ty * s + 0.22 * s]], def.color);
    }
    const orn = ['#ef476f', '#ffd166', '#4cc9f0', '#f78c6b', '#e8ecf7'];
    const spots = [[-0.3, 0.42], [0.05, 0.5], [0.36, 0.4], [-0.16, 0.16], [0.2, 0.2], [0.02, -0.1], [0.14, -0.34]];
    spots.forEach(([ox, oy], i) => {
      const tw = 0.045 + 0.016 * Math.sin(t * 5 + i * 1.9);
      ellipse(ctx, ox * s, oy * s, tw * s, tw * s, orn[i % orn.length]);
    });
    // star on top
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const r = (i % 2 ? 0.07 : 0.16) * s;
      const px = 0.08 * s + Math.cos(a) * r, py = -0.78 * s + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
    ellipse(ctx, 0.34 * s, 0.3 * s, 0.075 * s, 0.075 * s, '#fff');
    ellipse(ctx, 0.36 * s, 0.3 * s, 0.038 * s, 0.038 * s, '#222');
    ellipse(ctx, 0.46 * s, 0.42 * s, 0.07 * s, 0.045 * s, 'rgba(239,71,111,0.65)');
  } else {
    // ordinary fish: body, tail, fin, gill, eye — colored like its species
    const wig = Math.sin(t * 10) * 0.05 * s;
    poly(ctx, [[-0.34 * s, 0], [-0.66 * s, -0.3 * s + wig], [-0.6 * s, 0], [-0.66 * s, 0.3 * s + wig]], def.color);
    ellipse(ctx, 0, 0, 0.48 * s, 0.3 * s, def.color);
    ellipse(ctx, 0.08 * s, 0.1 * s, 0.36 * s, 0.18 * s, 'rgba(255,255,255,0.35)');
    poly(ctx, [[-0.05 * s, -0.26 * s], [0.14 * s, -0.46 * s], [0.24 * s, -0.24 * s]], def.color);
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = Math.max(2, s * 0.03);
    ctx.beginPath(); ctx.arc(0.18 * s, 0, 0.2 * s, -1.1, 1.1); ctx.stroke();
    if (def.id === 'lele') { // the famous moustache
      ctx.strokeStyle = '#2c2f45'; ctx.lineWidth = Math.max(2, s * 0.035);
      ctx.beginPath(); ctx.moveTo(0.44 * s, 0.08 * s); ctx.quadraticCurveTo(0.66 * s, 0.2 * s, 0.6 * s, 0.36 * s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0.44 * s, 0.02 * s); ctx.quadraticCurveTo(0.68 * s, 0.02 * s, 0.66 * s, 0.18 * s); ctx.stroke();
    }
    if (def.id === 'mas') { // golden scales
      ctx.fillStyle = 'rgba(255,240,200,0.8)';
      for (const [sx, sy] of [[-0.2, -0.08], [0, 0.04], [-0.08, 0.14], [0.12, -0.12]]) {
        ellipse(ctx, sx * s, sy * s, 0.05 * s, 0.05 * s, 'rgba(255,240,200,0.8)');
      }
    }
    ellipse(ctx, 0.3 * s, -0.08 * s, 0.07 * s, 0.07 * s, '#fff');
    ellipse(ctx, 0.32 * s, -0.08 * s, 0.036 * s, 0.036 * s, '#222');
  }
  ctx.restore();
}

export function drawBubble(ctx, x, y, text, tailDown = true) {
  if (!text) return;
  ctx.font = 'bold 19px system-ui, sans-serif';
  const w = Math.min(340, ctx.measureText(text).width + 30);
  const h = text.length > 34 ? 58 : 40;
  ctx.fillStyle = 'rgba(255,251,240,0.96)';
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - h, w, h, 12); ctx.fill();
  poly(ctx, [[x - 9, y - 2], [x + 9, y - 2], [x, y + (tailDown ? 14 : -14)]], 'rgba(255,251,240,0.96)');
  ctx.fillStyle = '#33304a';
  ctx.textAlign = 'center';
  if (h > 40) {
    const mid = text.lastIndexOf(' ', Math.floor(text.length / 2) + 6);
    ctx.fillText(text.slice(0, mid), x, y - h + 24);
    ctx.fillText(text.slice(mid + 1), x, y - h + 47);
  } else {
    ctx.fillText(text, x, y - 14);
  }
}

// The full lake scene for the current state. HUD overlays live in hud.js.
export function drawScene(ctx, state) {
  const t = state.t;
  drawSky(ctx, state.clock);
  drawMountains(ctx);
  drawIce(ctx, t);
  drawWarung(ctx, t);

  const spot = SPOTS[state.spotIndex];
  for (let i = 0; i < SPOTS.length; i++) {
    drawHole(ctx, SPOTS[i].x, i === state.spotIndex, t);
    ctx.fillStyle = 'rgba(38,52,84,0.85)';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(SPOTS[i].name, SPOTS[i].x, HOLE_Y + 48);
  }
  drawHole(ctx, RIVAL_X, false, t);

  // rival first (behind), smug under his crown
  const rivalHand = drawFisher(ctx, RIVAL_X - 58, {
    jacket: '#6c4ab0', scarf: '#ffd166', hat: 'crown', smug: true, lean: 0.15,
  });
  drawRodAndLine(ctx, rivalHand, RIVAL_X, null, 0, t);
  drawBobber(ctx, RIVAL_X, HOLE_Y - 2, false, t + 2);
  ctx.fillStyle = 'rgba(38,52,84,0.9)';
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Bang Mahkota', RIVAL_X - 24, HOLE_Y + 48);
  if (state.rivalBubble) drawBubble(ctx, RIVAL_X - 90, HOLE_Y - 215, state.rivalBubble);

  // hero at the chosen hole
  const heroX = spot.x - 96;
  const fighting = state.phase === 'reel';
  const hand = drawFisher(ctx, heroX, {
    jacket: '#d64541', scarf: '#f2e3c9', hat: 'beanie',
    lean: fighting ? Math.min(1, state.tension / 100) : 0.1, smug: false,
  });

  let catchPos = null;
  if (fighting && state.hooked) {
    // the catch rides the line: deep = shadow under ice, shallow = breaking surface
    const rise = 1 - state.depth;
    const cy = HOLE_Y + 6 - rise * 118 + Math.sin(t * (state.thrash > 0 ? 16 : 6)) * (state.thrash > 0 ? 9 : 4);
    const cx = spot.x + Math.sin(t * 3.1) * (state.thrash > 0 ? 22 : 7);
    catchPos = { x: cx, y: cy - 26 };
    drawRodAndLine(ctx, hand, spot.x, catchPos, state.tension, t);
    if (state.depth < 0.72) {
      drawSplash(ctx, spot.x, HOLE_Y - 4, t, state.hooked.kind === 'jackpot');
      drawCatchShape(ctx, state.hooked, cx, cy, state.hooked.kind === 'jackpot' ? 136 : 124, t);
    } else {
      ellipse(ctx, spot.x, HOLE_Y - 2, 44, 11, 'rgba(20,66,79,0.55)');
    }
  } else if (state.phase === 'wait' || state.phase === 'bite') {
    drawRodAndLine(ctx, hand, spot.x, null, 0, t);
    drawBobber(ctx, spot.x, HOLE_Y - 2, state.phase === 'bite' || state.nibbles > 0, t);
    if (state.phase === 'bite') {
      ctx.fillStyle = '#ffd166';
      ctx.font = 'bold 64px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeStyle = '#7a2d1d'; ctx.lineWidth = 8;
      ctx.strokeText('!', spot.x + 44, HOLE_Y - 96);
      ctx.fillText('!', spot.x + 44, HOLE_Y - 96);
    }
  } else if (state.phase === 'aim') {
    drawRodAndLine(ctx, hand, spot.x, { x: hand.x + 96, y: hand.y - 66 }, 0, t);
  } else {
    drawRodAndLine(ctx, hand, spot.x, null, 0, t);
    drawBobber(ctx, spot.x, HOLE_Y - 2, false, t);
  }

  if (state.bubble && state.phase !== 'card') {
    drawBubble(ctx, heroX + 30, HOLE_Y - 225, state.bubble);
  }
}
