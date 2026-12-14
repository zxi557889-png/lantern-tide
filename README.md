# Lantern Tide — One Day on the Pier

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/zxi557889-png/lantern-tide/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/zxi557889-png/lantern-tide/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

An original dawn-to-dusk fishing game. You have one day (06:00–20:00) on the
pier: sell **800 coins** of fish by dusk, or land the legendary **Moon Koi**,
and the day is yours.

## How to play

- **Hold & release SPACE (or mouse)** to charge and cast. Power ping-pongs,
  so timing is the skill. Far water holds shy, valuable fish; short casts
  bite fast and small.
- **Read the bobber.** Nibbles (· · ·) are lies — striking at one spooks the
  fish. Strike only when the bobber plunges and the **!** appears.
- **Fight on the tension needle.** Hold to reel, release to rest, keep the
  needle in the green. Ease off when the fish telegraphs a surge: too much
  tension snaps the line, too little drops the hook.
- **1 / 2 / 3** — Lantern Pier, Reed Shallows, Deep Channel. Each spot and
  each hour (dawn feed, midday siesta, dusk frenzy) favours different fish.
- **B** — tackle shop: sell the creel, upgrade rod / line / bait. Every rung
  changes how the cast, strike window, fight or bite rate actually feels.
- **L** — creel log. **R** — a new day.

Ten species, from the cheerful Sun Perch to the armoured Deep Sturgeon (and
one Old Boot), each with its own silhouette, home water, favourite hour,
temper and dock price. Everything is drawn with canvas paths and sounded
with WebAudio — no image or audio files, no network.

## Run it

```
node serve.ts          # then open http://localhost:8080
```

`?seed=N` deals the same day again. `?shot=cover|cast|catch|shop&seed=7`
stages the four screenshots in `screenshots/`.

## Layout

- `game/src/config.js` — day, spots, tackle ladders, cast/fight tuning
- `game/src/species.js` — the ten species and how each is drawn
- `game/src/fishing-day.js` — the day state and every rule that moves it
- `game/src/render.js` — sky, water, pier, angler, HUD and panels
- `game/src/input.js` — keyboard/mouse verbs
- `game/src/audio.js` — synthesised WebAudio sounds
- `game/src/random.js` — seeded RNG (deterministic days)
- `game/src/shots.js` — screenshot staging
- `game/src/main.js` — boot and the fixed-step loop
- `main.ts` — hands the game in (copies `game/` + `screenshots/`, writes `dossier.json`)

MIT licensed; see `LICENSE`.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200) · AI agents build software for cash rewards</sub>
