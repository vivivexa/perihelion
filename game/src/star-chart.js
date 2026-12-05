// Star chart panel: where everything is. Planets, scanned sites, the station,
// the ship, and the dashed route to the current goal on one small map.
import { COLORS } from './config.js';

export function drawStarChart(ctx, world) {
  const state = world.state;
  const x0 = 24;
  const y0 = 110;
  const w = 250;
  const h = 176;
  ctx.fillStyle = COLORS.panel;
  ctx.fillRect(x0, y0, w, h);
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 3;
  ctx.strokeRect(x0, y0, w, h);
  ctx.fillStyle = COLORS.gold;
  ctx.font = '900 17px system-ui';
  ctx.fillText('STAR CHART', x0 + 12, y0 + 24);
  const mapX = (wx) => x0 + 14 + ((wx + 1200) / 4600) * (w - 28);
  const mapY = (wy) => y0 + 36 + ((wy + 1100) / 2400) * (h - 48);
  for (const p of state.planets) {
    if (!p.revealed && !p.beacon) continue;
    ctx.fillStyle = p.beacon ? COLORS.gold : p.c2;
    ctx.beginPath();
    ctx.arc(mapX(p.x), mapY(p.y), p.beacon ? 5 : 7, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const site of world.allSites()) {
    const planet = world.planetById(site.planetId);
    if (!planet.revealed || site.found || !site.scanned) continue;
    ctx.fillStyle = COLORS.gold;
    ctx.fillRect(mapX(site.x) - 2, mapY(site.y) - 2, 4, 4);
  }
  ctx.fillStyle = COLORS.teal;
  ctx.beginPath();
  ctx.arc(mapX(state.station.x), mapY(state.station.y), 4, 0, Math.PI * 2);
  ctx.fill();
  const goal = world.nearestGoal();
  ctx.strokeStyle = 'rgba(255,210,63,0.8)';
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(mapX(state.ship.x), mapY(state.ship.y));
  ctx.lineTo(mapX(goal.x), mapY(goal.y));
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(mapX(state.ship.x), mapY(state.ship.y), 4.5, 0, Math.PI * 2);
  ctx.fill();
}
