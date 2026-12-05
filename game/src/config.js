// PERIHELION tuning: one place for every number the loop, physics and HUD share.
export const STEP = 1 / 60;
export const VIEW = { width: 1280, height: 720 };
export const SHIP = {
  radius: 14,
  thrust: 260,
  turn: 3.4,
  fuelBurn: 2.6,
  brakeBurn: 1.6,
  maxSpeed: 340,
  startFuel: 84,
  startHull: 100,
};
export const GAME = {
  dayLimit: 40,
  secondsPerDay: 5,
  chartGoal: 6,
  scanRange: 520,
  scanCooldown: 2.2,
  collectRange: 82,
  collectSpeed: 125,
  stationRange: 90,
  strandedSeconds: 3,
};
export const COLORS = {
  ink: '#05081a',
  panel: 'rgba(5,8,26,0.88)',
  gold: '#ffd23f',
  bone: '#fff7e0',
  flame: '#ff7a2f',
  teal: '#35d0ba',
  vermilion: '#e4572e',
};
export const BEST_KEY = 'perihelion-best-chart';
