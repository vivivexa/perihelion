// PERIHELION boot and loop. Screens: title, play, paused, over. Fixed-step
// physics (1/60) with an accumulator; rendering every animation frame.
// URL modes for testing and screenshots: ?seed=N, ?shot=cover|scan|refit|chart|end,
// ?auto=1 (autopilot flies), ?fast=1 (time runs 6x for playtests).
import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld } from './world.js';
import { createInput, emptyInput } from './input.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { drawHud } from './hud.js';
import { stepShip } from './ship.js';
import { tryScan } from './scan.js';
import { tryCollect } from './collect.js';
import { buyUpgrade } from './station.js';
import { autopilotInput } from './autopilot.js';
import { stageShot } from './shots.js';
import { createAudio } from './audio.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const auto = params.get('auto') === '1';
const fast = params.get('fast') === '1';
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 20261205;

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const renderer = createRenderer(canvas);
const audio = createAudio();
let world = createWorld(createRandom(seed));
let screen = SCREEN_TITLE;
let best = readBest();
let lastSling = 0;
let lastHull = world.state.ship.hull;

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}
function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off; the best score then lasts this visit only.
  }
}
function announce(text) {
  if (status) status.textContent = text;
}

function drawFrame() {
  const ctx = canvas.getContext('2d');
  renderer.draw(world, screen, best);
  // HUD draws in the same 1280x720 space the renderer set up.
  const sx = canvas.width / 1280;
  const sy = canvas.height / 720;
  ctx.setTransform(sx, 0, 0, sy, 0, 0);
  drawHud(ctx, world, screen, best);
}

if (shot) {
  const scene = stageShot(shot, world);
  screen = scene.screen;
  best = scene.best;
  let painted = 0;
  const paint = () => {
    drawFrame();
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  };
  requestAnimationFrame(paint);
} else {
  const input = createInput(canvas);
  if (auto) screen = SCREEN_PLAY;
  let accumulator = 0;
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min((now - last) / 1000, 0.25) * (fast ? 6 : 1);
    last = now;
    const frameInput = auto ? autopilotInput(world) : input.read();
    if (frameInput.pause && (screen === SCREEN_PLAY || screen === SCREEN_PAUSED)) {
      screen = screen === SCREEN_PLAY ? SCREEN_PAUSED : SCREEN_PLAY;
    }
    if (frameInput.restart || (screen === SCREEN_TITLE && frameInput.confirm)) {
      if (screen !== SCREEN_TITLE || frameInput.restart) restart();
      else screen = SCREEN_PLAY;
    }
    if (screen === SCREEN_PLAY) {
      accumulator += dt;
      let steps = 0;
      while (accumulator >= STEP && steps < 40) {
        stepOnce(frameInput);
        accumulator -= STEP;
        steps += 1;
      }
      if (world.state.won || world.state.lost) {
        screen = SCREEN_OVER;
        if (world.state.charted > best) {
          best = world.state.charted;
          saveBest(best);
        }
        if (world.state.won) audio.win(); else audio.lose();
        announce(world.state.won ? 'Sector charted. The Outer Beacon is lit.' : `Expedition lost: ${world.state.loseReason}`);
      }
    }
    drawFrame();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

function stepOnce(frameInput) {
  const before = world.state.charted;
  if (frameInput.scan) { if (tryScan(world)) audio.scan(); }
  if (frameInput.collect) { if (tryCollect(world)) audio.collect(); }
  if (frameInput.buyTank) buyUpgrade(world, 'tank');
  if (frameInput.buyScan) buyUpgrade(world, 'scan');
  if (frameInput.buyEngine) buyUpgrade(world, 'engine');
  stepShip(world, STEP, frameInput);
  if (world.state.charted > before) announce(`Discovery charted: ${world.state.charted} of 6.`);
  if (world.state.ship.sling > 0.6 && lastSling <= 0.6) audio.sling();
  lastSling = world.state.ship.sling;
  if (world.state.ship.hull < lastHull) audio.hurt();
  lastHull = world.state.ship.hull;
}

function restart() {
  world = createWorld(createRandom(seed));
  screen = SCREEN_PLAY;
  lastHull = world.state.ship.hull;
  announce('New expedition launched from Perihelion Station.');
}

window.__gameState = () => ({
  screen,
  won: world.state.won,
  lost: world.state.lost,
  loseReason: world.state.loseReason,
  charted: world.state.charted,
  day: world.state.day,
  fuel: Math.round(world.state.ship.fuel * 10) / 10,
  hull: Math.round(world.state.ship.hull),
  x: Math.round(world.state.ship.x),
  y: Math.round(world.state.ship.y),
  speed: Math.round(Math.hypot(world.state.ship.vx, world.state.ship.vy)),
  docked: world.state.docked,
  paused: screen === SCREEN_PAUSED,
});
window.__emptyInput = emptyInput;
