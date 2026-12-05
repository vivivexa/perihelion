// Refit panel: the station's three upgrades, priced in discoveries, with the
// current values beside each choice so the trade-off reads at a glance.
import { COLORS } from './config.js';

export function drawRefitPanel(ctx, world) {
  const state = world.state;
  const x0 = 430;
  const y0 = 408;
  ctx.fillStyle = COLORS.panel;
  ctx.fillRect(x0, y0, 420, 210);
  ctx.strokeStyle = COLORS.teal;
  ctx.lineWidth = 3;
  ctx.strokeRect(x0, y0, 420, 210);
  ctx.fillStyle = COLORS.teal;
  ctx.font = '900 24px system-ui';
  ctx.fillText('PERIHELION STATION — REFIT', x0 + 18, y0 + 36);
  ctx.fillStyle = '#fff';
  ctx.font = '600 19px system-ui';
  ctx.fillText(`Spend 1 discovery (have ${state.discoveries.length}):`, x0 + 18, y0 + 70);
  ctx.fillText(`1  Fuel tank +18      (now ${state.ship.fuelMax})`, x0 + 18, y0 + 106);
  ctx.fillText(`2  Scan range +130   (now ${world.scanRange()})`, x0 + 18, y0 + 138);
  ctx.fillText(`3  Engine +18%        (level ${state.upgrades.engine})`, x0 + 18, y0 + 170);
  ctx.fillStyle = COLORS.gold;
  ctx.font = '700 16px system-ui';
  ctx.fillText('Fuel topped to 40 free while docked. Thrust to leave.', x0 + 18, y0 + 198);
}
