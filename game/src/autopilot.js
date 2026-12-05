// Autopilot: flies the real rules for playtests and staged screenshots.
// It uses velocity matching: pick a desired velocity toward the goal (fast
// far away, slow on approach), turn the nose toward the velocity error, and
// thrust only while that error is worth correcting — so it neither overshoots
// into planets nor burns fuel holding a speed it already has.
import { emptyInput } from './input.js';
import { collectibleSite } from './collect.js';
import { nearStation } from './station.js';

export function autopilotInput(world) {
  const input = emptyInput();
  const state = world.state;
  const s = state.ship;
  if (state.won || state.lost) return input;
  if (collectibleSite(world)) {
    input.collect = true;
    return input;
  }
  let goal = chooseGoal(world);
  // Low fuel: go home unless the goal is already close.
  if (s.fuel < 16 && !world.beaconLit()) {
    const stationDist = Math.hypot(state.station.x - s.x, state.station.y - s.y);
    const goalDist = Math.hypot(goal.x - s.x, goal.y - s.y);
    if (goalDist > 200 && stationDist < goalDist + 500) goal = { x: state.station.x, y: state.station.y };
  }
  const dx = goal.x - s.x;
  const dy = goal.y - s.y;
  const dist = Math.hypot(dx, dy) || 1;
  const targetSpeed = Math.max(16, Math.min(215, dist * 0.55));
  let desiredVx = (dx / dist) * targetSpeed;
  let desiredVy = (dy / dist) * targetSpeed;
  // Planet avoidance: if the ship is heading into a planet it is not visiting,
  // bend the desired velocity around it.
  for (const p of state.planets) {
    if (!p.revealed) continue;
    const px = p.x - s.x;
    const py = p.y - s.y;
    const pd = Math.hypot(px, py) || 1;
    const isGoalPlanet = Math.hypot(goal.x - p.x, goal.y - p.y) < p.r + 160;
    if (pd < p.r + 230 && !isGoalPlanet) {
      const away = (p.r + 230 - pd) / 230;
      desiredVx += (-px / pd) * 160 * away + (-py / pd) * 90 * away;
      desiredVy += (-py / pd) * 160 * away + (px / pd) * 90 * away;
    }
    if (pd < p.r + 46 && isGoalPlanet) {
      // Final approach near the goal planet: aim at the site, not the surface.
      desiredVx += (-px / pd) * 40;
      desiredVy += (-py / pd) * 40;
    }
  }
  const errX = desiredVx - s.vx;
  const errY = desiredVy - s.vy;
  const err = Math.hypot(errX, errY);
  if (err > 14) {
    const wantAngle = Math.atan2(errY, errX);
    let diff = wantAngle - s.angle;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    if (diff < -0.06) input.left = true;
    if (diff > 0.06) input.right = true;
    if (Math.abs(diff) < 0.5) input.thrust = true;
  }
  if (state.scan.cooldown <= 0 && state.time % 4 < 0.05) input.scan = true;
  return input;
}

function chooseGoal(world) {
  const state = world.state;
  if (world.beaconLit()) {
    const b = world.beacon();
    return { x: b.x, y: b.y };
  }
  let best = null;
  for (const site of world.allSites()) {
    const planet = world.planetById(site.planetId);
    if (!planet.revealed || site.found) continue;
    const d = Math.hypot(site.x - state.ship.x, site.y - state.ship.y);
    if (!best || d < best.d) best = { x: site.x, y: site.y, d };
  }
  if (best) return best;
  return { x: state.station.x, y: state.station.y };
}

