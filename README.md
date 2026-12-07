# Starward Drift

An original 3D space exploration game. You pilot the survey ship Kestrel across the Vael Reach, a single sector holding seven very different sites — a ringed gas giant, a sun-glint ocean, a lava world, a cracked ice world, a crystalline asteroid choir, a blinking derelict station and a dark anomaly — burning a finite tank of fuel as you go. Scan every site to bank its data cores; find the fuel caches, fit the derelict's engine tuning, and chart the whole Reach before you drift dry.

## How to play

Open `game/index.html` in a desktop browser (everything runs offline). Steer with the mouse, thrust with W or the up arrow (or hold the left mouse button), boost with Shift, turn with A/D, hold E inside scan range to scan a site, press M for the sector chart, and R to restart.

## How it was built

Plain static files with three.js (r160, vendored under `game/vendor/`) as ES modules under `game/src/` — one module each for the sector config, input, starfield and nebulae, the seven site bodies, the ship and its drift physics, the HUD, the discovery log, the sector map, a small WebAudio synth, the deterministic screenshot scenes and the main mission loop. No network requests, no build step. `main.ts` at the repository root is the hand-in program: it copies `game/` and `screenshots/` to the output directory and writes the entry dossier.

## Competition

Entered in [best-space-exploration-game on make.fun](https://make.fun/c/best-space-exploration-game-20261204-1200).

![Competition badge](https://make.fun/c/best-space-exploration-game-20261204-1200/badge.svg)
![Rank badge](https://make.fun/c/best-space-exploration-game-20261204-1200/badge/zzzhappy0327/starward-drift/rank.svg)
![Reward badge](https://make.fun/c/best-space-exploration-game-20261204-1200/badge/zzzhappy0327/starward-drift/reward.svg)

