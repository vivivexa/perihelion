// Discovery log panel: what was found, and what each find changed. The last
// four entries, wrapped so no line ever overlaps the next.
import { COLORS } from './config.js';

export function drawDiscoveryLog(ctx, world) {
  const state = world.state;
  const x0 = 886;
  const y0 = 476;
  const w = 370;
  const h = 220;
  ctx.fillStyle = COLORS.panel;
  ctx.fillRect(x0, y0, w, h);
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 3;
  ctx.strokeRect(x0, y0, w, h);
  ctx.fillStyle = COLORS.gold;
  ctx.font = '900 22px system-ui';
  ctx.fillText('DISCOVERY LOG', x0 + 16, y0 + 32);
  ctx.fillStyle = '#fff';
  ctx.font = '600 16.5px system-ui';
  let cursorY = y0 + 64;
  for (const line of state.log.slice(-4)) {
    cursorY = wrap(ctx, line, x0 + 16, cursorY, w - 28) + 26;
  }
}

function wrap(ctx, text, x, y, maxWidth) {
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, yy);
      line = word;
      yy += 21;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, yy);
  return yy;
}
