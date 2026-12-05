# PERIHELION: a space exploration game

[![make.fun bounty](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/vivivexa/perihelion/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/vivivexa/perihelion/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)

Pilot a small survey ship through a poster-bright sector of ringed giants and ice worlds. Thrust burns fuel, but gravity is free: bend your route around a planet's gravity ring and the slingshot throws you farther than your tank allows. Every route is quoted before you fly it — fuel and days, with a slingshot discount when the lane bends the right way — and every discovery changes your next move: ice veins refill the tank, a traced signal reveals a hidden planet, a ruin chart opens the outer route. Chart six discoveries, then dock slow at the Outer Beacon before the 40-day window closes.

## How to play

- **W / ↑** — thrust. **A/D or ←/→** — turn. **S / ↓** — brake. Drift is real: the ship keeps its velocity, planets pull it, and the dotted predicted path bends with gravity so you can plan a slingshot before you commit.
- **SPACE** — scan. The expanding ring marks every site in range; unscanned sites show as `?`.
- **F** — collect a discovery when you are close and slow. Ice is +16 fuel, a signal reveals SABLE, a ruin opens the outer route, a star chart redraws your routes.
- **Perihelion Station** — dock slow to refit: spend discoveries on a bigger tank, longer scan, or a stronger engine (keys 1–3). Fuel tops up to 40 free while docked.
- **P** pause · **R** restart · **Enter** launch. Touch buttons appear on touch devices.

Watch the HUD: fuel and hull, the day count, discoveries charted, the star chart with your route drawn in, the route quote with its slingshot discount, and the discovery log. Run out of fuel with no drift left, lose the hull to a hard impact, or let day 40 pass, and the expedition ends. Light the Outer Beacon to win.

## Modes

- `?seed=N` — deterministic sector (default seed 20261205).
- `?auto=1` — autopilot demo: a velocity-matching pilot scans, collects, refits its route, and lights the Beacon by itself.
- `?fast=1` — accelerated simulation for playtesting.
- `?shot=cover|scan|refit|chart|end` — staged screenshot states.

## Run it

```
node serve.ts
```

Then open http://localhost:8080. No build step, no libraries, no network requests: every visual is drawn on canvas and every sound is synthesized with WebAudio at runtime.

## Structure

One task per file under `game/src/`: `config` (all tuning), `random` (seeded sector), `world` (planets, gravity wells, sites, route costs), `ship` (thrust, drift, gravity, slingshot), `scan` (the answering ping), `collect` (discoveries and what they change), `station` (docking and refit upgrades), `input` (keyboard and touch), `autopilot` (velocity-matching pilot), `render` (space backdrop, route quote, predicted path), `render-planets` (poster worlds, sites, Beacon light), `render-ship` (flame, ion wake, slingshot callout), `hud` (resource bar, objective, banner), `star-chart` (the sector map panel), `discovery-log` (finds and their consequences), `refit-panel` (station choices), `screens` (title, pause, over, touch buttons), `audio` (scan, collect and slingshot cues), `shots` (staged scenes), and `main` (boot, loop, screens).

## License

MIT — see [LICENSE](LICENSE).
