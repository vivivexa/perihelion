// HUD orchestrator: the top resource bar, the objective line, and the event
// banner. The star chart, discovery log, refit panel and screens each live in
// their own file; this file only composes them.
import { COLORS, GAME, VIEW } from './config.js';
import { collectibleSite } from './collect.js';
import { nearStation } from './station.js';
import { SCREEN_OVER, SCREEN_PAUSED, SCREEN_TITLE } from './render.js';
import { drawStarChart } from './star-chart.js';
import { drawDiscoveryLog } from './discovery-log.js';
import { drawRefitPanel } from './refit-panel.js';
import { drawOverlay, drawTitleScreen, drawTouchButtons } from './screens.js';

export function drawHud(ctx, world, screen, best) {
  const state = world.state;
  const s = state.ship;
  ctx.fillStyle = 'rgba(5,8,26,0.88)';
  ctx.fillRect(0, 0, VIEW.width, 86);
  ctx.fillStyle = COLORS.gold;
  ctx.fillRect(0, 86, VIEW.width, 4);
  stat(ctx, 24, 'FUEL', `${Math.ceil(s.fuel)} / ${s.fuelMax}`, s.fuel < 14 ? '#ff6b6b' : COLORS.gold);
  stat(ctx, 330, 'DAY', `${state.day} / ${GAME.dayLimit}`, COLORS.gold);
  stat(ctx, 620, 'CHARTED', `${state.charted} / ${GAME.chartGoal}`, COLORS.teal);
  stat(ctx, 920, 'HULL', `${Math.max(0, Math.round(s.hull))}%`, s.hull < 35 ? '#ff6b6b' : COLORS.bone);
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fillRect(24, 80, 240, 5);
  ctx.fillStyle = s.fuel < 14 ? '#ff6b6b' : COLORS.gold;
  ctx.fillRect(24, 80, 240 * Math.max(0, s.fuel / s.fuelMax), 5);

  drawStarChart(ctx, world);
  drawDiscoveryLog(ctx, world);
  drawObjective(ctx, world);
  if (state.docked) drawRefitPanel(ctx, world);
  const site = collectibleSite(world);
  if (site) banner(ctx, 'F — COLLECT DISCOVERY', COLORS.gold);
  else if (nearStation(world)) banner(ctx, 'DOCKED — 1 TANK · 2 SCAN · 3 ENGINE', COLORS.teal);
  else if (state.messageFor > 0) banner(ctx, state.message.replace('◆ ', ''), COLORS.bone);

  if (screen === SCREEN_TITLE) drawTitleScreen(ctx, best);
  if (screen === SCREEN_PAUSED) drawOverlay(ctx, 'PAUSED', 'P to resume · R to restart');
  if (screen === SCREEN_OVER) {
    if (state.won) drawOverlay(ctx, 'SECTOR CHARTED', `Beacon lit on day ${state.day} with ${Math.ceil(s.fuel)} fuel left · R to fly again`);
    else drawOverlay(ctx, 'EXPEDITION LOST', `${state.loseReason} · charted ${state.charted}/${GAME.chartGoal} · R to retry`);
  }
  drawTouchButtons(ctx);
}

function stat(ctx, x, label, value, color) {
  ctx.fillStyle = '#fff';
  ctx.font = '700 24px system-ui';
  ctx.fillText(label, x, 32);
  ctx.fillStyle = color;
  ctx.font = '900 38px system-ui';
  ctx.fillText(value, x, 72);
}

function drawObjective(ctx, world) {
  const goal = world.nearestGoal();
  const s = world.state.ship;
  const cost = world.routeCost(s.x, s.y, goal.x, goal.y);
  ctx.fillStyle = 'rgba(5,8,26,0.85)';
  ctx.fillRect(24, 640, 560, 56);
  ctx.fillStyle = COLORS.gold;
  ctx.font = '900 19px system-ui';
  const beaconNote = world.beaconLit() ? 'BEACON LIT — dock slow at the Outer Beacon' : `NEXT: ${goal.label} · ${cost.fuel} FUEL · ${cost.days} DAYS${cost.sling ? ' · SLINGSHOT ROUTE' : ''}`;
  ctx.fillText(beaconNote, 38, 664);
  ctx.fillStyle = '#fff';
  ctx.font = '600 15px system-ui';
  ctx.fillText('W thrust · A/D turn · S brake · SPACE scan · F collect · P pause', 38, 688);
}

function banner(ctx, text, color) {
  ctx.font = '900 22px system-ui';
  const w = Math.min(760, ctx.measureText(text).width + 36);
  ctx.fillStyle = 'rgba(5,8,26,0.88)';
  ctx.fillRect((VIEW.width - w) / 2, 104, w, 40);
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.fillText(text, VIEW.width / 2, 132);
  ctx.textAlign = 'left';
}
