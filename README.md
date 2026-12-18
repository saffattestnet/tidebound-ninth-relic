# tidebound-ninth-relic

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/saffattestnet/tidebound-ninth-relic/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/saffattestnet/tidebound-ninth-relic/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**Tidebound: The Ninth Relic** is a complete, original card game that runs
offline in a desktop browser from its own static files. Eight relics sleep
beneath the harbour; the ninth is guarded by Sister Vane, keeper of the
drowned shrines, and she duels with cards. You duel her across three shrine
lanes — Ember, Tide and Thorn — with a 24-card deck of creatures and spells
in four suits, energy that grows each turn, and keywords that change how a
fight resolves: Rush strikes at once, Guard must be answered first, Drain
drinks life back, Pierce carries excess damage to the keeper, and Ward
shrugs off the first blow. A creature played to its matching shrine is
blessed with +1 attack, so where you play a card matters as much as when.
Sister Vane plays the same legal moves you do — removal spells, shrine
blessings, trades and lethal checks — and every step is written into the
duel log. Relic shards, damage dealt and life left make your score; bring
her from 20 life to zero to claim the Ninth Relic, or watch the tide take
your last light.

Features: title, table, victory and defeat screens; your hand face-up and
her hand as card backs; readable costs, suits, attack and health on every
card; life totals, energy pips, deck counts, relic shards and score always
visible; mouse and keyboard play (1–8 pick a card, E ends the turn, H help,
M mute, R new duel); synthesized WebAudio sound with no audio files; help
overlay; seeded shuffles. No libraries, no network requests — plain HTML,
CSS and ES modules under `game/`, split by job: `data.js` (suits, lanes,
the 19-card pool), `engine.js` (pure rules and Sister Vane's AI),
`audio.js` (synth sound) and `main.js` (rendering and input).

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Or open `game/index.html` through any static file server. To build the
make.fun hand-in dossier: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=3kn0y4p4&utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
