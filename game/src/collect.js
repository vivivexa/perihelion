// Collecting discoveries: close and slow wins the find, and every find
// changes the next decision — ice refuels, a signal reveals SABLE, a ruin
// opens the outer route, a chart redraws the routes. Six finds light the Beacon.
import { GAME } from './config.js';
import { SITE_CHART, SITE_ICE, SITE_RUIN, SITE_SIGNAL } from './world.js';

export function collectibleSite(world) {
  const s = world.state.ship;
  const speed = Math.hypot(s.vx, s.vy);
  if (speed > GAME.collectSpeed) return null;
  for (const site of world.allSites()) {
    const planet = world.planetById(site.planetId);
    if (!planet.revealed || site.found) continue;
    if (Math.hypot(site.x - s.x, site.y - s.y) <= GAME.collectRange) return site;
  }
  return null;
}

export function tryCollect(world) {
  const site = collectibleSite(world);
  if (!site) return false;
  const state = world.state;
  const planet = world.planetById(site.planetId);
  site.found = true;
  site.scanned = true;
  state.charted += 1;
  state.discoveries.push(site.id);
  if (site.kind === SITE_ICE) {
    state.ship.fuel = Math.min(state.ship.fuelMax, state.ship.fuel + 16);
    world.say(`◆ Ice veins on ${planet.name}  +16 FUEL (${state.charted}/${GAME.chartGoal} charted)`);
  } else if (site.kind === SITE_SIGNAL) {
    const hidden = state.planets.find((p) => p.hidden && !p.revealed);
    if (hidden) hidden.revealed = true;
    world.say(`◆ Signal traced → planet ${hidden ? hidden.name : 'SABLE'} revealed (${state.charted}/${GAME.chartGoal})`);
  } else if (site.kind === SITE_RUIN) {
    world.say(`◆ Ruin chart on ${planet.name} → outer route open (${state.charted}/${GAME.chartGoal})`);
  } else if (site.kind === SITE_CHART) {
    world.say(`◆ Star chart on ${planet.name} — routes redrawn (${state.charted}/${GAME.chartGoal})`);
  }
  if (state.charted === GAME.chartGoal) world.say('◆ 6 sites charted — the OUTER BEACON is lit. Fly there and dock slow.');
  return true;
}
