// Kebun Senja — entry point.
// One job: wire input, state, rules, sound and drawing together and run
// the frame loop. All game rules live in the modules this file imports.

import { CROPS, CYCLE_DAYS, TOOL_BUTTONS, plotRect, seedRowRect } from './config.js';
import { createGame, seasonOf, setMessage } from './state.js';
import { growOvernight } from './crops.js';
import { buySeed, clickPlot, harvestPlot, plotAt } from './soil.js';
import { attachInput, hitTest } from './input.js';
import { drawScene, drawTooltip, CAN_SPOUT } from './render.js';
import { drawHud } from './hud.js';
import { ensureAudio, setMuted, sfx } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || '1') || 1;
const shot = params.get('shot') || '';
const state = createGame(seed);
if (shot) applyShot(state, shot);

// Exposed for headless smoke tests (window.__kebun.state).
window.__kebun = { state };

function play(name) {
  if (name) sfx(name);
}

function nextDay() {
  if (!state.started) return;
  const report = growOvernight(state);
  state.day += 1;
  if (state.day > CYCLE_DAYS && !state.over) {
    state.over = true;
    setMessage(state, 'Satu tahun berlalu — Panen Raya selesai!');
    play('day');
    return;
  }
  const season = seasonOf(state.day);
  let msg = `Hari ${state.day} — musim ${season.name}.`;
  if (report.matured > 0) msg += ` ${report.matured} tanaman matang!`;
  else if (report.grew > 0) msg += ` ${report.grew} tanaman tumbuh.`;
  else msg += ' Tanaman butuh disiram supaya tumbuh.';
  setMessage(state, msg);
  play('day');
}

function restart() {
  const fresh = createGame(state.seed);
  Object.keys(fresh).forEach((k) => {
    state[k] = fresh[k];
  });
  state.started = true;
  setMessage(state, 'Tahun baru, kebun baru. Selamat berkebun!');
}

function onPlotClick(col, row) {
  if (!state.started) {
    state.started = true;
    ensureAudio();
    setMessage(state, 'Pilih benih (1-4), tanam, lalu siram tiap hari!');
    return;
  }
  if (state.over) return;
  const res = clickPlot(state, col, row);
  if (res.ok && state.tool === 'can') spawnDroplets(col, row);
  play(res.sfx);
}

function spawnDroplets(col, row) {
  const r = plotRect(col, row);
  for (let i = 0; i < 10; i++) {
    state.droplets.push({
      x: state.mouse.x + CAN_SPOUT.dx + (Math.random() - 0.5) * 24,
      y: state.mouse.y + CAN_SPOUT.dy,
      vy: 120 + Math.random() * 120,
      targetY: r.y + r.h - 10,
    });
  }
}

function onDown(mx, my) {
  state.mouse.x = mx;
  state.mouse.y = my;
  state.mouse.inside = true;
  ensureAudio();
  if (!state.started) {
    state.started = true;
    setMessage(state, 'Pilih benih (1-4), tanam, lalu siram tiap hari!');
    return;
  }
  const hit = hitTest(mx, my);
  if (hit.kind === 'seed') {
    const crop = CROPS[hit.index];
    const row = seedRowRect(hit.index);
    // The right end of the row is the Buy button; the rest selects.
    if (mx > row.x + row.w - 52) {
      const res = buySeed(state, crop.id);
      play(res.sfx);
    } else {
      state.tool = 'seed';
      state.selectedSeed = crop.id;
      setMessage(state, `${crop.name} dipilih — klik petak kosong untuk menanam.`);
    }
    return;
  }
  if (hit.kind === 'tool') {
    const id = TOOL_BUTTONS[hit.index].id;
    if (id === 'can') {
      state.tool = 'can';
      setMessage(state, 'Watering can dipilih — klik tanaman untuk menyiram.');
    } else if (id === 'fert') {
      state.tool = 'fert';
      setMessage(state, 'Pupuk dipilih — klik tanaman untuk menumbuhkan 1 tahap.');
    } else if (id === 'next') {
      nextDay();
    } else if (id === 'mute') {
      state.muted = !state.muted;
      setMuted(state.muted);
      setMessage(state, state.muted ? 'Suara dimatikan.' : 'Suara dinyalakan.');
    }
    return;
  }
  if (hit.kind === 'plot') onPlotClick(hit.col, hit.row);
}

function onKey(key) {
  ensureAudio();
  if (!state.started && (key === 'Enter' || key === ' ')) {
    state.started = true;
    setMessage(state, 'Pilih benih (1-4), tanam, lalu siram tiap hari!');
    return;
  }
  const k = key.toLowerCase();
  if (k === 'r') {
    restart();
    return;
  }
  if (!state.started || state.over) return;
  const cropIndex = CROPS.findIndex((c) => c.key === key);
  if (cropIndex >= 0) {
    state.tool = 'seed';
    state.selectedSeed = CROPS[cropIndex].id;
    setMessage(state, `${CROPS[cropIndex].name} dipilih — klik petak kosong untuk menanam.`);
    return;
  }
  if (k === '5' || k === 'c') {
    state.tool = 'can';
    setMessage(state, 'Watering can dipilih — klik tanaman untuk menyiram.');
  } else if (k === 'f') {
    state.tool = 'fert';
    setMessage(state, 'Pupuk dipilih — klik tanaman untuk menumbuhkan 1 tahap.');
  } else if (k === 'n') {
    nextDay();
  } else if (k === 'm') {
    state.muted = !state.muted;
    setMuted(state.muted);
    setMessage(state, state.muted ? 'Suara dimatikan.' : 'Suara dinyalakan.');
  } else if (k === 'b') {
    const res = buySeed(state, state.selectedSeed);
    play(res.sfx);
  } else if (k === ' ') {
    if (state.hover) {
      const plot = plotAt(state, state.hover.col, state.hover.row);
      if (plot) {
        const res = clickPlot(state, state.hover.col, state.hover.row);
        play(res.sfx);
      }
    }
  } else if (k === 'h') {
    if (state.hover) {
      const plot = plotAt(state, state.hover.col, state.hover.row);
      if (plot) {
        const res = harvestPlot(state, plot);
        play(res.sfx);
      }
    }
  }
}

attachInput(canvas, {
  onMove(x, y) {
    state.mouse.x = x;
    state.mouse.y = y;
    state.mouse.inside = true;
    const hit = hitTest(x, y);
    state.hover = hit.kind === 'plot' ? { col: hit.col, row: hit.row } : null;
  },
  onLeave() {
    state.mouse.inside = false;
    state.hover = null;
  },
  onDown,
  onKey,
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(100, now - last);
  last = now;
  state.time = now;
  if (state.messageT > 0) state.messageT -= dt;
  if (state.watering > 0) {
    state.watering -= dt;
    if (state.hover && Math.random() < 0.6) {
      state.droplets.push({
        x: state.mouse.x + CAN_SPOUT.dx + (Math.random() - 0.5) * 20,
        y: state.mouse.y + CAN_SPOUT.dy,
        vy: 140 + Math.random() * 100,
        targetY: state.mouse.y + 90,
      });
    }
  }
  for (const d of state.droplets) d.y += (d.vy * dt) / 1000;
  state.droplets = state.droplets.filter((d) => d.y < d.targetY);
  drawScene(ctx, state);
  drawHud(ctx, state);
  drawTooltip(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
