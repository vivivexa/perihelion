// Renderer orchestrator: deep-space backdrop with parallax nebulae, the
// camera, the dashed route with its fuel/day quote, the dotted predicted
// path that bends under gravity, the scan ring, and the off-screen goal
// arrow. Planets and the ship draw from their own files.
import { COLORS, VIEW } from './config.js';
import { predictPath } from './ship.js';
import { drawPlanet, drawSites, drawStation } from './render-planets.js';
import { drawShip } from './render-ship.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(canvas.clientWidth * dpr) || VIEW.width;
    canvas.height = Math.round(canvas.clientHeight * dpr) || VIEW.height;
  }
  window.addEventListener('resize', resize);
  resize();

  function camera(world) {
    const s = world.state.ship;
    return { x: s.x + s.vx * 0.35, y: s.y + s.vy * 0.35 };
  }

  function draw(world) {
    const state = world.state;
    const sx = canvas.width / VIEW.width;
    const sy = canvas.height / VIEW.height;
    ctx.setTransform(sx, 0, 0, sy, 0, 0);
    const cam = camera(world);
    drawSpace(world, cam);
    ctx.save();
    ctx.translate(VIEW.width / 2 - cam.x, VIEW.height / 2 - cam.y);
    drawRouteLine(world);
    drawPredictedPath(world);
    for (const p of state.planets) if (p.revealed || p.beacon) drawPlanet(ctx, world, p, cam);
    drawStation(ctx, world);
    drawSites(ctx, world);
    drawRouteLabel(world, cam);
    drawScan(world);
    drawShip(ctx, world);
    ctx.restore();
    drawGoalArrow(world, cam);
    return { cam };
  }

  function drawSpace(world, cam) {
    const g = ctx.createLinearGradient(0, 0, 0, VIEW.height);
    g.addColorStop(0, '#0b1030');
    g.addColorStop(1, '#1b2a5e');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    blob(240 - cam.x * 0.04, 180 - cam.y * 0.04, 320, 'rgba(53,208,186,0.10)');
    blob(1020 - cam.x * 0.03, 520 - cam.y * 0.03, 380, 'rgba(228,87,46,0.10)');
    blob(700 - cam.x * 0.05, 120 - cam.y * 0.05, 260, 'rgba(255,210,63,0.07)');
    ctx.fillStyle = '#fff';
    for (const star of world.state.stars) {
      const px = ((star.x - cam.x * (0.25 + star.layer * 0.4)) % 1600 + 1600) % 1600 - 160;
      const py = ((star.y - cam.y * (0.25 + star.layer * 0.4)) % 1000 + 1000) % 1000 - 140;
      ctx.globalAlpha = 0.3 + star.layer * 0.7;
      ctx.fillRect(px, py, star.s, star.s);
    }
    ctx.globalAlpha = 1;
  }
  function blob(x, y, r, color) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  function drawRouteLine(world) {
    const goal = world.nearestGoal();
    const s = world.state.ship;
    ctx.strokeStyle = 'rgba(255,210,63,0.75)';
    ctx.lineWidth = 3;
    ctx.setLineDash([12, 9]);
    ctx.beginPath();
    ctx.moveTo(s.x, s.y);
    ctx.lineTo(goal.x, goal.y);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function drawRouteLabel(world, cam) {
    const goal = world.nearestGoal();
    const s = world.state.ship;
    const cost = world.routeCost(s.x, s.y, goal.x, goal.y);
    const dx = goal.x - s.x;
    const dy = goal.y - s.y;
    const len = Math.hypot(dx, dy) || 1;
    let mx = s.x + dx * 0.52 - (dy / len) * 46;
    let my = s.y + dy * 0.52 + (dx / len) * 46;
    const screenY = my - cam.y + VIEW.height / 2;
    if (screenY < 132) my += 132 - screenY;
    if (screenY > VIEW.height - 60) my -= screenY - (VIEW.height - 60);
    ctx.font = '900 19px system-ui';
    const text = `${goal.label} · ${cost.fuel} FUEL · ${cost.days} DAYS${cost.sling ? ' · SLINGSHOT −30%' : ''}`;
    const w = ctx.measureText(text).width + 20;
    ctx.fillStyle = 'rgba(5,8,26,0.9)';
    ctx.fillRect(mx - w / 2, my - 24, w, 32);
    ctx.strokeStyle = COLORS.gold;
    ctx.lineWidth = 2;
    ctx.strokeRect(mx - w / 2, my - 24, w, 32);
    ctx.fillStyle = COLORS.gold;
    ctx.textAlign = 'center';
    ctx.fillText(text, mx, my);
    ctx.textAlign = 'left';
  }

  function drawPredictedPath(world) {
    const points = predictPath(world);
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    for (const pt of points) {
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawScan(world) {
    const scan = world.state.scan;
    if (scan.active <= 0) return;
    const r = (1 - scan.active) * world.scanRange();
    ctx.strokeStyle = `rgba(53,208,186,${0.75 * scan.active})`;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(scan.x, scan.y, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = `rgba(255,255,255,${0.4 * scan.active})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(scan.x, scan.y, r * 0.7, 0, Math.PI * 2);
    ctx.stroke();
  }

  function drawGoalArrow(world, cam) {
    const goal = world.nearestGoal();
    const gx = goal.x - cam.x + VIEW.width / 2;
    const gy = goal.y - cam.y + VIEW.height / 2;
    if (gx > 40 && gx < VIEW.width - 40 && gy > 110 && gy < VIEW.height - 40) return;
    const cx = Math.max(50, Math.min(VIEW.width - 50, gx));
    const cy = Math.max(120, Math.min(VIEW.height - 50, gy));
    const angle = Math.atan2(gy - VIEW.height / 2, gx - VIEW.width / 2);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.fillStyle = COLORS.gold;
    ctx.beginPath();
    ctx.moveTo(20, 0);
    ctx.lineTo(-12, -10);
    ctx.lineTo(-12, 10);
    ctx.fill();
    ctx.restore();
  }

  return { draw, resize };
}
