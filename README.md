# Sepatu Bot Dulu: Mancing Es Demi Ikan Pohon Natal

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/AsepXy10/sepatu-bot-dulu/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/AsepXy10/sepatu-bot-dulu/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

An original ice-fishing game built for the [best fishing game bounty](https://make.fun/bounty/best-fishing-game-20261213-1200). The Temanggung coffee-lake has frozen at dusk and you have 10 casts before Bu Warung closes her stall. Your first catches will be zonk — a boot with its sock, a wet coffee sack, the kettle she lost in 2019 — but somewhere under the coffee tree swims a rare Christmas-tree fish, already decorated, just needs plugging in. Beat Bang Mahkota, the smug crowned rival in the next hole, and sell the day for Rp150.000 to make it legendary.

![Reeling in the Christmas-tree fish](screenshots/1-cover.jpg)

## How to play

- **SPASI / click** — cast (lock the power bar: fuller = deeper bait), strike when the bobber screams, hold to reel in.
- **Read the fish**: when it thrashes, let go. Reeling through a thrash spikes the tension meter; past the limit the line snaps and the catch is gone.
- **← / →** — move between three ice holes. Near the stall is warm and full of junk; mid-lake has real fish; under the coffee tree is dark, deep, and rumored to hold something with ornaments.
- **B** — swap bait. Worms are free; robusta-coffee bait (Rp2.000) draws rare fish, and dusk draws them more.
- **W** — walk to the warung: sell the bucket, buy a stronger line or a turbo ice drill.
- Every catch is counted in the logbook with what Bu Warung pays for it. The day ends after 10 casts: Rp150.000 makes it legendary, anything above Bang Mahkota's total at least wins the bragging rights.

![Tension meter while the fish thrashes](screenshots/2-reel-tension.jpg)
![Zonk again, counted in the logbook](screenshots/3-zonk-logbook.jpg)
![Selling the day at the warung](screenshots/4-warung-shop.jpg)

## Run it

Static files, no build step, no network: serve `game/` with any static server and open `game/index.html` in desktop Chrome. Deterministic scenes for screenshots: `?shot=start|play|catch|shop&seed=1`.

`main.ts` (Node 22) hands the entry in: it copies `game/` and `screenshots/` to `/output` (`MAKEFUN_OUTPUT_DIR` outside the grader) and writes `dossier.json` with the vendored make.fun library.

## Layout

- `game/index.html` — the page; everything it loads lives under `game/`
- `game/src/state.js` — the whole day as a pure state machine (cast, bite, tension reel, snap, shop, verdict), play-testable headless
- `game/src/catalog.js` — catches, holes, baits, upgrades, prices in rupiah
- `game/src/art.js` — the frozen lake at dusk, both fishers, every catch drawn as itself
- `game/src/hud.js` — counted catch, logbook, tension meter, catch card, warung shop
- `game/src/audio.js` — synthesized WebAudio: splashes, reel ratchet, sad trombone, jackpot bells
- `game/src/main.js` — input, loop, screenshot scenes
- `vendor/makefun-game.ts` — make.fun dossier library, unchanged from the kit

All art, names and sounds are original. MIT licensed.
