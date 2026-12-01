// Kebun Senja — game state.
// One job: create a fresh game and answer "what day / season is it".
// All rules that change the state live in crops.js and soil.js.

import { CYCLE_DAYS, GRID_COLS, GRID_ROWS, SEASON_DAYS, SEASONS, START_COINS, START_SEEDS } from './config.js';

export function seasonIndex(day) {
  return Math.floor((day - 1) / SEASON_DAYS) % SEASONS.length;
}

export function seasonOf(day) {
  return SEASONS[seasonIndex(day)];
}

export function dayInSeason(day) {
  return ((day - 1) % SEASON_DAYS) + 1;
}

export function emptyPlot() {
  return { crop: null, stage: 0, moisture: 0, watered: false, fertilized: false };
}

export function createGame(seed) {
  const plots = [];
  for (let i = 0; i < GRID_COLS * GRID_ROWS; i++) plots.push(emptyPlot());
  return {
    seed: seed || 1,
    day: 1,
    coins: START_COINS,
    seeds: { ...START_SEEDS },
    harvest: { tomat: 0, wortel: 0, labu: 0, bunga: 0 },
    plots,
    tool: 'can', // 'can' | 'seed' | 'fert'
    selectedSeed: 'tomat',
    started: false,
    over: false,
    muted: false,
    message: 'Selamat datang di Kebun Senja!',
    messageT: 0,
    watering: 0, // watering-can animation timer (ms left)
    droplets: [], // falling water drops {x, y, vy}
    totalEarned: 0,
    totalHarvested: 0,
    hover: null, // {col, row} or null
    mouse: { x: 640, y: 360, inside: false },
    time: 0, // ms since boot, drives clouds and sway
  };
}

export function setMessage(state, text) {
  state.message = text;
  state.messageT = 3200;
}

export function scoreOf(state) {
  return state.totalEarned + state.totalHarvested * 2;
}

// Small deterministic RNG (mulberry32) for staged shots and scatter.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function cycleDayLabel(day) {
  return `Hari ${day} / ${CYCLE_DAYS}`;
}
