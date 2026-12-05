// The sector: planets with gravity wells, sites worth reaching, one station,
// and the Outer Beacon. Every discovery changes what the ship should do next:
// ice refuels, a signal reveals a hidden planet, a ruin chart opens the outer
// route, and charting enough sites lights the Beacon.
import { GAME, SHIP } from './config.js';

export const SITE_ICE = 'ice';
export const SITE_SIGNAL = 'signal';
export const SITE_RUIN = 'ruin';
export const SITE_CHART = 'chart';

const PLANET_DEFS = [
  { id: 'vela', name: 'VELA PRIME', x: 0, y: 0, r: 185, mu: 4500000, c1: '#ffe3b3', c2: '#d96f32', band: '#fff0d0', ring: true, sites: [] },
  { id: 'kite', name: 'KITE', x: 980, y: -320, r: 72, mu: 900000, c1: '#b8f1e4', c2: '#1d8f83', band: '#eafff8', ring: false, sites: [SITE_ICE, SITE_SIGNAL] },
  { id: 'orison', name: 'ORISON', x: -760, y: -520, r: 58, mu: 600000, c1: '#ffffff', c2: '#7d93c4', band: '#dfe9ff', ring: false, sites: [SITE_CHART] },
  { id: 'tallow', name: 'TALLOW', x: 620, y: 640, r: 64, mu: 700000, c1: '#ffd9a0', c2: '#b8542e', band: '#ffe9c4', ring: false, sites: [SITE_ICE, SITE_RUIN] },
  { id: 'sable', name: 'SABLE', x: 1750, y: 240, r: 80, mu: 1000000, c1: '#e8ddff', c2: '#5a3fa8', band: '#f2ebff', ring: true, hidden: true, sites: [SITE_RUIN, SITE_ICE] },
  { id: 'beacon', name: 'OUTER BEACON', x: 2650, y: -760, r: 46, mu: 350000, c1: '#fff7e0', c2: '#c9932e', band: '#fff3d6', ring: true, beacon: true, sites: [] },
];

export function createWorld(random) {
  const planets = PLANET_DEFS.map((def) => ({
    ...def,
    x: def.x + random.range(-30, 30),
    y: def.y + random.range(-30, 30),
    revealed: !def.hidden,
    gravityRing: def.r * 2.6,
    sites: def.sites.map((kind, index) => {
      const angle = random.range(0, Math.PI * 2);
      const dist = def.r + 74 + index * 30;
      return {
        id: `${def.id}-${kind}-${index}`,
        kind,
        planetId: def.id,
        x: def.x + Math.cos(angle) * dist,
        y: def.y + Math.sin(angle) * dist,
        found: false,
        scanned: false,
      };
    }),
  }));
  const station = { id: 'station', name: 'PERIHELION STATION', x: -520, y: 360, r: 30 };
  const stars = [];
  for (let i = 0; i < 420; i += 1) {
    stars.push({ x: random.range(-1600, 3400), y: random.range(-1600, 1600), s: random.range(0.6, 2.4), layer: random.next() });
  }
  const state = {
    time: 0,
    day: 1,
    dayClock: 0,
    ship: {
      x: -330, y: 210, vx: 40, vy: -18, angle: -0.5,
      fuel: SHIP.startFuel, fuelMax: SHIP.startFuel, hull: SHIP.startHull,
      thrusting: false, braking: false, sling: 0, strandedFor: 0, wake: [],
    },
    planets,
    station,
    stars,
    charted: 0,
    discoveries: [],
    log: ['◆ Left Perihelion Station — chart 6 sites, then light the Outer Beacon'],
    scan: { active: 0, cooldown: 0, x: 0, y: 0 },
    upgrades: { tank: 0, scan: 0, engine: 0 },
    docked: false,
    won: false,
    lost: false,
    loseReason: '',
    message: '',
    messageFor: 0,
    targetId: null,
  };

  function planetById(id) {
    return state.planets.find((p) => p.id === id) || null;
  }
  function allSites() {
    return state.planets.flatMap((p) => p.sites);
  }
  function beacon() {
    return planetById('beacon');
  }
  function beaconLit() {
    return state.charted >= GAME.chartGoal;
  }
  function say(text) {
    state.message = text;
    state.messageFor = 3.2;
    state.log.push(text);
    if (state.log.length > 7) state.log.shift();
  }
  function scanRange() {
    return GAME.scanRange + state.upgrades.scan * 130;
  }
  function routeCost(fromX, fromY, toX, toY) {
    const dist = Math.hypot(toX - fromX, toY - fromY);
    let fuel = Math.max(1, Math.round(dist / 85));
    let days = Math.max(1, Math.round(dist / 230));
    let sling = false;
    for (const p of state.planets) {
      if (!p.revealed) continue;
      const d = pointSegmentDistance(p.x, p.y, fromX, fromY, toX, toY);
      if (d < p.gravityRing && d > p.r * 0.8) {
        sling = true;
        fuel = Math.max(1, Math.round(fuel * 0.7));
        days = Math.max(1, Math.round(days * 0.75));
        break;
      }
    }
    return { dist: Math.round(dist), fuel, days, sling };
  }
  function nearestGoal() {
    if (beaconLit()) return { kind: 'beacon', x: beacon().x, y: beacon().y, label: 'OUTER BEACON' };
    let best = null;
    for (const site of allSites()) {
      const planet = planetById(site.planetId);
      if (!planet.revealed || site.found) continue;
      const d = Math.hypot(site.x - state.ship.x, site.y - state.ship.y);
      if (!best || d < best.d) best = { kind: 'site', site, x: site.x, y: site.y, d, label: `${planet.name} ${site.kind.toUpperCase()}` };
    }
    if (best) return best;
    return { kind: 'station', x: station.x, y: station.y, label: station.name };
  }

  return { state, planetById, allSites, beacon, beaconLit, say, scanRange, routeCost, nearestGoal };
}

export function pointSegmentDistance(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len2 = dx * dx + dy * dy || 1;
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / len2));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

export const SITE_LABEL = {
  ice: 'ICE SITE',
  signal: 'SIGNAL',
  ruin: 'RUIN',
  chart: 'STAR CHART',
};
export const SITE_EFFECT = {
  ice: '+16 FUEL',
  signal: 'reveals a hidden planet',
  ruin: 'outer route charted',
  chart: '+1 chart, scan tuned',
};
