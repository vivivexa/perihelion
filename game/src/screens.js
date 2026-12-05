// Screens: title, pause and expedition-over overlays, plus the touch buttons
// that appear on touch devices. The game behind them stays visible.
import { COLORS, VIEW } from './config.js';

export function drawTitleScreen(ctx, best) {
  ctx.fillStyle = 'rgba(5,8,26,0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = '#fff';
  ctx.font = '900 84px system-ui';
  ctx.textAlign = 'center';
  ctx.fillText('PERIHELION', VIEW.width / 2, 250);
  ctx.fillStyle = COLORS.gold;
  ctx.font = '700 27px system-ui';
  ctx.fillText('a space exploration game — slingshot farther than fuel allows', VIEW.width / 2, 292);
  ctx.fillStyle = '#fff';
  ctx.font = '600 21px system-ui';
  ctx.fillText('Chart 6 discoveries, then light the Outer Beacon before day 40.', VIEW.width / 2, 350);
  ctx.fillText('Thrust burns fuel. Gravity is free. Bend your route around planets.', VIEW.width / 2, 382);
  ctx.fillText('W thrust · A/D turn · S brake · SPACE scan · F collect', VIEW.width / 2, 430);
  ctx.fillStyle = COLORS.teal;
  ctx.font = '900 26px system-ui';
  ctx.fillText('ENTER — LAUNCH', VIEW.width / 2, 486);
  if (best > 0) {
    ctx.fillStyle = COLORS.bone;
    ctx.font = '600 18px system-ui';
    ctx.fillText(`Best expedition: ${best} charted`, VIEW.width / 2, 526);
  }
  ctx.textAlign = 'left';
}

export function drawOverlay(ctx, title, sub) {
  ctx.fillStyle = 'rgba(5,8,26,0.62)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = '#fff';
  ctx.font = '900 62px system-ui';
  ctx.textAlign = 'center';
  ctx.fillText(title, VIEW.width / 2, 330);
  ctx.fillStyle = COLORS.gold;
  ctx.font = '600 22px system-ui';
  ctx.fillText(sub, VIEW.width / 2, 376);
  ctx.textAlign = 'left';
}

export function drawTouchButtons(ctx) {
  if (!('ontouchstart' in window)) return;
  const buttons = [
    ['◀', 24, 600], ['▶', 124, 600], ['SCAN', 1040, 500], ['GET', 1156, 500], ['THRUST', 1040, 600], ['BRAKE', 1156, 600],
  ];
  ctx.font = '900 17px system-ui';
  for (const [label, x, y] of buttons) {
    const w = label.length > 2 ? 100 : 84;
    ctx.fillStyle = 'rgba(5,8,26,0.55)';
    ctx.fillRect(x, y, w, 84);
    ctx.strokeStyle = 'rgba(255,210,63,0.6)';
    ctx.strokeRect(x, y, w, 84);
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.fillText(label, x + w / 2, y + 48);
  }
  ctx.textAlign = 'left';
}
