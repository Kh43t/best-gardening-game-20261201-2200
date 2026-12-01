// Kebun Senja — HUD.
// One job: draw every interface panel — the top bar with the season
// calendar, the seed and harvest inventory on the left, the tool bar at
// the bottom, and the message toast. It never changes game state.

import { CROPS, GARDEN, PANEL, SEASONS, SEASON_DAYS, TOOLBAR, TOOL_BUTTONS, harvestRowRect, inRect, seedRowRect, toolButtonRect } from './config.js';
import { seasonIndex, seasonOf, dayInSeason, cycleDayLabel, scoreOf } from './state.js';
import { roundRect } from './render.js';

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(255, 248, 231, 0.94)';
  roundRect(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(122, 74, 33, 0.45)';
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 14);
  ctx.stroke();
}

function coinIcon(ctx, x, y, r) {
  ctx.fillStyle = '#f7c948';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c9930a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#a87408';
  ctx.font = `bold ${Math.round(r)}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText('K', x, y + r / 2.5);
}

function drawCalendar(ctx, state) {
  const x0 = 390;
  const y0 = 14;
  const cw = 22;
  const ch = 22;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#5a3a1a';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText('KALENDER MUSIM', x0, y0 + 2);
  for (let d = 1; d <= 20; d++) {
    const s = seasonIndex(d);
    const x = x0 + (d - 1) * cw;
    const y = y0 + 8;
    ctx.fillStyle = d === state.day ? '#ffffff' : SEASONS[s].accent;
    roundRect(ctx, x, y, cw - 3, ch, 5);
    ctx.fill();
    if (d === state.day) {
      ctx.strokeStyle = '#d97b29';
      ctx.lineWidth = 3;
      roundRect(ctx, x, y, cw - 3, ch, 5);
      ctx.stroke();
    }
    ctx.fillStyle = d === state.day ? '#7a4a21' : 'rgba(255,255,255,0.92)';
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(d), x + (cw - 3) / 2, y + 15);
  }
  // season names under each group of five days
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillStyle = '#ffd9a0';
  ctx.textAlign = 'center';
  for (let s = 0; s < 4; s++) {
    const cx = x0 + s * 5 * cw + (5 * cw - 3) / 2;
    ctx.fillText(SEASONS[s].name, cx, y0 + 8 + ch + 15);
  }
}

function drawTopBar(ctx, state) {
  ctx.fillStyle = 'rgba(60, 35, 12, 0.82)';
  ctx.fillRect(0, 0, 1280, 88);
  // tiny sunflower logo
  const lx = 34;
  const ly = 44;
  ctx.fillStyle = '#f7c948';
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.ellipse(lx + Math.cos(a) * 13, ly + Math.sin(a) * 13, 8, 4.5, a, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#7a4a21';
  ctx.beginPath();
  ctx.arc(lx, ly, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff8e7';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Kebun Senja', 58, 42);
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillStyle = '#ffd9a0';
  ctx.fillText('Tanam · Siram · Panen', 58, 64);
  drawCalendar(ctx, state);
  // day + coins, right side
  const season = seasonOf(state.day);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#fff8e7';
  ctx.font = 'bold 19px system-ui, sans-serif';
  ctx.fillText(`${cycleDayLabel(state.day)} · ${season.name} (hari ke-${dayInSeason(state.day)})`, 1264, 34);
  const coinsText = `Koin: ${state.coins}`;
  const coinsW = ctx.measureText(coinsText).width;
  coinIcon(ctx, 1264 - coinsW - 28, 62, 12);
  ctx.textAlign = 'right';
  ctx.font = 'bold 19px system-ui, sans-serif';
  ctx.fillText(coinsText, 1264, 70);
}

function drawSeedPanel(ctx, state) {
  panel(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h);
  ctx.fillStyle = '#5a3a1a';
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Benih', PANEL.x + 14, PANEL.y + 26);
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillStyle = '#8a6a44';
  ctx.fillText('klik: pilih · kanan: beli', PANEL.x + 14, PANEL.y + 44);
  for (let i = 0; i < CROPS.length; i++) {
    const crop = CROPS[i];
    const r = seedRowRect(i);
    const selected = state.tool === 'seed' && state.selectedSeed === crop.id;
    ctx.fillStyle = selected ? '#ffe9b8' : '#ffffff';
    roundRect(ctx, r.x, r.y, r.w, r.h, 9);
    ctx.fill();
    ctx.strokeStyle = selected ? '#d97b29' : 'rgba(122,74,33,0.3)';
    ctx.lineWidth = selected ? 3 : 1.5;
    roundRect(ctx, r.x, r.y, r.w, r.h, 9);
    ctx.stroke();
    // key badge + color dot
    ctx.fillStyle = '#7a4a21';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(crop.key, r.x + 14, r.y + 22);
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(r.x + 34, r.y + 17, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#333';
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(crop.name, r.x + 48, r.y + 21);
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillStyle = '#666';
    ctx.fillText(`${SEASONS[crop.season].name} · ${crop.days} hari`, r.x + 48, r.y + 40);
    // owned count + buy button
    ctx.textAlign = 'right';
    ctx.fillStyle = '#2f7d3a';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillText(`x${state.seeds[crop.id] || 0}`, r.x + r.w - 8, r.y + 21);
    ctx.fillStyle = '#d97b29';
    roundRect(ctx, r.x + r.w - 52, r.y + 28, 46, 22, 6);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`Beli ${crop.price}`, r.x + r.w - 29, r.y + 43);
  }
  // harvest inventory
  ctx.fillStyle = '#5a3a1a';
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Panen', PANEL.x + 14, PANEL.y + 356);
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillStyle = '#8a6a44';
  ctx.fillText('dijual otomatis jadi koin', PANEL.x + 14, PANEL.y + 374);
  for (let i = 0; i < CROPS.length; i++) {
    const crop = CROPS[i];
    const r = harvestRowRect(i);
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(r.x + 8, r.y + 11, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#333';
    ctx.font = '14px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(crop.name, r.x + 22, r.y + 16);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#2f7d3a';
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.fillText(`x${state.harvest[crop.id] || 0}`, r.x + r.w, r.y + 16);
  }
  ctx.fillStyle = '#5a3a1a';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`Total panen: ${state.totalHarvested}  ·  Skor: ${scoreOf(state)}`, PANEL.x + 14, PANEL.y + 478);
}

function drawToolbar(ctx, state) {
  panel(ctx, TOOLBAR.x, TOOLBAR.y, TOOLBAR.w, TOOLBAR.h);
  for (let i = 0; i < TOOL_BUTTONS.length; i++) {
    const btn = TOOL_BUTTONS[i];
    const r = toolButtonRect(i);
    const active =
      (btn.id === 'can' && state.tool === 'can') ||
      (btn.id === 'fert' && state.tool === 'fert') ||
      (btn.id === 'mute' && state.muted);
    ctx.fillStyle = active ? '#ffe9b8' : '#ffffff';
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    ctx.strokeStyle = active ? '#d97b29' : 'rgba(122,74,33,0.35)';
    ctx.lineWidth = active ? 3 : 1.5;
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.stroke();
    ctx.fillStyle = '#333';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(btn.label, r.x + r.w / 2, r.y + 25);
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillStyle = '#888';
    ctx.fillText(btn.hint, r.x + r.w / 2, r.y + 44);
  }
}

function drawToast(ctx, state) {
  if (!state.message || state.messageT <= 0) return;
  ctx.font = '15px system-ui, sans-serif';
  const w = Math.min(720, ctx.measureText(state.message).width + 28);
  const x = GARDEN.x + (GARDEN.w - w) / 2;
  const y = 692;
  const alpha = Math.min(1, state.messageT / 500);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = 'rgba(30, 30, 30, 0.88)';
  roundRect(ctx, x, y, w, 26, 13);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.fillText(state.message, x + w / 2, y + 18);
  ctx.restore();
}

export function drawHud(ctx, state) {
  drawTopBar(ctx, state);
  drawSeedPanel(ctx, state);
  drawToolbar(ctx, state);
  drawToast(ctx, state);
}

export function hoverSeedRow(mx, my) {
  for (let i = 0; i < CROPS.length; i++) {
    if (inRect(mx, my, seedRowRect(i))) return i;
  }
  return -1;
}
