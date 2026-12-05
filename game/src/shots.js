// Staged screenshot scenes. Each one sets a real game state (ship mid-flight,
// discoveries already charted, scan answering) and steps the real physics a
// few frames, so the frame is what playing actually looks like.
import { SCREEN_OVER, SCREEN_PLAY } from './render.js';
import { stepShip } from './ship.js';
import { tryCollect } from './collect.js';
import { tryScan } from './scan.js';
import { autopilotInput } from './autopilot.js';
import { STEP } from './config.js';

export function stageShot(name, world) {
  const state = world.state;
  const s = state.ship;
  if (name === 'cover') {
    // Mid-slingshot past VELA PRIME, bound for KITE's ice site.
    s.x = 360; s.y = 90; s.vx = 125; s.vy = -135; s.angle = -0.82;
    s.fuel = 42; state.day = 18; state.charted = 3;
    state.log = [
      '◆ Ice veins on TALLOW  +16 FUEL (1/6 charted)',
      '◆ Signal traced → planet SABLE revealed (2/6)',
      '◆ Ruin chart on TALLOW → outer route open (3/6)',
    ];
    const kite = world.planetById('kite');
    for (const site of world.allSites()) {
      if (site.planetId === 'tallow') { site.found = true; site.scanned = true; }
      if (site.planetId === 'kite' && site.kind === 'signal') { site.found = true; site.scanned = true; }
      if (site.planetId === 'kite' && site.kind === 'ice') {
        site.scanned = true;
        site.x = kite.x + 92;
        site.y = kite.y + 98;
      }
    }
    const sable = world.planetById('sable');
    if (sable) sable.revealed = true;
    runSteps(world, 55, () => ({ ...autopilotInput(world), thrust: true, brake: false, scan: false }));
    return { screen: SCREEN_PLAY, best: 0 };
  }
  if (name === 'scan') {
    s.x = 620; s.y = -180; s.vx = 70; s.vy = -20; s.angle = -0.28;
    s.fuel = 51; state.day = 9; state.charted = 1;
    state.log = ['◆ Star chart on ORISON — routes redrawn (1/6)'];
    tryScan(world);
    runSteps(world, 26, () => autopilotInput(world));
    return { screen: SCREEN_PLAY, best: 0 };
  }
  if (name === 'refit') {
    s.x = state.station.x + 20; s.y = state.station.y + 10; s.vx = 0; s.vy = 0; s.angle = 0.3;
    s.fuel = 30; state.day = 14; state.charted = 2;
    state.discoveries = ['kite-ice-0', 'orison-chart-0'];
    state.docked = true;
    state.log = ['◆ Ice veins on KITE  +16 FUEL (2/6 charted)', '◆ Docked at PERIHELION STATION — refit with 1/2/3'];
    runSteps(world, 30, () => ({ ...autopilotInput(world), scan: false }));
    state.docked = true;
    state.messageFor = 0;
    return { screen: SCREEN_PLAY, best: 0 };
  }
  if (name === 'chart') {
    // Late expedition: beacon lit, ship on the final approach.
    const b = world.beacon();
    s.x = b.x - 520; s.y = b.y + 260; s.vx = 130; s.vy = -70; s.angle = -0.5;
    s.fuel = 26; state.day = 31; state.charted = 6;
    for (const site of world.allSites()) { site.found = true; site.scanned = true; }
    const sable = world.planetById('sable');
    if (sable) sable.revealed = true;
    state.log = [
      '◆ Ruin chart on SABLE → outer route open (6/6)',
      '◆ 6 sites charted — the OUTER BEACON is lit. Fly there and dock slow.',
    ];
    runSteps(world, 90, () => ({ ...autopilotInput(world), scan: false }));
    state.messageFor = 0;
    return { screen: SCREEN_PLAY, best: 0 };
  }
  if (name === 'end') {
    state.charted = 6;
    state.won = true;
    state.day = 33;
    s.fuel = 19;
    runSteps(world, 20, () => autopilotInput(world));
    state.won = true;
    return { screen: SCREEN_OVER, best: 6 };
  }
  return { screen: SCREEN_PLAY, best: 0 };
}

function runSteps(world, count, inputFn) {
  for (let i = 0; i < count; i += 1) {
    const input = inputFn();
    if (input.collect) tryCollect(world);
    stepShip(world, STEP, input);
    if (world.state.won || world.state.lost) break;
  }
}
