// Scan: one ping, one expanding ring, every site in range marked. The scan
// always answers — sites found, or an honest "nothing in range".
import { GAME } from './config.js';

export function tryScan(world) {
  const state = world.state;
  if (state.scan.cooldown > 0) return false;
  state.scan.cooldown = GAME.scanCooldown;
  state.scan.active = 1;
  state.scan.x = state.ship.x;
  state.scan.y = state.ship.y;
  const range = world.scanRange();
  let found = 0;
  for (const site of world.allSites()) {
    const planet = world.planetById(site.planetId);
    if (!planet.revealed || site.found || site.scanned) continue;
    if (Math.hypot(site.x - state.ship.x, site.y - state.ship.y) <= range) {
      site.scanned = true;
      found += 1;
    }
  }
  world.say(found > 0 ? `◆ Scan answered — ${found} site${found > 1 ? 's' : ''} marked` : '◆ Scan answered — nothing in range');
  return true;
}
