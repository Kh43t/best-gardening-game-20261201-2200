// Kebun Senja — garden scene rendering.
// One job: draw the world on the canvas — sky, fence, soil beds, crops at
// every growth stage, the watering can in the player's hand, and the
// title / game-over overlays. All art is procedural; there are no images.

import { CROPS, GARDEN, GRID_COLS, GRID_ROWS, plotRect, VIEW_H, VIEW_W } from './config.js';
import { cropById, isMature, MATURE_STAGE, stageName } from './crops.js';
import { dayInSeason, seasonOf } from './state.js';

export const CAN_SPOUT = { dx: -54, dy: -6 };

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry, rot) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2);
  ctx.fill();
}

function leaf(ctx, x, y, len, ang, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(len / 2, 0, len / 2, len / 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function stem(ctx, x, y0, y1, color, w) {
  ctx.strokeStyle = color;
  ctx.lineWidth = w || 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y0);
  ctx.lineTo(x, y1);
  ctx.stroke();
}

// One plant, drawn for its crop and stage. (cx, baseY) is the soil line;
// h is the plot height the plant may use.
export function drawCrop(ctx, crop, stage, cx, baseY, h) {
  const sway = Math.sin((cx * 0.37 + Date.now() / 900) * 0.6) * (stage >= 2 ? 1.6 : 0.6);
  if (stage === 0) {
    leaf(ctx, cx - 5, baseY - 10, 20, -0.5, crop.sprout);
    leaf(ctx, cx + 5, baseY - 10, 20, 0.5 + Math.PI, crop.sprout);
    stem(ctx, cx, baseY, baseY - 12, crop.leaf, 3);
    return;
  }
  if (crop.id === 'wortel') {
    // Carrot: leafy green tops above the soil, orange shoulders in it.
    const top = baseY - 26 - stage * 12;
    stem(ctx, cx, baseY, top + 8, crop.leaf, 3);
    leaf(ctx, cx, top + 14, 26, -0.9, crop.leaf);
    leaf(ctx, cx, top + 12, 26, -0.2, crop.sprout);
    leaf(ctx, cx, top + 14, 26, 0.7, crop.leaf);
    if (stage >= 2) {
      ctx.fillStyle = crop.fruit;
      ellipse(ctx, cx - 12, baseY - 4, 9, 7, 0.3);
      ellipse(ctx, cx + 11, baseY - 3, 8, 6, -0.3);
      ellipse(ctx, cx, baseY - 6, 9, 7, 0);
    }
    if (stage >= MATURE_STAGE) {
      ctx.fillStyle = '#f7a83c';
      ellipse(ctx, cx - 12, baseY - 8, 10, 6, 0.3);
      ellipse(ctx, cx + 11, baseY - 7, 9, 6, -0.3);
    }
    return;
  }
  if (crop.id === 'bunga') {
    const top = baseY - 34 - stage * 22;
    stem(ctx, cx + sway, baseY, top + 16, crop.leaf, 5);
    leaf(ctx, cx, baseY - 22, 24, -0.7, crop.leaf);
    leaf(ctx, cx, baseY - 34, 24, 0.6, crop.sprout);
    if (stage >= 2) {
      const hx = cx + sway;
      const hy = top;
      ctx.fillStyle = crop.fruit;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ellipse(ctx, hx + Math.cos(a) * 15, hy + Math.sin(a) * 15, 9, 5, a);
      }
      ctx.fillStyle = '#7a4a21';
      ellipse(ctx, hx, hy, 12, 12, 0);
    }
    return;
  }
  if (crop.id === 'labu') {
    const top = baseY - 20 - stage * 10;
    stem(ctx, cx, baseY, top + 10, crop.leaf, 4);
    leaf(ctx, cx - 12, baseY - 14, 26, -0.8, crop.leaf);
    leaf(ctx, cx + 12, baseY - 16, 26, 0.8, crop.sprout);
    leaf(ctx, cx, baseY - 26, 24, -0.2, crop.leaf);
    if (stage >= 2) {
      ctx.fillStyle = crop.fruit;
      ellipse(ctx, cx, baseY - 12, 20 + stage * 6, 15 + stage * 4, 0);
      ctx.strokeStyle = '#b45a12';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx - 6, baseY - 26);
      ctx.quadraticCurveTo(cx - 10, baseY - 12, cx - 6, baseY + 2);
      ctx.moveTo(cx + 6, baseY - 26);
      ctx.quadraticCurveTo(cx + 10, baseY - 12, cx + 6, baseY + 2);
      ctx.stroke();
    }
    if (stage >= MATURE_STAGE) {
      ctx.fillStyle = '#f7b733';
      ellipse(ctx, cx - 22, baseY - 6, 7, 5, 0.4);
      ellipse(ctx, cx + 22, baseY - 8, 7, 5, -0.4);
    }
    return;
  }
  // tomat: bushy plant with red fruit when mature.
  const top = baseY - 24 - stage * 14;
  stem(ctx, cx + sway * 0.5, baseY, top + 12, crop.leaf, 5);
  leaf(ctx, cx - 8, baseY - 16, 28, -0.9, crop.leaf);
  leaf(ctx, cx + 8, baseY - 18, 28, 0.9, crop.sprout);
  leaf(ctx, cx, baseY - 30, 26, -0.3, crop.leaf);
  leaf(ctx, cx, baseY - 36, 22, 0.5, crop.sprout);
  if (stage >= 2) {
    ctx.fillStyle = '#f2e6a2';
    ellipse(ctx, cx - 12, top + 8, 4, 4, 0);
    ellipse(ctx, cx + 12, top + 12, 4, 4, 0);
  }
  if (stage >= MATURE_STAGE) {
    ctx.fillStyle = crop.fruit;
    ellipse(ctx, cx - 14, baseY - 22, 9, 9, 0);
    ellipse(ctx, cx + 13, baseY - 26, 9, 9, 0);
    ellipse(ctx, cx, baseY - 34, 10, 10, 0);
    ctx.fillStyle = '#ff8a7a';
    ellipse(ctx, cx - 16, baseY - 25, 3, 3, 0);
    ellipse(ctx, cx - 2, baseY - 37, 3, 3, 0);
  }
}

function drawPlot(ctx, state, col, row) {
  const plot = state.plots[row * GRID_COLS + col];
  const r = plotRect(col, row);
  const season = seasonOf(state.day);
  ctx.fillStyle = plot.moisture >= 1 ? shade(season.soil, -28) : season.soil;
  roundRect(ctx, r.x, r.y, r.w, r.h, 12);
  ctx.fill();
  // furrows
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2;
  for (let i = 1; i <= 3; i++) {
    const y = r.y + (r.h / 4) * i;
    ctx.beginPath();
    ctx.moveTo(r.x + 10, y);
    ctx.lineTo(r.x + r.w - 10, y);
    ctx.stroke();
  }
  if (plot.moisture >= 1) {
    ctx.fillStyle = 'rgba(40,110,200,0.20)';
    roundRect(ctx, r.x, r.y, r.w, r.h, 12);
    ctx.fill();
  }
  if (plot.watered) {
    ctx.fillStyle = '#7cc4f7';
    ellipse(ctx, r.x + r.w - 16, r.y + 14, 4, 6, 0);
    ellipse(ctx, r.x + r.w - 28, r.y + 20, 3, 5, 0);
  }
  if (plot.crop) {
    const crop = cropById(plot.crop);
    drawCrop(ctx, crop, plot.stage, r.x + r.w / 2, r.y + r.h - 14, r.h);
    if (isMature(plot)) {
      const pulse = 0.45 + Math.sin(Date.now() / 350) * 0.15;
      ctx.strokeStyle = `rgba(255, 210, 63, ${pulse})`;
      ctx.lineWidth = 4;
      roundRect(ctx, r.x + 2, r.y + 2, r.w - 4, r.h - 4, 10);
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.font = '13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('petak kosong', r.x + r.w / 2, r.y + r.h / 2 + 4);
  }
}

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, (n >> 16) + amt));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 0xff) + amt));
  const b = Math.max(0, Math.min(255, (n & 0xff) + amt));
  return `rgb(${r},${g},${b})`;
}

function drawSky(ctx, state) {
  const season = seasonOf(state.day);
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  grad.addColorStop(0, season.skyTop);
  grad.addColorStop(0.55, season.skyBot);
  grad.addColorStop(0.56, season.grass);
  grad.addColorStop(1, shade(season.grass, -30));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // sun
  const sx = 1180;
  const sy = 52;
  ctx.fillStyle = '#fff3b0';
  ellipse(ctx, sx, sy, 34, 34, 0);
  ctx.strokeStyle = 'rgba(255, 220, 90, 0.8)';
  ctx.lineWidth = 4;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + state.time / 9000;
    ctx.beginPath();
    ctx.moveTo(sx + Math.cos(a) * 42, sy + Math.sin(a) * 42);
    ctx.lineTo(sx + Math.cos(a) * 54, sy + Math.sin(a) * 54);
    ctx.stroke();
  }
  // drifting clouds
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 3; i++) {
    const cx = ((i * 430 + state.time * 0.012) % 1400) - 60;
    const cy = 34 + i * 22;
    ellipse(ctx, cx, cy, 42, 16, 0);
    ellipse(ctx, cx + 30, cy + 4, 34, 13, 0);
    ellipse(ctx, cx - 32, cy + 5, 28, 11, 0);
  }
  // wooden fence behind the beds
  ctx.fillStyle = '#a9805a';
  ctx.fillRect(GARDEN.x - 14, GARDEN.y - 16, GARDEN.w + 28, 10);
  ctx.fillStyle = '#8a6a44';
  for (let i = 0; i <= 12; i++) {
    const x = GARDEN.x - 10 + i * 84;
    ctx.fillRect(x, GARDEN.y - 30, 12, 26);
  }
}

function drawWateringCan(ctx, state) {
  if (!state.mouse.inside || !state.started || state.over) return;
  const mx = state.mouse.x;
  const my = state.mouse.y;
  const tilt = state.watering > 0 ? -0.35 : -0.08;
  ctx.save();
  ctx.translate(mx, my - 26);
  ctx.rotate(tilt);
  // body
  ctx.fillStyle = '#4a90d9';
  roundRect(ctx, -34, -22, 62, 44, 10);
  ctx.fill();
  ctx.fillStyle = '#6db3f2';
  roundRect(ctx, -30, -18, 54, 14, 7);
  ctx.fill();
  // spout
  ctx.strokeStyle = '#4a90d9';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-32, -6);
  ctx.lineTo(-56, 2);
  ctx.stroke();
  ctx.fillStyle = '#2f6db0';
  ellipse(ctx, -58, 3, 7, 5, 0);
  // handle
  ctx.strokeStyle = '#2f6db0';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(30, 0, 16, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();
  ctx.restore();
  // falling droplets while watering
  ctx.fillStyle = '#7cc4f7';
  for (const d of state.droplets) {
    ellipse(ctx, d.x, d.y, 3.5, 5, 0);
  }
}

function drawTitle(ctx, state) {
  ctx.fillStyle = 'rgba(30, 20, 10, 0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#fff8e7';
  roundRect(ctx, 340, 130, 600, 430, 24);
  ctx.fill();
  ctx.strokeStyle = '#d97b29';
  ctx.lineWidth = 5;
  roundRect(ctx, 340, 130, 600, 430, 24);
  ctx.stroke();
  ctx.fillStyle = '#2f7d3a';
  ctx.font = 'bold 64px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('KEBUN SENJA', 640, 215);
  ctx.fillStyle = '#7a4a21';
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillText('Tanam, siram, dan panen di kebunmu sendiri', 640, 255);
  ctx.fillText('sepanjang empat musim.', 640, 282);
  ctx.fillStyle = '#333';
  ctx.font = '17px system-ui, sans-serif';
  ctx.fillText('1-4  pilih benih      Klik  tanam / siram / panen', 640, 340);
  ctx.fillText('5 / C  watering can      F  pupuk      N  hari berikutnya', 640, 372);
  ctx.fillText('Tanaman tumbuh semalam kalau tanahnya lembap.', 640, 404);
  ctx.fillText('Setiap tanaman punya musim favoritnya sendiri.', 640, 430);
  ctx.fillStyle = '#d97b29';
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillText('Klik di mana saja untuk mulai berkebun', 640, 500);
  ctx.fillStyle = '#888';
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillText('Skor = koin hasil panen + bonus panen. Satu tahun = 20 hari.', 640, 532);
}

function drawGameOver(ctx, state) {
  ctx.fillStyle = 'rgba(30, 20, 10, 0.6)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#fff8e7';
  roundRect(ctx, 380, 170, 520, 360, 24);
  ctx.fill();
  ctx.strokeStyle = '#d97b29';
  ctx.lineWidth = 5;
  roundRect(ctx, 380, 170, 520, 360, 24);
  ctx.stroke();
  ctx.fillStyle = '#2f7d3a';
  ctx.font = 'bold 40px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Panen Raya Selesai!', 640, 235);
  ctx.fillStyle = '#333';
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillText(`20 hari berlalu — ${state.totalHarvested} tanaman dipanen`, 640, 290);
  ctx.fillText(`Koin hasil panen: ${state.totalEarned}`, 640, 322);
  ctx.fillStyle = '#d97b29';
  ctx.font = 'bold 28px system-ui, sans-serif';
  ctx.fillText(`Skor akhir: ${scoreText(state)}`, 640, 372);
  ctx.fillStyle = '#333';
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillText('Tekan R untuk berkebun satu tahun lagi', 640, 440);
  ctx.fillText('atau klik tombol Hari Berikutnya untuk lanjut santai.', 640, 468);
}

function scoreText(state) {
  return String(state.totalEarned + state.totalHarvested * 2);
}

export function drawScene(ctx, state) {
  drawSky(ctx, state);
  // garden floor
  ctx.fillStyle = 'rgba(0,0,0,0.08)';
  roundRect(ctx, GARDEN.x - 14, GARDEN.y - 12, GARDEN.w + 28, GARDEN.h + 24, 18);
  ctx.fill();
  for (let row = 0; row < GRID_ROWS; row++) {
    for (let col = 0; col < GRID_COLS; col++) drawPlot(ctx, state, col, row);
  }
  // hover highlight
  if (state.hover && state.started && !state.over) {
    const r = plotRect(state.hover.col, state.hover.row);
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 3;
    roundRect(ctx, r.x - 2, r.y - 2, r.w + 4, r.h + 4, 12);
    ctx.stroke();
  }
  drawWateringCan(ctx, state);
  if (!state.started) drawTitle(ctx, state);
  if (state.over) drawGameOver(ctx, state);
}

// Hover tooltip: what is growing on this plot.
export function drawTooltip(ctx, state) {
  if (!state.hover || !state.started || state.over) return;
  const plot = state.plots[state.hover.row * GRID_COLS + state.hover.col];
  if (!plot.crop) return;
  const crop = cropById(plot.crop);
  const moist = plot.moisture >= 1 ? 'Lembap' : 'Kering';
  const label = `${crop.name} · ${stageName(plot)} · ${moist}`;
  ctx.font = '15px system-ui, sans-serif';
  const w = ctx.measureText(label).width + 20;
  let x = state.mouse.x + 18;
  let y = state.mouse.y - 34;
  if (x + w > VIEW_W - 8) x = state.mouse.x - w - 18;
  if (y < 8) y = state.mouse.y + 20;
  ctx.fillStyle = 'rgba(20,20,20,0.85)';
  roundRect(ctx, x, y, w, 26, 8);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'left';
  ctx.fillText(label, x + 10, y + 18);
}
