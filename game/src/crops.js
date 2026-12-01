// Kebun Senja — crop rules.
// One job: know every crop and decide how a plot grows overnight.
// Water and soil carry between days: a plot watered yesterday stays moist
// today, and a moist plot still grows even if you skip a day.

import { CROPS } from './config.js';
import { seasonIndex } from './state.js';

export const MATURE_STAGE = 3;

export function cropById(id) {
  return CROPS.find((c) => c.id === id) || null;
}

export function isMature(plot) {
  return plot.crop !== null && plot.stage >= MATURE_STAGE;
}

export function seasonBonus(crop, day) {
  return seasonIndex(day) === crop.season;
}

// Overnight growth for the whole garden. Returns what happened, so the
// caller can announce it: { grew, matured, dried }.
export function growOvernight(state) {
  const report = { grew: 0, matured: 0, dried: 0 };
  for (const plot of state.plots) {
    if (plot.crop) {
      const crop = cropById(plot.crop);
      if (plot.moisture >= 1 && plot.stage < MATURE_STAGE) {
        const wasMature = plot.stage >= MATURE_STAGE;
        plot.stage += seasonBonus(crop, state.day) ? 2 : 1;
        if (plot.stage > MATURE_STAGE) plot.stage = MATURE_STAGE;
        report.grew++;
        if (!wasMature && plot.stage >= MATURE_STAGE) report.matured++;
      }
    }
    if (plot.moisture > 0) {
      plot.moisture -= 1;
      if (plot.moisture === 0 && plot.crop) report.dried++;
    }
    plot.watered = false;
    plot.fertilized = false;
  }
  return report;
}

// Short human-readable stage name for the tooltip / HUD.
export function stageName(plot) {
  if (!plot.crop) return 'Kosong';
  if (plot.stage >= MATURE_STAGE) return 'Siap panen!';
  return ['Benih', 'Tunas', 'Tumbuh'][plot.stage] || 'Tumbuh';
}
