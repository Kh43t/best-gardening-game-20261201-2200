// Kebun Senja — keyboard and mouse input.
// One job: translate pointer and key events into game actions. It never
// draws and never changes rules; every action goes through the hooks the
// caller (main.js) provides.

import { CROPS, GARDEN, inRect, plotAtPoint, seedRowRect, toolButtonRect, TOOL_BUTTONS } from './config.js';

function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * canvas.width;
  const y = ((event.clientY - rect.top) / rect.height) * canvas.height;
  return { x, y };
}

export function attachInput(canvas, hooks) {
  canvas.addEventListener('pointermove', (event) => {
    const p = canvasPoint(canvas, event);
    hooks.onMove(p.x, p.y);
  });
  canvas.addEventListener('pointerleave', () => hooks.onLeave());
  canvas.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    const p = canvasPoint(canvas, event);
    hooks.onDown(p.x, p.y);
  });
  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    hooks.onKey(event.key);
  });
}

// Decide what a click at (mx, my) means, using the same rects the HUD
// draws. Returns 'plot' | 'seed' | 'tool' | 'none' plus its payload.
export function hitTest(mx, my) {
  for (let i = 0; i < CROPS.length; i++) {
    if (inRect(mx, my, seedRowRect(i))) return { kind: 'seed', index: i };
  }
  for (let i = 0; i < TOOL_BUTTONS.length; i++) {
    if (inRect(mx, my, toolButtonRect(i))) return { kind: 'tool', index: i };
  }
  const plot = plotAtPoint(mx, my);
  if (plot) return { kind: 'plot', col: plot.col, row: plot.row };
  return { kind: 'none' };
}
