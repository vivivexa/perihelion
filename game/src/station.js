// Perihelion Station: docking, the free fuel top-up, and the three refit
// upgrades bought with discoveries — tank, scan range, engine.
import { GAME } from './config.js';

export function nearStation(world) {
  const s = world.state.ship;
  const st = world.state.station;
  return Math.hypot(st.x - s.x, st.y - s.y) <= GAME.stationRange && Math.hypot(s.vx, s.vy) < 120;
}

export function updateDock(world) {
  const state = world.state;
  const docked = nearStation(world);
  if (docked && !state.docked) world.say('◆ Docked at PERIHELION STATION — refit with 1/2/3, fuel topped to 40 free');
  if (docked) state.ship.fuel = Math.max(state.ship.fuel, Math.min(state.ship.fuelMax, 40));
  state.docked = docked;
}

export function buyUpgrade(world, which) {
  const state = world.state;
  if (!state.docked || state.discoveries.length < 1) return false;
  if (which === 'tank') {
    state.upgrades.tank += 1;
    state.ship.fuelMax += 18;
    state.ship.fuel += 18;
    world.say('◆ Refit: +18 fuel tank');
  } else if (which === 'scan') {
    state.upgrades.scan += 1;
    world.say('◆ Refit: scan range +130');
  } else if (which === 'engine') {
    state.upgrades.engine += 1;
    world.say('◆ Refit: engine +18% thrust');
  } else {
    return false;
  }
  state.discoveries.splice(0, 1);
  return true;
}
