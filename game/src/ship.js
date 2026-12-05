// Ship physics only: thrust, drift, gravity and the slingshot payoff. The ship
// keeps its velocity (drift is real), planets pull it, and a close tangential
// pass through a gravity ring visibly gains speed — going farther is cheaper
// when the route bends around a planet.
import { GAME, SHIP } from './config.js';
import { tryScan } from './scan.js';
import { tryCollect } from './collect.js';
import { updateDock } from './station.js';

export function gravityAt(world, x, y) {
  let gx = 0;
  let gy = 0;
  for (const p of world.state.planets) {
    if (!p.revealed && !p.beacon) continue;
    const dx = p.x - x;
    const dy = p.y - y;
    const d2 = Math.max(dx * dx + dy * dy, p.r * p.r * 0.6);
    const d = Math.sqrt(d2);
    const pull = Math.min(p.mu / d2, 220);
    gx += (dx / d) * pull;
    gy += (dy / d) * pull;
  }
  return { gx, gy };
}

export function predictPath(world, steps = 90, dt = 1 / 30) {
  const s = world.state.ship;
  let { x, y, vx, vy } = s;
  const points = [];
  for (let i = 0; i < steps; i += 1) {
    const g = gravityAt(world, x, y);
    vx += g.gx * dt;
    vy += g.gy * dt;
    x += vx * dt;
    y += vy * dt;
    if (i % 3 === 0) points.push({ x, y });
  }
  return points;
}

export function stepShip(world, dt, input) {
  const state = world.state;
  const s = state.ship;
  if (state.won || state.lost) return;
  state.time += dt;
  state.dayClock += dt;
  while (state.dayClock >= GAME.secondsPerDay) {
    state.dayClock -= GAME.secondsPerDay;
    state.day += 1;
  }
  if (state.day > GAME.dayLimit) return lose(world, 'The 40-day window closed');
  if (state.messageFor > 0) state.messageFor -= dt;
  if (state.scan.cooldown > 0) state.scan.cooldown -= dt;
  if (state.scan.active > 0) state.scan.active -= dt * 1.4;

  const engineBoost = 1 + state.upgrades.engine * 0.18;
  s.thrusting = false;
  s.braking = false;
  if (input.left) s.angle -= SHIP.turn * dt;
  if (input.right) s.angle += SHIP.turn * dt;
  if (input.thrust && s.fuel > 0) {
    s.vx += Math.cos(s.angle) * SHIP.thrust * engineBoost * dt;
    s.vy += Math.sin(s.angle) * SHIP.thrust * engineBoost * dt;
    s.fuel = Math.max(0, s.fuel - SHIP.fuelBurn * dt);
    s.thrusting = true;
  }
  if (input.brake && s.fuel > 0) {
    const speed = Math.hypot(s.vx, s.vy) || 1;
    const cut = Math.min(speed, SHIP.thrust * 0.85 * dt);
    s.vx -= (s.vx / speed) * cut;
    s.vy -= (s.vy / speed) * cut;
    s.fuel = Math.max(0, s.fuel - SHIP.brakeBurn * dt);
    s.braking = true;
  }

  const beforeSpeed = Math.hypot(s.vx, s.vy);
  const g = gravityAt(world, s.x, s.y);
  s.vx += g.gx * dt;
  s.vy += g.gy * dt;
  const speed = Math.hypot(s.vx, s.vy);
  if (speed > SHIP.maxSpeed) {
    s.vx = (s.vx / speed) * SHIP.maxSpeed;
    s.vy = (s.vy / speed) * SHIP.maxSpeed;
  }
  s.x += s.vx * dt;
  s.y += s.vy * dt;

  // Slingshot: inside a gravity ring and gaining speed from gravity alone.
  let inRing = false;
  for (const p of state.planets) {
    if (!p.revealed) continue;
    const d = Math.hypot(p.x - s.x, p.y - s.y);
    if (d < p.gravityRing && d > p.r) inRing = true;
    if (d < p.r + SHIP.radius) {
      const impact = Math.hypot(s.vx, s.vy);
      const nx = (s.x - p.x) / (d || 1);
      const ny = (s.y - p.y) / (d || 1);
      s.x = p.x + nx * (p.r + SHIP.radius);
      s.y = p.y + ny * (p.r + SHIP.radius);
      const dot = s.vx * nx + s.vy * ny;
      s.vx -= 1.5 * dot * nx;
      s.vy -= 1.5 * dot * ny;
      s.vx *= 0.55;
      s.vy *= 0.55;
      if (impact > 120) {
        s.hull -= Math.round((impact - 110) / 4);
        world.say(`◆ Hard impact on ${p.name} — hull ${Math.max(0, Math.round(s.hull))}%`);
        if (s.hull <= 0) return lose(world, `Hull lost on ${p.name}`);
      }
    }
  }
  const gained = Math.hypot(s.vx, s.vy) - beforeSpeed;
  if (inRing && !s.thrusting && gained > 0) {
    s.sling = Math.min(1, s.sling + gained * 0.03);
  } else if (!inRing) {
    s.sling = Math.max(0, s.sling - dt * 0.25);
  }

  // Ion wake: the long drift trail the eye reads at thumbnail size.
  s.wake.push({ x: s.x, y: s.y, a: 1 });
  if (s.wake.length > 90) s.wake.shift();
  for (const w of s.wake) w.a -= dt * 0.55;
  s.wake = s.wake.filter((w) => w.a > 0);

  if (input.scan) tryScan(world);
  if (input.collect) tryCollect(world);
  updateDock(world);

  const nowSpeed = Math.hypot(s.vx, s.vy);
  if (s.fuel <= 0 && nowSpeed < 9) {
    s.strandedFor += dt;
    if (s.strandedFor >= GAME.strandedSeconds) return lose(world, 'Stranded — fuel gone, no drift left');
  } else {
    s.strandedFor = 0;
  }

  if (world.beaconLit()) {
    const b = world.beacon();
    if (Math.hypot(b.x - s.x, b.y - s.y) < b.r + 40 && nowSpeed < 150) {
      state.won = true;
      world.say('◆ OUTER BEACON LIT — the sector is charted');
    }
  }
}


function lose(world, reason) {
  world.state.lost = true;
  world.state.loseReason = reason;
  world.say(`◆ ${reason}`);
}
