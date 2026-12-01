// Kebun Senja — soil actions.
// One job: plant, water, harvest and fertilize one plot. Every action
// returns { ok, msg, sfx } so the caller can announce it and play a sound;
// the functions themselves never touch the DOM or audio.

import { FERTILIZER_PRICE, GRID_COLS } from './config.js';
import { cropById, isMature, MATURE_STAGE } from './crops.js';
import { setMessage } from './state.js';

export function plotAt(state, col, row) {
  if (col < 0 || row < 0 || col >= GRID_COLS) return null;
  return state.plots[row * GRID_COLS + col] || null;
}

export function plantPlot(state, plot, cropId) {
  const crop = cropById(cropId);
  if (!crop) return { ok: false, msg: 'Benih tidak dikenal.', sfx: 'error' };
  if (plot.crop) return { ok: false, msg: 'Petak sudah ditanami.', sfx: 'error' };
  if ((state.seeds[cropId] || 0) <= 0) {
    return { ok: false, msg: `${crop.name} habis — beli benih dulu.`, sfx: 'error' };
  }
  state.seeds[cropId] -= 1;
  plot.crop = cropId;
  plot.stage = 0;
  plot.moisture = 0;
  plot.watered = false;
  setMessage(state, `${crop.name} ditanam. Siram supaya tumbuh!`);
  return { ok: true, msg: state.message, sfx: 'plant' };
}

export function buySeed(state, cropId) {
  const crop = cropById(cropId);
  if (!crop) return { ok: false, msg: 'Benih tidak dikenal.', sfx: 'error' };
  if (state.coins < crop.price) {
    return { ok: false, msg: `Koin kurang — ${crop.name} butuh ${crop.price} koin.`, sfx: 'error' };
  }
  state.coins -= crop.price;
  state.seeds[cropId] = (state.seeds[cropId] || 0) + 1;
  setMessage(state, `Beli 1 benih ${crop.name} (${crop.price} koin).`);
  return { ok: true, msg: state.message, sfx: 'coin' };
}

export function waterPlot(state, plot) {
  if (!plot.crop) return { ok: false, msg: 'Tidak ada tanaman di petak ini.', sfx: 'error' };
  if (plot.moisture >= 2) return { ok: false, msg: 'Tanah sudah basah kuyup.', sfx: 'error' };
  plot.moisture = Math.min(2, plot.moisture + 1);
  plot.watered = true;
  state.watering = 650;
  const crop = cropById(plot.crop);
  setMessage(state, `${crop.name} disiram. Tanah lembap sampai besok.`);
  return { ok: true, msg: state.message, sfx: 'water' };
}

export function harvestPlot(state, plot) {
  if (!plot.crop) return { ok: false, msg: 'Tidak ada tanaman di petak ini.', sfx: 'error' };
  if (!isMature(plot)) {
    return { ok: false, msg: 'Belum matang — tunggu sampai berbunga/berbuah.', sfx: 'error' };
  }
  const crop = cropById(plot.crop);
  state.harvest[plot.crop] = (state.harvest[plot.crop] || 0) + 1;
  state.coins += crop.sell;
  state.totalEarned += crop.sell;
  state.totalHarvested += 1;
  plot.crop = null;
  plot.stage = 0;
  plot.moisture = 0;
  setMessage(state, `Panen ${crop.name}! +${crop.sell} koin.`);
  return { ok: true, msg: state.message, sfx: 'harvest' };
}

export function fertilizePlot(state, plot) {
  if (!plot.crop) return { ok: false, msg: 'Tidak ada tanaman di petak ini.', sfx: 'error' };
  if (plot.stage >= MATURE_STAGE) return { ok: false, msg: 'Sudah matang — pupuk tak lagi berguna.', sfx: 'error' };
  if (state.coins < FERTILIZER_PRICE) {
    return { ok: false, msg: `Koin kurang — pupuk butuh ${FERTILIZER_PRICE} koin.`, sfx: 'error' };
  }
  state.coins -= FERTILIZER_PRICE;
  plot.stage = Math.min(MATURE_STAGE, plot.stage + 1);
  plot.fertilized = true;
  const crop = cropById(plot.crop);
  setMessage(state, `${crop.name} dipupuk — tumbuh 1 tahap seketika!`);
  return { ok: true, msg: state.message, sfx: 'fertilize' };
}

// One click on a plot: a mature crop is always harvested first, then the
// selected tool applies. Returns the action result.
export function clickPlot(state, col, row) {
  const plot = plotAt(state, col, row);
  if (!plot) return { ok: false, msg: '', sfx: null };
  if (isMature(plot)) return harvestPlot(state, plot);
  if (state.tool === 'seed') return plantPlot(state, plot, state.selectedSeed);
  if (state.tool === 'fert') return fertilizePlot(state, plot);
  return waterPlot(state, plot); // default tool is the watering can
}
