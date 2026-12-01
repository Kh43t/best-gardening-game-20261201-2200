// Kebun Senja — configuration.
// One job: every tunable number, name and layout rect lives here, so
// balancing the game never touches game logic or drawing code.

export const VIEW_W = 1280;
export const VIEW_H = 720;

export const GRID_COLS = 6;
export const GRID_ROWS = 3;
export const SEASON_DAYS = 5;
export const CYCLE_DAYS = 20; // one full year: 4 seasons x 5 days

export const SEASONS = [
  { name: 'Semi',   skyTop: '#ffe9b8', skyBot: '#bfe3a1', grass: '#79c14f', soil: '#8a5a33', accent: '#e2574c' },
  { name: 'Panas',  skyTop: '#ffd27a', skyBot: '#ffe9a8', grass: '#5da83c', soil: '#7d4f2c', accent: '#d97b29' },
  { name: 'Gugur',  skyTop: '#ffc98a', skyBot: '#f7d9a8', grass: '#c98a3d', soil: '#6e4526', accent: '#a8542a' },
  { name: 'Dingin', skyTop: '#cfe4f7', skyBot: '#eef6fd', grass: '#9db98a', soil: '#5f4630', accent: '#4a7ba6' },
];

export const CROPS = [
  { id: 'tomat',  name: 'Tomat Senja',  key: '1', price: 6,  sell: 14, days: 3, season: 1, sprout: '#3f9e4d', leaf: '#2f7d3a', fruit: '#e23b2e' },
  { id: 'wortel', name: 'Wortel Emas', key: '2', price: 4,  sell: 9,  days: 2, season: 0, sprout: '#57a64b', leaf: '#3d8a37', fruit: '#f08a1d' },
  { id: 'labu',   name: 'Labu Raksasa', key: '3', price: 10, sell: 26, days: 5, season: 2, sprout: '#4a9e57', leaf: '#357a42', fruit: '#e07b1f' },
  { id: 'bunga',  name: 'Bunga Mentari', key: '4', price: 8, sell: 20, days: 4, season: 1, sprout: '#5aa844', leaf: '#3f8a35', fruit: '#f7c948' },
];

export const FERTILIZER_PRICE = 5;
export const START_COINS = 40;
export const START_SEEDS = { tomat: 3, wortel: 3, labu: 1, bunga: 2 };

// ---- layout (shared by input, render and hud) ----
export const GARDEN = { x: 280, y: 104, w: 966, h: 498 };
export const PLOT_GAP = 10;
export const PANEL = { x: 16, y: 104, w: 248, h: 498 };
export const TOPBAR = { x: 0, y: 0, w: 1280, h: 88 };
export const TOOLBAR = { x: 280, y: 622, w: 966, h: 66 };

export function plotRect(col, row) {
  const cw = GARDEN.w / GRID_COLS;
  const ch = GARDEN.h / GRID_ROWS;
  return {
    x: GARDEN.x + col * cw + PLOT_GAP / 2,
    y: GARDEN.y + row * ch + PLOT_GAP / 2,
    w: cw - PLOT_GAP,
    h: ch - PLOT_GAP,
  };
}

export function plotAtPoint(mx, my) {
  if (mx < GARDEN.x || mx >= GARDEN.x + GARDEN.w) return null;
  if (my < GARDEN.y || my >= GARDEN.y + GARDEN.h) return null;
  const col = Math.floor((mx - GARDEN.x) / (GARDEN.w / GRID_COLS));
  const row = Math.floor((my - GARDEN.y) / (GARDEN.h / GRID_ROWS));
  return { col, row };
}

// Left panel: four seed rows, then the harvest list below them.
export function seedRowRect(i) {
  return { x: PANEL.x + 10, y: 168 + i * 66, w: PANEL.w - 20, h: 58 };
}
export function harvestRowRect(i) {
  return { x: PANEL.x + 10, y: 484 + i * 22, w: PANEL.w - 20, h: 20 };
}

// Bottom toolbar buttons: can, fertilizer, next day, sound.
export const TOOL_BUTTONS = [
  { id: 'can',  label: 'Siram  (5)',      hint: 'klik petak untuk menyiram' },
  { id: 'fert', label: 'Pupuk  (F)',      hint: 'tumbuh 1 tahap seketika' },
  { id: 'next', label: 'Hari Berikutnya  (N)', hint: 'tanaman tumbuh semalam' },
  { id: 'mute', label: 'Suara  (M)',      hint: 'nyala / mati' },
];
export function toolButtonRect(i) {
  return { x: TOOLBAR.x + i * 240, y: TOOLBAR.y + 8, w: 232, h: 50 };
}

export function inRect(mx, my, r) {
  return mx >= r.x && mx < r.x + r.w && my >= r.y && my < r.y + r.h;
}
