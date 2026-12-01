# Starfall Dash — a tiny arcade game

[![make.fun](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![Rank](https://make.fun/badge/best-arcade-game-20261201-2000/abitaceng2221-cmyk/best-arcade-game-20261201-2000/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![Reward](https://make.fun/badge/best-arcade-game-20261201-2000/abitaceng2221-cmyk/best-arcade-game-20261201-2000/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)

Entry for the [make.fun bounty "Make the best arcade game"](https://make.fun/bounty/best-arcade-game-20261201-2000).

Starfall Dash is a small 2D canvas arcade game: steer your little rocket
through a meteor shower, grab the glowing star orbs, and graze a rock
without touching it for a near-miss bonus. Waves get faster and denser —
fast shards from wave 2, drifting mines from wave 3 — and your combo
multiplier grows the longer you fly without taking a hit. Three lives,
one screen, instant restart.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any
static server). No build step, no network requests, sounds are synthesized
with WebAudio.

- **Arrows / WASD:** steer the rocket.
- **Space:** dash — a short burst of speed, then a cooldown.
- **P:** pause. **R:** instant restart. **M:** mute sound.
- **Mouse:** click START on the title screen, PLAY AGAIN on game over.

Orbs are worth 100 points times your combo multiplier; a near miss pays
+25 and grows the combo. A hit costs a life and resets the combo.

## Layout

- `main.ts` — the hand-in program (Node 22): copies `game/` and
  `screenshots/` to `/output` and writes `dossier.json`.
- `game/` — the game itself: `index.html` plus `src/` files, one clear
  job each (player, hazards, orbs, waves, hud, audio, input, render,
  shots, game).
- `screenshots/` — four real renders of the game in a browser.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.
