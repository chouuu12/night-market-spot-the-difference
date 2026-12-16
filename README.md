# The Night Market — Spot the Difference

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/chouuu12/night-market-spot-the-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/chouuu12/night-market-spot-the-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

A spot-the-difference stroll through a lantern-lit night market, built for the
[make.fun "best spot the difference game" bounty](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400).

Five stalls, five scenes — Lantern Lane, Spice Row, Toy Corner, Fruit Boats and
the Rooftop Finale — each pair of pictures hiding **5 changes**. Click a
difference in either picture before the lanterns burn out: streaks multiply
your score, wrong clicks cost 5 seconds, and three golden-ring hints are
yours to spend. Every scene is painted procedurally on canvas; there are no
image, font or audio files, and the game runs fully offline.

## Play

```sh
node serve.ts        # then open http://localhost:8080
```

Keys: **H** hint · **P** pause · **R** restart · **Enter** play.
Demo states: `?shot=cover`, `?shot=menu`, `?shot=hint`, `?shot=win`, `?shot=scene1`…`scene5`.

## Layout

- `game/` — the static game (`index.html`, `style.css`, `src/paint.js`,
  `src/scenes.js`, `src/sound.js`, `src/game.js`)
- `screenshots/` — four 1280×720 renders of the game itself
- `main.ts` — hand-in program: copies `game/` + `screenshots/` to the output
  directory and writes `dossier.json` via `vendor/makefun-game.ts`
- `serve.ts` — tiny local static server for play-testing

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

MIT licensed — see `LICENSE`.
