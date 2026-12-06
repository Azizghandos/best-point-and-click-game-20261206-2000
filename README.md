# Emberlight: The Keeper's Last Night

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Azizghandos/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Azizghandos/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

A point-and-click adventure about Mara, apprentice keeper of a cliff
lighthouse, on the last night before her master Bram retires. Talk to Bram —
he remembers everything you have done — find the last can of lamp oil, pour
it into the lamp, find his brass key in the drawer, open the lens cabinet
outside, and light the great lamp before dawn so the freighter on the bay
finds its way home.

## How to play

- **Click a glowing hotspot** and Mara walks there, then acts: talk, take,
  open, pour, unlock, light.
- **Two scenes:** the cottage interior and the cliff with the lighthouse.
- **Inventory:** the oil can and the brass key, shown in the strip at the
  bottom of the screen.
- **Keyboard:** number keys pick a hotspot, Tab cycles, Enter activates,
  M mutes the generated WebAudio sounds.

## Running it

Serve `game/` with any static server — for example `node serve.ts` — and
open `http://localhost:8080` in desktop Chrome. No network requests, no
build step, no libraries: vanilla canvas 2D and generated WebAudio, all art
painted procedurally in code.
