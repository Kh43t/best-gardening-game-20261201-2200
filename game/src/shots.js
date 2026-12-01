// Kebun Senja — staged shots.
// One job: put the game into a fixed, deterministic scene for each
// screenshot (?shot=title|play|water|harvest). The layouts are hardcoded,
// never random, so the same URL always renders the same garden.

import { CROPS } from './config.js';

function setPlot(state, col, row, cropId, stage, moisture) {
  const plot = state.plots[row * 6 + col];
  plot.crop = cropId;
  plot.stage = stage;
  plot.moisture = moisture;
  plot.watered = moisture >= 1;
}

// A mixed garden: every crop at several stages, so one frame shows the
// whole game — sprouts, growing plants and mature crops side by side.
function mixedGarden(state) {
  setPlot(state, 0, 0, 'wortel', 3, 2);
  setPlot(state, 1, 0, 'tomat', 2, 2);
  setPlot(state, 2, 0, 'tomat', 3, 1);
  setPlot(state, 3, 0, 'bunga', 1, 2);
  setPlot(state, 4, 0, 'labu', 2, 1);
  setPlot(state, 5, 0, 'labu', 0, 0);
  setPlot(state, 0, 1, 'bunga', 3, 2);
  setPlot(state, 1, 1, 'wortel', 1, 1);
  setPlot(state, 2, 1, 'wortel', 2, 2);
  setPlot(state, 3, 1, 'tomat', 0, 0);
  setPlot(state, 4, 1, 'bunga', 2, 1);
  setPlot(state, 5, 1, 'tomat', 3, 2);
  setPlot(state, 0, 2, 'labu', 3, 2);
  setPlot(state, 1, 2, 'bunga', 0, 0);
  setPlot(state, 2, 2, 'labu', 1, 1);
  setPlot(state, 3, 2, 'wortel', 3, 2);
  setPlot(state, 4, 2, 'tomat', 1, 1);
  setPlot(state, 5, 2, 'bunga', 3, 2);
}

export function applyShot(state, shot) {
  state.started = true;
  state.tool = 'can';
  state.mouse = { x: 640, y: 360, inside: true };
  if (shot === 'title') {
    state.started = false;
    state.day = 3;
    state.coins = 40;
    mixedGarden(state);
    state.seeds = { tomat: 3, wortel: 3, labu: 1, bunga: 2 };
    state.harvest = { tomat: 0, wortel: 0, labu: 0, bunga: 0 };
    state.message = 'Selamat datang di Kebun Senja!';
    state.messageT = 3200;
    return;
  }
  if (shot === 'play') {
    state.day = 6; // Panas, day 1 of summer
    state.coins = 86;
    state.seeds = { tomat: 4, wortel: 5, labu: 2, bunga: 3 };
    state.harvest = { tomat: 2, wortel: 3, labu: 0, bunga: 1 };
    state.totalHarvested = 6;
    state.totalEarned = 74;
    mixedGarden(state);
    state.hover = { col: 2, row: 0 };
    state.mouse = { x: 682, y: 190, inside: true };
    state.message = 'Tomat siap panen — klik untuk memanen!';
    state.messageT = 3200;
    return;
  }
  if (shot === 'water') {
    state.day = 8; // Panas
    state.coins = 64;
    state.seeds = { tomat: 2, wortel: 4, labu: 1, bunga: 2 };
    state.harvest = { tomat: 3, wortel: 4, labu: 1, bunga: 2 };
    state.totalHarvested = 10;
    state.totalEarned = 118;
    mixedGarden(state);
    // the plot under the can is freshly watered; droplets are spawned by
    // the main loop while watering > 0.
    state.watering = 650;
    state.hover = { col: 1, row: 1 };
    state.mouse = { x: 521, y: 353, inside: true };
    state.message = 'Menyiram Wortel Emas — tanah lembap sampai besok.';
    state.messageT = 3200;
    return;
  }
  if (shot === 'harvest') {
    state.day = 12; // Gugur, day 2 of autumn
    state.coins = 148;
    state.seeds = { tomat: 5, wortel: 6, labu: 3, bunga: 4 };
    state.harvest = { tomat: 6, wortel: 8, labu: 2, bunga: 4 };
    state.totalHarvested = 20;
    state.totalEarned = 262;
    mixedGarden(state);
    // extra mature crops for a rich harvest frame
    setPlot(state, 3, 0, 'bunga', 3, 2);
    setPlot(state, 5, 0, 'labu', 3, 2);
    setPlot(state, 1, 2, 'bunga', 3, 2);
    state.hover = { col: 0, row: 2 };
    state.mouse = { x: 360, y: 519, inside: true };
    state.message = 'Panen Labu Raksasa! +26 koin.';
    state.messageT = 3200;
    return;
  }
  // unknown shot: plain started garden
  mixedGarden(state);
}

export function shotNames() {
  return CROPS.map((c) => c.id);
}
