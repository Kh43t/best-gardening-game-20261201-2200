// Kebun Senja — synthesized sound.
// One job: every sound effect, made with WebAudio only — no audio files.
// All calls are safe before any user gesture: they no-op until the
// AudioContext can start.

let ctx = null;
let muted = false;

export function ensureAudio() {
  try {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') void ctx.resume();
  } catch (e) {
    ctx = null;
  }
}

export function setMuted(m) {
  muted = m;
}

function tone(freq, dur, type, vol, delay, slideTo) {
  if (muted || !ctx) return;
  try {
    const t0 = ctx.currentTime + (delay || 0);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol || 0.12, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  } catch (e) {
    /* sound is decoration; never break the game */
  }
}

function splash(dur) {
  if (muted || !ctx) return;
  try {
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1400;
    const gain = ctx.createGain();
    gain.gain.value = 0.18;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start();
  } catch (e) {
    /* ignore */
  }
}

export function sfx(name) {
  if (muted) return;
  ensureAudio();
  if (!ctx) return;
  switch (name) {
    case 'plant':
      tone(320, 0.12, 'triangle', 0.14, 0, 520);
      break;
    case 'water':
      splash(0.35);
      tone(180, 0.2, 'sine', 0.05, 0.05, 120);
      break;
    case 'harvest':
      tone(660, 0.1, 'sine', 0.14);
      tone(880, 0.14, 'sine', 0.14, 0.09);
      tone(1320, 0.18, 'sine', 0.1, 0.18);
      break;
    case 'coin':
      tone(988, 0.09, 'square', 0.06);
      tone(1319, 0.14, 'square', 0.05, 0.08);
      break;
    case 'fertilize':
      tone(240, 0.16, 'triangle', 0.12, 0, 420);
      tone(520, 0.12, 'triangle', 0.1, 0.12, 760);
      break;
    case 'day':
      tone(523, 0.12, 'sine', 0.12);
      tone(659, 0.12, 'sine', 0.12, 0.11);
      tone(784, 0.2, 'sine', 0.12, 0.22);
      break;
    case 'error':
      tone(140, 0.16, 'sawtooth', 0.07, 0, 90);
      break;
    default:
      break;
  }
}
