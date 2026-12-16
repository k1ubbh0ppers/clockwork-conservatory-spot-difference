# Clockwork Conservatory — Spot the Difference

![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)
![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/k1ubbh0ppers/clockwork-conservatory-spot-difference/rank.svg)
![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/k1ubbh0ppers/clockwork-conservatory-spot-difference/reward.svg)

Entered in the make.fun bounty [Make the best spot the difference game](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400).

Eight glasshouse wings of brass and leaf, each pictured twice: once true,
once with clockwork faults wound in. Find every difference before the gears
run down.

## The wings

1. **The Fern Dome** — brass ribs, emerald shade
2. **Orchid Clocktower** — petals keeping time
3. **Desert Glasshouse** — sun trapped in glass
4. **The Lotus Atrium** — still water, ticking reeds
5. **Mushroom Grotto** — glow-caps and damp gears
6. **The Vine Library** — where the ivy reads
7. **Cedar Winterhouse** — frost on the inside
8. **Starlight Orangery** — citrus under constellations

Every picture is composed procedurally on a canvas — shelves of ferns,
orchids, cacti, mushrooms, books, clocks, gears, snails and watering cans,
all painted from code. There are no image or audio files in the game.

## How to play

- Compare the **Original** and the **Wound Copy** side by side.
- Faults come in eight flavours: things **vanish**, **change colour**,
  **shift accent**, **move**, **resize**, **flip**, get **swapped**, or
  **appear** from nowhere.
- Click a fault in either picture to ring it. The counter at the top always
  shows how many differences remain, and progress pips track the hunt.
- Finds in a row build a streak multiplier up to **×5** (100 points a fault
  at base). A wrong click costs 25 points and breaks the streak.
- **Hints** chime golden rings around one unfound fault, for 50 points.
- Four difficulties — **Seedling** (5 faults), **Gardener** (8),
  **Horologist** (12), **Master Winder** (15) — each with its own par time.
  Speed, a clean sheet and unused hints earn up to **3 stars** per wing.
- The **Collection** album keeps your stars for every wing, and twelve
  **achievement badges** wait on the wall (Sharp Eyes, Master Winder,
  Grand Tour, Night Owl…).
- Progress is saved in your browser's local storage. No accounts, no network.

## Controls

| Input | Action |
| --- | --- |
| Mouse / touch | Click a difference in either picture |
| Arrow keys | Move the brass crosshair (mirrored on both pictures) |
| Space / Enter | Ring the fault under the crosshair |
| H | Ask for a hint |
| P | Pause |
| Esc | Step back |
| M | Mute |

All sound — music-box finds that climb with your streak, brass bells,
glasshouse chimes — is synthesized live with WebAudio.

## Running it

The game is static files under `game/` with no build step and no network
requests. Serve the folder with any static HTTP server and open
`game/index.html`, or just open the file in a desktop browser.

`main.ts` at the repository root hands the entry in: it copies `game/` and
`screenshots/` to `/output` (or `MAKEFUN_OUTPUT_DIR` outside the grader) and
writes `dossier.json` with the vendored make.fun library.

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html` — page shell
- `game/src/main.js` — screens, HUD, input, scoring, stars, badges
- `game/src/scenes.js` — the eight wings and the procedural scene/fault generator
- `game/src/paint.js` — every backdrop and prop, painted with Canvas 2D paths
- `game/src/audio.js` — the synthesized WebAudio instrument kit
- `screenshots/` — four captures of the game itself
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

## License

MIT — see `LICENSE`.
